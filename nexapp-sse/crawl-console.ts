/**
 * Read the Nexapp SSE console as a user sees it, and change nothing.
 *
 * Why the rendered page and not the source: a page's explanation lives in several shapes
 * (a PageFrame `sub`, a table's own head, text folded behind the heading's "?"), and the
 * console folds it into a Help button's `data-tip` at render time. The rendered page has it
 * in one place. The MENU still comes from source (nav.ts); this only fills in each page.
 *
 * What it reads on each screen: the title and "?" text, views, tabs, parts, column names and
 * their hover text, the toolbar's buttons, the items in a row's ⋮ menu, and the fields of the
 * screen's "Add …" form. To read the last two it opens the menu or the form and closes it
 * again — it never fills, ticks or submits anything — and, so that holds even by accident,
 * its browser refuses every request that could change something (any POST, PUT, PATCH or
 * DELETE other than the sign-in session's own). It never reads table rows.
 *
 * Screenshots are taken after a privacy pass (see `privacy`), compressed to WebP and written to
 * public/img/sse/ (gitignored).
 *
 *   export KB_SSE_URL=https://console.example.com/sse      (the console's base, ends in /sse)
 *   export KB_SSE_USER=<an administrator>
 *   export KB_SSE_PASSWORD=<password>                      (never committed)
 *   export KB_SSE_ORG=<organisation id>                    (optional: read pages inside one)
 *   npm run sse:capture
 *
 *   KB_SSE_SHOTS=0                          read without photographing
 *   KB_SSE_ONLY=/sase/users,/sase/devices   re-read just these; keep the rest of the last capture
 */
import { chromium, type Locator, type Page } from 'playwright';
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import * as path from 'node:path';
import { APP_ROOT, MANIFEST } from './config.ts';
import { readNav, readSubPages, ACCOUNT_PAGES } from './nav.ts';

export interface FormField {
  label: string;
  /** text, password, number, choice, tick box, on/off, long text */
  kind: string;
  required: boolean;
  placeholder?: string;
  help?: string;
  /** For a set of radio buttons: the choices' own labels. */
  choices?: string[];
}

export interface AddForm {
  /** The button that opens it, as it reads. */
  opener: string;
  /** The form's own heading. */
  title?: string;
  fields: FormField[];
  /** The buttons at the foot of the form, in order. */
  buttons: string[];
  /** The form's screenshot, under public/img/sse/. */
  shot?: string;
  /** True when the button opened a page of its own rather than a panel. */
  ownPage?: boolean;
}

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
  /** A column's or a button's own hover text (title, data-tip, aria-description), when it has one. */
  columnTips?: Record<string, string>;
  actionTips?: Record<string, string>;
  /** What a row's ⋮ menu offers (read from the first row; the row itself is not read). */
  rowActions?: string[];
  addForm?: AddForm;
  /** The screenshot, under public/img/sse/, when one was taken. */
  shot?: string;
  /** The line under the title (a p, .sub or div.sub), beside the "?" text in description. */
  subtitle?: string;
  /** A page inside a menu entry's screen (nav.ts readSubPages): the entry's route and the page's component. */
  parent?: string;
  component?: string;
  /** The signed-in person's own page (My profile, Get the client…). */
  account?: boolean;
  /** The screen opened on an error (a crash, "could not be loaded", "Page not found"). */
  failed?: boolean;
  error?: string;
}

/** The parts of the console every screen shares: the sign-in pages and the header bar. */
export interface ShellCapture {
  signIn?: { heading?: string; texts: string[]; fields: string[]; buttons: string[]; shot?: string; passwordShot?: string; anotherWayShot?: string };
  /** The other public screens (forgotten password, recovery, a new organisation…): route -> picture. */
  publicShots?: Record<string, string>;
  header?: { items: { name: string; tip?: string }[]; shot?: string };
}

