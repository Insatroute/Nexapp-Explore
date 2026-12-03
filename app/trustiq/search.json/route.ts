import { createSearchAPI } from 'fumadocs-core/search/server';
import type { AdvancedIndex } from 'fumadocs-core/search/server';
import { trustiqSource } from '@/lib/trustiq-source';
import { TRUSTIQ_TAG } from '@/lib/search-tags';
import { indexesFor } from '@/lib/search-index';

/**
 * The Nexapp TrustIQ handbook's own search index, written to /trustiq/search.json.
 *
 * Kept apart from the site-wide index (app/api/search/route.ts) so a TrustIQ reader downloads TrustIQ only, and readers of
 * the other handbooks never download TrustIQ (owner, 3 Dec: "high performance"). Under /trustiq/ it is behind the same
 * sign-in as the handbook's pages. components/search.tsx loads it when the TrustIQ tag is the one being searched.
 *
 * What goes in is what a reader searches for:
 *  - the 800 API pages by name and description only (each page is one call);
 *  - the forms reference by its headings (each form article repeats its text);
 *  - every other page in full, without link targets, escapes or the edition line, which nobody searches for.
 */
type SD = { headings: { id: string; content: string }[]; contents: { heading?: string; content: string }[] };

const clean = (t: string) =>
  t
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // a link's words, not its target
    .replace(/\\([_*[\]()#`>-])/g, '$1') // Markdown escapes
    .replace(/[ \t]+/g, ' ')
    .trim();

function lean(ix: AdvancedIndex): AdvancedIndex {
  const sd = ix.structuredData as SD;
  if (ix.url.startsWith('/trustiq/api/')) return { ...ix, structuredData: { headings: [], contents: [] } } as AdvancedIndex;
  if (ix.url.startsWith('/trustiq/reference/')) return { ...ix, structuredData: { headings: sd.headings, contents: [] } } as AdvancedIndex;
  const seen = new Set<string>();
  const contents = sd.contents
    .map((c) => ({ ...c, content: clean(c.content.replace(/^This edition was generated from console build .*$/m, '')) }))
    .filter((c) => c.content.length > 0 && !seen.has(c.content) && (seen.add(c.content), true));
  return { ...ix, structuredData: { headings: sd.headings, contents } } as AdvancedIndex;
}

export const revalidate = false;
export const { staticGET: GET } = createSearchAPI('advanced', {
  language: 'english',
  // Ranked by relevance, never by a document field: the sorter's copy of every field is a quarter of the file.
  sort: { enabled: false },
  indexes: async () => (await indexesFor(trustiqSource, () => TRUSTIQ_TAG)).map(lean),
});
