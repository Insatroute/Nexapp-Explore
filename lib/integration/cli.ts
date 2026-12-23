/**
 * The kb:platform command: registers platforms and manages their Integration Keys in
 * the registry file. Everything it needs from the outside world comes in through
 * CliIo, so tests drive it directly.
 *
 * Exit codes: 0 done, 1 refused or failed, 2 bad usage.
 */
import { readFile } from 'node:fs/promises';
import { userInfo } from 'node:os';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { loadBundleConfig } from '../bundles/config.ts';
import { appendAudit } from './audit.ts';
import { DEV_PEPPER_WARNING, formatConnect, formatIssued, formatList, formatPlatform, USAGE } from './cli-format.ts';
import { loadConfig, type KbConfig } from './config.ts';
import { parseKey } from './keys.ts';
import {
  addDomain,
  authenticateKey,
  IntegrationError,
  issueKey,
  platformView,
  registerPlatform,
  removeDomain,
  revokeKey,
  rotateKey,
  setPlatformEnabled,
  setBundle,
  type Change,
  type Ctx,
  type Registry,
} from './registry.ts';
import { loadRegistry, permissionWarning, updateRegistry } from './store.ts';

export interface CliIo {
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly cwd: string;
  readonly stdout: (text: string) => void;
  readonly stderr: (text: string) => void;
  /** Reads a secret (the key for `verify`) from stdin, never from argv. */
  readonly readSecret: () => Promise<string>;
  readonly now?: () => Date;
}

const OPTIONS = {
  name: { type: 'string' },
  domain: { type: 'string', multiple: true },
  bundle: { type: 'string' },
  'grace-hours': { type: 'string' },
  json: { type: 'boolean' },
  help: { type: 'boolean', short: 'h' },
} as const;

type Values = ReturnType<typeof parseArgs<{ options: typeof OPTIONS; allowPositionals: true }>>['values'];

class UsageError extends Error {}

interface Session {
  readonly config: KbConfig;
  readonly io: CliIo;
  readonly values: Values;
  /** Positionals after the command (and sub-command). */
  readonly args: readonly string[];
}

// ---------------------------------------------------------------- helpers

function expectArgs(s: Session, names: readonly string[]): string[] {
  if (s.args.length !== names.length) {
    throw new UsageError(`Expected ${names.length ? names.map((n) => `<${n}>`).join(' ') : 'no arguments'}, got ${s.args.length}`);
  }
  return [...s.args];
}

function actorOf(io: CliIo): string {
  const fromEnv = io.env.KB_ADMIN?.trim();
  if (fromEnv) return fromEnv.slice(0, 100);
  try {
    return userInfo().username || 'cli';
  } catch {
    return 'cli';
  }
}

function ctxOf(s: Session, graceHours = s.config.graceHours): Ctx {
  return {
    now: s.io.now?.() ?? new Date(),
    actor: actorOf(s.io),
    pepper: s.config.pepper,
    graceHours,
    maxActiveKeys: s.config.maxActiveKeys,
  };
}

function update<T>(s: Session, apply: (registry: Registry) => Change<T>): Promise<Change<T>> {
  return updateRegistry(s.config.registryFile, apply, { auditLog: s.config.auditLog });
}

function warnDevPepper(s: Session): void {
  if (s.config.usingDevPepper) s.io.stderr(DEV_PEPPER_WARNING);
}

function graceHoursOf(s: Session): number {
  const raw = s.values['grace-hours'];
  if (raw === undefined) return s.config.graceHours;
  if (!/^\d+$/.test(raw) || Number(raw) > 720) throw new UsageError('--grace-hours must be a whole number from 0 to 720');
  return Number(raw);
}

function printIssued(s: Session, platform: { id: string; name: string }, issued: { plaintext: string; prefix: string }, note?: string) {
  if (s.values.json) {
    s.io.stdout(`${JSON.stringify({
      platform: platform.id,
      integrationUrl: s.config.integrationUrl,
      integrationKey: issued.plaintext,
      prefix: issued.prefix,
    }, null, 2)}\n`);
  } else {
    s.io.stdout(formatIssued(platform, issued, s.config.integrationUrl, note));
  }
}

/** Bundle ids kb-bundles.json defines, or an explanation of why they are unknown. */
async function definedBundles(s: Session): Promise<string[] | Error> {
  try {
    return (await loadBundleConfig(s.config.bundlesFile)).bundles.map((b) => b.id);
  } catch (err) {
    return err as Error;
  }
}

async function warnUnknownBundle(s: Session, platformId: string, bundle: string): Promise<void> {
  const defined = await definedBundles(s);
  if (defined instanceof Error) {
    s.io.stderr(`Warning: cannot check bundle "${bundle}": ${defined.message}\n`);
  } else if (!defined.includes(bundle)) {
    s.io.stderr(
      `Warning: bundle "${bundle}" is not defined in ${s.config.bundlesFile} (it defines: ${defined.join(', ')}).\n` +
        `Its users will have no documentation until it is. To use an existing bundle:\n` +
        `  npm run kb:platform -- bundle set ${platformId} <bundle>\n`,
    );
  }
}

