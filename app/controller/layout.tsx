import './manual.css';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { Inter } from 'next/font/google';
import { NcThemeRow } from '@/components/controller-theme-row';
import { NcFilter, NcQuickHelp } from '@/components/controller-kb';
import { controllerTree, coverFacts, filterPages, quickLinks } from '@/lib/controller-tree';

// The face every Nexapp manual uses: Inter, as --font-nc (app/controller/manual.css .nc-layout).
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-nc' });

/* For signed-in users of the platform, as the TrustIQ and SSE manuals are: never indexed or followed by search engines. */
export const metadata = { robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } } };

// The Nexapp Controller handbook in the layout every Nexapp manual shares (app/sse/layout.tsx, app/trustiq/layout.tsx):
// the Nexapp logo, Search, "Filter by name", Quick help, the numbered chapters, Theme, and the product and version at the foot.
export default function Layout({ children }: LayoutProps<'/controller'>) {
  const v = coverFacts().version;
  return (
    <DocsLayout
      tree={controllerTree()}
      nav={{
        title: (
          <span className="nc-brand">
            {/* The Nexapp logo drawn for each theme, as every Nexapp manual shows it. */}
            <img key="light" className="nc-brand__light" src="/kb/img/controller-brand/nexapp-logo.webp" alt="Nexapp" height={28} />
            <img key="dark" className="nc-brand__dark" src="/kb/img/controller-brand/nexapp-logo-white.webp" alt="Nexapp" height={28} />
          </span>
        ),
        url: '/controller',
      }}
      tabs={false}
      sidebar={{
        className: 'nc-sidebar',
        /* no prefetching of every link in the contents: each visible link would cost a request on every page */
        prefetch: false,
        banner: (
          <>
            <NcFilter key="filter" pages={filterPages()} />
            <NcQuickHelp key="quick" links={quickLinks()} />
          </>
        ),
        footer: (
          <div key="brand" className="nc-brandfoot">
            <b>
              Nexapp <span>Controller</span>
            </b>
            <small>User Manual{v ? ` v${v}` : ''}</small>
            <a className="nc-powered" href="/kb/" title="Nexapp Explore, an integrated AI knowledge-base platform">
              <span>Powered by</span>
              <img className="nc-brand__light" src="/kb/img/controller-brand/nexapp-logo.webp" alt="Nexapp" height={14} />
              <img className="nc-brand__dark" src="/kb/img/controller-brand/nexapp-logo-white.webp" alt="Nexapp" height={14} />
              <b>Explore</b>
            </a>
          </div>
        ),
      }}
      // Full width at any size; app/controller/manual.css .nc-layout.
      containerProps={{ className: `nc-layout ${inter.variable}` }}
      slots={{ themeSwitch: NcThemeRow }}
    >
      {children}
    </DocsLayout>
  );
}
