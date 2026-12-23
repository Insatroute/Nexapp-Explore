import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPTY_REGISTRY,
  registerPlatform,
  issueKey,
  rotateKey,
  revokeKey,
  setPlatformEnabled,
  addDomain,
  removeDomain,
  authenticateKey,
  parseRegistry,
  platformView,
  setBundle,
  IntegrationError,
  type Registry,
  type Ctx,
} from '../../lib/integration/registry.ts';

const HOUR = 3_600_000;
const T0 = new Date('2026-12-22T10:00:00Z');
const ctx = (over: Partial<Ctx> = {}): Ctx => ({
  now: T0,
  actor: 'admin',
  pepper: 'test-pepper',
  graceHours: 24,
  maxActiveKeys: 2,
  ...over,
});
const later = (ms: number) => ctx({ now: new Date(T0.getTime() + ms) });

const controller = { id: 'controller', name: 'Nexapp Controller', domains: ['controller.nexapp.co.in'] };
const rms = { id: 'rms', name: 'RMS', domains: ['rms.instaroute.co.in'] };

function rejectsWith(fn: () => unknown, code: string) {
  assert.throws(fn, (err: unknown) => {
    assert.ok(err instanceof IntegrationError, String(err));
    assert.equal(err.code, code);
    return true;
  });
}

/** The 43-character secret after "nxkb_<12 hex>_" (it may itself contain "_"). */
const secretOf = (key: string) => key.slice('nxkb_'.length + 13);

const auth = (reg: Registry, key: string, c: Ctx = ctx()) => authenticateKey(reg, key, { now: c.now, pepper: c.pepper });

describe('1. platform registration', () => {
  it('registers a platform and issues its first key', () => {
    const { registry, result, audit } = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    assert.equal(registry.platforms.length, 1);
    assert.equal(result.platform.id, 'controller');
    assert.equal(result.platform.enabled, true);
    assert.deepEqual(result.platform.domains, ['controller.nexapp.co.in']);
    assert.match(result.issued.plaintext, /^nxkb_[0-9a-f]{12}_/);
    assert.deepEqual(audit.map((e) => e.event), ['platform_registered', 'key_issued']);
  });

  it('never changes the registry it was given', () => {
    const before = structuredClone(EMPTY_REGISTRY);
    registerPlatform(EMPTY_REGISTRY, controller, ctx());
    assert.deepEqual(EMPTY_REGISTRY, before);
    const { registry } = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    assert.ok(Object.isFrozen(registry) && Object.isFrozen(registry.platforms[0]));
  });

  it('normalises domains to lower case and drops duplicates', () => {
    const { result } = registerPlatform(EMPTY_REGISTRY, { ...controller, domains: ['Controller.Nexapp.co.in', 'controller.nexapp.co.in', 'localhost:4001'] }, ctx());
    assert.deepEqual(result.platform.domains, ['controller.nexapp.co.in', 'localhost:4001']);
  });

  it('validates the identifier, name and domains', () => {
    for (const bad of [
      { ...controller, id: 'Controller One' },
      { ...controller, id: 'x' },
      { ...controller, name: '  ' },
      { ...controller, domains: [] },
      { ...controller, domains: ['https://controller.nexapp.co.in/'] },
      { ...controller, domains: ['a..b'] },
    ]) rejectsWith(() => registerPlatform(EMPTY_REGISTRY, bad, ctx()), 'invalid_input');
  });

  it('refuses a duplicate identifier, and a domain another platform owns', () => {
    const { registry } = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    rejectsWith(() => registerPlatform(registry, { ...rms, id: 'controller' }, ctx()), 'conflict');
    rejectsWith(() => registerPlatform(registry, { ...rms, domains: ['controller.nexapp.co.in'] }, ctx()), 'conflict');
  });
});

