import { routerSource } from '@/lib/router-source';
import { routerMdxComponents } from '@/components/router-manual';
import { getMDXComponents } from '@/components/mdx';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { AutoPrint } from '@/components/router-auto-print';
import type { Node } from 'fumadocs-core/page-tree';
import type { Metadata } from 'next';

/**
 * The whole Nexapp 5G Router manual on one page, in the sidebar's order, for the browser's print dialog:
 * "Save as PDF" there is the manual's PDF. Built from the same pages, so it can never say something they do not.
 */
export const metadata: Metadata = { title: 'Nexapp 5G Router User Manual · Print' };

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

export default function PrintManual() {
  const byUrl = new Map(routerSource.getPages().map((p) => [p.url, p]));
  const pages = [...new Set(urlsInOrder(routerSource.getPageTree().children))]
    .map((u) => byUrl.get(u))
    .filter((p): p is NonNullable<typeof p> => !!p && p.url !== '/5g-router');
  return (
    <article className="mn-print mn-doc">
      <header className="mn-print__head">
        <h1>Nexapp 5G Router User Manual</h1>
        <p>Every chapter on one page. Use your browser&apos;s print dialog and choose &quot;Save as PDF&quot; for a PDF.</p>
        <AutoPrint />
      </header>
      {pages.map((p) => {
        const MDX = p.data.body;
        return (
          <section key={p.url} className="mn-print__page">
            <h1>{p.data.title}</h1>
            {p.data.description ? <p className="mn-print__desc">{p.data.description}</p> : null}
            <MDX components={getMDXComponents({ ...routerMdxComponents, a: createRelativeLink(routerSource, p) })} />
          </section>
        );
      })}
    </article>
  );
}
