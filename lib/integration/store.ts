/**
 * Keeps the registry in a JSON file: no database.
 *
 *  - Writes are atomic: a private temp file is written, flushed, then renamed over the
 *    registry, so a reader or a crash never sees half a file.
 *  - The file is created with mode 0600: it holds key hashes, and only the KB's own
 *    user needs to read it.
 *  - Changes run under a lock file, so two CLI commands at once cannot lose an update.
 *  - A long-running reader (the KB server) re-reads the file when it is replaced, and
 *    keeps serving the last good registry if a hand edit breaks it.
 */
import { randomBytes } from 'node:crypto';
import { mkdir, open, readFile, rename, stat, unlink } from 'node:fs/promises';
import { dirname } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { appendAudit } from './audit.ts';
import { parseRegistry } from './schema.ts';
import { EMPTY_REGISTRY, type Change, type Registry } from './types.ts';

const FILE_MODE = 0o600;
const DIR_MODE = 0o700;

function isMissing(err: unknown): boolean {
  return (err as NodeJS.ErrnoException)?.code === 'ENOENT';
}

export async function loadRegistry(file: string): Promise<Registry> {
  let text: string;
  try {
    text = await readFile(file, 'utf8');
  } catch (err) {
    if (isMissing(err)) return EMPTY_REGISTRY;
    throw err;
  }
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid registry file: ${file} is not valid JSON (${(err as Error).message})`);
  }
  return parseRegistry(json);
}

export async function saveRegistry(file: string, registry: Registry): Promise<void> {
  await mkdir(dirname(file), { recursive: true, mode: DIR_MODE });
  const temp = `${file}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`;
  const handle = await open(temp, 'wx', FILE_MODE);
  try {
    await handle.writeFile(`${JSON.stringify(registry, null, 2)}\n`, 'utf8');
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

/** Returns a warning when the registry file can be read by other users. */
export async function permissionWarning(file: string): Promise<string | undefined> {
  if (process.platform === 'win32') return undefined;
  try {
    const { mode } = await stat(file);
    if ((mode & 0o077) === 0) return undefined;
    return `${file} is readable by other users (mode ${(mode & 0o777).toString(8)}); run: chmod 600 "${file}"`;
  } catch (err) {
    if (isMissing(err)) return undefined;
    throw err;
  }
}

export interface LockOptions {
  /** How long to wait for another process to finish. */
  readonly timeoutMs?: number;
  /** A lock older than this is assumed to belong to a crashed process. */
  readonly staleMs?: number;
}

export async function withLock<T>(file: string, fn: () => Promise<T>, opts: LockOptions = {}): Promise<T> {
  const { timeoutMs = 5_000, staleMs = 30_000 } = opts;
  const lock = `${file}.lock`;
  await mkdir(dirname(file), { recursive: true, mode: DIR_MODE });
  const started = Date.now();
  for (;;) {
    try {
      const handle = await open(lock, 'wx', FILE_MODE);
      await handle.writeFile(`${process.pid}\n`);
      await handle.close();
      break;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'EEXIST') throw err;
      const held = await stat(lock).catch(() => undefined);
      if (held && Date.now() - held.mtimeMs > staleMs) {
        await unlink(lock).catch(() => undefined);
        continue;
      }
      if (Date.now() - started > timeoutMs) {
        throw new Error(
          `The registry is locked by another process (${lock}). If no other kb:platform command is running, delete that file.`,
        );
      }
      await sleep(25 + Math.random() * 50);
    }
  }
  try {
    return await fn();
  } finally {
    await unlink(lock).catch(() => undefined);
  }
}

/**
 * Loads the registry, applies one change and saves it, all under the lock. When an
 * audit log is given, the change's events are appended once the registry is saved.
 */
export async function updateRegistry<T>(
  file: string,
  apply: (registry: Registry) => Change<T>,
  opts: LockOptions & { readonly auditLog?: string } = {},
): Promise<Change<T>> {
  return withLock(
    file,
    async () => {
      const result = apply(await loadRegistry(file));
      await saveRegistry(file, result.registry);
      if (opts.auditLog) await appendAudit(opts.auditLog, result.audit);
      return result;
    },
    opts,
  );
}

export interface RegistryReader {
  get(): Promise<Registry>;
}

/**
 * For a long-running server: re-reads the registry when the file is replaced
 * (a new inode, size or mtime), at most once per checkEveryMs.
 */
export function createRegistryReader(
  file: string,
  opts: { readonly checkEveryMs?: number; readonly onError?: (err: Error) => void } = {},
): RegistryReader {
  const { checkEveryMs = 1_000, onError = () => undefined } = opts;
  let current: Registry | undefined;
  let signature = '';
  let checkedAt = 0;

  async function signatureOf(): Promise<string> {
    try {
      const s = await stat(file);
      return `${s.ino}:${s.size}:${s.mtimeMs}`;
    } catch (err) {
      if (isMissing(err)) return 'missing';
      throw err;
    }
  }

  return {
    async get() {
      if (current && Date.now() - checkedAt < checkEveryMs) return current;
      checkedAt = Date.now();
      const next = await signatureOf();
      if (current && next === signature) return current;
      try {
        current = await loadRegistry(file);
        signature = next;
      } catch (err) {
        if (!current) throw err;
        signature = next; // report a broken file once, not on every request
        onError(err as Error);
      }
      return current;
    },
  };
}
