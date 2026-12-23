import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadGatewayConfig } from '../../lib/gateway/config.ts';

describe('loadGatewayConfig', () => {
  it('has defaults suited to running behind a local proxy', () => {
    const c = loadGatewayConfig({}, '/srv/kb');
    assert.deepEqual(
      [c.host, c.port, c.distDir, c.tokenTtlSeconds, c.trustProxy, c.tls, c.secureCookies],
      ['127.0.0.1', 3001, join('/srv/kb', 'dist'), 600, false, undefined, false],
    );
  });

  it('reads gateway settings and marks cookies Secure for an https KB', () => {
    const c = loadGatewayConfig({
      KB_PUBLIC_URL: 'https://kb.nexapp.co.in', KB_HOST: '0.0.0.0', KB_PORT: '8443', KB_DIST_DIR: '/var/kb/dist',
      KB_TOKEN_TTL_SECONDS: '300', KB_TRUST_PROXY: 'true',
      KB_TLS_CERT: 'tls/cert.pem', KB_TLS_KEY: 'tls/key.pem',
    }, '/srv/kb');
    assert.deepEqual([c.host, c.port, c.distDir, c.tokenTtlSeconds, c.trustProxy, c.secureCookies],
      ['0.0.0.0', 8443, '/var/kb/dist', 300, true, true]);
    assert.deepEqual(c.tls, { cert: '/srv/kb/tls/cert.pem', key: '/srv/kb/tls/key.pem' });
  });

  it('keeps the admin page off unless turned on', () => {
    assert.equal(loadGatewayConfig({}).adminPage, false);
    assert.equal(loadGatewayConfig({ KB_ADMIN_PAGE: 'on' }).adminPage, true);
    assert.equal(loadGatewayConfig({ KB_ADMIN_PAGE: 'off' }).adminPage, false);
  });

  it('refuses bad values', () => {
    assert.throws(() => loadGatewayConfig({ KB_TRUST_PROXY: 'yes' }), /KB_TRUST_PROXY/);
    assert.throws(() => loadGatewayConfig({ KB_ADMIN_PAGE: 'yes' }), /KB_ADMIN_PAGE/);
    assert.throws(() => loadGatewayConfig({ KB_TLS_CERT: 'c.pem' }), /KB_TLS_KEY/);
    assert.throws(() => loadGatewayConfig({ KB_TOKEN_TTL_SECONDS: '5' }), /KB_TOKEN_TTL_SECONDS/);
    assert.throws(() => loadGatewayConfig({ KB_PORT: '70000' }), /KB_PORT/);
    assert.throws(() => loadGatewayConfig({ KB_ENV: 'production' }), /KB_KEY_PEPPER/);
  });
});
