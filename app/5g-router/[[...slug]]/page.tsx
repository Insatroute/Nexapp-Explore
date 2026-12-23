import { routerSource } from '@/lib/router-source';
import type { Metadata } from 'next';
import { RouterArticle, routerMetadata } from '../article';

// Every page of the Nexapp 5G Router manual. The article itself is app/5g-router/article.tsx.
export default async function Page(props: PageProps<'/5g-router/[[...slug]]'>) {
  return <RouterArticle slug={(await props.params).slug} />;
}

export async function generateStaticParams() {
  const params = routerSource.generateParams();
  return params.length ? params : [{ slug: [] }];
}

export async function generateMetadata(props: PageProps<'/5g-router/[[...slug]]'>): Promise<Metadata> {
  return routerMetadata((await props.params).slug);
}
