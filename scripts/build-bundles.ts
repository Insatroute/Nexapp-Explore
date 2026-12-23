/**
 * npm run bundles          split out/ into dist/<bundle>/ and check every bundle
 * npm run bundles:check    check the bundles already in dist/, without rebuilding
 *
 * Run after `npm run build` (or `next build`). Bundles are defined in kb-bundles.json;
 * see docs/platform-integration.md. Exits 1 if a bundle holds anything that belongs
 * to another platform.
 */
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { loadBundleConfig } from '../lib/bundles/config.ts';
import { checkBundle } from '../lib/bundles/check.ts';
import { splitExport } from '../lib/bundles/split.ts';

const { values } = parseArgs({
  options: {
    out: { type: 'string', default: 'out' },
    dist: { type: 'string', default: 'dist' },
    config: { type: 'string', default: 'kb-bundles.json' },
    'check-only': { type: 'boolean', default: false },
  },
});

async function main(): Promise<number> {
  const config = await loadBundleConfig(resolve(values.config));
  const distDir = resolve(values.dist);

  if (!values['check-only']) {
    const { bundles } = await splitExport({ outDir: resolve(values.out), distDir, config });
    console.log('Built bundles:');
    for (const b of bundles) {
      console.log(`  ${b.id.padEnd(14)} ${String(b.pages).padStart(5)} pages  ${String(b.searchRecords).padStart(6)} search records  ${b.dir}`);
    }
  }

  let failed = false;
  console.log('\nChecking bundles:');
  for (const b of config.bundles) {
    const report = await checkBundle(join(distDir, b.id), b.id, config);
    console.log(`  ${b.id}: ${report.errors.length ? 'FAILED' : 'ok'}`);
    for (const e of report.errors) console.log(`    error:   ${e}`);
    failed ||= report.errors.length > 0;
  }
  if (failed) console.error('\nA bundle contains another platform\'s content. Do not serve dist/ until this is fixed.');
  return failed ? 1 : 0;
}

main().then(
  (code) => { process.exitCode = code; },
  (err: Error) => { console.error(`Error: ${err.message}`); process.exitCode = 1; },
);
