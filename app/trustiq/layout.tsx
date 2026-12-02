import './trustiq.css';
import { trustiqSource } from '@/lib/trustiq-source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { trustiqOptions } from '@/lib/trustiq-layout';
import { TqThemeSwitch } from '@/components/trustiq-theme';
import { Inter } from 'next/font/google';
import { readFileSync } from 'node:fs';
import Link from 'next/link';
import { TqFilter, type FilterPage } from '@/components/trustiq-filter';
import type * as PageTree from 'fumadocs-core/page-tree';

// The Nexapp TrustIQ user manual, themed as the SDWAN Lite user manual is (owner, 2 Dec: "match the theme"):
// Inter, Nexapp blue, the Nexapp logo at the top of the contents, Print / PDF in the top bar, the manual's
// version at the foot of the contents. `.tq-theme` scopes every colour to this handbook (app/global.css).
/* for signed-in users of the platform only (owner, 3 Dec): never indexed or followed by search engines */
export const metadata = { robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } } };

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-tq' });

/** The console version this manual documents, from the export the pages are generated from. */
function version(): string | null {
  try { return (JSON.parse(readFileSync('trustiq-manifest.json', 'utf8')) as { version?: string }).version ?? null; } catch { return null; }
}

/* Quick help at the top of the contents (owner, 2 Dec: "side bar should have quick help guide"): the pages most readers need
   first. A page that does not exist (renamed guide) is simply left out, so the box never links nowhere */
const QUICK: [string[], string][] = [[['guides', 'first-time-setup'], 'First-time setup'], [['guides', 'troubleshoot-a-device'], 'Troubleshoot a device'], [['guides', 'glossary'], 'Glossary'], [['guides', 'getting-help'], 'Getting help']];

export default function Layout({ children }: LayoutProps<'/trustiq'>) {
  const base = trustiqOptions();
  const v = version();
  const quick = QUICK.map(([slug, label]) => ({ page: trustiqSource.getPage(slug), label })).filter((q) => q.page);
  /* every page with the chapter it sits in, for Filter by name */
  const filterPages: FilterPage[] = [];
  const walk = (nodes: PageTree.Node[], chapter: string) => { for (const n of nodes) {
    if (n.type === 'page') filterPages.push({ title: typeof n.name === 'string' ? n.name : n.url, url: n.url, chapter });
    else if (n.type === 'folder') { const c = chapter || (typeof n.name === 'string' ? n.name.replace(/^\d+\s+/, '') : ''); if (n.index) filterPages.push({ title: typeof n.name === 'string' ? n.name.replace(/^\d+\s+/, '') : n.index.url, url: n.index.url, chapter: c }); walk(n.children, c); } } };
  walk(trustiqSource.getPageTree().children, '');
  return (
    <div className={`tq-theme ${inter.variable}`}>
      <DocsLayout
        tree={trustiqSource.getPageTree()}
        {...base}
        nav={{
          ...base.nav,
          title: (
            <span className="tq-brand">
              <img className="tq-brand__light" src="/kb/img/trustiq-brand/nexapp-logo.webp" alt="Nexapp" height={28} />
              <img className="tq-brand__dark" src="/kb/img/trustiq-brand/nexapp-logo-white.webp" alt="Nexapp" height={28} />
            </span>
          ),
          url: '/trustiq',
        }}
        themeSwitch={{ mode: 'light-dark-system' }}
        slots={{ themeSwitch: TqThemeSwitch }}
        sidebar={{
          className: 'tq-sidebar',
          /* no prefetching of every link in the contents: each visible link cost a request on every page (owner, 3 Dec: "high performance") */
          prefetch: false,
          banner: (
            <>
              <TqFilter pages={filterPages} />
              {quick.length ? (
                <nav className="tq-quick" aria-label="Quick help">
                  <p className="tq-quick__h">Quick help</p>
                  <ul>{quick.map((q) => <li key={q.page!.url}><Link href={q.page!.url} prefetch={false}>{q.label}</Link></li>)}</ul>
                </nav>
              ) : null}
            </>
          ),
          footer: (
            <div className="tq-sidefoot">
              <b>
                Nexapp <span>TrustIQ</span>
              </b>
              <small>User Manual{v ? ` v${v}` : ''}</small>
              {/* the platform this manual is served from (owner, 3 Dec: "powered by Nexapp Explore, an integrated AI knowledge base platform") */}
              <a className="tq-powered" href="/kb/" title="Nexapp Explore, an integrated AI knowledge-base platform">
                <span>Powered by</span>
                <img className="tq-brand__light" src="/kb/img/trustiq-brand/nexapp-logo.webp" alt="Nexapp" height={14} />
                <img className="tq-brand__dark" src="/kb/img/trustiq-brand/nexapp-logo-white.webp" alt="Nexapp" height={14} />
                <b>Explore</b>
              </a>
            </div>
          ),
        }}
      >
        {children}
      </DocsLayout>
    </div>
  );
}
