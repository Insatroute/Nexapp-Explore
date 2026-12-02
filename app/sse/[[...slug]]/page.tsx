import { sseSource } from '@/lib/source';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';

export default async function Page(props: PageProps<'/sse/[[...slug]]'>) {
  const params = await props.params;
  const page = sseSource.getPage(params.slug);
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
      breadcrumb={{ enabled: !isHome, includeRoot: { url: '/sse' }, includeSeparator: true, includePage: true }}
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
            a: createRelativeLink(sseSource, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return sseSource.generateParams();
}

export async function generateMetadata(props: PageProps<'/sse/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = sseSource.getPage(params.slug);
  if (!page) notFound();
  return { title: page.data.title, description: page.data.description };
}
