/**
 * Verifies a built bundle holds nothing that belongs to another platform: no other
 * bundle's routes or files, no search record outside its own routes, no link into
 * another bundle and no other platform's name (kb-bundles.json "names" and title).
 *
 * Any error means the bundle must not be served: the gateway refuses it, so one
 * platform's readers never see another platform's documentation, or even its name.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { CATALOG_FILE, foreignCatalogEntries, parseCatalog } from './catalog.ts';
import { findBundle, LANDING_PAYLOAD, ownerOf, SEARCH_DIR, SEARCH_FILE, type BundleConfig } from './config.ts';
import { readSearchDocs, urlInRoutes } from './search.ts';

export interface CheckReport {
  readonly bundle: string;
  readonly errors: readonly string[];
}

async function isDir(path: string): Promise<boolean> {
  return stat(path).then((s) => s.isDirectory(), () => false);
}

async function checkEntries(dir: string, bundleId: string, config: BundleConfig, errors: string[]): Promise<void> {
  const bundle = findBundle(config, bundleId);
  const allowed = new Set([...bundle.routes, ...bundle.files, ...config.shared, 'index.html', 'index.txt', SEARCH_DIR]);
  for (const entry of await readdir(dir)) {
    if (allowed.has(entry) || LANDING_PAYLOAD.test(entry)) continue;
    const owner = ownerOf(config, entry);
    errors.push(owner ? `"${entry}" belongs to ${owner}` : `"${entry}" is not part of any bundle`);
  }
  for (const route of bundle.routes) {
    if (!(await stat(join(dir, route, 'index.html')).catch(() => undefined))) errors.push(`route "${route}" has no pages`);
  }
}

async function checkCatalog(dir: string, bundleId: string, config: BundleConfig, errors: string[]): Promise<void> {
  let raw: string;
  try {
    raw = await readFile(join(dir, CATALOG_FILE), 'utf8');
  } catch {
    errors.push(`no documentation catalog (${CATALOG_FILE})`);
    return;
  }
  try {
    const foreign = foreignCatalogEntries(parseCatalog(raw), findBundle(config, bundleId), config);
    if (foreign.length) errors.push(`catalog lists ${foreign.length} entries outside this bundle, e.g. ${[...new Set(foreign)].slice(0, 3).join(', ')}`);
  } catch (err) {
    errors.push((err as Error).message);
  }
}

async function checkSearch(dir: string, routes: readonly string[], errors: string[]): Promise<void> {
  let text: string;
  try {
    text = await readFile(join(dir, SEARCH_FILE), 'utf8');
  } catch {
    errors.push(`no search index (${SEARCH_FILE})`);
    return;
  }
  let docs;
  try {
    docs = readSearchDocs(text);
  } catch (err) {
    errors.push(`search index: ${(err as Error).message}`);
    return;
  }
  const outside = docs.filter((d) => !urlInRoutes(d.url, routes));
  if (outside.length) {
    const sample = [...new Set(outside.map((d) => d.url))].slice(0, 3).join(', ');
    errors.push(`search index has ${outside.length} record(s) outside this bundle, e.g. ${sample}`);
  }
  if (docs.length === 0) errors.push('search index is empty');
}

const TEXT_FILE = /\.(html|txt|js|mjs|json|css|xml|rsc|svg)$/;
const escapeRegExp = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** An href to `route`, as HTML (`href="/kb/docs/"`) or a Next payload writes it (`"href":"/docs"`, escaped or not). */
function linkPattern(basePath: string, route: string): RegExp {
  return new RegExp(`href(?:\\\\?")?\\s*[:=]\\s*\\\\?["']${basePath ? `(?:${escapeRegExp(basePath)})?` : ''}/${escapeRegExp(route)}(?=[/"'\\\\#?])`);
}

interface Rule {
  readonly pattern: RegExp;
  readonly message: (files: number, sample: string) => string;
  readonly linksOnly: boolean;
}

function foreignRules(bundleId: string, config: BundleConfig): Rule[] {
  const rules: Rule[] = [];
  const allowed = new Set(findBundle(config, bundleId).mentions.map((m) => m.toLowerCase()));
  for (const other of config.bundles.filter((b) => b.id !== bundleId)) {
    for (const route of other.routes) {
      rules.push({
        pattern: linkPattern(config.basePath, route),
        linksOnly: true,
        message: (n, sample) => `${n} file${n === 1 ? ' links' : 's link'} to ${config.basePath}/${route}/ (${other.id}), e.g. ${sample}`,
      });
    }
    for (const name of new Set([...other.names, other.title])) {
      if (allowed.has(name.toLowerCase())) continue;
      rules.push({
        pattern: new RegExp(escapeRegExp(name), 'i'),
        linksOnly: false,
        message: (n, sample) => `"${name}" (${other.id}) is named in ${n} file${n === 1 ? '' : 's'}, e.g. ${sample}`,
      });
    }
  }
  return rules;
}

/**
 * Links into another bundle and another platform's names, anywhere in the bundle:
 * pages, navigation payloads, the search index and shared code. Links are looked
 * for only where a page can carry them (pages, payloads, the index).
 */
async function foreignReferences(dir: string, bundleId: string, config: BundleConfig): Promise<string[]> {
  const rules = foreignRules(bundleId, config);
  const hits = rules.map(() => [] as string[]);
  const data = (f: string) => f === SEARCH_FILE || f === CATALOG_FILE;
  const files = (await readdir(dir, { recursive: true })).filter((f) => TEXT_FILE.test(f) || data(f));
  for (const file of files.sort()) {
    const text = await readFile(join(dir, file), 'utf8').catch(() => '');
    const canLink = /\.(html|txt|rsc)$/.test(file) || data(file);
    rules.forEach((rule, i) => {
      if ((canLink || !rule.linksOnly) && rule.pattern.test(text)) hits[i].push(file);
    });
  }
  return rules.flatMap((rule, i) => (hits[i].length ? [rule.message(hits[i].length, hits[i][0])] : []));
}

export async function checkBundle(dir: string, bundleId: string, config: BundleConfig): Promise<CheckReport> {
  const bundle = findBundle(config, bundleId);
  if (!(await isDir(dir))) return { bundle: bundleId, errors: [`${dir} does not exist`] };
  const errors: string[] = [];
  await checkEntries(dir, bundleId, config, errors);
  await checkSearch(dir, bundle.routes, errors);
  await checkCatalog(dir, bundleId, config, errors);
  errors.push(...(await foreignReferences(dir, bundleId, config)));
  return { bundle: bundleId, errors };
}
