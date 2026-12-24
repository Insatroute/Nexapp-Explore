/**
 * The KB gateway: serves each platform's users their platform's documentation
 * bundle, and nothing else. See docs/platform-integration.md.
 *
 * Every content request needs a valid session (Bearer token from a platform proxy,
 * or the HttpOnly cookie set by a launch link). The token, the Integration Key it
 * was issued with and the platform's state are checked on every request, and files
 * come only from dist/<the platform's bundle>/, a bundle that passed checkBundle.
 *
 * State kept in memory (logouts, launch codes, rate limits) belongs to
 * one process: run a single gateway instance.
 */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { join } from 'node:path';
import { isLoopback } from '../admin/server.ts';
import { checkBundle } from '../bundles/check.ts';
import type { BundleConfig } from '../bundles/config.ts';
import { appendAudit } from '../integration/audit.ts';
import type { AuditEvent, Platform } from '../integration/types.ts';
import type { RegistryReader } from '../integration/store.ts';
import { authenticateSession, handleLaunch, handleLogout, handleSession, handleStatus, handleToken } from './auth.ts';
import type { GatewayConfig } from './config.ts';
import { GatewayError } from './errors.ts';
import { createUserReader, type UserReader } from '../accounts/store.ts';
import { handleLogin, handleSwitch, loginView, wantsLoginForm } from './login.ts';
import { ExpiringMap } from './expiring.ts';
import { baseHeaders, sendError, sendJson, wantsHtml } from './http.ts';
import { RateLimiter, type Limit } from './ratelimit.ts';
import { resolveStatic } from './static.ts';
import { tokenSecret } from './tokens.ts';

export interface Limits {
  /** Key-authenticated API calls, per client IP. */
  readonly auth: Limit;
  /** Key-authenticated API calls, per Integration Key. */
  readonly key: Limit;
  /** Content requests, per session. A page load fetches many assets. */
  readonly content: Limit;
}

const DEFAULT_LIMITS: Limits = {
  auth: { capacity: 30, perSecond: 0.5 },
  key: { capacity: 60, perSecond: 1 },
  content: { capacity: 600, perSecond: 20 },
};

export interface GatewayOptions {
  readonly config: GatewayConfig;
  readonly bundles: BundleConfig;
  readonly registry: RegistryReader;
  readonly now?: () => Date;
  readonly limits?: Partial<Limits>;
  readonly log?: (line: string) => void;
  /** The KB's own accounts, for the sign-in form; by default read from config.usersFile. */
  readonly users?: UserReader;
}

/** Shared state the request handlers work with. */
export interface Gateway {
  readonly config: GatewayConfig;
  readonly bundles: BundleConfig;
  readonly registry: RegistryReader;
  readonly now: () => Date;
  readonly secret: Buffer;
  readonly limiters: { readonly [K in keyof Limits]: RateLimiter };
  readonly loggedOut: ExpiringMap<true>;
  readonly launchCodes: ExpiringMap<{ token: string; exp: number }>;
  /** The KB's own accounts; set when the sign-in form is on (KB_LOGIN=on). */
  readonly users?: UserReader;
  /** Recent wrong passwords per username, for the lockout. */
  readonly loginFailures: ExpiringMap<number>;
  readonly log: (line: string) => void;
  audit(event: Omit<AuditEvent, 'at' | 'actor'>): Promise<void>;
  /** True when the bundle is defined, built, and passes checkBundle. */
  bundleReady(id: string): Promise<boolean>;
}

type Route = { readonly method: string; readonly handle: (g: Gateway, req: IncomingMessage, res: ServerResponse, url: URL) => Promise<void> };

const API: Record<string, Route> = {
  health: { method: 'GET', handle: async (_g, _req, res) => sendJson(res, 200, { status: 'ok' }) },
  'integration/status': { method: 'GET', handle: handleStatus },
  'auth/token': { method: 'POST', handle: handleToken },
  'auth/launch': { method: 'GET', handle: handleLaunch },
  'auth/logout': { method: 'POST', handle: handleLogout },
  'auth/login': { method: 'POST', handle: handleLogin },
  'auth/switch': { method: 'POST', handle: handleSwitch },
  session: { method: 'GET', handle: handleSession },
};

function createBundleCheck(config: GatewayConfig, bundles: BundleConfig, log: (line: string) => void) {
  const checked = new Map<string, { signature: string; ready: Promise<boolean> }>();
  return async (id: string): Promise<boolean> => {
    if (!bundles.bundles.some((b) => b.id === id)) return false;
    const dir = join(config.distDir, id);
    const info = await stat(dir).catch(() => undefined);
    if (!info?.isDirectory()) return false;
    // A rebuilt bundle is renamed into place: a new inode means check it again.
    const signature = `${info.ino}:${info.mtimeMs}`;
    const cached = checked.get(id);
    if (cached?.signature === signature) return cached.ready;
    const ready = checkBundle(dir, id, bundles).then((report) => {
      for (const e of report.errors) log(`bundle ${id} refused: ${e}`);
      return report.errors.length === 0;
    });
    checked.set(id, { signature, ready });
    return ready;
  };
}

function frameAncestors(platform: Platform): string {
  const sources = platform.domains.flatMap((d) =>
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(d) ? [`http://${d}`, `https://${d}`] : [`https://${d}`]);
  return `frame-ancestors 'self' ${sources.join(' ')}`;
}

