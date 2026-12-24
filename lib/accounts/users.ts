/**
 * Knowledge Base sign-in accounts, for the form on the KB's sign-in page.
 *
 * The KB's own accounts, separate from any platform's logins. They are kept in a JSON
 * file (no database), written only by `npm run kb:user`, and each one is given one or
 * more registered platforms: it opens those platforms' documentation and nothing else,
 * one at a time (a session is always for one platform; the reader can switch).
 * Older files with a single "platform" still load.
 *
 * Passwords are never stored: only a scrypt hash with a per-user random salt.
 * The file is plain data and every change returns a new copy.
 */
import { randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { ID_PATTERN } from '../integration/validate.ts';

export const USERS_VERSION = 1;

export interface KbUser {
  /** What the person types to sign in: an email address or a plain name, lower case. */
  readonly username: string;
  /** Shown on the KB dashboard. */
  readonly name?: string;
  /** The registered platforms whose documentation this account may open; the first opens at sign-in. */
  readonly platforms: readonly string[];
  readonly passwordHash: string;
  readonly enabled: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface UserFile {
  readonly version: typeof USERS_VERSION;
  readonly users: readonly KbUser[];
}

export const EMPTY_USERS: UserFile = Object.freeze({ version: USERS_VERSION, users: Object.freeze([]) });

export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._@+-]{1,99}$/;
const NAME_PATTERN = /^[^\u0000-\u001f\u007f]{1,100}$/;
export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 1024;

export class UserError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserError';
  }
}

// ---- passwords ----------------------------------------------------------------

const SCRYPT = { N: 1 << 15, r: 8, p: 1 } as const;
const KEY_LENGTH = 32;
const SALT_BYTES = 16;

function scrypt(password: string, salt: Buffer, opts: ScryptOptions): Promise<Buffer> {
  return new Promise((done, fail) => {
    scryptCb(password.normalize('NFKC'), salt, KEY_LENGTH, { ...opts, maxmem: 128 * opts.N! * opts.r! * 2 }, (err, key) => (err ? fail(err) : done(key)));
  });
}

export function checkPassword(password: string): string | undefined {
  if (password.length < MIN_PASSWORD) return `The password must be at least ${MIN_PASSWORD} characters`;
  if (password.length > MAX_PASSWORD) return `The password must be at most ${MAX_PASSWORD} characters`;
  return undefined;
}

/** `scrypt$N$r$p$<salt>$<hash>`, base64url. */
export async function hashPassword(password: string): Promise<string> {
  const problem = checkPassword(password);
  if (problem) throw new UserError(problem);
  const salt = randomBytes(SALT_BYTES);
  const key = await scrypt(password, salt, SCRYPT);
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64url'), key.toString('base64url')].join('$');
}

const HASH_PATTERN = /^scrypt\$(\d+)\$(\d+)\$(\d+)\$([A-Za-z0-9_-]{16,})\$([A-Za-z0-9_-]{40,})$/;

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const m = HASH_PATTERN.exec(stored);
  if (!m || password.length > MAX_PASSWORD) return false;
  const [N, r, p] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (N > 1 << 20 || r > 32 || p > 16) return false;
  const expected = Buffer.from(m[5], 'base64url');
  const actual = await scrypt(password, Buffer.from(m[4], 'base64url'), { N, r, p });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Checked against when the username is unknown, so a wrong name takes as long as a wrong password. */
let dummyHash: Promise<string> | undefined;
export function dummyPasswordHash(): Promise<string> {
  dummyHash ??= hashPassword(randomBytes(24).toString('base64url'));
  return dummyHash;
}

// ---- the file -------------------------------------------------------------------

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

function checkUser(u: unknown, at: string): KbUser {
  if (!u || typeof u !== 'object' || Array.isArray(u)) throw new UserError(`${at} must be an object`);
  const o = u as Record<string, unknown>;
  const str = (k: string) => (typeof o[k] === 'string' ? (o[k] as string) : undefined);
  const username = str('username');
  if (!username || !USERNAME_PATTERN.test(username)) throw new UserError(`${at}.username is not a valid username`);
  // "platforms" (a list); an older file has one "platform".
  const raw = Array.isArray(o.platforms) ? o.platforms : typeof o.platform === 'string' ? [o.platform] : undefined;
  if (!raw || raw.length === 0) throw new UserError(`${at}.platforms must list at least one platform id`);
  if (raw.some((p) => typeof p !== 'string' || !ID_PATTERN.test(p))) throw new UserError(`${at}.platforms must hold platform ids`);
  const platforms = Object.freeze([...new Set(raw as string[])]);
  const passwordHash = str('passwordHash');
  if (!passwordHash || !HASH_PATTERN.test(passwordHash)) throw new UserError(`${at}.passwordHash is not a password hash`);
  if (typeof o.enabled !== 'boolean') throw new UserError(`${at}.enabled must be true or false`);
  const name = str('name');
  if (o.name !== undefined && (!name || !NAME_PATTERN.test(name))) throw new UserError(`${at}.name must be 1-100 printable characters`);
  const createdAt = str('createdAt');
  const updatedAt = str('updatedAt');
  if (!createdAt || Number.isNaN(Date.parse(createdAt))) throw new UserError(`${at}.createdAt must be a date`);
  if (!updatedAt || Number.isNaN(Date.parse(updatedAt))) throw new UserError(`${at}.updatedAt must be a date`);
  return Object.freeze({ username, ...(name ? { name } : {}), platforms, passwordHash, enabled: o.enabled, createdAt, updatedAt });
}

