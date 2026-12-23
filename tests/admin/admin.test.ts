import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import type { AddressInfo } from 'node:net';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createAdminHandler, isLoopback, withAdminPage } from '../../lib/admin/server.ts';
import { loadGatewayConfig } from '../../lib/gateway/config.ts';
import { authenticateKey } from '../../lib/integration/registry.ts';
import { loadRegistry } from '../../lib/integration/store.ts';
import { CONFIG } from '../bundles/fixture.ts';

const PEPPER = 'admin-test-pepper-0123456789abcdef0123';
const KEY_RE = /nxkb_[0-9a-f]{12}_[A-Za-z0-9_-]{43}/;

async function startAdmin() {
  const root = await mkdtemp(join(tmpdir(), 'kb-admin-'));
  const config = loadGatewayConfig({
    KB_KEY_PEPPER: PEPPER,
    KB_PUBLIC_URL: 'https://kb.nexapp.co.in',
    KB_INTEGRATIONS_FILE: join(root, 'kb-integrations.json'),
    KB_AUDIT_LOG: join(root, 'audit.log'),
  }, root);
  const server = createServer(createAdminHandler({ config, bundles: CONFIG, csrfToken: 'test-csrf-token' }));
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const port = (server.address() as AddressInfo).port;
  const host = `localhost:${port}`;

  /** Raw request, so the Host and Origin headers can be set freely. */
  const send = (method: string, path: string, opts: { form?: Record<string, string>; headers?: Record<string, string> } = {}) =>
    new Promise<{ status: number; headers: Record<string, string | string[] | undefined>; body: string }>((resolve, reject) => {
      const body = opts.form ? new URLSearchParams(opts.form).toString() : '';
      const req = request({
        host: '127.0.0.1', port, method, path,
        headers: {
          host,
          ...(opts.form ? { 'content-type': 'application/x-www-form-urlencoded', 'content-length': Buffer.byteLength(body) } : {}),
          ...opts.headers,
        },
      }, (res) => {
        let text = '';
        res.on('data', (c) => { text += c; });
        res.on('end', () => resolve({ status: res.statusCode!, headers: res.headers, body: text }));
      });
      req.on('error', reject);
      req.end(body);
    });
  const post = (path: string, form: Record<string, string>, headers: Record<string, string> = {}) =>
    send('POST', path, { form: { csrf: 'test-csrf-token', ...form }, headers: { origin: `http://${host}`, ...headers } });

  return { root, config, server, host, send, post };
}

type Admin = Awaited<ReturnType<typeof startAdmin>>;

