/**
 * The handbook as a single PDF manual.
 *
 * A reference site answers "what is this screen"; a manual answers "give me
 * the whole thing to take away" — onto a laptop going to a site with no
 * connectivity, or into a change record. Those are different jobs, which is
 * why vendor portals ship both.
 *
 * Built from the RENDERED pages rather than from the MDX, by fetching them
 * from the running site and lifting each article out. That is the only way the
 * PDF carries what the pages actually carry: the tables as styled, the
 * screenshots, the step numbering, the callouts. Re-implementing MDX rendering
 * here would be a second renderer to keep in step with the first.
 *
 *   npm run pdf          — needs `npm run serve` running
 *
 * Page numbers in the contents are measured, not guessed. Each section begins
 * on a fresh page, so a section rendered alone occupies exactly the pages it
 * occupies in the whole; the script renders each once to count, then renders
 * the finished document with those numbers in place.
 */
import { writeFile, mkdir, readFile, rm } from 'node:fs/promises';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';

const exec = (cmd: string) => promisify(execFile)('/bin/sh', ['-c', cmd]);
import * as path from 'node:path';
import { APP_ROOT } from '../nexapp-controller/config.ts';

const ORIGIN = process.env.KB_ORIGIN ?? 'http://localhost:3003';
const BASE = `${ORIGIN}/kb/`;
const OUT = path.join(APP_ROOT, 'public', 'nexapp-controller-handbook.pdf');

interface Leaf {
  /** Depth in the menu, for the contents' indentation. */
  depth: number;
  title: string;
  url: string;
  /** The anchor this section gets in the PDF. */
  id: string;
}

/** Walk a `meta.json` tree into the order the sidebar presents. */
async function collect(dir: string, urlPrefix: string, depth: number, out: Leaf[]): Promise<void> {
  const metaPath = path.join(dir, 'meta.json');
  const meta = JSON.parse(await readFile(metaPath, 'utf8')) as { pages?: string[] };
  for (const name of meta.pages ?? []) {
    const asDir = path.join(dir, name);
    const isFolder = await readFile(path.join(asDir, 'meta.json'), 'utf8').then(() => true, () => false);
    if (isFolder) {
      const inner = JSON.parse(await readFile(path.join(asDir, 'meta.json'), 'utf8')) as { title?: string };
      const title = inner.title ?? (await titleOf(path.join(asDir, 'index.mdx')));
      if (title) out.push({ depth, title, url: `${urlPrefix}${name}/`, id: slug(`${urlPrefix}${name}`) });
      await collect(asDir, `${urlPrefix}${name}/`, depth + 1, out);
      continue;
    }
    const file = path.join(dir, `${name}.mdx`);
    const title = await titleOf(file);
    if (!title) continue;
    // `index` IS the folder's page; it is emitted above with the folder's own
    // name, so listing it again would repeat the section as its own child.
    if (name === 'index') continue;
    out.push({ depth, title, url: `${urlPrefix}${name}/`, id: slug(`${urlPrefix}${name}`) });
  }
}

async function titleOf(file: string): Promise<string | undefined> {
  const raw = await readFile(file, 'utf8').catch(() => '');
  return /^title:\s*"(.*)"\s*$/m.exec(raw)?.[1];
}

/** Carried invisibly into each section so its page can be read back. */
const MARK = '\u00a7\u00a7';

