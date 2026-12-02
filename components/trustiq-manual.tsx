/**
 * The Nexapp TrustIQ user manual's front page, in the same form as the SDWAN Lite user manual
 * (owner, 2 Dec: "match the theme" with rms.instaroute.co.in/manual): a documentation band, the product's
 * "User Manual" title, one line on what it covers, Start reading, a row of document facts and a grid of
 * numbered chapters. Everything shown is generated from the console (trustiq/generate-docs.ts).
 * Colours come from the TrustIQ theme tokens in app/global.css (`.tq-theme`), never from here.
 */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { TqPrint } from './trustiq-print';

export function TqHero({ product, lead, start, pdf }: { product: string; lead: string; start: string; pdf?: boolean }) {
  return (
    <header className="tq-hero not-prose">
      <p className="tq-hero__kicker">Nexapp Technologies · Documentation</p>
      <h1 className="tq-hero__title">
        {product} <span>User Manual</span>
      </h1>
      <p className="tq-hero__lead">{lead}</p>
      <div className="tq-hero__actions">
        <Link className="tq-btn tq-btn--p" href={start}>
          Start reading <span aria-hidden="true">→</span>
        </Link>
        {pdf ? <TqPrint className="tq-btn" label="Print or save as PDF" /> : null}
      </div>
    </header>
  );
}

/** The document facts row: version, issue date, chapters, sections. */
export function TqFacts({ items }: { items: [string, string][] }) {
  return (
    <dl className="tq-facts not-prose">
      {items.map(([k, v]) => (
        <div key={k} className="tq-fact">
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TqChapters({ children }: { children: ReactNode }) {
  return <div className="tq-chapters not-prose">{children}</div>;
}

/** One chapter: its number, its title and how many sections it holds. */
export function TqChapter({ n, title, href, sections }: { n: number; title: string; href: string; sections: number }) {
  return (
    <Link href={href} className="tq-chapter">
      <span className="tq-chapter__n" aria-hidden="true">{n}</span>
      <span className="tq-chapter__t">
        <span className="tq-chapter__title">{title}</span>
        <span className="tq-chapter__meta">
          {sections} {sections === 1 ? 'section' : 'sections'}
        </span>
      </span>
    </Link>
  );
}
