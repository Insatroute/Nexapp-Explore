'use client';
import { staticClient } from 'fumadocs-core/search/client/orama-static';
import type { SortedResult } from 'fumadocs-core/search';
import { TRUSTIQ_TAG } from '@/lib/search-tags';

/**
 * Search in the Nexapp TrustIQ handbook.
 *
 * Its index is a file of its own (app/trustiq/search.json/route.ts), so a TrustIQ reader downloads TrustIQ only, and the
 * dialog starts loading it the moment it opens, before the first key is pressed. On top of the full-text match:
 *  - a page whose title holds the words comes first: a search for "vlan" answers with the VLAN pages, not with the
 *    glossary that mentions VLAN in every other line;
 *  - the glossary and the API reference step back unless the words ask for them;
 *  - when the exact words find little, a second pass forgives one typo per word ("swich", "quarentine").
 */
const BASE = ((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/').replace(/\/$/, '');
const FROM = `${BASE}/trustiq/search.json`;

// Enough groups to rank from, few lines under each page so the list stays readable.
const PARAMS = { limit: 160, groupBy: { properties: ['page_id'], maxResult: 3 } };
const MAX_PAGES = 25;
const GLOSSARY_WORDS = new Set(['glossary', 'term', 'terms', 'meaning', 'definition', 'define']);
const STOP = new Set('a an the to of for in on and or how do does i my me is are what which with from by can it this that when where why'.split(' '));

const strict = staticClient({ from: FROM, tag: TRUSTIQ_TAG, search: PARAMS });
const fuzzy = staticClient({ from: FROM, tag: TRUSTIQ_TAG, search: { ...PARAMS, tolerance: 1 } });

const words = (q: string) =>
  q.toLowerCase().split(/[^a-z0-9.]+/).map((w) => w.replace(/^\.+|\.+$/g, '')).filter((w) => w && !STOP.has(w));
const plain = (t: unknown) => (typeof t === 'string' ? t : '').replace(/<\/?mark>/g, '').replace(/[*_`\\]/g, '').toLowerCase();
const tokens = (t: string) => t.split(/[^a-z0-9.]+/).map((w) => w.replace(/^\.+|\.+$/g, '')).filter(Boolean);
// "switch" finds "Switches", and "switches" finds "Switch".
// A word of five letters or more also matches with one letter wrong, missing or extra ("swich" finds "Switches").
function near(a: string, b: string): boolean {
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
const has = (w: string, toks: string[]) =>
  toks.some((t) => t.startsWith(w) || (w.length > 3 && w.startsWith(t) && t.length >= w.length - 2) || near(w, t));

type Group = { page: SortedResult; hits: SortedResult[]; at: number };

function groups(list: SortedResult[]): Group[] {
  const out: Group[] = [];
  for (const r of list) {
    if (r.type === 'page' || out.length === 0) out.push({ page: r, hits: r.type === 'page' ? [] : [r], at: out.length });
    else out[out.length - 1].hits.push(r);
  }
  return out;
}

function score(g: Group, ws: string[]): number {
  if (ws.length === 0) return 0;
  const title = plain(g.page.content);
  const tt = tokens(title);
  const crumbs = tokens((g.page.breadcrumbs ?? []).map(plain).join(' '));
  const inTitle = ws.filter((w) => has(w, tt)).length / ws.length;
  const inCrumbs = ws.filter((w) => has(w, crumbs)).length / ws.length;
  let s = 3 * inTitle + (inTitle === 1 ? 3 : 0) + (title === ws.join(' ') ? 2 : 0) + 0.5 * inCrumbs;
  const url = g.page.url;
  if (url.endsWith('/guides/glossary/') || url.endsWith('/guides/glossary')) s -= ws.some((w) => GLOSSARY_WORDS.has(w)) ? 0 : 1.5;
  // The API reference answers a search that asks for it; otherwise the guides and screens come first.
  if (url.includes('/trustiq/api/') && !ws.includes('api')) s -= 7;
  if (url.includes('/trustiq/reference/')) s -= 0.5;
  return s;
}

function rank(list: SortedResult[], q: string): Group[] {
  const ws = words(q);
  return groups(list)
    .map((g) => ({ g, s: score(g, ws) }))
    .sort((a, b) => b.s - a.s || a.g.at - b.g.at)
    .map((x) => x.g);
}

const flat = (gs: Group[]) => gs.slice(0, MAX_PAGES).flatMap((g) => [g.page, ...g.hits]);

let warming: Promise<unknown> | undefined;

export function trustiqClient() {
  return {
    deps: [FROM],
    /** Start downloading the index without waiting for a key press. */
    warm() {
      warming ??= Promise.resolve(strict.search('nexapp')).catch(() => (warming = undefined));
      return warming;
    },
    async search(q: string): Promise<SortedResult[]> {
      const first = rank(await strict.search(q), q);
      if (first.length >= 3 || q.trim().length < 4) return flat(first);
      // Few exact matches: forgive a typo, and keep what matched exactly on top.
      const seen = new Set(first.map((g) => g.page.url));
      const more = rank(await fuzzy.search(q), q).filter((g) => !seen.has(g.page.url));
      return flat([...first, ...more]);
    },
  };
}