const slug = (s: string) => s.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The print stylesheet. Screen chrome is not in the article, so this is type. */
const CSS = `
  @page { size: A4; margin: 20mm 16mm 18mm; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font: 10.5pt/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
         color: #18181b; margin: 0; }
  a { color: #2971e2; text-decoration: none; }
  code, pre { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 0.88em; }
  :not(pre) > code { background: #f4f4f5; border-radius: 4px; padding: 0.1em 0.3em; }
  pre { background: #1b2430; color: #e6edf3; padding: 10px 12px; border-radius: 7px;
        overflow-wrap: anywhere; white-space: pre-wrap; }
  pre code { background: none; color: inherit; }
  img { max-width: 100%; height: auto; border: 1px solid #e4e4e7; border-radius: 5px; }
  figure, img, table, pre { break-inside: avoid; }
  h1, h2, h3, h4 { break-after: avoid; line-height: 1.25; }
  h1 { font-size: 20pt; margin: 0 0 4pt; }
  h2 { font-size: 14pt; margin: 18pt 0 6pt; padding-top: 6pt; border-top: 1px solid #e4e4e7; }
  h3 { font-size: 11.5pt; margin: 13pt 0 4pt; }
  h4 { font-size: 10.5pt; margin: 11pt 0 3pt; }
  table { width: 100%; border-collapse: collapse; margin: 8pt 0; font-size: 9pt; }
  th { background: #2971e2; color: #fff; text-align: left; font-weight: 600; }
  th, td { border: 1px solid #d4d4d8; padding: 5pt 7pt; vertical-align: top; }
  tbody tr:nth-child(even) { background: #fafafa; }
  blockquote { border-left: 3px solid #2971e2; margin: 8pt 0; padding: 2pt 0 2pt 10pt; color: #52525b; }

  .sec { break-before: page; }
  .mark { font-size: 1pt; color: #fff; }
  .sec__kicker { font-size: 8pt; letter-spacing: .12em; text-transform: uppercase; color: #71717a; margin-bottom: 2pt; }

  .cover { break-after: page; padding-top: 52mm; }
  .cover__rule { width: 54mm; height: 5pt; background: #2971e2; margin-bottom: 14mm; }
  .cover__title { font-size: 34pt; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 6pt; }
  .cover__sub { font-size: 14pt; color: #3f3f46; margin: 0 0 22mm; }
  .cover__meta { font-size: 10pt; color: #52525b; }
  .cover__meta dt { font-size: 8pt; letter-spacing: .1em; text-transform: uppercase; color: #a1a1aa; }
  .cover__meta dd { margin: 0 0 7pt; font-weight: 600; }

  .toc { break-after: page; }
  .toc h2 { border: 0; padding: 0; font-size: 17pt; color: #2971e2; margin: 0 0 10pt; }
  .toc ol { list-style: none; margin: 0; padding: 0; }
  .toc li { display: flex; align-items: baseline; gap: 5pt; margin: 2.5pt 0; font-size: 9.5pt; }
  .toc li[data-d="0"] { font-weight: 650; margin-top: 7pt; font-size: 10.5pt; }
  .toc li[data-d="2"] { padding-left: 9mm; }
  .toc li[data-d="1"] { padding-left: 4.5mm; }
  .toc__dots { flex: 1; border-bottom: 1px dotted #c4c4c8; transform: translateY(-2px); }
  .toc__pg { font-variant-numeric: tabular-nums; color: #3f3f46; }
`;

const FOOTER = `
  <div style="width:100%;font:8pt ui-sans-serif,system-ui,sans-serif;color:#71717a;
              padding:0 16mm;display:flex;justify-content:space-between;">
    <span>Nexapp Controller handbook</span><span class="pageNumber"></span>
  </div>`;

