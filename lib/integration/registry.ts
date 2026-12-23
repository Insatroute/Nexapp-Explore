/**
 * Platform registry operations: pure functions from one immutable registry to the next.
 *
 * Nothing here touches the disk or the clock: callers pass the time, the acting admin
 * and the pepper in a Ctx, and persist the returned registry and audit events
 * themselves (see store.ts and audit.ts). That keeps every rule testable on its own.
 */
import { generateKey, hashKey, hashesMatch, maskKey, parseKey } from './keys.ts';
import {
  deepFreeze,
  IntegrationError,
  isUsable,
  keyStatus,
  REGISTRY_VERSION,
  type AuditEvent,
  type AuditEventName,
  type Change,
  type Ctx,
  type KeyStatus,
  type Platform,
  type Registry,
  type StoredKey,
} from './types.ts';
import { ID_PATTERN, normalizeDomain } from './validate.ts';

export { EMPTY_REGISTRY, IntegrationError, keyStatus } from './types.ts';
export type { AuditEvent, Change, Ctx, ErrorCode, KeyStatus, Platform, Registry, StoredKey } from './types.ts';
export { parseRegistry } from './schema.ts';

const MAX_NAME_LENGTH = 100;

export interface PlatformInput {
  readonly id: string;
  readonly name: string;
  readonly domains: readonly string[];
  /** Documentation bundle; defaults to the platform id. */
  readonly bundle?: string;
}

/** A newly made key. The only time the plaintext exists outside the platform. */
export interface IssuedKey {
  readonly plaintext: string;
  readonly prefix: string;
}

export interface Registered {
  readonly platform: Platform;
  readonly issued: IssuedKey;
}

export interface Authenticated {
  readonly platform: Platform;
  readonly key: StoredKey;
  readonly status: KeyStatus;
}

// ---------------------------------------------------------------- validation

function invalid(message: string): never {
  throw new IntegrationError('invalid_input', message);
}

function checkId(id: unknown, what: string): string {
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    invalid(`${what} must be 2-50 characters: a lower-case letter, then lower-case letters, digits or "-" (got ${JSON.stringify(id)})`);
  }
  return id;
}

function checkName(name: unknown): string {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (!trimmed || trimmed.length > MAX_NAME_LENGTH) invalid(`name must be 1-${MAX_NAME_LENGTH} characters`);
  return trimmed;
}

function checkDomain(raw: unknown): string {
  const domain = normalizeDomain(raw);
  if (!domain) {
    invalid(`${JSON.stringify(raw)} is not a valid domain: give a host name such as controller.nexapp.co.in, optionally with :port, without https:// or a path`);
  }
  return domain;
}

function checkDomains(list: unknown): string[] {
  if (!Array.isArray(list) || list.length === 0) invalid('give at least one domain');
  return [...new Set(list.map(checkDomain))];
}

// ---------------------------------------------------------------- helpers

function findPlatform(registry: Registry, id: string): Platform {
  const platform = registry.platforms.find((p) => p.id === id);
  if (!platform) throw new IntegrationError('not_found', `No platform "${id}" is registered`);
  return platform;
}

function domainOwner(registry: Registry, domain: string): string | undefined {
  return registry.platforms.find((p) => p.domains.includes(domain))?.id;
}

function prefixInUse(registry: Registry, prefix: string): boolean {
  return registry.platforms.some((p) => p.keys.some((k) => k.prefix === prefix));
}

function mintKey(registry: Registry, ctx: Ctx): { stored: StoredKey; issued: IssuedKey } {
  // 48-bit prefixes make a clash vanishingly rare, but lookup relies on uniqueness.
  for (let attempt = 0; attempt < 5; attempt++) {
    const key = generateKey(ctx.pepper);
    if (prefixInUse(registry, key.prefix)) continue;
    return {
      stored: { prefix: key.prefix, hash: key.hash, createdAt: ctx.now.toISOString(), createdBy: ctx.actor },
      issued: { plaintext: key.plaintext, prefix: key.prefix },
    };
  }
  throw new Error('Could not generate a key with an unused prefix');
}

function event(ctx: Ctx, name: AuditEventName, platform: string, extra: Partial<AuditEvent> = {}): AuditEvent {
  return { at: ctx.now.toISOString(), event: name, actor: ctx.actor, platform, ...extra };
}

function touch(platform: Platform, ctx: Ctx, changes: Partial<Platform>): Platform {
  return { ...platform, ...changes, updatedAt: ctx.now.toISOString() };
}

function withPlatform(registry: Registry, next: Platform): Registry {
  const exists = registry.platforms.some((p) => p.id === next.id);
  const platforms = exists ? registry.platforms.map((p) => (p.id === next.id ? next : p)) : [...registry.platforms, next];
  return { version: REGISTRY_VERSION, platforms };
}

function change<T>(registry: Registry, result: T, audit: AuditEvent[]): Change<T> {
  return deepFreeze({ registry, result, audit });
}

