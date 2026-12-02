/**
 * The Nexapp SSE handbook: one page per console screen, the messages and error codes, and the
 * guides written beside the code.
 *
 * Sources, and nothing else:
 *   - the menu: rbac/nav-definitions.ts, imported as data (nav.ts), with the console's own
 *     visibility rule — what a user cannot see is not documented as if they could;
 *   - each screen: console-manifest.json, what the read-only crawler read on the rendered page
 *     (title, the "?" text, tabs, sections, column names);
 *   - messages and error codes: the console's own catalogues (ClientErrorCodes.tsx,
 *     ConsoleErrorCodes.tsx), the same rows the console's Help page shows;
 *   - guides: the Markdown files config.GUIDES names, copied as they are.
 *
 * A screen with no "?" text gets a visible gap marker, never invented prose. A page whose menu
 * entry disappeared is deleted with the rest of content/sse on every run.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { APP_ROOT as APP_ROOT_DIR, CONSOLE, GUIDES, MANIFEST, NAV_FILE, OUT, SSE, URL_BASE } from './config.ts';
import { access } from 'node:fs/promises';
import { readNav, whoSees, type NavEntry } from './nav.ts';
import type { PageCapture } from './crawl-console.ts';

type Manifest = { capturedFrom: string; capturedAt: string; orgName?: string; pages: PageCapture[] };

const slug = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'page';
/** MDX treats { } < as code and tags; everything we write is text. */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[{}]/g, (c) => '\\' + c).replace(/</g, '&lt;').replace(/>/g, '&gt;');
const yaml = (s: string) => JSON.stringify(s);
const frontmatter = (title: string, description: string) => `---\ntitle: ${yaml(title)}\ndescription: ${yaml(description)}\n---\n\n`;

/** Text the crawler read inside one organisation: its name becomes "your organisation". */
function scrub(text: string | undefined, orgNames: string[]): string | undefined {
  if (!text) return text;
  let t = text;
  for (const n of orgNames) if (n) t = t.split(n).join('your organisation');
  return t.replace(/\s+/g, ' ').trim();
}
const cleanColumn = (c: string) => c.replace(/[▲▼↑↓⇅]/g, '').trim();

