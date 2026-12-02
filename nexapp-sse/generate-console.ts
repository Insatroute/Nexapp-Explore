/**
 * The Nexapp SSE User Manual: generated, never hand-edited, laid out like the SDWAN Lite
 * console's own manual (owner, 2 Dec).
 *
 *   1  Introduction            what the manual covers, its conventions
 *   2  Getting started         signing in, the console at a glance
 *   3… the console's menus     one chapter per menu group, sub-headings as sidebar groups,
 *                              one section per screen
 *   …  Roles and permissions   who sees which screen
 *   …  Troubleshooting         the message catalogues and the client's troubleshooting guide
 *   …  Guides                  the longer guides written beside the code
 *
 * Every screen's section has the same parts, in the same order: Overview, What you can do,
 * Views, Parts of the screen, Columns, Row actions, Adding …, Who can use it, Related screens.
 * A part with nothing to say is left out, never filled with prose nobody checked.
 *
 * Sources, and nothing else:
 *   - the menu: rbac/nav-definitions.ts, imported as data (nav.ts), with the console's own
 *     visibility rule — what a user cannot see is not documented as if they could;
 *   - each screen: console-manifest.json, what the crawler read on the rendered console
 *     (title, "?" text, views, tabs, parts, columns, buttons, a row's menu, the Add form);
 *   - messages and error codes: the console's own catalogues (ClientErrorCodes.tsx,
 *     ConsoleErrorCodes.tsx), the same rows the console's Help page shows;
 *   - guides: the Markdown files config.GUIDES names, copied as they are.
 *
 * Each page also gets a plain-Markdown twin under public/md/ (the page actions read it).
 */
import { access, copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { APP_ROOT as APP_ROOT_DIR, CONSOLE, GUIDES, MANIFEST, NAV_FILE, OUT, SSE, URL_BASE } from './config.ts';
import { ACCOUNT_PAGES, EDITIONS, readNav, whoSees, type Edition, type NavEntry, type NavGroupOut } from './nav.ts';
import type { AddForm, Manifest, PageCapture } from './crawl-console.ts';

const slug = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'page';
/** MDX treats { } < as code and tags; everything we write is text. */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[{}]/g, (c) => '\\' + c).replace(/</g, '&lt;').replace(/>/g, '&gt;');
const yaml = (s: string) => JSON.stringify(s);
/** A JSX attribute value: always an expression, so any character survives. */
const jsx = (v: unknown) => `{${JSON.stringify(v)}}`;
/** A Markdown table cell. */
const cell = (s: string) => esc(s).replace(/\|/g, '\\|');
const cleanColumn = (c: string) => c.replace(/[▲▼↑↓⇅]/g, '').trim();
const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** Text the crawler read inside one organisation: its name becomes "your organisation". */
function scrub(text: string | undefined, orgNames: string[]): string | undefined {
  if (!text) return text;
  let t = text;
  for (const n of orgNames) if (n) t = t.split(n).join('your organisation');
  return t.replace(/\s+/g, ' ').trim();
}

function sseVersion(): string {
  try {
    return execFileSync('git', ['-C', SSE, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'source';
  }
}

function consoleVersion(): string {
  let v = '';
  try {
    const rel = path.relative(SSE, path.join(CONSOLE, '..', 'package.json')).replace(/\\/g, '/');
    v = JSON.parse(execFileSync('git', ['-C', SSE, 'show', `HEAD:${rel}`], { encoding: 'utf8' })).version ?? '';
  } catch {
    /* the version is a courtesy; the hash still identifies the source */
  }
  return [v, `(${sseVersion()})`].filter(Boolean).join(' ');
}

/** The day a file in the Nexapp SSE repository last changed, from its history. */
function lastCommitDay(rel: string): string | undefined {
  try {
    return execFileSync('git', ['-C', SSE, 'log', '-1', '--format=%cs', '--', rel], { encoding: 'utf8' }).trim() || undefined;
  } catch {
    return undefined;
  }
}

const longDate = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

async function readManifest(): Promise<Manifest> {
  try {
    return JSON.parse(await readFile(MANIFEST, 'utf8')) as Manifest;
  } catch {
    throw new Error(`${MANIFEST} is missing. Read the console first: npm run sse:capture`);
  }
}

// --- where things are written ----------------------------------------------------------

const MD_ROOT = path.join(APP_ROOT_DIR, 'public', 'md');

/**
 * The console has two editions (nav.ts): ZTNA, what a ZTNA console shows, and SSE, the full
 * product. Each is written as its own Fumadocs root folder, content/sse/<edition>, which the
 * sidebar shows as a tab. CUR is the edition being written.
 */
const EDITION_TITLE: Record<Edition, string> = { ztna: 'ZTNA', sse: 'SSE' };
const EDITION_ICON: Record<Edition, string> = { ztna: 'Lock', sse: 'Cloud' };
const EDITION_LEDE: Record<Edition, string> = {
  ztna: 'What a ZTNA console shows: private access to your applications for your users and their devices, the policies that decide it, the network that carries it, and its logs.',
  sse: 'The full Nexapp SSE console: everything in the ZTNA edition, plus web security, cloud apps and data protection, threat protection and the policy engine that spans them.',
};
const CUR = { ed: 'ztna' as Edition, out: OUT, base: URL_BASE };
const SHOT_DIR = path.join(APP_ROOT_DIR, 'public', 'img', 'sse');
const mdUrl = (rel: string) => `/md${CUR.base}/${rel}.md`;
const pageUrl = (rel: string) => `${CUR.base}/${rel.replace(/\/index$/, '')}`;

type Kind = 'cover' | 'chapter' | 'screen' | 'guide' | 'topic';

/** A page of the manual: its MDX for the site and its plain-Markdown twin. */
async function writePage(rel: string, p: { title: string; description: string; kind: Kind; updated?: string; mdx: string; md: string }) {
  const file = path.join(CUR.out, `${rel}.mdx`);
  await mkdir(path.dirname(file), { recursive: true });
  const fm = [
    '---',
    `title: ${yaml(p.title)}`,
    `description: ${yaml(p.description)}`,
    `kind: ${yaml(p.kind)}`,
    p.updated ? `updated: ${yaml(p.updated)}` : '',
    `minutes: ${Math.max(1, Math.round(p.md.split(/\s+/).filter(Boolean).length / 200))}`,
    `markdown: ${yaml(mdUrl(rel))}`,
    '---',
    '',
  ].filter((l, i, a) => l !== '' || i === a.length - 1);
  await writeFile(file, fm.join('\n') + '\n' + p.mdx.trim() + '\n');
  const twin = path.join(MD_ROOT, CUR.base.slice(1), `${rel}.md`);
  await mkdir(path.dirname(twin), { recursive: true });
  await writeFile(twin, `# ${p.title}\n\n${p.description ? p.description + '\n\n' : ''}${p.md.trim()}\n`);
}

/** Two parallel bodies: what the site renders (MDX) and the plain Markdown twin. */
class Body {
  X: string[] = [];
  M: string[] = [];
  both(...l: string[]) {
    this.X.push(...l);
    this.M.push(...l);
    return this;
  }
  mdx(...l: string[]) {
    this.X.push(...l);
    return this;
  }
  md(...l: string[]) {
    this.M.push(...l);
    return this;
  }
  get out() {
    return { mdx: this.X.join('\n'), md: this.M.join('\n') };
  }
}

const shotTag = (src: string, alt: string, caption?: string) =>
  `<Shot src=${jsx(src)} alt=${jsx(alt)}${caption ? ` caption=${jsx(caption)}` : ''} />`;
const BLUR_NOTE = 'Records, names and addresses are blurred in these pictures; your screen shows your own.';

// --- a screen ----------------------------------------------------------------------------

const ERROR_TEXT = /Something went wrong|could not be loaded|Page not found|Reloading usually fixes|Cannot access '/i;
const MONTH = /\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}\b|\bToday\b/;

/**
 * A screen's description as the manual keeps it: the console's sentences, without what is only
 * true today (a count, a date, a status), side notes or empty-state questions. What remains is
 * what the screen is for; with nothing left, the screen has no description.
 */
function cleanDescription(text?: string): string | undefined {
  if (!text || ERROR_TEXT.test(text)) return undefined;
  const parts = text
    .split(/(?<=[.!])\s+|\s+·\s+/)
    .map((x) => x.trim())
    // "0 published apps: private apps reachable in a browser…": the count goes, what follows stays.
    .map((x) => x.replace(/^\d[\d,]*\s[^:]{1,60}:\s*(?=\S)/, ''))
    .map((x) => x.charAt(0).toUpperCase() + x.slice(1))
    .filter(Boolean);
  // A fixed period ("last 30 days") is part of the description, not a live count.
  const counts = (x: string) => x.replace(/\b(last|past|within|every|after|up to|over)\s+\d+\s+[a-z]+/gi, '');
  const keep = parts.filter(
    (x) =>
      !/^[\d,]+\b/.test(x) &&
      !/(^|[^A-Z0-9]\s)\d[\d,]*\s+(of\s+\d|[a-z])/.test(counts(x)) &&
      !MONTH.test(x) &&
      !/^[A-Z0-9 ·:,/-]+$/.test(x) &&
      // a status read off the page ("Portal: Not configured."), not "…: on-premises LANs"
      !/:\s*(Not connected|not configured|Connected|On|Off|none)(?=\s*(?:[.,;:)]|$))/i.test(x) &&
      !/\?$/.test(x) &&
      !/console\.nexapp\.co\.in|^this organisation$|^now$|^read-only$/i.test(x),
  );
  let out = keep.join(' ').replace(/\s+/g, ' ').trim();
  if (out && !/[.!)]$/.test(out)) out += '.';
  return out.length >= 12 ? out : undefined;
}

