import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { searchTagsFor, tagForPath } from '../../lib/search-tags.ts';

describe('search tags', () => {
  it('files each page under its own product', () => {
    assert.equal(tagForPath('/controller/network/'), 'controller');
    assert.equal(tagForPath('/controller/api/devices'), 'controller-api');
    assert.equal(tagForPath('/docs/getting-started'), 'sdwan-lite');
  });

  it("offers a Controller reader only the Controller's own sections", () => {
    const tags = searchTagsFor('/controller/network/');
    assert.deepEqual(tags.map((t) => t.value), ['controller', 'controller-api']);
    assert.ok(tags.every((t) => !/sd-?wan|lite/i.test(t.label)), 'no other product is named');
  });

  it('offers an SDWAN Lite reader only SDWAN Lite, naming no other product', () => {
    const tags = searchTagsFor('/docs/getting-started');
    assert.deepEqual(tags.map((t) => t.value), ['sdwan-lite']);
    assert.ok(tags.every((t) => !/controller|api/i.test(t.label)));
  });

  it("never names another product's section in any reader's tags", () => {
    for (const path of ['/controller/', '/controller/api/', '/docs/']) {
      const own = tagForPath(path).startsWith('controller') ? /^controller/ : /^sdwan-lite$/;
      assert.ok(searchTagsFor(path).every((t) => own.test(t.value)), path);
    }
  });
});
