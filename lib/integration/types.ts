/**
 * Shapes shared by the integration registry, its file store, the audit log and the CLI.
 *
 * The registry is plain data, deeply frozen: every operation returns a new registry
 * rather than changing the one it was given.
 */

export const REGISTRY_VERSION = 1;

export type KeyStatus = 'active' | 'expiring' | 'expired' | 'revoked';

/** One Integration Key as stored: never the key itself, only its HMAC. */
export interface StoredKey {
  readonly prefix: string;
  readonly hash: string;
  readonly createdAt: string;
  readonly createdBy: string;
  /** Set when the key was rotated out with a grace period. */
  readonly expiresAt?: string;
  readonly revokedAt?: string;
}

export interface Platform {
  readonly id: string;
  readonly name: string;
  /** Host names (optionally host:port) the platform is served from, lower case. */
  readonly domains: readonly string[];
  readonly enabled: boolean;
  /** Which documentation bundle the platform's users may read. */
  readonly bundle: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly keys: readonly StoredKey[];
}

export interface Registry {
  readonly version: typeof REGISTRY_VERSION;
  readonly platforms: readonly Platform[];
}

export type ErrorCode =
  | 'invalid_input'
  | 'conflict'
  | 'not_found'
  | 'invalid_state'
  | 'too_many_keys'
  | 'invalid_key'
  | 'key_revoked'
  | 'key_expired'
  | 'platform_disabled';

export class IntegrationError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string) {
    super(message);
    this.name = 'IntegrationError';
    this.code = code;
  }
}

/** What every registry operation needs to know about the moment it runs in. */
export interface Ctx {
  readonly now: Date;
  readonly actor: string;
  readonly pepper: string;
  readonly graceHours: number;
  readonly maxActiveKeys: number;
}

export type AuditEventName =
  | 'platform_registered'
  | 'platform_enabled'
  | 'platform_disabled'
  | 'domain_added'
  | 'domain_removed'
  | 'bundle_changed'
  | 'key_issued'
  | 'key_expiry_scheduled'
  | 'key_revoked'
  | 'key_auth_failed'
  | 'token_issued'
  | 'session_started'
  | 'login_failed'
  | 'user_added'
  | 'user_removed'
  | 'user_password_changed'
  | 'user_enabled'
  | 'user_disabled'
  | 'user_platforms_changed'
  | 'session_ended';

/** An audit record. Carries key prefixes only, never a key or a hash. */
export interface AuditEvent {
  readonly at: string;
  readonly event: AuditEventName;
  readonly actor: string;
  readonly platform: string;
  readonly prefix?: string;
  readonly detail?: Readonly<Record<string, unknown>>;
}

/** Result of an operation: the new registry, its answer, and what to audit. */
export interface Change<T> {
  readonly registry: Registry;
  readonly result: T;
  readonly audit: readonly AuditEvent[];
}

export function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

export const EMPTY_REGISTRY: Registry = deepFreeze({ version: REGISTRY_VERSION, platforms: [] });

export function keyStatus(key: StoredKey, now: Date): KeyStatus {
  if (key.revokedAt) return 'revoked';
  if (key.expiresAt) return Date.parse(key.expiresAt) <= now.getTime() ? 'expired' : 'expiring';
  return 'active';
}

export function isUsable(key: StoredKey, now: Date): boolean {
  const status = keyStatus(key, now);
  return status === 'active' || status === 'expiring';
}
