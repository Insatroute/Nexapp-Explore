import { sseSource } from '@/lib/sse-source';
import { sseMdxComponents } from '@/components/sse-manual';
import { OpenAPIPage } from '@/components/api-page';
import { openapiSse } from '@/lib/sse-openapi';
import type { OpenAPIPageProps_Preloaded } from 'fumadocs-openapi/server';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  PageLastUpdate,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { Printer } from 'lucide-react';
import { NotBuilt } from '@/components/not-built';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';

/** "2.1 Users" -> ["2.1", "Users"]: the number is drawn as a badge beside the name. */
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

  const MDX = page.data.body;

  // The front page is the manual's cover: it carries its own heading.
  const isHome = !params.slug || params.slug.length === 0;
  const [num, name] = splitNumber(page.data.title);
  // /sse/<edition>/…: the edition (ZTNA or SSE) a page belongs to, for its Print / PDF.
  const edition = params.slug?.[0] === 'ztna' || params.slug?.[0] === 'sse' ? params.slug[0] : undefined;
  const updated = page.data.updated ? new Date(page.data.updated) : undefined;

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      breadcrumb={{ enabled: !isHome, includeRoot: { url: '/sse' }, includeSeparator: true, includePage: true }}
      footer={{ enabled: !isHome }}
      // The contents list follows heading depth (Fumadocs' "clerk" style), so a form's steps
      // sit visibly under their section.
      tableOfContent={{ style: 'clerk' }}
    >
      {isHome ? null : (
        <>
          {/* The title as the Nexapp manuals set it: the name alone; its number is in the
              breadcrumb above and the contents beside it. */}
          <DocsTitle className="mn-title" data-number={num}>
            {name}
          </DocsTitle>
          {page.data.description ? <DocsDescription className="mn-lead">{page.data.description}</DocsDescription> : null}
          {/* Fumadocs' page actions (copy the page as Markdown, view it, hand it to an
              assistant; the Markdown is the generator's plain twin under /kb/md/), and the
              edition this page belongs to, whole, for the print dialog. */}
          {page.data.markdown ? (
            <div className="mn-actions">
              <MarkdownCopyButton markdownUrl={page.data.markdown} />
              <ViewOptionsPopover markdownUrl={page.data.markdown} />
              {edition ? (
                <a className="mn-printbtn" href={`/kb/sse/print/${edition}/?print=1`}>
                  <Printer aria-hidden="true" />
                  Print / PDF
                </a>
              ) : null}
            </div>
          ) : null}
        </>
      )}
      <DocsBody className={['mn-doc', isHome && 'mn-home'].filter(Boolean).join(' ')}>
        <MDX
          components={getMDXComponents({
            ...sseMdxComponents,
            a: createRelativeLink(sseSource, page),
            // The API reference (nexapp-sse/generate-api.ts): each page preloads only its own area's spec.
            OpenAPIPage: async (props: Omit<OpenAPIPageProps_Preloaded, 'preloaded'>) => (
              <OpenAPIPage {...props} {...await openapiSse.preloadOpenAPIPage(page)} />
            ),
          })}
        />
      </DocsBody>
      {!isHome && updated && !Number.isNaN(updated.getTime()) ? <PageLastUpdate className="mn-date" date={updated} /> : null}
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
