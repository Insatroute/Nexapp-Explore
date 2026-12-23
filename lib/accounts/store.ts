/**
 * Keeps the KB sign-in accounts in a JSON file, the same way the platform registry is
 * kept (lib/integration/store.ts): atomic writes, mode 0600, a lock file around each
 * change, and a server-side reader that picks up a replaced file.
 */
import { randomBytes } from 'node:crypto';
import { mkdir, open, readFile, rename, stat, unlink } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { setting, type Env } from '../integration/config.ts';
import { withLock } from '../integration/store.ts';
import { EMPTY_USERS, parseUsers, type UserFile } from './users.ts';

/** KB_USERS_FILE, default ./kb-users.json. */
export function usersFileOf(env: Env, cwd: string): string {
  return resolve(cwd, setting(env, 'KB_USERS_FILE') ?? 'kb-users.json');
}

const isMissing = (err: unknown) => (err as NodeJS.ErrnoException)?.code === 'ENOENT';

export async function loadUsers(file: string): Promise<UserFile> {
  let text: string;
  try {
    text = await readFile(file, 'utf8');
  } catch (err) {
    if (isMissing(err)) return EMPTY_USERS;
    throw err;
  }
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid users file: ${file} is not valid JSON (${(err as Error).message})`);
  }
  return parseUsers(json);
}

export async function saveUsers(file: string, users: UserFile): Promise<void> {
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  const temp = `${file}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`;
  const handle = await open(temp, 'wx', 0o600);
  try {
    await handle.writeFile(`${JSON.stringify(users, null, 2)}\n`, 'utf8');
    await handle.sync();
  } finally {
    await handle.close();
  }
  try {
    await rename(temp, file);
  } catch (err) {
    await unlink(temp).catch(() => undefined);
    throw err;
  }
}

/** Loads the file, applies one change and saves it, under the lock. */
export function updateUsers(file: string, apply: (users: UserFile) => UserFile | Promise<UserFile>): Promise<UserFile> {
  return withLock(file, async () => {
    const next = await apply(await loadUsers(file));
    await saveUsers(file, next);
    return next;
  });
}

export interface UserReader {
  get(): Promise<UserFile>;
}

/** For the KB server: re-reads the file when it is replaced, at most once per checkEveryMs. */
export function createUserReader(file: string, opts: { checkEveryMs?: number; onError?: (err: Error) => void } = {}): UserReader {
  const { checkEveryMs = 1_000, onError = () => undefined } = opts;
  let current: UserFile | undefined;
  let signature = '';
  let checkedAt = 0;
  return {
    async get() {
      if (current && Date.now() - checkedAt < checkEveryMs) return current;
      checkedAt = Date.now();
      const s = await stat(file).catch((err) => (isMissing(err) ? undefined : Promise.reject(err)));
      const next = s ? `${s.ino}:${s.size}:${s.mtimeMs}` : 'missing';
      if (current && next === signature) return current;
      try {
        current = await loadUsers(file);
      } catch (err) {
        if (!current) throw err;
        onError(err as Error); // keep the last good accounts; report a broken file once
      }
      signature = next;
      return current;
    },
  };
}
