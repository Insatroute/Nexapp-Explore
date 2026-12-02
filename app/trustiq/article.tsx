import { trustiqSource } from '@/lib/trustiq-source';
import { DocsBody, DocsDescription, DocsPage, DocsTitle, PageLastUpdate } from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import type { ComponentProps, ReactNode } from 'react';
import { TqChapter, TqChapters, TqFacts, TqHero } from '@/components/trustiq-manual';
import { TqFeedback } from '@/components/trustiq-actions';
import { TqTextSize } from '@/components/trustiq-textsize';
import { TqMeta, TqSticky, TqTitleLink, TqTools } from '@/components/trustiq-article';
import { TqToc } from '@/components/trustiq-toc';
import { TOCPopover, TOCProvider } from 'fumadocs-ui/layouts/docs/page/slots/toc';
import { TqPrintDoc } from '@/components/trustiq-printdoc';
import { TqBreadcrumb, TqPageFooter } from '@/components/trustiq-noprint';
import { readFileSync } from 'node:fs';
import type * as PageTree from 'fumadocs-core/page-tree';

// The Nexapp TrustIQ user manual, wired the Fumadocs way (docs read in full, 2 Dec):
// - each page's kind, source file and last update are typed frontmatter (lib/source.ts schema), written by trustiq/generate-docs.ts;
// - Copy Markdown / View as Markdown use Fumadocs' processed Markdown, pre-rendered at /trustiq-md/<page>.md (app/trustiq-md);
// - the Markdown actions (Copy Markdown, View as Markdown, open in an assistant) sit in the article bar's "more" menu; PageLastUpdate is Fumadocs' own; screenshots are Markdown images that Remark Image
//   sizes and imports, shown through ImageZoom;
// - "How is this page?" is ours: Fumadocs' feedback component sends through a server action, which a static site does not have.
// Themed as the SDWAN Lite user manual (app/trustiq/layout.tsx, `.tq-theme` in app/global.css). The front page uses the full width.

/* the console release and build this manual documents (trustiq-manifest.json, written by the console export) */
const MANIFEST = (() => { try { return JSON.parse(readFileSync('trustiq-manifest.json', 'utf8')) as { version?: string | null; source?: { commit?: string | null } }; } catch { return {}; } })();
/* the chapter a page belongs to: the top-level folder of the contents that holds it */
function chapterOf(url: string): string | null {
  const has = (n: PageTree.Node): boolean => (n.type === 'page' ? n.url === url : n.type === 'folder' ? (n.index?.url === url || n.children.some(has)) : false);
  const top = trustiqSource.getPageTree().children.find((n) => n.type === 'folder' && has(n)) as PageTree.Folder | undefined;
  return top && typeof top.name === 'string' ? top.name.replace(/\s+/g, ' ') : null;
}

/* One article of the manual. The route passes the page's slug and, for the API reference only, the components that render
   operations: so the API page code (fumadocs-openapi's UI, about 700 KB of script) loads on API pages alone (owner, 3 Dec:
   "we need high performance"). */
/* the address of a page's chapter: its own page, or the first page in it */
function chapterUrlOf(url: string): string | null {
  const has = (n: PageTree.Node): boolean => (n.type === 'page' ? n.url === url : n.type === 'folder' ? (n.index?.url === url || n.children.some(has)) : false);
  const top = trustiqSource.getPageTree().children.find((n) => n.type === 'folder' && has(n)) as PageTree.Folder | undefined;
  if (!top) return null; if (top.index) return top.index.url;
  const first = (nodes: PageTree.Node[]): string | null => { for (const n of nodes) { if (n.type === 'page') return n.url; if (n.type === 'folder') { const u = n.index?.url ?? first(n.children); if (u) return u; } } return null; };
  return first(top.children);
}