async function main(): Promise<void> {
  const leaves: Leaf[] = [];
  await collect(path.join(APP_ROOT, 'content', 'controller'), '', 0, leaves);
  if (!leaves.length) throw new Error('no pages found — has the handbook been generated?');

  const { chromium } = await import(/* @vite-ignore */ 'playwright');
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();

  // --- pull each rendered article out of the running site -------------------
  const bodies: string[] = [];
  for (const [i, leaf] of leaves.entries()) {
    const res = await page.goto(`${ORIGIN}/kb/controller/${leaf.url}`, { waitUntil: 'networkidle' });
    if (!res || res.status() >= 400) {
      console.log(`  skipped ${leaf.url} (${res?.status() ?? 'no response'})`);
      continue;
    }
    const html = await page.evaluate(() => {
      const art = document.querySelector('#nd-page');
      if (!art) return '';
      const clone = art.cloneNode(true) as HTMLElement;
      // Screen-only furniture: the breadcrumb, the heading anchor links, and
      // anything the layout injected for interaction.
      clone.querySelectorAll('nav, [data-card], button, .dl-hero__nav').forEach((n) => n.remove());
      clone.querySelectorAll('a[href^="#"]').forEach((a) => a.replaceWith(...Array.from(a.childNodes)));
      return clone.innerHTML;
    });
    if (!html) continue;
    bodies.push(
      `<section class="sec" id="${leaf.id}"><span class="mark">${MARK}${bodies.length}${MARK}</span>` +
        (leaf.depth ? `<div class="sec__kicker">${esc(leaves.find((l) => l.depth === 0 && leaves.indexOf(l) < i)?.title ?? '')}</div>` : '') +
        html +
        `</section>`,
    );
    if ((i + 1) % 25 === 0) console.log(`  rendered ${i + 1}/${leaves.length}`);
  }

  const shell = (inner: string) =>
    `<!doctype html><html><head><meta charset="utf-8"><base href="${BASE}"><style>${CSS}</style></head><body>${inner}</body></html>`;

  const pdfOpts = {
    format: 'A4' as const,
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: FOOTER,
    margin: { top: '20mm', bottom: '18mm', left: '16mm', right: '16mm' },
  };

  const tmp = path.join(APP_ROOT, '.pdf-measure.pdf');

  /**
   * Where each section actually landed.
   *
   * Summing per-section renders was wrong by 76 pages across 136 sections:
   * a fragment rendered alone does not break the same way it does inside the
   * whole document. So the document is rendered once with placeholder numbers,
   * and each section's page is read back out of it by finding the invisible
   * marker carried at its head. Ground truth rather than arithmetic.
   */
  const pagesOfMarks = async (html: string): Promise<number[]> => {
    await page.setContent(shell(html), { waitUntil: 'networkidle' });
    await writeFile(tmp, await page.pdf(pdfOpts));
    await exec(`pdftotext -layout ${JSON.stringify(tmp)} ${JSON.stringify(tmp + '.txt')}`);
    const pages = (await readFile(tmp + '.txt', 'utf8')).split('\f');
    return bodies.map((_, i) => {
      const at = pages.findIndex((t) => t.includes(`${MARK}${i}${MARK}`));
      return at < 0 ? 0 : at + 1;
    });
  };

  const version = await versionOf();
  const cover = coverHtml(version);

  console.log('  locating sections…');
  // Placeholder numbers of a plausible width, so the contents does not change
  // length when the real ones replace them and move everything again.
  const draft = tocHtml(leaves, leaves.map(() => 888), 0);
  const found = await pagesOfMarks(cover + draft + bodies.join(''));

  const toc = tocHtml(leaves, found, 0);
  const coverPages = 1;
  const tocPages = 0;
  const at = Math.max(...found) + 1;

  await page.setContent(shell(cover + toc + bodies.join('')), { waitUntil: 'networkidle' });
  const pdf = await page.pdf(pdfOpts);
  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, pdf);
  await browser.close();
  await rm(tmp, { force: true });
  await rm(tmp + '.txt', { force: true });

  await writeFile(tmp, pdf);
  const actual = Number(/Pages:\s+(\d+)/.exec((await exec(`pdfinfo ${JSON.stringify(tmp)}`)).stdout)?.[1] ?? 0);
  await exec(`pdftotext -layout ${JSON.stringify(tmp)} ${JSON.stringify(tmp + '.txt')}`);
  const finalPages = (await readFile(tmp + '.txt', 'utf8')).split('\f');
  const wrong = bodies.reduce((n, _, i) => {
    const real = finalPages.findIndex((t) => t.includes(`${MARK}${i}${MARK}`)) + 1;
    return real && real !== found[i] ? n + 1 : n;
  }, 0);
  console.log(wrong ? `  ! ${wrong} contents entries are off by a page` : '  contents verified against the finished document');

  const mb = (pdf.length / 1024 / 1024).toFixed(1);
  console.log(`handbook PDF: ${leaves.length} sections, ${actual} pages, ${mb} MB -> public/${path.basename(OUT)}`);
}

async function versionOf(): Promise<string> {
  const raw = await readFile(
    path.join(APP_ROOT, '..', 'nexapp-controller-new-ui', 'frontend', 'package.json'),
    'utf8',
  ).catch(() => '');
  try {
    return (JSON.parse(raw) as { controllerVersion?: string }).controllerVersion ?? 'unversioned';
  } catch {
    return 'unversioned';
  }
}

function coverHtml(version: string): string {
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return `<div class="cover">
    <div class="cover__rule"></div>
    <h1 class="cover__title">Nexapp Controller</h1>
    <p class="cover__sub">Handbook — every page in the console</p>
    <dl class="cover__meta">
      <dt>Controller version</dt><dd>${esc(version)}</dd>
      <dt>Generated</dt><dd>${esc(today)}</dd>
    </dl>
  </div>`;
}

function tocHtml(leaves: Leaf[], pages: number[], offset: number): string {
  const rows = leaves
    .map((l, i) =>
      `<li data-d="${Math.min(l.depth, 2)}"><span>${esc(l.title)}</span>` +
      `<span class="toc__dots"></span><span class="toc__pg">${pages[i] ? pages[i] + offset : '—'}</span></li>`,
    )
    .join('');
  return `<div class="toc"><h2>Table of contents</h2><ol>${rows}</ol></div>`;
}

await main();
