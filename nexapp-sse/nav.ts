/**
 * The console's menu, exactly as a user sees it.
 *
 * nav-definitions.ts is plain data (it imports types only), so it is IMPORTED, not parsed:
 * nothing here pattern-matches source text. The visibility rule is the console's own
 * (rbac/nav-visibility.ts): a group or item marked `sse` is hidden while the console shows
 * ZTNA, and `devOnly` items never ship. If the module stops being plain data the import
 * throws, rather than quietly returning a partial menu.
 */
import { pathToFileURL } from 'node:url';
import { NAV_FILE, requireSse } from './config.ts';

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
}

export interface NavGroupOut {
  label: string;
  entries: NavEntry[];
}

export async function readNav(): Promise<NavGroupOut[]> {
  await requireSse();
  const mod = await import(pathToFileURL(NAV_FILE).href);
  const groups = mod.NAV_GROUPS as any[];
  if (!Array.isArray(groups) || groups.length === 0) throw new Error(`NAV_GROUPS in ${NAV_FILE} is not a list`);
  const out: NavGroupOut[] = [];
  for (const g of groups) {
    if (g.sse) continue;
    const entries: NavEntry[] = [];
    for (const it of g.items ?? []) {
      if (it.sse || it.devOnly) continue;
      if (typeof it.label !== 'string' || typeof it.route !== 'string') throw new Error(`a menu item in "${g.label}" has no label or route`);
      entries.push({
        group: g.label,
        subHeading: it.subHeading,
        label: it.label,
        route: it.route.split('?')[0],
        selectedRoutes: (it.selectedRoutes ?? []).map((r: string) => r.split('?')[0]).filter((r: string) => r !== it.route),
        visibleWhen: it.visibleWhen,
        fullAdmin: Boolean(it.fullAdmin),
        soon: Boolean(it.soon),
      });
    }
    if (entries.length) out.push({ label: g.label, entries });
  }
  return out;
}

/** In the console's words, who sees a menu entry. */
export function whoSees(e: NavEntry): string {
  switch (e.visibleWhen) {
    case 'super-admin-only':
      return 'Platform administrators only.';
    case 'tenant-admin-only':
      return e.fullAdmin ? 'Organisation administrators with full rights.' : 'Organisation administrators.';
    case undefined:
      return e.fullAdmin ? 'Administrators with full rights.' : 'Every administrator.';
    default:
      return `Shown when: ${e.visibleWhen}.`;
  }
}

// `node nexapp-sse/nav.ts` prints the menu as the generator sees it.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  for (const g of await readNav()) {
    console.log(g.label);
    for (const e of g.entries) console.log(`  ${e.subHeading ? e.subHeading + ' › ' : ''}${e.label}  ${e.route}${e.selectedRoutes.length ? '  (+' + e.selectedRoutes.length + ' tabs)' : ''}  [${whoSees(e)}]`);
  }
}
