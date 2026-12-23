import { join } from 'node:path';
import { buildCatalog } from '@/lib/catalog-build';
import { controllerSource, source } from '@/lib/source';

/**
 * The documentation catalog the landing dashboard reads: every handbook's sections,
 * pages, update dates and downloads, counted from the page trees at build time.
 *
 * Like the search index, it is written once as a static file (out/api/catalog) for
 * the whole site, and `npm run bundles` splits it so each platform's bundle holds
 * only its own entries (lib/bundles/catalog.ts). See lib/catalog-types.ts.
 */
export const revalidate = false;

export async function GET(): Promise<Response> {
  const catalog = await buildCatalog(
    [
      { loader: controllerSource, contentDir: 'content/controller' },
      { loader: source, contentDir: 'content/docs' },
    ],
    join(process.cwd(), 'public'),
  );
  return Response.json(catalog);
}
