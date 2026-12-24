import { routerSource } from '@/lib/router-source';
import { routerMdxComponents } from '@/components/router-manual';
import { getMDXComponents } from '@/components/mdx';
import { AutoPrint } from '@/components/router-auto-print';
import type { Node } from 'fumadocs-core/page-tree';
import type { Metadata } from 'next';
import type { ComponentProps, ReactNode } from 'react';
import { readFileSync } from 'node:fs';
import { sourceHash } from '@/nexapp-5g/print-hash.mjs';
import coverLogo from './cover-logo.png';
import coverRouter from './cover-router.webp';
import './print.css';

/**
 * The whole Nexapp 5G Router manual on one page, in the sidebar's order, for the browser's print dialog:
 * "Save as PDF" there is the manual's PDF. Built from the same pages, so it can never say something they do not,
 * and it is as current as the pages are.
 *
 * In print: the cover, the contents with page numbers, then an opener page for each chapter with its sections
 * following on. The design is print.css; the running header and footer are the named pages written below.
 */
export const metadata: Metadata = { title: 'Nexapp 5G Router User Manual' };

function urlsInOrder(nodes: Node[]): string[] {
  const out: string[] = [];
  for (const n of nodes) {
    if (n.type === 'page') out.push(n.url);
    else if (n.type === 'folder') {
      if (n.index) out.push(n.index.url);
      out.push(...urlsInOrder(n.children));
    }
  }
  return out;
}

