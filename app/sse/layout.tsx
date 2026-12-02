import { sseSource } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { ThemeRow } from '@/components/theme-row';
import { readFileSync } from 'node:fs';
import { EditionTabs } from '@/components/edition-tabs';
import { Inter } from 'next/font/google';

// The Nexapp TrustIQ manual's face: Inter, as --font-mn (app/global.css .mn-layout).
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-mn' });

/** Every page of each edition, so the tabs can keep a reader on the same page. */
function editionPages(): Record<'ztna' | 'sse', string[]> {
  const urls = sseSource.getPages().map((p) => p.url.replace(/\/$/, ''));
  return { ztna: urls.filter((u) => u.startsWith('/sse/ztna')), sse: urls.filter((u) => u.startsWith('/sse/sse')) };
}

/** The console version this manual documents, written by nexapp-sse/generate-console.ts. */
function version(): string | null {
  try {
    return (JSON.parse(readFileSync('public/md/sse/version.json', 'utf8')) as { version?: string }).version ?? null;
  } catch {
    return null;
  }
}

export default function Layout({ children }: LayoutProps<'/sse'>) {
  return (
    <DocsLayout
      tree={sseSource.getPageTree()}
      // Its own title, so a reader always knows which product's handbook they
      // are in — the two sit at the same origin and look alike otherwise.
      nav={{
        title: (
          <>
            {/* The Nexapp logo drawn for each theme, as the console shows it. */}
            <img key="light" className="mn-logo mn-logo--light" src="/kb/img/brand/nexapp-logo.webp" alt="Nexapp" />
            <img key="dark" className="mn-logo mn-logo--dark" src="/kb/img/brand/nexapp-logo-white.webp" alt="Nexapp" />
          </>
        ),
      }}
      // The two editions as tabs at the top of the contents (components/edition-tabs.tsx),
      // not Fumadocs' dropdown.
      tabs={false}
      sidebar={{
        banner: <EditionTabs key="editions" pages={editionPages()} />,
        footer: (
          <div key="brand" className="mn-brandfoot">
            <strong>
              Nexapp <span>SSE</span>
            </strong>
            <small>User Manual{version() ? ` v${version()}` : ''}</small>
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
