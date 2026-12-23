/**
 * Integration settings, read from the environment once and validated up front, so a
 * misconfigured deployment fails at start rather than on the first request.
 *
 *   KB_ENV                development | test | production        (default development)
 *   KB_KEY_PEPPER         server secret the key hashes are made with; ≥32 chars.
 *                         Required in production. Changing it invalidates every key.
 *   KB_PUBLIC_URL         where platforms reach the KB, e.g. https://kb.nexapp.co.in
 *                         Required, and https, in production.
 *   KB_INTEGRATIONS_FILE  the platform registry          (default ./kb-integrations.json)
 *   KB_AUDIT_LOG          append-only audit log          (default ./logs/kb-integration-audit.log)
 *   KB_BUNDLES_FILE       documentation bundles          (default ./kb-bundles.json)
 *   KB_KEY_GRACE_HOURS    how long a rotated-out key keeps working (default 24; 0 = at once)
 *   KB_MAX_ACTIVE_KEYS    usable keys allowed per platform          (default 2)
 */
import { resolve } from 'node:path';

export type KbEnv = 'development' | 'test' | 'production';

export interface KbConfig {
  readonly env: KbEnv;
  readonly pepper: string;
  /** True when no KB_KEY_PEPPER was set and a fixed development value is in use. */
  readonly usingDevPepper: boolean;
  readonly publicUrl: string;
  /** The base URL a platform is configured with. */
  readonly integrationUrl: string;
  readonly registryFile: string;
  readonly auditLog: string;
  readonly bundlesFile: string;
  readonly graceHours: number;
  readonly maxActiveKeys: number;
}

export const DEV_PEPPER = 'kb-dev-pepper-not-for-production-use';
export const API_PATH = '/kb/api/v1/';
const MIN_PEPPER_LENGTH = 32;
const MAX_GRACE_HOURS = 24 * 30;
const MAX_ACTIVE_KEYS_LIMIT = 10;
const ENVS: readonly KbEnv[] = ['development', 'test', 'production'];

export type Env = Readonly<Record<string, string | undefined>>;

export function setting(env: Env, name: string): string | undefined {
  const value = env[name]?.trim();
  return value ? value : undefined;
}

export function wholeNumber(env: Env, name: string, fallback: number, min: number, max: number, problems: string[]): number {
  const raw = setting(env, name);
  if (raw === undefined) return fallback;
  const value = /^\d+$/.test(raw) ? Number(raw) : NaN;
  if (!(value >= min && value <= max)) {
    problems.push(`${name} must be a whole number from ${min} to ${max} (got "${raw}")`);
    return fallback;
  }
  return value;
}

function publicUrlOf(env: Env, kbEnv: KbEnv, problems: string[]): string {
  const raw = setting(env, 'KB_PUBLIC_URL');
  if (raw === undefined) {
    if (kbEnv === 'production') problems.push('KB_PUBLIC_URL is required in production (e.g. https://kb.nexapp.co.in)');
    return 'http://localhost:3001';
  }
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    problems.push(`KB_PUBLIC_URL is not a URL: "${raw}"`);
    return raw;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') problems.push('KB_PUBLIC_URL must be an http(s) URL');
  else if (kbEnv === 'production' && url.protocol !== 'https:') problems.push('KB_PUBLIC_URL must use https in production');
  if (url.search || url.hash || url.username || url.password) {
    problems.push('KB_PUBLIC_URL must not contain credentials, a query or a fragment');
  }
  return `${url.origin}${url.pathname}`.replace(/\/+$/, '');
}

function pepperOf(env: Env, kbEnv: KbEnv, problems: string[]): string {
  const pepper = setting(env, 'KB_KEY_PEPPER');
  if (pepper === undefined) {
    if (kbEnv === 'production') problems.push('KB_KEY_PEPPER is required in production (a random secret of 32+ characters)');
    return DEV_PEPPER;
  }
  if (pepper.length < MIN_PEPPER_LENGTH) problems.push(`KB_KEY_PEPPER must be at least ${MIN_PEPPER_LENGTH} characters`);
  if (pepper === DEV_PEPPER && kbEnv === 'production') problems.push('KB_KEY_PEPPER must not be the development value');
  return pepper;
}

export function loadConfig(env: Env = process.env, cwd: string = process.cwd()): KbConfig {
  const problems: string[] = [];
  const rawEnv = setting(env, 'KB_ENV') ?? 'development';
  const kbEnv = (ENVS as readonly string[]).includes(rawEnv) ? (rawEnv as KbEnv) : undefined;
  if (!kbEnv) problems.push(`KB_ENV must be one of ${ENVS.join(', ')} (got "${rawEnv}")`);
  const effectiveEnv = kbEnv ?? 'production'; // judge an unknown KB_ENV by the strictest rules

  const pepper = pepperOf(env, effectiveEnv, problems);
  const publicUrl = publicUrlOf(env, effectiveEnv, problems);
  const graceHours = wholeNumber(env, 'KB_KEY_GRACE_HOURS', 24, 0, MAX_GRACE_HOURS, problems);
  const maxActiveKeys = wholeNumber(env, 'KB_MAX_ACTIVE_KEYS', 2, 1, MAX_ACTIVE_KEYS_LIMIT, problems);

  if (problems.length) {
    throw new Error(`KB integration configuration is invalid:\n  - ${problems.join('\n  - ')}`);
  }
  return Object.freeze({
    env: effectiveEnv,
    pepper,
    usingDevPepper: pepper === DEV_PEPPER,
    publicUrl,
    integrationUrl: `${publicUrl}${API_PATH}`,
    registryFile: resolve(cwd, setting(env, 'KB_INTEGRATIONS_FILE') ?? 'kb-integrations.json'),
    auditLog: resolve(cwd, setting(env, 'KB_AUDIT_LOG') ?? 'logs/kb-integration-audit.log'),
    bundlesFile: resolve(cwd, setting(env, 'KB_BUNDLES_FILE') ?? 'kb-bundles.json'),
    graceHours,
    maxActiveKeys,
  });
}
