import { sseSource } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';

export default function Layout({ children }: LayoutProps<'/sse'>) {
  return (
    <DocsLayout
      tree={sseSource.getPageTree()}
      // Its own title, so a reader always knows which product's handbook they
      // are in — the two sit at the same origin and look alike otherwise.
      nav={{ title: 'Nexapp SSE' }}
    >
      {children}
    </DocsLayout>
  );
}
