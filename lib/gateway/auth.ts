/**
 * The integration API a platform's backend calls (all under <basePath>/api/v1/):
 *
 *   GET  integration/status/  key → which platform, key state, bundle
 *   POST auth/token/          key (+ optional user details for the audit log) → short-lived access token
 *   GET  auth/launch/?code=   one-time browser link → session cookie → the platform's docs
 *   POST auth/logout/         ends a session (Bearer token or cookie)
 *   GET  session/             the signed-in reader and their platform, for the KB dashboard
 *
 * The Integration Key is the only credential. The platform is always the one the
 * key belongs to: nothing in a request can name another one. User details a
 * platform sends are recorded as given; the platform vouches for them.
 */
import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { findUser } from '../accounts/users.ts';
import { accountHandbooks } from './login.ts';
import { findBundle } from '../bundles/config.ts';
import { parseKey } from '../integration/keys.ts';
import { authenticateKey, IntegrationError, keyStatus, type Platform } from '../integration/registry.ts';
import { fromIntegrationError, GatewayError } from './errors.ts';
import { clientIp, readJson, sendJson, sessionCookie, sessionToken } from './http.ts';
import type { Gateway } from './server.ts';
import { invalidToken, issueToken, readToken, type AccessClaims } from './tokens.ts';

const LAUNCH_CODE_SECONDS = 30;

function limit(g: Gateway, which: keyof Gateway['limiters'], key: string): void {
  const verdict = g.limiters[which].take(key, g.now().getTime());
  if (!verdict.ok) {
    throw new GatewayError(429, 'rate_limited', 'Too many requests; slow down', { 'retry-after': String(verdict.retryAfterSeconds) });
  }
}

/** Authenticates a platform backend by its Integration Key. */
async function authenticatePlatform(g: Gateway, req: IncomingMessage) {
  const ip = clientIp(req, g.config.trustProxy);
  limit(g, 'auth', `ip:${ip}`);
  const header = req.headers['x-kb-integration-key'];
  const raw = Array.isArray(header) ? header[0] : header;
  if (!raw) throw new GatewayError(401, 'missing_key', 'Send the Integration Key in the X-KB-Integration-Key header');

  const registry = await g.registry.get();
  try {
    const auth = authenticateKey(registry, raw, { now: g.now(), pepper: g.config.pepper });
    limit(g, 'key', `key:${auth.key.prefix}`);
    return { ...auth, ip };
  } catch (err) {
    if (!(err instanceof IntegrationError)) throw err;
    const prefix = parseKey(raw)?.prefix;
    const owner = prefix ? registry.platforms.find((p) => p.keys.some((k) => k.prefix === prefix))?.id : undefined;
    await g.audit({ event: 'key_auth_failed', platform: owner ?? 'unknown', ...(prefix ? { prefix } : {}), detail: { reason: err.code, ip } });
    throw fromIntegrationError(err);
  }
}

/** Authenticates a reader by session token, re-checking the key and platform it came from. */
export async function authenticateSession(g: Gateway, req: IncomingMessage): Promise<{ claims: AccessClaims; platform: Platform }> {
  const raw = sessionToken(req);
  if (!raw) throw new GatewayError(401, 'not_signed_in', 'You are not signed in to the knowledge base');
  const now = g.now();
  const claims = readToken(raw, g.secret, now);
  if (g.loggedOut.has(claims.tid, now.getTime())) invalidToken();

  const platform = (await g.registry.get()).platforms.find((p) => p.id === claims.pid);
  const key = platform?.keys.find((k) => k.prefix === claims.kp);
  if (!platform || !key) invalidToken();
  const status = keyStatus(key, now);
  if (status === 'revoked') throw new GatewayError(401, 'key_revoked', 'The Integration Key this session came from has been revoked');
  if (status === 'expired') throw new GatewayError(401, 'key_expired', 'The Integration Key this session came from has expired');
  if (!platform.enabled) throw new GatewayError(403, 'platform_disabled', `Platform "${platform.id}" is disabled`);
  if (claims.acct) {
    // A KB account's session lasts only while the account does, for its own platform.
    const user = g.users ? findUser(await g.users.get(), claims.sub) : undefined;
    if (!user || !user.enabled || !user.platforms.includes(platform.id)) invalidToken();
  }
  return { claims, platform };
}

