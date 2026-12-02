import { controllerSource } from '@/lib/source';
import { OpenAPIPage } from '@/components/api-page';
import { openapiController } from '@/lib/openapi.controller';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { NotBuilt } from '@/components/not-built';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { OpenAPIPageProps_Preloaded } from 'fumadocs-openapi/server';

export default async function Page(props: PageProps<'/controller/[[...slug]]'>) {
  const params = await props.params;
  const page = controllerSource.getPage(params.slug);
  // This machine could not build this handbook (its source is not here).
  if (!page && controllerSource.getPages().length === 0) return <NotBuilt name="Nexapp Controller" />;
  if (!page) notFound();

  const MDX = page.data.body;

  // The document-library treatment, now on every page: a breadcrumb above the
  // title, and tables with a solid header bar. The front page is the exception
  // — its hero carries its own heading, and it has no parent to lead back to.
  const docStyle = true;

  // The handbook's own front page: a full-width library, with no sidebar
  // beside it. The sidebar lists the same sections the page already lays out
  // in cards, so on this page alone it is the index repeated in a column.
  const isHome = !params.slug || params.slug.length === 0;

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      breadcrumb={{ enabled: !isHome, includeRoot: { url: '/controller' }, includeSeparator: true, includePage: true }}
    >
      {isHome ? null : (
        <>
          <DocsTitle>{page.data.title}</DocsTitle>
          {page.data.description ? <DocsDescription>{page.data.description}</DocsDescription> : null}
        </>
      )}
      <DocsBody className={[docStyle && 'dl-doc', isHome && 'dl-home'].filter(Boolean).join(' ') || undefined}>
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(controllerSource, page),
            OpenAPIPage: async (props: Omit<OpenAPIPageProps_Preloaded, 'preloaded'>) => (
              <OpenAPIPage {...props} {...await openapiController.preloadOpenAPIPage(page)} />
            ),
          })}
        />
      </DocsBody>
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
  return { title: page.data.title, description: page.data.description };
}
