import { sseSource } from '@/lib/sse-source';
import type { Metadata } from 'next';
import { SseArticle, sseMetadata } from '../article';

// Every page of the Nexapp SSE manual except the API reference, which has its own route (app/sse/api) so that its page
// code loads only there, as the TrustIQ manual does it. The article itself is app/sse/article.tsx.
export default async function Page(props: PageProps<'/sse/[[...slug]]'>) {
  return <SseArticle slug={(await props.params).slug} />;
}

export async function generateStaticParams() {
  const params = sseSource.generateParams().filter((p) => p.slug?.[0] !== 'api');
  return params.length ? params : [{ slug: [] }];
}

export async function generateMetadata(props: PageProps<'/sse/[[...slug]]'>): Promise<Metadata> {
  return sseMetadata((await props.params).slug);
}
