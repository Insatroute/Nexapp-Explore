import { sseSource } from '@/lib/sse-source';
import { sseMdxComponents } from '@/components/sse-manual';
import { OpenAPIPage } from '@/components/api-page';
import { FocusStrip, PageTools, TitleLink } from '@/components/sse-page-tools';
import { DocsBody, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { NotBuilt } from '@/components/not-built';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';

/** "2.1 Users" -> ["2.1", "Users"]: the number stays in the breadcrumb and contents. */
function splitNumber(title: string): [string | undefined, string] {
  const m = /^(\d+(?:\.\d+)?)\s+(.+)$/.exec(title);
  return m ? [m[1], m[2]] : [undefined, title];
}

export default async function Page(props: PageProps<'/sse/[[...slug]]'>) {
  const params = await props.params;
  const page = sseSource.getPage(params.slug);
  // This machine could not build this handbook (its source is not here).
  if (!page && sseSource.getPages().length === 0) return <NotBuilt name="Nexapp SSE" />;
  if (!page) notFound();

  const path = page.url.replace(/\/$/, '');
  const crumb = { enabled: true, includeRoot: { url: '/sse' }, includeSeparator: true, includePage: true };

  // The API reference: one OpenAPI document per page (lib/sse-openapi.ts, staticSource).
  if (page.type === 'openapi') {
    return (
      <DocsPage full breadcrumb={crumb}>
        <DocsTitle className="mn-title">
          {page.data.title}
          <TitleLink path={path} />
        </DocsTitle>
        {page.data.description ? <p className="mn-lead">{page.data.description}</p> : null}
        <DocsBody className="mn-doc">
          <OpenAPIPage {...page.data.getOpenAPIPageProps()} />
        </DocsBody>
      </DocsPage>
    );
  }

  const MDX = page.data.body;
  // The front page is the manual's cover: it carries its own heading.
  const isHome = !params.slug || params.slug.length === 0;
  const [, name] = splitNumber(page.data.title);
  // /sse/<edition>/…: the edition (ZTNA or SSE) a page belongs to, for printing it whole.
  const edition = params.slug?.[0] === 'ztna' || params.slug?.[0] === 'sse' ? params.slug[0] : undefined;
  // Each page carries a plain-Markdown twin (nexapp-sse/generate-console.ts), its path without the base path.
  const markdown = page.data.markdown?.replace(/^\/kb(?=\/)/, '');

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      breadcrumb={{ ...crumb, enabled: !isHome }}
      footer={{ enabled: !isHome }}
      // The contents list follows heading depth (Fumadocs' "clerk" style), so a form's steps
      // sit visibly under their section.
      tableOfContent={{ style: 'clerk' }}
    >
      {isHome ? null : (
        <>
          <FocusStrip />
          {/* The title with a link to itself; its number is in the breadcrumb and the contents. */}
          <DocsTitle className="mn-title">
            {name}
            <TitleLink path={path} />
          </DocsTitle>
          <PageTools title={name} path={path} markdown={markdown} edition={edition} updated={page.data.updated} minutes={page.data.minutes} />
          {page.data.description ? (
            <aside className="mn-summary" aria-label="Summary">
              <p className="mn-summary__h">
                <Sparkles aria-hidden="true" />
                Summary
              </p>
              <p>{page.data.description}</p>
            </aside>
          ) : null}
        </>
      )}
      <DocsBody className={['mn-doc', isHome && 'mn-home'].filter(Boolean).join(' ')}>
        <MDX components={getMDXComponents({ ...sseMdxComponents, a: createRelativeLink(sseSource, page) })} />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  const params = sseSource.generateParams();
  return params.length ? params : [{ slug: [] }];
}

export async function generateMetadata(props: PageProps<'/sse/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = sseSource.getPage(params.slug);
  if (!page && sseSource.getPages().length === 0) return { title: 'Nexapp SSE: not built here' };
  if (!page) notFound();
  return { title: `${page.data.title} · Nexapp SSE`, description: page.data.description };
}
