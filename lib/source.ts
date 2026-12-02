import { loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';
import { openapiPlugin } from 'fumadocs-openapi/server';
import { pageSchema } from 'fumadocs-core/source/schema';
import { createElement, Fragment } from 'react';
import { z } from 'zod';
import { CHAPTER_ICONS } from '@/components/manual';

/**
 * TWO documentation roots, one app.
 *
 * SDWAN Lite owns /docs; the Nexapp Controller owns /controller; Nexapp SSE owns /sse. They are
 * separate collections rather than one tree because they are separate products:
 * merged, a reader browsing the controller's sidebar would be shown SDWAN Lite's
 * sections as siblings of their own.
 *
 * One app rather than two also means one build, one port and one deploy — and it
 * is what lets the landing page link straight across to the other handbook
 * instead of pointing at a second server that may not be running.
 */
const docs = defineDocs({ dir: 'content/docs' });
const controllerDocs = defineDocs({ dir: 'content/controller' });
// Nexapp SSE (ZTNA, browser access): nexapp-sse/generate-console.ts writes it.
// Two fields of its own: `updated`, the day the page's source was last read (the console
// capture for a screen, the file's last commit for a guide), shown as "Last updated"; and
// `markdown`, the page as plain Markdown under /kb/md/, for the page actions (copy it, view
// it, hand it to an assistant).
const sseDocs = defineDocs({
  dir: 'content/sse',
  docs: { schema: pageSchema.extend({
      updated: z.string().optional(),
      markdown: z.string().optional(),
      // cover, chapter, screen, topic or guide: a screen's description opens its Overview, so
      // the page does not repeat it under the title.
      kind: z.string().optional(),
    }) },
});

export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
  // Puts a GET/POST/DELETE badge beside each generated endpoint in the sidebar.
  plugins: [openapiPlugin()],
});

export const controllerSource = loader({
  baseUrl: '/controller',
  source: controllerDocs.toFumadocsSource(),
  plugins: [openapiPlugin()],
});

/**
 * "2.1 Users" in a title becomes a number badge and a name in the sidebar, the way the
 * SDWAN Lite console's manual numbers its chapters. The number stays in the title itself, so
 * search results and the browser tab carry it too.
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
