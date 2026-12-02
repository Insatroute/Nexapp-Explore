/**
 * The Nexapp SSE User Manual's content source, kept in its own file so the handbooks do not
 * share one (owner, 2 Dec). nexapp-sse/generate-console.ts and generate-api.ts write
 * content/sse; lib/source.ts re-exports sseSource for the shared search index.
 */
import { loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';
import { openapiPlugin } from 'fumadocs-openapi/server';
import { pageSchema } from 'fumadocs-core/source/schema';
import { createElement, Fragment } from 'react';
import { z } from 'zod';
import { CHAPTER_ICONS } from '@/components/sse-manual';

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

export const sseSource = loader({
  baseUrl: '/sse',
  source: sseDocs.toFumadocsSource(),
  icon(name) {
    const I = name ? CHAPTER_ICONS[name] : undefined;
    return I ? createElement(I) : undefined;
  },
  plugins: [
    // A GET/POST/DELETE badge beside each operation of the API reference.
    openapiPlugin(),
    {
      name: 'nexapp-sse-numbers',
      transformPageTree: {
        file: (node) => ({ ...node, name: numbered(node.name) }),
        folder: (node) => ({ ...node, name: numbered(node.name) }),
      },
    },
  ],
});
