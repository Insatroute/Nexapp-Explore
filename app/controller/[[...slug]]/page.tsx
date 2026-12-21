import { controllerSource } from '@/lib/source';
import { OpenAPIPage } from '@/components/api-page';
import { openapiController } from '@/lib/openapi.controller';
import { DocsBody, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { TOCPopover, TOCProvider } from 'fumadocs-ui/layouts/docs/page/slots/toc';
import { notFound } from 'next/navigation';
import { NotBuilt } from '@/components/not-built';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { OpenAPIPageProps_Preloaded } from 'fumadocs-openapi/server';
import { FocusStrip, PageTools, TitleLink } from '@/components/controller-page-tools';
import { NcBreadcrumb, NcFeedback, NcPageFooter, NcSticky, NcTextSize, NcToc } from '@/components/controller-kb';
import { ControllerChapters, ControllerCover } from '@/components/controller-manual';
import { chapterOf, chapterTiles, coverFacts, sectionCount } from '@/lib/controller-tree';

// One article of the Nexapp Controller handbook, laid out as the TrustIQ and SSE manuals lay theirs out (app/sse/article.tsx):
// home-first breadcrumb, the sticky bar, the title with a link to itself, the tools row with text size, "Article summary",
// the article, "In this article" beside it, then "How is this page?". The front page is the manual's cover instead.

const slots = { breadcrumb: NcBreadcrumb, footer: NcPageFooter, toc: { provider: TOCProvider, main: NcToc, popover: TOCPopover } };

/** The day this copy was built, as the cover's "Issued". */
const issued = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function Cover() {
  const f = coverFacts();
  const tiles = chapterTiles();
  const facts: [string, string][] = [
    ...(f.version ? [['Version', f.version] as [string, string]] : []),
    ['Issued', issued],
    ['Chapters', String(tiles.length)],
    ['Sections', String(sectionCount())],
    ...(f.screens ? [['Console screens', f.screens] as [string, string]] : []),
  ];
  return (
    <>
      <ControllerCover
        lede="How to run your network with the Nexapp Controller: every screen in the console, what it is for, who can open it, and the everyday jobs done on it."
        start={tiles[0]?.href ?? '/controller'}
        pdf={f.pdf ? { href: `/kb${f.pdf.href}`, label: `Download the manual (PDF, ${f.pdf.size})` } : undefined}
        facts={facts}
      />
      <h2 className="nc-chapters__h">Chapters</h2>
      <ControllerChapters items={tiles} />
    </>
  );
}

export default async function Page(props: PageProps<'/controller/[[...slug]]'>) {
  const params = await props.params;
  const page = controllerSource.getPage(params.slug);
  // This machine could not build this handbook (its source is not here).
  if (!page && controllerSource.getPages().length === 0) return <NotBuilt name="Nexapp Controller" />;
  if (!page) notFound();

  const isHome = !params.slug || params.slug.length === 0;
  const path = page.url.replace(/\/$/, '');

  if (isHome)
    return (
      <DocsPage full breadcrumb={{}} slots={slots}>
        <DocsBody className="nc-doc nc-home">
          <Cover />
        </DocsBody>
      </DocsPage>
    );

  const MDX = page.data.body;
  const title = page.data.title;
  const chapter = chapterOf(page.url);

  return (
    <DocsPage toc={page.data.toc} full={page.data.full} breadcrumb={{}} tableOfContent={{ style: 'clerk' }} slots={slots}>
      <FocusStrip />
      <NcSticky title={title} chapter={chapter.name} chapterUrl={chapter.url} path={path} />
      <DocsTitle className="nc-title">
        {title}
        <TitleLink path={path} />
      </DocsTitle>
      <PageTools title={title} path={path}>
        <NcTextSize />
      </PageTools>
      {page.data.description ? (
        <aside className="nc-summary" aria-label="Article summary">
          <p className="nc-summary__h">Article summary</p>
          <p>{page.data.description}</p>
        </aside>
      ) : null}
      <DocsBody className="nc-doc">
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(controllerSource, page),
            OpenAPIPage: async (props: Omit<OpenAPIPageProps_Preloaded, 'preloaded'>) => (
              <OpenAPIPage {...props} {...await openapiController.preloadOpenAPIPage(page)} />
            ),
          })}
        />
      </DocsBody>
      <div className="nc-noprint">
        <NcFeedback page={title} />
      </div>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  const params = controllerSource.generateParams();
  return params.length ? params : [{ slug: [] }];
}

export async function generateMetadata(props: PageProps<'/controller/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = controllerSource.getPage(params.slug);
  if (!page && controllerSource.getPages().length === 0) return { title: 'Nexapp Controller: not built here' };
  if (!page) notFound();
  return { title: `${page.data.title} · Nexapp Controller`, description: page.data.description };
}
