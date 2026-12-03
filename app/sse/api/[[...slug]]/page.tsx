import { sseSource } from '@/lib/sse-source';
import type { Metadata } from 'next';
import { SseOpenAPIPage } from '@/components/sse-api-page';
import { SseArticle, sseMetadata } from '../../article';

// The API reference (nexapp-sse/generate-api.ts, lib/sse-openapi.ts): the same article as every other page, plus the component
// that renders an OpenAPI document. Its own route keeps that code (fumadocs-openapi's UI) off the rest of the manual.
export default async function Page(props: PageProps<'/sse/api/[[...slug]]'>) {
  const slug = ['api', ...((await props.params).slug ?? [])];
  return <SseArticle slug={slug} openapi={(page) => (page.type === 'openapi' ? <SseOpenAPIPage {...page.data.getOpenAPIPageProps()} /> : null)} />;
}

export async function generateStaticParams() {
  const params = sseSource
    .generateParams()
    .filter((p) => p.slug?.[0] === 'api')
    .map((p) => ({ slug: p.slug.slice(1) }));
  return params.length ? params : [{ slug: [] }];
}

export async function generateMetadata(props: PageProps<'/sse/api/[[...slug]]'>): Promise<Metadata> {
  return sseMetadata(['api', ...((await props.params).slug ?? [])]);
}
