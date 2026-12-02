/**
 * The Nexapp TrustIQ API reference (owner, 2 Dec: the Fumadocs OpenAPI integration), as a chapter of the TrustIQ manual.
 *
 * Input: trustiq-openapi.json, copied by trustiq/sync.ts from the console repository (docs/api/openapi.json, written there by
 * tools/api-spec.js: the console's API with Nexapp names, nothing named after the engine).
 * Output: one spec file per group in trustiq-openapi/ (each page then preloads only its own schemas, as the Controller reference
 * does) and one page per group in content/trustiq/api, written by Fumadocs' generateFiles.
 * Called by trustiq/generate-docs.ts after it has written the rest of the handbook; returns the chapter's folder, or null.
 */
import { generateFiles } from 'fumadocs-openapi';
import { createOpenAPI } from 'fumadocs-openapi/server';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import * as path from 'node:path';

type Op = { tags?: string[] };
type Spec = { openapi: string; info: unknown; servers?: unknown; security?: unknown; tags?: unknown; paths: Record<string, Record<string, unknown>>; components?: { schemas?: Record<string, unknown>; [k: string]: unknown } };
const VERBS = new Set(['get', 'put', 'post', 'delete', 'patch']);
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function refsIn(o: unknown, kind: string, into: Set<string>) {
  if (Array.isArray(o)) { for (const x of o) refsIn(x, kind, into); return; }
  if (!o || typeof o !== 'object') return;
  const r = (o as { $ref?: unknown }).$ref;
  if (typeof r === 'string' && r.startsWith(`#/components/${kind}/`)) into.add(r.split('/').pop()!);
  for (const v of Object.values(o)) refsIn(v, kind, into);
}