describe('2. unique Integration Key generation', () => {
  it('gives every key a distinct value and prefix, and keeps only its hash', () => {
    let reg = registerPlatform(EMPTY_REGISTRY, controller, ctx({ maxActiveKeys: 50 })).registry;
    const keys: string[] = [];
    for (let i = 0; i < 20; i++) {
      const c = issueKey(reg, 'controller', ctx({ maxActiveKeys: 50 }));
      reg = c.registry;
      keys.push(c.result.plaintext);
    }
    assert.equal(new Set(keys).size, keys.length);
    const stored = JSON.stringify(reg);
    for (const k of keys) assert.ok(!stored.includes(secretOf(k)), 'secret stored');
  });

  it('shows keys masked afterwards, never in full', () => {
    const { registry, result } = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const view = JSON.stringify(platformView(registry.platforms[0], T0));
    assert.ok(!view.includes(result.issued.plaintext));
    assert.ok(view.includes(`nxkb_${result.issued.prefix}_••••••••`));
    assert.ok(!view.includes('"hash"'), 'hashes are not displayed either');
  });

  it('puts only key prefixes in audit events', () => {
    const r1 = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const r2 = rotateKey(r1.registry, 'controller', ctx());
    const audit = JSON.stringify([...r1.audit, ...r2.audit]);
    for (const k of [r1.result.issued.plaintext, r2.result.plaintext]) assert.ok(!audit.includes(secretOf(k)));
  });

  it('allows at most the configured number of usable keys', () => {
    let reg = registerPlatform(EMPTY_REGISTRY, controller, ctx()).registry;
    reg = issueKey(reg, 'controller', ctx()).registry;
    rejectsWith(() => issueKey(reg, 'controller', ctx()), 'too_many_keys');
  });
});

describe('3. valid Integration Key authentication', () => {
  it('identifies the platform from the key alone', () => {
    const { registry, result } = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const r = auth(registry, result.issued.plaintext);
    assert.equal(r.platform.id, 'controller');
    assert.equal(r.key.prefix, result.issued.prefix);
  });

  it('accepts surrounding whitespace, as pasted from a config file', () => {
    const { registry, result } = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    assert.equal(auth(registry, ` ${result.issued.plaintext}\n`).platform.id, 'controller');
  });
});

describe('4. invalid Integration Key rejection', () => {
  it('rejects malformed keys, unknown prefixes and wrong secrets with one code', () => {
    const { registry, result } = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const k = result.issued.plaintext;
    const wrongSecret = `${k.slice(0, -2)}${k.endsWith('AA') ? 'BB' : 'AA'}`;
    for (const bad of ['', 'garbage', wrongSecret, k.replace(result.issued.prefix, '000000000000')]) {
      rejectsWith(() => auth(registry, bad), 'invalid_key');
    }
  });

  it('rejects a key checked with a different pepper', () => {
    const { registry, result } = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    rejectsWith(() => authenticateKey(registry, result.issued.plaintext, { now: T0, pepper: 'other' }), 'invalid_key');
  });
});

describe('5. revoked Integration Key rejection', () => {
  it('stops a key the moment it is revoked', () => {
    const r = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const { registry, audit } = revokeKey(r.registry, 'controller', r.result.issued.prefix, ctx());
    rejectsWith(() => auth(registry, r.result.issued.plaintext), 'key_revoked');
    assert.equal(audit[0].event, 'key_revoked');
  });

  it('refuses to revoke a key twice, or one that does not exist', () => {
    const r = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const once = revokeKey(r.registry, 'controller', r.result.issued.prefix, ctx()).registry;
    rejectsWith(() => revokeKey(once, 'controller', r.result.issued.prefix, ctx()), 'invalid_state');
    rejectsWith(() => revokeKey(once, 'controller', '000000000000', ctx()), 'not_found');
  });

  it('a revoked key does not count against the limit', () => {
    const r = registerPlatform(EMPTY_REGISTRY, controller, ctx({ maxActiveKeys: 1 }));
    const reg = revokeKey(r.registry, 'controller', r.result.issued.prefix, ctx()).registry;
    assert.doesNotThrow(() => issueKey(reg, 'controller', ctx({ maxActiveKeys: 1 })));
  });
});

