/**
 * The Nexapp SSE manual's own pieces, set in the shape the SDWAN Lite console's in-app manual
 * uses (owner, 2 Dec): a cover with the figures a reader checks first, numbered chapters, and
 * on every screen's page a "where is it, who sees it" line and a picture of the screen.
 *
 * Everything else is Fumadocs' own (Cards, Callout, Tabs, ImageZoom, the page actions), so the
 * handbook keeps the look and behaviour of the other two. Colours are Fumadocs tokens.
 */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import { SseHero, SseServiceMap, SseServices } from './sse-intro';
import {
  AppWindow,
  BookMarked,
  BookOpen,
  Building2,
  Cloud,
  Code,
  House,
  KeyRound,
  LifeBuoy,
  Lock,
  Network,
  Radar,
  ScrollText,
  Settings,
  Rocket,
  Laptop,
  Shield,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';

/**
 * One icon per chapter, by name. The same names go into meta.json (the sidebar, via the
 * loader's icon handler in lib/source.ts) and into the cards, so a chapter looks the same
 * wherever it appears. An unknown name draws nothing rather than failing the page.
 */
export const CHAPTER_ICONS: Record<string, LucideIcon> = {
  House,
  Users,
  AppWindow,
  ShieldCheck,
  Network,
  ScrollText,
  Settings,
  LifeBuoy,
  BookOpen,
  Building2,
  BookMarked,
  Rocket,
  KeyRound,
  Lock,
  Cloud,
  Shield,
  Radar,
  Code,
  Laptop,
};

/** The SSE pages' own MDX components (registered by app/sse pages, not the shared components/mdx.tsx). */
export const sseMdxComponents = { ManualCover, ManualChapters, ScreenMeta, Shot, ChapterIcon, SseHero, SseServiceMap, SseServices } as const;

/** The chapters on a cover, one tile each: its number, its title, how many sections. */
export function ManualChapters({ items }: { items: { n: number; title: string; href: string; meta: string }[] }) {
  return (
    <div className="mn-chapters">
      {items.map((c) => (
        <Link key={c.href} href={c.href} className="mn-chapter">
          <span className="mn-chapter__n">{c.n}</span>
          <span className="mn-chapter__t">
            <span className="mn-chapter__title">{c.title}</span>
            <span className="mn-chapter__meta">{c.meta}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function ChapterIcon({ name }: { name: string }) {
  const I = CHAPTER_ICONS[name];
  return I ? <I aria-hidden="true" /> : null;
}

/**
 * The cover: what this manual is, the figures (version, issued, chapters, sections, whose
 * screens it shows), and the way in. The chapter cards follow it in the page body.
 */
export function ManualCover({
  title,
  lede,
  start,
  print,
  facts,
}: {
  title: string;
  lede: string;
  start: string;
  print: string;
  facts: [string, string][];
}) {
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
            <path d="M4.5 6V2.5h7V6M4.5 11.5h-2v-4a1.5 1.5 0 0 1 1.5-1.5h8a1.5 1.5 0 0 1 1.5 1.5v4h-2M4.5 9.5h7v4h-7z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          </svg>
          Print or save as PDF
        </Link>
      </div>
      {/* The value follows its label in the markup too, so copied or read aloud it pairs up. */}
      <dl className="mn-facts">
        {facts.map(([k, v]) => (
          <div key={k} className="mn-fact">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

/** "Sidebar › Users & devices › Users · Who sees it: … · /sase/users": where the screen is. */
export function ScreenMeta({ trail, who, route }: { trail: string[]; who: string; route: string }) {
  return (
    <p className="mn-meta">
      <span>{['Sidebar', ...trail].join(' › ')}</span>
      <span className="mn-meta__sep" aria-hidden="true">·</span>
      <span>
        Who sees it: <strong>{who.replace(/\.$/, '')}</strong>
      </span>
      <span className="mn-meta__sep" aria-hidden="true">·</span>
      <code>{route}</code>
    </p>
  );
}

/**
 * A screen's picture, zoomable. The crawler blurs every record and replaces names and email
 * addresses before it takes one (nexapp-sse/crawl-console.ts), and the caption says so, so
 * nobody mistakes the blur for a fault.
 */
export function Shot({ src, alt, caption, eager }: { src: string; alt: string; caption?: ReactNode; eager?: boolean }) {
  return (
    <figure className="mn-shot">
      {/* The screen's own picture is the first thing on its page: load it at once. */}
      <ImageZoom src={src} alt={alt} width={1280} height={800} loading={eager ? 'eager' : 'lazy'} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
