import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** A hash of the manual's text and its print design: what decides where each section starts on paper. */
export function sourceHash() {
  const files = readdirSync('nexapp-5g/manual', { recursive: true, encoding: 'utf8' })
    .map((f) => f.replace(/\\/g, '/'))
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => join('nexapp-5g/manual', f));
  files.push('app/5g-router/print/print.css');
  const h = createHash('sha256');
  // the same on every system, whatever line endings git checks out
  for (const f of files) h.update(readFileSync(f, 'utf8').replace(/\r\n/g, '\n'));
  return h.digest('hex').slice(0, 16);
}
