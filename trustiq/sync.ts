/**
 * Refresh the Nexapp TrustIQ handbook from the console source, then generate it.
 *
 * The console lives in its own repository (Insatroute/Nexapp-TrustIQ-NAC). Like the
 * controller source, it sits beside this folder:
 *
 *   TRUSTIQ_REPO=<path>            if set
 *   ../Nexapp-TrustIQ-NAC          otherwise
 *
 * Its tools/manual-export.js builds the console (--build) and writes
 * trustiq-manifest.json here; trustiq/generate-docs.ts turns that into the pages.
 * With no checkout the build stops and says so: a handbook quietly built from an
 * old export is exactly the drift this project exists to prevent. To build the
 * other handbooks without it, set TRUSTIQ_SKIP=1.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import * as path from 'node:path';

const APP_ROOT = path.resolve(import.meta.dirname, '..');
if (process.env.TRUSTIQ_SKIP === '1') {
  /* the /trustiq section still needs one page to export; it says plainly that the handbook was not built here */
  const dir = path.join(APP_ROOT, 'content', 'trustiq');
  if (!existsSync(path.join(dir, 'index.mdx'))) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'index.mdx'), ['---', 'title: "Nexapp TrustIQ"', 'description: "Not built in this copy of the knowledge base."', '---', '',
      'This copy was built with TRUSTIQ_SKIP=1, so the Nexapp TrustIQ handbook is not in it.', ''].join('\n'));
  }
  console.log('trustiq: skipped (TRUSTIQ_SKIP=1)'); process.exit(0);
}
const candidates = [process.env.TRUSTIQ_REPO, path.join(APP_ROOT, '..', 'Nexapp-TrustIQ-NAC')].filter(Boolean) as string[];
const repo = candidates.find((p) => existsSync(path.join(p, 'tools', 'manual-export.js')));
if (!repo) {
  console.error(`trustiq: the console source was not found (looked in ${candidates.join(', ')}).\n` +
    '  Clone git@github.com:Insatroute/Nexapp-TrustIQ-NAC.git beside this folder, or set TRUSTIQ_REPO to its path.\n' +
    '  To build the other handbooks without it, set TRUSTIQ_SKIP=1.');
  process.exit(1);
}
/* never build from old console code: bring the checkout up to date first (fast-forward only; a checkout with local changes, or
   TRUSTIQ_NO_PULL=1 on a developer's machine, is used as it is and says so) */
if (process.env.TRUSTIQ_NO_PULL !== '1' && existsSync(path.join(repo, '.git'))) {
  const dirty = execFileSync('git', ['-C', repo, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim();
  if (dirty) console.log('trustiq: the console checkout has local changes, so it is used as it is (not pulled)');
  else { try { execFileSync('git', ['-C', repo, 'pull', '--ff-only', '--quiet'], { stdio: 'inherit' }); } catch (e) { console.error('trustiq: could not update the console checkout (git pull --ff-only failed). Fix it, or set TRUSTIQ_NO_PULL=1 to build from it as it is.'); process.exit(1); } }
}
execFileSync(process.execPath, [path.join(repo, 'tools', 'manual-export.js'), '--build', '--strict', '--out', path.join(APP_ROOT, 'trustiq-manifest.json')], { stdio: 'inherit' });
/* the Nexapp logo the manual shows comes from the console's own assets, so a rebrand reaches the manual too */
mkdirSync(path.join(APP_ROOT, 'public', 'img', 'trustiq-brand'), { recursive: true });
for (const f of ['nexapp-logo.png', 'nexapp-logo-white.png']) if (existsSync(path.join(repo, 'assets', f))) copyFileSync(path.join(repo, 'assets', f), path.join(APP_ROOT, 'public', 'img', 'trustiq-brand', f));
/* small WebP copies for the pages (56 px high, twice the 28 px shown): the full PNGs were 60 KB each on every page (owner, 3 Dec:
   "high performance"); the PNGs stay for anything that needs the original */
{ const sharp = (await import('sharp')).default;
  for (const f of ['nexapp-logo', 'nexapp-logo-white']) { const src = path.join(APP_ROOT, 'public', 'img', 'trustiq-brand', `${f}.png`);
    if (existsSync(src)) await sharp(src).resize({ height: 56 }).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(APP_ROOT, 'public', 'img', 'trustiq-brand', `${f}.webp`)); } }
/* the console's API description (tools/api-spec.js in the console repository) for the API reference chapter */
if (existsSync(path.join(repo, 'docs', 'api', 'openapi.json'))) copyFileSync(path.join(repo, 'docs', 'api', 'openapi.json'), path.join(APP_ROOT, 'trustiq-openapi.json'));
execFileSync(process.execPath, ['--experimental-strip-types', path.join(APP_ROOT, 'trustiq', 'generate-docs.ts')], { stdio: 'inherit' });