/** A page inside a screen, named for what it is: "User details", "New identity provider". */
function subPageTitle(cap: PageCapture): string {
  const words = (x: string) => x.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  const c = cap.component ?? '';
  const cap1 = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
  let m: RegExpExecArray | null;
  if ((m = /^(.+)DetailPage$/.exec(c))) return cap1(`${words(m[1])} details`);
  if ((m = /^(.+)CreatePage$/.exec(c))) return `New ${words(m[1])}`;
  if ((m = /^(.+)TestPage$/.exec(c))) return `Test ${words(m[1]).replace(/^/, 'an ').replace(/^an ([^aeiou])/, 'a $1')}`;
  const t = cap.title && !/…|example/.test(cap.title) ? cap.title : '';
  return t || cap1(words(c.replace(/Page$|Panel$/, '')));
}

/** A label read from the page can run into what follows it ("Device typeLaptopDesktop…"). */
function cleanLabel(label: string): { label: string; required?: boolean } {
  let l = label.split(/(?<=[a-z0-9)])(?=[A-Z])/)[0].trim();
  let required: boolean | undefined;
  if (/\s+required$/i.test(l)) {
    required = true;
    l = l.replace(/\s+required$/i, '');
  } else if (/\s+optional$/i.test(l)) {
    required = false;
    l = l.replace(/\s+optional$/i, '');
  }
  return { label: l.replace(/,\s*$/, '').trim(), required };
}

/** A tab or a row action, without its live count, its run-on text or a person's address. */
const cleanTab = (t: string) => t.replace(/\d+$/, '').trim();
const cleanAction = (a: string) =>
  a
    .split(/(?<=[a-z0-9)])(?=[A-Z])/)[0]
    .replace(/\s*\(now [^)]*\)/i, '')
    .replace(/\S+@\S+/g, 'a user')
    .trim();
const uniq = <T,>(xs: T[]) => [...new Set(xs)];
const isErrorCapture = (c: PageCapture) => Boolean(c.failed) || ERROR_TEXT.test(`${c.title ?? ''} ${c.description ?? ''}`);

type ScreenRef = { e: NavEntry; title: string; url: string };

/** Fields that belong to the screen behind a form, not to the form. */
const NOT_A_FIELD = /^(Select\b|Search\b|Rows per page|Choose one$|Turn (on|off)\b)|@| — /i;
const NOT_THE_SAVE = /^(Cancel|Close|Back|Previous|Next( page)?|Page \d+|Previous page)$/i;

function addSection(b: Body, f: AddForm, shots: Set<string>, orgs: string[]) {
  const seenField = new Set<string>();
  const fields = f.fields
    .filter((x) => !NOT_A_FIELD.test(x.label))
    .map((x) => {
      const c = cleanLabel(x.label);
      return { ...x, label: c.label, required: c.required ?? x.required };
    })
    .filter((x) => x.label.length > 1 && (seenField.has(x.label) ? false : (seenField.add(x.label), true)));
  if (!fields.length) return;
  const title = f.title && f.title.length <= 60 ? scrub(f.title, orgs)! : f.opener;
  const save = [...f.buttons].reverse().find((x) => !NOT_THE_SAVE.test(x)) ?? f.opener;
  const where = f.ownPage ? 'A page' : 'A panel';
  b.both(`## ${esc(f.opener)}`, '');
  b.mdx('<Steps>', '<Step>', '');
  b.both('### Open the form', '', `Click **${esc(f.opener)}** at the top of the screen. ${where} titled **${esc(title)}** opens.`, '');
  b.mdx('</Step>', '<Step>', '');
  b.both('### Fill in the fields', '');
  if (fields.length) {
    b.both(`Fields marked *Required* must be filled in before **${esc(save)}** will save.`, '');
    b.both('| Field | Kind | Required | Notes |', '|---|---|---|---|');
    for (const x of fields) {
      const notes = [x.help, x.placeholder ? `For example: ${x.placeholder}` : '', x.choices?.length ? `One of: ${x.choices.join(', ')}` : '']
        .filter(Boolean)
        .map((n) => scrub(n, orgs)!)
        .join(' ');
      b.both(`| ${cell(scrub(x.label, orgs)!)} | ${cell(x.kind)} | ${x.required ? 'Required' : 'Optional'} | ${cell(notes || '—')} |`);
    }
    b.both('');
  } else b.both('The form has no fields of its own to fill in.', '');
  b.mdx('</Step>', '<Step>', '');
  b.both('### Save', '', `Click **${esc(save)}**.${f.buttons.some((x) => /^Cancel$/i.test(x)) ? ' **Cancel** closes the form and saves nothing.' : ''}`, '');
  b.mdx('</Step>', '</Steps>', '');
  if (f.shot && shots.has(f.shot)) {
    b.mdx(shotTag(`/kb/img/sse/${f.shot}`, `The ${title} form`, `The ${title} form, as it first opens.`), '');
    b.md(`![The ${title} form](/kb/img/sse/${f.shot})`, '');
  }
}

