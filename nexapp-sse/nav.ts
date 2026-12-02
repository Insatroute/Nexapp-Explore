/**
 * The console's menu, exactly as a user sees it, in each of the console's two editions.
 *
 *   ztna  what a ZTNA console shows (the default build, and a ZTNA-only plan): no screen
 *         under a section rbac/console-scope.ts lists as HIDDEN or NOT_READY (unless it is
 *         KEPT), and no group or item flagged `sse`;
 *   sse   what a full build shows to an organisation whose plan holds SSE: every shipped
 *         screen.
 * In both, `soon` and `devOnly` items never ship.
 *
 * nav-definitions.ts is plain data (it imports types only), so it is IMPORTED, not parsed.
 * console-scope.ts is not (it reads the build's environment), so its three path lists are
 * read from its source; each must be found and non-empty, or this throws rather than
 * quietly documenting a different menu from the one the console shows.
 */
import { readFile } from 'node:fs/promises';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CONSOLE, NAV_FILE, requireSse } from './config.ts';

export type Edition = 'ztna' | 'sse';
export const EDITIONS: Edition[] = ['ztna', 'sse'];

export interface NavEntry {
  group: string;
  /** The line under the group in the sidebar (e.g. "Alarms"), when there is one. */
  subHeading?: string;
  label: string;
  route: string;
  /** Other routes the same entry stays highlighted on: its tabs. */
  selectedRoutes: string[];
  /** Who sees the entry, in the console's words. */
  visibleWhen?: string;
  fullAdmin: boolean;
  soon: boolean;
  /** Shown only in the SSE edition. */
  sseOnly: boolean;
  /** Roles shown the entry besides the ones its visibleWhen names. */
  alsoRoles: string[];
}

export interface NavGroupOut {
  label: string;
  entries: NavEntry[];
}

/** One `const NAME: readonly string[] = [ '…', … ];` list from console-scope.ts. */
function pathList(src: string, name: string): string[] {
  const m = new RegExp(`const ${name}: readonly string\\[\\] = \\[([\\s\\S]*?)\\];`).exec(src);
  if (!m) throw new Error(`console-scope.ts no longer has the list ${name}; nav.ts must follow the console's scope rule`);
  const body = m[1].replace(/\/\/.*$/gm, '');
  const out = [...body.matchAll(/'([^']+)'/g)].map((x) => x[1]);
  if (!out.length && name !== 'KEPT') throw new Error(`console-scope.ts list ${name} is empty`);
  return out;
}

const under = (p: string, section: string) => p === section || p.startsWith(`${section}/`);