function findOrFail(registry: Registry, id: string) {
  const platform = registry.platforms.find((p) => p.id === id);
  if (!platform) throw new IntegrationError('not_found', `No platform "${id}" is registered`);
  return platform;
}

// ---------------------------------------------------------------- commands

async function cmdAdd(s: Session): Promise<void> {
  const [id] = expectArgs(s, ['id']);
  const { name, domain, bundle } = s.values;
  if (!name || !domain?.length) throw new UsageError('add needs --name and at least one --domain');
  warnDevPepper(s);
  const { result } = await update(s, (reg) => registerPlatform(reg, { id, name, domains: domain, bundle }, ctxOf(s)));
  printIssued(s, result.platform, result.issued);
  await warnUnknownBundle(s, id, result.platform.bundle);
}

/** One step for a platform admin: register the platform if it is new, otherwise issue a new key. */
async function cmdConnect(s: Session): Promise<void> {
  const [id] = expectArgs(s, ['id']);
  const existing = (await loadRegistry(s.config.registryFile)).platforms.find((p) => p.id === id);
  if (!existing && (!s.values.name || !s.values.domain?.length)) {
    throw new UsageError(
      `"${id}" is not registered yet; give --name and --domain to register it, e.g.\n` +
        `  npm run kb:connect -- ${id} --name "Nexapp Controller" --domain controller.nexapp.co.in`,
    );
  }
  warnDevPepper(s);
  const urls = { kbUrl: s.config.publicUrl, integrationUrl: s.config.integrationUrl };
  let platform;
  let issued;
  let note: string | undefined;
  if (!existing) {
    const { result } = await update(s, (reg) => registerPlatform(reg, {
      id, name: s.values.name!, domains: s.values.domain!, bundle: s.values.bundle,
    }, ctxOf(s)));
    ({ platform, issued } = result);
  } else {
    const grace = graceHoursOf(s);
    const { registry, result, audit } = await update(s, (reg) => rotateKey(reg, id, ctxOf(s, grace)));
    platform = findOrFail(registry, id);
    issued = result;
    if (audit.length > 1) {
      note = grace === 0
        ? 'The previous key was revoked.'
        : `The previous key keeps working for ${grace} hour(s), so switch the platform to this one before then.`;
    }
  }
  if (s.values.json) {
    s.io.stdout(`${JSON.stringify({ platform: id, ...urls, integrationKey: issued.plaintext, prefix: issued.prefix }, null, 2)}\n`);
  } else {
    s.io.stdout(formatConnect(platform, issued, urls, note));
  }
  await warnUnknownBundle(s, id, platform.bundle);
}

async function cmdList(s: Session): Promise<void> {
  expectArgs(s, []);
  const now = s.io.now?.() ?? new Date();
  const views = (await loadRegistry(s.config.registryFile)).platforms.map((p) => platformView(p, now));
  s.io.stdout(s.values.json ? `${JSON.stringify(views, null, 2)}\n` : formatList(views));
}

async function cmdShow(s: Session): Promise<void> {
  const [id] = expectArgs(s, ['id']);
  const view = platformView(findOrFail(await loadRegistry(s.config.registryFile), id), s.io.now?.() ?? new Date());
  const defined = await definedBundles(s);
  const note = Array.isArray(defined) && !defined.includes(view.bundle) ? ' (not defined in kb-bundles.json)' : '';
  s.io.stdout(s.values.json ? `${JSON.stringify(view, null, 2)}\n` : formatPlatform(view, note));
}

function cmdEnable(enabled: boolean) {
  return async (s: Session): Promise<void> => {
    const [id] = expectArgs(s, ['id']);
    await update(s, (reg) => setPlatformEnabled(reg, id, enabled, ctxOf(s)));
    s.io.stdout(`Platform "${id}" is now ${enabled ? 'enabled' : 'disabled'}.\n`);
  };
}

async function cmdDomain(s: Session, sub: string): Promise<void> {
  const [id, domain] = expectArgs(s, ['id', 'host']);
  if (sub === 'add') {
    const { result } = await update(s, (reg) => addDomain(reg, id, domain, ctxOf(s)));
    s.io.stdout(`Domains of "${id}": ${result.domains.join(', ')}\n`);
  } else if (sub === 'remove') {
    const { result } = await update(s, (reg) => removeDomain(reg, id, domain, ctxOf(s)));
    s.io.stdout(`Domains of "${id}": ${result.domains.join(', ')}\n`);
  } else {
    throw new UsageError('Use: domain add|remove <id> <host>');
  }
}