function sseVersion(): string {
  try {
    return execFileSync('git', ['-C', SSE, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'source';
  }
}

async function readManifest(): Promise<Manifest> {
  try {
    return JSON.parse(await readFile(MANIFEST, 'utf8')) as Manifest;
  } catch {
    throw new Error(`${MANIFEST} is missing. Read the console first: npm run sse:capture`);
  }
}

/** The body of one screen's page. */
function screenBody(e: NavEntry, cap: PageCapture | undefined, byRoute: Map<string, PageCapture>, orgs: string[]): { md: string; grounded: boolean; summary: string } {
  const L: string[] = [];
  const where = [e.group, e.subHeading, e.label].filter(Boolean).join(' › ');
  const desc = scrub(cap?.description, orgs);
  L.push(`**Where:** ${esc(where)}  `, `**Who sees it:** ${esc(whoSees(e))}`, '');
  // A description shows under the title (front matter); the body does not repeat it.
  if (!desc) {
    L.push(
      '<Callout type="warn" title="No description yet">',
      'This screen has no "?" text in the console yet, so this page lists only what is on it. Nothing here is guessed.',
      '</Callout>',
      '',
    );
  }
  // A screen the menu has but the last capture did not read: a new screen since the capture.
  if (!cap) L.push('<Callout type="info" title="Not read from the console yet">This screen is in the menu but was added after the last capture; the next refresh (scripts/refresh-sse.sh) fills it in.</Callout>', '');
  if (cap?.error) L.push(`<Callout type="info">The screen could not be read on ${esc(cap.error.split(':')[0])}; it is listed from the menu only.</Callout>`, '');
  if (cap && cap.landed !== e.route && !cap.error) L.push(`Opening it shows \`${cap.landed}\`.`, '');

  const tabs = e.selectedRoutes.map((r) => byRoute.get(r)).filter((c): c is PageCapture => !!c && !c.error);
  if (tabs.length) {
    L.push('## Views', '', 'The screen has these views, each a page of its own in the console:', '');
    for (const t of tabs) {
      const td = scrub(t.description, orgs);
      L.push(`- **${esc(scrub(t.title, orgs) ?? t.route)}**${td ? ' — ' + esc(td) : ''}`);
    }
    L.push('');
  }
  const screenTabs = (cap?.tabs ?? []).filter((t) => t.length > 1);
  if (screenTabs.length) L.push('## Tabs', '', screenTabs.map((t) => esc(scrub(t, orgs)!)).join(' · '), '');
  const sections = (cap?.sections ?? []).filter((s) => s.title !== cap?.title);
  if (sections.length) {
    L.push('## On this screen', '');
    for (const s of sections) {
      const help = scrub(s.help, orgs);
      L.push(`- **${esc(scrub(s.title, orgs)!)}**${help ? ' — ' + esc(help) : ''}`);
    }
    L.push('');
  }
  const cols = (cap?.columns ?? []).map(cleanColumn).filter((c) => c && c !== 'Actions');
  if (cols.length) L.push('## Columns', '', cols.map((c) => esc(c)).join(' · '), '');
  const acts = (cap?.actions ?? []).filter((a) => a.length > 1);
  if (acts.length) L.push('## Actions', '', acts.map((a) => `- ${esc(a)}`).join('\n'), '');
  L.push(`<small>Console path: \`${e.route}\`</small>`, '');
  return { md: L.join('\n'), grounded: Boolean(desc), summary: desc ?? `${where}.` };
}

/** A catalogue array from the console source: the literal alone, with the constants it names. */
async function catalogue(file: string, name: string): Promise<{ code: string; [k: string]: string }[]> {
  const src = await readFile(path.join(CONSOLE, 'pages', file), 'utf8');
  const start = src.indexOf(`export const ${name}`);
  if (start < 0) throw new Error(`${name} not found in ${file}`);
  const open = src.indexOf('[', src.indexOf('=', start));
  let depth = 0, end = open;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '[') depth++;
    else if (src[i] === ']' && --depth === 0) { end = i; break; }
  }
  const consts = [...src.matchAll(/^const ([A-Z_]+) = ('(?:[^'\\]|\\.)*');$/gm)];
  const body = src.slice(open, end + 1);
  // ConsoleErrorCodes.tsx builds its rows with row(code, httpStatus, meaning, whatToDo).
  const row = (code: string, httpStatus: number, meaning: string, whatToDo: string) => ({ code, httpStatus, meaning, whatToDo });
  const fn = new Function('row', ...consts.map((c) => c[1]), `return ${body};`);
  const rows = fn(row, ...consts.map((c) => Function(`return ${c[2]}`)()));
  if (!Array.isArray(rows) || !rows.every((r) => typeof r?.code === 'string')) throw new Error(`${name} is not a list of codes`);
  return rows;
}

async function messagesPage(): Promise<string> {
  const client = await catalogue('ClientErrorCodes.tsx', 'CLIENT_ERROR_CODES');
  const consoleCodes = await catalogue('ConsoleErrorCodes.tsx', 'CONSOLE_ERROR_CODES');
  const L = [frontmatter('Messages and error codes', 'What a user or an administrator sees, what it means, and what to do.')];
  L.push('The same rows as **Settings › Messages and error codes** in the console, taken from its source.', '');
  L.push('## In the client', '', 'What a user sees when the client refuses, and what an administrator changes.', '');
  L.push('| Code | The user sees | What to do |', '|---|---|---|');
  for (const r of client) L.push(`| \`${r.code}\` | ${esc(r.userSees ?? '')} | ${esc(r.adminDoes ?? '')} |`);
  L.push('', '## In the console and the API', '', 'The code an administrator sees in a console error, or an API caller gets in `error.code`.', '');
  L.push('| Code | Status | What it means | What to do |', '|---|---|---|---|');
  for (const r of consoleCodes) L.push(`| \`${r.code}\` | ${esc(String(r.httpStatus ?? ''))} | ${esc(r.meaning ?? '')} | ${esc(r.whatToDo ?? '')} |`);
  return L.join('\n') + '\n';
}

async function guidePages(dir: string): Promise<{ slug: string; title: string }[]> {
  const out: { slug: string; title: string }[] = [];
  for (const g of GUIDES) {
    let md: string;
    try {
      md = await readFile(path.join(SSE, g.from), 'utf8');
    } catch {
      console.warn(`  guide missing, skipped: ${g.from}`);
      continue;
    }
    // A Docusaurus page brings its own front matter; ours replaces it.
    md = md.replace(/^---\n[\s\S]*?\n---\n/, '');
    const h1 = md.match(/^#\s+(.+)$/m);
    const title = g.title ?? h1?.[1]?.trim() ?? g.slug;
    if (h1) md = md.replace(h1[0], '');
    const first = md.split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !p.startsWith('#') && !p.startsWith('|') && !p.startsWith('```')) ?? '';
    // Inline HTML comments and bare braces break MDX; the guides are plain Markdown.
    md = md.replace(/<!--[\s\S]*?-->/g, '').replace(/(^|[^`])\{([^}`\n]*)\}/g, '$1\\{$2\\}');
    await writeFile(
      path.join(dir, `${g.slug}.mdx`),
      `${frontmatter(title, first.replace(/[*`_\[\]]/g, '').slice(0, 200))}<small>From \`${g.from}\` in the Nexapp SSE repository.</small>\n\n${md.trim()}\n`,
    );
    out.push({ slug: g.slug, title });
  }
  return out;
}