export async function handleStatus(g: Gateway, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const { platform, key, status } = await authenticatePlatform(g, req);
  sendJson(res, 200, {
    platform: { id: platform.id, name: platform.name, enabled: platform.enabled, domains: platform.domains },
    key: { prefix: key.prefix, status },
    bundle: { id: platform.bundle, available: await g.bundleReady(platform.bundle) },
    integration_url: g.config.integrationUrl,
    token_ttl_seconds: g.config.tokenTtlSeconds,
  });
}

const PRINTABLE = /^[^\u0000-\u001f\u007f]{1,200}$/;
const ROLE = /^[^\u0000-\u001f\u007f]{1,100}$/;
const EMAIL = /^[^\s@\u0000-\u001f\u007f]{1,64}@[^\s@\u0000-\u001f\u007f]+\.[^\s@\u0000-\u001f\u007f]+$/;
const MAX_EMAIL = 254;

interface UserDetails {
  readonly sub: string;
  readonly name?: string;
  readonly email?: string;
  readonly role?: string;
}

const USER_FIELDS: readonly { field: keyof UserDetails; valid: (v: string) => boolean; rule: string }[] = [
  { field: 'sub', valid: (v) => PRINTABLE.test(v), rule: '1-200 printable characters' },
  { field: 'name', valid: (v) => PRINTABLE.test(v), rule: '1-200 printable characters' },
  { field: 'email', valid: (v) => v.length <= MAX_EMAIL && EMAIL.test(v), rule: 'an email address' },
  { field: 'role', valid: (v) => ROLE.test(v), rule: '1-100 printable characters' },
];

/** Optional, unsigned details about the user, for the audit log and the KB dashboard only. */
function userOf(body: Record<string, unknown>): UserDetails {
  const user: Record<string, string> = {};
  for (const { field, valid, rule } of USER_FIELDS) {
    const v = body[field];
    if (v === undefined) continue;
    if (typeof v !== 'string' || !valid(v)) throw new GatewayError(400, 'invalid_request', `"${field}" must be ${rule}`);
    user[field] = v;
  }
  return { ...user, sub: user.sub ?? 'unknown' };
}

/** The user as the KB shows them: the platform's own words, no credential. */
function userView(u: UserDetails): Record<string, string> {
  return { id: u.sub, ...(u.name ? { name: u.name } : {}), ...(u.email ? { email: u.email } : {}), ...(u.role ? { role: u.role } : {}) };
}

export async function handleToken(g: Gateway, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const { platform, key } = await authenticatePlatform(g, req);
  const body = await readJson(req);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new GatewayError(400, 'invalid_request', 'The body, if any, must be a JSON object such as {"sub": "<user id>", "name": "<user name>"}');
  }
  const { launch } = body as { launch?: unknown };
  const user = userOf(body as Record<string, unknown>);
  if (!(await g.bundleReady(platform.bundle))) {
    throw new GatewayError(503, 'bundle_unavailable', `The documentation bundle "${platform.bundle}" is not available`);
  }
  const now = g.now();
  const iat = Math.floor(now.getTime() / 1000);
  const access: AccessClaims = {
    v: 1, tid: randomBytes(16).toString('base64url'), pid: platform.id, kp: key.prefix,
    ...user, iat, exp: iat + g.config.tokenTtlSeconds,
  };
  const token = issueToken(access, g.secret);
  const base = `${g.config.publicUrl}${g.bundles.basePath}`;

  let launchUrl: string | undefined;
  if (launch === true) {
    const code = randomBytes(32).toString('base64url');
    g.launchCodes.set(code, { token, exp: access.exp }, now.getTime() + LAUNCH_CODE_SECONDS * 1000, now.getTime());
    launchUrl = `${base}/api/v1/auth/launch/?code=${code}`;
  }
  await g.audit({ event: 'token_issued', platform: platform.id, prefix: key.prefix, detail: { user: user.sub, ...(user.name ? { name: user.name } : {}), tid: access.tid } });
  sendJson(res, 200, {
    token_type: 'Bearer',
    access_token: token,
    expires_in: g.config.tokenTtlSeconds,
    expires_at: new Date(access.exp * 1000).toISOString(),
    platform: { id: platform.id, name: platform.name },
    user: userView(user),
    bundle: platform.bundle,
    // The KB home: the platform's dashboard, which links into its handbook.
    docs_url: `${base}/`,
    ...(launchUrl ? { launch_url: launchUrl } : {}),
  });
}

