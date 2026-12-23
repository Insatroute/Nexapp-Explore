/**
 * Splits the site's search index into one index per bundle.
 *
 * The exported index (out/api/search) is a serialised zbsearch database holding every
 * handbook. Deleting another bundle's records from it is NOT enough: the words those
 * records contained stay behind in the index's term trees. So each bundle's index is
 * built fresh from only its own records, with the same library and options the site
 * uses (app/api/search/route.ts).
 *
 * To prove those options still match, the whole index is first rebuilt from all its
 * records and compared byte for byte with the original. If someone changes the search
 * settings in route.ts, the split fails loudly instead of shipping a different index.
 */
import { createRequire } from 'node:module';

/** One searchable record, as fumadocs writes it into the index. */
export interface SearchDoc {
  readonly id: string;
  readonly page_id: string;
  readonly type: string;
  readonly content: string;
  readonly breadcrumbs?: readonly string[];
  readonly tags: readonly string[];
  readonly url: string;
  readonly locale?: string;
}

/** fumadocs' advanced schema (fumadocs-core/dist/search/server.js). */
const ADVANCED_SCHEMA = {
  content: 'string',
  page_id: 'string',
  type: 'string',
  breadcrumbs: 'string[]',
  tags: 'enum[]',
  url: 'string',
  locale: 'enum',
  embeddings: 'vector[512]',
} as const;

/** Must match createSearchAPI('advanced', …) in app/api/search/route.ts. */
const SITE_OPTIONS = { language: 'english', sort: { enabled: false } } as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Zb = any;
let library: Promise<Zb> | undefined;

/**
 * Loads zbsearch from where fumadocs-core resolves it, so the split always uses the
 * exact version that built the site's index, without a dependency of its own.
 */
export function loadSearchLibrary(): Promise<Zb> {
  library ??= (async () => {
    const fumadocs = createRequire(import.meta.url).resolve('fumadocs-core/search/server');
    return import(createRequire(fumadocs).resolve('zbsearch'));
  })();
  return library;
}

export async function buildSearchIndex(docs: readonly SearchDoc[]): Promise<string> {
  const { create, insertMultipleAsync, save } = await loadSearchLibrary();
  const db = create({ schema: ADVANCED_SCHEMA, ...SITE_OPTIONS });
  await insertMultipleAsync(db, docs);
  return JSON.stringify({ type: 'advanced', ...save(db) });
}

export function readSearchDocs(text: string): SearchDoc[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('The search index is not valid JSON');
  }
  const d = data as { type?: unknown; docs?: { docs?: unknown } };
  if (d?.type !== 'advanced' || !d.docs || typeof d.docs.docs !== 'object' || d.docs.docs === null) {
    throw new Error('Expected an "advanced" search index (app/api/search/route.ts)');
  }
  // Keys are internal ids "1", "2", …: Object.values keeps insertion order.
  return Object.values(d.docs.docs) as SearchDoc[];
}

export function urlInRoutes(url: string, routes: readonly string[]): boolean {
  return routes.some((r) => url === `/${r}` || url.startsWith(`/${r}/`) || url.startsWith(`/${r}#`));
}

export interface SearchPart {
  readonly text: string;
  readonly records: number;
}

export async function splitSearchIndex(
  text: string,
  bundles: readonly { readonly id: string; readonly routes: readonly string[] }[],
): Promise<Map<string, SearchPart>> {
  const docs = readSearchDocs(text);
  if ((await buildSearchIndex(docs)) !== text) {
    throw new Error(
      'Rebuilding the search index does not reproduce the one the site exported, so its options no longer ' +
        'match lib/bundles/search.ts. Update SITE_OPTIONS there to match app/api/search/route.ts.',
    );
  }

  const stray = docs.filter((doc) => !bundles.some((b) => urlInRoutes(doc.url, b.routes)));
  if (stray.length) {
    const sample = [...new Set(stray.map((d) => d.url))].slice(0, 3).join(', ');
    throw new Error(`Search records for ${sample} belong to no bundle; add their route to kb-bundles.json`);
  }

  const parts = new Map<string, SearchPart>();
  for (const b of bundles) {
    const own = docs.filter((doc) => urlInRoutes(doc.url, b.routes));
    parts.set(b.id, { text: await buildSearchIndex(own), records: own.length });
  }
  return parts;
}
