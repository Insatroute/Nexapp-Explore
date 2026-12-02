/**
 * The Nexapp TrustIQ handbook's content source, kept apart from the other handbooks (owner, 2 Dec: "keep the files separate for
 * TrustIQ"). Generated from the TrustIQ console by trustiq/sync.ts into content/trustiq.
 *
 * The Fumadocs way (docs read in full): typed frontmatter for what the generator records about each page — what kind of page it is,
 * the file behind it in the TrustIQ repository, when it last changed — and the processed Markdown of every page
 * (page.data.getText('processed')) for "Copy Markdown", the per-page .md files and llms-full.txt.
 */
import { loader, type LoaderPlugin } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';
import { readFileSync } from 'node:fs';

const trustiqDocs = defineDocs({
  dir: 'content/trustiq',
  docs: {
    schema: pageSchema.extend({
      kind: z.enum(['home', 'intro', 'guide', 'screen', 'form', 'reference']).optional(),
      source: z.string().optional(),
      updated: z.string().optional(),
      chapter: z.string().optional(),
      order: z.number().optional(),
    }),
    postprocess: { includeProcessedMarkdown: true },
  },
});

/** Chapter numbers in the contents, added when the page tree is built (meta.json keeps the plain chapter title). The number is the
 *  chapter's place in content/trustiq/meta.json, the same order as the front page's chapter cards. */
const chapterOrder: string[] = (() => {
  try { return (JSON.parse(readFileSync('content/trustiq/meta.json', 'utf8')) as { pages: string[] }).pages.filter((x) => x !== 'index'); } catch { return []; }
})();
const chapterNumbers: LoaderPlugin = {
  transformPageTree: {
    folder(node, folderPath) {
      const rel = folderPath.replace(/\\/g, '/').replace(/^\.?\/?/, '');
      const i = chapterOrder.indexOf(rel.split('/')[0]);
      return !rel.includes('/') && i >= 0 && typeof node.name === 'string' ? { ...node, name: `${i + 1} ${node.name}` } : node;
    },
  },
};

export const trustiqSource = loader({
  baseUrl: '/trustiq',
  source: trustiqDocs.toFumadocsSource(),
  // a Lucide icon beside each chapter in the contents ("icon" in its meta.json), as fumadocs.dev shows them
  plugins: [lucideIconsPlugin(), chapterNumbers],
  /* every page carries the contents tree: no hidden "fallback" tree of pages left out of the contents (the 800 API calls were
     in it, 500 KB on every page) and no source-file references (owner, 3 Dec: "high performance") */
  pageTree: { generateFallback: false, noRef: true },
});
