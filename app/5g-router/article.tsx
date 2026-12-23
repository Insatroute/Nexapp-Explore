import { routerSource } from '@/lib/router-source';
import { routerMdxComponents } from '@/components/router-manual';
import { FocusStrip, PageTools, TitleLink } from '@/components/router-page-tools';
import { RouterBreadcrumb, RouterFeedback, RouterPageFooter, RouterSticky, RouterTextSize, RouterToc } from '@/components/router-kb';
import { DocsBody, DocsPage, DocsTitle, PageLastUpdate } from 'fumadocs-ui/layouts/docs/page';
import { TOCPopover, TOCProvider } from 'fumadocs-ui/layouts/docs/page/slots/toc';
import { notFound } from 'next/navigation';
import { NotBuilt } from '@/components/not-built';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type * as PageTree from 'fumadocs-core/page-tree';

// One article of the Nexapp 5G Router manual: the SSE manual's article (app/sse/article.tsx) with one edition and no API
// reference. Home-first breadcrumb, the sticky bar, the tools row with text size, "Article summary", "In this article",
// then "How is this page?" and the last update.

/** "4.1 LAN" -> ["4.1", "LAN"]: the number stays in the breadcrumb and contents. */
function splitNumber(title: string): [string | undefined, string] {
  const m = /^(\d+[A-Z]?(?:\.\d+)?)\s+(.+)$/.exec(title);
  return m ? [m[1], m[2]] : [undefined, title];
}

function textOf(v: unknown): string {
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map(textOf).filter(Boolean).join(' ');
  if (v && typeof v === 'object' && 'props' in v) return textOf((v as { props: { children?: unknown } }).props.children);
  return '';
}
const nameOf = (n: { name?: unknown }) => textOf(n.name).replace(/\s+/g, ' ').trim();

/** The chapter a page sits in (a folder at the top of the tree) and that chapter's address, for the sticky bar. */
function chapterOf(url: string): { name: string | null; url: string | null } {
  const has = (n: PageTree.Node): boolean => (n.type === 'page' ? n.url === url : n.type === 'folder' ? n.index?.url === url || n.children.some(has) : false);
  const chapter = routerSource.getPageTree().children.find((n) => n.type === 'folder' && has(n)) as PageTree.Folder | undefined;
  if (!chapter) return { name: null, url: null };
  const first = chapter.children.find((n) => n.type === 'page') as PageTree.Item | undefined;
  return { name: nameOf(chapter) || null, url: chapter.index?.url ?? first?.url ?? null };
}

export async function RouterArticle({ slug }: { slug?: string[] }) {
  const page = routerSource.getPage(slug);
  // This machine could not build this handbook.
  if (!page && routerSource.getPages().length === 0) return <NotBuilt name="Nexapp 5G Router" />;
  if (!page) notFound();

  const path = page.url.replace(/\/$/, '');
  const slots = { breadcrumb: RouterBreadcrumb, footer: RouterPageFooter, toc: { provider: TOCProvider, main: RouterToc, popover: TOCPopover } };
  const MDX = page.data.body;
  const isHome = !slug || slug.length === 0;
  const [, name] = splitNumber(page.data.title);
  const markdown = page.data.markdown?.replace(/^\/kb(?=\/)/, '');
  const chapter = isHome ? { name: null, url: null } : chapterOf(page.url);
  // One edition: every page can print the whole manual.
  const edition = 'router';

  return (
    <DocsPage toc={page.data.toc} full={isHome || page.data.full} breadcrumb={{}} tableOfContent={{ style: 'clerk' }} slots={slots}>
      {isHome ? null : (
        <>
          <FocusStrip />
          <RouterSticky title={name} chapter={chapter.name} chapterUrl={chapter.url} path={path} markdown={markdown} edition={edition} updated={page.data.updated} />
          <DocsTitle className="mn-title">
            {name}
            <TitleLink path={path} />
          </DocsTitle>
          <PageTools title={name} path={path} markdown={markdown} edition={edition} updated={page.data.updated} minutes={page.data.minutes}>
            <RouterTextSize />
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
        <MDX components={getMDXComponents({ ...routerMdxComponents, a: createRelativeLink(routerSource, page) })} />
      </DocsBody>
      {isHome ? null : (
        <div className="mn-noprint">
          <RouterFeedback page={name} />
          {page.data.updated ? <PageLastUpdate date={new Date(page.data.updated)} /> : null}
        </div>
      )}
    </DocsPage>
  );
}

export async function routerMetadata(slug?: string[]): Promise<Metadata> {
  const page = routerSource.getPage(slug);
  if (!page && routerSource.getPages().length === 0) return { title: 'Nexapp 5G Router: not built here' };
  if (!page) notFound();
  return { title: `${page.data.title} · Nexapp 5G Router`, description: page.data.description };
}