describe('rotation', () => {
  it('issues a new key; the old one works only through the grace period', () => {
    const r = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const rot = rotateKey(r.registry, 'controller', ctx({ graceHours: 24 }));
    const reg = rot.registry;

    assert.equal(auth(reg, rot.result.plaintext).key.prefix, rot.result.prefix);
    assert.equal(auth(reg, r.result.issued.plaintext).key.prefix, r.result.issued.prefix);
    const old = platformView(reg.platforms[0], T0).keys.find((k) => k.prefix === r.result.issued.prefix);
    assert.equal(old?.status, 'expiring');

    rejectsWith(() => auth(reg, r.result.issued.plaintext, later(24 * HOUR + 1)), 'key_expired');
    assert.equal(auth(reg, rot.result.plaintext, later(24 * HOUR + 1)).platform.id, 'controller');
  });

  it('with no grace period, revokes the old key at once', () => {
    const r = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const reg = rotateKey(r.registry, 'controller', ctx({ graceHours: 0 })).registry;
    rejectsWith(() => auth(reg, r.result.issued.plaintext), 'key_revoked');
  });

  it('is allowed even at the key limit', () => {
    let reg = registerPlatform(EMPTY_REGISTRY, controller, ctx()).registry;
    reg = issueKey(reg, 'controller', ctx()).registry;
    assert.doesNotThrow(() => rotateKey(reg, 'controller', ctx()));
  });

  it('never extends an expiry that is already sooner', () => {
    const r = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const first = rotateKey(r.registry, 'controller', ctx({ graceHours: 1 })).registry;
    const second = rotateKey(first, 'controller', ctx({ graceHours: 48 })).registry;
    rejectsWith(() => auth(second, r.result.issued.plaintext, later(HOUR + 1)), 'key_expired');
  });
});

describe('6. disabled platform rejection', () => {
  it('rejects every key of a disabled platform, and accepts them once re-enabled', () => {
    const r = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const off = setPlatformEnabled(r.registry, 'controller', false, ctx());
    rejectsWith(() => auth(off.registry, r.result.issued.plaintext), 'platform_disabled');
    const on = setPlatformEnabled(off.registry, 'controller', true, ctx());
    assert.equal(auth(on.registry, r.result.issued.plaintext).platform.id, 'controller');
    assert.deepEqual([off.audit[0].event, on.audit[0].event], ['platform_disabled', 'platform_enabled']);
  });

  it('refuses a change that changes nothing', () => {
    const r = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    rejectsWith(() => setPlatformEnabled(r.registry, 'controller', true, ctx()), 'invalid_state');
  });
});

describe('platform isolation', () => {
  it('each key identifies its own platform only', () => {
    const a = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const b = registerPlatform(a.registry, rms, ctx());
    assert.equal(auth(b.registry, a.result.issued.plaintext).platform.id, 'controller');
    assert.equal(auth(b.registry, b.result.issued.plaintext).platform.id, 'rms');
  });

  it('revoking or disabling one platform leaves the other untouched', () => {
    const a = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const b = registerPlatform(a.registry, rms, ctx());
    let reg = revokeKey(b.registry, 'controller', a.result.issued.prefix, ctx()).registry;
    reg = setPlatformEnabled(reg, 'controller', false, ctx()).registry;
    assert.equal(auth(reg, b.result.issued.plaintext).platform.id, 'rms');
  });
});

describe('domains', () => {
  it('adds and removes domains, never the last one', () => {
    const r = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const added = addDomain(r.registry, 'controller', 'KB.controller.nexapp.co.in', ctx()).registry;
    assert.deepEqual(added.platforms[0].domains, ['controller.nexapp.co.in', 'kb.controller.nexapp.co.in']);
    const removed = removeDomain(added, 'controller', 'controller.nexapp.co.in', ctx()).registry;
    rejectsWith(() => removeDomain(removed, 'controller', 'kb.controller.nexapp.co.in', ctx()), 'invalid_state');
    rejectsWith(() => removeDomain(removed, 'controller', 'nope.example.com', ctx()), 'not_found');
  });

  it('refuses a domain another platform owns, or one already there', () => {
    const a = registerPlatform(EMPTY_REGISTRY, controller, ctx());
    const b = registerPlatform(a.registry, rms, ctx());
    rejectsWith(() => addDomain(b.registry, 'rms', 'controller.nexapp.co.in', ctx()), 'conflict');
    rejectsWith(() => addDomain(b.registry, 'rms', 'rms.instaroute.co.in', ctx()), 'conflict');
  });

  it('answers not_found for an unknown platform', () => {
    rejectsWith(() => setPlatformEnabled(EMPTY_REGISTRY, 'nope', false, ctx()), 'not_found');
    rejectsWith(() => issueKey(EMPTY_REGISTRY, 'nope', ctx()), 'not_found');
  });
});

