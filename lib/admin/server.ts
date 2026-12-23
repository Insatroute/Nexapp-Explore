/**
 * The integration admin page: generate, rotate and revoke Integration Keys and manage
 * platforms in a browser, the same operations as `npm run kb:platform`.
 *
 * It has no login, so it is reachable from the KB server's own machine only:
 *  - it is served at <basePath>/admin/ on the KB's port (withAdminPage; KB_ADMIN_PAGE=off
 *    turns it off) and refuses connections that do not come from a loopback address;
 *  - it refuses any request a proxy forwarded (X-Forwarded-For, Forwarded, X-Real-IP),
 *    since behind nginx every connection comes from 127.0.0.1;
 *  - it refuses a Host header other than localhost / 127.0.0.1 / [::1], so a web page
 *    cannot reach it through DNS rebinding;
 *  - every change needs the page's CSRF token and a same-origin request, so another
 *    site open in the admin's browser cannot make changes.
 * Keys appear once, on the result page, which is never cached and never in a URL.
 *
 * A platform always reads the documentation bundle with its own id (controller →
 * controller, rms → rms): there is nothing to choose here.
 */
import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { BundleConfig } from '../bundles/config.ts';
import type { GatewayConfig } from '../gateway/config.ts';
import {
  addDomain,
  IntegrationError,
  platformView,
  registerPlatform,
  removeDomain,
  revokeKey,
  rotateKey,
  setPlatformEnabled,
  type Change,
  type Ctx,
  type Registry,
} from '../integration/registry.ts';
import { loadRegistry, updateRegistry } from '../integration/store.ts';
import { dashboard, keyPage, layout } from './views.ts';

export interface AdminOptions {
  readonly config: GatewayConfig;
  readonly bundles: BundleConfig;
  /** Fixed in tests; random per process otherwise. */
  readonly csrfToken?: string;
  readonly now?: () => Date;
  readonly log?: (line: string) => void;
}

const BASE = '/kb/admin/';
const MAX_FORM_BYTES = 16 * 1024;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d{1,5})?$/;
const PLATFORM_ACTION = /^\/kb\/admin\/platforms\/([a-z][a-z0-9-]{1,49})\/(rotate|revoke|enable|disable|domains\/add|domains\/remove)$/;
/** Headers a proxy adds: the request did not start on this machine, whatever its socket says. */
const PROXY_HEADERS = ['x-forwarded-for', 'forwarded', 'x-real-ip'] as const;
const NOTICES: Record<string, string> = { saved: 'Saved.' };

export function isLoopback(ip: string | undefined): boolean {
  if (!ip) return false;
  const v4 = ip.startsWith('::ffff:') ? ip.slice('::ffff:'.length) : ip;
  return v4 === '::1' || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v4);
}

class Refused extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function readForm(req: IncomingMessage): Promise<URLSearchParams> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_FORM_BYTES) throw new Refused(413, 'Form too large');
    chunks.push(chunk as Buffer);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

