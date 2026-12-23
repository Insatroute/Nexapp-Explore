/**
 * The Nexapp Controller handbook's contents, numbered and given chapter icons the way the TrustIQ and SSE manuals show
 * theirs ("3 Dashboard", "3.2 Controller Health"), plus what the layout and the cover read from it: the "Filter by name"
 * list, Quick help, the chapter tiles and the cover's figures.
 *
 * The generator (nexapp-controller/) writes plain titles; numbering by position here keeps it out of every page's
 * frontmatter, so a chapter the console gains renumbers the rest on the next build with nothing else to change.
 */
import { readFileSync, statSync } from 'node:fs';
import * as path from 'node:path';
import { createElement, Fragment, type ReactNode } from 'react';
import type * as PageTree from 'fumadocs-core/page-tree';
import { controllerSource } from '@/lib/source';
import { CHAPTER_ICONS, type ChapterTile } from '@/components/controller-manual';
import type { FilterPage, QuickLink } from '@/components/controller-kb';

const HOME = '/controller';

/** A contents name as text (a numbered name is an element: the number span, then the name). */
export function textOf(v: unknown): string {
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map(textOf).filter(Boolean).join(' ');
  if (v && typeof v === 'object' && 'props' in v) return textOf((v as { props: { children?: unknown } }).props.children);
  return '';
}
const plainName = (n: { name?: unknown }) => textOf(n.name).replace(/\s+/g, ' ').trim();

/** The first page a node leads to: a page's own address, or a folder's index or first page. */
function firstUrl(n: PageTree.Node): string | null {
  if (n.type === 'page') return n.url;
  if (n.type !== 'folder') return null;
  if (n.index) return n.index.url;
  for (const c of n.children) {
    const u = firstUrl(c);
    if (u) return u;
  }
  return null;
}
/** "dashboard" for anything under /controller/dashboard/: the chapter's name in CHAPTER_ICONS. */
const chapterKey = (url: string | null) => (url ?? '').replace(/^\/controller\/?/, '').split('/')[0] ?? '';

function countPages(n: PageTree.Node): number {
  if (n.type === 'page') return 1;
  if (n.type !== 'folder') return 0;
  return (n.index ? 1 : 0) + n.children.reduce((s, c) => s + countPages(c), 0);
}

function numbered(n: string, name: ReactNode): ReactNode {
  return createElement(Fragment, null, createElement('span', { className: 'nc-num' }, n), name);
}

/** The front page of the handbook: the cover, listed as TrustIQ lists its own. */
const isHome = (n: PageTree.Node) => n.type === 'page' && n.url.replace(/\/$/, '') === HOME;

type Chapter = { n: number; node: PageTree.Node; name: string; url: string; pages: number };

let cache: { tree: PageTree.Root; chapters: Chapter[] } | null = null;

function build(): { tree: PageTree.Root; chapters: Chapter[] } {
  if (cache) return cache;
  const src = controllerSource.getPageTree();
  const chapters: Chapter[] = [];
  let i = 0;
  const children = src.children.map((node): PageTree.Node => {
    if (node.type === 'separator') return node;
    const I = CHAPTER_ICONS[chapterKey(firstUrl(node))];
    const icon = I ? createElement(I) : node.icon;
    if (isHome(node)) return { ...node, name: 'Introduction and contents', icon: createElement(CHAPTER_ICONS['']) };
    const n = ++i;
    chapters.push({ n, node, name: plainName(node), url: firstUrl(node) ?? HOME, pages: countPages(node) });
    if (node.type === 'page') return { ...node, name: numbered(String(n), node.name), icon };
    // sections inside a chapter: n.1, n.2 … (deeper levels keep their plain names)
    let j = 0;
    const kids = node.children.map((c): PageTree.Node =>
      c.type === 'separator' ? c : { ...c, name: numbered(`${n}.${++j}`, c.name) },
    );
    return { ...node, name: numbered(String(n), node.name), icon, children: kids };
  });
  cache = { tree: { ...src, children }, chapters };
  return cache;
}

/** The contents as the sidebar and breadcrumb show them. */
export const controllerTree = (): PageTree.Root => build().tree;

