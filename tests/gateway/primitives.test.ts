import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { issueToken, readToken, tokenSecret, type AccessClaims } from '../../lib/gateway/tokens.ts';
import { ExpiringMap } from '../../lib/gateway/expiring.ts';
import { RateLimiter } from '../../lib/gateway/ratelimit.ts';
import { GatewayError } from '../../lib/gateway/errors.ts';

const SECRET = tokenSecret('pepper-0123456789abcdef0123456789abc');
const NOW = new Date('2026-12-22T10:00:00Z');
const T = NOW.getTime() / 1000;
const claims = (over: Partial<AccessClaims> = {}): AccessClaims => ({
  v: 1, tid: 't'.repeat(22), pid: 'controller', kp: '3f9a1b2c4d5e', sub: 'user-42', iat: T, exp: T + 600, ...over,
});

function invalid(fn: () => unknown) {
  assert.throws(fn, (err: unknown) => err instanceof GatewayError && err.code === 'invalid_token' && err.status === 401);
}

describe('access tokens', () => {
  it('round-trips the claims', () => {
    const token = issueToken(claims({ name: 'Asha' }), SECRET);
    assert.match(token, /^kbt_[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43}$/);
    assert.deepEqual(readToken(token, SECRET, NOW), claims({ name: 'Asha' }));
  });

  it('rejects an expired, altered, foreign or malformed token', () => {
    invalid(() => readToken(issueToken(claims({ exp: T }), SECRET), SECRET, NOW));
    const [body, sig] = issueToken(claims(), SECRET).slice(4).split('.');
    const altered = Buffer.from(JSON.stringify(claims({ pid: 'rms' }))).toString('base64url');
    invalid(() => readToken(`kbt_${altered}.${sig}`, SECRET, NOW));
    invalid(() => readToken(`kbt_${body}.${sig}`, tokenSecret('another-pepper-0123456789abcdef01234'), NOW));
    for (const bad of ['', 'kbt_', 'kbt_a.b', 'Bearer x', `kbt_${body}`]) invalid(() => readToken(bad, SECRET, NOW));
  });

  it('derives a secret that differs from the pepper and from other peppers', () => {
    assert.notDeepEqual(tokenSecret('a'.repeat(32)), tokenSecret('b'.repeat(32)));
    assert.equal(tokenSecret('a'.repeat(32)).length, 32);
  });
});

describe('ExpiringMap', () => {
  it('forgets entries once they expire, and takes an entry only once', () => {
    const m = new ExpiringMap<string>(10);
    m.set('a', '1', 1_000, 0);
    assert.equal(m.get('a', 999), '1');
    assert.equal(m.get('a', 1_000), undefined);
    m.set('b', '2', 5_000, 0);
    assert.equal(m.take('b', 10), '2');
    assert.equal(m.take('b', 10), undefined);
  });

  it('refuses new entries when full of live ones, instead of growing without bound', () => {
    const m = new ExpiringMap<number>(2);
    m.set('a', 1, 100, 0);
    m.set('b', 2, 100, 0);
    assert.throws(() => m.set('c', 3, 100, 0), /full/);
    m.set('c', 3, 300, 200); // a and b have expired by now
    assert.equal(m.size, 1);
  });
});

describe('RateLimiter', () => {
  it('allows a burst, then refills over time', () => {
    const r = new RateLimiter({ capacity: 3, perSecond: 1 });
    assert.deepEqual([1, 2, 3].map(() => r.take('ip', 0).ok), [true, true, true]);
    const denied = r.take('ip', 0);
    assert.equal(denied.ok, false);
    assert.equal(denied.retryAfterSeconds, 1);
    assert.equal(r.take('ip', 1_000).ok, true);
    assert.equal(r.take('other', 0).ok, true);
  });

  it('keeps memory bounded', () => {
    const r = new RateLimiter({ capacity: 1, perSecond: 1 }, 100);
    for (let i = 0; i < 1_000; i++) r.take(`k${i}`, 0);
    assert.ok(r.size <= 100);
  });
});
