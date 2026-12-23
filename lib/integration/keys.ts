/**
 * Integration API Keys: how they are made, stored and checked.
 *
 * Format:  nxkb_<prefix>_<secret>
 *   prefix  12 hex characters (48 random bits): PUBLIC, stored in plain, used to
 *           find the key's row and to show the key masked in the admin panel.
 *   secret  43 base64url characters (256 random bits): never stored.
 *
 * Only HMAC-SHA256(pepper, whole key) is stored. The pepper is a server secret
 * (KB_KEY_PEPPER) kept outside the database, so a leaked database alone cannot
 * be used to test guesses offline. A slow password hash (scrypt, bcrypt) is not
 * needed here: the key is 256 random bits, not something a person chose.
 *
 * Plain Node, no Next imports: used by route handlers, server actions, the CLI
 * and the tests alike.
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const KEY_SCHEME = 'nxkb';
const KEY_PATTERN = /^nxkb_([0-9a-f]{12})_([A-Za-z0-9_-]{43})$/;

export interface GeneratedKey {
  /** The full key. Shown to the admin ONCE, then forgotten. */
  readonly plaintext: string;
  readonly prefix: string;
  /** What is stored. */
  readonly hash: string;
}

export function hashKey(plaintext: string, pepper: string): string {
  if (!pepper) throw new Error('hashKey needs a non-empty pepper (KB_KEY_PEPPER)');
  return createHmac('sha256', pepper).update(plaintext, 'utf8').digest('hex');
}

export function generateKey(pepper: string): GeneratedKey {
  const prefix = randomBytes(6).toString('hex');
  const secret = randomBytes(32).toString('base64url');
  const plaintext = `${KEY_SCHEME}_${prefix}_${secret}`;
  return Object.freeze({ plaintext, prefix, hash: hashKey(plaintext, pepper) });
}

/** The public prefix of a well-formed key; undefined for anything else. */
export function parseKey(raw: string): { prefix: string } | undefined {
  const m = KEY_PATTERN.exec(raw.trim());
  return m ? { prefix: m[1] } : undefined;
}

/** Constant-time comparison of two stored-form hashes. */
export function hashesMatch(a: string, b: string): boolean {
  const x = Buffer.from(a, 'utf8');
  const y = Buffer.from(b, 'utf8');
  return x.length === y.length && timingSafeEqual(x, y);
}

/** How a key is shown after it has been issued. */
export function maskKey(prefix: string): string {
  return `${KEY_SCHEME}_${prefix}_${'•'.repeat(8)}`;
}
