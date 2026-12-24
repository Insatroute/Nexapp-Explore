import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { splitExport } from '../../lib/bundles/split.ts';
import { checkBundle } from '../../lib/bundles/check.ts';
import { readSearchDocs } from '../../lib/bundles/search.ts';
import { CONFIG, LANDING_HTML, makeExport, SDWAN_ONLY_WORD } from './fixture.ts';
import { parseBundleConfig } from '../../lib/bundles/config.ts';

async function listFiles(dir: string, prefix = ''): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...(await listFiles(join(dir, entry.name), rel)));
    else out.push(rel);
  }
  return out.sort();
}

async function grep(dir: string, needle: string): Promise<string[]> {
  const hits: string[] = [];
  for (const f of await listFiles(dir)) if ((await readFile(join(dir, f), 'utf8')).includes(needle)) hits.push(f);
  return hits;
}

describe('splitExport', () => {
  it("builds one bundle per platform, each with only its own pages and files", async () => {
    const { out, dist } = await makeExport();
    const result = await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    assert.deepEqual(result.bundles.map((b) => [b.id, b.pages, b.searchRecords]), [['controller', 3, 4], ['sdwan-lite', 1, 2]]);

    assert.deepEqual(await listFiles(join(dist, 'controller')), [
      '404.html', '404/index.html', '__next._tree.txt', '_next/static/chunks/a.js', '_not-found/index.html', 'api/catalog', 'api/search',
      'controller/api/index.html', 'controller/firmware/index.html', 'controller/index.html', 'controller/index.txt',
      'handbook.pdf', 'img/cpe/shot.png', 'index.html', 'index.txt',
    ]);
    assert.deepEqual(await listFiles(join(dist, 'sdwan-lite')), [
      '404.html', '404/index.html', '__next._tree.txt', '_next/static/chunks/a.js', '_not-found/index.html', 'api/catalog', 'api/search',
      'docs/index.html', 'docs/index.txt', 'index.html', 'index.txt',
    ]);
    assert.deepEqual(await grep(join(dist, 'controller'), SDWAN_ONLY_WORD), []);
  });

  it('gives every bundle the landing dashboard, and a catalog of only its own documentation', async () => {
    const { out, dist } = await makeExport();
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    for (const id of ['controller', 'sdwan-lite']) {
      assert.ok((await readFile(join(dist, id, 'index.html'), 'utf8')).includes(LANDING_HTML), id);
    }
    const controller = JSON.parse(await readFile(join(dist, 'controller', 'api', 'catalog'), 'utf8'));
    assert.ok(controller.pages.every((p: { url: string }) => p.url.startsWith('/controller')));
    const sdwan = await readFile(join(dist, 'sdwan-lite', 'api', 'catalog'), 'utf8');
    assert.ok(!sdwan.includes('/controller') && !sdwan.includes('handbook.pdf'));
  });

  it('refuses an export without a documentation catalog', async () => {
    const { out, dist } = await makeExport();
    const { rm } = await import('node:fs/promises');
    await rm(join(out, 'api', 'catalog'));
    await assert.rejects(splitExport({ outDir: out, distDir: dist, config: CONFIG }), /catalog/);
  });

  it('refuses a top-level entry no bundle claims, writing nothing', async () => {
    const { out, dist } = await makeExport({ 'rms-guide.pdf': 'pdf' });
    await assert.rejects(splitExport({ outDir: out, distDir: dist, config: CONFIG }), /rms-guide\.pdf.*kb-bundles\.json/s);
    await assert.rejects(readdir(dist), { code: 'ENOENT' });
  });

  it('refuses when a bundle has no pages in the export', async () => {
    const { out, dist } = await makeExport();
    const { rm } = await import('node:fs/promises');
    await rm(join(out, 'docs'), { recursive: true });
    await assert.rejects(splitExport({ outDir: out, distDir: dist, config: CONFIG }), /sdwan-lite.*docs/s);
  });

  it('replaces an earlier build completely, leaving no stale files or temp folders', async () => {
    const { out, dist } = await makeExport();
    await mkdir(join(dist, 'controller', 'docs'), { recursive: true });
    await writeFile(join(dist, 'controller', 'docs', 'stale.html'), 'old');
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    assert.deepEqual((await readdir(join(dist, 'controller'))).includes('docs'), false);
    assert.deepEqual((await readdir(dist)).sort(), ['controller', 'sdwan-lite']);
  });
});

