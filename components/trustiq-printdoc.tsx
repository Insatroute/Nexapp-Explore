/**
 * Print / PDF layout for a page of the Nexapp TrustIQ user manual (owner, 2 Dec: "for PDF add a proper layout, header, footer, TOC").
 * Shown only when printing:
 * - no date anywhere (owner, 2 Dec: "do not mark the date"), not even a copyright year;
 * - every printed page: a running header (manual and version on the left, the page title on the right) and footer (copyright and
 *   console build on the left, "Page n of N" on the right), through CSS page margin boxes (Chrome and Edge print them);
 * - the first page: the Nexapp logo, the manual's name and version, the chapter, the page title and description, and a Contents list of the page's sections (its table of contents).
 */
import type { TOCItemType } from 'fumadocs-core/toc';

/* a CSS string literal: quotes and backslashes escaped, and < written as a CSS escape so no title can close the <style> element */
const css = (s: string) => JSON.stringify(s.replace(/\s+/g, ' ').trim()).replace(/</g, '\\3C ');

export function TqPrintDoc({ title, description, chapter, version, build, updated, toc }: {
  title: string; description?: string; chapter?: string | null; version?: string | null; build?: string | null; updated?: string | null; toc: TOCItemType[];
}) {
  const manual = `Nexapp TrustIQ User Manual${version ? ` v${version}` : ''}`;
  const page = `@page { size: A4; margin: 20mm 15mm 18mm 15mm;
    @top-left { content: ${css(manual)}; font: 500 8.5pt Inter, sans-serif; color: #64748b; vertical-align: bottom; padding-bottom: 4mm; border-bottom: 0.3pt solid #cbd5e1; }
    @top-right { content: ${css(chapter ? `${chapter} › ${title}` : title)}; font: 500 8.5pt Inter, sans-serif; color: #64748b; vertical-align: bottom; padding-bottom: 4mm; border-bottom: 0.3pt solid #cbd5e1; }
    @bottom-left { content: ${css(`© Nexapp Technologies. Generated from the Nexapp TrustIQ console${build ? `, build ${build}` : ''}.`)}; font: 8pt Inter, sans-serif; color: #94a3b8; vertical-align: top; padding-top: 4mm; border-top: 0.3pt solid #cbd5e1; }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); font: 500 8pt Inter, sans-serif; color: #64748b; vertical-align: top; padding-top: 4mm; border-top: 0.3pt solid #cbd5e1; } }`;
  const flat = toc.filter((t) => t.depth <= 3);
  return (
    <>
      <style media="print" dangerouslySetInnerHTML={{ __html: page }} />
      <div className="tq-printdoc" aria-hidden="true">
        <div className="tq-printdoc__bar">
          <img src="/kb/img/trustiq-brand/nexapp-logo.webp" alt="" height={30} />
          <span>{manual}</span>
        </div>
        {chapter ? <p className="tq-printdoc__chapter">{chapter}</p> : null}
        <h1 className="tq-printdoc__title">{title}</h1>
        {description ? <p className="tq-printdoc__lead">{description}</p> : null}
        {flat.length > 1 ? (
          <nav className="tq-printdoc__toc">
            <p>Contents</p>
            <ol>
              {flat.map((t) => (
                <li key={t.url} className={t.depth > 2 ? 'sub' : undefined}>{typeof t.title === 'string' ? t.title : t.title}</li>
              ))}
            </ol>
          </nav>
        ) : null}
      </div>
    </>
  );
}
