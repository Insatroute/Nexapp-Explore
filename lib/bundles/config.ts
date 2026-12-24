/**
 * Which parts of the static export belong to which documentation bundle.
 *
 * Read from kb-bundles.json. Every top-level entry of `out/` must be claimed: by one
 * bundle (its routes and its own files), by `shared` (assets every bundle needs), or by
 * the few entries the splitter handles itself (the landing page and the search index).
 * Anything unclaimed fails the split, so a platform-specific file can never slip into
 * every bundle unnoticed.
 */
import { readFile } from 'node:fs/promises';
import { ID_PATTERN } from '../integration/validate.ts';

export interface BundleDef {
  readonly id: string;
  readonly title: string;
  /** Top-level documentation roots, e.g. "controller" for /kb/controller/. */
  readonly routes: readonly string[];
  /** Other top-level entries only this bundle may contain (images, PDFs). */
  readonly files: readonly string[];
  /**
   * The platform's display names, e.g. "SDWAN Lite". No other bundle may contain
   * them anywhere (checkBundle), so one platform's readers never see another's name.
   */
  readonly names: readonly string[];
  /**
   * Other bundles' names this bundle's own text may say, e.g. a router manual's chapter
   * "Connect the router to SD-WAN Lite". Each must be another bundle's name; links into
   * that bundle stay forbidden, and its other names are still caught.
   */
  readonly mentions: readonly string[];
}

export interface BundleConfig {
  readonly basePath: string;
  readonly shared: readonly string[];
  readonly bundles: readonly BundleDef[];
}

/** Entries the splitter itself handles; no bundle may claim them. */
export const SEARCH_DIR = 'api';
export const SEARCH_FILE = 'api/search';
export const RESERVED = new Set([SEARCH_DIR, 'index.html', 'index.txt']);
/** The landing page's own RSC payloads, e.g. __next._tree.txt. */
export const LANDING_PAYLOAD = /^__next\..+\.txt$/;

const ENTRY = /^[A-Za-z0-9_][A-Za-z0-9._-]*$/;

function fail(message: string): never {
  throw new Error(`Invalid bundle config: ${message}`);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function entries(raw: unknown, where: string, required: boolean): string[] {
  if (raw === undefined && !required) return [];
  if (!Array.isArray(raw) || (required && raw.length === 0)) fail(`${where} must be a non-empty list`);
  for (const e of raw) {
    if (typeof e !== 'string' || !ENTRY.test(e) || e === '.' || e === '..') {
      fail(`${where}: ${JSON.stringify(e)} must be a single top-level name, without "/"`);
    }
    if (RESERVED.has(e) || LANDING_PAYLOAD.test(e)) fail(`${where}: "${e}" is reserved for the splitter`);
  }
  return raw as string[];
}

const MIN_NAME = 3;
const MAX_NAME = 100;

function names(raw: unknown, where: string): string[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) fail(`${where} must be a list of strings`);
  return raw.map((n) => {
    const name = typeof n === 'string' ? n.trim() : '';
    if (name.length < MIN_NAME || name.length > MAX_NAME) {
      fail(`${where}: ${JSON.stringify(n)} must be ${MIN_NAME} to ${MAX_NAME} characters`);
    }
    return name;
  });
}

function parseBundle(raw: unknown, i: number): BundleDef {
  if (!isObject(raw)) fail(`bundles[${i}] must be an object`);
  if (typeof raw.id !== 'string' || !ID_PATTERN.test(raw.id)) fail(`bundles[${i}]: invalid id ${JSON.stringify(raw.id)}`);
  const at = `bundle "${raw.id}"`;
  if (typeof raw.title !== 'string' || !raw.title.trim()) fail(`${at}: "title" must be a non-empty string`);
  return Object.freeze({
    id: raw.id,
    title: raw.title.trim(),
    routes: Object.freeze(entries(raw.routes, `${at} routes`, true)),
    files: Object.freeze(entries(raw.files, `${at} files`, false)),
    names: Object.freeze(names(raw.names, `${at} names`)),
    mentions: Object.freeze(names(raw.mentions, `${at} mentions`)),
  });
}

export function parseBundleConfig(input: unknown): BundleConfig {
  if (!isObject(input)) fail('expected a JSON object');
  if (input.version !== 1) fail(`unsupported version ${JSON.stringify(input.version)} (expected 1)`);
  const basePath = input.basePath ?? '/kb';
  if (typeof basePath !== 'string' || !/^(\/[A-Za-z0-9._-]+)*$/.test(basePath)) {
    fail('basePath must be "" or start with "/" and not end with one, e.g. "/kb"');
  }
  const shared = entries(input.shared, 'shared', false);
  if (!Array.isArray(input.bundles) || input.bundles.length === 0) fail('give at least one bundle');
  const bundles = input.bundles.map(parseBundle);

  const ids = new Set<string>();
  const claimed = new Map<string, string>(shared.map((e) => [e, 'shared']));
  for (const b of bundles) {
    if (ids.has(b.id)) fail(`duplicate bundle "${b.id}"`);
    ids.add(b.id);
    for (const e of [...b.routes, ...b.files]) {
      const other = claimed.get(e);
      if (other) fail(`"${e}" is claimed by both ${other} and ${b.id}`);
      claimed.set(e, b.id);
    }
  }
  const named = new Map<string, string>();
  for (const b of bundles) {
    for (const n of b.names) {
      const key = n.toLowerCase();
      const other = named.get(key);
      if (other && other !== b.id) fail(`name "${n}" is claimed by both ${other} and ${b.id}`);
      named.set(key, b.id);
    }
  }
  for (const b of bundles) {
    for (const m of b.mentions) {
      const owner = named.get(m.toLowerCase()) ?? bundles.find((o) => o.title.toLowerCase() === m.toLowerCase())?.id;
      if (!owner || owner === b.id) fail(`bundle "${b.id}" mentions: "${m}" is not the name of another bundle`);
    }
  }
  return Object.freeze({ basePath, shared: Object.freeze(shared), bundles: Object.freeze(bundles) });
}

export async function loadBundleConfig(file: string): Promise<BundleConfig> {
  let text: string;
  try {
    text = await readFile(file, 'utf8');
  } catch (err) {
    throw new Error(`Cannot read bundle config ${file}: ${(err as Error).message}`);
  }
  try {
    return parseBundleConfig(JSON.parse(text));
  } catch (err) {
    if (err instanceof SyntaxError) throw new Error(`Invalid bundle config: ${file} is not valid JSON (${err.message})`);
    throw err;
  }
}

/** The bundle that owns a top-level entry, if any. */
export function ownerOf(config: BundleConfig, entry: string): string | undefined {
  return config.bundles.find((b) => b.routes.includes(entry) || b.files.includes(entry))?.id;
}

export function findBundle(config: BundleConfig, id: string): BundleDef {
  const bundle = config.bundles.find((b) => b.id === id);
  if (!bundle) throw new Error(`Unknown bundle "${id}"; kb-bundles.json defines: ${config.bundles.map((b) => b.id).join(', ')}`);
  return bundle;
}