/** "3 Dashboard" for a page's chapter, with that chapter's first page, for the sticky bar. */
export function chapterOf(url: string): { name: string | null; url: string | null } {
  const has = (n: PageTree.Node): boolean =>
    n.type === 'page' ? n.url === url : n.type === 'folder' ? n.index?.url === url || n.children.some(has) : false;
  const c = build().chapters.find((ch) => ch.node.type === 'folder' && has(ch.node));
  return c ? { name: `${c.n} ${c.name}`, url: c.url } : { name: null, url: null };
}

/** Every page with the chapter it sits in, for "Filter by name". */
export function filterPages(): FilterPage[] {
  const out: FilterPage[] = [];
  const walk = (nodes: PageTree.Node[], chapter: string) => {
    for (const n of nodes) {
      if (n.type === 'page') out.push({ title: plainName(n) || n.url, url: n.url, chapter });
      else if (n.type === 'folder') {
        if (n.index) out.push({ title: plainName(n) || n.index.url, url: n.index.url, chapter });
        walk(n.children, chapter);
      }
    }
  };
  for (const c of build().chapters) {
    if (c.node.type === 'page') out.push({ title: c.name, url: c.url, chapter: '' });
    else walk([c.node], c.name);
  }
  return out;
}

/* Quick help: the pages most readers need first. A page that does not exist is left out, so it never links nowhere. */
const QUICK: [string, string][] = [
  ['setting-up-a-site', 'Setting up a site'],
  ['registering-a-device', 'Registering a device'],
  ['network/devices', 'Devices'],
  ['configuration/templates', 'Templates'],
];
export function quickLinks(): QuickLink[] {
  return QUICK.flatMap(([slug, label]) => {
    const page = controllerSource.getPage(slug.split('/'));
    return page ? [{ label, url: page.url }] : [];
  });
}

/** Every page address under a node. */
function pageUrls(n: PageTree.Node): string[] {
  if (n.type === 'page') return [n.url];
  if (n.type !== 'folder') return [];
  return [...(n.index ? [n.index.url] : []), ...n.children.flatMap(pageUrls)];
}

/** When a chapter last changed: the newest source file among its pages (ISO), or undefined when none can be read. */
function chapterUpdated(node: PageTree.Node): string | undefined {
  const files = new Map(controllerSource.getPages().map((p) => [p.url, p.absolutePath]));
  let newest = 0;
  for (const url of pageUrls(node)) {
    const file = files.get(url);
    if (!file) continue;
    try {
      newest = Math.max(newest, statSync(file).mtimeMs);
    } catch {
      /* a page without a readable file just does not count */
    }
  }
  return newest ? new Date(newest).toISOString() : undefined;
}

/** The chapter tiles on the cover: number, title, icon, section count and when it last changed. */
export function chapterTiles(): ChapterTile[] {
  return build().chapters.map((c) => {
    const updated = chapterUpdated(c.node);
    return {
      n: c.n,
      title: c.name,
      href: c.url,
      meta: `${c.pages} ${c.pages === 1 ? 'section' : 'sections'}`,
      icon: chapterKey(c.url),
      count: c.pages,
      ...(updated ? { updated } : {}),
    };
  });
}

/**
 * What the generator wrote on the front page (nexapp-controller/generate-console-reference.ts emitIndex): the console
 * version, the PDF and the screen counts. Read from the generated file so the cover never states a figure of its own.
 */
export function coverFacts(): { version: string | null; pdf: { href: string; pages: number; size: string } | null; screens: string | null; shots: string | null } {
  let mdx = '';
  try {
    mdx = readFileSync(path.join(process.cwd(), 'content', 'controller', 'index.mdx'), 'utf8');
  } catch {
    return { version: null, pdf: null, screens: null, shots: null };
  }
  const version = /<DocHero[^>]*\bversion="([^"]+)"/.exec(mdx)?.[1] ?? null;
  const p = /pdf=\{\{ href: "([^"]+)", pages: (\d+), size: "([^"]+)" \}\}/.exec(mdx);
  const stat = (label: string) => new RegExp(`\\['${label}', '([^']+)'\\]`).exec(mdx)?.[1] ?? null;
  return {
    version,
    pdf: p ? { href: p[1], pages: Number(p[2]), size: p[3] } : null,
    screens: stat('console screens'),
    shots: stat('screenshots'),
  };
}

/** Sections in the whole handbook (every page but the cover). */
export const sectionCount = () => build().chapters.reduce((s, c) => s + c.pages, 0);