/** "/5g-router/vpn/ipsec" -> "p-vpn-ipsec": where a section starts, for the contents' links. */
const anchor = (url: string) => 'p-' + url.replace(/^\/5g-router\/?/, '').replace(/\//g, '-');
/** A chapter is a folder's own page: one step below the manual. */
const isChapter = (url: string) => url.replace(/^\/5g-router\/?/, '').split('/').filter(Boolean).length === 1;
/** The firmware and issue date this manual documents (written by nexapp-5g/generate.ts). */
function edition(): { version: string; issued: string } {
  try {
    const v = JSON.parse(readFileSync('public/md/5g-router/version.json', 'utf8')) as { version?: string; issued?: string };
    const issued = v.issued ? new Date(v.issued).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    return { version: v.version ?? '', issued };
  } catch {
    return { version: '', issued: '' };
  }
}

/**
 * Where each chapter and section starts on paper, for the contents. A browser cannot work this out while it prints,
 * so it is measured (`npm run 5g:pages`) and kept with a hash of the manual's text. If the text has changed since,
 * the contents print without numbers rather than with wrong ones.
 */
function startPages(): Record<string, number> {
  try {
    const m = JSON.parse(readFileSync('nexapp-5g/print-pages.json', 'utf8')) as { hash: string; pages: Record<string, number> };
    if (m.hash === sourceHash()) return m.pages;
  } catch {
    // not measured yet
  }
  console.warn('5G manual: the contents have no page numbers on paper; run `npm run 5g:pages`');
  return {};
}

const cssText = (s: string) => `"${s.replace(/["\\]/g, '\\$&').replace(/</g, '\\3c ')}"`;
/** One kind of page: A4 with the same margins as every other, a running header (unless it has none) and the footer. */
function pageRule(name: string, head: string | null, model: string, version: string): string {
  const box = 'font-family: "MN Plex", sans-serif; font-size: 7.5pt; color: #56626d; vertical-align: top; padding-top: 2.2mm; margin-top: 6.5mm; border-top: .6pt solid #d1d9e0;';
  const top = 'font-family: "MN Plex", sans-serif; font-size: 8pt; color: #56626d; vertical-align: bottom; padding-bottom: 1.6mm; margin-bottom: 7.8mm; border-bottom: .6pt solid #d1d9e0;';
  return `@page ${name} { size: A4; margin: 24mm 18mm 22mm;
    ${head === null ? '' : `@top-left { content: "Nexapp 5G Router  ·  User manual"; ${top} font-weight: 600; text-align: left; }
    @top-right { content: ${cssText(head)}; ${top} text-align: right; }`}
    @bottom-left { content: ${cssText(`${model}\u00a0 ·\u00a0 Firmware ${version}`)}; ${box} text-align: left; }
    @bottom-center { content: "© 2026 Nexapp Technologies Pvt Ltd"; ${box} text-align: center; }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); ${box} font-weight: 600; text-align: right; } }`;
}
/** The cover's page: navy to the paper's edges, with the copyright line at its foot. */
const COVER_PAGE = `@page cover { size: A4; margin: 24mm 18mm 22mm; background-color: #131c28;
  @bottom-left { content: "© 2026 Nexapp Technologies Pvt Ltd. All rights reserved."; font-family: "MN Plex", sans-serif; font-size: 8pt; color: #8fa1b1; padding-left: 2mm; text-align: left; }
  @bottom-center { content: none; }
  @bottom-right { content: "nexapp.co.in"; font-family: "MN Plex", sans-serif; font-size: 8pt; color: #8fa1b1; padding-right: 2mm; text-align: right; } }`;

/** The printed manual's cover, on paper only: the logo, the product, the router's front panel and the edition. */
function PrintCover({ model, lede, version, issued }: { model: string; lede: string; version: string; issued: string }) {
  const facts = [['Model', model], ['Firmware', version], ['Issued', issued]].filter(([, v]) => v);
  return (
    <section className="mn-pcover" aria-hidden="true">
      <div className="mn-pcover__top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={coverLogo.src} alt="" />
        <span>User manual</span>
      </div>
      <div className="mn-pcover__main">
        <p className="mn-pcover__pill">Model {model}</p>
        <p className="mn-pcover__name">Nexapp 5G Router</p>
        <p className="mn-pcover__kind">User manual</p>
        <p className="mn-pcover__lede">
          {/* the model's name stays on one line */}
          {lede.split(model).map((part, i) => (i ? [<span key={i}>{model}</span>, part] : part))}
        </p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mn-pcover__photo" src={coverRouter.src} alt="" />
      <dl className="mn-pcover__facts">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** "7.2 IPSec" -> ["7.2", "IPSec"] */
function split(title: string): [string, string] {
  const m = /^(\S+)\s+(.*)$/.exec(title);
  return m && /\d/.test(m[1]) ? [m[1], m[2]] : ['', title];
}

export default function PrintManual() {
  const byUrl = new Map(routerSource.getPages().map((p) => [p.url, p]));
  const cover = byUrl.get('/5g-router');
  const pages = [...new Set(urlsInOrder(routerSource.getPageTree().children))]
    .map((u) => byUrl.get(u))
    .filter((p): p is NonNullable<typeof p> => !!p && p.url !== '/5g-router');
  type Page = (typeof pages)[number];
  // a link to another section goes to where that section is in this document, so it works in the PDF too
  const inThisDocument = (href: string | undefined, p: Page) => {
    const url = (href ? routerSource.resolveHref(href, p) : '').split('#')[0].replace(/\/$/, '');
    return byUrl.has(url) && url !== '/5g-router' ? `#${anchor(url)}` : undefined;
  };
  const mdx = (p: Page) => {
    const base = getMDXComponents(routerMdxComponents);
    return {
      ...base,
      a: ({ href, ...props }: ComponentProps<'a'>) => <a href={inThisDocument(href, p) ?? href} {...props} />,
      // a chapter's section cards are a plain list on paper
      Cards: ({ children }: { children?: ReactNode }) => <ul className="mn-pcards">{children}</ul>,
      Card: ({ href, title, children }: { href?: string; title?: ReactNode; children?: ReactNode }) => (
        <li>
          <a href={inThisDocument(href, p) ?? href}>{title}</a>
          <div>{children}</div>
        </li>
      ),
    };
  };
  const { version, issued } = edition();
  const model = /\((IRX?[\w-]+)\)/.exec(cover?.data.description ?? '')?.[1] ?? 'IRX100-5G';
  const starts = startPages();
  // each chapter has two kinds of page: its opener (no header) and the rest (the chapter's name in the header)
  const chapterOf = (url: string) => url.replace(/^\/5g-router\/?/, '').split('/')[0];
  const pageCss = [
    // the default page too (manual.css has narrower margins for a single section): Chrome's print dialog scales
    // the whole print down when the pages it lays out have other margins than the default one
    '@page { size: A4; margin: 24mm 18mm 22mm; }',
    COVER_PAGE,
    pageRule('contents', 'Contents', model, version),
    pageRule('opener', null, model, version),
    ...pages.filter((p) => isChapter(p.url)).map((p) => pageRule(`ch-${chapterOf(p.url)}`, p.data.title, model, version)),
  ].join('\n');
  const Cover = cover?.data.body;
  return (
    <article className="mn-print mn-doc prose">
      <style dangerouslySetInnerHTML={{ __html: pageCss }} />
      <header className="mn-print__head mn-noprint">
        <h1>Nexapp 5G Router User Manual</h1>
        <p>Every chapter on one page. Use your browser&apos;s print dialog and choose &quot;Save as PDF&quot; for a PDF.</p>
        <AutoPrint />
      </header>

      <PrintCover
        model={model}
        version={version}
        issued={issued}
        lede={cover?.data.description ?? 'How to install, set up and look after the Nexapp 5G Router from its web interface and its command line.'}
      />

      {cover && Cover ? (
        <section className="mn-print__cover">
          <Cover components={mdx(cover)} />
        </section>
      ) : null}

      <nav className="mn-print__toc" aria-label="Contents">
        <h1>Contents</h1>
        <ol>
          {pages.map((p) => {
            const [n, name] = split(p.data.title);
            const chapter = isChapter(p.url);
            return (
              <li key={p.url} className={chapter ? 'mn-toc__ch' : 'mn-toc__sec'}>
                <a href={`#${anchor(p.url)}`}>
                  <span className="mn-toc__n">{n}</span>
                  <span className="mn-toc__t">{name}</span>
                  <span className="mn-toc__dots" aria-hidden="true" />
                  <span className="mn-toc__pg">{starts[anchor(p.url)]}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      {pages.map((p) => {
        const MDX = p.data.body;
        const [n, name] = split(p.data.title);
        const chapter = isChapter(p.url);
        return (
          <section
            key={p.url}
            id={anchor(p.url)}
            className={`mn-print__page ${chapter ? 'mn-print__chapter' : 'mn-print__section'}`}
            style={{ page: chapter ? 'opener' : `ch-${chapterOf(p.url)}` }}
          >
            <h1>
              <span className="mn-print__n">{n}</span> {name}
            </h1>
            {p.data.description ? <p className="mn-print__desc">{p.data.description}</p> : null}
            <MDX components={mdx(p)} />
          </section>
        );
      })}
    </article>
  );
}
