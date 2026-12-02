/**
 * The handbook's front page, as a document library rather than a list.
 *
 * 210 links as nested bullets is a sitemap: it tells a reader what exists but
 * nothing about where to start, and it gets worse with every page added. The
 * shape here is the one every vendor documentation portal converges on for the
 * same reason — a grid of cards per section, each card naming the console route
 * it documents, so a reader who knows the URL they are stuck on can match it
 * without reading a word.
 *
 * Colours are Fumadocs' own tokens throughout. Nothing here introduces a
 * palette; the accent is `--color-fd-primary`, whatever the preset makes it.
 */
import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * The product band at the head of the handbook.
 *
 * Carries the title, the version it documents, and the one-line description —
 * the shape a vendor documentation portal opens with, and the reason it does:
 * a reader arriving from a search engine needs to know WHICH controller this
 * describes before anything else on the page is worth reading.
 *
 * `versions` is whatever actually exists. There is one today, read from the
 * controller's own package.json, so the row renders a single current pill and
 * no chooser. The moment a second is published the row and its overflow menu
 * appear on their own — what is not here is a chooser offering versions that
 * were never built.
 */
export function DocHero({
  title,
  description,
  version,
  versions = [],
  pdf,
}: {
  title: string;
  description?: string;
  version: string;
  versions?: string[];
  /** Path to the manual, when one has been built. */
  pdf?: { href: string; pages: number; size: string };
}) {
  const others = versions.filter((v) => v !== version);
  return (
    <header className="dl-hero">
      <div className="dl-hero__bar">
        <span className="dl-hero__mark" aria-hidden="true" />
        <span className="dl-hero__kicker">Documentation</span>
        <nav className="dl-hero__nav">
          <Link href="/docs">SDWAN Lite</Link>
          <Link href="/sse">Nexapp SSE</Link>
          <Link href="/controller/api">API reference</Link>
        </nav>
      </div>
      <div className="dl-hero__body">
        <h1 className="dl-hero__title">{title}</h1>
        <div className="dl-hero__versions">
          <span className="dl-hero__vlabel">Version</span>
          <span className="dl-hero__v dl-hero__v--on">{version}</span>
          {others.map((v) => (
            <span key={v} className="dl-hero__v">{v}</span>
          ))}
        </div>
        {description ? <p className="dl-hero__desc">{description}</p> : null}
      </div>
      {pdf ? (
        <Link className="dl-hero__pdf" href={pdf.href} download prefetch={false}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 2v8m0 0 3-3m-3 3L5 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2.5 11.5v1a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="dl-hero__pdfText">
            <strong>Download the manual</strong>
            {/* Said before the click, because 35 MB over a site link is not
                what someone expects a documentation button to cost. */}
            <small>PDF · {pdf.pages} pages · {pdf.size}</small>
          </span>
        </Link>
      ) : null}
    </header>
  );
}

export function DocGrid({ children }: { children: ReactNode }) {
  return <div className="dl-grid">{children}</div>;
}

/**
 * One page of the console.
 *
 * `path` is the route as the console addresses it, and it is the reason the
 * card beats a bullet: someone looking at `/policy-engine/qos` in their address
 * bar can find this card by matching, without knowing we call it Adaptive QoS.
 *
 * `pages` is set on a group that holds others, so a card that is a folder says
 * so instead of looking like a page that happens to be empty.
 */
export function DocCard({
  title,
  href,
  path,
  pages,
  guide,
}: {
  title: string;
  href: string;
  path?: string;
  pages?: number;
  guide?: boolean;
}) {
  return (
    <Link href={href} className="dl-card">
      <span className="dl-card__rule" aria-hidden="true" />
      <span className="dl-card__title">{title}</span>
      <span className="dl-card__tags">
        {path ? <code className="dl-tag dl-tag--path">{path}</code> : null}
        {pages ? <span className="dl-tag">{pages} pages</span> : null}
      </span>
      <span className="dl-card__foot">{guide ? 'Task guide' : 'Reference'}</span>
    </Link>
  );
}

/**
 * The figures under the title — what this handbook actually contains.
 *
 * The number comes before its label in the MARKUP, not just visually. The
 * first version was a `<dl>` with the order swapped in CSS, which looked
 * right and read back wrong: copying the row, or hearing it read aloud, gave
 * "56, of them with a task guide, 53" — each number paired with the next
 * one's label.
 */
export function DocStats({ items }: { items: [string, string][] }) {
  return (
    <div className="dl-stats">
      {items.map(([k, v]) => (
        <div key={k} className="dl-stat">
          <span className="dl-stat__v">{v}</span>
          <span className="dl-stat__k">{k}</span>
        </div>
      ))}
    </div>
  );
}
