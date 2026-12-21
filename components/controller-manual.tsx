/**
 * The Nexapp Controller handbook's cover and chapter tiles, in the shape the Nexapp TrustIQ and SSE manuals use
 * (components/sse-manual.tsx): the organisation line, the title with "User Manual", what it covers, the way in, the
 * figures a reader checks first, then one tile per chapter. Styles are app/controller/manual.css (nc- names).
 */
import Link from 'next/link';
import {
  Activity,
  Binary,
  BookOpen,
  Gauge,
  HardDrive,
  KeyRound,
  LayoutDashboard,
  Network,
  Plug,
  Rocket,
  Router,
  ScrollText,
  Settings,
  Share2,
  SlidersHorizontal,
  Users,
  Waypoints,
  type LucideIcon,
} from 'lucide-react';

/**
 * One icon per chapter, by the chapter's folder (or page) name under /controller. A chapter the
 * console gains later simply has no icon until it is added here; nothing fails.
 */
export const CHAPTER_ICONS: Record<string, LucideIcon> = {
  '': BookOpen,
  'setting-up-a-site': Rocket,
  'registering-a-device': Router,
  dashboard: LayoutDashboard,
  network: Network,
  configuration: SlidersHorizontal,
  administration: Users,
  'overlay-networks': Waypoints,
  'network-topology': Share2,
  'traffic-analytics': Activity,
  monitoring: Gauge,
  ipam: Binary,
  'access-control': KeyRound,
  firmware: HardDrive,
  integrations: Plug,
  settings: Settings,
  'reports-logs': ScrollText,
};

export type ChapterTile = { n: number; title: string; href: string; meta: string };

/** The chapters on the cover, one tile each: its number, its title, how many sections. */
export function ControllerChapters({ items }: { items: ChapterTile[] }) {
  return (
    <div className="nc-chapters">
      {items.map((c) => (
        <Link key={c.href} href={c.href} prefetch={false} className="nc-chapter">
          <span className="nc-chapter__n">{c.n}</span>
          <span className="nc-chapter__t">
            <span className="nc-chapter__title">{c.title}</span>
            <span className="nc-chapter__meta">{c.meta}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** The cover: what this handbook is, the way in, and its figures (version, issued, chapters, sections, screens). */
export function ControllerCover({
  lede,
  start,
  pdf,
  facts,
}: {
  lede: string;
  start: string;
  /** The whole handbook as one PDF, with its base path: a file, so a plain link rather than a page route. */
  pdf?: { href: string; label: string };
  facts: [string, string][];
}) {
  return (
    <header className="nc-cover">
      <p className="nc-cover__org">Nexapp Technologies · Documentation</p>
      <h1 className="nc-cover__title">
        Nexapp Controller <span>User Manual</span>
      </h1>
      <p className="nc-cover__lede">{lede}</p>
      <div className="nc-cover__acts">
        <Link className="nc-btn nc-btn--primary" href={start} prefetch={false}>
          Start reading <span aria-hidden="true">→</span>
        </Link>
        {pdf ? (
          <a className="nc-btn" href={pdf.href} target="_blank" rel="noopener">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
              <path d="M8 2.5v7.5M4.75 6.75 8 10l3.25-3.25M3 13.5h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {pdf.label}
          </a>
        ) : null}
      </div>
      {/* The value follows its label in the markup too, so copied or read aloud it pairs up. */}
      <dl className="nc-facts">
        {facts.map(([k, v]) => (
          <div key={k} className="nc-fact">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
