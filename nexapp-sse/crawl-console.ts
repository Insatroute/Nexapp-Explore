/**
 * Read the Nexapp SSE console as a user sees it — strictly read-only.
 *
 * Why the rendered page and not the source: a page's explanation lives in several shapes
 * (a PageFrame `sub`, a table's own head, text folded behind the heading's "?"), and the
 * console folds it into a Help button's `data-tip` at render time. The rendered page has it
 * in one place. The MENU still comes from source (nav.ts); this only fills in each page.
 *
 * It navigates and reads. It never clicks a control, so it cannot create, change or delete
 * anything. It never reads table rows: only column names, so no customer data is captured.
 *
 *   export KB_SSE_URL=https://console.example.com/sse      (the console's base, ends in /sse)
 *   export KB_SSE_USER=<an administrator>
 *   export KB_SSE_PASSWORD=<password>                      (never committed)
 *   export KB_SSE_ORG=<organisation id>                    (optional: read pages inside one)
 *   npm run sse:capture
 */
import { chromium, type Page } from 'playwright';
import { writeFile } from 'node:fs/promises';
import { MANIFEST } from './config.ts';
import { readNav } from './nav.ts';

export interface PageCapture {
  route: string;
  /** Where the console actually landed (a redirect shows here). */
  landed: string;
  title?: string;
  description?: string;
  tabs: string[];
  sections: { title: string; help?: string }[];
  columns: string[];
  actions: string[];
  error?: string;
}

function need(name: string): string {
  const v = process.env[name];
  if (!v) {
    console.error(`Set ${name} first (see the top of nexapp-sse/crawl-console.ts).`);
    process.exit(2);
  }
  return v;
}

/** Everything is read inside the page, in one pass, with no clicks. */
async function readPage(page: Page): Promise<Omit<PageCapture, 'route' | 'landed' | 'error'>> {
  return page.evaluate(() => {
    const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const uniq = (xs: string[]) => [...new Set(xs.filter((x) => x && x.length < 120))];
    const main = document.querySelector('main') ?? document.body;
    const h1 = main.querySelector('h1');
    const head = h1?.closest('.nx-headtip') ?? h1?.parentElement;
    const tip = head?.querySelector('[data-tip]')?.getAttribute('data-tip') ?? undefined;
    const sub = !tip ? text(head?.parentElement?.querySelector('p')) || undefined : undefined;
    const sections = [...main.querySelectorAll('h2, h3')]
      .map((h) => {
        const box = h.closest('.nx-headtip') ?? h.parentElement;
        const help = box?.querySelector('[data-tip]')?.getAttribute('data-tip') ?? undefined;
        return { title: text(h), help: help || undefined };
      })
      .filter((s) => s.title && s.title.length < 100);
    const seen = new Set<string>();
    return {
      title: text(h1) || undefined,
      description: tip || sub,
      tabs: uniq([...main.querySelectorAll('[role="tab"]')].map(text)),
      sections: sections.filter((s) => (seen.has(s.title) ? false : (seen.add(s.title), true))),
      columns: uniq([...main.querySelectorAll('thead th')].map(text)),
      // Header and toolbar buttons only: their names say what the page can do.
      actions: uniq(
        [...main.querySelectorAll('.fw__frameacts button, [role="toolbar"] button, .ov-tbl__acts button, .ct__acts button')]
          .map((b) => b.getAttribute('aria-label') || text(b)),
      ),
    };
  });
}

const base = need('KB_SSE_URL').replace(/\/$/, '');
const user = need('KB_SSE_USER');
const password = need('KB_SSE_PASSWORD');
const org = process.env.KB_SSE_ORG ?? '';

const nav = await readNav();
const routes = [...new Set(nav.flatMap((g) => g.entries.flatMap((e) => [e.route, ...e.selectedRoutes])))];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

// Sign in. A sign-in on auth.<domain> hands the session to console.<domain>, so wait for the
// console's own address and read every page there.
await page.goto(`${base}/login`, { waitUntil: 'domcontentloaded' });
await page.fill('[data-testid="login-username"]', user);
await page.click('[data-testid="login-next"]');
await page.waitForSelector('[data-testid="login-password"]', { timeout: 20000 });
await page.fill('[data-testid="login-password"]', password);
await ((await page.$('[data-testid="login-submit"]')) ?? (await page.$('[data-testid="login-next"]')))!.click();
await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 45000 });
await page
  .waitForURL((u) => u.hostname.startsWith('console.') && !u.pathname.includes('/handoff'), { timeout: 60000 })
  .catch(() => page.waitForURL((u) => !u.pathname.includes('/handoff'), { timeout: 30000 }).catch(() => {}));
const consoleBase = `${new URL(page.url()).origin}/sse`;
if (org) {
  await page.evaluate((id) => {
    const k = 'instaaccess.settings';
    const s = JSON.parse(localStorage.getItem(k) || '{}');
    s.activeTenant = id;
    s.activeTenantSession = s.session && s.session.id;
    localStorage.setItem(k, JSON.stringify(s));
  }, org);
}

// The organisation's display name, read once from the header's organisation picker, so the
// generator can turn it into "your organisation" (no customer name reaches the handbook).
let orgName = '';
if (org) {
  await page.goto(consoleBase + '/sase/users', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(2500);
  orgName = await page
    .$eval('header select', (el) => (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim() ?? '')
    .catch(() => '');
}

const pages: PageCapture[] = [];

/** The organisation's name never reaches disk: it becomes "your organisation" before writing. */
function scrubbed(list: PageCapture[], name: string): PageCapture[] {
  if (!name) return list;
  return JSON.parse(JSON.stringify(list).split(JSON.stringify(name).slice(1, -1)).join('your organisation'));
}
for (const route of routes) {
  const rec: PageCapture = { route, landed: route, tabs: [], sections: [], columns: [], actions: [] };
  try {
    await page.goto(consoleBase + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1200);
    rec.landed = new URL(page.url()).pathname.replace(/^\/sse/, '');
    Object.assign(rec, await readPage(page));
  } catch (e) {
    rec.error = (e as Error).message.split('\n')[0];
  }
  pages.push(rec);
  if (rec.landed.includes('/handoff') || rec.landed.includes('/login')) throw new Error(`signed out while reading ${route} (landed on ${rec.landed}); nothing written`);
  console.log(`${rec.error ? 'ERR ' : rec.description ? 'ok  ' : 'gap '} ${route}${rec.landed !== route ? ' -> ' + rec.landed : ''}  ${rec.title ?? ''}`);
  await page.waitForTimeout(600); // the API's rate limit is per signed-in person
}
await browser.close();

await writeFile(
  MANIFEST,
  JSON.stringify({ capturedFrom: new URL(consoleBase).host, capturedAt: new Date().toISOString().slice(0, 10), pages: scrubbed(pages, orgName) }, null, 1) + '\n',
);
console.log(`\n${pages.length} pages -> ${MANIFEST}`);
