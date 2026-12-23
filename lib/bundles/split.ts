/**
 * Splits the site's static export (out/) into one self-contained bundle per platform
 * (dist/<bundle>/), each served under the same base path as the full site.
 *
 * A bundle holds its own documentation routes and files, the shared assets, a search
 * index and a documentation catalog built from only its own records, and the landing
 * dashboard. The dashboard names no platform: it reads who is signed in from the
 * gateway and what the handbook holds from the bundle's own catalog, so the same page
 * serves every platform (checkBundle verifies it names none).
 * Everything is checked before anything is written, and each bundle is assembled in
 * a temporary folder and renamed into place, so a failed split leaves the previous
 * bundles untouched.
 */
import { randomBytes } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { LANDING_PAYLOAD, ownerOf, SEARCH_DIR, SEARCH_FILE, type BundleConfig, type BundleDef } from './config.ts';
import { CATALOG_FILE, splitCatalog } from './catalog.ts';
import { splitSearchIndex } from './search.ts';

export interface BundleSummary {
  readonly id: string;
  readonly dir: string;
  readonly pages: number;
  readonly searchRecords: number;
}

export interface SplitResult {
  readonly bundles: readonly BundleSummary[];
}

interface Plan {
  readonly landing: string[];
  readonly shared: string[];
  readonly owned: Map<string, string[]>;
}

async function exists(path: string): Promise<boolean> {
  return stat(path).then(() => true, () => false);
}

function isLanding(entry: string): boolean {
  return entry === 'index.html' || entry === 'index.txt' || LANDING_PAYLOAD.test(entry);
}

async function planSplit(outDir: string, config: BundleConfig): Promise<Plan> {
  const landing: string[] = [];
  const shared: string[] = [];
  const owned = new Map<string, string[]>(config.bundles.map((b) => [b.id, []]));
  const unclaimed: string[] = [];
  const problems: string[] = [];

  for (const entry of (await readdir(outDir)).sort()) {
    if (isLanding(entry)) {
      landing.push(entry);
      continue;
    }
    if (entry === SEARCH_DIR) {
      const inside = await readdir(join(outDir, entry));
      const extra = inside.filter((f) => f !== 'search' && f !== 'catalog');
      if (extra.length) problems.push(`${SEARCH_DIR}/ holds more than the search index and catalog: ${extra.join(', ')}`);
      continue;
    }
    if (config.shared.includes(entry)) shared.push(entry);
    else if (ownerOf(config, entry)) owned.get(ownerOf(config, entry)!)!.push(entry);
    else unclaimed.push(entry);
  }

  if (unclaimed.length) {
    problems.push(
      `No bundle claims ${unclaimed.map((e) => `"${e}"`).join(', ')} in the export. Add each to a bundle's ` +
        '"files" (or "routes") in kb-bundles.json, or to "shared" if every platform may see it.',
    );
  }
  for (const b of config.bundles) {
    for (const route of b.routes) {
      if (!(await exists(join(outDir, route, 'index.html')))) {
        problems.push(`Bundle "${b.id}": route "${route}" has no pages in the export (was its handbook generated?)`);
      }
    }
  }
  if (!(await exists(join(outDir, SEARCH_FILE)))) problems.push(`The export has no search index (${SEARCH_FILE})`);
  if (!(await exists(join(outDir, CATALOG_FILE)))) problems.push(`The export has no documentation catalog (${CATALOG_FILE})`);
  if (!landing.includes('index.html')) problems.push('The export has no landing page (index.html)');
  if (problems.length) throw new Error(problems.join('\n'));
  return { landing, shared, owned };
}

async function countPages(dir: string, routes: readonly string[]): Promise<number> {
  let pages = 0;
  for (const route of routes) {
    const files = await readdir(join(dir, route), { recursive: true });
    pages += files.filter((f) => f === 'index.html' || f.endsWith('/index.html')).length;
  }
  return pages;
}

async function assemble(
  outDir: string,
  distDir: string,
  bundle: BundleDef,
  entries: readonly string[],
  files: { readonly search: string; readonly catalog: string },
): Promise<void> {
  const temp = join(distDir, `.${bundle.id}.tmp-${randomBytes(4).toString('hex')}`);
  try {
    await mkdir(join(temp, SEARCH_DIR), { recursive: true });
    for (const entry of entries) await cp(join(outDir, entry), join(temp, entry), { recursive: true });
    await writeFile(join(temp, SEARCH_FILE), files.search);
    await writeFile(join(temp, CATALOG_FILE), files.catalog);
    const final = join(distDir, bundle.id);
    await rm(final, { recursive: true, force: true });
    await rename(temp, final);
  } catch (err) {
    await rm(temp, { recursive: true, force: true });
    throw err;
  }
}

export async function splitExport(opts: {
  readonly outDir: string;
  readonly distDir: string;
  readonly config: BundleConfig;
}): Promise<SplitResult> {
  const { outDir, distDir, config } = opts;
  const plan = await planSplit(outDir, config);
  const searches = await splitSearchIndex(await readFile(join(outDir, SEARCH_FILE), 'utf8'), config.bundles);
  const catalogs = splitCatalog(await readFile(join(outDir, CATALOG_FILE), 'utf8'), config);

  await mkdir(distDir, { recursive: true });
  const bundles: BundleSummary[] = [];
  for (const b of config.bundles) {
    const search = searches.get(b.id)!;
    const entries = [...plan.landing, ...plan.shared, ...plan.owned.get(b.id)!];
    await assemble(outDir, distDir, b, entries, { search: search.text, catalog: catalogs.get(b.id)!.text });
    const dir = join(distDir, b.id);
    bundles.push({ id: b.id, dir, pages: await countPages(dir, b.routes), searchRecords: search.records });
  }
  return { bundles };
}
