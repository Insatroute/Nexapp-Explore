import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { catalogFor, parseCatalog } from '../../lib/bundles/catalog.ts';
import { CATALOG, CONFIG } from './fixture.ts';

describe('parseCatalog', () => {
  it('reads a valid catalog', () => {
    const c = parseCatalog(JSON.stringify(CATALOG));
    assert.equal(c.pages.length, CATALOG.pages.length);
  });

  it('refuses anything that is not a catalog, naming the problem', () => {
    const bad: [string, unknown, RegExp][] = [
      ['not json', '{', /not valid JSON/],
      ['version', { ...CATALOG, version: 2 }, /version/],
      ['pages', { ...CATALOG, pages: 'x' }, /pages/],
      ['page url', { ...CATALOG, pages: [{ url: 'controller', title: 'x' }] }, /url/],
      ['page title', { ...CATALOG, pages: [{ url: '/controller', title: 3 }] }, /title/],
      ['section pages', { ...CATALOG, sections: [{ url: '/controller/a', title: 'A', pages: -1 }] }, /pages/],
      ['date', { ...CATALOG, pages: [{ url: '/controller', title: 'x', updated: 'yesterday' }] }, /updated/],
      ['resource kind', { ...CATALOG, resources: [{ url: '/handbook.pdf', title: 'PDF', kind: 'exe', bytes: 1 }] }, /kind/],
    ];
    for (const [name, value, msg] of bad) {
      assert.throws(() => parseCatalog(typeof value === 'string' ? value : JSON.stringify(value)), msg, name);
    }
  });
});

describe('catalogFor', () => {
  it("keeps only a bundle's own pages, sections, roots and files", () => {
    const controller = catalogFor(CATALOG, CONFIG.bundles[0], CONFIG);
    assert.ok(controller.pages.length > 0 && controller.pages.every((p) => p.url.startsWith('/controller')));
    assert.deepEqual(controller.roots.map((r) => r.url), ['/controller']);
    assert.ok(controller.sections.every((s) => s.url.startsWith('/controller/')));
    assert.deepEqual(controller.resources.map((r) => r.url), ['/handbook.pdf']);

    const sdwan = catalogFor(CATALOG, CONFIG.bundles[1], CONFIG);
    assert.ok(sdwan.pages.length > 0 && sdwan.pages.every((p) => p.url.startsWith('/docs')));
    assert.deepEqual(sdwan.resources, []);
    assert.ok(!JSON.stringify(sdwan).includes('/controller'), 'nothing of the controller remains');
  });
});