describe('admin page: generating integration details', () => {
  let a: Admin;
  before(async () => { a = await startAdmin(); });
  after(() => new Promise<void>((done) => a.server.close(() => done())));

  it('shows the page with a form and no platforms yet, with no documentation to choose', async () => {
    const res = await a.send('GET', '/kb/admin/');
    assert.equal(res.status, 200);
    assert.equal(res.headers['cache-control'], 'no-store');
    assert.match(String(res.headers['content-security-policy']), /default-src 'none'.*frame-ancestors 'none'/);
    assert.match(res.body, /Generate integration details/);
    assert.ok(!res.body.includes('name="bundle"'), 'a platform always gets its own documentation');
    assert.match(res.body, /No platforms yet/);
    assert.match(res.body, /name="csrf" value="test-csrf-token"/);
  });

  it('registers a new platform and shows its details and key exactly once', async () => {
    const res = await a.post('/kb/admin/generate', { id: 'controller', name: 'Nexapp Controller', domain: 'controller.nexapp.co.in' });
    assert.equal(res.status, 200);
    assert.equal(res.headers['cache-control'], 'no-store');
    const key = KEY_RE.exec(res.body)?.[0];
    assert.ok(key, 'key shown');
    assert.match(res.body, /Platform ID[\s\S]*controller/);
    assert.match(res.body, /https:\/\/kb\.nexapp\.co\.in\/kb\/api\/v1\//);
    assert.match(res.body, /shown only once/);

    const registry = await loadRegistry(a.config.registryFile);
    assert.equal(authenticateKey(registry, key, { now: new Date(), pepper: PEPPER }).platform.id, 'controller');
    assert.ok(!(await readFile(a.config.registryFile, 'utf8')).includes(key.slice(18)));
    const audit = await readFile(a.config.auditLog, 'utf8');
    assert.ok(!audit.includes(key.slice(18)));
    assert.match(audit, /"actor":"admin page"/);

    const page = await a.send('GET', '/kb/admin/');
    assert.ok(!page.body.includes(key), 'the key is never shown again');
    assert.match(page.body, /nxkb_[0-9a-f]{12}_•+/);
  });

  it('gives an existing platform a new key, keeping the old one through the grace period', async () => {
    const res = await a.post('/kb/admin/platforms/controller/rotate', {});
    assert.equal(res.status, 200);
    assert.ok(KEY_RE.test(res.body));
    assert.match(res.body, /previous key keeps working for 24 hour/);
    assert.match((await a.send('GET', '/kb/admin/')).body, /expiring/);
  });

  it('asks for name and domain only when the platform is new', async () => {
    const res = await a.post('/kb/admin/generate', { id: 'rms', name: '', domain: '' });
    assert.equal(res.status, 400);
    assert.match(res.body, /name and a domain/);
  });

  it("gives a platform the documentation with its own id, whatever the form says", async () => {
    await a.post('/kb/admin/generate', { id: 'rms', name: 'RMS', domain: 'rms.instaroute.co.in', bundle: 'controller' });
    assert.equal((await loadRegistry(a.config.registryFile)).platforms.find((p) => p.id === 'rms')!.bundle, 'rms');
    assert.equal((await a.post('/kb/admin/platforms/rms/bundle', { bundle: 'controller' })).status, 404, 'no way to choose another');
    assert.match((await a.send('GET', '/kb/admin/')).body, /no documentation named &#34;rms&#34;|no documentation named "rms"/);
  });

  it('manages a platform: domains, disable, enable, revoke', async () => {
    for (const [path, form] of [
      ['/kb/admin/platforms/rms/domains/add', { domain: 'kb.rms.instaroute.co.in' }],
      ['/kb/admin/platforms/rms/domains/remove', { domain: 'rms.instaroute.co.in' }],
      ['/kb/admin/platforms/rms/disable', {}],
    ] as const) {
      const res = await a.post(path, form);
      assert.equal(res.status, 303, `${path}: ${res.body}`);
      assert.equal(res.headers.location, '/kb/admin/?done=saved');
    }
    let rms = (await loadRegistry(a.config.registryFile)).platforms.find((p) => p.id === 'rms')!;
    assert.deepEqual([rms.bundle, rms.domains, rms.enabled], ['rms', ['kb.rms.instaroute.co.in'], false]);

    await a.post('/kb/admin/platforms/rms/enable', {});
    await a.post('/kb/admin/platforms/rms/revoke', { prefix: rms.keys[0].prefix });
    rms = (await loadRegistry(a.config.registryFile)).platforms.find((p) => p.id === 'rms')!;
    assert.equal(rms.enabled, true);
    assert.ok(rms.keys[0].revokedAt);
  });

  it('shows a refused change as an error on the page', async () => {
    const res = await a.post('/kb/admin/platforms/rms/domains/add', { domain: 'controller.nexapp.co.in' });
    assert.equal(res.status, 400);
    assert.match(res.body, /already belongs to platform &#34;controller&#34;|already belongs to platform "controller"/);
    assert.equal((await a.post('/kb/admin/platforms/nope/disable', {})).status, 404);
  });
});

describe('admin page: only for this machine, never for other sites', () => {
  let a: Admin;
  before(async () => { a = await startAdmin(); });
  after(() => new Promise<void>((done) => a.server.close(() => done())));

  it('refuses a request without the form token', async () => {
    const res = await a.send('POST', '/kb/admin/generate', {
      form: { id: 'x1', name: 'X', domain: 'x.example.com' }, headers: { origin: `http://${a.host}` },
    });
    assert.equal(res.status, 403);
  });

  it('refuses requests from another site', async () => {
    assert.equal((await a.post('/kb/admin/generate', { id: 'x1', name: 'X', domain: 'x.example.com' }, { origin: 'https://evil.example' })).status, 403);
    assert.equal((await a.post('/kb/admin/generate', { id: 'x1', name: 'X', domain: 'x.example.com' }, { 'sec-fetch-site': 'cross-site' })).status, 403);
  });

  it('refuses a request that came through a proxy, even from this machine', async () => {
    for (const header of ['x-forwarded-for', 'forwarded', 'x-real-ip']) {
      assert.equal((await a.send('GET', '/kb/admin/', { headers: { [header]: '203.0.113.9' } })).status, 403, header);
    }
  });

  it('refuses a foreign Host header (DNS rebinding)', async () => {
    const res = await a.send('GET', '/kb/admin/', { headers: { host: 'evil.example:3005' } });
    assert.equal(res.status, 421);
    assert.ok(!res.body.includes('test-csrf-token'));
  });

  it('answers only under /kb/admin/', async () => {
    assert.equal((await a.send('GET', '/kb/controller/')).status, 404);
    assert.equal((await a.send('GET', '/kb/admin')).status, 308);
  });

  it('recognises loopback addresses only', () => {
    for (const ip of ['127.0.0.1', '::1', '::ffff:127.0.0.1', '127.8.9.10']) assert.ok(isLoopback(ip), ip);
    for (const ip of ['10.0.0.5', '192.168.1.2', '::ffff:10.0.0.1', '', undefined]) assert.ok(!isLoopback(ip), String(ip));
  });
});

describe('admin page on the KB port', () => {
  it('sends /kb/admin to the admin page and everything else to the KB', () => {
    const seen: string[] = [];
    const handler = withAdminPage((req) => { seen.push(`kb ${req.url}`); }, (req) => { seen.push(`admin ${req.url}`); }, '/kb');
    for (const url of ['/kb/admin/', '/kb/admin', '/kb/admin/generate', '/kb/administration/', '/kb/controller/', '/kb/']) {
      handler({ url } as any, {} as any);
    }
    assert.deepEqual(seen, ['admin /kb/admin/', 'admin /kb/admin', 'admin /kb/admin/generate', 'kb /kb/administration/', 'kb /kb/controller/', 'kb /kb/']);
  });

  it('leaves the KB alone when the admin page is off', () => {
    const seen: string[] = [];
    withAdminPage((req) => { seen.push(`kb ${req.url}`); }, undefined, '/kb')({ url: '/kb/admin/' } as any, {} as any);
    assert.deepEqual(seen, ['kb /kb/admin/']);
  });
});