function sameToken(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function createAdminHandler(opts: AdminOptions) {
  const { config, bundles } = opts;
  const csrf = opts.csrfToken ?? randomBytes(32).toString('base64url');
  const now = opts.now ?? (() => new Date());
  const log = opts.log ?? (() => undefined);
  const ctx = (graceHours = config.graceHours): Ctx => ({
    now: now(), actor: 'admin page', pepper: config.pepper, graceHours, maxActiveKeys: config.maxActiveKeys,
  });
  const update = <T>(apply: (r: Registry) => Change<T>) => updateRegistry(config.registryFile, apply, { auditLog: config.auditLog });
  const urls = { kbUrl: config.publicUrl, integrationUrl: config.integrationUrl };

  function send(res: ServerResponse, status: number, title: string, body: string): void {
    const nonce = randomBytes(16).toString('base64');
    const html = layout(title, body, nonce, title === 'Integration details' ? title : undefined);
    res.writeHead(status, {
      'content-type': 'text/html; charset=utf-8',
      'content-length': Buffer.byteLength(html),
      'cache-control': 'no-store',
      'content-security-policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; img-src data:; font-src data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
    });
    res.end(html);
  }

  async function showDashboard(res: ServerResponse, status: number, extra: { error?: string; notice?: string; form?: Record<string, string> } = {}) {
    const registry = await loadRegistry(config.registryFile);
    const platforms = registry.platforms.map((p) => platformView(p, now()));
    send(res, status, 'KB platform integrations', dashboard({ platforms, bundles, csrf, integrationUrl: config.integrationUrl, ...extra }));
  }

  async function generate(res: ServerResponse, form: URLSearchParams): Promise<void> {
    const id = (form.get('id') ?? '').trim();
    const name = (form.get('name') ?? '').trim();
    const domain = (form.get('domain') ?? '').trim();
    const existing = (await loadRegistry(config.registryFile)).platforms.find((p) => p.id === id);
    if (existing) {
      await rotate(res, id);
      return;
    }
    if (!name || !domain) {
      await showDashboard(res, 400, { error: `"${id}" is a new platform: give it a name and a domain.`, form: { id, name, domain } });
      return;
    }
    const { result } = await update((r) => registerPlatform(r, { id, name, domains: [domain] }, ctx()));
    send(res, 200, 'Integration details', keyPage({ platform: result.platform, issued: result.issued, ...urls }));
  }

  async function rotate(res: ServerResponse, id: string): Promise<void> {
    const { registry, result, audit } = await update((r) => rotateKey(r, id, ctx()));
    const platform = registry.platforms.find((p) => p.id === id)!;
    const note = audit.length > 1
      ? config.graceHours === 0
        ? 'The previous key was revoked.'
        : `The previous key keeps working for ${config.graceHours} hour(s), so switch the platform to this one before then.`
      : undefined;
    send(res, 200, 'Integration details', keyPage({ platform, issued: result, ...urls, note }));
  }

  async function platformAction(res: ServerResponse, id: string, what: string, form: URLSearchParams): Promise<void> {
    if (what === 'rotate') {
      await rotate(res, id);
      return;
    }
    const value = (name: string) => (form.get(name) ?? '').trim();
    const apply: Record<string, (r: Registry) => Change<unknown>> = {
      revoke: (r) => revokeKey(r, id, value('prefix'), ctx()),
      enable: (r) => setPlatformEnabled(r, id, true, ctx()),
      disable: (r) => setPlatformEnabled(r, id, false, ctx()),
      'domains/add': (r) => addDomain(r, id, value('domain'), ctx()),
      'domains/remove': (r) => removeDomain(r, id, value('domain'), ctx()),
    };
    await update(apply[what]);
    res.writeHead(303, { location: `${BASE}?done=saved`, 'cache-control': 'no-store' });
    res.end();
  }

  function checkOrigin(req: IncomingMessage, host: string): void {
    const site = req.headers['sec-fetch-site'];
    if (site && site !== 'same-origin' && site !== 'none') throw new Refused(403, 'Cross-site requests are refused');
    const origin = req.headers.origin;
    if (origin && origin !== `http://${host}`) throw new Refused(403, 'Requests from other sites are refused');
  }

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (!isLoopback(req.socket.remoteAddress) || PROXY_HEADERS.some((h) => req.headers[h] !== undefined)) {
      throw new Refused(403, 'This page works only on the KB server itself');
    }
    const host = req.headers.host ?? '';
    if (!LOCAL_HOST.test(host)) throw new Refused(421, 'Open this page as http://localhost:<port>/kb/admin/ on the KB server');
    const url = new URL(req.url ?? '/', `http://${host}`);
    if (url.pathname === '/kb/admin') {
      res.writeHead(308, { location: BASE });
      res.end();
      return;
    }
    if (!url.pathname.startsWith(BASE)) throw new Refused(404, 'Not found');

    if (req.method === 'GET' && url.pathname === BASE) {
      await showDashboard(res, 200, { notice: NOTICES[url.searchParams.get('done') ?? ''] });
      return;
    }
    if (req.method !== 'POST') throw new Refused(405, 'Method not allowed');
    checkOrigin(req, host);
    const form = await readForm(req);
    if (!sameToken(form.get('csrf') ?? '', csrf)) throw new Refused(403, 'This form has expired; reload the page and try again');

    try {
      if (url.pathname === `${BASE}generate`) {
        await generate(res, form);
        return;
      }
      const match = PLATFORM_ACTION.exec(url.pathname);
      if (!match) throw new Refused(404, 'Not found');
      await platformAction(res, match[1], match[2], form);
    } catch (err) {
      if (!(err instanceof IntegrationError)) throw err;
      await showDashboard(res, err.code === 'not_found' ? 404 : 400, { error: err.message });
    }
  }

  return (req: IncomingMessage, res: ServerResponse): void => {
    handle(req, res).catch((err: unknown) => {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      const status = err instanceof Refused ? err.status : 500;
      if (!(err instanceof Refused)) log(`admin page error: ${(err as Error).stack}`);
      const message = err instanceof Refused ? err.message : 'Something went wrong';
      res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
      res.end(`${message}\n`);
    });
  };
}

/**
 * One port for everything: <basePath>/admin and below go to the admin page, the rest
 * to the KB. With the admin page off, the KB answers those paths too (404).
 */
export function withAdminPage(kb: Handler, admin: Handler | undefined, basePath: string): Handler {
  const prefix = `${basePath}/admin`;
  return (req, res) => {
    const path = (req.url ?? '/').split('?')[0];
    if (admin && (path === prefix || path.startsWith(`${prefix}/`))) admin(req, res);
    else kb(req, res);
  };
}

type Handler = (req: IncomingMessage, res: ServerResponse) => void;
