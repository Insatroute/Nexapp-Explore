/**
 * npm run kb:user -- <command>: the KB sign-in accounts (see users.ts).
 *
 *   add <username> --platform <id> [--platform <id>...] [--name "<name>"]
 *                                                      new account; asks for its password
 *   grant <username> --platform <id> [--platform <id>...]    let it open more handbooks
 *   revoke <username> --platform <id> [--platform <id>...]   take handbooks away
 *   password <username>                                set a new password
 *   disable <username> | enable <username>             stop or allow sign-in
 *   remove <username>                                  delete the account
 *   list                                               every account, without hashes
 *
 * Passwords are typed without echo (twice) or piped on stdin, never passed as arguments,
 * so they stay out of shell history and process lists.
 */
import { parseArgs } from 'node:util';
import { appendAudit } from '../integration/audit.ts';
import { loadConfig, type Env } from '../integration/config.ts';
import { loadRegistry } from '../integration/store.ts';
import type { AuditEventName } from '../integration/types.ts';
import { loadUsers, updateUsers, usersFileOf } from './store.ts';
import { addUser, checkPassword, grantPlatforms, revokePlatforms, hashPassword, normalizeUsername, removeUser, setEnabled, setPassword, UserError } from './users.ts';

export interface UserCliIo {
  readonly env: Env;
  readonly cwd: string;
  readonly stdout: (text: string) => void;
  readonly stderr: (text: string) => void;
  /** Reads a new password: typed twice without echo, or piped. Resolves undefined when the two differ. */
  readonly readPassword: (prompt: string) => Promise<string | undefined>;
  readonly now?: () => Date;
}

const HELP = `Manage Knowledge Base sign-in accounts (the form on the KB's sign-in page).

  npm run kb:user -- add <username> --platform <id> [--platform <id>...] [--name "<name>"]
  npm run kb:user -- grant <username> --platform <id> [--platform <id>...]
  npm run kb:user -- revoke <username> --platform <id> [--platform <id>...]
  npm run kb:user -- password <username>
  npm run kb:user -- disable <username>
  npm run kb:user -- enable <username>
  npm run kb:user -- remove <username>
  npm run kb:user -- list

Each account opens the documentation of the platforms it is given, one at a time
(the reader switches between them on the KB home). The first one opens at sign-in. The password is asked for (or read
from stdin); it is stored only as a scrypt hash in KB_USERS_FILE (default ./kb-users.json).
`;

export async function runUserCli(argv: readonly string[], io: UserCliIo): Promise<number> {
  let parsed;
  try {
    parsed = parseArgs({
      args: [...argv],
      allowPositionals: true,
      options: { platform: { type: 'string', multiple: true }, name: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
    });
  } catch (err) {
    io.stderr(`${(err as Error).message}\n\n${HELP}`);
    return 2;
  }
  const [command, username, ...extra] = parsed.positionals;
  if (parsed.values.help || !command) {
    io.stdout(HELP);
    return command || parsed.values.help ? 0 : 2;
  }
  const config = loadConfig(io.env, io.cwd);
  const file = usersFileOf(io.env, io.cwd);
  const now = io.now ?? (() => new Date());
  const audit = (event: AuditEventName, platform: string, user: string, extra: Record<string, unknown> = {}) =>
    appendAudit(config.auditLog, [{ at: now().toISOString(), event, actor: 'kb:user', platform, detail: { user, ...extra } }]);

  try {
    if (command === 'list') {
      const { users } = await loadUsers(file);
      if (!users.length) io.stdout('No accounts yet. Add one with: npm run kb:user -- add <username> --platform <id>\n');
      for (const u of users) {
        io.stdout(`${u.username}\t${u.platforms.join(',')}\t${u.enabled ? 'enabled' : 'disabled'}${u.name ? `\t${u.name}` : ''}\n`);
      }
      return 0;
    }
    if (!username || extra.length) {
      io.stderr(`"${command}" takes one username.\n\n${HELP}`);
      return 2;
    }
    const name = normalizeUsername(username);

    /** The --platform ids, each a registered platform (or, to revoke, any id). */
    const registeredPlatforms = async (anyId = false): Promise<{ id: string; name: string }[]> => {
      const ids = [...new Set(parsed.values.platform ?? [])];
      if (!ids.length) throw new UserError('Say which platform\'s documentation: --platform <id> (more than one allowed)');
      if (anyId) return ids.map((id) => ({ id, name: id }));
      const { platforms } = await loadRegistry(config.registryFile);
      return ids.map((id) => {
        const p = platforms.find((x) => x.id === id);
        if (!p) throw new UserError(`No registered platform "${id}". See: npm run kb:platform -- list`);
        return { id: p.id, name: p.name };
      });
    };

    const newPassword = async (): Promise<string> => {
      const password = await io.readPassword(`Password for ${name}`);
      if (password === undefined) throw new UserError('The two passwords do not match');
      const problem = checkPassword(password);
      if (problem) throw new UserError(problem);
      return password;
    };

    switch (command) {
      case 'add': {
        const platforms = await registeredPlatforms();
        if ((await loadUsers(file)).users.some((u) => u.username === name)) throw new UserError(`The username "${name}" is already taken`);
        const passwordHash = await hashPassword(await newPassword());
        await updateUsers(file, (users) => addUser(users, { username: name, platforms: platforms.map((p) => p.id), passwordHash, ...(parsed.values.name ? { name: parsed.values.name } : {}) }, now()));
        await audit('user_added', platforms[0].id, name, { platforms: platforms.map((p) => p.id) });
        io.stdout(`Added ${name}: opens ${platforms.map((p) => p.name).join(', ')} documentation.\n`);
        return 0;
      }
      case 'grant':
      case 'revoke': {
        const platforms = await registeredPlatforms(command === 'revoke');
        const ids = platforms.map((p) => p.id);
        const next = await updateUsers(file, (users) => (command === 'grant' ? grantPlatforms : revokePlatforms)(users, name, ids, now()));
        const user = next.users.find((u) => u.username === name)!;
        await audit('user_platforms_changed', user.platforms[0], name, { [command === 'grant' ? 'granted' : 'revoked']: ids, platforms: user.platforms });
        io.stdout(`${name} now opens: ${user.platforms.join(', ')}.\n`);
        return 0;
      }
      case 'password': {
        const passwordHash = await hashPassword(await newPassword());
        const next = await updateUsers(file, (users) => setPassword(users, name, passwordHash, now()));
        await audit('user_password_changed', next.users.find((u) => u.username === name)!.platforms[0], name);
        io.stdout(`New password set for ${name}.\n`);
        return 0;
      }
      case 'disable':
      case 'enable': {
        const next = await updateUsers(file, (users) => setEnabled(users, name, command === 'enable', now()));
        await audit(command === 'enable' ? 'user_enabled' : 'user_disabled', next.users.find((u) => u.username === name)!.platforms[0], name);
        io.stdout(`${name} ${command === 'enable' ? 'can sign in again' : 'can no longer sign in'}.\n`);
        return 0;
      }
      case 'remove': {
        const before = await loadUsers(file);
        const platform = before.users.find((u) => u.username === name)?.platforms[0];
        await updateUsers(file, (users) => removeUser(users, name));
        await audit('user_removed', platform ?? 'unknown', name);
        io.stdout(`Removed ${name}.\n`);
        return 0;
      }
      default:
        io.stderr(`Unknown command "${command}".\n\n${HELP}`);
        return 2;
    }
  } catch (err) {
    if (err instanceof UserError) {
      io.stderr(`${err.message}\n`);
      return 1;
    }
    throw err;
  }
}
