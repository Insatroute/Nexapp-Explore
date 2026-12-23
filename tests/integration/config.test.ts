import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadConfig, DEV_PEPPER } from '../../lib/integration/config.ts';

const CWD = '/srv/kb';
const PEPPER = 'p'.repeat(32);
const prod = (over: Record<string, string> = {}) => ({
  KB_ENV: 'production',
  KB_KEY_PEPPER: PEPPER,
  KB_PUBLIC_URL: 'https://kb.nexapp.co.in',
  ...over,
});

describe('loadConfig', () => {
  it('has development defaults', () => {
    const c = loadConfig({}, CWD);
    assert.equal(c.env, 'development');
    assert.equal(c.pepper, DEV_PEPPER);
    assert.equal(c.usingDevPepper, true);
    assert.equal(c.publicUrl, 'http://localhost:3001');
    assert.equal(c.integrationUrl, 'http://localhost:3001/kb/api/v1/');
    assert.equal(c.registryFile, join(CWD, 'kb-integrations.json'));
    assert.equal(c.auditLog, join(CWD, 'logs', 'kb-integration-audit.log'));
    assert.equal(c.graceHours, 24);
    assert.equal(c.maxActiveKeys, 2);
  });

  it('reads every setting from the environment', () => {
    const c = loadConfig(
      prod({
        KB_PUBLIC_URL: 'https://kb.nexapp.co.in/',
        KB_INTEGRATIONS_FILE: '/etc/kb/integrations.json',
        KB_AUDIT_LOG: 'var/audit.log',
        KB_KEY_GRACE_HOURS: '0',
        KB_MAX_ACTIVE_KEYS: '3',
      }),
      CWD,
    );
    assert.equal(c.env, 'production');
    assert.equal(c.usingDevPepper, false);
    assert.equal(c.integrationUrl, 'https://kb.nexapp.co.in/kb/api/v1/');
    assert.equal(c.registryFile, '/etc/kb/integrations.json');
    assert.equal(c.auditLog, join(CWD, 'var/audit.log'));
    assert.equal(c.graceHours, 0);
    assert.equal(c.maxActiveKeys, 3);
  });

  it('in production, requires a real pepper and an https public URL', () => {
    assert.throws(() => loadConfig(prod({ KB_KEY_PEPPER: '' }), CWD), /KB_KEY_PEPPER/);
    assert.throws(() => loadConfig(prod({ KB_PUBLIC_URL: '' }), CWD), /KB_PUBLIC_URL/);
    assert.throws(() => loadConfig(prod({ KB_PUBLIC_URL: 'http://kb.nexapp.co.in' }), CWD), /https/);
  });

  it('refuses a short pepper in any environment', () => {
    assert.throws(() => loadConfig({ KB_KEY_PEPPER: 'short' }), /32/);
  });

  it('refuses bad values, listing every problem', () => {
    assert.throws(() => loadConfig({ KB_ENV: 'staging' }), /KB_ENV/);
    assert.throws(() => loadConfig({ KB_PUBLIC_URL: 'ftp://x' }), /KB_PUBLIC_URL/);
    assert.throws(() => loadConfig({ KB_PUBLIC_URL: 'https://x/?q=1' }), /KB_PUBLIC_URL/);
    assert.throws(() => loadConfig({ KB_KEY_GRACE_HOURS: '-1' }), /KB_KEY_GRACE_HOURS/);
    assert.throws(() => loadConfig({ KB_KEY_GRACE_HOURS: '1.5' }), /KB_KEY_GRACE_HOURS/);
    assert.throws(() => loadConfig({ KB_MAX_ACTIVE_KEYS: '0' }), /KB_MAX_ACTIVE_KEYS/);
    assert.throws(
      () => loadConfig({ KB_ENV: 'staging', KB_MAX_ACTIVE_KEYS: 'x' }),
      (err: Error) => /KB_ENV/.test(err.message) && /KB_MAX_ACTIVE_KEYS/.test(err.message),
    );
  });

  it('returns a frozen object', () => {
    assert.ok(Object.isFrozen(loadConfig({}, CWD)));
  });
});