function screenPage(
  e: NavEntry,
  cap: PageCapture | undefined,
  byRoute: Map<string, PageCapture>,
  orgs: string[],
  shots: Set<string>,
  related: ScreenRef[],
  /** Where the screen went instead, when the console it was read from sent it elsewhere. */
  redirectedTo?: string,
  /** A page inside another screen (a record's own page, a create page): that screen, and how to get here. */
  inside?: { label: string; url: string; how: string },
): { mdx: string; md: string; grounded: boolean; summary: string; pictured: boolean } {
  const b = new Body();
  const trail = [e.group, e.subHeading, e.label].filter(Boolean) as string[];
  // A screen that failed to open shows the console's error text where its "?" text would be:
  // that is not a description.
  const desc = cap && !isErrorCapture(cap) ? cleanDescription(scrub(cap.description, orgs)) ?? cleanDescription(scrub(cap.subtitle, orgs)) : undefined;
  const who = whoSees(e);
  const shotOf = (c: PageCapture | undefined) => (c?.shot && shots.has(c.shot) ? `/kb/img/sse/${c.shot}` : undefined);
  const main = cap && !isErrorCapture(cap) ? shotOf(cap) : undefined;
  // A view that failed to open, a roadmap page, or one named the same as another: not a view.
  const viewName = (v: PageCapture) => scrub(v.title, orgs) ?? v.route;
  const seenView = new Set<string>([e.label]);
  const views = e.selectedRoutes
    .map((r) => byRoute.get(r))
    .filter((c): c is PageCapture => !!c && !c.error && c.landed === c.route && !isErrorCapture(c) && !/^\/sase\/soon\b/.test(c.route))
    .filter((c) => (seenView.has(viewName(c)) ? false : (seenView.add(viewName(c)), true)));
  const viewText = (v: PageCapture) => cleanDescription(scrub(v.description, orgs)) ?? cleanDescription(scrub(v.subtitle, orgs));

  b.mdx(`<ScreenMeta trail=${jsx(trail)} who=${jsx(who)} route=${jsx(e.route)} />`, '');
  b.md(`Sidebar › ${trail.join(' › ')} · Who sees it: ${who.replace(/\.$/, '')} · \`${e.route}\``, '');
  if (main) {
    b.mdx(shotTag(main, `The ${e.label} screen`, `The ${e.label} screen. ${BLUR_NOTE}`).replace(' />', ' eager />'), '');
    b.md(`![The ${e.label} screen](${main})`, '');
  }

  // Overview
  b.both('## Overview', '');
  // The description itself is under the page's title (and opens its Markdown twin).
  // A page inside another screen (a record's own page, a create page) is described by where it
  // opens from, below; only a menu screen without its "?" text is flagged.
  if (!desc && !inside) {
    b.mdx('<Callout type="warn" title="No description yet">', 'This screen has no "?" text in the console yet, so this section lists only what is on it. Nothing here is guessed.', '</Callout>', '');
    b.md('This screen has no "?" text in the console yet.', '');
  }
  const overview = [
    inside
      ? `You open it from [${esc(inside.label)}](${inside.url}/): ${inside.how}`
      : `You find it under **${esc(['Sidebar', ...trail].join(' › '))}**.`,
  ];
  if (views.length) overview.push(`Besides ${esc(e.label)} itself it has ${plural(views.length, 'view')}: ${esc(list(views.map(viewName)))}.`);
  b.both(overview.join(' '), '');
  if (redirectedTo) {
    b.mdx(`<Callout type="info" title="Not on the console this manual was read from">On that console, opening this screen showed \`${redirectedTo}\` instead: it is switched off there, or newer than that release. This section fills in once it is live.</Callout>`, '');
    b.md(`On the console this manual was read from, this screen opened \`${redirectedTo}\` instead.`, '');
  } else if (!cap && e.sseOnly) {
    b.mdx('<Callout type="info" title="SSE edition">This screen is shown when the console runs with SSE switched on. The console this manual was read from shows ZTNA only, so this section describes the screen from the console\'s source; its picture and parts fill in once it is read on an SSE console.</Callout>', '');
    b.md('This screen is shown when the console runs with SSE switched on.', '');
  } else if (!cap) b.mdx('<Callout type="info" title="Not read from the console yet">This screen is in the menu but was added after the last capture; the next refresh fills it in.</Callout>', '');
  if (cap?.error) b.mdx(`<Callout type="info">The screen could not be read (${esc(cap.error.split(':')[0])}); it is listed from the menu only.</Callout>`, '');

  // What you can do
  const acts = (cap?.actions ?? []).filter((a) => a.length > 1);
  const can: string[] = [];
  for (const a of acts) {
    const tip = scrub(cap?.actionTips?.[a], orgs);
    const add = cap?.addForm && cap.addForm.opener === a;
    can.push(`- **${esc(a)}**${tip ? ': ' + esc(tip) : add ? ': opens the form described below.' : ''}`);
  }
  if (cap?.addForm && !cap.addForm.ownPage && !acts.includes(cap.addForm.opener)) can.push(`- **${esc(cap.addForm.opener)}**: opens the form described below.`);
  const rowActions = uniq((cap?.rowActions ?? []).map(cleanAction).filter((a) => a.length > 1 && a !== '…'));
  if (rowActions.length) can.push(`- **⋮ at the end of a row**: ${esc(list(rowActions))}.`);
  if (views.length) can.push(`- **Switch view**: ${esc(list(views.map(viewName)))}.`);
  if (can.length) b.both('## What you can do', '', ...can, '');

  // Views
  if (views.length) {
    b.both('## Views', '');
    b.md('| View | What it shows |', '|---|---|', ...views.map((v) => `| ${cell(viewName(v))} | ${cell(viewText(v) ?? '—')} |`), '');
    if (views.length > 1) {
      b.mdx(`<Tabs items=${jsx(views.map(viewName))}>`);
      for (const v of views) {
        const vs = shotOf(v);
        b.mdx(`<Tab value=${jsx(viewName(v))}>`, '', esc(viewText(v) ?? 'No description yet.'), '');
        if (vs) b.mdx(shotTag(vs, `The ${viewName(v)} view`), '');
        b.mdx(`Console address: \`${v.route}\``, '', '</Tab>');
      }
      b.mdx('</Tabs>', '');
    } else {
      const v = views[0];
      const vs = shotOf(v);
      b.mdx(`### ${esc(viewName(v))}`, '', esc(viewText(v) ?? 'No description yet.'), '');
      if (vs) b.mdx(shotTag(vs, `The ${viewName(v)} view`), '');
    }
  }

  // Parts of the screen: its own tabs (those that are not the views) and its sections.
  const viewNames = new Set([e.label, cap?.title, ...views.map(viewName)].filter(Boolean));
  const tabs = uniq((cap?.tabs ?? []).map((t) => cleanTab(scrub(t, orgs)!))).filter((t) => t.length > 1 && !viewNames.has(t));
  const sections = (cap?.sections ?? []).filter((s) => s.title !== cap?.title);
  if (tabs.length || sections.length) {
    b.both('## Parts of the screen', '');
    if (tabs.length) b.both(`Tabs across the screen: ${tabs.map((t) => `**${esc(t)}**`).join(', ')}.`, '');
    if (sections.length) {
      b.both('| Part | What it is for |', '|---|---|');
      for (const s of sections) b.both(`| ${cell(scrub(s.title, orgs)!)} | ${cell(scrub(s.help, orgs) ?? '—')} |`);
      b.both('');
    }
  }

  // Columns
  const cols = (cap?.columns ?? []).map(cleanColumn).filter((c) => c && c !== 'Actions');
  if (cols.length) {
    b.both('## Columns', '');
    if (cols.some((c) => cap?.columnTips?.[c])) {
      b.both('| Column | What it shows |', '|---|---|', ...cols.map((c) => `| ${cell(c)} | ${cell(scrub(cap?.columnTips?.[c], orgs) ?? '—')} |`), '');
    } else b.both(`The table's columns: ${cols.map((c) => `**${esc(c)}**`).join(', ')}.`, '');
  }

  // Row actions
  if (rowActions.length) {
    b.both('## Row actions', '', 'The ⋮ button at the end of each row opens these, for that row:', '', ...rowActions.map((a) => `- ${esc(a)}`), '');
  }

  // Adding …
  if (cap?.addForm && !(cap.addForm.ownPage && (!cap.addForm.title || cap.addForm.title.length > 60))) addSection(b, cap.addForm, shots, orgs);

  // Who can use it
  b.both('## Who can use it', '', `${esc(who)} Others do not see it in the menu.`, '');

  // Related screens
  if (related.length) b.both('## Related screens', '', ...related.map((r) => `- [${esc(r.title)}](${r.url}/)`), '');

  return { ...b.out, grounded: Boolean(desc), summary: desc ?? `${trail.join(' › ')}.`, pictured: Boolean(main) };
}

// --- messages, guides --------------------------------------------------------------------