describe('parseRegistry', () => {
  const valid = () => JSON.parse(JSON.stringify(registerPlatform(EMPTY_REGISTRY, controller, ctx()).registry));

  it('accepts what the registry itself writes', () => {
    assert.equal(parseRegistry(valid()).platforms[0].id, 'controller');
  });

  it('rejects a file edited into an unsafe state, naming the problem', () => {
    const cases: [string, (r: Record<string, any>) => void, RegExp][] = [
      ['version', (r) => { r.version = 2; }, /version/],
      ['plaintext key in place of a hash', (r) => { r.platforms[0].keys[0].hash = 'nxkb_abc'; }, /hash/],
      ['duplicate domain', (r) => { r.platforms.push({ ...r.platforms[0], id: 'other', keys: [] }); }, /domain "controller.nexapp.co.in"/],
      ['duplicate id', (r) => { r.platforms.push({ ...r.platforms[0], domains: ['x.example.com'], keys: [] }); }, /duplicate platform "controller"/],
      ['bad enabled', (r) => { r.platforms[0].enabled = 'yes'; }, /enabled/],
      ['bad domain', (r) => { r.platforms[0].domains = ['HTTP://x']; }, /domain/],
    ];
    for (const [name, edit, msg] of cases) {
      const r = valid();
      edit(r);
      assert.throws(() => parseRegistry(r), msg, name);
    }
  });

  it('rejects something that is not a registry at all', () => {
    for (const bad of [null, [], 'x', {}]) assert.throws(() => parseRegistry(bad), /registry/);
  });
});

describe('setBundle', () => {
  it('points a platform at another documentation bundle, with an audit event', () => {
    const r = registerPlatform(EMPTY_REGISTRY, rms, ctx());
    const { result, audit } = setBundle(r.registry, 'rms', 'sdwan-lite', ctx());
    assert.equal(result.bundle, 'sdwan-lite');
    assert.deepEqual([audit[0].event, audit[0].detail], ['bundle_changed', { from: 'rms', to: 'sdwan-lite' }]);
  });

  it('refuses a bad name, no change, or an unknown platform', () => {
    const r = registerPlatform(EMPTY_REGISTRY, rms, ctx());
    rejectsWith(() => setBundle(r.registry, 'rms', '../docs', ctx()), 'invalid_input');
    rejectsWith(() => setBundle(r.registry, 'rms', 'rms', ctx()), 'invalid_state');
    rejectsWith(() => setBundle(r.registry, 'nope', 'rms', ctx()), 'not_found');
  });
});

describe('bundle', () => {
  it('defaults the bundle to the platform id, and accepts another', () => {
    assert.equal(registerPlatform(EMPTY_REGISTRY, controller, ctx()).result.platform.bundle, 'controller');
    assert.equal(registerPlatform(EMPTY_REGISTRY, { ...rms, bundle: 'rms-docs' }, ctx()).result.platform.bundle, 'rms-docs');
    rejectsWith(() => registerPlatform(EMPTY_REGISTRY, { ...rms, bundle: '../controller' }, ctx()), 'invalid_input');
  });

  it('loads an older registry that still holds a public key, and drops it', () => {
    const r = JSON.parse(JSON.stringify(registerPlatform(EMPTY_REGISTRY, controller, ctx()).registry));
    r.platforms[0].publicKey = '-----BEGIN PUBLIC KEY-----\nanything\n-----END PUBLIC KEY-----\n';
    assert.equal('publicKey' in parseRegistry(r).platforms[0], false);
  });
});
