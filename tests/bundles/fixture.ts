/**
 * A miniature static export with the same shape as Next's `out/`: two documentation
 * roots, shared assets, the landing page, platform-specific public files and a
 * real search index built with the same library and options as the site.
 */
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { buildSearchIndex, type SearchDoc } from '../../lib/bundles/search.ts';
import { parseBundleConfig, type BundleConfig } from '../../lib/bundles/config.ts';
import type { Catalog } from '../../lib/catalog-types.ts';

export const CONFIG: BundleConfig = parseBundleConfig({
  version: 1,
  basePath: '/kb',
  shared: ['_next', '404', '404.html', '_not-found'],
  bundles: [
    { id: 'controller', title: 'Nexapp Controller handbook', names: ['Nexapp Controller'], routes: ['controller'], files: ['img', 'handbook.pdf'] },
    { id: 'sdwan-lite', title: 'SDWAN Lite handbook', names: ['SDWAN Lite', 'SD-WAN Lite'], routes: ['docs'] },
  ],
});

/** A word that appears only in SDWAN Lite's pages. */
export const SDWAN_ONLY_WORD = 'zebrafishtunnel';

const doc = (url: string, content: string, tag: string, n = 0): SearchDoc => ({
  id: n ? `${url}-${n}` : url,
  page_id: url,
  type: n ? 'text' : 'page',
  content,
  breadcrumbs: ['Handbook'],
  tags: [tag],
  url,
});

export const SEARCH_DOCS: SearchDoc[] = [
  doc('/controller', 'Controller handbook', 'controller'),
  doc('/controller', 'Register devices and roll out firmware', 'controller', 1),
  doc('/controller/firmware', 'Firmware', 'controller'),
  doc('/controller/api', 'API reference', 'controller-api'),
  doc('/docs', 'SDWAN Lite', 'sdwan-lite'),
  doc('/docs', `Configure the ${SDWAN_ONLY_WORD} overlay`, 'sdwan-lite', 1),
];

/** The site's documentation catalog (app/api/catalog/route.ts), for both handbooks. */
export const CATALOG: Catalog = {
  version: 1,
  roots: [{ url: '/controller', title: 'Handbook' }, { url: '/docs', title: 'Handbook' }],
  sections: [
    { title: 'Firmware', url: '/controller/firmware', pages: 1, updated: '2026-12-20T09:00:00.000Z' },
    { title: 'API reference', url: '/controller/api', pages: 1 },
  ],
  pages: [
    { url: '/controller', title: 'Controller handbook', updated: '2026-12-18T09:00:00.000Z' },
    { url: '/controller/firmware', title: 'Firmware', section: 'Firmware', updated: '2026-12-20T09:00:00.000Z' },
    { url: '/controller/api', title: 'API reference', section: 'API reference' },
    { url: '/docs', title: 'Getting started', description: `The ${SDWAN_ONLY_WORD} overlay`, updated: '2026-12-01T09:00:00.000Z' },
  ],
  resources: [{ title: 'PDF handbook', url: '/handbook.pdf', kind: 'pdf', bytes: 3 }],
};

/** The landing dashboard as the site exports it: the same for every platform, naming none. */
export const LANDING_HTML = '<main id="kb-home">Knowledge base</main>';

export async function makeExport(files: Record<string, string> = {}): Promise<{ root: string; out: string; dist: string }> {
  const root = await mkdtemp(join(tmpdir(), 'kb-bundles-'));
  const out = join(root, 'out');
  const page = (body: string) => `<!DOCTYPE html><html><head><script src="/kb/_next/static/chunks/a.js"></script></head><body>${body}</body></html>`;
  const tree: Record<string, string> = {
    '_next/static/chunks/a.js': 'console.log("shared code")',
    '404.html': page('Not found'),
    '404/index.html': page('Not found'),
    '_not-found/index.html': page('Not found'),
    'index.html': page(LANDING_HTML),
    'index.txt': 'landing payload',
    '__next._tree.txt': 'landing tree',
    'controller/index.html': page('<a href="/kb/controller/firmware/">Firmware</a> Controller handbook'),
    'controller/index.txt': 'controller payload',
    'controller/firmware/index.html': page('Firmware'),
    'controller/api/index.html': page('API reference'),
    'docs/index.html': page(`SDWAN Lite ${SDWAN_ONLY_WORD}`),
    'docs/index.txt': `docs payload ${SDWAN_ONLY_WORD}`,
    'img/cpe/shot.png': 'png',
    'handbook.pdf': 'pdf',
    'api/search': await buildSearchIndex(SEARCH_DOCS),
    'api/catalog': JSON.stringify(CATALOG),
    ...files,
  };
  for (const [path, body] of Object.entries(tree)) {
    await mkdir(dirname(join(out, path)), { recursive: true });
    await writeFile(join(out, path), body);
  }
  return { root, out, dist: join(root, 'dist') };
}
