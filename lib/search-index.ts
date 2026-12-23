import type { AdvancedIndex } from 'fumadocs-core/search/server';
import type * as PageTree from 'fumadocs-core/page-tree';
import type { source, controllerSource, sseSource, routerSource } from '@/lib/source';
import type { trustiqSource } from '@/lib/trustiq-source';

// The index records of a handbook, shared by the site-wide index (app/api/search/route.ts) and TrustIQ's own
// (app/trustiq/search.json/route.ts). They live here because a route file may only export route handlers.

/**
 * The sidebar path down to a page ("Network > Devices"), shown beside a result
 * so two pages with the same title stay distinguishable.
 *
 * fumadocs computes this internally for `createFromSource` but does not export
 * the helper, so it is walked here.
 */
export function breadcrumbsFor(
  tree: PageTree.Root,
  url: string,
): string[] | undefined {
  const trail: string[] = [];

  function walk(nodes: PageTree.Node[]): boolean {
    for (const node of nodes) {
      if (node.type === 'page') {
        if (node.url === url) return true;
        continue;
      }
      if (node.type !== 'folder') continue;

      const name = typeof node.name === 'string' ? node.name : undefined;
      // A folder's own index page is the folder, so it is not its own
      // ancestor — record the folders above it and stop.
      if (node.index?.url === url) return true;

      if (name) trail.push(name);
      if (walk(node.children)) return true;
      if (name) trail.pop();
    }
    return false;
  }

  const root = typeof tree.name === 'string' && tree.name.length > 0 ? tree.name : undefined;
  if (!walk(tree.children)) return undefined;
  return root ? [root, ...trail] : trail;
}

export type Loader = typeof source | typeof controllerSource | typeof sseSource | typeof trustiqSource | typeof routerSource;

export async function indexesFor(
  loader: Loader,
  tagFor: (url: string) => string,
): Promise<AdvancedIndex[]> {
  const tree = loader.getPageTree();

  return Promise.all(
    loader.getPages().map(async (page) => {
      // fumadocs-mdx hands the heading/content breakdown over either eagerly or
      // behind `load()`, depending on how the collection was compiled.
      const data = page.data as {
        title?: string;
        description?: string;
        structuredData?: unknown;
        load?: () => Promise<{ structuredData: unknown }>;
      };

      let structuredData = data.structuredData;
      if (typeof structuredData === 'function') structuredData = await structuredData();
      if (!structuredData && typeof data.load === 'function') {
        structuredData = (await data.load()).structuredData;
      }
      if (!structuredData) {
        throw new Error(`no structured data to index for ${page.url}`);
      }

      return {
        id: page.url,
        url: page.url,
        title: data.title ?? page.url,
        description: data.description,
        breadcrumbs: breadcrumbsFor(tree, page.url),
        structuredData,
        tag: tagFor(page.url),
      } as AdvancedIndex;
    }),
  );
}
