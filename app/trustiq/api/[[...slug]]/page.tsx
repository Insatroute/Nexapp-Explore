import { trustiqSource } from '@/lib/trustiq-source';
import type { Metadata } from 'next';
import { TqOpenAPIPage } from '@/components/trustiq-api-page';
import { openapiTrustiq } from '@/lib/openapi.trustiq';
import type { OpenAPIPageProps_Preloaded } from 'fumadocs-openapi/server';
import { notFound } from 'next/navigation';
import { TqArticle, tqMetadata } from '../../article';

// The API reference chapter (trustiq/generate-api.ts): the same article as every other page, plus the component that renders
// operations, each page preloading only its own group's spec. Its own route keeps that code off the rest of the manual.
export default async function Page(props: PageProps<'/trustiq/api/[[...slug]]'>) {
  const slugParts = ['api', ...((await props.params).slug ?? [])];
  const page = trustiqSource.getPage(slugParts);
  if (!page) notFound();
  return (
    <TqArticle
      slugParts={slugParts}
      components={{
        OpenAPIPage: async (p: Omit<OpenAPIPageProps_Preloaded, 'preloaded'>) => <TqOpenAPIPage {...p} {...await openapiTrustiq.preloadOpenAPIPage(page)} />,
      }}
    />
  );
}

export async function generateStaticParams() {
  const params = trustiqSource.generateParams().filter((p) => p.slug?.[0] === 'api').map((p) => ({ slug: p.slug.slice(1) }));
  // Built without the TrustIQ source (TRUSTIQ_SKIP=1) there are none; as app/sse/api/[[...slug]]/page.tsx does.
  return params.length ? params : [{ slug: [] }];
}

export async function generateMetadata(props: PageProps<'/trustiq/api/[[...slug]]'>): Promise<Metadata> {
  return tqMetadata(['api', ...((await props.params).slug ?? [])]);
}