function usableCount(platform: Platform, now: Date): number {
  return platform.keys.filter((k) => isUsable(k, now)).length;
}

// ---------------------------------------------------------------- platforms

/** Registers a platform and issues its first Integration Key. */
export function registerPlatform(registry: Registry, input: PlatformInput, ctx: Ctx): Change<Registered> {
  const id = checkId(input.id, 'platform id');
  const name = checkName(input.name);
  const domains = checkDomains(input.domains);
  const bundle = checkId(input.bundle ?? id, 'bundle');

  if (registry.platforms.some((p) => p.id === id)) {
    throw new IntegrationError('conflict', `A platform "${id}" is already registered`);
  }
  for (const domain of domains) {
    const owner = domainOwner(registry, domain);
    if (owner) throw new IntegrationError('conflict', `Domain ${domain} already belongs to platform "${owner}"`);
  }

  const { stored, issued } = mintKey(registry, ctx);
  const now = ctx.now.toISOString();
  const platform: Platform = {
    id,
    name,
    domains,
    enabled: true,
    bundle,
    createdAt: now,
    updatedAt: now,
    keys: [stored],
  };
  const next = withPlatform(registry, platform);
  return change(next, { platform: next.platforms[next.platforms.length - 1], issued }, [
    event(ctx, 'platform_registered', id, { detail: { name, domains, bundle } }),
    event(ctx, 'key_issued', id, { prefix: stored.prefix }),
  ]);
}

export function setPlatformEnabled(registry: Registry, id: string, enabled: boolean, ctx: Ctx): Change<Platform> {
  const platform = findPlatform(registry, id);
  if (platform.enabled === enabled) {
    throw new IntegrationError('invalid_state', `Platform "${id}" is already ${enabled ? 'enabled' : 'disabled'}`);
  }
  const next = touch(platform, ctx, { enabled });
  return change(withPlatform(registry, next), next, [event(ctx, enabled ? 'platform_enabled' : 'platform_disabled', id)]);
}

export function addDomain(registry: Registry, id: string, rawDomain: string, ctx: Ctx): Change<Platform> {
  const platform = findPlatform(registry, id);
  const domain = checkDomain(rawDomain);
  const owner = domainOwner(registry, domain);
  if (owner) {
    const whose = owner === id ? 'this platform' : `platform "${owner}"`;
    throw new IntegrationError('conflict', `Domain ${domain} already belongs to ${whose}`);
  }
  const next = touch(platform, ctx, { domains: [...platform.domains, domain] });
  return change(withPlatform(registry, next), next, [event(ctx, 'domain_added', id, { detail: { domain } })]);
}

export function removeDomain(registry: Registry, id: string, rawDomain: string, ctx: Ctx): Change<Platform> {
  const platform = findPlatform(registry, id);
  const domain = normalizeDomain(rawDomain) ?? rawDomain;
  if (!platform.domains.includes(domain)) {
    throw new IntegrationError('not_found', `Platform "${id}" has no domain ${domain}`);
  }
  if (platform.domains.length === 1) {
    throw new IntegrationError('invalid_state', `${domain} is the only domain of "${id}"; add another before removing it`);
  }
  const next = touch(platform, ctx, { domains: platform.domains.filter((d) => d !== domain) });
  return change(withPlatform(registry, next), next, [event(ctx, 'domain_removed', id, { detail: { domain } })]);
}

/** Points the platform at another documentation bundle (see kb-bundles.json). */
export function setBundle(registry: Registry, id: string, bundle: string, ctx: Ctx): Change<Platform> {
  const platform = findPlatform(registry, id);
  const next = checkId(bundle, 'bundle');
  if (platform.bundle === next) throw new IntegrationError('invalid_state', `Platform "${id}" already uses bundle "${next}"`);
  const updated = touch(platform, ctx, { bundle: next });
  return change(withPlatform(registry, updated), updated, [
    event(ctx, 'bundle_changed', id, { detail: { from: platform.bundle, to: next } }),
  ]);
}

// ---------------------------------------------------------------- keys

/** Issues an additional key, up to ctx.maxActiveKeys usable keys per platform. */
export function issueKey(registry: Registry, id: string, ctx: Ctx): Change<IssuedKey> {
  const platform = findPlatform(registry, id);
  if (usableCount(platform, ctx.now) >= ctx.maxActiveKeys) {
    throw new IntegrationError(
      'too_many_keys',
      `Platform "${id}" already has ${ctx.maxActiveKeys} usable keys; rotate or revoke one first`,
    );
  }
  const { stored, issued } = mintKey(registry, ctx);
  const next = touch(platform, ctx, { keys: [...platform.keys, stored] });
  return change(withPlatform(registry, next), issued, [event(ctx, 'key_issued', id, { prefix: stored.prefix })]);
}