export async function handleLaunch(g: Gateway, req: IncomingMessage, res: ServerResponse, url: URL): Promise<void> {
  const now = g.now();
  const entry = g.launchCodes.take(url.searchParams.get('code') ?? '', now.getTime());
  if (!entry) throw new GatewayError(401, 'launch_expired', 'This sign-in link has expired or was already used');
  const session = await authenticateSession(g, { headers: { authorization: `Bearer ${entry.token}` } } as IncomingMessage);
  const maxAge = entry.exp - Math.floor(now.getTime() / 1000);
  await g.audit({ event: 'session_started', platform: session.platform.id, prefix: session.claims.kp, detail: { user: session.claims.sub, tid: session.claims.tid } });
  res.writeHead(303, {
    location: `${g.bundles.basePath}/`,
    'set-cookie': sessionCookie(entry.token, maxAge, g.bundles.basePath, g.config.secureCookies),
    'cache-control': 'no-store',
    'referrer-policy': 'no-referrer',
  });
  res.end();
}

/** Who is signed in, for the dashboard. Never returns the token or anything secret. */
export async function handleSession(g: Gateway, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const { claims, platform } = await authenticateSession(g, req);
  const bundle = findBundle(g.bundles, platform.bundle);
  // A KB account given several platforms: all of them (this one included), each marked whether it can open now.
  const account = claims.acct && !req.headers.authorization && g.users ? findUser(await g.users.get(), claims.sub) : undefined;
  const choices = account ? await accountHandbooks(g, account) : [];
  sendJson(res, 200, {
    platform: { id: platform.id, name: platform.name },
    user: userView(claims),
    bundle: { id: bundle.id, title: bundle.title },
    access: { status: 'active', expires_at: new Date(claims.exp * 1000).toISOString() },
    // 'platform': the platform signs each request in (proxy mode, a Bearer token), so the
    // platform's own login is the only check and the KB keeps no session of its own.
    // 'kb': a browser session the KB keeps from a launch link, which the KB can end.
    // 'account': a session from the KB's own sign-in form (a KB account), which it can end.
    signed_in_by: req.headers.authorization?.startsWith('Bearer ') ? 'platform' : claims.acct ? 'account' : 'kb',
    home_url: `${g.bundles.basePath}/`,
    ...(choices.length > 1 ? { platforms: choices.map((c) => ({ id: c.platform.id, name: c.platform.name, bundle_title: c.bundleTitle, available: c.available, url: c.url })) } : {}),
  });
}

export async function handleLogout(g: Gateway, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const raw = sessionToken(req);
  const now = g.now();
  let claims: AccessClaims | undefined;
  try {
    claims = raw ? readToken(raw, g.secret, now) : undefined;
  } catch {
    claims = undefined; // logging out an invalid session still clears the cookie
  }
  if (claims && !g.loggedOut.has(claims.tid, now.getTime())) {
    g.loggedOut.set(claims.tid, true, claims.exp * 1000, now.getTime());
    await g.audit({ event: 'session_ended', platform: claims.pid, prefix: claims.kp, detail: { user: claims.sub, tid: claims.tid } });
  }
  res.writeHead(204, {
    'set-cookie': sessionCookie('', 0, g.bundles.basePath, g.config.secureCookies),
    'cache-control': 'no-store',
  });
  res.end();
}
