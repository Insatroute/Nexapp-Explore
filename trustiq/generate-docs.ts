/**
 * The Nexapp TrustIQ handbook, generated from the console itself.
 *
 * Input: trustiq-manifest.json, written by the console's own tools/manual-export.js
 * (trustiq/sync.ts runs it). The export opens every menu page of the built console
 * and records what that page really shows: its title and description, tabs, lists
 * and their columns, buttons, the fields of each setting card with their help, and
 * the form behind each Add/New button. Nothing here is written by hand, so a
 * renamed field or a new page reaches the handbook on the next build.
 *
 * Output: content/trustiq/ (one page per console page, grouped as the console's
 * menu is), never committed. A page whose description is missing in the console
 * gets a visible gap marker, never invented prose. Screenshots are used when
 * public/img/trustiq/<page>.png exists (trustiq/capture: the console's
 * tools/manual-shots.js).
 *
 * Run: npm run trustiq   (also part of npm run generate)
 */
import { mkdir, readFile, rm, writeFile, access } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import * as path from 'node:path';
import { generateApi } from './generate-api.ts';

const APP_ROOT = path.resolve(import.meta.dirname, '..');
const MANIFEST = path.join(APP_ROOT, 'trustiq-manifest.json');
const OUT = path.join(APP_ROOT, 'content', 'trustiq');
const SHOTS = path.join(APP_ROOT, 'public', 'img', 'trustiq');

type Field = { name: string; help?: string; kind?: string; required?: boolean; options?: string[] };
type Region = { sections?: { name: string; help?: string }[]; tables?: { title: string; columns: string[] }[]; fields?: Field[]; buttons?: string[]; upcoming?: string[]; kpis?: string[] };
type Tab = Region & { name: string };
type FormStep = { name: string; fields: Field[]; choices: string[] };
type Form = { button: string; title: string; fields: Field[]; steps: string[]; stepDetail?: FormStep[] };
type Card = { card: string; fields: Field[] };
type Page = { id: string; source?: string | null; manualPath?: string; liveUpcoming?: string[]; group: string; label: string; sub: string | null; title: string; description: string; updated?: string | null; actions?: string[]; page?: Region; tabs?: Tab[]; forms?: Form[]; settings?: Card[]; error?: string };
type Group = { label: string; stage: string; step: string | null; items: string[] };
type Guide = { file: string; text: string; updated?: string };
type Manifest = { product: string; version?: string | null; generated: string; source: { commit: string | null }; groups: Group[]; pages: Page[]; guides?: Guide[]; formArticles?: Guide[] };

