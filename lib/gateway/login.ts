/**
 * The email and password form on the KB's sign-in page (on with KB_LOGIN=on):
 *
 *   POST auth/login/   username + password → a KB session for the account's first platform
 *   POST auth/switch/  {platform} → the same account, on another of its platforms
 *
 * The accounts are the KB's own (lib/accounts, managed with `npm run kb:user`), not any
 * platform's logins. Each opens the documentation of the platforms it was given, one at a
 * time: a session is for one platform, and auth/switch/ moves it to another of them.
 *
 * It takes an ordinary HTML form post and answers with a 303 into the KB with a session
 * cookie, or the form again with a message. The session is the same kind a launch link
 * gives (signed_in_by 'account': the KB can end it), tied to the platform's newest usable Integration Key, so
 * revoking keys or disabling the platform ends it; disabling or removing the account
 * ends it too (authenticateSession checks the account on every request).
 *
 * The form is shown only to a browser that opened the KB directly. A platform proxy
 * (the Controller's /kb/) fetches the sign-in page without the browser's Sec-Fetch
 * headers and gets the plain steps, since its users are signed in by the platform.
 */
import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dummyPasswordHash, findUser, verifyPassword, type KbUser } from '../accounts/users.ts';
import { isUsable, type Platform, type StoredKey } from '../integration/types.ts';
import { authenticateSession } from './auth.ts';
import { errorPage, type LoginView } from './error-page.ts';
import { GatewayError } from './errors.ts';
import { baseHeaders, clientIp, readJson, sendJson, sessionCookie } from './http.ts';
import type { Gateway } from './server.ts';
import { invalidToken, issueToken, type AccessClaims } from './tokens.ts';

const MAX_FORM_BYTES = 8 * 1024;
/** Wrong passwords allowed per account before it is locked for LOCK_SECONDS. */
const MAX_FAILURES = 5;
const LOCK_SECONDS = 300;
const WRONG = 'Incorrect email or password.';
const LOCKED = 'Too many failed sign-in attempts. Wait a few minutes, then try again.';

const loginPath = (g: Gateway) => `${g.bundles.basePath}/api/v1/auth/login/`;

/** True for a browser that navigated to the KB itself, not a platform proxy fetching the page. */
export function wantsLoginForm(g: Gateway, req: IncomingMessage): boolean {
  return Boolean(g.users) && req.headers['sec-fetch-mode'] === 'navigate' && !req.headers.authorization;
}

export function loginView(g: Gateway, extra: { error?: string; username?: string; signedOut?: boolean } = {}): LoginView {
  return { action: loginPath(g), ...extra };
}

function sendPage(g: Gateway, res: ServerResponse, status: number, view: LoginView, headers: Record<string, string> = {}): void {
  const { html, csp } = errorPage({ status, message: '', basePath: g.bundles.basePath, onKbServer: false, login: view });
  res.writeHead(status, {
    ...baseHeaders(g.config.secureCookies),
    'content-type': 'text/html; charset=utf-8',
    'content-length': Buffer.byteLength(html),
    'cache-control': 'no-store',
    'content-security-policy': csp,
    ...headers,
  });
  res.end(html);
}

