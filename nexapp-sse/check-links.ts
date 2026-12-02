/**
 * Every internal link in the Nexapp SSE manual resolves: markdown links and href attributes,
 * including the href={"..."} form the generated pages write. The SSE manual's own check, so
 * the shared scripts/check-links.ts stays as the other handbooks have it.
 *
 *   node --experimental-strip-types nexapp-sse/check-links.ts
 */
import { readdir, readFile } from 'node:fs/promises';
import * as path from 'node:path';
import { OUT, URL_BASE } from './config.ts';

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (full.endsWith('.mdx')) out.push(full);
  }
  return out;
}

const files = await walk(OUT);
const valid = new Set<string>([URL_BASE]);
for (const f of files) {
  const rel = path.relative(OUT, f).split(path.sep).join('/').replace(/\.mdx$/, '');
  valid.add(`${URL_BASE}/${rel}`);
  if (rel === 'index') valid.add(URL_BASE);
  if (rel.endsWith('/index')) valid.add(`${URL_BASE}/${rel.slice(0, -'/index'.length)}`);
}
const broken: string[] = [];
for (const f of files) {
  (await readFile(f, 'utf8')).split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/(?:\]\(|href=\{?")(\/sse[^)"#?\s]*)/g)) {
      const url = m[1].replace(/\/$/, '');
      if (!valid.has(url)) broken.push(`  ${path.relative('.', f)}:${i + 1}  ->  ${url}`);
    }
  });
}
if (broken.length) {
  console.error(`\nSSE manual: ${broken.length} broken internal link(s):\n${broken.join('\n')}\n`);
  process.exit(1);
}
console.log(`sse links: ${valid.size} pages, 0 broken`);
