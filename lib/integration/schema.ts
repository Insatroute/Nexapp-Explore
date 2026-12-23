/**
 * Validates a registry read from disk. The file may have been edited by hand, so it is
 * treated as untrusted: anything unsafe or inconsistent is refused with a message that
 * names the problem, and only known fields are kept.
 */
import { deepFreeze, REGISTRY_VERSION, type Platform, type Registry, type StoredKey } from './types.ts';
import { ID_PATTERN, isIsoDate, isValidDomain } from './validate.ts';

const PREFIX_PATTERN = /^[0-9a-f]{12}$/;
const HASH_PATTERN = /^[0-9a-f]{64}$/;

type Json = Record<string, unknown>;

function fail(message: string): never {
  throw new Error(`Invalid registry file: ${message}`);
}

function isObject(value: unknown): value is Json {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function requireDate(value: unknown, where: string): string {
  if (!isIsoDate(value)) fail(`${where} must be an ISO date-time`);
  return value;
}

function optionalDate(value: unknown, where: string): string | undefined {
  return value === undefined ? undefined : requireDate(value, where);
}

function parseKeyEntry(raw: unknown, where: string): StoredKey {
  if (!isObject(raw)) fail(`${where} must be an object`);
  const prefix = raw.prefix;
  if (typeof prefix !== 'string' || !PREFIX_PATTERN.test(prefix)) fail(`${where}: "prefix" must be 12 hex characters`);
  const at = `${where} (${prefix})`;
  if (typeof raw.hash !== 'string' || !HASH_PATTERN.test(raw.hash)) {
    fail(`${at}: "hash" must be a 64-character hex HMAC, never a plaintext key`);
  }
  if (typeof raw.createdBy !== 'string' || !raw.createdBy) fail(`${at}: "createdBy" must be a non-empty string`);
  const expiresAt = optionalDate(raw.expiresAt, `${at} "expiresAt"`);
  const revokedAt = optionalDate(raw.revokedAt, `${at} "revokedAt"`);
  return {
    prefix,
    hash: raw.hash,
    createdAt: requireDate(raw.createdAt, `${at} "createdAt"`),
    createdBy: raw.createdBy,
    ...(expiresAt ? { expiresAt } : {}),
    ...(revokedAt ? { revokedAt } : {}),
  };
}

function parseDomains(raw: unknown, at: string): string[] {
  if (!Array.isArray(raw) || raw.length === 0) fail(`${at}: "domains" must be a non-empty list`);
  for (const domain of raw) {
    if (typeof domain !== 'string' || !isValidDomain(domain)) {
      fail(`${at}: invalid domain ${JSON.stringify(domain)} (lower-case host name, optional :port)`);
    }
  }
  const domains = raw as string[];
  if (new Set(domains).size !== domains.length) fail(`${at}: "domains" lists a domain twice`);
  return domains;
}

function parsePlatform(raw: unknown, index: number): Platform {
  if (!isObject(raw)) fail(`platforms[${index}] must be an object`);
  const id = raw.id;
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) fail(`platforms[${index}]: invalid "id" ${JSON.stringify(id)}`);
  const at = `platform "${id}"`;
  if (typeof raw.name !== 'string' || !raw.name.trim()) fail(`${at}: "name" must be a non-empty string`);
  if (typeof raw.enabled !== 'boolean') fail(`${at}: "enabled" must be true or false`);
  if (typeof raw.bundle !== 'string' || !ID_PATTERN.test(raw.bundle)) fail(`${at}: invalid "bundle"`);
  if (!Array.isArray(raw.keys)) fail(`${at}: "keys" must be a list`);
  // An older registry may hold a "publicKey" field from signed assertions; it is no longer used and is dropped.
  return {
    id,
    name: raw.name.trim(),
    domains: parseDomains(raw.domains, at),
    enabled: raw.enabled,
    bundle: raw.bundle,
    createdAt: requireDate(raw.createdAt, `${at} "createdAt"`),
    updatedAt: requireDate(raw.updatedAt, `${at} "updatedAt"`),
    keys: raw.keys.map((key, i) => parseKeyEntry(key, `${at} keys[${i}]`)),
  };
}

function checkUnique(platforms: readonly Platform[]): void {
  const ids = new Set<string>();
  const domainOwners = new Map<string, string>();
  const prefixes = new Set<string>();
  for (const p of platforms) {
    if (ids.has(p.id)) fail(`duplicate platform "${p.id}"`);
    ids.add(p.id);
    for (const d of p.domains) {
      const owner = domainOwners.get(d);
      if (owner) fail(`domain "${d}" is listed under both "${owner}" and "${p.id}"`);
      domainOwners.set(d, p.id);
    }
    for (const k of p.keys) {
      if (prefixes.has(k.prefix)) fail(`key prefix ${k.prefix} appears twice`);
      prefixes.add(k.prefix);
    }
  }
}

export function parseRegistry(input: unknown): Registry {
  if (!isObject(input) || !('platforms' in input)) {
    fail('expected a JSON object with "version" and "platforms" (not a registry)');
  }
  if (input.version !== REGISTRY_VERSION) {
    fail(`unsupported version ${JSON.stringify(input.version)} (expected ${REGISTRY_VERSION})`);
  }
  if (!Array.isArray(input.platforms)) fail('"platforms" must be a list');
  const platforms: Platform[] = [];
  for (const [i, raw] of input.platforms.entries()) {
    const p = parsePlatform(raw, i);
    checkUnique([...platforms, p]);
    platforms.push(p);
  }
  return deepFreeze({ version: REGISTRY_VERSION, platforms });
}
