/**
 * Builds the Nexapp 5G Router User Manual (content/5g-router) from:
 *  - nexapp-5g/menu-manifest.json: the web interface's menu, read from the router;
 *  - nexapp-5g/manual/: the manual's text, one folder per chapter (NN-slug/_chapter.md) and one
 *    Markdown file per section (NN-slug.md). Plain Markdown, so the people who know the router
 *    can write it without knowing MDX; this turns it into pages.
 *
 * The build fails rather than publish something wrong:
 *  - a word from config.ts FORBIDDEN (the software the firmware is built from, file paths,
 *    system interface names, test-bench details) anywhere in the manual's text;
 *  - a section whose `menu:` names a page the router's menu does not have;
 *  - a link to a section that does not exist.
 * A menu page no section covers is listed (an error with --strict).
 *
 *   npm run 5g:generate              write content/5g-router and its Markdown twins
 *   npm run 5g:check                 the checks alone, nothing written
 */
import { mkdir, readFile, readdir, rm, writeFile, access } from 'node:fs/promises';
import * as path from 'node:path';
import { FORBIDDEN, IMG, MANIFEST, MANUAL, MD_OUT, MODEL, OUT, PRODUCT, URL_BASE } from './config.ts';

type Front = Record<string, string>;
type Section = { file: string; slug: string; n: number; front: Front; body: string };
/** `label` is the chapter's number as printed: 1, 2, 2A (a lettered folder such as 02a-flows follows chapter 2), 3. */
type Chapter = { dir: string; slug: string; n: number; label: string; front: Front; body: string; sections: Section[] };
type Manifest = { firmware: { version: string; read: string }; groups: { key: string; label: string; pages: { key: string; label: string; page: string }[] }[] };

const CHECK_ONLY = process.argv.includes('--check');
const STRICT = process.argv.includes('--strict');
const ICONS = new Set(['Info', 'Rocket', 'Activity', 'Network', 'Globe', 'AppWindow', 'Lock', 'Route', 'Shield', 'Settings', 'Terminal', 'LifeBuoy', 'BookOpen', 'Wifi', 'Router', 'ListChecks', 'CircleHelp', 'BookA']);

const errors: string[] = [];
const warnings: string[] = [];

/* ------------------------------------------------------------------ reading ---- */

/** `---\nkey: value\n---\nbody`. Values may be quoted. */
function parseFront(text: string, file: string): { front: Front; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) {
    errors.push(`${file}: no front matter (--- title: … ---)`);
    return { front: {}, body: text };
  }
  const front: Front = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) {
      errors.push(`${file}: front matter line not understood: ${line}`);
      continue;
    }
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    front[kv[1]] = v;
  }
  return { front, body: m[2].replace(/\r\n/g, '\n').trim() };
}

const numbered = (name: string) => /^(\d+)-([a-z0-9-]+)\.md$/.exec(name);
/** A chapter folder: 04-network, or 02a-flows for a chapter numbered 2A that follows chapter 2. */
const chapterDir = (name: string) => /^(\d+)([a-z]?)-([a-z0-9-]+)$/.exec(name);

