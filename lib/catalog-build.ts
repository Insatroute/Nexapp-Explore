/**
 * Builds the documentation catalog (lib/catalog-types.ts) from the handbooks' own
 * page trees: the same trees their sidebars show. Runs at build time only, from
 * app/api/catalog/route.ts.
 *
 * - sections: the top-level entries of a handbook's sidebar. A folder is one section
 *   with all the pages under it; a page at the top level is a section of its own.
 * - updated: when the page's source file last changed, read from the file system.
 *   Pages without a file of their own (generated API pages) have no date.
 * - resources: PDF manuals in public/, which kb-bundles.json assigns to a handbook.
 */
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import type * as PageTree from 'fumadocs-core/page-tree';
import { CATALOG_VERSION, type Catalog, type CatalogPage, type CatalogResource, type CatalogSection } from './catalog-types';

interface LoaderLike {
  getPageTree(): PageTree.Root;
  getPages(): { url: string; slugs: string[]; path: string; absolutePath?: string; data: unknown }[];
}

export interface Handbook {
  readonly loader: LoaderLike;
  /** The collection's folder, for pages that do not carry an absolute path. */
  readonly contentDir: string;
}

const nameOf = (node: { name?: unknown }, fallback: string) =>
  typeof node.name === 'string' && node.name.trim() ? node.name.trim() : fallback;

const latest = (dates: (string | undefined)[]) =>
  dates.filter((d): d is string => !!d).sort().at(-1);

/** Every page URL in a sidebar subtree, a folder's own index page first. */
function urlsIn(node: PageTree.Node): string[] {
  if (node.type === 'page') return [node.url];
  if (node.type !== 'folder') return [];
  return [...(node.index ? [node.index.url] : []), ...node.children.flatMap(urlsIn)];
}

async function modified(file: string | undefined): Promise<string | undefined> {
  if (!file) return undefined;
  return stat(file).then((s) => s.mtime.toISOString(), () => undefined);
}

/** A handbook's home page: the one at its root (no slugs). It is not a section. */
const homeUrl = (book: Handbook) => book.loader.getPages().find((p) => p.slugs.length === 0)?.url;

async function pagesOf(book: Handbook): Promise<CatalogPage[]> {
  const tree = book.loader.getPageTree();
  const home = homeUrl(book);
  const sectionOf = new Map<string, string>();
  for (const node of tree.children) {
    if (node.type === 'separator') continue;
    const urls = urlsIn(node).filter((u) => u !== home);
    if (!urls.length) continue;
    const title = nameOf(node, urls[0] ?? '');
    for (const url of urls) sectionOf.set(url, title);
  }
  return Promise.all(book.loader.getPages().map(async (page) => {
    const data = page.data as { title?: string; description?: string };
    const updated = await modified(page.absolutePath ?? join(process.cwd(), book.contentDir, page.path));
    const section = sectionOf.get(page.url);
    return {
      url: page.url,
      title: data.title ?? page.url,
      ...(data.description && data.description !== data.title ? { description: data.description } : {}),
      ...(section ? { section } : {}),
      ...(updated ? { updated } : {}),
    };
  }));
}

function sectionsOf(book: Handbook, pages: readonly CatalogPage[]): CatalogSection[] {
  const byUrl = new Map(pages.map((p) => [p.url, p]));
  const home = homeUrl(book);
  return book.loader.getPageTree().children.flatMap((node): CatalogSection[] => {
    if (node.type === 'separator') return [];
    const urls = urlsIn(node).filter((u) => byUrl.has(u) && u !== home);
    if (!urls.length) return [];
    const updated = latest(urls.map((u) => byUrl.get(u)!.updated));
    return [{ title: nameOf(node, byUrl.get(urls[0])!.title), url: urls[0], pages: urls.length, ...(updated ? { updated } : {}) }];
  });
}

async function resourcesIn(publicDir: string): Promise<CatalogResource[]> {
  const files = await readdir(publicDir).catch(() => [] as string[]);
  const pdfs = files.filter((f) => f.toLowerCase().endsWith('.pdf')).sort();
  return Promise.all(pdfs.map(async (f) => ({
    title: 'PDF handbook',
    url: `/${f}`,
    kind: 'pdf' as const,
    bytes: (await stat(join(publicDir, f))).size,
  })));
}

export async function buildCatalog(books: readonly Handbook[], publicDir: string): Promise<Catalog> {
  const roots = [];
  const sections: CatalogSection[] = [];
  const pages: CatalogPage[] = [];
  for (const book of books) {
    const own = await pagesOf(book);
    const home = own.find((p) => p.url === homeUrl(book)) ?? own[0];
    if (home) roots.push({ url: home.url, title: home.title });
    sections.push(...sectionsOf(book, own));
    pages.push(...own);
  }
  return { version: CATALOG_VERSION, roots, sections, pages, resources: await resourcesIn(publicDir) };
}