describe('checkBundle', () => {
  it('passes freshly split bundles that hold nothing of another platform', async () => {
    const { out, dist } = await makeExport();
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    assert.deepEqual(await checkBundle(join(dist, 'controller'), 'controller', CONFIG), { bundle: 'controller', errors: [] });
    assert.deepEqual((await checkBundle(join(dist, 'sdwan-lite'), 'sdwan-lite', CONFIG)).errors, []);
  });

  it('fails a bundle whose pages link into another bundle', async () => {
    const { out, dist } = await makeExport({ 'controller/firmware/index.html': '<a href="/kb/docs/">More</a>' });
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    const { errors } = await checkBundle(join(dist, 'controller'), 'controller', CONFIG);
    assert.match(errors.join('\n'), /1 file links to \/kb\/docs\/ \(sdwan-lite\)/);
  });

  it("fails on a link in a page's navigation payload, escaped or not", async () => {
    for (const payload of ['[{"href":"/docs","children":"More"}]', '{\\"href\\":\\"/docs/start\\"}']) {
      const { out, dist } = await makeExport({ 'controller/index.txt': payload });
      await splitExport({ outDir: out, distDir: dist, config: CONFIG });
      const { errors } = await checkBundle(join(dist, 'controller'), 'controller', CONFIG);
      assert.match(errors.join('\n'), /links to \/kb\/docs\/ \(sdwan-lite\)/, payload);
    }
  });

  it('does not mistake its own links or a look-alike route for a foreign link', async () => {
    const { out, dist } = await makeExport({
      'controller/firmware/index.html': '<a href="/kb/controller/">Home</a><a href="/kb/docsearch/">x</a>',
      'controller/index.txt': '{"href":"/controller/firmware"}',
    });
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    assert.deepEqual((await checkBundle(join(dist, 'controller'), 'controller', CONFIG)).errors, []);
  });

  it("fails a bundle that names another platform, in pages, payloads, search or shared code", async () => {
    const cases: Record<string, string>[] = [
      { 'controller/firmware/index.html': 'See the sdwan lite handbook' },
      { 'controller/index.txt': '{"children":"SD-WAN Lite"}' },
      { '_next/static/chunks/a.js': 'const label="SDWAN Lite"' },
    ];
    for (const files of cases) {
      const { out, dist } = await makeExport(files);
      await splitExport({ outDir: out, distDir: dist, config: CONFIG });
      const { errors } = await checkBundle(join(dist, 'controller'), 'controller', CONFIG);
      assert.match(errors.join('\n'), /"SD-?WAN Lite" \(sdwan-lite\) is named in 1 file/, JSON.stringify(files));
    }
    const { out, dist } = await makeExport({ '_next/static/chunks/a.js': 'const brand="Nexapp Controller"' });
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    assert.match((await checkBundle(join(dist, 'sdwan-lite'), 'sdwan-lite', CONFIG)).errors.join('\n'), /"Nexapp Controller" \(controller\) is named in 1 file, e\.g\. _next\/static\/chunks\/a\.js/);
  });

  it('lets a bundle name a product it lists in "mentions", but still not link to it', async () => {
    const config = parseBundleConfig({
      version: 1,
      basePath: '/kb',
      shared: ['_next', '404', '404.html', '_not-found'],
      bundles: [
        { ...CONFIG.bundles[0], mentions: ['SD-WAN Lite'] },
        CONFIG.bundles[1],
      ],
    });
    const named = await makeExport({ 'controller/firmware/index.html': 'Join the router to SD-WAN Lite' });
    await splitExport({ outDir: named.out, distDir: named.dist, config });
    assert.deepEqual((await checkBundle(join(named.dist, 'controller'), 'controller', config)).errors, []);
    // Only the names listed: SDWAN Lite's other name is still caught, and so is a link into its handbook.
    const other = await makeExport({ 'controller/firmware/index.html': 'SDWAN Lite <a href="/kb/docs/">x</a>' });
    await splitExport({ outDir: other.out, distDir: other.dist, config });
    const errors = (await checkBundle(join(other.dist, 'controller'), 'controller', config)).errors.join('\n');
    assert.match(errors, /"SDWAN Lite" \(sdwan-lite\) is named/);
    assert.match(errors, /links to \/kb\/docs\/ \(sdwan-lite\)/);
  });

  it('refuses a "mentions" entry that is no other bundle\'s name', () => {
    assert.throws(
      () => parseBundleConfig({ version: 1, shared: [], bundles: [{ ...CONFIG.bundles[0], mentions: ['Nexapp Controller'] }, CONFIG.bundles[1]] }),
      /mentions: "Nexapp Controller" is not the name of another bundle/,
    );
  });

  it("fails a bundle holding another bundle's pages or files", async () => {
    const { out, dist } = await makeExport();
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    await cp(join(out, 'docs'), join(dist, 'controller', 'docs'), { recursive: true });
    await cp(join(out, 'handbook.pdf'), join(dist, 'sdwan-lite', 'handbook.pdf'));
    assert.match((await checkBundle(join(dist, 'controller'), 'controller', CONFIG)).errors.join('\n'), /"docs" belongs to sdwan-lite/);
    assert.match((await checkBundle(join(dist, 'sdwan-lite'), 'sdwan-lite', CONFIG)).errors.join('\n'), /"handbook.pdf" belongs to controller/);
  });

  it("fails a bundle whose catalog lists another bundle's pages or files", async () => {
    const { out, dist } = await makeExport();
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    await cp(join(out, 'api', 'catalog'), join(dist, 'sdwan-lite', 'api', 'catalog'));
    const { errors } = await checkBundle(join(dist, 'sdwan-lite'), 'sdwan-lite', CONFIG);
    assert.match(errors.join('\n'), /catalog lists 7 entries outside this bundle, e\.g\. \/controller/);
  });

  it('fails a bundle whose landing page names another platform', async () => {
    const { out, dist } = await makeExport({ 'index.html': '<p>Welcome, Nexapp Controller users</p>' });
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    const { errors } = await checkBundle(join(dist, 'sdwan-lite'), 'sdwan-lite', CONFIG);
    assert.match(errors.join('\n'), /"Nexapp Controller" \(controller\) is named in 1 file, e\.g\. index\.html/);
  });

  it("fails a bundle whose search index holds another bundle's records", async () => {
    const { out, dist } = await makeExport();
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    await cp(join(out, 'api', 'search'), join(dist, 'controller', 'api', 'search'));
    const { errors } = await checkBundle(join(dist, 'controller'), 'controller', CONFIG);
    assert.match(errors.join('\n'), /search index has 2 record\(s\) outside this bundle.*\/docs/s);
    assert.equal(readSearchDocs(await readFile(join(out, 'api', 'search'), 'utf8')).length, 6);
  });

  it('fails a missing bundle, a missing search index or catalog, and a stray file', async () => {
    const { out, dist } = await makeExport();
    await splitExport({ outDir: out, distDir: dist, config: CONFIG });
    const { rm } = await import('node:fs/promises');
    await rm(join(dist, 'sdwan-lite', 'api'), { recursive: true });
    await writeFile(join(dist, 'sdwan-lite', 'notes.txt'), 'stray');
    const { errors } = await checkBundle(join(dist, 'sdwan-lite'), 'sdwan-lite', CONFIG);
    assert.match(errors.join('\n'), /no search index/);
    assert.match(errors.join('\n'), /no documentation catalog/);
    assert.match(errors.join('\n'), /"notes.txt" is not part of any bundle/);
    assert.match((await checkBundle(join(dist, 'nope'), 'controller', CONFIG)).errors[0], /does not exist/);
    await assert.rejects(checkBundle(join(dist, 'controller'), 'rms', CONFIG), /Unknown bundle "rms"/);
  });
});
