/**
 * KB access tokens: short-lived, HMAC-signed, opaque to platforms.
 *
 *   kbt_<base64url(JSON claims)>.<base64url(HMAC-SHA256)>
 *
 * The signing secret is derived from KB_KEY_PEPPER, so there is no second secret to
 * manage; changing the pepper ends every session along with every key. A token
 * names the key it was issued with (kp): each request re-checks that key and its
 * platform, so revoking a key or disabling a platform stops its tokens at once.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { GatewayError } from './errors.ts';

export interface AccessClaims {
  readonly v: 1;
  /** Token id, for logout and the audit log. */
  readonly tid: string;
  /** Platform id. */
  readonly pid: string;
  /** Prefix of the Integration Key the token was issued with. */
  readonly kp: string;
  /** User id on the platform. */
  readonly sub: string;
  readonly name?: string;
  /** User's email and role, as the platform sent them; shown on the KB dashboard. */
  readonly email?: string;
  readonly role?: string;
  /** Set when the session came from a KB account (the sign-in form); `sub` is its username. */
  readonly acct?: true;
  readonly iat: number;
  readonly exp: number;
}

const PREFIX = 'kbt_';
const SHAPE = /^kbt_([A-Za-z0-9_-]{1,2048})\.([A-Za-z0-9_-]{43})$/;

export function tokenSecret(pepper: string): Buffer {
  return createHmac('sha256', pepper).update('kb-access-token/v1').digest();
}

function mac(secret: Buffer, body: string): string {
  return createHmac('sha256', secret).update(body).digest('base64url');
}

export function issueToken(claims: AccessClaims, secret: Buffer): string {
  const body = Buffer.from(JSON.stringify(claims)).toString('base64url');
  return `${PREFIX}${body}.${mac(secret, body)}`;
}

export function invalidToken(): never {
  throw new GatewayError(401, 'invalid_token', 'The KB session is not valid or has expired; open the KB from your platform again');
}

export function readToken(raw: string, secret: Buffer, now: Date): AccessClaims {
  const match = SHAPE.exec(raw);
  if (!match) invalidToken();
  const [, body, signature] = match;
  const expected = Buffer.from(mac(secret, body));
  if (!timingSafeEqual(expected, Buffer.from(signature))) invalidToken();
  let claims: AccessClaims;
  try {
    claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    invalidToken();
  }
  if (claims?.v !== 1 || typeof claims.exp !== 'number' || claims.exp <= now.getTime() / 1000) invalidToken();
  return claims;
}