/** A catalogue array from the console source: the literal alone, with the constants it names. */
async function catalogue(file: string, name: string): Promise<{ code: string; [k: string]: string }[]> {
  const src = await readFile(path.join(CONSOLE, 'pages', file), 'utf8');
  const start = src.indexOf(`export const ${name}`);
  if (start < 0) throw new Error(`${name} not found in ${file}`);
  const open = src.indexOf('[', src.indexOf('=', start));
  let depth = 0,
    end = open;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '[') depth++;
    else if (src[i] === ']' && --depth === 0) {
      end = i;
      break;
    }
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

async function messagesBody(): Promise<string> {
  const client = await catalogue('ClientErrorCodes.tsx', 'CLIENT_ERROR_CODES');
  const consoleCodes = await catalogue('ConsoleErrorCodes.tsx', 'CONSOLE_ERROR_CODES');
  const L: string[] = [];
  L.push('The same rows as **Settings › Messages and error codes** in the console, taken from its source.', '');
  L.push('## In the client', '', 'What a user sees when the client refuses, and what an administrator changes.', '');
  L.push('| Code | The user sees | What to do |', '|---|---|---|');
  for (const r of client) L.push(`| \`${r.code}\` | ${cell(r.userSees ?? '')} | ${cell(r.adminDoes ?? '')} |`);
  L.push('', '## In the console and the API', '', 'The code an administrator sees in a console error, or an API caller gets in `error.code`.', '');
  L.push('| Code | Status | What it means | What to do |', '|---|---|---|---|');
  for (const r of consoleCodes) L.push(`| \`${r.code}\` | ${cell(String(r.httpStatus ?? ''))} | ${cell(r.meaning ?? '')} | ${cell(r.whatToDo ?? '')} |`);
  return L.join('\n') + '\n';
}

type Guide = { slug: string; title: string; description: string; body: string; from: string };

