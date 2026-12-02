import { sseSource } from '@/lib/sse-source';
import { sseMdxComponents } from '@/components/sse-manual';
import { getMDXComponents } from '@/components/mdx';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { AutoPrint } from '@/components/sse-auto-print';
import type { Node } from 'fumadocs-core/page-tree';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

/**
 * One edition of the Nexapp SSE manual (ZTNA or SSE) on one page, in the sidebar's order,
 * for the browser's print dialog: "Save as PDF" there is that edition's PDF. Built from the
 * same pages, so it can never say something the pages do not.
 */
const EDITIONS: Record<string, string> = { ztna: 'ZTNA', sse: 'SSE' };

export function generateStaticParams() {
  return Object.keys(EDITIONS).map((edition) => ({ edition }));
}

export async function generateMetadata(props: { params: Promise<{ edition: string }> }): Promise<Metadata> {
  const { edition } = await props.params;
  return { title: `Nexapp SSE User Manual: ${EDITIONS[edition] ?? ''} edition · Print` };
}

function urlsInOrder(nodes: Node[]): string[] {
  const out: string[] = [];
  for (const n of nodes) {
    if (n.type === 'page') out.push(n.url);
    else if (n.type === 'folder') {
      if (n.index) out.push(n.index.url);
      out.push(...urlsInOrder(n.children));
    }
  }
  return out;
}

export default async function PrintEdition(props: { params: Promise<{ edition: string }> }) {
  const { edition } = await props.params;
  const name = EDITIONS[edition];
  if (!name) notFound();
  // The edition is a root folder of the tree (its tab). It is found by its pages' addresses,
  // not by an index link: its front page is one of its children, not the folder's index.
  const prefix = `/sse/${edition}`;
  const root = sseSource
    .getPageTree()
    .children.find((n) => n.type === 'folder' && urlsInOrder(n.children).some((u) => u === prefix || u.startsWith(prefix + '/')));
  const byUrl = new Map(sseSource.getPages().map((p) => [p.url, p]));
  const pages =
    root && root.type === 'folder'
      ? [...new Set(urlsInOrder(root.children))]
          .map((u) => byUrl.get(u))
          .filter((p): p is Exclude<NonNullable<typeof p>, { type: 'openapi' }> => !!p && p.type !== 'openapi' && p.url !== prefix)
      : [];
  return (
    <article className="mn-print mn-doc">
      <header className="mn-print__head">
        <h1>Nexapp SSE User Manual: {name} edition</h1>
        <p>Every chapter on one page. Use your browser&apos;s print dialog and choose &quot;Save as PDF&quot; for a PDF.</p>
        <AutoPrint />
      </header>
      {pages.map((p) => {
        const MDX = p.data.body;
        return (
          <section key={p.url} className="mn-print__page">
            <h1>{p.data.title}</h1>
            {p.data.description ? <p className="mn-print__desc">{p.data.description}</p> : null}
            <MDX components={getMDXComponents({ ...sseMdxComponents, a: createRelativeLink(sseSource, p) })} />
          </section>
        );
      })}
    </article>
  );
}
