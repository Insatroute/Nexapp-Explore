/**
 * The Nexapp SSE User Manual's content source, kept in its own file so the handbooks do not
 * share one (owner, 2 Dec). nexapp-sse/generate-console.ts and generate-api.ts write
 * content/sse; lib/source.ts re-exports sseSource for the shared search index.
 */
import { loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';
import { pageSchema } from 'fumadocs-core/source/schema';
import { createElement, Fragment } from 'react';
import { z } from 'zod';
import { CHAPTER_ICONS } from '@/components/sse-manual';
import { openapiSse } from '@/lib/sse-openapi';

// Three fields of its own: `updated`, the day the page's source was last read (the console
// capture for a screen, the file's last commit for a guide), shown as "Last updated";
// `markdown`, the page as plain Markdown under /kb/md/, for the page actions (copy it, view
// it, hand it to an assistant); and `kind` (cover, chapter, screen, topic or guide).
const sseDocs = defineDocs({
  dir: 'content/sse',
  docs: {
    schema: pageSchema.extend({
      updated: z.string().optional(),
      markdown: z.string().optional(),
      kind: z.string().optional(),
      // Minutes to read it (from its Markdown twin's words), shown beside "Updated on".
      minutes: z.number().optional(),
    }),
  },
});

/**
 * "2.1 Users" in a title becomes a number and a name in the sidebar, the way the SDWAN Lite
 * and TrustIQ manuals number their chapters. The number stays in the title itself, so search
 * results and the browser tab carry it too.
 */
const NUMBERED = /^(\d+(?:\.\d+)?)\s+(.+)$/;
function numbered(name: unknown) {
  if (typeof name !== 'string') return name as never;
  const m = NUMBERED.exec(name);
  if (!m) return name as never;
  return createElement(Fragment, null, createElement('span', { className: 'mn-num' }, m[1]), m[2]) as never;
}

export const sseSource = loader(
  {
    docs: sseDocs.toFumadocsSource(),
    // The API reference: one page per OpenAPI document (an API's area), under /sse/api/…,
    // its path the document's id (lib/sse-openapi.ts). The MDX index pages and meta.json files
    // nexapp-sse/generate-api.ts writes in content/sse/api sit in the same folders.
    // One page per document, named by its id (<api>/<area>): Management and Client areas of the
    // same name stay apart, under api/management/ and api/client/.
    openapi: await openapiSse.staticSource({ baseDir: 'api', per: 'file', name: (o) => o.schemaId }),
  },
  {
  baseUrl: '/sse',
  icon(name) {
    const I = name ? CHAPTER_ICONS[name] : undefined;
    return I ? createElement(I) : undefined;
  },
  plugins: [
    // A GET/POST/DELETE badge beside each operation of the API reference.
    openapiSse.loaderPlugin(),
    {
      name: 'nexapp-sse-numbers',
      transformPageTree: {
        file: (node) => ({ ...node, name: numbered(node.name) }),
        folder: (node) => ({ ...node, name: numbered(node.name) }),
      },
    },
  ],
  },
);