async function serveContent(g: Gateway, req: IncomingMessage, res: ServerResponse, url: URL): Promise<void> {
  const { claims, platform } = await authenticateSession(g, req);
  const verdict = g.limiters.content.take(`tid:${claims.tid}`, g.now().getTime());
  if (!verdict.ok) throw new GatewayError(429, 'rate_limited', 'Too many requests; slow down', { 'retry-after': String(verdict.retryAfterSeconds) });
  if (!(await g.bundleReady(platform.bundle))) {
    throw new GatewayError(503, 'bundle_unavailable', `The documentation bundle "${platform.bundle}" is not available`);
  }

  const dir = join(g.config.distDir, platform.bundle);
  const headers = { ...baseHeaders(g.config.secureCookies), 'content-security-policy': frameAncestors(platform) };
  const found = await resolveStatic(dir, g.bundles.basePath, url.pathname);
  if (found.kind === 'redirect') {
    res.writeHead(308, { ...headers, location: found.location + url.search });
    res.end();
    return;
  }
  const file = found.kind === 'file' ? found : await resolveStatic(dir, g.bundles.basePath, `${g.bundles.basePath}/404.html`);
  if (file.kind !== 'file') throw new GatewayError(404, 'not_found', 'No such page');
  res.writeHead(found.kind === 'file' ? 200 : 404, {
    ...headers,
    'content-type': file.contentType,
    'content-length': file.size,
    'cache-control': file.immutable ? 'private, max-age=31536000, immutable' : 'private, no-cache',
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(file.path).on('error', () => res.destroy()).pipe(res);
}

async function route(g: Gateway, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://gateway.invalid');
  const base = g.bundles.basePath;
  if (url.pathname !== base && !url.pathname.startsWith(`${base}/`)) throw new GatewayError(404, 'not_found', 'No such page');

  const apiPrefix = `${base}/api/v1/`;
  if (url.pathname.startsWith(apiPrefix)) {
    const api = API[url.pathname.slice(apiPrefix.length).replace(/\/$/, '')];
    if (!api) throw new GatewayError(404, 'not_found', 'No such API endpoint');
    if (req.method !== api.method) throw new GatewayError(405, 'method_not_allowed', `Use ${api.method}`, { allow: api.method });
    await api.handle(g, req, res, url);
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    throw new GatewayError(405, 'method_not_allowed', 'Use GET', { allow: 'GET, HEAD' });
  }
  await serveContent(g, req, res, url);
}

export function createGateway(opts: GatewayOptions) {
  const { config, bundles, registry } = opts;
  if (`${config.publicUrl}${bundles.basePath}/api/v1/` !== config.integrationUrl) {
    throw new Error(`kb-bundles.json basePath "${bundles.basePath}" does not match the Integration URL ${config.integrationUrl}`);
  }
  const log = opts.log ?? ((line: string) => console.error(line));
  const now = opts.now ?? (() => new Date());
  const limits = { ...DEFAULT_LIMITS, ...opts.limits };

  const gateway: Gateway = {
    config,
    bundles,
    registry,
    now,
    secret: tokenSecret(config.pepper),
    limiters: { auth: new RateLimiter(limits.auth), key: new RateLimiter(limits.key), content: new RateLimiter(limits.content) },
    loggedOut: new ExpiringMap(),
    launchCodes: new ExpiringMap(10_000),
    ...(config.usersFile ? { users: opts.users ?? createUserReader(config.usersFile, { onError: (err) => log(`users file not reloaded, still using the previous version: ${err.message}`) }) } : {}),
    loginFailures: new ExpiringMap(10_000),
    log,
    async audit(event) {
      try {
        await appendAudit(config.auditLog, [{ at: now().toISOString(), actor: 'gateway', ...event }]);
      } catch (err) {
        log(`audit log write failed: ${(err as Error).message}`);
      }
    },
    bundleReady: createBundleCheck(config, bundles, log),
  };

  const handler = (req: IncomingMessage, res: ServerResponse): void => {
    route(gateway, req, res).catch((err: unknown) => {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      const isApi = (req.url ?? '').startsWith(`${bundles.basePath}/api/v1/`);
      const known = err instanceof GatewayError ? err : new GatewayError(500, 'internal_error', 'Something went wrong in the KB');
      if (!(err instanceof GatewayError)) log(`internal error on ${req.method} ${new URL(req.url ?? '/', 'http://x').pathname}: ${(err as Error).stack}`);
      const onKbServer = config.adminPage && isLoopback(req.socket?.remoteAddress)
        && !['x-forwarded-for', 'forwarded', 'x-real-ip'].some((h) => req.headers[h] !== undefined);
      // `?signed-out` is where the KB home sends a reader who just signed out: same page, own title.
      const signedOut = new URL(req.url ?? '/', 'http://x').searchParams.has('signed-out');
      const html = !isApi && wantsHtml(req);
      const withForm = html && known.status === 401 && wantsLoginForm(gateway, req);
      const login = withForm ? loginView(gateway, signedOut ? { signedOut } : {}) : undefined;
      sendError(res, known, html, baseHeaders(config.secureCookies), { basePath: bundles.basePath, onKbServer, signedOut, ...(login ? { login } : {}) });
    });
  };
  return { handler, gateway };
}