/** The console's routeInScope() for a ZTNA build. */
async function ztnaScope(): Promise<(route: string) => boolean> {
  const src = await readFile(path.join(path.dirname(NAV_FILE), 'console-scope.ts'), 'utf8');
  const hidden = pathList(src, 'HIDDEN');
  const notReady = pathList(src, 'NOT_READY');
  const kept = pathList(src, 'KEPT');
  return (route) => {
    const p = route.split(/[?#]/)[0].replace(/\/+$/, '');
    if (kept.some((s) => under(p, s))) return true;
    if (notReady.some((s) => under(p, s))) return false;
    return !hidden.some((s) => under(p, s));
  };
}

export async function readNav(edition: Edition = 'ztna'): Promise<NavGroupOut[]> {
  await requireSse();
  const mod = await import(pathToFileURL(NAV_FILE).href);
  const groups = mod.NAV_GROUPS as any[];
  if (!Array.isArray(groups) || groups.length === 0) throw new Error(`NAV_GROUPS in ${NAV_FILE} is not a list`);
  const inZtna = await ztnaScope();
  const out: NavGroupOut[] = [];
  for (const g of groups) {
    const entries: NavEntry[] = [];
    for (const it of g.items ?? []) {
      if (it.soon || it.devOnly) continue;
      if (typeof it.label !== 'string' || typeof it.route !== 'string') throw new Error(`a menu item in "${g.label}" has no label or route`);
      const route = it.route.split('?')[0];
      const sseOnly = Boolean(g.sse || it.sse) || !inZtna(route);
      if (edition === 'ztna' && sseOnly) continue;
      entries.push({
        group: g.label,
        subHeading: it.subHeading,
        label: it.label,
        route,
        selectedRoutes: (it.selectedRoutes ?? [])
          .map((r: string) => r.split('?')[0])
          .filter((r: string) => r !== route && (edition === 'sse' || inZtna(r))),
        visibleWhen: it.visibleWhen,
        fullAdmin: Boolean(it.fullAdmin),
        soon: false,
        sseOnly,
        alsoRoles: Array.isArray(it.alsoRoles) ? it.alsoRoles : [],
      });
    }
    if (entries.length) out.push({ label: g.label, entries });
  }
  return out;
}

/** In the console's words, who sees a menu entry. */
export function whoSees(e: NavEntry): string {
  const base = whoSeesBase(e);
  return e.alsoRoles.length ? `${base.replace(/\.$/, '')}, and ${e.alsoRoles.map((r) => r.replace(/-/g, ' ')).join(', ')}.` : base;
}

function whoSeesBase(e: NavEntry): string {
  switch (e.visibleWhen) {
    case 'super-admin-only':
      return 'Platform administrators only.';
    case 'tenant-admin-only':
      return e.fullAdmin ? 'Organisation administrators with full rights.' : 'Organisation administrators.';
    case 'admin-or-user':
      return 'Administrators and users.';
    case undefined:
      return e.fullAdmin ? 'Administrators with full rights.' : 'Every administrator.';
    default:
      return `Shown when: ${e.visibleWhen}.`;
  }
}

/**
 * The pages inside a menu entry's screen that the menu never names: a record's own page
 * (/sase/users/:id), a create or test page, and views reached from a button
 * (/sase/policies/simulate). Read from the console's router (app/router.tsx), so a page added
 * there is picked up without a list here. Each belongs to the entry whose routes are the longest
 * prefix of its address; redirects and pages a menu entry already names are left out.
 */
export interface SubPage {
  route: string;
  component: string;
  parent: NavEntry;
}

export async function readSubPages(nav: NavGroupOut[]): Promise<SubPage[]> {
  const src = await readFile(path.join(CONSOLE, 'app', 'router.tsx'), 'utf8');
  const found = new Map<string, string>();
  for (const m of src.matchAll(/path:\s*'([^']+)',\s*(?:\n\s*)?element:\s*\(?\s*(?:<Suspense[^>]*>\s*)?<([A-Z][A-Za-z0-9]+)/g)) {
    const route = m[1].startsWith('/') ? m[1] : `/${m[1]}`;
    if (m[2] !== 'Navigate' && !found.has(route)) found.set(route, m[2]);
  }
  const entries = nav.flatMap((g) => g.entries);
  const named = new Set(entries.flatMap((e) => [e.route, ...e.selectedRoutes]));
  const out: SubPage[] = [];
  const seenComponent = new Set<string>();
  // An address without an id first, so a page reachable both ways is read the simpler way.
  const ordered = [...found].sort((a, b) => Number(a[0].includes(':')) - Number(b[0].includes(':')));
  for (const [route, component] of ordered) {
    if (named.has(route) || !route.startsWith('/sase/')) continue;
    let parent: NavEntry | undefined;
    let best = 0;
    for (const e of entries)
      for (const r of [e.route, ...e.selectedRoutes])
        if (route.startsWith(`${r}/`) && r.length > best) {
          best = r.length;
          parent = e;
        }
    if (!parent) continue;
    // The same page under two addresses (/sase/staged-enable/:id and /sase/staged-enables/:id): once.
    const key = `${parent.route} ${component}`;
    if (seenComponent.has(key)) continue;
    seenComponent.add(key);
    out.push({ route, component, parent });
  }
  return out;
}

/** The signed-in person's own pages, outside the menu: My profile, the client download… */
export const ACCOUNT_PAGES: { route: string; title: string }[] = [
  { route: '/sase/profile', title: 'My profile' },
  { route: '/sase/trust', title: 'Trust and security' },
  { route: '/sase/download', title: 'Get the client' },
  { route: '/guest-requests', title: 'Guest requests' },
  { route: '/sase/whats-new', title: "What's new" },
];

// `node nexapp-sse/nav.ts [ztna|sse]` prints the menu as the generator sees it.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const ed = (process.argv[2] === 'sse' ? 'sse' : 'ztna') as Edition;
  let n = 0;
  for (const g of await readNav(ed)) {
    console.log(g.label);
    for (const e of g.entries) {
      n++;
      console.log(`  ${e.subHeading ? e.subHeading + ' › ' : ''}${e.label}  ${e.route}${e.selectedRoutes.length ? '  (+' + e.selectedRoutes.length + ' views)' : ''}${e.sseOnly ? '  [SSE]' : ''}  [${whoSees(e)}]`);
    }
  }
  console.log(`\n${ed}: ${n} screens`);
}
