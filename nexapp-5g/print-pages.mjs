/**
 * Measure where each chapter and section of the printed manual starts, for the page numbers in its contents.
 *
 *   npm run dev          (in another terminal)
 *   npm run 5g:pages     writes nexapp-5g/print-pages.json; commit it with the change
 *
 * Prints the manual's print page as the browser's Save as PDF does, and reads the pages the contents' links go to.
 * Give a file name to keep that PDF, with the page numbers in it: npm run 5g:pages -- manual.pdf
 */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { sourceHash } from './print-hash.mjs';

const URL_ = process.env.PRINT_URL ?? 'http://localhost:3001/kb/5g-router/print/';
const OUT = 'nexapp-5g/print-pages.json';

/** anchor -> page number, from the PDF's page tree and its named destinations (Chrome writes both as plain text). */
function destinations(pdf) {
  const text = pdf.toString('latin1');
  const objects = new Map();
  for (const m of text.matchAll(/(?:^|\n)(\d+) 0 obj\s*([\s\S]*?)\s*endobj/g)) objects.set(m[1], m[2]);
  const root = /\/Pages (\d+) 0 R/.exec([...objects.values()].find((o) => o.includes('/Type /Catalog')) ?? '')?.[1];
  const order = [];
  (function walk(id) {
    const kids = /\/Kids\s*\[([^\]]*)\]/.exec(objects.get(id) ?? '');
    if (kids) for (const k of kids[1].matchAll(/(\d+) 0 R/g)) walk(k[1]);
    else order.push(id);
  })(root);
  const number = new Map(order.map((id, i) => [id, i + 1]));
  const pages = {};
  for (const m of text.matchAll(/[/(](p-[\w-]+)\)?\s*\[(\d+) 0 R\s*\/XYZ/g)) pages[m[1]] = number.get(m[2]);
  return { pages, total: order.length };
}

const browser = await chromium.launch();
async function print() {
  const page = await browser.newPage();
  await page.goto(URL_, { waitUntil: 'networkidle', timeout: 300_000 });
  await page.evaluate(() => document.fonts.ready);
  const wanted = await page.$$eval('.mn-print__toc a', (as) => as.map((a) => a.getAttribute('href').slice(1)));
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, outline: true, tagged: true, timeout: 300_000 });
  await page.close();
  const { pages, total } = destinations(pdf);
  const missing = wanted.filter((id) => !pages[id]);
  if (!wanted.length || missing.length) throw new Error(`the PDF has no page for ${missing.length} of ${wanted.length} sections: ${missing.slice(0, 5).join(', ')}`);
  return { pdf, total, pages: Object.fromEntries(wanted.map((id) => [id, pages[id]])) };
}

try {
  const first = await print();
  writeFileSync(OUT, JSON.stringify({ hash: sourceHash(), total: first.total, pages: first.pages }, null, 1) + '\n');
  // print again with the numbers in: they must not have moved anything
  const second = await print();
  if (JSON.stringify(second.pages) !== JSON.stringify(first.pages)) throw new Error('the sections moved once the numbers were in');
  if (process.argv[2]) writeFileSync(process.argv[2], second.pdf);
  console.log(`${Object.keys(first.pages).length} chapters and sections, ${first.total} pages -> ${OUT}`);
} finally {
  await browser.close();
}
