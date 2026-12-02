/**
 * Where the Nexapp SSE source lives, and where its handbook is written.
 *
 * Same rule as nexapp-controller/config.ts: an env var, falling back to a sibling checkout,
 * anchored to this file rather than process.cwd(), and a wrong path fails loudly with the
 * path it tried.
 *
 *   export NXS_SRC=/path/to/Nexapp-SSE        (the repository root)
 */
import * as path from 'node:path';
import { access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/** The docs app's own root: where `content/` is written and `public/` lives. */
export const APP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The Nexapp SSE repository root. */
export const SSE = path.resolve(process.env.NXS_SRC ?? path.join(APP_ROOT, '..', 'Nexapp-SSE'));

/** The React console: the menu, its visibility rules and the pages. */
export const CONSOLE = path.join(SSE, 'Instaaccess', 'instaaccess-console', 'projects', 'console-react', 'src');
/** The console's menu, a plain-data module (it imports types only). */
export const NAV_FILE = path.join(CONSOLE, 'rbac', 'nav-definitions.ts');
/** The REST API specs the controller is generated from (Swagger 2.0). */
export const EDGE_API = path.join(SSE, 'Instaaccess', 'edge-api');
/** Hand-written controller routes, each with a one-line summary (catalogued by a test). */
export const HAND_ROUTES = path.join(SSE, 'Instaaccess', 'instaaccess', 'controller', 'internal', 'routes', 'hand_routes.json');

/** What the read-only crawler saw, committed so a build needs no console and no credentials. */
export const MANIFEST = path.join(APP_ROOT, 'nexapp-sse', 'console-manifest.json');

/** Where the SSE pages are written: a THIRD docs root, beside SDWAN Lite's and the controller's. */
export const OUT = path.join(APP_ROOT, 'content', 'sse');

/** URL prefix the SSE handbook is served under. */
export const URL_BASE = '/sse';

/** Guides written beside the code, brought in as they are (path in the SSE repo -> page). */
export const GUIDES: { from: string; slug: string; title?: string }[] = [
  { from: 'docs/client/windows-client-troubleshooting.md', slug: 'windows-client-troubleshooting' },
  { from: 'docs/client/windows-client-edr-exclusions.md', slug: 'windows-client-edr-exclusions' },
  { from: 'Instaaccess/instaaccess-doc/docusaurus/docs/reference/windows-client-registry-keys.md', slug: 'windows-client-registry-keys' },
  { from: 'deploy/browser-access/EVERY-ORGANISATION.md', slug: 'browser-access-for-every-organisation' },
];

export async function requireSse(): Promise<void> {
  try {
    await access(NAV_FILE);
  } catch {
    throw new Error(
      `Nexapp SSE source not found.\n` +
        `  Looked for: ${NAV_FILE}\n` +
        `  Set NXS_SRC to your checkout of Nexapp-SSE (the repository root):\n` +
        `      export NXS_SRC=/path/to/Nexapp-SSE`,
    );
  }
}