export interface Manifest {
  capturedFrom: string;
  capturedAt: string;
  orgName?: string;
  shell?: ShellCapture;
  pages: PageCapture[];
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
    // The line under the title, kept apart from the tip: the generator chooses (a tip can be a
    // side note, a subtitle can carry a live count).
    const sub = text(head?.parentElement?.querySelector(':scope > p, :scope > .sub, :scope > div.sub, p, .sub')) || undefined;
    const failed = /Something went wrong|could not be loaded|Page not found|Cannot access '/.test(main.textContent ?? '');
    const sections = [...main.querySelectorAll('h2, h3')]
      // A heading inside a list item, a card or a table row is a record's own name, not a
      // part of the screen.
      .filter((h) => !h.closest('li, [role="listitem"], article, tbody, [role="row"], [class*="card" i]'))
      .map((h) => {
        const box = h.closest('.nx-headtip') ?? h.parentElement;
        const help = box?.querySelector('[data-tip]')?.getAttribute('data-tip') ?? undefined;
        return { title: text(h), help: help || undefined };
      })
      .filter((s) => s.title && s.title.length < 100);
    const seen = new Set<string>();
    const ths = [...main.querySelectorAll('thead th')];
    const btns = [...main.querySelectorAll('.fw__frameacts button, [role="toolbar"] button, .ov-tbl__acts button, .ct__acts button')];
    const name = (b: Element) => b.getAttribute('aria-label') || text(b);
    const tipOf = (el: Element) =>
      (
        el.getAttribute('title') ||
        el.getAttribute('data-tip') ||
        el.getAttribute('aria-description') ||
        el.querySelector('[data-tip]')?.getAttribute('data-tip') ||
        el.querySelector('[title]')?.getAttribute('title') ||
        ''
      )
        .replace(/\s+/g, ' ')
        .trim();
    return {
      title: text(h1) || undefined,
      description: tip || sub,
      subtitle: sub && sub !== tip ? sub : undefined,
      failed: failed || undefined,
      tabs: uniq([...main.querySelectorAll('[role="tab"]')].map(text)),
      sections: sections.filter((s) => (seen.has(s.title) ? false : (seen.add(s.title), true))),
      columns: uniq(ths.map(text)),
      // Header and toolbar buttons only: their names say what the page can do.
      actions: uniq(btns.map(name)),
      columnTips: Object.fromEntries(ths.map((th) => [text(th), tipOf(th)]).filter(([k, v]) => k && v && v !== k)),
      actionTips: Object.fromEntries(btns.map((b) => [name(b), tipOf(b)]).filter(([k, v]) => k && v && v !== k)),
    };
  });
}

/**
 * Make what is on screen safe to photograph. Strictly visual: it changes this browser tab,
 * never what the console stores.
 *
 *  - the organisation's name and every email address become neutral words;
 *  - table rows, list rows and filled-in field values are blurred, so no record is legible;
 *  - the header's account chip is blurred (it names the person signed in).
 */
async function privacy(page: Page, orgName: string): Promise<void> {
  await page.evaluate(([org, names]) => {
    const EMAIL = /[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
    // Every record name the organisation's own lists hold (users, apps, gateways, policies,
    // tags), as whole words: a graph label, a KPI card or a toggle names one as easily as a row.
    const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const NAMES = (names as string[]).length ? new RegExp(`(?<![\\w@.-])(?:${(names as string[]).map(esc).join('|')})(?![\\w-])`, 'gi') : null;
    const swap = (t: string) => {
      let s = t.replace(EMAIL, (m, d: string) => (/^(example\.(com|org|net)|acme\.(com|org))$/i.test(d) ? m : 'user@example.com'));
      if (org) s = s.split(org as string).join('Your organisation');
      if (NAMES) s = s.replace(NAMES, 'example');
      return s;
    };
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const v = n.nodeValue ?? '';
      // A development build tags its version "local"; a reader's console does not.
      const w = v.trim() === 'local' ? '' : swap(v);
      if (w !== v) n.nodeValue = w;
    }
    for (const el of document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')) {
      if (el.value) el.value = swap(el.value);
    }
    for (const el of document.querySelectorAll<HTMLSelectElement>('select')) {
      for (const o of el.options) o.textContent = swap(o.textContent ?? '');
    }
    if (document.getElementById('kb-privacy')) return;
    const st = document.createElement('style');
    st.id = 'kb-privacy';
    st.textContent = `
      main tbody td, main [role="row"] [role="cell"], main [role="gridcell"],
      main input:not([type=checkbox]):not([type=radio]):not(:placeholder-shown), main textarea, main select,
      [role="dialog"] input:not([type=checkbox]):not([type=radio]):not(:placeholder-shown), [role="dialog"] textarea,
      main li, main dd, main code, main pre,
      header [aria-haspopup="menu"], header [data-testid*="user"], header [data-testid*="account"] {
        filter: blur(7px) !important;
      }
      main tbody td :is(button, [role="switch"], input[type=checkbox]) { filter: none !important; }
      *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }`;
    document.head.appendChild(st);
  }, [orgName, NAMES] as const);
  await page.waitForTimeout(250);
}

/** A screenshot, compressed: 1280 px wide at most, WebP. */
async function save(buf: Buffer, file: string): Promise<void> {
  await sharp(buf).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 72 }).toFile(path.join(SHOTS, file));
}