/**
 * Issues a new key and retires every usable old one: they keep working for
 * ctx.graceHours (so the platform can switch over), or stop at once when it is 0.
 * Allowed even at the key limit, since it never leaves more usable keys for long.
 */
export function rotateKey(registry: Registry, id: string, ctx: Ctx): Change<IssuedKey> {
  const platform = findPlatform(registry, id);
  const { stored, issued } = mintKey(registry, ctx);
  const audit: AuditEvent[] = [event(ctx, 'key_issued', id, { prefix: stored.prefix, detail: { rotation: true } })];
  const graceEnd = new Date(ctx.now.getTime() + ctx.graceHours * 3_600_000).toISOString();

  const retired = platform.keys.map((key): StoredKey => {
    if (!isUsable(key, ctx.now)) return key;
    if (ctx.graceHours === 0) {
      audit.push(event(ctx, 'key_revoked', id, { prefix: key.prefix, detail: { reason: 'rotated' } }));
      return { ...key, revokedAt: ctx.now.toISOString() };
    }
    const expiresAt = key.expiresAt && key.expiresAt < graceEnd ? key.expiresAt : graceEnd;
    audit.push(event(ctx, 'key_expiry_scheduled', id, { prefix: key.prefix, detail: { expiresAt } }));
    return { ...key, expiresAt };
  });

  const next = touch(platform, ctx, { keys: [...retired, stored] });
  return change(withPlatform(registry, next), issued, audit);
}

export function revokeKey(registry: Registry, id: string, prefix: string, ctx: Ctx): Change<StoredKey> {
  const platform = findPlatform(registry, id);
  const key = platform.keys.find((k) => k.prefix === prefix);
  if (!key) throw new IntegrationError('not_found', `Platform "${id}" has no key with prefix ${prefix}`);
  if (key.revokedAt) throw new IntegrationError('invalid_state', `Key ${prefix} is already revoked`);
  const revoked: StoredKey = { ...key, revokedAt: ctx.now.toISOString() };
  const next = touch(platform, ctx, { keys: platform.keys.map((k) => (k.prefix === prefix ? revoked : k)) });
  return change(withPlatform(registry, next), revoked, [event(ctx, 'key_revoked', id, { prefix })]);
}

// ---------------------------------------------------------------- authentication

/**
 * Identifies the platform an Integration Key belongs to. The key alone decides it:
 * no platform id supplied by a caller is ever trusted.
 *
 * Malformed keys, unknown prefixes and wrong secrets all fail with one code
 * (invalid_key), and a key's state is revealed only to someone holding the key.
 */
export function authenticateKey(
  registry: Registry,
  rawKey: string,
  opts: { readonly now: Date; readonly pepper: string },
): Authenticated {
  const presented = typeof rawKey === 'string' ? rawKey.trim() : '';
  const parsed = parseKey(presented);
  // Hash even when the prefix is unknown, so timing does not reveal which prefixes exist.
  const presentedHash = hashKey(presented, opts.pepper);

  const platform = parsed && registry.platforms.find((p) => p.keys.some((k) => k.prefix === parsed.prefix));
  const key = platform?.keys.find((k) => k.prefix === parsed?.prefix);
  if (!platform || !key || !hashesMatch(presentedHash, key.hash)) {
    throw new IntegrationError('invalid_key', 'Integration Key is not valid');
  }

  const status = keyStatus(key, opts.now);
  if (status === 'revoked') throw new IntegrationError('key_revoked', 'Integration Key has been revoked');
  if (status === 'expired') throw new IntegrationError('key_expired', 'Integration Key has expired after rotation');
  if (!platform.enabled) throw new IntegrationError('platform_disabled', `Platform "${platform.id}" is disabled`);
  return { platform, key, status };
}

// ---------------------------------------------------------------- display

export interface KeyView {
  readonly prefix: string;
  readonly masked: string;
  readonly status: KeyStatus;
  readonly createdAt: string;
  readonly createdBy: string;
  readonly expiresAt?: string;
  readonly revokedAt?: string;
}

export interface PlatformView {
  readonly id: string;
  readonly name: string;
  readonly domains: readonly string[];
  readonly enabled: boolean;
  readonly bundle: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly keys: readonly KeyView[];
}

/** A platform as it may be shown to an admin: keys masked, no hashes. */
export function platformView(platform: Platform, now: Date): PlatformView {
  return deepFreeze({
    id: platform.id,
    name: platform.name,
    domains: [...platform.domains],
    enabled: platform.enabled,
    bundle: platform.bundle,
    createdAt: platform.createdAt,
    updatedAt: platform.updatedAt,
    keys: platform.keys.map((k) => ({
      prefix: k.prefix,
      masked: maskKey(k.prefix),
      status: keyStatus(k, now),
      createdAt: k.createdAt,
      createdBy: k.createdBy,
      ...(k.expiresAt ? { expiresAt: k.expiresAt } : {}),
      ...(k.revokedAt ? { revokedAt: k.revokedAt } : {}),
    })),
  });
}
