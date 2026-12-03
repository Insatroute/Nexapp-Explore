import { sseSource } from '@/lib/sse-source';
import './manual.css';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { ThemeRow } from '@/components/sse-theme-row';
import { readFileSync } from 'node:fs';
import { EditionTabs } from '@/components/sse-edition-tabs';
import { SseFilter, SseQuickHelp, type FilterPage, type QuickLink } from '@/components/sse-kb';
import { Inter } from 'next/font/google';
import type * as PageTree from 'fumadocs-core/page-tree';

// The face every Nexapp manual uses: Inter, as --font-mn (app/sse/manual.css .mn-layout).
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-mn' });

/* For signed-in users of the platform only, as the TrustIQ manual is (owner, 3 Dec): never indexed or followed by search engines. */
export const metadata = { robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } } };

type Edition = 'ztna' | 'sse' | 'api';
const EDITIONS: Edition[] = ['ztna', 'sse', 'api'];

/** Every page of each edition, so the tabs can keep a reader on the same page. */
function editionPages(): Record<'ztna' | 'sse' | 'api', string[]> {
  const urls = sseSource.getPages().map((p) => p.url.replace(/\/$/, ''));
  return { ztna: urls.filter((u) => u.startsWith('/sse/ztna')), sse: urls.filter((u) => u.startsWith('/sse/sse')), api: [] };
}

/** The console version this manual documents, written by nexapp-sse/generate-console.ts. */
function version(): string | null {
  try {
    return (JSON.parse(readFileSync('public/md/sse/version.json', 'utf8')) as { version?: string }).version ?? null;
  } catch {
    return null;
  }
}

/** A contents name as text: the numbered names (lib/sse-source.ts) are elements: a number span, then the name. */
function textOf(v: unknown): string {
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map(textOf).filter(Boolean).join(' ');
  if (v && typeof v === 'object' && 'props' in v) return textOf((v as { props: { children?: unknown } }).props.children);
  return '';
}
const nameOf = (n: { name?: unknown }) => textOf(n.name).replace(/\s+/g, ' ').trim();
/** "3.4 Client settings" -> "Client settings" */
const plain = (s: string) => s.replace(/^\d+(?:\.\d+)*\s+/, '');

/* Filter by name: every page with the chapter it sits in and its edition (the filter shows the edition being read) */
function filterPages(): FilterPage[] {
  const out: FilterPage[] = [];
  const walk = (nodes: PageTree.Node[], chapter: string, edition: Edition) => {
    for (const n of nodes) {
      if (n.type === 'page') out.push({ title: plain(nameOf(n)) || n.url, url: n.url, chapter, edition });
      else if (n.type === 'folder') {
        const c = chapter || plain(nameOf(n));
        if (n.index) out.push({ title: plain(nameOf(n)) || n.index.url, url: n.index.url, chapter: c, edition });
        walk(n.children, c, edition);
      }
    }
  };
  const tree = sseSource.getPageTree();
  for (const n of tree.children) {
    // each edition is a top-level root folder (/sse/ztna, /sse/sse, /sse/api); its front page is its first child, not its index
    if (n.type !== 'folder') continue;
    const first = (nodes: PageTree.Node[]): string => {
      for (const c of nodes) {
        if (c.type === 'page') return c.url;
        if (c.type === 'folder') {
          const u = c.index?.url ?? first(c.children);
          if (u) return u;
        }
      }
      return '';
    };
    const url = n.index?.url ?? first(n.children);
    const ed = EDITIONS.find((e) => url === `/sse/${e}` || url.startsWith(`/sse/${e}/`));
    if (ed) walk(n.children, '', ed);
  }
  return out;
}

/* Quick help: the pages most readers need first, in each edition. A page that does not exist is left out, so it never links nowhere. */
const QUICK: [string, string][] = [
  ['getting-started/signing-in', 'Signing in'],
  ['getting-started/the-console-at-a-glance', 'The console at a glance'],
  ['the-instaaccess-client/getting-the-client', 'Get the client'],
  ['troubleshooting/messages-and-error-codes', 'Messages and error codes'],
];
function quickLinks(): QuickLink[] {
  const out: QuickLink[] = [];
  for (const ed of ['ztna', 'sse'] as const)
    for (const [slug, label] of QUICK) {
      const page = sseSource.getPage([ed, ...slug.split('/')]);
      if (page) out.push({ label, url: page.url, edition: ed });
    }
  return out;
}

export default function Layout({ children }: LayoutProps<'/sse'>) {
  const v = version();
  return (
    <DocsLayout
      tree={sseSource.getPageTree()}
      // Its own title, so a reader always knows which product's handbook they
      // are in — the two sit at the same origin and look alike otherwise.
      nav={{
        title: (
          <span className="mn-brand">
            {/* The Nexapp logo drawn for each theme, as every Nexapp manual shows it. */}
            <img key="light" className="mn-brand__light" src="/kb/img/sse-brand/nexapp-logo.webp" alt="Nexapp" height={28} />
            <img key="dark" className="mn-brand__dark" src="/kb/img/sse-brand/nexapp-logo-white.webp" alt="Nexapp" height={28} />
          </span>
        ),
        url: '/sse',
      }}
      // The two editions as tabs at the top of the contents (components/edition-tabs.tsx),
      // not Fumadocs' dropdown.
      tabs={false}
      sidebar={{
        className: 'mn-sidebar',
        /* no prefetching of every link in the contents: each visible link cost a request on every page (TrustIQ, 3 Dec: "high performance") */
        prefetch: false,
        banner: (
          <>
            <EditionTabs key="editions" pages={editionPages()} />
            <SseFilter key="filter" pages={filterPages()} />
            <SseQuickHelp key="quick" links={quickLinks()} />
          </>
        ),
        footer: (
          <div key="brand" className="mn-brandfoot">
            <b>
              Nexapp <span>SSE</span>
            </b>
            <small>User Manual{v ? ` v${v}` : ''}</small>
            {/* the platform this manual is served from, as the TrustIQ manual says it */}
            <a className="mn-powered" href="/kb/" title="Nexapp Explore, an integrated AI knowledge-base platform">
              <span>Powered by</span>
              <img className="mn-brand__light" src="/kb/img/sse-brand/nexapp-logo.webp" alt="Nexapp" height={14} />
              <img className="mn-brand__dark" src="/kb/img/sse-brand/nexapp-logo-white.webp" alt="Nexapp" height={14} />
              <b>Explore</b>
            </a>
          </div>
        ),
      }}
      // Full width at any size (Fumadocs caps it at 97rem otherwise); app/global.css .mn-layout.
      containerProps={{ className: `mn-layout ${inter.variable}` }}
      // System, light or dark, each as its icon, in a labelled row.
      slots={{ themeSwitch: ThemeRow }}
    >
      {children}
    </DocsLayout>
  );
}
