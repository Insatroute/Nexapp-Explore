/**
 * Checks a username and password against a platform's own login, for the form on the
 * KB's sign-in page. The KB keeps no accounts: the platform decides, and the KB only
 * learns whether it said yes and who the user is.
 *
 * Speaks the Nexapp Controller's session-login API (account_security/api/auth_views.py):
 *
 *   POST api/v1/account/login/         {username, password} → ok | totp_required | setup_required
 *   POST api/v1/account/login/verify/  {token}              → ok (2FA code or backup code)
 *   GET  api/v1/account/me/                                 → {username, email}
 *   POST api/v1/account/logout/                             → ends the session
 *
 * The platform session a sign-in opens is only used to read who the user is, then
 * ended at once. Passwords and codes are never logged or kept; between the password
 * and the code steps only the platform's session cookie is held, in memory.
 */
import { GatewayError } from './errors.ts';

export type LoginStep =
  | { readonly kind: 'ok'; readonly user: { readonly username: string; readonly email?: string } }
  /** Password accepted; the platform asks for a 2FA code. `session` is the platform's cookie. */
  | { readonly kind: 'code'; readonly session: string }
  /** The platform said no. `message` is the platform's own words, safe to show. */
  | { readonly kind: 'refused'; readonly status: number; readonly message: string };

export interface PlatformLogin {
  signIn(username: string, password: string): Promise<LoginStep>;
  verify(session: string, code: string): Promise<LoginStep>;
}

// The Controller can take ~20 s to turn down an unknown user while it tries its other
// login backends (LDAP, TACACS+) in turn, so wait longer than that.
const TIMEOUT_MS = 30_000;
const FALLBACK = 'The sign-in did not work. Try again.';
const SETUP = 'Finish setting up your account on your platform first, then sign in here.';

type Fetch = typeof fetch;

function unreachable(): never {
  throw new GatewayError(502, 'login_unavailable', 'The sign-in service is not answering. Try again in a moment.');
}

/** `name=value` pairs from the platform's Set-Cookie headers, as one Cookie header. */
function cookiesOf(res: Response, previous = ''): string {
  const jar = new Map(previous.split('; ').filter(Boolean).map((c) => [c.slice(0, c.indexOf('=')), c] as const));
  for (const line of res.headers.getSetCookie()) {
    const pair = line.split(';')[0].trim();
    const at = pair.indexOf('=');
    if (at > 0) jar.set(pair.slice(0, at), pair);
  }
  return [...jar.values()].join('; ');
}

async function detailOf(res: Response): Promise<string> {
  const body = (await res.json().catch(() => undefined)) as { detail?: unknown } | undefined;
  const detail = typeof body?.detail === 'string' ? body.detail.trim() : '';
  return detail && detail.length <= 300 ? detail : FALLBACK;
}

export function controllerLogin(baseUrl: string, fetchImpl: Fetch = fetch): PlatformLogin {
  const api = `${baseUrl}/api/v1/account/`;

  const call = async (path: string, init: { method: string; cookie?: string; body?: unknown }): Promise<Response> => {
    try {
      return await fetchImpl(`${api}${path}`, {
        method: init.method,
        redirect: 'manual',
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: {
          accept: 'application/json',
          ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}),
          ...(init.cookie ? { cookie: init.cookie } : {}),
        },
        ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
      });
    } catch {
      unreachable();
    }
  };

  const logout = async (cookie: string): Promise<void> => {
    await call('logout/', { method: 'POST', cookie }).then((r) => r.body?.cancel(), () => undefined);
  };

  /** Reads who signed in, then ends the platform session the sign-in opened. */
  const finish = async (cookie: string): Promise<LoginStep> => {
    try {
      const res = await call('me/', { method: 'GET', cookie });
      const me = (res.ok ? await res.json().catch(() => undefined) : undefined) as { username?: unknown; email?: unknown } | undefined;
      if (typeof me?.username !== 'string' || !me.username) return { kind: 'refused', status: 401, message: FALLBACK };
      const email = typeof me.email === 'string' && me.email ? me.email : undefined;
      return { kind: 'ok', user: { username: me.username, ...(email ? { email } : {}) } };
    } finally {
      await logout(cookie);
    }
  };

  /** The answer to the password or the code step. */
  const answer = async (res: Response, cookie: string): Promise<LoginStep> => {
    if (res.status === 400 || res.status === 403 || res.status === 429) {
      return { kind: 'refused', status: res.status === 429 ? 429 : 401, message: await detailOf(res) };
    }
    if (res.status !== 200) {
      await res.body?.cancel();
      unreachable();
    }
    const { status } = ((await res.json().catch(() => ({}))) ?? {}) as { status?: unknown };
    if (status === 'ok') return finish(cookie);
    if (status === 'totp_required' && cookie) return { kind: 'code', session: cookie };
    await logout(cookie);
    return { kind: 'refused', status: 403, message: status === 'setup_required' ? SETUP : FALLBACK };
  };

  return {
    async signIn(username, password) {
      const res = await call('login/', { method: 'POST', body: { username, password } });
      return answer(res, cookiesOf(res));
    },
    async verify(session, code) {
      const res = await call('login/verify/', { method: 'POST', cookie: session, body: { token: code } });
      return answer(res, cookiesOf(res, session));
    },
  };
}
