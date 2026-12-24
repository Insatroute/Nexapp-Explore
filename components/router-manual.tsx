/**
 * The Nexapp 5G Router manual's own pieces, in the shape of the SSE manual's (components/sse-manual.tsx),
 * in a file of their own as each handbook's are: a cover with the figures a reader checks first,
 * numbered chapters, and on every page of the web interface a "where is it, who can change it" line
 * and, once taken, a picture of the page.
 *
 * Everything else is Fumadocs' own (Cards, Callout, the page actions), so the handbook keeps the look
 * and behaviour of the others. Colours are Fumadocs tokens.
 */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import {
  Activity,
  AppWindow,
  BookA,
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  Cpu,
  Globe,
  Info,
  Layers,
  LifeBuoy,
  ListChecks,
  Lock,
  Network,
  Rocket,
  Route,
  Router,
  Settings,
  Shield,
  Terminal,
  Wifi,
  type LucideIcon,
} from 'lucide-react';

/**
 * One icon per chapter, by name: the names nexapp-5g/manual/NN-chapter/_chapter.md may use
 * (nexapp-5g/generate.ts checks them). An unknown name draws nothing rather than failing the page.
 */
export const CHAPTER_ICONS: Record<string, LucideIcon> = {
  Activity,
  AppWindow,
  BookA,
  BookOpen,
  CircleHelp,
  Globe,
  Info,
  LifeBuoy,
  ListChecks,
  Lock,
  Network,
  Rocket,
  Route,
  Router,
  Settings,
  Shield,
  Terminal,
  Wifi,
};

interface ChapterItem {
  n: number | string;
  title: string;
  href: string;
  meta: string;
  /** A CHAPTER_ICONS name, from the chapter's _chapter.md. */
  icon?: string;
  /** How many sections it has. */
  count?: number;
}

/**
 * The chapters on the cover, in the Controller handbook's card (components/controller-manual.tsx
 * ControllerChapters): each chapter's icon in its own colour, its title and number, how many
 * sections, and an arrow on hover.
 */
export function ManualChapters({ items }: { items: ChapterItem[] }) {
  return (
    <section aria-labelledby="mn-chapters-title" className="mn-cats">
      <div className="mn-cats__head">
        <h2 id="mn-chapters-title" className="mn-cats__title">Chapters</h2>
        <p className="mn-cats__sub">Everything this manual documents, by chapter.</p>
      </div>
      <ul className="mn-cats__tiles">
        {items.map((c, i) => {
          const Icon = (c.icon && CHAPTER_ICONS[c.icon]) || BookOpen;
          return (
            <li key={c.href}>
              <Link href={c.href} prefetch={false} className={`mn-cat mn-cat--${(i % 6) + 1}`}>
                <span className="mn-cat__icon"><Icon aria-hidden /></span>
                <span className="mn-cat__text">
                  <span className="mn-cat__title">{c.title}</span>
                  <span className="mn-cat__meta">Chapter {c.n}</span>
                </span>
                {c.count !== undefined ? <span className="mn-cat__count" title={c.meta}>{c.count}</span> : null}
                <ChevronRight className="mn-cat__go" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ChapterIcon({ name }: { name: string }) {
  const I = CHAPTER_ICONS[name];
  return I ? <I aria-hidden="true" /> : null;
}

/** The cover: what this manual is, the figures (model, firmware, issued, chapters, sections), and the way in. */
/** Each cover figure's icon and the line under it, as the Controller handbook's cover has. */
const FACT_META: Record<string, { icon: LucideIcon; caption: string }> = {
  Model: { icon: Router, caption: 'Router this manual covers' },
  Firmware: { icon: Cpu, caption: 'Firmware release documented' },
  Issued: { icon: CalendarDays, caption: 'When this copy was built' },
  Chapters: { icon: BookOpen, caption: 'Top-level chapters' },
  Sections: { icon: Layers, caption: 'Pages you can open' },
};

export function ManualCover({ title, lede, start, print, facts }: { title: string; lede: string; start: string; print: string; facts: [string, string][] }) {
  return (
    <header className="mn-cover">
      <p className="mn-cover__org">Nexapp Technologies · Documentation</p>
      <h1 className="mn-cover__title">
        {title.replace(/\s*User Manual$/, '')} {/User Manual$/.test(title) ? <span>User Manual</span> : null}
      </h1>
      <p className="mn-cover__lede">{lede}</p>
      <div className="mn-cover__acts">
        <Link className="mn-btn mn-btn--primary" href={start}>
          Start reading <span aria-hidden="true">→</span>
        </Link>
        <Link className="mn-btn" href={print} prefetch={false}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
            <path d="M8 2.5v7M5 6.5l3 3 3-3M3 11v2.5h10V11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Download PDF
        </Link>
      </div>
      {/* The figures in the Controller handbook's cards (components/controller-manual.tsx ControllerCover). */}
      <dl className="mn-stats">
        {facts.map(([k, v], i) => {
          const { icon: Icon, caption } = FACT_META[k] ?? { icon: BookOpen, caption: '' };
          return (
            <div key={k} className={`mn-stat mn-stat--${(i % 6) + 1}`}>
              <div className="mn-stat__top">
                <dt className="mn-stat__label">{k}</dt>
                <span className="mn-stat__icon" aria-hidden="true"><Icon /></span>
              </div>
              <dd className="mn-stat__value" title={v}>{v}</dd>
              {caption ? <dd className="mn-stat__caption">{caption}</dd> : null}
            </div>
          );
        })}
      </dl>
    </header>
  );
}

/**
 * "Menu › Network › LAN · Who can change it: …": where the page is in the router's web interface.
 * A section that covers several pages (Modem and Modem2) lists each.
 */
export function RouterMeta({ trails, who, label = 'Who can change it' }: { trails: string[][]; who: string; label?: string }) {
  return (
    <p className="mn-meta">
      <span>{trails.map((t, i) => (i ? t : ['Menu', ...t]).join(' › ')).join('  ·  ')}</span>
      <span className="mn-meta__sep" aria-hidden="true">
        ·
      </span>
      <span>
        {label}: <strong>{who.replace(/\.$/, '')}</strong>
      </span>
    </p>
  );
}

/** A page's picture, zoomable: public/5g-router/img/<chapter>/<section>.png, added by the generator once taken. */
export function Shot({ src, alt, caption, eager }: { src: string; alt: string; caption?: ReactNode; eager?: boolean }) {
  return (
    <figure className="mn-shot">
      <ImageZoom src={src} alt={alt} width={1280} height={800} loading={eager ? 'eager' : 'lazy'} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/** The 5G router pages' own MDX components (registered by app/5g-router pages, not the shared components/mdx.tsx). */
export const routerMdxComponents = { ManualCover, ManualChapters, RouterMeta, Shot, ChapterIcon } as const;