/** What a row's ⋮ menu offers, read from the first row and closed again. */
async function readRowMenu(page: Page): Promise<string[] | undefined> {
  const row = page.locator('main tbody tr').first();
  if (!(await row.count())) return undefined;
  const btn = row.locator('button[aria-haspopup="menu"], button[aria-label*="action" i], button[aria-label*="more" i]').last();
  if (!(await btn.count()) || !(await btn.isVisible())) return undefined;
  await btn.click({ timeout: 4000 });
  await page.waitForTimeout(500);
  const items = await page
    .locator('[role="menu"] [role="menuitem"], [role="menu"] [role="menuitemcheckbox"]')
    .evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const out = [...new Set(items.filter((x) => x && x.length < 60))];
  return out.length ? out : undefined;
}

/** Buttons that open a form for a new record. Nothing else on a screen is ever clicked. */
const OPENS_A_FORM = /^\+?\s*(Add|Create|New|Enrol|Enroll|Invite|Register)\b/i;

/** The fields of a form, read from its container (a panel, a dialog, or a page of its own). */
async function readFields(box: Locator): Promise<{ title?: string; fields: FormField[]; buttons: string[] }> {
  return box.evaluate((root) => {
    const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const visible = (el: Element) => (el as HTMLElement).offsetParent !== null || el.getAttribute('role') === 'switch';
    const labelOf = (el: Element): string => {
      const aria = el.getAttribute('aria-label');
      if (aria) return aria;
      const by = el.getAttribute('aria-labelledby');
      if (by) return by.split(/\s+/).map((id) => text(document.getElementById(id))).join(' ');
      const id = el.id;
      if (id) {
        const l = root.querySelector(`label[for="${CSS.escape(id)}"]`);
        if (l) return text(l);
      }
      const wrap = el.closest('label');
      if (wrap) return text(wrap);
      const field = el.closest('[class*="field" i], [class*="row" i], [class*="group" i]');
      const l = field?.querySelector('label, [class*="label" i]');
      return l ? text(l) : '';
    };
    const fields: { label: string; kind: string; required: boolean; placeholder?: string; help?: string; choices?: string[] }[] = [];
    const seen = new Set<string>();
    const radios = new Map<string, string[]>();
    for (const el of root.querySelectorAll('input, select, textarea, [role="switch"], [role="combobox"]')) {
      const input = el as HTMLInputElement;
      if (input.type === 'hidden' || input.type === 'file' || !visible(el)) continue;
      // A control in a table row belongs to that row's record (its label names it), not to the form.
      if (el.closest('tbody, [role="row"], [role="grid"]')) continue;
      if (input.type === 'radio') {
        const g = input.name || 'choice';
        radios.set(g, [...(radios.get(g) ?? []), labelOf(el)]);
        continue;
      }
      let label = labelOf(el).replace(/\s*\*\s*$/, '').trim();
      if (!label || label.length > 80 || seen.has(label)) continue;
      seen.add(label);
      const role = el.getAttribute('role');
      const kind =
        role === 'switch' ? 'on/off'
        : el.tagName === 'SELECT' || role === 'combobox' ? 'choice'
        : el.tagName === 'TEXTAREA' ? 'long text'
        : input.type === 'checkbox' ? 'tick box'
        : input.type === 'password' ? 'password'
        : input.type === 'number' ? 'number'
        : input.type === 'email' ? 'email address'
        : 'text';
      const help = (el.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .map((id) => text(document.getElementById(id)))
        .filter(Boolean)
        .join(' ');
      fields.push({
        label,
        kind,
        required: input.required || el.getAttribute('aria-required') === 'true' || /\*\s*$/.test(labelOf(el)),
        placeholder: input.placeholder || undefined,
        help: help || undefined,
      });
    }
    for (const [, choices] of radios) {
      const group = choices.filter(Boolean);
      if (group.length) fields.push({ label: 'Choose one', kind: 'choice', required: false, choices: group });
    }
    const heading = root.querySelector('h1, h2, h3, [class*="title" i]');
    const buttons = [...root.querySelectorAll('footer button, [class*="foot" i] button, [class*="actions" i] button, button[type="submit"]')]
      .map((b) => b.getAttribute('aria-label') || text(b))
      .filter((b) => b && b.length < 40);
    return { title: text(heading) || undefined, fields, buttons: [...new Set(buttons)] };
  });
}

/** Open the screen's "Add …" form, read it, photograph it, and close it without saving. */
async function readAddForm(page: Page, route: string, orgName: string, shotBase: string): Promise<AddForm | undefined> {
  const opener = page
    .locator('main button:visible')
    .filter({ hasText: OPENS_A_FORM })
    .filter({ hasNot: page.locator('[aria-haspopup="menu"]') });
  let btn: Locator | undefined;
  for (let i = 0; i < Math.min(await opener.count(), 6); i++) {
    const b = opener.nth(i);
    const inTable = await b.evaluate((el) => !!el.closest('tbody, [role="dialog"]'));
    const name = ((await b.getAttribute('aria-label')) || (await b.innerText())).replace(/\s+/g, ' ').trim();
    if (!inTable && OPENS_A_FORM.test(name)) {
      btn = b;
      break;
    }
  }
  if (!btn) return undefined;
  const openerName = ((await btn.getAttribute('aria-label')) || (await btn.innerText())).replace(/\s+/g, ' ').trim();
  const before = new URL(page.url()).pathname;
  await btn.click({ timeout: 5000 });
  await page.waitForTimeout(1200);

  // A panel may add a query to the address (?add=1); only a new PATH is a page of its own.
  const now = new URL(page.url()).pathname;
  const ownPage = now !== before;
  // A button that opened another screen of the menu (a list, not a form) is not this screen's form.
  if (ownPage && allRoutes.includes(now.replace(/^\/sse/, ''))) {
    await page.goto(consoleBase + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
    return undefined;
  }
  const dialog = page.locator('[role="dialog"]:visible, [aria-modal="true"]:visible').last();
  const box = ownPage ? page.locator('main').first() : (await dialog.count()) ? dialog : undefined;
  let form: AddForm | undefined;
  if (box) {
    const read = await readFields(box);
    form = { opener: openerName, ...read, ownPage: ownPage || undefined };
    if (takeShots && read.fields.length) {
      await privacy(page, orgName);
      form.shot = `${shotBase}--add.webp`;
      await save(await (ownPage ? page.screenshot() : box.screenshot()), form.shot);
    }
  }
  // Close it: Escape, then Cancel/Close, then reload — nothing was filled in, nothing is saved.
  if (ownPage) {
    await page.goto(consoleBase + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  } else {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    if (await dialog.isVisible().catch(() => false)) {
      const close = dialog.getByRole('button', { name: /^(Cancel|Close)$/i }).first();
      if (await close.count()) await close.click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(400);
    }
    if (await dialog.isVisible().catch(() => false)) await page.reload({ waitUntil: 'domcontentloaded' });
  }
  return form && (form.fields.length || form.title) ? form : undefined;
}

const base = need('KB_SSE_URL').replace(/\/$/, '');
const user = need('KB_SSE_USER');
const password = need('KB_SSE_PASSWORD');
const org = process.env.KB_SSE_ORG ?? '';

/** Screenshots: captured, not authored (gitignored), and only ever taken after the privacy pass. */
const SHOTS = path.join(APP_ROOT, 'public', 'img', 'sse');
const shotBaseOf = (route: string) => (process.env.KB_SSE_EDITION === 'sse' ? 'sse--' : '') + route.replace(/^\/+/, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
const takeShots = process.env.KB_SSE_SHOTS !== '0';
const only = (process.env.KB_SSE_ONLY ?? '').split(',').map((r) => r.trim()).filter(Boolean);

// Which edition's screens to read (nav.ts). A ZTNA console (the default build) shows the ZTNA
// edition; to read the SSE edition's own screens, point KB_SSE_URL at a console built with
// VITE_CONSOLE_SCOPE=full and set KB_SSE_EDITION=sse. KB_SSE_SSE_ONLY=1 then reads just the
// screens a ZTNA console does not show, and keeps every other screen as the last capture has it.
const edition = process.env.KB_SSE_EDITION === 'sse' ? 'sse' : 'ztna';
// The SSE edition is read from a console with SSE switched on and kept apart, so a screen both
// editions have is described and pictured as each console shows it.
const MANIFEST_OUT = edition === 'sse' ? MANIFEST.replace(/\.json$/, '.sse.json') : MANIFEST;
const nav = await readNav(edition);
const allRoutes = [...new Set(nav.flatMap((g) => g.entries.flatMap((e) => [e.route, ...e.selectedRoutes])))];
if (process.env.KB_SSE_SSE_ONLY === '1') {
  for (const e of nav.flatMap((g) => g.entries)) if (e.sseOnly) only.push(e.route, ...e.selectedRoutes);
}
const routes = only.length ? allRoutes.filter((r) => only.includes(r)) : allRoutes;
if (takeShots) {
  await mkdir(SHOTS, { recursive: true });
  // Captured, never committed: the directory ignores itself (the shared .gitignore has no SSE lines).
  await writeFile(path.join(SHOTS, '.gitignore'), '*\n');
}

// Record names for the privacy pass: empty on the public sign-in pages, filled once signed in (below).
let NAMES: string[] = [];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const shell: ShellCapture = {};

// The sign-in pages, before signing in: public, so nothing on them is anyone's data.
// The other public screens, photographed before signing in: nothing on them is anyone's data.
// Only opened and photographed; nothing is typed into them or sent.
const PUBLIC_SCREENS: [string, string][] = [
  ['/sase/forgot-password', 'shell-forgot-password.webp'],
  ['/sase/reset-password', 'shell-reset-password.webp'],
  ['/sase/recover', 'shell-recover.webp'],
  ['/sase/create-organization', 'shell-create-organisation.webp'],
  ['/sase/directory-password', 'shell-directory-password.webp'],
  ['/sase/terms', 'shell-terms.webp'],
];
if (takeShots) {
  for (const [route, shot] of PUBLIC_SCREENS) {
    await page.goto(`${base}${route}`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(1000);
    await privacy(page, '');
    await save(await page.screenshot(), shot);
    (shell.publicShots ??= {})[route] = shot;
  }
}

await page.goto(`${base}/login`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
await page.waitForTimeout(1200);
shell.signIn = await page.evaluate(() => {
  const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  return {
    heading: text(document.querySelector('h1, h2')) || undefined,
    texts: [...new Set([...document.querySelectorAll('h1, h2, h3, p')].map(text).filter((t) => t && t.length < 200))].slice(0, 12),
    fields: [...document.querySelectorAll('input:not([type=hidden])')].map((i) => i.getAttribute('aria-label') || (i as HTMLInputElement).placeholder || (i as HTMLInputElement).name).filter(Boolean) as string[],
    buttons: [...new Set([...document.querySelectorAll('button, a[role="button"]')].map((b) => text(b)).filter((t) => t && t.length < 40))],
  };
});
if (takeShots) {
  shell.signIn.shot = 'shell-sign-in.webp';
  await save(await page.screenshot(), shell.signIn.shot);
}

// Sign in. A sign-in on auth.<domain> hands the session to console.<domain>, so wait for the
// console's own address and read every page there.
await page.fill('[data-testid="login-username"]', user);
await page.click('[data-testid="login-next"]');
await page.waitForSelector('[data-testid="login-password"]', { timeout: 20000 });
if (takeShots) {
  await privacy(page, '');
  shell.signIn.passwordShot = 'shell-sign-in-password.webp';
  await save(await page.screenshot(), shell.signIn.passwordShot);
  // "Sign in another way" only lists the other ways; none of them is chosen. Then back to the
  // password step by starting again.
  const another = page.getByText(/^Sign in another way$/).first();
  if (await another.count()) {
    await another.click();
    await page.waitForTimeout(800);
    await privacy(page, '');
    shell.signIn.anotherWayShot = 'shell-sign-in-another-way.webp';
    await save(await page.screenshot(), shell.signIn.anotherWayShot);
    await page.goto(`${base}/login`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.fill('[data-testid="login-username"]', user);
    await page.click('[data-testid="login-next"]');
    await page.waitForSelector('[data-testid="login-password"]', { timeout: 20000 });
  }
}
await page.fill('[data-testid="login-password"]', password);
await ((await page.$('[data-testid="login-submit"]')) ?? (await page.$('[data-testid="login-next"]')))!.click();
await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 45000 });
await page
  .waitForURL((u) => u.hostname.startsWith('console.') && !u.pathname.includes('/handoff'), { timeout: 60000 })
  .catch(() => page.waitForURL((u) => !u.pathname.includes('/handoff'), { timeout: 30000 }).catch(() => {}));
const consoleBase = `${new URL(page.url()).origin}/sse`;

// From here on nothing may change: every request that could write is refused in the browser,
// except the sign-in session keeping itself alive. Refusals are listed at the end.
const refused = new Set<string>();
await ctx.route('**/*', (route) => {
  const r = route.request();
  const m = r.method();
  if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return route.continue();
  const u = new URL(r.url());
  if (m === 'POST' && /authenticate|refresh|token|current-api-session|\/session/i.test(u.pathname)) return route.continue();
  refused.add(`${m} ${u.pathname}`);
  return route.abort('blockedbyclient');
});

if (org) {
  await page.evaluate((id) => {
    const k = 'instaaccess.settings';
    const s = JSON.parse(localStorage.getItem(k) || '{}');
    s.activeTenant = id;
    s.activeTenantSession = s.session && s.session.id;
    localStorage.setItem(k, JSON.stringify(s));
  }, org);
}

// The organisation's display name, read once from the header's organisation picker, so it can
// be turned into "your organisation" (no customer name reaches the handbook).
let orgName = '';
await page.goto(consoleBase + '/sase/users', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(2500);
if (org) {
  orgName = await page
    .$eval('header select', (el) => (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim() ?? '')
    .catch(() => '');
}
// The header bar every screen shares.
shell.header = {
  items: await page.evaluate(() => {
    const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const head = document.querySelector('header');
    if (!head) return [];
    // Named controls only (aria-label or title): a control's visible text can be a person's
    // name (the account button) or a list of organisations (the picker), and is never read.
    return [...head.querySelectorAll('button, select, a, [role="button"]')]
      .map((el) => ({ name: el.getAttribute('aria-label') || el.getAttribute('title') || '', tip: el.getAttribute('data-tip') || undefined }))
      .filter((x) => x.name && x.name.length < 60 && !/@/.test(x.name));
  }),
};
if (takeShots) {
  await privacy(page, orgName);
  shell.header.shot = 'shell-header.webp';
  await save(await page.locator('header').first().screenshot(), shell.header.shot);
}

// Record names, for the privacy pass and the text: read once from the organisation's own lists
// with read-only GETs, kept in memory and never written. Words that are also the console's own
// (a menu label, "admin", "Default") are left out, so headings and labels stay as they are.
let SESSION = '';
NAMES = await (async () => {
  let token = '';
  const grab = (req: import('playwright').Request) => {
    const t = req.headers()['zt-session'];
    if (t) token = t;
  };
  page.on('request', grab);
  await page.goto(consoleBase + '/sase/users', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
  page.off('request', grab);
  if (!token) {
    console.warn('privacy: no session seen; record names cannot be listed, so nothing is written');
    process.exit(3);
  }
  SESSION = token;
  const origin = new URL(consoleBase).origin;
  const LISTS = ['identities', 'services', 'edge-routers', 'service-policies', 'edge-router-policies', 'service-edge-router-policies', 'posture-checks', 'configs', 'auth-policies', 'external-jwt-signers', 'gateway-groups', 'address-objects', 'device-tags', 'server-groups', 'site-groups', 'tag-groups', 'tenants'];
  const found = new Set<string>();
  const KEYS = /^(name|displayName|label|hostname|username|email|roleAttributes|tags|groups|department|slug|subdomain|shortName|code)$/;
  const walk = (v: unknown, key = '') => {
    if (Array.isArray(v)) return v.forEach((x) => walk(x, key));
    if (v && typeof v === 'object') return Object.entries(v as Record<string, unknown>).forEach(([k, x]) => walk(x, k));
    if (typeof v === 'string' && KEYS.test(key)) found.add(v.replace(/^#/, '').trim());
  };
  for (const l of LISTS) {
    const res = await ctx.request
      .get(`${origin}/edge/management/v1/${l}?limit=500`, { headers: { 'zt-session': token, ...(org ? { 'x-tenant-override': org } : {}) } })
      .catch(() => null);
    if (res?.ok()) walk(await res.json().catch(() => ({})));
  }
  const UI = new Set(nav.flatMap((g) => [g.label, ...g.entries.map((e) => e.label)]).map((x) => x.toLowerCase()));
  const COMMON = new Set(['nexapp', 'nexapp sse', 'nexapp technologies', 'instaaccess', 'instaroute', 'trustiq', 'nexapp trustiq', 'admin', 'administrator', 'default', 'all', 'everyone', 'none', 'user', 'users', 'windows', 'linux', 'macos', 'android', 'ios', 'true', 'false', 'yes', 'no', 'on', 'off', 'any', 'public', 'private', 'internal', 'external', 'local', 'test']);
  const names = [...found].filter((n) => n.length >= 3 && !UI.has(n.toLowerCase()) && !COMMON.has(n.toLowerCase()) && !/^[0-9a-f-]{20,}$/i.test(n));
  names.sort((a, b) => b.length - a.length);
  console.log(`privacy: ${names.length} record names to keep out (not written)`);
  return names;
})();

const pages: PageCapture[] = [];

/** The organisation's name never reaches disk: it becomes "your organisation" before writing. */
/** Record names out of the text: a field, section or tab that names one is dropped, and the
 *  name in an action or a description becomes an ellipsis. Then the organisation and addresses. */
function withoutNames(list: PageCapture[]): PageCapture[] {
  if (!NAMES.length) return list;
  const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![\\w@.-])(?:${NAMES.map(esc).join('|')})(?![\\w-])`, 'i');
  const reG = new RegExp(re.source, 'gi');
  const has = (t?: string) => Boolean(t && re.test(t));
  const blank = (t?: string) => (t ? t.replace(reG, '…') : t);
  return list.map((p) => ({
    ...p,
    title: blank(p.title),
    description: blank(p.description),
    subtitle: blank(p.subtitle),
    tabs: p.tabs.filter((t) => !has(t)),
    sections: p.sections.filter((x) => !has(x.title)).map((x) => ({ ...x, help: blank(x.help) })),
    actions: p.actions.filter((a) => !has(a)),
    rowActions: p.rowActions?.map((a) => blank(a)!),
    addForm: p.addForm && {
      ...p.addForm,
      title: blank(p.addForm.title),
      fields: p.addForm.fields.filter((f) => !has(f.label)).map((f) => ({ ...f, placeholder: blank(f.placeholder), help: blank(f.help), choices: f.choices?.filter((c) => !has(c)) })),
    },
  }));
}

function scrubbed<T>(v: T, name: string): T {
  // Every email address becomes user@example.com; the organisation's name, in any case,
  // becomes "your organisation" (and in an address or domain, "example").
  let s = JSON.stringify(v).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, 'user@example.com');
  if (name) {
    const n = JSON.stringify(name).slice(1, -1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp(`${n}(?=\\.[a-z]{2,})`, 'gi'), 'example').replace(new RegExp(n, 'gi'), 'your organisation');
  }
  return JSON.parse(s);
}
for (const route of routes) {
  const rec: PageCapture = { route, landed: route, tabs: [], sections: [], columns: [], actions: [] };
  try {
    await page.goto(consoleBase + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1200);
    rec.landed = new URL(page.url()).pathname.replace(/^\/sse/, '');
    Object.assign(rec, await readPage(page));
    // A screen that sent us elsewhere is not this screen: nothing more is read or pictured.
    if (rec.landed === route && !rec.failed) {
      if (takeShots) {
        await privacy(page, orgName);
        rec.shot = `${shotBaseOf(route)}.webp`;
        await save(await page.screenshot(), rec.shot);
      }
      rec.rowActions = await readRowMenu(page).catch(() => undefined);
      rec.addForm = await readAddForm(page, route, orgName, shotBaseOf(route)).catch(() => undefined);
    }
  } catch (e) {
    rec.error = (e as Error).message.split('\n')[0];
  }
  pages.push(rec);
  if (rec.landed.includes('/handoff') || rec.landed.includes('/login')) throw new Error(`signed out while reading ${route} (landed on ${rec.landed}); nothing written`);
  const extra = [rec.rowActions?.length ? `row menu ${rec.rowActions.length}` : '', rec.addForm ? `form ${rec.addForm.fields.length} fields` : ''].filter(Boolean).join(', ');
  console.log(`${rec.error ? 'ERR ' : rec.description ? 'ok  ' : 'gap '} ${route}${rec.landed !== route ? ' -> ' + rec.landed : ''}  ${rec.title ?? ''}${extra ? '  (' + extra + ')' : ''}`);
  await page.waitForTimeout(600); // the API's rate limit is per signed-in person
}
// The pages inside the screens: a record's own page (opened with the first record's id, read with
// a GET like the rest), create and test pages, views behind a button; then the person's own pages.
// Read and photographed the same way; a create page's form is read where it stands.
const ID_LIST: Record<string, string> = {
  '/sase/users/:id': 'identities?limit=5&filter=' + encodeURIComponent('type != "Router"'),
  '/sase/hosts/:id': 'services?limit=5',
  '/sase/hosts/simple/:id': 'services?limit=5',
  '/sase/hosts/configs/:id': 'configs?limit=5',
  '/sase/hosts/config-types/:id': 'config-types?limit=5',
  '/sase/hosts/terminators/:id': 'terminators?limit=5',
  '/sase/networks/:id': 'edge-routers?limit=5',
  '/sase/networks/transit/:id': 'transit-routers?limit=5',
  '/sase/policies/:id': 'service-policies?limit=5',
  '/sase/policies/router/:id': 'edge-router-policies?limit=5',
  '/sase/policies/service-router/:id': 'service-edge-router-policies?limit=5',
  '/sase/posture/:id': 'posture-checks?limit=5',
  '/sase/auth/jwt-signers/:id': 'external-jwt-signers?limit=5',
  '/sase/auth/jwt-signers/:id/test': 'external-jwt-signers?limit=5',
  '/sase/auth/policies/:id': 'auth-policies?limit=5',
  '/sase/auth/certificates/:id': 'cas?limit=5',
  '/sase/sessions/:id': 'sessions?limit=5',
  '/sase/api-sessions/:id': 'api-sessions?limit=5',
  '/sase/tenants/:id': 'tenants?limit=5',
  '/sase/staged-enables/:id': 'staged-enables?limit=5',
};
async function firstId(list: string): Promise<string | undefined> {
  const res = await ctx.request
    .get(`${new URL(consoleBase).origin}/edge/management/v1/${list}`, { headers: { 'zt-session': SESSION, ...(org ? { 'x-tenant-override': org } : {}) } })
    .catch(() => null);
  if (!res?.ok()) return undefined;
  const body = (await res.json().catch(() => ({}))) as { data?: { id?: string }[] };
  return Array.isArray(body.data) ? body.data.find((x) => x?.id)?.id : undefined;
}
const subs = (await readSubPages(nav)).filter((sp) => !sp.parent.sseOnly || edition === 'sse');
const extra: { route: string; parent?: string; component?: string; account?: boolean }[] = [
  ...subs.map((sp) => ({ route: sp.route, parent: sp.parent.route, component: sp.component })),
  ...ACCOUNT_PAGES.map((a) => ({ route: a.route, account: true })),
];
for (const x of extra) {
  if (only.length && !only.includes(x.route)) continue;
  const rec: PageCapture = { route: x.route, landed: x.route, tabs: [], sections: [], columns: [], actions: [], parent: x.parent, component: x.component, account: x.account };
  try {
    let at = x.route;
    if (at.includes('/:')) {
      const list = ID_LIST[x.route];
      const id = list ? await firstId(list) : undefined;
      if (!id) {
        rec.error = 'no record to open';
        pages.push(rec);
        console.log(`skip ${x.route}  (no record to open)`);
        continue;
      }
      at = at.replace(/:[A-Za-z]+/g, encodeURIComponent(id));
    }
    await page.goto(consoleBase + at, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const landed = new URL(page.url()).pathname.replace(/^\/sse/, '');
    rec.landed = landed === at ? x.route : landed;
    Object.assign(rec, await readPage(page));
    // A record's own page is titled with the record (a person's name, an organisation's) and its
    // line under the title describes that record: neither is kept, and the title is blurred in the
    // picture. The manual names such a page by its kind ("User details").
    const ownRecord = x.route.includes('/:');
    if (ownRecord) {
      rec.title = undefined;
      rec.description = undefined;
      rec.subtitle = undefined;
    }
    if (rec.landed === x.route && !rec.failed) {
      if (takeShots) {
        await privacy(page, orgName);
        if (ownRecord) await page.addStyleTag({ content: 'main h1, main h1 ~ *:not(nav):not([role=tablist]), main [class*="avatar" i], main [class*="__av"], main [class*="initials" i] { filter: blur(7px) !important; }' }).catch(() => {});
        rec.shot = `${shotBaseOf(x.route.replace(/:[A-Za-z]+/g, 'id'))}.webp`;
        await save(await page.screenshot(), rec.shot);
      }
      rec.rowActions = await readRowMenu(page).catch(() => undefined);
      if (/Create|Test/.test(x.component ?? '')) {
        const f = await readFields(page.locator('main')).catch(() => undefined);
        if (f?.fields.length) rec.addForm = { opener: '', title: rec.title, fields: f.fields, buttons: f.buttons, ownPage: true };
      } else {
        rec.addForm = await readAddForm(page, x.route, orgName, shotBaseOf(x.route.replace(/:[A-Za-z]+/g, 'id'))).catch(() => undefined);
      }
    }
  } catch (e) {
    rec.error = (e as Error).message.split('\n')[0];
  }
  pages.push(rec);
  if (rec.landed.includes('/handoff') || rec.landed.includes('/login')) throw new Error(`signed out while reading ${x.route}; nothing written`);
  console.log(`${rec.error ? 'ERR ' : rec.description ? 'ok  ' : 'gap '} ${x.route}${rec.landed !== x.route ? ' -> ' + rec.landed : ''}  ${rec.title ?? ''}  [${x.account ? 'account' : 'in ' + x.parent}]`);
  await page.waitForTimeout(600);
}
await browser.close();

// A trial run of a few screens keeps every other screen as the last full capture left it.
let all = pages;
let prevShell: ShellCapture | undefined;
if (only.length) {
  const prev = JSON.parse(await readFile(MANIFEST_OUT, 'utf8').catch(() => '{"pages":[]}')) as Manifest;
  prevShell = prev.shell;
  const fresh = new Map(pages.map((p) => [p.route, p]));
  all = [...new Set([...allRoutes, ...prev.pages.map((p) => p.route), ...pages.map((p) => p.route)])]
    .map((r) => fresh.get(r) ?? prev.pages.find((p) => p.route === r))
    .filter((p): p is PageCapture => !!p);
}
const out: Manifest = {
  capturedFrom: new URL(consoleBase).host,
  capturedAt: new Date().toISOString().slice(0, 10),
  shell: only.length && prevShell ? prevShell : shell,
  pages: all,
};
out.pages = withoutNames(out.pages);
await writeFile(MANIFEST_OUT, JSON.stringify(scrubbed(out, orgName), null, 1) + '\n');
console.log(`\n${pages.length} pages -> ${MANIFEST}`);
if (refused.size) console.log(`refused (would have changed something): ${[...refused].join(', ')}`);