async function main() {
  // A machine without the Nexapp SSE checkout skips this handbook rather than failing the
  // whole build, and leaves the pages it has alone; scripts/publish.sh refuses to publish a
  // handbook that came out nearly empty, so a missing source never replaces a live one.
  try {
    await access(NAV_FILE);
  } catch {
    console.warn(`sse handbook: SKIPPED — the Nexapp SSE source is not at ${SSE} (set NXS_SRC). content/sse left as it was.`);
    return;
  }
  const nav = await readNav();
  const man = await readManifest();
  const byRoute = new Map(man.pages.map((p) => [p.route, p]));
  const orgs = [man.orgName ?? '', process.env.KB_SSE_ORG_NAME ?? ''].filter(Boolean);

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  let total = 0, grounded = 0;
  const gaps: string[] = [];
  const toc: { section: string; links: { label: string; href: string; path?: string }[] }[] = [];
  const groupDirs: string[] = [];

  for (const g of nav) {
    const gslug = slug(g.label);
    groupDirs.push(gslug);
    const dir = path.join(OUT, gslug);
    await mkdir(dir, { recursive: true });
    const pages: string[] = [];
    const links: { label: string; href: string; path?: string }[] = [];
    const idx = [frontmatter(g.label, `The ${g.label} screens of the Nexapp SSE console.`)];
    let lastSub: string | undefined;
    for (const e of g.entries) {
      const s = slug((e.subHeading ? e.subHeading + '-' : '') + e.label);
      const body = screenBody(e, byRoute.get(e.route), byRoute, orgs);
      await writeFile(path.join(dir, `${s}.mdx`), `${frontmatter(e.label, body.summary)}${body.md}`);
      pages.push(s);
      total++;
      if (body.grounded) grounded++;
      else gaps.push(e.route);
      if (e.subHeading !== lastSub && e.subHeading) idx.push(`## ${esc(e.subHeading)}`, '');
      lastSub = e.subHeading;
      idx.push(`- [${esc(e.label)}](./${s}) — ${esc(body.grounded ? body.summary : 'no description yet')}`);
      links.push({ label: e.label, href: `${URL_BASE}/${gslug}/${s}`, path: [e.subHeading, e.label].filter(Boolean).join(' › ') });
    }
    await writeFile(path.join(dir, 'index.mdx'), idx.join('\n') + '\n');
    await writeFile(path.join(dir, 'meta.json'), JSON.stringify({ title: g.label, pages: ['index', ...pages] }, null, 2) + '\n');
    toc.push({ section: g.label, links });
  }

  // Guides and messages.
  const gdir = path.join(OUT, 'guides');
  await mkdir(gdir, { recursive: true });
  const guides = await guidePages(gdir);
  await writeFile(path.join(gdir, 'messages-and-error-codes.mdx'), await messagesPage());
  await writeFile(
    path.join(gdir, 'meta.json'),
    JSON.stringify({ title: 'Guides', pages: ['messages-and-error-codes', ...guides.map((g) => g.slug)] }, null, 2) + '\n',
  );

  // The front page, in the document-library style the other handbooks use.
  const attr = (v: string) => JSON.stringify(v);
  const version = sseVersion();
  const title = 'Nexapp SSE handbook';
  const desc = 'Every screen in the console: what it is for, who sees it, and what is on it.';
  const F = [
    frontmatter(title, desc),
    `<DocHero title=${attr(title)} description=${attr(desc)} version=${attr(version)} versions={[${attr(version)}]} />`,
    '',
    `Generated from the Nexapp SSE source (the console's menu and its message catalogues) and from the console itself, read on ${man.capturedAt}.`,
    '',
    '<DocStats items={[',
    `  ['console screens', '${total}'],`,
    `  ['with a description', '${grounded}'],`,
    `  ['guides', '${guides.length + 1}'],`,
    `  ['sections', '${toc.length}'],`,
    ']} />',
    '',
    '<DocLookup placeholder="Search the handbook — a screen, a code, a word" />',
    '',
    '## Start here',
    '',
    '<DocGrid>',
    `  <DocCard title="Messages and error codes" href=${attr(URL_BASE + '/guides/messages-and-error-codes')} guide />`,
    ...guides.map((g) => `  <DocCard title=${attr(g.title)} href=${attr(`${URL_BASE}/guides/${g.slug}`)} guide />`),
    '</DocGrid>',
    '',
  ];
  for (const t of toc) {
    F.push(`## ${t.section}`, '', '<DocGrid>');
    for (const l of t.links) F.push(`  <DocCard title=${attr(l.label)} href=${attr(l.href)}${l.path && l.path !== l.label ? ` path=${attr(l.path)}` : ''} />`);
    F.push('</DocGrid>', '');
  }
  await writeFile(path.join(OUT, 'index.mdx'), F.join('\n'));
  await writeFile(path.join(OUT, 'meta.json'), JSON.stringify({ title: 'Nexapp SSE', root: true, pages: ['index', 'guides', ...groupDirs] }, null, 2) + '\n');

  // The console links each screen to its page here: /kb/sse/open/?r=<console route> reads this
  // map (app/sse/open/page.tsx). A screen's views map to the screen's page.
  const routeMap: Record<string, string> = {};
  for (const g of nav) {
    for (const e of g.entries) {
      const url = `${URL_BASE}/${slug(g.label)}/${slug((e.subHeading ? e.subHeading + '-' : '') + e.label)}/`;
      for (const r of [e.route, ...e.selectedRoutes]) routeMap[r] ??= url;
    }
  }
  routeMap['/sase/help/codes'] = `${URL_BASE}/guides/messages-and-error-codes/`;
  await mkdir(path.join(APP_ROOT_DIR, 'public'), { recursive: true });
  await writeFile(path.join(APP_ROOT_DIR, 'public', 'sse-route-map.json'), JSON.stringify(routeMap) + '\n');

  const uncaptured = nav.flatMap((g) => g.entries).filter((e) => !byRoute.has(e.route)).map((e) => e.route);
  if (uncaptured.length) console.log(`  ${uncaptured.length} screen(s) added since the last capture (run sse:capture): ${uncaptured.join(', ')}`);
  console.log(`sse handbook: ${total} screens (${grounded} described, ${gaps.length} gaps), ${guides.length} guides, messages page -> ${path.relative(process.cwd(), OUT)}`);
  if (gaps.length) {
    console.log(`  screens with no "?" text in the console yet:`);
    for (const g of gaps) console.log(`    ${g}`);
  }
}

await main();
