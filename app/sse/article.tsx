import { sseSource } from '@/lib/sse-source';
import { sseMdxComponents } from '@/components/sse-manual';
import { FocusStrip, PageTools, TitleLink } from '@/components/sse-page-tools';
import { SseBreadcrumb, SseFeedback, SsePageFooter, SseSticky, SseTextSize, SseToc } from '@/components/sse-kb';
import { DocsBody, DocsPage, DocsTitle, PageLastUpdate } from 'fumadocs-ui/layouts/docs/page';
import { TOCPopover, TOCProvider } from 'fumadocs-ui/layouts/docs/page/slots/toc';
import { notFound } from 'next/navigation';
import { NotBuilt } from '@/components/not-built';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { ReactNode } from 'react';
import type * as PageTree from 'fumadocs-core/page-tree';

// One article of the Nexapp SSE manual, shared by its two routes, as the TrustIQ manual does it (app/trustiq/article.tsx):
// - app/sse/[[...slug]]: every page except the API reference;
// - app/sse/api/[[...slug]]: the API reference, which passes the component that renders an OpenAPI document. Only that
//   route loads fumadocs-openapi's UI (about 700 KB of script), not every page of the manual (owner, 3 Dec: "high performance").
// The layout is TrustIQ's (owner, 3 Dec: "copy the optimisation and layout"): home-first breadcrumb, the sticky bar, the tools
// row with text size, "Article summary", "In this article", then "How is this page?" and the last update.

type Page = NonNullable<ReturnType<typeof sseSource.getPage>>;
export type OpenApiRender = (page: Page) => ReactNode;

/** "2.1 Users" -> ["2.1", "Users"]: the number stays in the breadcrumb and contents. */
function splitNumber(title: string): [string | undefined, string] {
  const m = /^(\d+(?:\.\d+)?)\s+(.+)$/.exec(title);
  return m ? [m[1], m[2]] : [undefined, title];
}

/** A contents name as text: the numbered names (lib/sse-source.ts) are elements: a number span, then the name. */
function textOf(v: unknown): string {
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map(textOf).filter(Boolean).join(' ');
  if (v && typeof v === 'object' && 'props' in v) return textOf((v as { props: { children?: unknown } }).props.children);
  return '';
}
const nameOf = (n: { name?: unknown }) => textOf(n.name).replace(/\s+/g, ' ').trim(); // with its number, as TrustIQ's sticky bar shows it: "3 Task guides"
/** The chapter a page sits in (the folder just under its edition) and that chapter's address, for the sticky bar. */
function chapterOf(url: string): { name: string | null; url: string | null } {
  const has = (n: PageTree.Node): boolean => (n.type === 'page' ? n.url === url : n.type === 'folder' ? n.index?.url === url || n.children.some(has) : false);
  const edition = sseSource.getPageTree().children.find((n) => n.type === 'folder' && has(n)) as PageTree.Folder | undefined;
  const chapter = edition?.children.find((n) => n.type === 'folder' && has(n)) as PageTree.Folder | undefined;
  if (!chapter) return { name: null, url: null };
  const first = (nodes: PageTree.Node[]): string | null => {
    for (const n of nodes) {
      if (n.type === 'page') return n.url;
      if (n.type === 'folder') {
        const u = n.index?.url ?? first(n.children);
        if (u) return u;
      }
    }
    return null;
  };
  return { name: nameOf(chapter) || null, url: chapter.index?.url ?? first(chapter.children) };
}

export async function SseArticle({ slug, openapi }: { slug?: string[]; openapi?: OpenApiRender }) {
  const page = sseSource.getPage(slug);
  // This machine could not build this handbook (its source is not here).
  if (!page && sseSource.getPages().length === 0) return <NotBuilt name="Nexapp SSE" />;
  if (!page) notFound();

  const path = page.url.replace(/\/$/, '');
  // Fumadocs' default breadcrumb, as the TrustIQ manual has it: home first (SseBreadcrumb), then the chapter, not the page itself.
  const crumb = {};
  const slots = { breadcrumb: SseBreadcrumb, footer: SsePageFooter, toc: { provider: TOCProvider, main: SseToc, popover: TOCPopover } };

  // The API reference: one OpenAPI document per page, rendered by the route that passed `openapi`.
  if (page.type === 'openapi') {
    if (!openapi) notFound();
    return (
      <DocsPage full breadcrumb={{ ...crumb, enabled: true }} slots={slots}>
        <DocsTitle className="mn-title">
          {page.data.title}
          <TitleLink path={path} />
        </DocsTitle>
        {page.data.description ? <p className="mn-lead">{page.data.description}</p> : null}
        <DocsBody className="mn-doc">{openapi(page)}</DocsBody>
      </DocsPage>
    );
  }

  const MDX = page.data.body;
  // The front page is the manual's cover: it carries its own heading.
  const isHome = !slug || slug.length === 0;
  const [, name] = splitNumber(page.data.title);
  // /sse/<edition>/…: the edition (ZTNA or SSE) a page belongs to, for printing it whole.
  const edition = slug?.[0] === 'ztna' || slug?.[0] === 'sse' ? slug[0] : undefined;
  // Each page carries a plain-Markdown twin (nexapp-sse/generate-console.ts), its path without the base path.
  const markdown = page.data.markdown?.replace(/^\/kb(?=\/)/, '');
  const chapter = isHome ? { name: null, url: null } : chapterOf(page.url);

  return (
    <DocsPage
      toc={page.data.toc}
      // The cover uses the full width, with no "In this article" (as the TrustIQ manual's does).
      full={isHome || page.data.full}
      breadcrumb={crumb}
      // The contents list follows heading depth, so a form's steps sit visibly under their section.
      tableOfContent={{ style: 'clerk' }}
      slots={slots}
    >
      {isHome ? null : (
        <>
          <FocusStrip />
          <SseSticky title={name} chapter={chapter.name} chapterUrl={chapter.url} path={path} markdown={markdown} edition={edition} updated={page.data.updated} />
          {/* The title with a link to itself; its number is in the breadcrumb and the contents. */}
          <DocsTitle className="mn-title">
            {name}
            <TitleLink path={path} />
          </DocsTitle>
          <PageTools title={name} path={path} markdown={markdown} edition={edition} updated={page.data.updated} minutes={page.data.minutes}>
            <SseTextSize />
          </PageTools>
          {page.data.description ? (
            <aside className="mn-summary" aria-label="Article summary">
              <p className="mn-summary__h">Article summary</p>
              <p>{page.data.description}</p>
            </aside>
          ) : null}
        </>
      )}
      <DocsBody className={['mn-doc', isHome && 'mn-home'].filter(Boolean).join(' ')}>
        <MDX components={getMDXComponents({ ...sseMdxComponents, a: createRelativeLink(sseSource, page) })} />
      </DocsBody>
      {isHome ? null : (
        <div className="mn-noprint">
          <SseFeedback page={name} />
          {page.data.updated ? <PageLastUpdate date={new Date(page.data.updated)} /> : null}
        </div>
      )}
    </DocsPage>
  );
}

/* page metadata, shared by the two routes */
export async function sseMetadata(slug?: string[]): Promise<Metadata> {
  const page = sseSource.getPage(slug);
  if (!page && sseSource.getPages().length === 0) return { title: 'Nexapp SSE: not built here' };
  if (!page) notFound();
  return { title: `${page.data.title} · Nexapp SSE`, description: page.data.description };
}
