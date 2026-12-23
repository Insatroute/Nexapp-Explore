/**
 * The Nexapp 5G Router User Manual's content source, in its own file as each handbook's is (lib/sse-source.ts).
 * nexapp-5g/generate.ts writes content/5g-router; lib/source.ts re-exports routerSource for the shared search index.
 */
import { loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';
import { pageSchema } from 'fumadocs-core/source/schema';
import { createElement, Fragment } from 'react';
import { z } from 'zod';
import { CHAPTER_ICONS } from '@/components/router-manual';

// The same fields as the SSE manual's: `updated` (shown as "Last updated"), `markdown` (the page's plain-Markdown
// twin under /kb/md/, for the page actions), `kind` (cover, chapter, screen or topic) and `minutes` to read it.
const routerDocs = defineDocs({
  dir: 'content/5g-router',
  docs: {
    schema: pageSchema.extend({
      updated: z.string().optional(),
      markdown: z.string().optional(),
      kind: z.string().optional(),
      minutes: z.number().optional(),
    }),
  },
});

/** "4.1 LAN" (or "2A.3 …") in a title becomes a number and a name in the sidebar, as the other manuals number theirs. */
const NUMBERED = /^(\d+[A-Z]?(?:\.\d+)?)\s+(.+)$/;
function numbered(name: unknown) {
  if (typeof name !== 'string') return name as never;
  const m = NUMBERED.exec(name);
  if (!m) return name as never;
  return createElement(Fragment, null, createElement('span', { className: 'mn-num' }, m[1]), m[2]) as never;
}

export const routerSource = loader(
  { docs: routerDocs.toFumadocsSource() },
  {
    baseUrl: '/5g-router',
    icon(name) {
      const I = name ? CHAPTER_ICONS[name] : undefined;
      return I ? createElement(I) : undefined;
    },
    plugins: [
      {
        name: 'nexapp-5g-numbers',
        transformPageTree: {
          file: (node) => ({ ...node, name: numbered(node.name) }),
          folder: (node) => ({ ...node, name: numbered(node.name) }),
        },
      },
    ],
  },
);
