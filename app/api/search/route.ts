import { source, controllerSource, sseSource, routerSource } from '@/lib/source';
import { createSearchAPI } from 'fumadocs-core/search/server';
import { DOCS_TAG, tagForPath } from '@/lib/search-tags';
import { indexesFor } from '@/lib/search-index';

/**
 * ONE index, TWO handbooks, kept apart by a tag.
 *
 * The site serves two products from one build: SDWAN Lite under /docs and the
 * Nexapp Controller under /controller (see lib/source.ts). `createFromSource`
 * takes a single loader, so indexing only `source` left all 165 controller
 * pages unsearchable — a reader inside the controller handbook searching for
 * "opnsense" or "org" got SDWAN Lite's three placeholder pages or nothing.
 *
 * So the indexes are built by hand from BOTH loaders and every record carries
 * a tag for the material it came from (see lib/search-tags.ts).
 * components/search.tsx sets that tag from the URL the reader is on, so
 * searching inside the controller handbook searches the controller — with a
 * switcher to cross over deliberately.
 */

// `staticGET`, not `GET`: a static export has no server to answer a search
// request, so the index is built once and written out as a JSON file that the
// browser downloads and queries locally.
export const revalidate = false;
export const { staticGET: GET } = createSearchAPI('advanced', {
  language: 'english',
  // The browser downloads this whole index before the first keystroke can be
  // answered, so nothing goes into it that is not searched. Results are ranked
  // by relevance, never by a document field, and the sorter's copy of every
  // field is a quarter of the file.
  sort: { enabled: false },
  indexes: async () => [
    // The controller's own pages split between the handbook and the generated
    // API reference; SDWAN Lite is one tag whatever its URL.
    ...(await indexesFor(controllerSource, tagForPath)),
    ...(await indexesFor(source, () => DOCS_TAG)),
    // Nexapp SSE: the manual, and its API reference under a tag of its own.
    ...(await indexesFor(sseSource, tagForPath)),
    // The Nexapp 5G Router manual, under its own tag.
    ...(await indexesFor(routerSource, tagForPath)),
    // Nexapp TrustIQ has an index of its own (app/trustiq/search.json/route.ts): two thirds of this file was TrustIQ,
    // downloaded by every reader of every handbook.
  ],
});