export function parseUsers(json: unknown): UserFile {
  if (!json || typeof json !== 'object' || Array.isArray(json)) throw new UserError('The users file must be a JSON object');
  const o = json as Record<string, unknown>;
  if (o.version !== USERS_VERSION) throw new UserError(`The users file must have "version": ${USERS_VERSION}`);
  if (!Array.isArray(o.users)) throw new UserError('The users file must have a "users" list');
  const users = o.users.map((u, i) => checkUser(u, `users[${i}]`));
  const seen = new Set<string>();
  for (const u of users) {
    if (seen.has(u.username)) throw new UserError(`The username "${u.username}" appears twice`);
    seen.add(u.username);
  }
  return Object.freeze({ version: USERS_VERSION, users: Object.freeze(users) });
}

export function findUser(file: UserFile, username: string): KbUser | undefined {
  const wanted = normalizeUsername(username);
  return file.users.find((u) => u.username === wanted);
}

// ---- changes (each returns a new file) -------------------------------------------

export function addUser(
  file: UserFile,
  input: { username: string; platforms: readonly string[]; passwordHash: string; name?: string },
  now: Date,
): UserFile {
  const username = normalizeUsername(input.username);
  if (!USERNAME_PATTERN.test(username)) throw new UserError('A username is 2-100 characters: letters, digits and . _ @ + -, starting with a letter or digit');
  const bad = input.platforms.find((p) => !ID_PATTERN.test(p));
  if (bad !== undefined) throw new UserError(`"${bad}" is not a platform id`);
  if (input.platforms.length === 0) throw new UserError('Give the account at least one platform');
  if (input.name !== undefined && !NAME_PATTERN.test(input.name)) throw new UserError('A name is 1-100 printable characters');
  if (findUser(file, username)) throw new UserError(`The username "${username}" is already taken`);
  const at = now.toISOString();
  const user = checkUser({ username, ...(input.name ? { name: input.name } : {}), platforms: input.platforms, passwordHash: input.passwordHash, enabled: true, createdAt: at, updatedAt: at }, 'user');
  return Object.freeze({ version: USERS_VERSION, users: Object.freeze([...file.users, user]) });
}

function changeUser(file: UserFile, username: string, change: Partial<Pick<KbUser, 'passwordHash' | 'enabled' | 'platforms'>>, now: Date): UserFile {
  const target = findUser(file, username);
  if (!target) throw new UserError(`No user "${normalizeUsername(username)}"`);
  const next = Object.freeze({ ...target, ...change, updatedAt: now.toISOString() });
  return Object.freeze({ version: USERS_VERSION, users: Object.freeze(file.users.map((u) => (u === target ? next : u))) });
}

export const setPassword = (file: UserFile, username: string, passwordHash: string, now: Date) => changeUser(file, username, { passwordHash }, now);
export const setEnabled = (file: UserFile, username: string, enabled: boolean, now: Date) => changeUser(file, username, { enabled }, now);

/** Lets the account open these platforms' documentation too. */
export function grantPlatforms(file: UserFile, username: string, platforms: readonly string[], now: Date): UserFile {
  const target = findUser(file, username);
  if (!target) throw new UserError(`No user "${normalizeUsername(username)}"`);
  const bad = platforms.find((p) => !ID_PATTERN.test(p));
  if (bad !== undefined) throw new UserError(`"${bad}" is not a platform id`);
  return changeUser(file, username, { platforms: Object.freeze([...new Set([...target.platforms, ...platforms])]) }, now);
}

/** Takes platforms away from the account; it keeps at least one. */
export function revokePlatforms(file: UserFile, username: string, platforms: readonly string[], now: Date): UserFile {
  const target = findUser(file, username);
  if (!target) throw new UserError(`No user "${normalizeUsername(username)}"`);
  const left = target.platforms.filter((p) => !platforms.includes(p));
  if (left.length === 0) throw new UserError('An account keeps at least one platform; remove the account instead');
  return changeUser(file, username, { platforms: Object.freeze(left) }, now);
}

export function removeUser(file: UserFile, username: string): UserFile {
  const target = findUser(file, username);
  if (!target) throw new UserError(`No user "${normalizeUsername(username)}"`);
  return Object.freeze({ version: USERS_VERSION, users: Object.freeze(file.users.filter((u) => u !== target)) });
}