async function readGuides(): Promise<Guide[]> {
  const out: Guide[] = [];
  for (const g of GUIDES) {
    let md: string;
    try {
      md = await readFile(path.join(SSE, g.from), 'utf8');
    } catch {
      console.warn(`  guide missing, skipped: ${g.from}`);
      continue;
    }
    // A Docusaurus page brings its own front matter; ours replaces it.
    md = md.replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');
    const h1 = md.match(/^#\s+(.+)$/m);
    const title = g.title ?? h1?.[1]?.trim() ?? g.slug;
    if (h1) md = md.replace(h1[0], '');
    const first = md.split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !p.startsWith('#') && !p.startsWith('|') && !p.startsWith('```')) ?? '';
    // A link to another guide by its file becomes a link to its page; one to a file the manual
    // does not carry becomes its text. Real addresses become documentation ones (RFC 5737).
    const bySlug = new Map(GUIDES.map((x) => [path.basename(x.from), x.slug]));
    md = md
      .replace(/\[([^\]]+)\]\((?!https?:|#|\/)([^)\s]+?\.md)(#[^)]*)?\)/g, (_m, text: string, file: string, hash?: string) => {
        const target = bySlug.get(path.basename(file));
        return target ? `[${text}](guide:${target}${hash ?? ''})` : text;
      })
      .replace(/\b(?!10\.|127\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|203\.0\.113\.|198\.51\.100\.|192\.0\.2\.)\d{1,3}(?:\.\d{1,3}){3}\b/g, '203.0.113.10');
    out.push({ slug: g.slug, title, description: first.replace(/[*`_\[\]]/g, '').replace(/\s+/g, ' ').slice(0, 200), body: md.trim(), from: g.from });
  }
  return out;
}
/** The introduction, written beside the code: docs/manual/introduction/NN-slug.md, in name order. */
async function readIntroduction() {
  const pages = await readWritten('docs/manual/introduction');
  if (!pages.length) throw new Error(`${path.join(SSE, 'docs/manual/introduction')} has no introduction pages: point NXS_SRC at a current Nexapp SSE checkout (Nexapp_SSE.v1)`);
  return pages;
}

/** Pages written beside the code (docs/manual/<chapter>/NN-slug.md), in name order. */
async function readWritten(rel: string): Promise<{ slug: string; title: string; description: string; edition: string; body: string; updated?: string }[]> {
  const dir = path.join(SSE, rel);
  const files = (await readdir(dir).catch(() => [] as string[])).filter((f) => /\.md$/.test(f)).sort();
  const out = [];
  for (const f of files) {
    const raw = (await readFile(path.join(dir, f), 'utf8')).replace(/\r\n/g, '\n');
    const fm = /^---\n([\s\S]*?)\n---\n/.exec(raw);
    const get = (k: string) => fm?.[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '');
    const title = get('title');
    if (!title) throw new Error(`${rel}/${f} has no title in its front matter`);
    out.push({
      slug: f.replace(/^\d+-/, '').replace(/\.md$/, ''),
      title,
      description: get('description') ?? '',
      edition: get('edition') ?? 'both',
      body: raw.slice(fm ? fm[0].length : 0).trim(),
      updated: lastCommitDay(`${rel}/${f}`),
    });
  }
  return out;
}

/** The introduction's figures in words, for the Markdown twin (View as Markdown, Copy Markdown, llms). */
function introMarkdown(md: string, ed: string): string {
  const svc = ['ZTNA', 'SWG', 'CASB', 'DLP', 'FWaaS', 'Sandbox'];
  const inEd = (s: string) => (ed === 'ztna' && s !== 'ZTNA' ? `${s} (SSE edition)` : s);
  return md
    .replace(/<SseHero\s*\/>/g, '**Nexapp SSE, the security edge of AI-powered SASE.** Six services. One identity-first policy.')
    .replace(/<SseServiceMap[^>]*\/>/g, `Who connects: remote users, branches, managed devices and AI agents. One identity-first policy, over post-quantum TLS 1.3, enforced by ${svc.map(inEd).join(', ')}. What they reach: cloud apps, the internet, private apps and public cloud.`)
    .replace(/<SseServices[^>]*\/>/g, svc.map((s) => `- **${inEd(s)}**`).join('\n'));
}

/** Inline HTML comments and bare braces break MDX; the guides are plain Markdown. */
const mdxSafe = (md: string) => md.replace(/<!--[\s\S]*?-->/g, '').replace(/(^|[^`])\{([^}`\n]*)\}/g, '$1\\{$2\\}');

// --- chapters ----------------------------------------------------------------------------

/** Chapter icons (components/manual.tsx CHAPTER_ICONS). */
const ICONS: Record<string, string> = {
  'Introduction to Nexapp SSE': 'BookMarked',
  'Getting started': 'Rocket',
  'The Instaaccess client': 'Laptop',
  Home: 'House',
  'Users & devices': 'Users',
  'Private apps': 'AppWindow',
  Protect: 'Shield',
  'Detect & respond': 'Radar',
  Policies: 'ShieldCheck',
  Network: 'Network',
  Logs: 'ScrollText',
  Settings: 'Settings',
  'Platform administration': 'Building2',
  'Roles and permissions': 'KeyRound',
  Troubleshooting: 'LifeBuoy',
  Guides: 'BookOpen',
};

type Section = { slug: string; title: string; summary: string; group?: string };
type Chapter = { n: number; slug: string; title: string; lede: string; sections: Section[] };

/** Who-sees classes, in the order the roles chapter lists them. */
const AUDIENCES = ['Every administrator.', 'Administrators with full rights.', 'Organisation administrators.', 'Organisation administrators with full rights.', 'Platform administrators only.'];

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
  const man = await readManifest();
  const byRoute = new Map(man.pages.map((p) => [p.route, p]));
  // The SSE edition is read from a console with SSE switched on (console-manifest.sse.json, when
  // there is one): a screen both editions have is described as each console shows it.
  const sseMan = await readFile(MANIFEST.replace(/\.json$/, '.sse.json'), 'utf8').then((t) => JSON.parse(t) as Manifest, () => undefined);
  const byRouteSse = new Map([...byRoute, ...(sseMan?.pages ?? []).map((p) => [p.route, p] as const)]);
  const orgs = [man.orgName ?? '', process.env.KB_SSE_ORG_NAME ?? ''].filter(Boolean);
  const shots = new Set(await readdir(SHOT_DIR).catch(() => [] as string[]));
  const issued = longDate(man.capturedAt);

  await rm(OUT, { recursive: true, force: true });
  await rm(path.join(MD_ROOT, URL_BASE.slice(1)), { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  // One route map per edition: the console's manual link names the edition it runs (?e=sse).
  const routeMaps: Record<Edition, Record<string, string>> = { ztna: {}, sse: {} };
  const built: { ed: Edition; chapters: { n: number; slug: string; title: string; sections: number }[]; screens: number }[] = [];
  for (const ed of EDITIONS) {
    CUR.ed = ed;
    CUR.out = path.join(OUT, ed);
    CUR.base = `${URL_BASE}/${ed}`;
    await mkdir(CUR.out, { recursive: true });
    built.push(await buildEdition(ed, await readNav(ed), man, ed === 'sse' ? byRouteSse : byRoute, orgs, shots, issued, routeMaps[ed]));
  }
  CUR.out = OUT;
  CUR.base = URL_BASE;
  // The console version the manual documents, for the sidebar's foot (app/sse/layout.tsx).
  await writeFile(path.join(MD_ROOT, URL_BASE.slice(1), 'version.json'), JSON.stringify({ version: consoleVersion().split(' ')[0] }) + '\n');

  // The cover of the whole manual: what it is, and its two editions as tabs.
  const title = 'Nexapp SSE User Manual';
  const lede = 'How to give your people secure access to your applications and the internet with Nexapp SSE. Choose the edition your console shows: ZTNA, or the full SSE.';
  const F = [
    '---',
    `title: ${yaml(title)}`,
    `description: ${yaml(lede)}`,
    'kind: "cover"',
    '---',
    '',
    `<ManualCover title=${jsx(title)} lede=${jsx(lede)} start=${jsx(`${URL_BASE}/ztna`)} print=${jsx(`${URL_BASE}/print/ztna/?print=1`)} facts=${jsx([
      ['Version', consoleVersion()],
      ['Issued', issued],
      ['Editions', 'ZTNA and SSE'],
      ...built.map((b) => [`${EDITION_TITLE[b.ed]} screens`, String(b.screens)]),
    ])} />`,
    '',
    '## Editions',
    '',
    '<Cards>',
    ...built.flatMap((b) => [
      `  <Card title=${jsx(`${EDITION_TITLE[b.ed]} edition`)} href=${jsx(`${URL_BASE}/${b.ed}`)} icon={<ChapterIcon name=${jsx(EDITION_ICON[b.ed])} />}>`,
      `    ${esc(EDITION_LEDE[b.ed])}`,
      '  </Card>',
    ]),
    '</Cards>',
    '',
    '## Chapters',
    '',
    `<Tabs items=${jsx(built.map((b) => EDITION_TITLE[b.ed]))}>`,
    ...built.flatMap((b) => [
      `<Tab value=${jsx(EDITION_TITLE[b.ed])}>`,
      '',
      `<ManualChapters items=${jsx(b.chapters.map((c) => ({ n: c.n, title: c.title, href: `${URL_BASE}/${b.ed}/${c.slug}`, meta: plural(c.sections, 'section') })))} />`,
      '',
      '</Tab>',
    ]),
    '</Tabs>',
    '',
    `<small>Made from the Nexapp SSE source (the console's menu, its editions and its message catalogues) and from the console itself, read on ${issued}. Every page is made again when either changes.</small>`,
    '',
  ];
  await writeFile(path.join(OUT, 'index.mdx'), F.join('\n'));
  await writeFile(path.join(OUT, 'meta.json'), JSON.stringify({ title: 'Nexapp SSE', pages: ['index', ...EDITIONS] }, null, 2) + '\n');

  // The console links each screen to its page here: /kb/sse/open/?r=<console route> reads this
  // map (app/sse/open/page.tsx). ZTNA is written first, so a screen in both opens there.
  for (const ed of EDITIONS) routeMaps[ed]['/sase/help/codes'] ??= `${URL_BASE}/${ed}/troubleshooting/messages-and-error-codes/`;
  await writeFile(path.join(MD_ROOT, URL_BASE.slice(1), 'route-map.json'), JSON.stringify(routeMaps) + '\n');

  // Everything generated is the generator's own and never committed: each output directory
  // carries its own .gitignore, so the shared root .gitignore needs no SSE lines.
  for (const dir of [OUT, path.join(MD_ROOT, URL_BASE.slice(1))]) await writeFile(path.join(dir, '.gitignore'), '*\n');

  // The API reference, from the same source tree (nexapp-sse/generate-api.ts).
  await import('./generate-api.ts');
}

/** One edition of the manual, written under CUR. */
async function buildEdition(
  ed: Edition,
  nav: NavGroupOut[],
  man: Awaited<ReturnType<typeof readManifest>>,
  byRoute: Map<string, PageCapture>,
  orgs: string[],
  shots: Set<string>,
  issued: string,
  routeMap: Record<string, string>,
) {
  // Number everything first, so any page can link to any other by its number.
  const chapters: Chapter[] = [];
  const add = (slugName: string, title: string, lede: string) => {
    const ch: Chapter = { n: chapters.length + 1, slug: slugName, title, lede, sections: [] };
    chapters.push(ch);
    return ch;
  };
  const intro = add('introduction', 'Introduction to Nexapp SSE', 'What Nexapp SSE is, how a user reaches an application, the ideas the console is built on, and what to have ready.');
  const start = add('getting-started', 'Getting started', 'Signing in, and finding your way around the console.');
  const clientCh = add('the-instaaccess-client', 'The Instaaccess client', 'Installing the Windows client, signing in, the ZTNA screen, settings, support and updates.');
  const menuChapters = nav.map((g) => {
    const subs = [...new Set(g.entries.map((e) => e.subHeading).filter(Boolean))];
    return add(slug(g.label), g.label, `The ${g.label} menu: ${plural(g.entries.length, 'screen')}${subs.length ? `, grouped under ${list(subs as string[])}` : ''}.`);
  });
  const roles = add('roles-and-permissions', 'Roles and permissions', 'Who sees which screen, by the kind of administrator they are.');
  const trouble = add('troubleshooting', 'Troubleshooting', 'What a message means and what to do about it, in the console and in the client.');
  const guideCh = add('guides', 'Guides', 'Longer guides written beside the code: the Windows client, and browser access for every organisation.');
  const num = (ch: Chapter) => `${ch.n}.${ch.sections.length + 1}`;

  // Screens: titles and URLs first (for Related screens), then the pages.
  const refs = new Map<NavEntry, ScreenRef>();
  const secOf = new Map<NavEntry, Section>();
  // The pages inside each screen (nav.ts readSubPages, read by the crawler): each its own section,
  // right after the screen it opens from.
  const subsOf = new Map<NavEntry, { cap: PageCapture; title: string; sec: Section }[]>();
  nav.forEach((g, gi) => {
    const ch = menuChapters[gi];
    for (const e of g.entries) {
      const s = e.subHeading ? `${slug(e.subHeading)}/${slug(e.label)}` : slug(e.label);
      const title = `${num(ch)} ${e.label}`;
      const sec: Section = { slug: s, title, summary: '', group: e.subHeading };
      ch.sections.push(sec);
      secOf.set(e, sec);
      refs.set(e, { e, title, url: `${CUR.base}/${ch.slug}/${s}` });
      const subs = [...byRoute.values()].filter((p) => p.parent === e.route && !p.error && p.landed === p.route && !isErrorCapture(p));
      for (const cap of subs) {
        const label = subPageTitle(cap);
        const subSec: Section = { slug: `${s}-${slug(label)}`, title: `${num(ch)} ${label}`, summary: '', group: e.subHeading };
        ch.sections.push(subSec);
        (subsOf.get(e) ?? subsOf.set(e, []).get(e)!).push({ cap, title: label, sec: subSec });
      }
    }
  });

  let total = 0,
    grounded = 0,
    pictured = 0,
    subPages = 0;
  const gaps: string[] = [];
  const notLive: string[] = [];
  const sseUnread: string[] = [];
  for (const [gi, g] of nav.entries()) {
    const ch = menuChapters[gi];
    for (const [i, e] of g.entries.entries()) {
      const peers = g.entries.filter((x) => x !== e && (e.subHeading ? x.subHeading === e.subHeading : !x.subHeading)).slice(0, 6);
      const seen = byRoute.get(e.route);
      // A screen that opened another page on the console it was read from (switched off there,
      // or newer than that release) has nothing of its own to describe: what was read belongs to
      // the page it landed on.
      const cap = seen && seen.landed === seen.route ? seen : undefined;
      const page = screenPage(e, cap, byRoute, orgs, shots, peers.map((x) => refs.get(x)!), seen && !cap ? seen.landed : undefined);
      const sec = secOf.get(e)!;
      sec.summary = page.grounded ? page.summary : 'No description yet.';
      await writePage(`${ch.slug}/${sec.slug}`, { title: sec.title, description: page.summary, kind: 'screen', updated: cap ? man.capturedAt : undefined, mdx: page.mdx, md: page.md });
      total++;
      if (page.grounded) grounded++;
      else if (seen && !cap) notLive.push(`${e.route} -> ${seen.landed}`);
      else if (!seen && e.sseOnly) sseUnread.push(e.route);
      else gaps.push(e.route);
      if (page.pictured) pictured++;
      for (const sub of subsOf.get(e) ?? []) {
        const se: NavEntry = { ...e, label: sub.title, route: sub.cap.route, selectedRoutes: [] };
        const how = /:id/.test(sub.cap.route)
          ? `click a row in its table to open that record's page.`
          : /Create/.test(sub.cap.component ?? '')
            ? 'its Add button opens this page.'
            : 'a button or tab on that screen opens it.';
        const sp = screenPage(se, sub.cap, byRoute, orgs, shots, [refs.get(e)!], undefined, { label: e.label, url: refs.get(e)!.url, how });
        sub.sec.summary = sp.grounded ? sp.summary : `A page inside ${e.label}.`;
        await writePage(`${ch.slug}/${sub.sec.slug}`, { title: sub.sec.title, description: sub.sec.summary, kind: 'screen', updated: man.capturedAt, mdx: sp.mdx, md: sp.md });
        total++;
        subPages++;
        if (sp.grounded) grounded++;
        if (sp.pictured) pictured++;
      }
    }
  }

  // 1 Introduction: the pages written beside the code (docs/manual/introduction/*.md in the
  // Nexapp SSE repository), then this manual's own two. A page's front matter says which
  // edition it belongs to (both, or sse); its links name console routes, `(console:/sase/…)`,
  // and become this edition's page for that screen, or plain text if the edition has none.
  const signIn = man.shell?.signIn;
  const tagline = signIn?.texts?.find((t) => t.length > 60 && /Nexapp SSE/.test(t));
  const routeUrl = new Map<string, string>();
  for (const [e, r] of refs) for (const route of [e.route, ...e.selectedRoutes]) if (!routeUrl.has(route)) routeUrl.set(route, `${r.url}/`);
  const consoleLinks = (md: string) =>
    md.replace(/\[([^\]]+)\]\(console:([^)\s]+)\)/g, (_, text: string, route: string) => (routeUrl.has(route) ? `[${text}](${routeUrl.get(route)})` : text));
  for (const p of await readIntroduction()) {
    if (p.edition !== 'both' && p.edition !== ed) continue;
    const title = `${num(intro)} ${p.title}`;
    // The introduction's figures (components/sse-intro.tsx) are told the edition; the Markdown
    // twin, which has no components, gets their words instead.
    const body = consoleLinks(p.body).replace(/<(SseServiceMap|SseServices)\s*\/>/g, `<$1 edition="${ed}" />`);
    intro.sections.push({ slug: p.slug, title, summary: p.description });
    await writePage(`introduction/${p.slug}`, { title, description: p.description, kind: 'topic', updated: p.updated, mdx: mdxSafe(body), md: introMarkdown(body, ed) });
  }
  {
    const b = new Body();
    if (tagline) b.both(`> ${esc(tagline)}`, '', '— the Nexapp SSE sign-in page', '');
    b.both(
      'This manual describes the Nexapp SSE console screen by screen: what each one is for, who sees it, what is on it, and what you can do there. It is made from the console itself and from its source, and is made again whenever either changes, so it describes the console you are using.',
      '',
      '## How it is organised',
      '',
      '| Chapter | What it covers |',
      '|---|---|',
      ...chapters.map((c) => `| [${c.n} ${esc(c.title)}](${CUR.base}/${c.slug}/) | ${cell(c.lede)} |`),
      '',
    );
    const title = `${num(intro)} About this manual`;
    intro.sections.push({ slug: 'about-this-manual', title, summary: 'What this manual covers and how it is organised.' });
    await writePage('introduction/about-this-manual', { title, description: 'What this manual covers and how it is organised.', kind: 'topic', updated: man.capturedAt, ...b.out });
  }
  {
    const b = new Body();
    b.both(
      '## Numbers',
      '',
      'Chapters are numbered, and so are their sections: **3.1** is the first section of chapter 3. The sidebar shows the same numbers.',
      '',
      '## Where a screen is',
      '',
      'Each screen\'s section opens with a line such as **Sidebar › Users & devices › Users**: the menu, and the item in it, that opens the screen. The same line says who sees the screen and gives its address in the console.',
      '',
      '## Pictures',
      '',
      `Pictures show each screen as it first opens. ${BLUR_NOTE} Click a picture to enlarge it.`,
      '',
      '## Parts of a screen\'s section',
      '',
      'Every screen\'s section has the same parts, in the same order, and leaves out any that the screen does not have:',
      '',
      '| Part | What it tells you |',
      '|---|---|',
      '| Overview | What the screen is for, in the console\'s own words, and where to find it. |',
      '| What you can do | The buttons on the screen, the actions on a row, and its views. |',
      '| Views | The screen\'s other views, each with its own picture. |',
      '| Parts of the screen | Its tabs and the panels on it. |',
      '| Columns | The columns of its table. |',
      '| Row actions | What the ⋮ button at the end of a row offers. |',
      '| Adding … | The form for a new record, field by field, as steps. |',
      '| Who can use it | Which administrators see the screen. |',
      '| Related screens | The screens beside it in the menu. |',
      '',
      '## Last updated',
      '',
      'The foot of each page gives the day its source was last read: the console for a screen, the file\'s last change for a guide.',
      '',
    );
    const title = `${num(intro)} How to read this manual`;
    intro.sections.push({ slug: 'how-to-read-this-manual', title, summary: 'Numbers, pictures, and the parts of a screen\'s section.' });
    await writePage('introduction/how-to-read-this-manual', { title, description: 'Numbers, pictures, and the parts of a screen\'s section.', kind: 'topic', updated: man.capturedAt, ...b.out });
  }

  // 2 Getting started: the pages written beside the code (docs/manual/getting-started/*.md: signing
  // in, a second factor, a forgotten password, an invitation, a new organisation…), with the
  // pictures the crawler took of each public screen: `![alt](shot:<file>)` becomes that picture,
  // or nothing when it was not taken. Without them, the generated two-step page below.
  const written = await readWritten('docs/manual/getting-started');
  const shotLinks = (md: string, forMdx: boolean) =>
    md.replace(/!\[([^\]]*)\]\(shot:([^)\s]+)\)/g, (_, alt: string, file: string) =>
      shots.has(file) ? (forMdx ? shotTag(`/kb/img/sse/${file}`, alt, `${alt}.`) : `![${alt}](/kb/img/sse/${file})`) : '');
  for (const p of written) {
    if (p.edition !== 'both' && p.edition !== ed) continue;
    const title = `${num(start)} ${p.title}`;
    const body = consoleLinks(p.body);
    start.sections.push({ slug: p.slug, title, summary: p.description });
    await writePage(`getting-started/${p.slug}`, { title, description: p.description, kind: 'topic', updated: p.updated, mdx: shotLinks(mdxSafe(body), true), md: shotLinks(body, false) });
  }
  if (!written.length) {
    const b = new Body();
    b.both('You sign in on the Nexapp SSE sign-in page, in two steps: your email address first, then your password (or another way your administrator allows).', '');
    if (signIn?.shot && shots.has(signIn.shot)) {
      b.mdx(shotTag(`/kb/img/sse/${signIn.shot}`, 'The sign-in page', 'The sign-in page.'), '');
      b.md(`![The sign-in page](/kb/img/sse/${signIn.shot})`, '');
    }
    b.mdx('<Steps>', '<Step>', '');
    b.both('### Enter your email address', '', 'Open the console\'s address in your browser. Type your work email address and click **Next**.', '');
    b.mdx('</Step>', '<Step>', '');
    b.both('### Enter your password', '', 'Type your password and sign in. If your account has a second factor, the page asks for it next.', '');
    if (signIn?.passwordShot && shots.has(signIn.passwordShot)) b.mdx(shotTag(`/kb/img/sse/${signIn.passwordShot}`, 'The password step', 'The password step.'), '');
    b.mdx('</Step>', '<Step>', '');
    b.both('### The console opens', '', 'The console opens the page you were going to, or the overview.', '');
    b.mdx('</Step>', '</Steps>', '');
    const other = (signIn?.buttons ?? []).filter((x) => !/^(Next|Sign in)$/i.test(x));
    if (other.length) b.both('## Other ways to sign in', '', `The sign-in page also offers: ${other.map((o) => `**${esc(o)}**`).join(', ')}. Which of these appear depends on how your organisation is set up.`, '');
    const title = `${num(start)} Signing in`;
    start.sections.push({ slug: 'signing-in', title, summary: 'The two-step sign-in, and the other ways in.' });
    await writePage('getting-started/signing-in', { title, description: 'The two-step sign-in, and the other ways in.', kind: 'topic', updated: man.capturedAt, ...b.out });
  }
  {
    const b = new Body();
    b.both('Every screen has the same frame: the menu down the left, the header bar across the top, and the screen itself below it.', '');
    const head = man.shell?.header;
    b.both('## The header bar', '');
    if (head?.shot && shots.has(head.shot)) {
      b.mdx(shotTag(`/kb/img/sse/${head.shot}`, 'The header bar', 'The header bar.'), '');
      b.md(`![The header bar](/kb/img/sse/${head.shot})`, '');
    }
    const items = (head?.items ?? []).filter((x) => x.name);
    if (items.length) {
      b.both('From left to right:', '', '| Control | What it does |', '|---|---|');
      for (const x of items) b.both(`| ${cell(x.name.replace(/\s+—.*$/, ''))} | ${cell(x.tip && x.tip !== x.name ? x.tip : x.name)} |`);
      b.both('');
    }
    b.both(
      '## The menu',
      '',
      'Each entry in the menu on the left is a chapter of this manual, after Getting started and before Roles and permissions; open an entry to see its screens. You see only the screens your role allows (see chapter ' + roles.n + ').',
      '',
      ...menuChapters.map((c) => `- [${c.n} ${esc(c.title)}](${CUR.base}/${c.slug}/)`),
      '',
      '## Help on every screen',
      '',
      'The **?** beside a screen\'s title explains the screen; the same words open each section of this manual.',
      '',
    );
    const title = `${num(start)} The console at a glance`;
    start.sections.push({ slug: 'the-console-at-a-glance', title, summary: 'The header bar, the menu, and the help on every screen.' });
    await writePage('getting-started/the-console-at-a-glance', { title, description: 'The header bar, the menu, and the help on every screen.', kind: 'topic', updated: man.capturedAt, ...b.out });
  }
  // The Instaaccess client: pages written beside the code (docs/manual/client/*.md) with pictures of
  // the client kept there too (img/), since the knowledge-base server has no client to photograph.
  // `![alt](./img/<file>)` is copied to public/img/sse/client/ and shown like any other picture.
  {
    const clientImg = path.join(SSE, 'docs', 'manual', 'client', 'img');
    const outImg = path.join(SHOT_DIR, 'client');
    await mkdir(outImg, { recursive: true });
    const have = new Set<string>();
    for (const f of await readdir(clientImg).catch(() => [] as string[])) {
      if (!/\.(webp|png)$/.test(f)) continue;
      await copyFile(path.join(clientImg, f), path.join(outImg, f));
      have.add(f);
    }
    const pics = (md: string, forMdx: boolean) =>
      md.replace(/!\[([^\]]*)\]\(\.\/img\/([^)\s]+)\)/g, (_, alt: string, file: string) =>
        have.has(file) ? (forMdx ? shotTag(`/kb/img/sse/client/${file}`, alt, `${alt}.`) : `![${alt}](/kb/img/sse/client/${file})`) : '');
    for (const p of await readWritten('docs/manual/client')) {
      if (p.edition !== 'both' && p.edition !== ed) continue;
      const title = `${num(clientCh)} ${p.title}`;
      const body = consoleLinks(p.body);
      clientCh.sections.push({ slug: p.slug, title, summary: p.description });
      await writePage(`the-instaaccess-client/${p.slug}`, { title, description: p.description, kind: 'topic', updated: p.updated, mdx: pics(mdxSafe(body), true), md: pics(body, false) });
    }
  }
  // Your own pages, from the account menu at the right of the header bar (nav.ts ACCOUNT_PAGES).
  for (const a of ACCOUNT_PAGES) {
    const cap = byRoute.get(a.route);
    if (!cap || cap.error || cap.landed !== cap.route || isErrorCapture(cap)) continue;
    const e: NavEntry = { group: 'Account menu', label: a.title, route: a.route, selectedRoutes: [], fullAdmin: false, soon: false, sseOnly: false, alsoRoles: [], visibleWhen: 'admin-or-user' };
    const title = `${num(start)} ${a.title}`;
    const sp = screenPage(e, cap, byRoute, orgs, shots, [], undefined, { label: 'The console at a glance', url: `${CUR.base}/getting-started/the-console-at-a-glance`, how: `open your account menu at the right of the header bar and choose **${esc(a.title)}**.` });
    start.sections.push({ slug: slug(a.title), title, summary: sp.grounded ? sp.summary : a.title });
    await writePage(`getting-started/${slug(a.title)}`, { title, description: sp.grounded ? sp.summary : `Your ${a.title.toLowerCase()} page.`, kind: 'screen', updated: man.capturedAt, mdx: sp.mdx, md: sp.md });
  }

  // Roles and permissions
  {
    const b = new Body();
    b.both('What an administrator sees in the menu depends on their role. This chapter lists the screens by who sees them in the menu; what each role may change is set under Admins & roles.', '');
    const all = nav.flatMap((g) => g.entries);
    const classes = [...new Set([...AUDIENCES, ...all.map(whoSees)])].filter((a) => all.some((e) => whoSees(e) === a));
    for (const a of classes) {
      const es = all.filter((e) => whoSees(e) === a);
      b.both(`## ${esc(a.replace(/\.$/, ''))}`, '', `${plural(es.length, 'screen')}:`, '', '| Screen | Where |', '|---|---|');
      for (const e of es) {
        const r = refs.get(e)!;
        b.both(`| [${esc(r.title)}](${r.url}/) | ${cell([e.group, e.subHeading].filter(Boolean).join(' › '))} |`);
      }
      b.both('');
    }
    const title = `${num(roles)} Who sees which screen`;
    roles.sections.push({ slug: 'who-sees-which-screen', title, summary: 'Every screen, by the administrators who see it.' });
    await writePage('roles-and-permissions/who-sees-which-screen', { title, description: 'Every screen, by the administrators who see it.', kind: 'topic', updated: man.capturedAt, ...b.out });
  }

  // Troubleshooting and guides
  {
    const msg = await messagesBody();
    const title = `${num(trouble)} Messages and error codes`;
    const d = 'What a user or an administrator sees, what it means, and what to do.';
    trouble.sections.push({ slug: 'messages-and-error-codes', title, summary: d });
    await writePage('troubleshooting/messages-and-error-codes', { title, description: d, kind: 'topic', updated: man.capturedAt, mdx: msg, md: msg });
  }
  const guides = await readGuides();
  const TROUBLE_SLUGS = new Set(['windows-client-troubleshooting']);
  const guideLinks = (md: string) =>
    md.replace(/\(guide:([a-z0-9-]+)(#[^)]*)?\)/g, (_m, slugName: string, hash?: string) => `(${CUR.base}/${TROUBLE_SLUGS.has(slugName) ? 'troubleshooting' : 'guides'}/${slugName}/${hash ?? ''})`);
  const TROUBLE = new Set(['windows-client-troubleshooting']);
  for (const g of guides) {
    const ch = TROUBLE.has(g.slug) ? trouble : guideCh;
    const title = `${num(ch)} ${g.title}`;
    ch.sections.push({ slug: g.slug, title, summary: g.description });
    const note = `<small>From \`${g.from}\` in the Nexapp SSE repository.</small>\n\n`;
    await writePage(`${ch.slug}/${g.slug}`, { title, description: g.description, kind: 'guide', updated: lastCommitDay(g.from), mdx: note + mdxSafe(guideLinks(g.body)), md: guideLinks(g.body) });
  }

  // Each chapter's own page and its place in the sidebar. A menu's sub-headings become
  // labelled groups in the sidebar and on the chapter page, as they are in the console.
  for (const ch of chapters) {
    const title = `${ch.n} ${ch.title}`;
    const X: string[] = [];
    const M: string[] = [];
    const pages: string[] = [];
    const folders = new Map<string, { title: string; pages: string[] }>();
    let group: string | undefined;
    let open = false;
    for (const s of ch.sections) {
      if (s.group !== group) {
        if (open) X.push('</Cards>', '');
        if (s.group) {
          X.push(`## ${esc(s.group)}`, '');
          M.push('', `## ${s.group}`, '');
        }
        group = s.group;
        open = false;
      }
      // A sub-heading's screens live in its own folder (its meta.json below); the chapter lists the folder once.
      const [folder, leaf] = s.slug.includes('/') ? s.slug.split('/') : [undefined, s.slug];
      if (folder) {
        if (!folders.has(folder)) {
          folders.set(folder, { title: s.group ?? folder, pages: [] });
          pages.push(folder);
        }
        folders.get(folder)!.pages.push(leaf);
      }
      if (!open) {
        X.push('<Cards>');
        open = true;
      }
      X.push(`  <Card title=${jsx(s.title)} href=${jsx(`${CUR.base}/${ch.slug}/${s.slug}`)}>`, `    ${esc(s.summary)}`, '  </Card>');
      M.push(`- [${s.title}](${CUR.base}/${ch.slug}/${s.slug}/) — ${s.summary}`);
      if (!folder) pages.push(s.slug);
    }
    if (open) X.push('</Cards>', '');
    await writePage(`${ch.slug}/index`, { title, description: ch.lede, kind: 'chapter', updated: man.capturedAt, mdx: X.join('\n'), md: M.join('\n') });
    await writeFile(path.join(CUR.out, ch.slug, 'meta.json'), JSON.stringify({ title, ...(ICONS[ch.title] ? { icon: ICONS[ch.title] } : {}), pages }, null, 2) + '\n');
    for (const [folder, f] of folders) {
      await mkdir(path.join(CUR.out, ch.slug, folder), { recursive: true });
      await writeFile(path.join(CUR.out, ch.slug, folder, 'meta.json'), JSON.stringify({ title: f.title, defaultOpen: true, pages: f.pages }, null, 2) + '\n');
    }
  }

  // The edition's front page, and its place as a tab in the sidebar.
  const sections = chapters.reduce((n, c) => n + c.sections.length, 0);
  const title = `Nexapp SSE User Manual: ${EDITION_TITLE[ed]} edition`;
  const lede = EDITION_LEDE[ed];
  const F = [
    '---',
    `title: ${yaml(title)}`,
    `description: ${yaml(lede)}`,
    'kind: "cover"',
    '---',
    '',
    `<ManualCover title=${jsx(`${EDITION_TITLE[ed]} User Manual`)} lede=${jsx(lede)} start=${jsx(pageUrl(`${intro.slug}/index`))} print=${jsx(`${URL_BASE}/print/${ed}/?print=1`)} facts=${jsx([
      ['Version', consoleVersion()],
      ['Issued', issued],
      ['Chapters', String(chapters.length)],
      ['Sections', String(sections)],
      ['Showing', ed === 'ztna' ? 'A ZTNA console, incl. platform administration' : 'A full SSE console, incl. platform administration'],
    ])} />`,
    '',
    '## Chapters',
    '',
    `<ManualChapters items=${jsx(chapters.map((c) => ({ n: c.n, title: c.title, href: `${CUR.base}/${c.slug}`, meta: plural(c.sections.length, 'section') })))} />`,
    '',
  ];
  await writeFile(path.join(CUR.out, 'index.mdx'), F.join('\n'));
  await writeFile(
    path.join(CUR.out, 'meta.json'),
    JSON.stringify({ title: EDITION_TITLE[ed], description: lede, icon: EDITION_ICON[ed], root: true, pages: ['index', ...chapters.map((c) => c.slug)] }, null, 2) + '\n',
  );

  // llms.txt: the manual's index for assistants and tools, beside the pages' Markdown twins.
  const llms = [`# ${title}`, '', `> ${lede}`, ''];
  for (const c of chapters) {
    llms.push(`## ${c.n} ${c.title}`, '');
    for (const s of c.sections) llms.push(`- [${s.title}](${mdUrl(`${c.slug}/${s.slug}`)}): ${s.summary}`);
    llms.push('');
  }
  await writeFile(path.join(MD_ROOT, CUR.base.slice(1), 'llms.txt'), llms.join('\n'));

  for (const [e, r] of refs) for (const route of [e.route, ...e.selectedRoutes]) routeMap[route] ??= `${r.url}/`;

  const uncaptured = nav.flatMap((g) => g.entries).filter((e) => !byRoute.has(e.route) && !e.sseOnly).map((e) => e.route);
  if (uncaptured.length) console.log(`  ${uncaptured.length} screen(s) added since the last capture (run sse:capture): ${uncaptured.join(', ')}`);
  console.log(
    `sse handbook, ${EDITION_TITLE[ed]} edition: ${chapters.length} chapters, ${sections} sections — ${total} screens (${grounded} described, ${pictured} with a picture, ${gaps.length} without \"?\" text, ${notLive.length} not on the console read, ${sseUnread.length} SSE-only not read), ${guides.length} guides -> ${path.relative(process.cwd(), CUR.out)}`,
  );
  if (notLive.length) {
    console.log(`  screens the console read sent elsewhere (switched off there, or newer than that release):`);
    for (const g of notLive) console.log(`    ${g}`);
  }
  if (gaps.length) {
    console.log(`  screens with no "?" text in the console yet:`);
    for (const g of gaps) console.log(`    ${g}`);
  }
  return { ed, chapters: chapters.map((c) => ({ n: c.n, slug: c.slug, title: c.title, sections: c.sections.length })), screens: total };
}

await main();
