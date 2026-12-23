import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseBundleConfig, ownerOf } from '../../lib/bundles/config.ts';

const valid = () => ({
  version: 1,
  basePath: '/kb',
  shared: ['_next', '404', '404.html', '_not-found'],
  bundles: [
    { id: 'controller', title: 'Nexapp Controller handbook', routes: ['controller'], files: ['img', 'handbook.pdf'] },
    { id: 'sdwan-lite', title: 'SDWAN Lite handbook', routes: ['docs'] },
  ],
});

describe('parseBundleConfig', () => {
  it('accepts a valid config and fills in defaults', () => {
    const c = parseBundleConfig(valid());
    assert.equal(c.basePath, '/kb');
    assert.deepEqual(c.bundles[1].files, []);
    assert.deepEqual(c.bundles[1].names, [], 'names are optional');
    assert.ok(Object.isFrozen(c) && Object.isFrozen(c.bundles[0].routes));
  });

  it("keeps each bundle's platform names, trimmed", () => {
    const c: any = valid();
    c.bundles[0].names = [' Nexapp Controller ', 'Controller handbook'];
    assert.deepEqual(parseBundleConfig(c).bundles[0].names, ['Nexapp Controller', 'Controller handbook']);
  });

  it('knows which bundle owns a top-level entry', () => {
    const c = parseBundleConfig(valid());
    assert.equal(ownerOf(c, 'controller'), 'controller');
    assert.equal(ownerOf(c, 'img'), 'controller');
    assert.equal(ownerOf(c, 'docs'), 'sdwan-lite');
    assert.equal(ownerOf(c, '_next'), undefined);
  });

  it('refuses unsafe or ambiguous configs, naming the problem', () => {
    const cases: [string, (c: any) => void, RegExp][] = [
      ['version', (c) => { c.version = 2; }, /version/],
      ['no bundles', (c) => { c.bundles = []; }, /at least one bundle/],
      ['bad id', (c) => { c.bundles[0].id = 'Controller'; }, /id/],
      ['duplicate id', (c) => { c.bundles[1].id = 'controller'; }, /duplicate bundle "controller"/],
      ['no routes', (c) => { c.bundles[0].routes = []; }, /routes/],
      ['nested path', (c) => { c.bundles[0].routes = ['controller/api']; }, /top-level/],
      ['dot path', (c) => { c.bundles[0].files = ['..']; }, /top-level/],
      ['route in two bundles', (c) => { c.bundles[1].routes = ['controller']; }, /"controller" is claimed by both/],
      ['file owned twice', (c) => { c.bundles[1].files = ['img']; }, /"img" is claimed by both/],
      ['shared and owned', (c) => { c.shared.push('img'); }, /"img" is claimed by both/],
      ['reserved', (c) => { c.bundles[0].routes = ['api']; }, /reserved/],
      ['reserved index', (c) => { c.bundles[0].files = ['index.html']; }, /reserved/],
      ['base path', (c) => { c.basePath = 'kb'; }, /basePath/],
      ['no title', (c) => { c.bundles[0].title = ' '; }, /title/],
      ['names not a list', (c) => { c.bundles[0].names = 'Controller'; }, /names/],
      ['blank name', (c) => { c.bundles[0].names = [' ']; }, /names/],
      ['too short a name', (c) => { c.bundles[0].names = ['ab']; }, /names/],
      ['name in two bundles', (c) => { c.bundles[0].names = ['Nexapp']; c.bundles[1].names = ['nexapp']; }, /name "nexapp" is claimed by both/i],
    ];
    for (const [name, edit, msg] of cases) {
      const c = valid();
      edit(c);
      assert.throws(() => parseBundleConfig(c), msg, name);
    }
  });
});