export async function generateApi(appRoot: string, out: string): Promise<{ dir: string; groups: number; ops: number } | null> {
  const input = path.join(appRoot, 'trustiq-openapi.json');
  const specDir = path.join(appRoot, 'trustiq-openapi');
  const dir = path.join(out, 'api');
  await rm(specDir, { recursive: true, force: true });
  if (!existsSync(input)) { console.log('trustiq: no API description (trustiq-openapi.json), so no API reference'); return null; }
  const spec = JSON.parse(readFileSync(input, 'utf8')) as Spec;

  /* group the paths by tag; a path keeps only the verbs of its own group, with the path-level parameters they inherit */
  const byTag = new Map<string, Record<string, Record<string, unknown>>>();
  for (const [p, item] of Object.entries(spec.paths)) for (const [verb, op] of Object.entries(item)) {
    if (!VERBS.has(verb) || !op || typeof op !== 'object') continue;
    for (const tag of (op as Op).tags ?? ['Other']) {
      const paths = byTag.get(tag) ?? {}; const entry = (paths[p] ??= {}); entry[verb] = op;
      if (item.parameters !== undefined) entry.parameters = item.parameters;
      byTag.set(tag, paths);
    }
  }
  const seen = new Map<string, string>();
  for (const tag of byTag.keys()) { const s = slug(tag); if (seen.has(s)) throw new Error(`API groups "${seen.get(s)}" and "${tag}" have the same page name`); seen.set(s, tag); }

  /* one spec per CALL, with only that call and the components it reaches (followed until the set stops growing): each page
     preloads its own spec into its HTML, so a page per call with its whole group's spec was 650 KB a page and 2 GB in all
     (owner, 3 Dec: "high performance") */
  await mkdir(specDir, { recursive: true });
  const inputs: string[] = []; let ops = 0;
  const comps = spec.components ?? {};
  const kinds = Object.keys(comps).filter((k) => k !== 'securitySchemes');
  let n = 0;
  for (const tag of [...byTag.keys()].sort()) for (const [p, entry] of Object.entries(byTag.get(tag)!)) for (const verb of Object.keys(entry).filter((k) => VERBS.has(k))) {
    const one: Record<string, unknown> = { [verb]: entry[verb] }; if (entry.parameters !== undefined) one.parameters = entry.parameters;
    const paths = { [p]: one };
    const keep: Record<string, Set<string>> = Object.fromEntries(kinds.map((k) => [k, new Set<string>()]));
    for (const k of kinds) refsIn(paths, k, keep[k]);
    for (let grew = true; grew;) {
      const before = kinds.reduce((c, k) => c + keep[k].size, 0);
      for (const k of kinds) for (const nm of [...keep[k]]) { const c = (comps[k] as Record<string, unknown>)?.[nm]; for (const k2 of kinds) refsIn(c, k2, keep[k2]); }
      grew = kinds.reduce((c, k) => c + keep[k].size, 0) !== before;
    }
    const components: Record<string, unknown> = { securitySchemes: comps.securitySchemes };
    for (const [kind, names] of Object.entries(keep)) { const all = (comps[kind] ?? {}) as Record<string, unknown>; const sub: Record<string, unknown> = {}; for (const nm of [...names].sort()) if (nm in all) sub[nm] = all[nm]; if (Object.keys(sub).length) components[kind] = sub; }
    const file = `${slug(tag)}--${String(++n).padStart(4, '0')}.json`;
    await writeFile(path.join(specDir, file), JSON.stringify({ openapi: spec.openapi, info: spec.info, servers: spec.servers, security: spec.security, tags: [{ name: tag }], paths, components }));
    inputs.push(`./trustiq-openapi/${file}`); ops++;
  }

  /* the path and method of each call's page, for its group's overview */
  const called = new Map<string, { path: string; method: string }>();
  /* one page per call, in a folder per group (owner, 3 Dec: "high performance": a whole group on one page was up to 2 MB and
     17,000 elements; one call is a small page). The call's title is its summary, written by the console's tools/api-spec.js */
  await rm(dir, { recursive: true, force: true });
  const cwd = process.cwd(); process.chdir(appRoot);
  try {
    await generateFiles({
      input: createOpenAPI({ input: inputs }),
      output: path.relative(appRoot, dir).replace(/\\/g, '/'),
      per: 'operation',
      groupBy: (entry) => slug((entry.type === 'operation' ? (entry.item as { tags?: string[] }).tags?.[0] : undefined) ?? 'Other'),
      /* file names from the call's own summary ("list-switches"), unique in its folder: the engine's operation ids carry
         characters a file name cannot ("::") */
      name: (() => { const used = new Map<string, Set<string>>(); return (entry: { type: string; item: unknown }) => {
        const it = entry.item as { path?: string; method?: string };
        const op = (spec.paths[it.path ?? ''] ?? {})[String(it.method ?? '').toLowerCase()] as { summary?: string; tags?: string[] } | undefined;
        const group = slug(op?.tags?.[0] ?? 'Other'); const taken = used.get(group) ?? new Set<string>(); used.set(group, taken);
        let base = slug(op?.summary || `${it.method} ${it.path}`) || 'call'; if (taken.has(base)) base = `${base}-${slug(String(it.method))}`;
        let n = base; for (let i = 2; taken.has(n); i++) n = `${base}-${'abcdefghijklmnopqrstuvwxyz'[i - 2] ?? i}`;
        taken.add(n); called.set(`${group}/${n}`, { path: String(it.path ?? ''), method: String(it.method ?? '') }); return n; }; })(),
      includeDescription: true,
      beforeWrite(files) {
        /* typed front matter of this handbook (lib/trustiq-source.ts): an API page */
        /* and no generator comment: it reached Copy Markdown and llms-full.txt as reader text (audit 3 Dec 6.3.1) */
        for (const f of files) if (f.path.endsWith('.mdx')) f.content = f.content.replace(/^---\n/, '---\nkind: reference\n').replace(/^\{\/\*[^\n]*generated by[^\n]*\*\/\}\n?/m, '');
      },
    });
  } finally { process.chdir(cwd); }
  /* each group in the contents is ONE entry: its overview page, which lists its calls. The calls are pages of their own but stay
     out of the contents tree, which every page of the manual carries: 800 calls in it made every page over 500 KB heavier
     (owner, 3 Dec: "high performance") */
  const { readdirSync, statSync, readFileSync: readF } = await import('node:fs');
  const METHOD = (m: string) => `\`${m.toUpperCase()}\``;
  for (const d of readdirSync(dir)) { const full = path.join(dir, d); if (!statSync(full).isDirectory()) continue;
    const tag = seen.get(d) ?? d;
    const calls = readdirSync(full).filter((f) => f.endsWith('.mdx') && f !== 'index.mdx').map((f) => {
      const head = (/^---\n([\s\S]*?)\n---/.exec(readF(path.join(full, f), 'utf8')) || ['', ''])[1];
      const title = (/^title: (.*)$/m.exec(head) || ['', f])[1].replace(/^["']|["']$/g, '');
      const method = (/^\s+method: (\w+)/m.exec(head) || ['', ''])[1];
      const route = (/^\s+route: (.*)$/m.exec(head) || ['', ''])[1].replace(/^["']|["']$/g, '');
      const c = called.get(`${d}/${f.replace(/\.mdx$/, '')}`); return { f: f.replace(/\.mdx$/, ''), title, method: method || c?.method || '', route: route || c?.path || '' };
    }).sort((a, b) => a.title.localeCompare(b.title));
    await writeFile(path.join(full, 'index.mdx'), ['---', `title: ${JSON.stringify(tag)}`, 'kind: reference', `description: ${JSON.stringify(`The ${calls.length} API calls for ${tag.toLowerCase()}.`)}`, '---', '',
      '| Call | Method | Path |', '|---|---|---|', ...calls.map((c) => `| [${c.title}](/trustiq/api/${d}/${c.f}) | ${METHOD(c.method)} | ${c.route ? `\`${c.route}\`` : ''} |`), ''].join('\n'));
    await writeFile(path.join(full, 'meta.json'), JSON.stringify({ title: tag, pages: ['index'] }, null, 2)); }

  /* the chapter: an overview first (how to sign in, how lists and searches work), then the groups A to Z */
  await mkdir(dir, { recursive: true });
  const info = spec.info as { description?: string; version?: string };
  await writeFile(path.join(dir, 'index.mdx'), ['---', 'title: "API overview"', 'kind: reference', `description: ${JSON.stringify('How scripts and other tools use the Nexapp TrustIQ API: signing in, rights, lists and searches.')}`, '---', '',
    info.description ?? '', '',
    '## Sign in', '',
    '1. `POST /api/v1/login` with `username` and `password`. The answer says how the sign-in code is asked for (`mfa`: `app` or `email`) and sets the session cookie.',
    '2. `POST /api/nx/v1/_mfa` with the six-digit `code`. The session now opens the API for 8 hours, with the rights of that admin\'s role.',
    '3. Send the cookie with every call. `POST /api/nx/v1/_logout` ends the session.', '',
    '<Callout>', 'A call the admin\'s role does not allow answers 403 with a message that says why. Ten failed sign-ins within 15 minutes lock that account and that address out for 15 minutes (429); five wrong codes end that sign-in, so it starts again with the password. A session ends after 30 minutes without a call, and after 8 hours in all.', '</Callout>', '',
    '## Lists and searches', '',
    'A list answers `items` with paging cursors and `total_count`. A search is `POST …/search` with a `query` of `op`, `field` and `value` (or `values`), joined with `and` and `or`, plus `cursor`, `limit` and `sort`.', '',
    '## Errors', '',
    'Every refusal is `{ status, message }`, and a form error adds `errors: [{ field, message }]`: 401 not signed in, 403 not allowed, 404 not found, 409 already exists, 422 a field is wrong.', '',
    `This reference describes API version ${info.version ?? 'current'}. Each group's page lists its calls with their parameters, request body and answers.`, ''].join('\n'));
  const pages = [...seen.keys()].sort((a, b) => seen.get(a)!.localeCompare(seen.get(b)!));
  await writeFile(path.join(dir, 'meta.json'), JSON.stringify({ title: 'API reference', pages: ['index', ...pages] }, null, 2));
  return { dir: 'api', groups: byTag.size, ops };
}
