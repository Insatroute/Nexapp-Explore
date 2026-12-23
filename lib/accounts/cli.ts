/**
 * npm run kb:user -- <command>: the KB sign-in accounts (see users.ts).
 *
 *   add <username> --platform <id> [--name "<name>"]   new account; asks for its password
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
import { addUser, checkPassword, hashPassword, normalizeUsername, removeUser, setEnabled, setPassword, UserError } from './users.ts';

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

  npm run kb:user -- add <username> --platform <id> [--name "<name>"]
  npm run kb:user -- password <username>
  npm run kb:user -- disable <username>
  npm run kb:user -- enable <username>
  npm run kb:user -- remove <username>
  npm run kb:user -- list

Each account opens one platform's documentation. The password is asked for (or read
from stdin); it is stored only as a scrypt hash in KB_USERS_FILE (default ./kb-users.json).
`;

export async function runUserCli(argv: readonly string[], io: UserCliIo): Promise<number> {
  let parsed;
  try {
    parsed = parseArgs({
      args: [...argv],
      allowPositionals: true,
      options: { platform: { type: 'string' }, name: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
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
  const audit = (event: AuditEventName, platform: string, user: string) =>
    appendAudit(config.auditLog, [{ at: now().toISOString(), event, actor: 'kb:user', platform, detail: { user } }]);

  try {
    if (command === 'list') {
      const { users } = await loadUsers(file);
      if (!users.length) io.stdout('No accounts yet. Add one with: npm run kb:user -- add <username> --platform <id>\n');
      for (const u of users) {
        io.stdout(`${u.username}\t${u.platform}\t${u.enabled ? 'enabled' : 'disabled'}${u.name ? `\t${u.name}` : ''}\n`);
      }
      return 0;
    }
    if (!username || extra.length) {
      io.stderr(`"${command}" takes one username.\n\n${HELP}`);
      return 2;
    }
    const name = normalizeUsername(username);

    const newPassword = async (): Promise<string> => {
      const password = await io.readPassword(`Password for ${name}`);
      if (password === undefined) throw new UserError('The two passwords do not match');
      const problem = checkPassword(password);
      if (problem) throw new UserError(problem);
      return password;
    };

    switch (command) {
      case 'add': {
        const platform = parsed.values.platform;
        if (!platform) throw new UserError('Say which platform\'s documentation the account opens: --platform <id>');
        const registered = (await loadRegistry(config.registryFile)).platforms.find((p) => p.id === platform);
        if (!registered) throw new UserError(`No registered platform "${platform}". See: npm run kb:platform -- list`);
        if ((await loadUsers(file)).users.some((u) => u.username === name)) throw new UserError(`The username "${name}" is already taken`);
        const passwordHash = await hashPassword(await newPassword());
        await updateUsers(file, (users) => addUser(users, { username: name, platform, passwordHash, ...(parsed.values.name ? { name: parsed.values.name } : {}) }, now()));
        await audit('user_added', platform, name);
        io.stdout(`Added ${name}: signs in to ${registered.name} documentation.\n`);
        return 0;
      }
      case 'password': {
        const passwordHash = await hashPassword(await newPassword());
        const next = await updateUsers(file, (users) => setPassword(users, name, passwordHash, now()));
        await audit('user_password_changed', next.users.find((u) => u.username === name)!.platform, name);
        io.stdout(`New password set for ${name}.\n`);
        return 0;
      }
      case 'disable':
      case 'enable': {
        const next = await updateUsers(file, (users) => setEnabled(users, name, command === 'enable', now()));
        await audit(command === 'enable' ? 'user_enabled' : 'user_disabled', next.users.find((u) => u.username === name)!.platform, name);
        io.stdout(`${name} ${command === 'enable' ? 'can sign in again' : 'can no longer sign in'}.\n`);
        return 0;
      }
      case 'remove': {
        const before = await loadUsers(file);
        const platform = before.users.find((u) => u.username === name)?.platform;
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
