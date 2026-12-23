/**
 * The Nexapp Controller handbook's cover and chapter tiles, in the shape the Nexapp TrustIQ and SSE manuals use
 * (components/sse-manual.tsx): the organisation line, the title with "User Manual", what it covers, the way in, the
 * figures a reader checks first, then one tile per chapter. Styles are app/controller/manual.css (nc- names).
 */
import Link from 'next/link';
import { ChapterUpdated } from '@/components/chapter-updated';
import {
  Activity,
  Binary,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Gauge,
  HardDrive,
  KeyRound,
  Layers,
  LayoutDashboard,
  MonitorSmartphone,
  Network,
  Plug,
  Rocket,
  Router,
  ScrollText,
  Settings,
  Share2,
  SlidersHorizontal,
  Tag,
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

/** The cover's figures, as the KB dashboard's stat tiles: an icon and a plain description for each label. */
const FACT_META: Record<string, { icon: LucideIcon; caption: string }> = {
  Version: { icon: Tag, caption: 'Controller release documented' },
  Issued: { icon: CalendarDays, caption: 'When this copy was built' },
  Chapters: { icon: BookOpen, caption: 'Top-level chapters' },
  Sections: { icon: Layers, caption: 'Pages you can open' },
  'Console screens': { icon: MonitorSmartphone, caption: 'Screens documented' },
};

export type ChapterTile = {
  n: number;
  title: string;
  href: string;
  /** "3 sections" */
  meta: string;
  /** The chapter's key in CHAPTER_ICONS. */
  icon: string;
  /** How many pages the chapter has. */
  count: number;
  /** When its newest page last changed (ISO), if known. */
  updated?: string;
};

/**
 * The chapters on the cover, in the KB dashboard's "Documentation categories" card (components/home/sections.tsx):
 * a coloured icon, the title, when it last changed, how many pages, and an arrow on hover.
 */
export function ControllerChapters({ items }: { items: ChapterTile[] }) {
  return (
    <section aria-labelledby="nc-chapters-title" className="nc-cats">
      <div className="nc-cats__head">
        <h2 id="nc-chapters-title" className="nc-cats__title">Chapters</h2>
        <p className="nc-cats__sub">Everything this handbook documents, by chapter.</p>
      </div>
      <ul className="nc-cats__tiles">
        {items.map((c, i) => {
          const Icon = CHAPTER_ICONS[c.icon] ?? BookOpen;
          return (
            <li key={c.href}>
              <Link href={c.href} prefetch={false} className={`nc-cat nc-cat--${(i % 6) + 1}`}>
                <span className="nc-cat__icon"><Icon aria-hidden /></span>
                <span className="nc-cat__text">
                  <span className="nc-cat__title">{c.title}</span>
                  <ChapterUpdated iso={c.updated} fallback={c.meta} />
                </span>
                <span className="nc-cat__count" title={c.meta}>{c.count}</span>
                <ChevronRight className="nc-cat__go" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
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
      <dl className="nc-stats">
        {facts.map(([k, v], i) => {
          const { icon: Icon, caption } = FACT_META[k] ?? { icon: BookOpen, caption: '' };
          return (
            <div key={k} className={`nc-stat nc-stat--${(i % 6) + 1}`}>
              <div className="nc-stat__top">
                <dt className="nc-stat__label">{k}</dt>
                <span className="nc-stat__icon" aria-hidden="true"><Icon /></span>
              </div>
              <dd className="nc-stat__value" title={v}>{v}</dd>
              {caption ? <dd className="nc-stat__caption">{caption}</dd> : null}
            </div>
          );
        })}
      </dl>
    </header>
  );
}
