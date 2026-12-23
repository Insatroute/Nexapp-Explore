import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateKey, hashKey, parseKey, hashesMatch, maskKey, KEY_SCHEME } from '../../lib/integration/keys.ts';

const PEPPER = 'test-pepper';

describe('generateKey', () => {
  it('produces nxkb_<12 hex>_<43 base64url> from 256 bits of randomness', () => {
    const k = generateKey(PEPPER);
    assert.match(k.plaintext, /^nxkb_[0-9a-f]{12}_[A-Za-z0-9_-]{43}$/);
    assert.equal(k.plaintext.split('_')[1], k.prefix);
    assert.equal(KEY_SCHEME, 'nxkb');
  });

  it('never repeats a key or a prefix', () => {
    const keys = Array.from({ length: 2000 }, () => generateKey(PEPPER));
    assert.equal(new Set(keys.map((k) => k.plaintext)).size, keys.length);
    assert.equal(new Set(keys.map((k) => k.prefix)).size, keys.length);
  });

  it('returns a hash, not the key, for storage', () => {
    const k = generateKey(PEPPER);
    assert.match(k.hash, /^[0-9a-f]{64}$/);
    assert.ok(!k.hash.includes(k.plaintext.slice(18)), 'the secret part is not in the hash');
    assert.equal(k.hash, hashKey(k.plaintext, PEPPER));
  });

  it('is frozen', () => {
    assert.ok(Object.isFrozen(generateKey(PEPPER)));
  });
});

describe('hashKey', () => {
  it('depends on the server pepper, so a leaked table cannot be tested offline', () => {
    const k = generateKey(PEPPER);
    assert.notEqual(hashKey(k.plaintext, PEPPER), hashKey(k.plaintext, 'other-pepper'));
  });

  it('refuses an empty pepper', () => {
    assert.throws(() => hashKey('nxkb_x', ''), /pepper/);
  });
});

describe('parseKey', () => {
  it('reads the public prefix of a well-formed key', () => {
    const k = generateKey(PEPPER);
    assert.deepEqual(parseKey(k.plaintext), { prefix: k.prefix });
    assert.deepEqual(parseKey(`  ${k.plaintext}\n`), { prefix: k.prefix });
  });

  it('rejects anything else', () => {
    const k = generateKey(PEPPER);
    for (const bad of ['', 'nxkb_', k.plaintext.slice(0, -1), `${k.plaintext}x`, k.plaintext.replace('nxkb', 'sk'), k.plaintext.toUpperCase(), 'nxkb_zzzzzzzzzzzz_' + 'a'.repeat(43)]) {
      assert.equal(parseKey(bad), undefined, bad);
    }
  });
});

describe('hashesMatch', () => {
  it('compares in constant time, and tolerates malformed input', () => {
    const h = hashKey('a', PEPPER);
    assert.equal(hashesMatch(h, h), true);
    assert.equal(hashesMatch(h, hashKey('b', PEPPER)), false);
    assert.equal(hashesMatch(h, 'short'), false);
  });
});

describe('maskKey', () => {
  it('shows only the public prefix', () => {
    assert.equal(maskKey('3f9a1b2c4d5e'), 'nxkb_3f9a1b2c4d5e_••••••••');
  });
});
