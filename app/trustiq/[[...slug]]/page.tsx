import { trustiqSource } from '@/lib/trustiq-source';
import type { Metadata } from 'next';
import { TqArticle, tqMetadata } from '../article';

// Every page of the Nexapp TrustIQ manual except the API reference, which has its own route (app/trustiq/api) so that its
// page code loads only there. The article itself is app/trustiq/article.tsx.
export default async function Page(props: PageProps<'/trustiq/[[...slug]]'>) {
  const params = await props.params;
  return <TqArticle slugParts={params.slug} />;
}

export async function generateStaticParams() {
  return trustiqSource.generateParams().filter((p) => p.slug?.[0] !== 'api');
}

export async function generateMetadata(props: PageProps<'/trustiq/[[...slug]]'>): Promise<Metadata> {
  return tqMetadata((await props.params).slug);
}
