import { trustiqSource } from '@/lib/trustiq-source';

// "Copy Markdown" and "View as Markdown" (Fumadocs LLMs integration, static-export form): each page's processed Markdown
// (page.data.getText('processed')), pre-rendered at build time as /trustiq-md/<page>.md beside the site.
export const revalidate = false;
export const dynamic = 'force-static';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const parts = [...slug];
  parts[parts.length - 1] = parts[parts.length - 1].replace(/\.md$/, '');
  const page = trustiqSource.getPage(parts);
  if (!page) return new Response('Not found', { status: 404 });
  const body = await page.data.getText('processed');
  return new Response(`# ${page.data.title}\n\n${page.data.description ? `${page.data.description}\n\n` : ''}${body}`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}

export function generateStaticParams() {
  const params = trustiqSource
    .getPages()
    .filter((p) => p.slugs.length > 0 && p.slugs[0] !== 'api') /* API pages are reference cards, not prose: no Markdown copy */
    .map((p) => ({ slug: [...p.slugs.slice(0, -1), `${p.slugs[p.slugs.length - 1]}.md`] }));
  // Built without the TrustIQ source (TRUSTIQ_SKIP=1) there are no pages; static export needs at least one route,
  // as app/sse/[[...slug]]/page.tsx does for SSE.
  return params.length ? params : [{ slug: ['index.md'] }];
}