async function readManual(): Promise<Chapter[]> {
  const chapters: Chapter[] = [];
  let num = 0;
  const dirs = (await readdir(MANUAL, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  for (const dir of dirs) {
    const m = chapterDir(dir);
    if (!m) {
      errors.push(`manual/${dir}: a chapter folder is named NN-slug (e.g. 04-network) or NNa-slug (e.g. 02a-flows)`);
      continue;
    }
    const chapFile = path.join(MANUAL, dir, '_chapter.md');
    let chap: { front: Front; body: string } = { front: {}, body: '' };
    try {
      const raw = await readFile(chapFile, 'utf8');
      scan(raw, `manual/${dir}/_chapter.md`);
      chap = parseFront(raw, `manual/${dir}/_chapter.md`);
    } catch {
      errors.push(`manual/${dir}: _chapter.md is missing`);
    }
    for (const k of ['title', 'description']) if (!chap.front[k]) errors.push(`manual/${dir}/_chapter.md: needs ${k}`);
    if (chap.front.icon && !ICONS.has(chap.front.icon)) errors.push(`manual/${dir}/_chapter.md: icon must be one of ${[...ICONS].join(', ')}`);
    const files = (await readdir(path.join(MANUAL, dir))).filter((f) => f.endsWith('.md') && f !== '_chapter.md').sort();
    const sections: Section[] = [];
    for (const f of files) {
      const sm = numbered(f);
      const rel = `manual/${dir}/${f}`;
      if (!sm) {
        errors.push(`${rel}: a section file is named NN-slug.md (e.g. 03-dhcp-server.md)`);
        continue;
      }
      const raw = await readFile(path.join(MANUAL, dir, f), 'utf8');
      scan(raw, rel);
      const { front, body } = parseFront(raw, rel);
      for (const k of ['title', 'description']) if (!front[k]) errors.push(`${rel}: needs ${k}`);
      if (/^\d/.test(front.title ?? '')) errors.push(`${rel}: write the title without its number; the generator numbers it`);
      if (/^#\s/m.test(body)) errors.push(`${rel}: no "# " heading in the body; the title is the page's heading. Start sections at "## "`);
      sections.push({ file: rel, slug: sm[2], n: sections.length + 1, front, body });
    }
    const slugs = new Set<string>();
    for (const s of sections) {
      if (slugs.has(s.slug)) errors.push(`manual/${dir}: two sections are called ${s.slug}`);
      slugs.add(s.slug);
    }
    if (m[2] && !num) errors.push(`manual/${dir}: a lettered chapter must follow a numbered one`);
    const label = m[2] ? `${num}${m[2].toUpperCase()}` : String(++num);
    chapters.push({ dir, slug: m[3], n: chapters.length + 1, label, front: chap.front, body: chap.body, sections });
  }
  return chapters;
}

/** A forbidden word anywhere in a source file: reported with its line. */
function scan(raw: string, file: string) {
  raw.split(/\r?\n/).forEach((line, i) => {
    for (const f of FORBIDDEN) {
      const m = f.re.exec(line);
      if (m) errors.push(`${file}:${i + 1}: "${m[0]}" (${f.why}) must not appear in the manual`);
    }
  });
}

/* ------------------------------------------------------------------ writing ---- */

const pageUrl = (c: Chapter, s?: Section) => `${URL_BASE}/${c.slug}${s ? `/${s.slug}` : ''}`;

/** Resolves (@chapter/section#anchor) links; a missing target is an error. */
function resolveLinks(text: string, file: string, chapters: Chapter[], base: string): string {
  return text.replace(/\]\(@([a-z0-9-]+)(?:\/([a-z0-9-]+))?(#[^)\s]*)?\)/g, (_all, c: string, s: string | undefined, hash: string | undefined) => {
    const chap = chapters.find((x) => x.slug === c);
    const sec = s ? chap?.sections.find((x) => x.slug === s) : undefined;
    if (!chap || (s && !sec)) {
      errors.push(`${file}: link to @${c}${s ? '/' + s : ''}: no such ${s ? 'section' : 'chapter'}`);
      return `](${base}${URL_BASE})`;
    }
    return `](${base}${pageUrl(chap, sec)}${hash ?? ''})`;
  });
}

/** Text outside code: braces and angle brackets would be read as MDX, so they are escaped. */
function escapeText(t: string): string {
  return t
    .split(/(`+[^`]*?`+)/g)
    .map((part, i) => (i % 2 ? part : part.replace(/[{}]/g, (c) => '\\' + c).replace(/</g, '&lt;')))
    .join('');
}

const ALERTS: Record<string, { type: string; title?: string }> = {
  NOTE: { type: 'info' },
  TIP: { type: 'info', title: 'Tip' },
  IMPORTANT: { type: 'warn', title: 'Important' },
  WARNING: { type: 'warn', title: 'Warning' },
  CAUTION: { type: 'error', title: 'Caution' },
  GAP: { type: 'warn', title: 'To be confirmed' },
};

/** Plain Markdown -> MDX: GitHub-style alerts become Callouts, everything outside code is escaped. */
function toMdx(md: string): string {
  const out: string[] = [];
  const blocks = md.replace(/<!--[\s\S]*?-->/g, '').split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/m);
  blocks.forEach((b, i) => {
    if (i % 2) return void out.push(b);
    const lines = b.split('\n');
    for (let j = 0; j < lines.length; j++) {
      const a = /^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|GAP)\]\s*(.*)$/.exec(lines[j]);
      if (!a) {
        out.push(escapeText(lines[j]));
        continue;
      }
      const kind = ALERTS[a[1]];
      const inner: string[] = a[2] ? [a[2]] : [];
      while (j + 1 < lines.length && /^>/.test(lines[j + 1])) inner.push(lines[++j].replace(/^>\s?/, ''));
      out.push(`<Callout type=${JSON.stringify(kind.type)}${kind.title ? ` title=${JSON.stringify(kind.title)}` : ''}>`, '', ...inner.map(escapeText), '', '</Callout>');
    }
  });
  return out.join('\n');
}

const jsx = (v: unknown) => `{${JSON.stringify(v)}}`;
const yaml = (o: Record<string, string | number | undefined>) =>
  ['---', ...Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${JSON.stringify(v)}`), '---', ''].join('\n');
const minutes = (md: string) => Math.max(1, Math.round(md.split(/\s+/).length / 200));

/** "Network > LAN; Network > VLANs" -> [["Network","LAN"], ["Network","VLANs"]], each checked against the menu. */
function menuRefs(s: Section, manifest: Manifest, used: Set<string>): string[][] {
  if (!s.front.menu) return [];
  return s.front.menu.split(';').map((ref) => {
    const [g, p] = ref.split('>').map((x) => x.trim());
    const group = manifest.groups.find((x) => x.label === g);
    const page = group?.pages.find((x) => x.label === p);
    if (!group || !page) errors.push(`${s.file}: menu "${ref.trim()}" is not in the router's menu (see nexapp-5g/menu-manifest.json)`);
    else used.add(`${group.key}/${page.key}`);
    return [g, p];
  });
}

async function exists(p: string) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const manifest: Manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
  const chapters = await readManual();
  const used = new Set<string>();
  const refs = new Map<Section, string[][]>();
  for (const c of chapters) for (const s of c.sections) refs.set(s, menuRefs(s, manifest, used));
  // links are resolved once here so a broken one is reported even with --check
  for (const c of chapters) {
    resolveLinks(c.body, `manual/${c.dir}/_chapter.md`, chapters, '');
    for (const s of c.sections) resolveLinks(s.body, s.file, chapters, '');
  }
  const missing = manifest.groups.flatMap((g) => g.pages.filter((p) => !used.has(`${g.key}/${p.key}`)).map((p) => `${g.label} > ${p.label}`));
  if (missing.length) (STRICT ? errors : warnings).push(`menu pages no section covers (${missing.length}): ${missing.join('; ')}`);

  const total = chapters.reduce((n, c) => n + c.sections.length, 0);
  for (const w of warnings) console.warn(`5g manual: warning: ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`5g manual: ${e}`);
    console.error(`5g manual: ${errors.length} error(s), nothing written.`);
    process.exit(1);
  }
  console.log(`5g manual: ${chapters.length} chapters, ${total} sections; ${manifest.groups.reduce((n, g) => n + g.pages.length, 0) - missing.length} of ${manifest.groups.reduce((n, g) => n + g.pages.length, 0)} menu pages covered.`);
  if (CHECK_ONLY) return;

  const today = new Date().toISOString().slice(0, 10);
  const issued = new Date(today).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const version = manifest.firmware.version;
  await rm(OUT, { recursive: true, force: true });
  await rm(MD_OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  await mkdir(MD_OUT, { recursive: true });
  // Generated, never committed (as content/sse is).
  await writeFile(path.join(OUT, '.gitignore'), '*\n');
  await writeFile(path.join(MD_OUT, '.gitignore'), '*\n');
  const twin = async (rel: string, md: string) => {
    await mkdir(path.dirname(path.join(MD_OUT, rel)), { recursive: true });
    await writeFile(path.join(MD_OUT, rel), md);
  };
  const lede = `How to install, set up and look after the ${PRODUCT} (${MODEL}) from its web interface and its command line.`;
  let gaps = 0;

  for (const c of chapters) {
    const ctitle = `${c.label} ${c.front.title}`;
    const cdir = path.join(OUT, c.slug);
    await mkdir(cdir, { recursive: true });
    await writeFile(path.join(cdir, 'meta.json'), JSON.stringify({ title: ctitle, icon: c.front.icon, pages: c.sections.map((s) => s.slug) }, null, 2) + '\n');
    const intro = resolveLinks(c.body, c.dir, chapters, '');
    const cards = c.sections.map((s) => `  <Card title=${jsx(`${c.label}.${s.n} ${s.front.title}`)} href=${jsx(pageUrl(c, s))}>\n    ${escapeText(s.front.description)}\n  </Card>`);
    await writeFile(
      path.join(cdir, 'index.mdx'),
      yaml({ title: ctitle, description: c.front.description, kind: 'chapter', updated: today, minutes: minutes(c.body), markdown: `/md/5g-router/${c.slug}/index.md` }) +
        `\n${intro ? toMdx(intro) + '\n\n' : ''}<Cards>\n${cards.join('\n')}\n</Cards>\n`,
    );
    await twin(
      `${c.slug}/index.md`,
      `# ${ctitle}\n\n${c.front.description}\n\n${resolveLinks(c.body, c.dir, chapters, '/kb')}\n\n${c.sections.map((s) => `- [${c.label}.${s.n} ${s.front.title}](/kb${pageUrl(c, s)}/): ${s.front.description}`).join('\n')}\n`,
    );

    for (const s of c.sections) {
      const title = `${c.label}.${s.n} ${s.front.title}`;
      const flow = c.front.kind === 'flows';
      const body = resolveLinks(s.body, s.file, chapters, '');
      gaps += (s.body.match(/\[!GAP\]/g) ?? []).length;
      const head: string[] = [];
      const trail = refs.get(s) ?? [];
      if (trail.length)
        head.push(`<RouterMeta trails=${jsx(trail)} who=${jsx(s.front.who || (flow ? 'Administrators.' : 'Administrators. Guest accounts can look but not change.'))}${flow ? ` label=${jsx('Who can do it')}` : ''} />`);
      const img = path.join(IMG, c.slug, `${s.slug}.png`);
      if (await exists(img)) head.push(`<Shot src=${jsx(`/kb/5g-router/img/${c.slug}/${s.slug}.png`)} alt=${jsx(s.front.alt ?? `The ${s.front.title} page`)} eager />`);
      await writeFile(
        path.join(cdir, `${s.slug}.mdx`),
        yaml({ title, description: s.front.description, kind: flow ? 'flow' : trail.length ? 'screen' : 'topic', updated: today, minutes: minutes(s.body), markdown: `/md/5g-router/${c.slug}/${s.slug}.md` }) +
          `\n${head.length ? head.join('\n\n') + '\n\n' : ''}${toMdx(body)}\n`,
      );
      await twin(
        `${c.slug}/${s.slug}.md`,
        `# ${title}\n\n${s.front.description}\n\n${trail.length ? `Menu: ${trail.map((t) => t.join(' > ')).join('; ')}\n\n` : ''}${resolveLinks(s.body, s.file, chapters, '/kb')}\n`,
      );
    }
  }

  const facts: [string, string][] = [
    ['Model', MODEL],
    ['Firmware', version],
    ['Issued', issued],
    ['Chapters', String(chapters.length)],
    ['Sections', String(total)],
  ];
  const items = chapters.map((c) => ({
    n: c.label, title: c.front.title, href: pageUrl(c), icon: c.front.icon,
    count: c.sections.length, meta: `${c.sections.length} section${c.sections.length === 1 ? '' : 's'}`,
  }));
  await writeFile(
    path.join(OUT, 'index.mdx'),
    yaml({ title: `${PRODUCT} User Manual`, description: lede, kind: 'cover' }) +
      `\n<ManualCover title=${jsx(`${PRODUCT} User Manual`)} lede=${jsx(lede)} start=${jsx(pageUrl(chapters[0]))} print=${jsx(`${URL_BASE}/print/?print=1`)} facts=${jsx(facts)} />\n\n` +
      `<ManualChapters items=${jsx(items)} />\n\n` +
      `<small>For the ${PRODUCT} (${MODEL}) with firmware ${version}. The menu it follows is read from that firmware, so every page matches what the router shows.</small>\n`,
  );
  await writeFile(path.join(OUT, 'meta.json'), JSON.stringify({ title: PRODUCT, pages: ['index', ...chapters.map((c) => c.slug)] }, null, 2) + '\n');
  await twin('index.md', `# ${PRODUCT} User Manual\n\n${lede}\n\n${chapters.map((c) => `- [${c.label} ${c.front.title}](/kb${pageUrl(c)}/): ${c.front.description}`).join('\n')}\n`);
  await writeFile(path.join(MD_OUT, 'version.json'), JSON.stringify({ version, issued: today }) + '\n');
  console.log(`5g manual: written to ${path.relative(process.cwd(), OUT)}${gaps ? `; ${gaps} point(s) marked "To be confirmed"` : ''}.`);
}

await main();