const exists = (p: string) => access(p).then(() => true, () => false);
/* MDX: plain text only — every character MDX or markdown would read as syntax is escaped */
const md = (t: string) => String(t ?? '').replace(/\s+/g, ' ').trim().replace(/([\\`*_{}[\]<>|#!])/g, '\\$1');
const cell = (t: string) => md(t) || '—';
const slug = (t: string) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const yaml = (t: string) => JSON.stringify(String(t ?? '').replace(/\s+/g, ' ').trim());
/* the opening sentence for the front page; one that is only a question ("Which discovery?") takes its answer with it */
const firstSentence = (t: string) => {
  const m = /^(.+?[.!?])(\s|$)/.exec(t || ''); if (!m) return t || '';
  if (!m[1].endsWith('?')) return m[1];
  const m2 = /^(.+?[.!?])(\s|$)/.exec(t.slice(m[1].length).trim()); return m2 ? `${m[1]} ${m2[1]}` : m[1];
};
/* SDWAN Lite's look (owner, 2 Dec: "user manual theme should match SDWAN Lite"): a metadata line, the description or a warning
   Callout, then compact **Tabs / Columns / Actions** lines with each item in code style, joined by middots; forms on one
   "Forms and drawers" reference page */
const code = (t: string) => '`' + String(t ?? '').replace(/\s+/g, ' ').trim().replace(/`/g, "'") + '`';
const list = (a: string[]) => a.filter(Boolean).map(code).join(' · ');
const anchor = (t: string) => String(t).toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
/* a screen without a description publishes no placeholder (audit 2 Dec 4.1); the generator still counts it as a gap */
const GAP = '';
/* the description after the sentence already shown as the page's summary (audit 2 Dec 5.3: it was printed twice) */
const restOf = (t: string) => { const f = firstSentence(t || ''); return (t || '').slice(f.length).trim(); };
const pathOf = (p: Page) => p.manualPath || `${slug(p.group)}/${p.id}`;
const formTitle = (f: Form) => f.title || f.button;
/* a form's heading in the reference: its title, and the page it opens on when another page has a form of the same title */
let formHeads: Map<Form, string> = new Map();
const formHead = (f: Form) => formHeads.get(f) || formTitle(f);
/* the name a link shows: the title, with the opening button when another form on the same page has the same title */
const formName = (f: Form) => (formHead(f).endsWith(`(${f.button})`) ? formHead(f) : formTitle(f));

function fieldTable(fields: Field[], head = 'Field'): string[] {
  if (!fields.length) return [];
  const withChoices = fields.some((f) => f.options && f.options.length);
  const rows = [`| ${head} | What it does${withChoices ? ' | Choices' : ''} |`, `|---|---|${withChoices ? '---|' : ''}`];
  for (const f of fields) {
    const name = `${md(f.name)}${f.required ? ' (required)' : ''}${f.kind === 'toggle' ? ' (on/off)' : ''}`;
    rows.push(`| ${name} | ${cell(f.help || '')}${withChoices ? ` | ${f.options && f.options.length ? f.options.map(md).join(', ') : '—'}` : ''} |`);
  }
  return rows;
}

/* the compact lines SDWAN Lite uses for what a page or tab shows */
function lines(r: Region | undefined, actions: string[] = []): string[] {
  if (!r && !actions.length) return [];
  const out: string[] = []; const cols = (r?.tables ?? []).flatMap((t) => t.columns);
  if (r?.kpis?.length) out.push(`**Summary:** ${list(r.kpis)}`, '');
  if (cols.length) out.push(`**Columns:** ${list([...new Set(cols)])}`, '');
  const acts = [...new Set([...actions, ...(r?.buttons ?? [])])]; if (acts.length) out.push(`**Actions:** ${list(acts)}`, '');
  if (r?.fields?.length) out.push(...fieldTable(r.fields), '');
  const secs = (r?.sections ?? []).filter((s) => s.help);
  if (secs.length) { for (const s of secs) out.push(`- **${md(s.name)}**: ${md(s.help!)}`); out.push(''); }
  if (r?.upcoming?.length) out.push(`**Upcoming in Nexapp TrustIQ:** ${list(r.upcoming)}`, '');
  return out;
}

async function pageMdx(p: Page, m: Manifest, g: Group): Promise<string> {
  const out: string[] = ['---', `title: ${yaml(p.title || p.label)}`, `description: ${yaml(firstSentence(p.description || ''))}`, 'kind: screen', ...(p.source ? [`source: ${yaml(p.source)}`] : []), `updated: ${yaml(p.updated || m.generated)}`, '---', ''];
  const meta = [`**Menu** ${code([p.group, p.sub, p.label].filter(Boolean).join(' › '))}`]; if (g.step) meta.push(`**Stage** ${code(`${g.step} ${g.stage}`)}`);
  out.push(meta.join(' · '), '');
  { const rest = p.description ? restOf(p.description) : GAP; if (rest) out.push(md(rest), ''); }
  const shot = (await exists(path.join(SHOTS, `${p.id}.webp`))) ? `${p.id}.webp` : (await exists(path.join(SHOTS, `${p.id}.png`))) ? `${p.id}.png` : null;
  if (shot) out.push(`![${md(`The ${p.title || p.label} page`)}](/img/trustiq/${shot})`, '');
  if (p.tabs?.length) {
    out.push(`**Tabs:** ${list(p.tabs.map((t) => t.name))}`, '', ...lines(p.page, p.actions));
    for (const t of p.tabs) { const body = lines(t); if (body.length) out.push(`### ${md(t.name)}`, '', ...body); }
  } else out.push(...lines(p.page, p.actions));
  /* the product's wording for what a live server marks Upcoming (audit 2 Dec 2.1) */
  if (p.liveUpcoming?.length) out.push('<Callout type="info">', `**Upcoming in Nexapp TrustIQ:** ${list(p.liveUpcoming)}.`, '</Callout>', '');
  if (p.forms?.length) out.push(`**Opens:** ${p.forms.map((f) => { const a = articleOf(p, f); return `[${code(formName(f))}](/trustiq/${a ?? `reference/${pathOf(p).split('/')[0]}#${anchor(formHead(f))}`})`; }).join(' · ')} — see [Forms and drawers](/trustiq/reference/${pathOf(p).split('/')[0]}).`, '');
  if (p.settings?.length) {
    out.push('## Settings', '', 'Each card shows the current values. **Edit** on the card opens them in a form, and **Save** applies the change.', '');
    for (const c of p.settings) out.push(`### ${md(c.card)}`, '', ...fieldTable(c.fields, 'Setting'), '');
  }
  /* every guide that uses this screen, so a screen page always leads on to the task (audit 3 Dec 1.6: 16 screens were linked
     from no guide and none linked to one) */
  const related = (m.guides ?? []).filter((gd) => new RegExp(`\\[\\[${p.id}(\\|[^\\]]*)?\\]\\]`).test(gd.text)).map((gd) => {
    const head = (/^---\n([\s\S]*?)\n---/.exec(gd.text) || ['', ''])[1];
    const t = (/^title:\s*(.*)$/m.exec(head) || ['', gd.file])[1].replace(/^["']|["']$/g, '');
    const ch = /^chapter:\s*introduction\s*$/m.test(head) ? 'introduction' : 'guides';
    return `- [${md(t)}](/trustiq/${ch}/${gd.file.replace(/\.mdx?$/, '').replace(/^\d+[a-z]?[-_]/, '')})`;
  });
  if (related.length) out.push('## Guides that use this page', '', ...related, '');
  return out.join('\n');
}

const m: Manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
/* the newest change among everything the manual is made from: the date of pages that list the rest (front page, forms reference) */
const newest = [...m.pages.map((p) => p.updated), ...(m.guides ?? []).map((g) => g.updated), ...(m.formArticles ?? []).map((a) => a.updated)].filter((x): x is string => !!x).sort((a, b) => +new Date(a) - +new Date(b)).pop() || m.generated;
/* the handbook names only Nexapp TrustIQ: an engine vendor name fails the build instead of being published */
const VEND = new RegExp(['pac', 'ket', '\\s*', 'fence'].join(''), 'i');
if (VEND.test(JSON.stringify(m))) throw new Error('trustiq-manifest.json names the engine vendor: fix the console text, then export again');
const broken = m.pages.filter((p) => p.error); if (broken.length) throw new Error(`the console export failed on: ${broken.map((p) => p.id).join(', ')}`);

await rm(OUT, { recursive: true, force: true }); await mkdir(OUT, { recursive: true });
{ const count = new Map<string, number>(); const onPage = new Map<string, number>();
  for (const pg of m.pages) for (const f of pg.forms ?? []) { count.set(formTitle(f), (count.get(formTitle(f)) || 0) + 1); onPage.set(`${pg.id}|${formTitle(f)}`, (onPage.get(`${pg.id}|${formTitle(f)}`) || 0) + 1); }
  /* a title used on several pages names its page; one used twice on the same page names the button that opens it */
  formHeads = new Map(); for (const pg of m.pages) for (const f of pg.forms ?? []) formHeads.set(f, (onPage.get(`${pg.id}|${formTitle(f)}`) || 0) > 1 ? `${formTitle(f)} (${f.button})` : (count.get(formTitle(f)) || 0) > 1 ? `${formTitle(f)} (${pg.title || pg.label})` : formTitle(f)); }
const byId = new Map(m.pages.map((p) => [p.id, p]));
/* where each form's full article will live (forms/<section>/<name>), worked out before any page is written so links can point at it */
const formArticle = new Map<string, string>(); /* "<page id>|<form title>|<button>" and "<page id>|<form title>" → its manual path */
for (const a of m.formArticles ?? []) { const head = (/^---\n([\s\S]*?)\n---\n/.exec(a.text) || ['', ''])[1]; const get = (k: string) => { const x = new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(head); return x ? x[1].trim().replace(/^["']|["']$/g, '') : ''; };
  const pg = byId.get(get('page')); if (!pg) continue; const at = `forms/${pathOf(pg).split('/')[0]}/${a.file.replace(/^forms\//, '').replace(/\.mdx?$/, '')}`;
  formArticle.set(`${pg.id}|${get('title')}|${get('button')}`, at); if (!formArticle.has(`${pg.id}|${get('title')}`)) formArticle.set(`${pg.id}|${get('title')}`, at); }
/* two forms on one page can share a title (Add address record from Add IPv4 record and Add IPv6 record): the button decides */
const articleOf = (pg: Page, f: Form) => formArticle.get(`${pg.id}|${formTitle(f)}|${f.button}`) ?? formArticle.get(`${pg.id}|${formTitle(f)}`);
const groupDirs: string[] = []; let n = 0; let gaps = 0; let shots = 0;
for (const g of m.groups) {
  const ids = g.items.filter((id) => byId.has(id)); if (!ids.length) continue;
  const dir = pathOf(byId.get(ids[0])!).split('/')[0]; groupDirs.push(dir); await mkdir(path.join(OUT, dir), { recursive: true });
  const names: string[] = [];
  for (const id of ids) { const p = byId.get(id)!; const name = pathOf(p).split('/')[1]; names.push(name); await writeFile(path.join(OUT, dir, `${name}.mdx`), await pageMdx(p, m, g)); n++; if (!p.description) gaps++; if ((await exists(path.join(SHOTS, `${id}.webp`))) || (await exists(path.join(SHOTS, `${id}.png`)))) shots++; }
  await writeFile(path.join(OUT, dir, 'meta.json'), JSON.stringify({ title: g.label, pages: names }, null, 2));
}
/* Task guides: step-by-step, written beside the console code (docs/manual/guides) in the console's own words. [[page-id]] or
   [[page-id|text]] becomes a link to that page; an id the console does not have fails the build */
/* a page with `chapter: introduction` in its front matter opens the manual instead (owner, 2 Dec: "add an introduction for
   Nexapp TrustIQ NAC"), as chapter 1 "Introduction to Nexapp TrustIQ NAC" */
const guideList: { name: string; title: string; description: string; order: number }[] = [];
const introList: { name: string; title: string; description: string; order: number }[] = [];
const chapterOf = (g: Guide) => (/^chapter:\s*introduction\s*$/m.test((/^---\n([\s\S]*?)\n---\n/.exec(g.text) || ['', ''])[1]) ? 'introduction' : 'guides');
if (m.guides?.length) {
  await mkdir(path.join(OUT, 'guides'), { recursive: true }); await mkdir(path.join(OUT, 'introduction'), { recursive: true });
  for (const g of m.guides) {
    const name = g.file.replace(/\.mdx?$/, '').replace(/^\d+[a-z]?[-_]/, '');
    const fm = /^---\n([\s\S]*?)\n---\n/.exec(g.text); const head = fm ? fm[1] : '';
    const get = (k: string) => { const x = new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(head); return x ? x[1].trim().replace(/^["']|["']$/g, '') : ''; };
    const body = g.text.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]*))?\]\]/g, (_, id: string, text?: string) => {
      const p = byId.get(id); if (!p) throw new Error(`guide ${g.file} names a page the console does not have: ${id}`);
      return `[${md(text || p.title || p.label)}](/trustiq/${pathOf(p)})`; });
    const ch = chapterOf(g);
    const extra = [`kind: ${ch === 'introduction' ? 'intro' : 'guide'}`, `source: ${yaml(`docs/manual/guides/${g.file}`)}`, ...(g.updated ? [`updated: ${yaml(g.updated)}`] : [])].join('\n');
    await writeFile(path.join(OUT, ch, `${name}.mdx`), body.replace(/^---\n/, `---\n${extra}\n`));
    (ch === 'introduction' ? introList : guideList).push({ name, title: get('title') || name, description: get('description'), order: +get('order') || 999 });
  }
  for (const l of [guideList, introList]) l.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  await writeFile(path.join(OUT, 'guides', 'meta.json'), JSON.stringify({ title: 'Task guides', pages: guideList.map((x) => x.name) }, null, 2));
  if (introList.length) await writeFile(path.join(OUT, 'introduction', 'meta.json'), JSON.stringify({ title: 'Introduction to Nexapp TrustIQ NAC', pages: introList.map((x) => x.name) }, null, 2));
}
/* Forms chapter (owner, 2 Dec: "this should be full help"): the full article for each console form, written beside the console code
   (docs/manual/forms), one page each, grouped by the console section of the page it opens on. The console's Guide shows the same
   article beside the open form */
const resolveLinks = (file: string, text: string) => text.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]*))?\]\]/g, (_, id: string, label?: string) => {
  const pg = byId.get(id); if (!pg) throw new Error(`${file} names a page the console does not have: ${id}`);
  return `[${md(label || pg.title || pg.label)}](/trustiq/${pathOf(pg)})`; });