export async function TqArticle({ slugParts, components }: { slugParts?: string[]; components?: Record<string, (p: never) => ReactNode | Promise<ReactNode>> }) {
  const params = { slug: slugParts };
  const page = trustiqSource.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const isHome = !params.slug || params.slug.length === 0;
  const slug = (params.slug ?? []).join('/');
  const { kind, updated } = page.data;
  /* API pages are reference cards rendered from the spec: no Markdown copy of them */
  const markdownUrl = slug.startsWith('api/') || slug === 'api' ? '' : `/kb/trustiq-md/${slug}.md`;
  /* reading time at 200 words a minute, from Fumadocs' processed Markdown of the page */
  const words = isHome ? 0 : (await page.data.getText('processed')).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));

  return (
    <DocsPage toc={page.data.toc} full={isHome || page.data.full} tableOfContent={{ style: 'clerk' }} slots={{ breadcrumb: TqBreadcrumb, footer: TqPageFooter, toc: { provider: TOCProvider, main: TqToc, popover: TOCPopover } }}>
      {/* the printed front page: the manual's title, running header and footer, and its contents (audit 2 Dec 3.2) */}
      {isHome ? <TqPrintDoc title="Nexapp TrustIQ User Manual" description={page.data.description} chapter={null} version={MANIFEST.version} build={MANIFEST.source?.commit} toc={page.data.toc} /> : null}
      {isHome ? null : (
        <>
          <TqPrintDoc title={page.data.title} description={page.data.description} chapter={chapterOf(page.url)} version={MANIFEST.version} build={MANIFEST.source?.commit} updated={updated} toc={page.data.toc} />
          {/* the article bar (owner, 2 Dec, after a Cato knowledge-base article): title with Copy link; Updated on, reading time,
              Focus; then text size, Follow, Share, Export and the Markdown actions under "more"; then the article summary */}
          <TqSticky title={page.data.title} chapter={chapterOf(page.url)} chapterUrl={chapterUrlOf(page.url)} pageKey={page.url} updated={updated} markdownUrl={markdownUrl} />
          <DocsTitle className="tq-title">{page.data.title}<TqTitleLink /></DocsTitle>
          <div className="tq-bar tq-noprint not-prose">
            <TqMeta updated={updated} minutes={minutes} pageKey={page.url} />
            <TqTools title={page.data.title} pageKey={page.url} updated={updated} markdownUrl={markdownUrl}>
              <TqTextSize />
            </TqTools>
          </div>
          {page.data.description ? (
            <section className="tq-summary tq-noprint not-prose" aria-label="Article summary">
              <p className="tq-summary__h">Article summary</p>
              <DocsDescription className="tq-lead mb-0">{page.data.description}</DocsDescription>
            </section>
          ) : null}
        </>
      )}
      {/* tq-doc: wide tables and code scroll inside their own box on a phone */}
      <DocsBody className="tq-doc">
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(trustiqSource, page),
            img: (p: ComponentProps<'img'>) => <ImageZoom {...(p as ComponentProps<typeof ImageZoom>)} />,
            TqHero,
            TqFacts,
            TqChapters,
            TqChapter,
            ...(components ?? {}),
          })}
        />
      </DocsBody>
      {isHome ? null : (
        <>
          <div className="tq-noprint">
            <TqFeedback page={page.data.title} kind={kind === 'guide' || kind === 'intro' ? 'guide' : 'page'} />
            {updated ? <PageLastUpdate date={new Date(updated)} /> : null}
          </div>
        </>
      )}
    </DocsPage>
  );
}

/* page metadata, shared by the two routes */
export async function tqMetadata(slugParts?: string[]): Promise<Metadata> {
  const page = trustiqSource.getPage(slugParts);
  if (!page) notFound();
  return {
    title: page.data.title,
    description: page.data.description,
    // agents and tools can find the Markdown of the page (Fumadocs LLMs integration)
    alternates: slugParts?.length ? { types: { 'text/markdown': `/kb/trustiq-md/${slugParts.join('/')}.md` } } : undefined,
  };
}