async function cmdBundle(s: Session, sub: string): Promise<void> {
  if (sub !== 'set') throw new UsageError('Use: bundle set <id> <bundle>');
  const [id, bundle] = expectArgs(s, ['id', 'bundle']);
  await update(s, (reg) => setBundle(reg, id, bundle, ctxOf(s)));
  s.io.stdout(`Platform "${id}" now uses bundle "${bundle}".\n`);
  await warnUnknownBundle(s, id, bundle);
}

async function cmdKey(s: Session, sub: string): Promise<void> {
  if (sub === 'revoke') {
    const [id, prefix] = expectArgs(s, ['id', 'prefix']);
    await update(s, (reg) => revokeKey(reg, id, prefix.toLowerCase(), ctxOf(s)));
    s.io.stdout(`Key ${prefix} of "${id}" is revoked and stops working at once.\n`);
    return;
  }
  if (sub !== 'create' && sub !== 'rotate') throw new UsageError('Use: key create|rotate <id>  or  key revoke <id> <prefix>');
  const [id] = expectArgs(s, ['id']);
  const grace = graceHoursOf(s);
  warnDevPepper(s);
  const { registry, result } = await update(s, (reg) =>
    sub === 'create' ? issueKey(reg, id, ctxOf(s)) : rotateKey(reg, id, ctxOf(s, grace)),
  );
  const note = sub === 'rotate'
    ? grace === 0
      ? 'The previous keys were revoked.'
      : `The previous keys keep working for ${grace} hour(s), then stop. Switch the platform to the new key before then.`
    : undefined;
  printIssued(s, findOrFail(registry, id), result, note);
}

async function cmdVerify(s: Session): Promise<void> {
  if (s.args.length) {
    throw new UsageError('verify reads the key from stdin so it never lands in your shell history, e.g.\n  printenv KB_INTEGRATION_KEY | npm run kb:platform -- verify');
  }
  warnDevPepper(s);
  const key = (await s.io.readSecret()).trim();
  const registry = await loadRegistry(s.config.registryFile);
  const now = s.io.now?.() ?? new Date();
  try {
    const { platform, key: stored, status } = authenticateKey(registry, key, { now, pepper: s.config.pepper });
    s.io.stdout(`Valid: platform "${platform.id}" (${platform.name}), key ${stored.prefix} (${status}).\n`);
  } catch (err) {
    if (err instanceof IntegrationError) {
      const prefix = parseKey(key)?.prefix;
      const owner = prefix && registry.platforms.find((p) => p.keys.some((k) => k.prefix === prefix))?.id;
      await appendAudit(s.config.auditLog, [{
        at: now.toISOString(),
        event: 'key_auth_failed',
        actor: actorOf(s.io),
        platform: owner || 'unknown',
        ...(prefix ? { prefix } : {}),
        detail: { reason: err.code, source: 'cli verify' },
      }]);
    }
    throw err;
  }
}

const COMMANDS: Record<string, (s: Session) => Promise<void>> = {
  add: cmdAdd,
  connect: cmdConnect,
  list: cmdList,
  show: cmdShow,
  enable: cmdEnable(true),
  disable: cmdEnable(false),
  verify: cmdVerify,
};
const GROUPS: Record<string, (s: Session, sub: string) => Promise<void>> = {
  bundle: cmdBundle,
  domain: cmdDomain,
  key: cmdKey,
};

// ---------------------------------------------------------------- entry point

async function dispatch(command: string, rest: readonly string[], values: Values, config: KbConfig, io: CliIo) {
  const single = COMMANDS[command];
  if (single) return single({ config, io, values, args: rest });
  const group = GROUPS[command];
  if (group) {
    const [sub = '', ...args] = rest;
    return group({ config, io, values, args }, sub);
  }
  throw new UsageError(`Unknown command "${command}"`);
}

export async function run(argv: readonly string[], io: CliIo): Promise<number> {
  let parsed;
  try {
    parsed = parseArgs({ args: [...argv], options: OPTIONS, allowPositionals: true, strict: true });
  } catch (err) {
    io.stderr(`${(err as Error).message}\n\n${USAGE}`);
    return 2;
  }
  const [command, ...rest] = parsed.positionals;
  if (parsed.values.help || command === 'help') {
    io.stdout(USAGE);
    return 0;
  }
  if (!command) {
    io.stderr(USAGE);
    return 2;
  }

  try {
    const config = loadConfig(io.env, io.cwd);
    const warning = await permissionWarning(config.registryFile);
    if (warning) io.stderr(`Warning: ${warning}\n`);
    await dispatch(command, rest, parsed.values, config, io);
    return 0;
  } catch (err) {
    if (err instanceof UsageError) {
      io.stderr(`${err.message}\n\nRun "npm run kb:platform -- --help" for usage.\n`);
      return 2;
    }
    if (err instanceof IntegrationError) {
      io.stderr(`Error (${err.code}): ${err.message}\n`);
      return 1;
    }
    io.stderr(`Error: ${(err as Error).message}\n`);
    return 1;
  }
}