const formGroups = new Map<string, { label: string; names: string[] }>();
if (m.formArticles?.length) {
  for (const a of m.formArticles) {
    const fm = /^---\n([\s\S]*?)\n---\n/.exec(a.text); const head = fm ? fm[1] : '';
    const get = (k: string) => { const x = new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(head); return x ? x[1].trim().replace(/^["']|["']$/g, '') : ''; };
    const pg = byId.get(get('page')); if (!pg) throw new Error(`${a.file} is for a page the console does not have: ${get('page')}`);
    const gdir = pathOf(pg).split('/')[0]; const name = a.file.replace(/^forms\//, '').replace(/\.mdx?$/, '');
    await mkdir(path.join(OUT, 'forms', gdir), { recursive: true });
    const extra = ['kind: form', `source: ${yaml(`docs/manual/${a.file}`)}`, `updated: ${yaml(a.updated || m.generated)}`].join('\n');
    /* two articles for one page with the same title are told apart in the contents by the button that opens each */
    const twin = m.formArticles.some((b) => b !== a && new RegExp(`^page:\\s*${get('page')}\\s*$`, 'm').test(b.text) && new RegExp(`^title:\\s*["']?${get('title').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']?\\s*$`, 'm').test(b.text));
    let text = resolveLinks(a.file, a.text);
    if (twin && get('button')) text = text.replace(/^(---\n[\s\S]*?)^title:.*$/m, `$1title: ${yaml(`${get('title')} (${get('button')})`)}`);
    await writeFile(path.join(OUT, 'forms', gdir, `${name}.mdx`), text.replace(/^---\n/, `---\n${extra}\n`));
    const g = formGroups.get(gdir) || { label: pg.group, names: [] }; g.names.push(name); formGroups.set(gdir, g);
  }
  const dirs = groupDirs.filter((d) => formGroups.has(d));
  for (const d of dirs) await writeFile(path.join(OUT, 'forms', d, 'meta.json'), JSON.stringify({ title: formGroups.get(d)!.label, pages: formGroups.get(d)!.names }, null, 2));
  await writeFile(path.join(OUT, 'forms', 'meta.json'), JSON.stringify({ title: 'Forms', pages: dirs }, null, 2));
}
/* Forms and drawers: every form, every step (owner, 2 Dec: "make sure each and everything is covered"), one page per console
   section (owner, 3 Dec: "high performance": all 83 forms on one page was 1 MB and 8,000 elements), with an overview page */
const forms = m.pages.flatMap((p) => (p.forms ?? []).map((f) => ({ f, p })));
const bySection = new Map<string, { label: string; lines: string[]; count: number }>();
const seen = new Set<string>();
for (const { f, p } of forms) { const key = `${formTitle(f)}|${p.id}|${f.button}`; if (seen.has(key)) continue; seen.add(key);
  const sec = pathOf(p).split('/')[0]; const S = bySection.get(sec) ?? { label: p.group, lines: [], count: 0 }; bySection.set(sec, S); S.count++;
  const F = S.lines;
  const steps = f.stepDetail?.length ? f.stepDetail : [{ name: '', fields: f.fields, choices: [] }];
  const full = articleOf(p, f);
  F.push(`## ${md(formHead(f))} [#${anchor(formHead(f))}]`, '', ...(full ? [`Full help: [${md(formName(f))}](/trustiq/${full})`, ''] : []), `**Opened from** [${code(p.title || p.label)}](/trustiq/${pathOf(p)}) with ${code(f.button)}${f.steps.length > 1 ? ` · **Steps** ${list(f.steps)}` : ''}`, '');
  const multi = steps.length > 1;
  steps.forEach((st, k) => {
    if (multi) F.push(`### Step ${k + 1}: ${md(st.name || `Step ${k + 1}`)}`, '');
    if (st.fields.length) F.push(...fieldTable(st.fields), '');
    if (st.choices.length) F.push(`**Choices:** ${list(st.choices)}`, '');
    if (!st.fields.length && !st.choices.length) F.push(multi && k === steps.length - 1 ? 'Check what you entered, then confirm.' : 'Nothing to fill in on this step.', '');
  });
}
await mkdir(path.join(OUT, 'reference'), { recursive: true });
const secOrder = groupDirs.filter((d) => bySection.has(d));
for (const d of secOrder) { const S = bySection.get(d)!;
  await writeFile(path.join(OUT, 'reference', `${d}.mdx`), ['---', `title: ${yaml(`Forms: ${S.label}`)}`, 'kind: reference', `updated: ${yaml(newest)}`, `description: ${yaml(`Every form the ${S.label} pages open, step by step, with its fields and choices.`)}`, '---', '',
    '<Callout>', 'The steps, fields and choices here are read from the console itself. A field that depends on another answer may not', 'appear until that answer is given.', '</Callout>', '', ...S.lines].join('\n')); }
await writeFile(path.join(OUT, 'reference', 'forms.mdx'), ['---', 'title: Forms and drawers', 'kind: reference', `updated: ${yaml(newest)}`, `description: ${yaml('Every form the console opens to add or set up something: what it is called, where it opens, each step, and the fields and choices on each step.')}`, '---', '',
  'Adding or setting up something in this console happens in a form that opens over the page. The forms are listed by console', 'section, each with every step, its fields and its choices. Each one also has its own article in the **Forms** chapter.', '',
  ...secOrder.map((d) => `- [${md(bySection.get(d)!.label)}](/trustiq/reference/${d}): ${bySection.get(d)!.count} form${bySection.get(d)!.count === 1 ? '' : 's'}`), ''].join('\n'));
await writeFile(path.join(OUT, 'reference', 'meta.json'), JSON.stringify({ title: 'Reference', pages: ['forms', ...secOrder] }, null, 2));
/* the front page: the console's menu, in its order, one line per screen */
/* the front page and the contents, in the form of the SDWAN Lite user manual (owner, 2 Dec: "match the theme"): chapters in reading
   order — Get started, the task guides, the console's menu sections, then the reference — each numbered in the side bar, and a
   front page with the manual's title, what it covers, Start reading, the document facts and a grid of numbered chapters */
/* the API reference (trustiq/generate-api.ts): its own chapter before the reference, when the console's API description is here */
const api = await generateApi(APP_ROOT, OUT);
const chapterDirs = [...(introList.length ? ['introduction'] : []), ...groupDirs.filter((d) => d === 'get-started'), ...(guideList.length ? ['guides'] : []), ...groupDirs.filter((d) => d !== 'get-started'), ...(formArticle.size ? ['forms'] : []), ...(api ? [api.dir] : []), 'reference'];
/* a Lucide icon for each chapter in the contents (owner, 2 Dec: "add similar icons"); a chapter without one simply has none */
const CHAPTER_ICON: Record<string, string> = { introduction: 'Info', 'get-started': 'Rocket', guides: 'ListChecks', home: 'House', 'network-intelligence': 'Radar', profiling: 'Tag',
  'users-and-guests': 'Users', compliance: 'ShieldCheck', policies: 'Workflow', 'guest-portal': 'DoorOpen', network: 'Network', certificates: 'FileBadge', logs: 'ScrollText', reports: 'ChartColumn', settings: 'Settings', forms: 'ClipboardList', api: 'Code', reference: 'Bookmark' };
const chapters: { n: number; dir: string; title: string; first: string; count: number }[] = [];
for (const dir of chapterDirs) {
  const mp = path.join(OUT, dir, 'meta.json'); const meta = JSON.parse(await readFile(mp, 'utf8')) as { title: string; pages: string[] };
  /* a chapter of sub-folders (Forms) opens on the first page of its first folder and counts every page in them */
  const sub = (p: string) => path.join(OUT, dir, p, 'meta.json');
  const nested = meta.pages.length > 0 && meta.pages.every((p) => existsSync(sub(p)));
  const inner = nested ? meta.pages.map((p) => (JSON.parse(readFileSync(sub(p), 'utf8')) as { pages: string[] }).pages) : [];
  const first = nested ? `/trustiq/${dir}/${meta.pages[0]}/${inner[0][0]}` : meta.pages[0] === 'index' ? `/trustiq/${dir}` : `/trustiq/${dir}/${meta.pages[0]}`;
  const n = chapters.length + 1; chapters.push({ n, dir, title: meta.title, first, count: nested ? inner.reduce((a, x) => a + x.length, 0) : meta.pages.length });
  await writeFile(mp, JSON.stringify({ ...meta, ...(CHAPTER_ICON[dir] ? { icon: CHAPTER_ICON[dir] } : {}) }, null, 2));
}
const sections = chapters.reduce((a, c) => a + c.count, 0);
const start = chapters[0].first;
const attr = (v: string) => JSON.stringify(v);
const idx: string[] = ['---', 'title: Introduction and contents', 'icon: BookOpen', 'kind: home', `updated: ${yaml(newest)}`, `description: ${yaml('How to find, identify, check and control every device on your network with the Nexapp TrustIQ console.')}`, '---', '',
  `<TqHero product="Nexapp TrustIQ" lead=${attr('How to find, identify, check and control every device on your network with the Nexapp TrustIQ console.')} start=${attr(start)} pdf />`, '',
  /* no issue date (owner, 2 Dec: "do not mark the date") */
  `<TqFacts items={[${[['Version', m.version || 'current'], ['Chapters', String(chapters.length)], ['Sections', String(sections)]].map(([k, v]) => `[${attr(k)}, ${attr(v)}]`).join(', ')}]} />`, '',
  '## Chapters', '', '<TqChapters>', ...chapters.map((c) => `<TqChapter n={${c.n}} title=${attr(c.title)} href=${attr(c.first)} sections={${c.count}} />`), '</TqChapters>', '',
  '## How to read this manual', '',
  'The **Introduction** explains what Nexapp TrustIQ is and how a device gets access. **Get started** covers the set-up wizard that prepares a new server, and the **Task guides** walk through the jobs most teams do first, step by step. The chapters after them follow the console\'s menu, one page for each screen, in the order most teams set Nexapp TrustIQ up: discover the devices, profile them, verify who and how healthy they are, then enforce the right access. **Forms** explains every form the console opens, field by field.', '',
  '<Callout>', 'The screen pages and the forms reference are read from the console itself, so their buttons, tabs, columns and fields are what the console shows today. The introduction, task guides and form articles are written beside the console\'s code and checked against it on every build. Screenshots and counts come from the console\'s demo data, never from a customer network.', `This edition was generated from console build ${code(m.source.commit || 'local')}.`, '</Callout>', ''];
await writeFile(path.join(OUT, 'index.mdx'), idx.join('\n'));
await writeFile(path.join(OUT, 'meta.json'), JSON.stringify({ pages: ['index', ...chapterDirs] }, null, 2));
/* Markdown for "Copy Markdown", llms.txt and llms-full.txt comes from Fumadocs itself (includeProcessedMarkdown, app/trustiq-md and
   app/trustiq/llms*.txt); dates and source files are frontmatter. Leftovers of the earlier hand-made copies are removed */
await rm(path.join(APP_ROOT, 'public', 'trustiq-md'), { recursive: true, force: true });
for (const f of ['trustiq-updated.json', 'trustiq-sources.json']) await rm(path.join(APP_ROOT, f), { force: true });
console.log(`trustiq: ${guideList.length} task guides, ${n} pages in ${groupDirs.length} sections, ${seen.size} forms, ${n - gaps} sourced, ${gaps} gaps, ${shots} screenshots → content/trustiq/`);
