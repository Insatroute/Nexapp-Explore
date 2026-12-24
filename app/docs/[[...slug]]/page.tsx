import { source } from '@/lib/source';
import { openapi } from '@/lib/openapi';
import { OpenAPIPage } from '@/components/api-page';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { NotBuilt } from '@/components/not-built';
import { DocsTopbar } from '@/components/docs-topbar';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { OpenAPIPageProps_Preloaded } from 'fumadocs-openapi/server';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  // This machine could not build this handbook (its source is not here).
  if (!page && source.getPages().length === 0) return <NotBuilt name="SDWAN Lite" />;
  if (!page) notFound();

  const MDX = page.data.body;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full} breadcrumb={{ enabled: true }} slots={{ breadcrumb: DocsTopbar }}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page),
            // Supplied to every page, but only the generated API pages under
            // content/docs/api actually use it.
            OpenAPIPage: async (props: Omit<OpenAPIPageProps_Preloaded, 'preloaded'>) => (
              <OpenAPIPage {...props} {...await openapi.preloadOpenAPIPage(page)} />
            ),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  const params = source.generateParams();
  return params.length ? params : [{ slug: [] }];
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page && source.getPages().length === 0) return { title: 'SDWAN Lite: not built here' };
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
