import { routerSource } from '@/lib/router-source';
import './manual.css';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { ThemeRow } from '@/components/router-theme-row';
import { readFileSync } from 'node:fs';
import { RouterFilter, RouterQuickHelp, type FilterPage, type QuickLink } from '@/components/router-kb';
import { Inter } from 'next/font/google';
import type * as PageTree from 'fumadocs-core/page-tree';

// The face every Nexapp manual uses: Inter, as --font-mn (app/5g-router/manual.css .mn-layout).
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-mn' });

/* For customers signed in to Nexapp's platform, as the other manuals are: never indexed or followed by search engines. */
export const metadata = { robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } } };

/** The firmware this manual documents, written by nexapp-5g/generate.ts. */
function version(): string | null {
  try {
    return (JSON.parse(readFileSync('public/md/5g-router/version.json', 'utf8')) as { version?: string }).version ?? null;
  } catch {
    return null;
  }
}

/** A contents name as text: the numbered names (lib/router-source.ts) are elements: a number span, then the name. */
function textOf(v: unknown): string {
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map(textOf).filter(Boolean).join(' ');
  if (v && typeof v === 'object' && 'props' in v) return textOf((v as { props: { children?: unknown } }).props.children);
  return '';
}
const nameOf = (n: { name?: unknown }) => textOf(n.name).replace(/\s+/g, ' ').trim();
/** "4.1 LAN" -> "LAN" */
const plain = (s: string) => s.replace(/^\d+(?:\.\d+)*\s+/, '');

/* Filter by name: every page with the chapter it sits in. */
function filterPages(): FilterPage[] {
  const out: FilterPage[] = [];
  const walk = (nodes: PageTree.Node[], chapter: string) => {
    for (const n of nodes) {
      if (n.type === 'page') out.push({ title: plain(nameOf(n)) || n.url, url: n.url, chapter, edition: 'router' });
      else if (n.type === 'folder') {
        const c = chapter || plain(nameOf(n));
        if (n.index) out.push({ title: plain(nameOf(n)) || n.index.url, url: n.index.url, chapter: c, edition: 'router' });
        walk(n.children, c);
      }
    }
  };
  walk(routerSource.getPageTree().children, '');
  return out;
}

/* Quick help: the pages most readers need first. A page that does not exist is left out, so it never links nowhere. */
const QUICK: [string, string][] = [
  ['getting-started/signing-in', 'Signing in'],
  ['getting-started/quick-start', 'Quick start'],
  ['network/modem', 'Connect with a SIM'],
  ['troubleshooting/no-internet', 'No internet'],
];
function quickLinks(): QuickLink[] {
  const out: QuickLink[] = [];
  for (const [slug, label] of QUICK) {
    const page = routerSource.getPage(slug.split('/'));
    if (page) out.push({ label, url: page.url, edition: 'router' });
  }
  return out;
}

export default function Layout({ children }: LayoutProps<'/5g-router'>) {
  const v = version();
  return (
    <DocsLayout
      tree={routerSource.getPageTree()}
      nav={{
        title: (
          <span className="mn-brand">
            {/* The Nexapp logo drawn for each theme, as every Nexapp manual shows it. */}
            <img key="light" className="mn-brand__light" src="/kb/img/sse-brand/nexapp-logo.webp" alt="Nexapp" height={28} />
            <img key="dark" className="mn-brand__dark" src="/kb/img/sse-brand/nexapp-logo-white.webp" alt="Nexapp" height={28} />
          </span>
        ),
        url: '/5g-router',
      }}
      tabs={false}
      sidebar={{
        className: 'mn-sidebar',
        prefetch: false,
        banner: (
          <>
            <RouterFilter key="filter" pages={filterPages()} />
            <RouterQuickHelp key="quick" links={quickLinks()} />
          </>
        ),
        footer: (
          <div key="brand" className="mn-brandfoot">
            <b>
              Nexapp <span>5G Router</span>
            </b>
            <small>User Manual{v ? ` · firmware ${v}` : ''}</small>
            <a className="mn-powered" href="/kb/" title="Nexapp Explore, an integrated AI knowledge-base platform">
              <span>Powered by</span>
              <img className="mn-brand__light" src="/kb/img/sse-brand/nexapp-logo.webp" alt="Nexapp" height={14} />
              <img className="mn-brand__dark" src="/kb/img/sse-brand/nexapp-logo-white.webp" alt="Nexapp" height={14} />
              <b>Explore</b>
            </a>
          </div>
        ),
      }}
      containerProps={{ className: `mn-layout ${inter.variable}` }}
      slots={{ themeSwitch: ThemeRow }}
    >
      {children}
    </DocsLayout>
  );
}
