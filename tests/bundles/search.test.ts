import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildSearchIndex, readSearchDocs, splitSearchIndex, urlInRoutes, loadSearchLibrary } from '../../lib/bundles/search.ts';
import { CONFIG, SEARCH_DOCS, SDWAN_ONLY_WORD } from './fixture.ts';

describe('urlInRoutes', () => {
  it('matches a route, its pages and its anchors only', () => {
    for (const url of ['/controller', '/controller/', '/controller/a/b', '/controller#x']) assert.ok(urlInRoutes(url, ['controller']), url);
    for (const url of ['/controllers', '/docs', '/', '/xcontroller']) assert.ok(!urlInRoutes(url, ['controller']), url);
  });
});

describe('splitSearchIndex', () => {
  it('gives each bundle only its own records', async () => {
    const parts = await splitSearchIndex(await buildSearchIndex(SEARCH_DOCS), CONFIG.bundles);
    const urls = (id: string) => readSearchDocs(parts.get(id)!.text).map((d) => d.url);
    assert.deepEqual(urls('controller'), ['/controller', '/controller', '/controller/firmware', '/controller/api']);
    assert.deepEqual(urls('sdwan-lite'), ['/docs', '/docs']);
    assert.equal(parts.get('controller')!.records, 4);
  });

  it("leaves no trace of another bundle's words, unlike deleting records would", async () => {
    const parts = await splitSearchIndex(await buildSearchIndex(SEARCH_DOCS), CONFIG.bundles);
    assert.ok(!parts.get('controller')!.text.includes(SDWAN_ONLY_WORD));
    assert.ok(parts.get('sdwan-lite')!.text.includes(SDWAN_ONLY_WORD));
  });

  it('produces an index the site can search', async () => {
    const parts = await splitSearchIndex(await buildSearchIndex(SEARCH_DOCS), CONFIG.bundles);
    const { create, load, search } = await loadSearchLibrary();
    const db = create({ schema: { _: 'string' } });
    load(db, JSON.parse(parts.get('controller')!.text));
    const hits = await search(db, { term: 'firmware' });
    assert.ok(hits.count > 0);
    assert.equal((await search(db, { term: SDWAN_ONLY_WORD })).count, 0);
  });

  it('refuses a record that belongs to no bundle', async () => {
    const stray = [...SEARCH_DOCS, { ...SEARCH_DOCS[0], id: '/elsewhere', page_id: '/elsewhere', url: '/elsewhere' }];
    await assert.rejects(splitSearchIndex(await buildSearchIndex(stray), CONFIG.bundles), /\/elsewhere.*no bundle/);
  });

  it('refuses an index built with other options than the site uses', async () => {
    const { create, insertMultipleAsync, save } = await loadSearchLibrary();
    const schema = { content: 'string', page_id: 'string', type: 'string', breadcrumbs: 'string[]', tags: 'enum[]', url: 'string', locale: 'enum', embeddings: 'vector[512]' };
    const db = create({ schema, language: 'english' }); // sorting left on: not what route.ts does
    await insertMultipleAsync(db, SEARCH_DOCS);
    const other = JSON.stringify({ type: 'advanced', ...save(db) });
    await assert.rejects(splitSearchIndex(other, CONFIG.bundles), /app\/api\/search\/route\.ts/);
  });

  it('refuses something that is not an advanced search index', async () => {
    await assert.rejects(splitSearchIndex('{"type":"simple"}', CONFIG.bundles), /advanced/);
    await assert.rejects(splitSearchIndex('nope', CONFIG.bundles), /JSON/);
  });
});