async function readForm(req: IncomingMessage): Promise<URLSearchParams> {
  const type = (req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/x-www-form-urlencoded') {
    throw new GatewayError(415, 'unsupported_media_type', 'Send the sign-in form as application/x-www-form-urlencoded');
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_FORM_BYTES) throw new GatewayError(413, 'payload_too_large', 'The sign-in form is too large');
    chunks.push(chunk as Buffer);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

const CROSS_SITE = () => new GatewayError(403, 'cross_site', 'Sign in from the Knowledge Base page itself');

/** Refuses posts from another site (login CSRF), posts while the form is off, and floods. */
function checkRequest(g: Gateway, req: IncomingMessage): void {
  if (!g.users) throw new GatewayError(404, 'not_found', 'No such API endpoint');
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin' && site !== 'none') throw CROSS_SITE();
  const origin = req.headers.origin;
  if (origin && origin !== 'null') {
    let host: string;
    try {
      host = new URL(origin).host;
    } catch {
      throw CROSS_SITE();
    }
    if (host !== req.headers.host) throw CROSS_SITE();
  }
  const verdict = g.limiters.auth.take(`login:${clientIp(req, g.config.trustProxy)}`, g.now().getTime());
  if (!verdict.ok) throw new GatewayError(429, 'rate_limited', LOCKED, { 'retry-after': String(verdict.retryAfterSeconds) });
}

/** The account, if the password is right. Takes as long for an unknown account as for a known one. */
async function checkAccount(g: Gateway, username: string, password: string): Promise<KbUser | undefined> {
  const user = findUser(await g.users!.get(), username);
  const ok = await verifyPassword(password, user?.passwordHash ?? (await dummyPasswordHash()));
  return ok && user?.enabled ? user : undefined;
}

export interface Openable {
  readonly platform: Platform;
  readonly key: StoredKey;
  readonly bundleTitle: string;
}

/** The account's platforms that can open now (enabled, a usable key, the bundle built), in the account's order. */
export async function openablePlatforms(g: Gateway, user: KbUser): Promise<Openable[]> {
  const { platforms } = await g.registry.get();
  const now = g.now();
  const out: Openable[] = [];
  for (const id of user.platforms) {
    const platform = platforms.find((p) => p.id === id);
    const key = platform?.keys.filter((k) => isUsable(k, now)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    if (!platform || !platform.enabled || !key || !(await g.bundleReady(platform.bundle))) continue;
    out.push({ platform, key, bundleTitle: g.bundles.bundles.find((b) => b.id === platform.bundle)?.title ?? platform.name });
  }
  return out;
}

/**
 * A session cookie for the account on one of its platforms: the one asked for, or at
 * sign-in the first that can open. A platform the account was not given never opens.
 */
/** A handbook an account was given, and whether it can open now (see openablePlatforms). */
export interface AccountHandbook {
  readonly platform: Platform;
  readonly bundleTitle: string;
  readonly available: boolean;
  /** Where the handbook opens: its first documentation root, e.g. /kb/controller/. */
  readonly url: string;
}

/**
 * Every registered platform the account was given, in its order, each marked whether it
 * can open now, so the KB home can show the ones that cannot (disabled, no usable key, or
 * not built on this server) without offering to open them.
 */
export async function accountHandbooks(g: Gateway, user: KbUser): Promise<AccountHandbook[]> {
  const { platforms } = await g.registry.get();
  const open = new Set((await openablePlatforms(g, user)).map((o) => o.platform.id));
  return user.platforms.flatMap((id) => {
    const platform = platforms.find((p) => p.id === id);
    if (!platform) return [];
    const bundle = g.bundles.bundles.find((b) => b.id === platform.bundle);
    const url = `${g.bundles.basePath}/${bundle?.routes[0] ?? ''}${bundle ? '/' : ''}`;
    return [{ platform, bundleTitle: bundle?.title ?? platform.name, available: open.has(id), url }];
  });
}

async function accountSession(g: Gateway, user: KbUser, via: 'login' | 'switch', wanted?: string): Promise<string> {
  const openable = await openablePlatforms(g, user);
  const pick = wanted === undefined ? openable[0] : openable.find((o) => o.platform.id === wanted);
  if (!pick) {
    if (wanted !== undefined && !user.platforms.includes(wanted)) {
      throw new GatewayError(403, 'not_allowed', 'This account cannot open that documentation.');
    }
    throw new GatewayError(503, 'login_unavailable', 'The Knowledge Base is not available for this account right now.');
  }
  const now = g.now();
  const iat = Math.floor(now.getTime() / 1000);
  const claims: AccessClaims = {
    v: 1, tid: randomBytes(16).toString('base64url'), pid: pick.platform.id, kp: pick.key.prefix,
    sub: user.username, name: user.name ?? user.username,
    ...(user.username.includes('@') ? { email: user.username } : {}),
    acct: true, iat, exp: iat + g.config.tokenTtlSeconds,
  };
  await g.audit({ event: 'session_started', platform: pick.platform.id, prefix: pick.key.prefix, detail: { user: user.username, via, tid: claims.tid } });
  return sessionCookie(issueToken(claims, g.secret), g.config.tokenTtlSeconds, g.bundles.basePath, g.config.secureCookies);
}

/** Opens a KB session for the account and sends the browser into the KB. */
async function signedIn(g: Gateway, res: ServerResponse, user: KbUser): Promise<void> {
  const cookie = await accountSession(g, user, 'login');
  res.writeHead(303, { location: `${g.bundles.basePath}/`, 'set-cookie': cookie, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' });
  res.end();
}

/**
 * POST auth/switch/ {"platform": "<id>"}: a signed-in KB account moves to another of
 * its platforms. The old session ends and a new one, for that platform only, begins.
 * JSON only, so another site cannot send it without the browser's CORS preflight.
 */
export async function handleSwitch(g: Gateway, req: IncomingMessage, res: ServerResponse): Promise<void> {
  checkRequest(g, req);
  const type = (req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') throw new GatewayError(415, 'unsupported_media_type', 'Send {"platform": "<id>"} as application/json');
  const { claims } = await authenticateSession(g, req);
  if (!claims.acct || req.headers.authorization) throw new GatewayError(403, 'not_allowed', 'Only a Knowledge Base account can switch documentation.');
  const body = await readJson(req);
  const wanted = (body as { platform?: unknown } | null)?.platform;
  if (typeof wanted !== 'string' || !wanted) throw new GatewayError(400, 'invalid_request', 'Say which platform: {"platform": "<id>"}');
  const user = findUser(await g.users!.get(), claims.sub);
  if (!user || !user.enabled) invalidToken();
  const cookie = await accountSession(g, user, 'switch', wanted);
  const now = g.now().getTime();
  g.loggedOut.set(claims.tid, true, claims.exp * 1000, now);
  sendJson(res, 200, { home_url: `${g.bundles.basePath}/` }, { 'set-cookie': cookie });
}

export async function handleLogin(g: Gateway, req: IncomingMessage, res: ServerResponse): Promise<void> {
  checkRequest(g, req);
  const form = await readForm(req);
  const username = (form.get('username') ?? '').trim().slice(0, 254);
  const password = form.get('password') ?? '';
  if (!username || !password || password.length > 1024 || /[\u0000-\u001f\u007f]/.test(username)) {
    sendPage(g, res, 400, loginView(g, { error: 'Enter your email and password.', username }));
    return;
  }
  const lockKey = username.toLowerCase();
  const nowMs = g.now().getTime();
  const failures = g.loginFailures.get(lockKey, nowMs) ?? 0;
  if (failures >= MAX_FAILURES) {
    sendPage(g, res, 429, loginView(g, { error: LOCKED, username }), { 'retry-after': String(LOCK_SECONDS) });
    return;
  }
  const user = await checkAccount(g, username, password);
  if (!user) {
    try {
      g.loginFailures.set(lockKey, failures + 1, nowMs + LOCK_SECONDS * 1000, nowMs);
    } catch {
      // full of live entries under a flood: the per-IP limit still applies
    }
    await g.audit({ event: 'login_failed', platform: findUser(await g.users!.get(), username)?.platforms[0] ?? 'unknown', detail: { user: lockKey.slice(0, 200), ip: clientIp(req, g.config.trustProxy) } });
    sendPage(g, res, 401, loginView(g, { error: WRONG, username }));
    return;
  }
  try {
    await signedIn(g, res, user);
    g.loginFailures.take(lockKey, nowMs);
  } catch (err) {
    if (!(err instanceof GatewayError)) throw err;
    sendPage(g, res, err.status, loginView(g, { error: err.message, username }));
  }
}
