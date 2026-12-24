/**
 * Where the Nexapp 5G router's firmware source lives, and where its handbook is written.
 *
 * Same rule as nexapp-sse/config.ts: an env var, falling back to a sibling checkout, anchored
 * to this file rather than process.cwd().
 *
 *   export FW_SRC=/path/to/NexappOS_5G-Firmware        (the firmware tree's root)
 */
import { existsSync } from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** The docs app's own root: where `content/` is written and `public/` lives. */
export const APP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The firmware tree: its web interface's menu and labels. */
export const FW_SRC = path.resolve(process.env.FW_SRC ?? path.join(APP_ROOT, '..', 'NexappOS_5G-Firmware'));

/** What the menu extractor read from the firmware, committed so a build needs no firmware tree. */
export const MANIFEST = path.join(APP_ROOT, 'nexapp-5g', 'menu-manifest.json');

/** The manual's own text: one folder per chapter, one Markdown file per section. */
/** NEXAPP_5G_MANUAL points at another copy (for trying a change without touching this one). */
export const MANUAL = path.resolve(process.env.NEXAPP_5G_MANUAL ?? path.join(APP_ROOT, 'nexapp-5g', 'manual'));

/** Where the pages are written, and their plain-Markdown twins. */
export const OUT = path.join(APP_ROOT, 'content', '5g-router');
export const MD_OUT = path.join(APP_ROOT, 'public', 'md', '5g-router');

/** Pictures of the router's pages: public/5g-router/img/<chapter>/<section>.png, when taken (inside the manual's own folder, so they ship in its bundle). */
export const IMG = path.join(APP_ROOT, 'public', '5g-router', 'img');

/** URL prefix the handbook is served under (after the site's /kb base path). */
export const URL_BASE = '/5g-router';

/** The product, as the manual names it. */
export const PRODUCT = 'Nexapp 5G Router';
export const MODEL = 'IRX100-5G';

/**
 * Words a customer manual must never contain. The list is private to Nexapp and is not in this
 * repository: it is read from `forbidden.private.ts` beside this file (ask the firmware team for
 * it). Without it the other checks still run, and the generator says this one did not.
 */
export type Forbidden = { re: RegExp; why: string };
const PRIVATE = path.join(APP_ROOT, 'nexapp-5g', 'forbidden.private.ts');
export const FORBIDDEN: Forbidden[] = existsSync(PRIVATE)
  ? ((await import(pathToFileURL(PRIVATE).href)) as { FORBIDDEN: Forbidden[] }).FORBIDDEN
  : [];
if (!FORBIDDEN.length) console.warn('5g: WARNING: forbidden.private.ts is missing: the check for internal names did NOT run.');
