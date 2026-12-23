import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readSearchDocs } from '../../lib/bundles/search.ts';
import { revokeKey, setBundle, setPlatformEnabled } from '../../lib/integration/registry.ts';
import { startGateway } from './harness.ts';

type Gw = Awaited<ReturnType<typeof startGateway>>;

/** A fresh gateway per test group, closed afterwards. */
function withGateway(fn: (g: () => Gw) => void, opts: Parameters<typeof startGateway>[0] = {}) {
  let gw: Gw;
  before(async () => { gw = await startGateway(opts); });
  after(async () => { await gw.close(); });
  fn(() => gw);
}

async function errorOf(res: Response) {
  return { status: res.status, ...(await res.json()) as { error: string; message: string } };
}

describe('health and routing', () => {
  withGateway((g) => {
    it('answers the health check without credentials', async () => {
      const res = await g().get('/kb/api/v1/health/');
      assert.equal(res.status, 200);
      assert.deepEqual(await res.json(), { status: 'ok' });
    });

    it('refuses the wrong method and unknown API paths', async () => {
      const res = await g().get('/kb/api/v1/auth/token/');
      assert.equal(res.status, 405);
      assert.equal(res.headers.get('allow'), 'POST');
      assert.equal((await g().get('/kb/api/v1/nope/')).status, 404);
      assert.equal((await g().get('/etc/passwd')).status, 404);
    });
  });
});

describe('3-4. Integration Key authentication', () => {
  withGateway((g) => {
    it('identifies the platform from a valid key', async () => {
      const res = await g().get('/kb/api/v1/integration/status/', { headers: { 'x-kb-integration-key': g().keys.controller } });
      assert.equal(res.status, 200);
      const body = await res.json() as Record<string, any>;
      assert.equal(body.platform.id, 'controller');
      assert.equal(body.key.status, 'active');
      assert.deepEqual(body.bundle, { id: 'controller', available: true });
      assert.equal(body.assertion_key, undefined, 'the Integration Key is the only credential');
      assert.equal(body.integration_url, 'https://kb.nexapp.co.in/kb/api/v1/');
    });

    it('rejects a missing or invalid key without echoing it', async () => {
      assert.deepEqual(await errorOf(await g().get('/kb/api/v1/integration/status/')), {
        status: 401, error: 'missing_key', message: 'Send the Integration Key in the X-KB-Integration-Key header',
      });
      const wrong = g().keys.controller.slice(0, -2) + (g().keys.controller.endsWith('AA') ? 'BB' : 'AA');
      const res = await g().get('/kb/api/v1/integration/status/', { headers: { 'x-kb-integration-key': wrong } });
      const text = await res.text();
      assert.equal(res.status, 401);
      assert.match(text, /invalid_key/);
      assert.ok(!text.includes(wrong.slice(18)));
    });

    it('ignores any platform id the caller claims', async () => {
      const res = await g().get('/kb/api/v1/integration/status/', {
        headers: { 'x-kb-integration-key': g().keys.controller, 'x-kb-platform': 'rms' },
      });
      assert.equal(((await res.json()) as any).platform.id, 'controller');
    });
  });
});

describe('Integration Key → access token', () => {
  withGateway((g) => {
    it('issues a short-lived token for a valid key alone', async () => {
      const res = await g().requestToken('controller', { sub: 'staff-7', name: 'Asha' });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('cache-control'), 'no-store');
      const body = await res.json() as Record<string, any>;
      assert.equal(body.token_type, 'Bearer');
      assert.match(body.access_token, /^kbt_/);
      assert.equal(body.expires_in, 600);
      assert.deepEqual(body.platform, { id: 'controller', name: 'Nexapp Controller' });
      assert.deepEqual(body.user, { id: 'staff-7', name: 'Asha' });
      assert.equal(body.docs_url, 'https://kb.nexapp.co.in/kb/', 'the KB home: the platform dashboard');
      assert.equal(body.launch_url, undefined);
    });

    it('needs no body at all', async () => {
      const res = await fetch(`${g().base}/kb/api/v1/auth/token/`, { method: 'POST', headers: { 'x-kb-integration-key': g().keys.controller } });
      assert.equal(res.status, 200);
      assert.deepEqual(((await res.json()) as any).user, { id: 'unknown' });
    });

    it('cannot get a token for another platform, whatever the body says', async () => {
      const body = await g().token('controller', { platform: 'rms', iss: 'rms', bundle: 'sdwan-lite' });
      assert.equal(body.platform.id, 'controller');
      assert.equal(body.bundle, 'controller');
    });

    it("records the user's email and role when the platform sends them", async () => {
      const body = await g().token('controller', { sub: 'staff-7', name: 'Asha Rao', email: 'asha@example.com', role: 'Network admin' });
      assert.deepEqual(body.user, { id: 'staff-7', name: 'Asha Rao', email: 'asha@example.com', role: 'Network admin' });
    });

    it('rejects a bad email or role', async () => {
      for (const bad of [{ email: 'not-an-email' }, { email: 'a b@example.com' }, { email: `${'x'.repeat(250)}@example.com` }, { role: '' }, { role: 'x'.repeat(101) }, { role: 7 }]) {
        assert.equal((await errorOf(await g().requestToken('controller', bad))).error, 'invalid_request', JSON.stringify(bad).slice(0, 60));
      }
    });

    it('rejects a bad request body', async () => {
      assert.equal((await errorOf(await g().requestToken('controller', 'not json'))).error, 'invalid_request');
      assert.equal((await errorOf(await g().requestToken('controller', [1]))).error, 'invalid_request');
      assert.equal((await errorOf(await g().requestToken('controller', { sub: 'a\nb' }))).error, 'invalid_request');
      assert.equal((await errorOf(await g().requestToken('controller', { name: 'x'.repeat(20_000) }))).status, 413);
    });
  });
});

describe('11-12. platform-level access', () => {
  withGateway((g) => {
    it("serves a platform its own bundle: pages, assets and its own search index", async () => {
      const { access_token: bearer } = await g().token('controller');
      for (const path of ['/kb/controller/', '/kb/controller/firmware/', '/kb/_next/static/chunks/a.js', '/kb/img/cpe/shot.png']) {
        assert.equal((await g().get(path, { bearer })).status, 200, path);
      }
      const page = await g().get('/kb/controller/', { bearer });
      assert.equal(page.headers.get('content-type'), 'text/html; charset=utf-8');
      const urls = readSearchDocs(await (await g().get('/kb/api/search', { bearer })).text()).map((d) => d.url);
      assert.ok(urls.length > 0 && urls.every((u) => u.startsWith('/controller')));
    });

    it("cannot reach another platform's documentation by changing the URL", async () => {
      const { access_token: controller } = await g().token('controller');
      const { access_token: rms } = await g().token('rms');
      for (const path of ['/kb/docs/', '/kb/docs/index.txt']) assert.equal((await g().get(path, { bearer: controller })).status, 404, path);
      for (const path of ['/kb/controller/', '/kb/handbook.pdf', '/kb/img/cpe/shot.png']) assert.equal((await g().get(path, { bearer: rms })).status, 404, path);
      assert.equal((await g().get('/kb/docs/', { bearer: rms })).status, 200);
      const rmsUrls = readSearchDocs(await (await g().get('/kb/api/search', { bearer: rms })).text()).map((d) => d.url);
      assert.ok(rmsUrls.every((u) => u.startsWith('/docs')));
    });

    it('serves the bundle 404 page for a missing page, and refuses path tricks', async () => {
      const { access_token: bearer } = await g().token('controller');
      const missing = await g().get('/kb/controller/nope/', { bearer });
      assert.equal(missing.status, 404);
      assert.match(await missing.text(), /Not found/);
      for (const path of ['/kb/controller/..%2f..%2fkb-integrations.json', '/kb/..%2fdocs/', '/kb/%2e%2e/%2e%2e/etc/passwd']) {
        assert.equal((await g().get(path, { bearer })).status, 404, path);
      }
      assert.equal((await g().get('/kb/controller', { bearer })).headers.get('location'), '/kb/controller/');
    });

    it('refuses content without a valid token', async () => {
      assert.equal((await errorOf(await g().get('/kb/controller/'))).error, 'not_signed_in');
      const html = await g().get('/kb/controller/', { headers: { accept: 'text/html' } });
      assert.equal(html.status, 401);
      assert.match(await html.text(), /Open the knowledge base from your platform/i);
      assert.equal((await errorOf(await g().get('/kb/controller/', { bearer: 'kbt_forged.token' }))).error, 'invalid_token');
    });

    it('answers HEAD without a body, and refuses other methods on content', async () => {
      const { access_token: bearer } = await g().token('controller');
      const head = await g().get('/kb/controller/', { method: 'HEAD', bearer });
      assert.equal(head.status, 200);
      assert.equal(await head.text(), '');
      const post = await g().get('/kb/controller/', { method: 'POST', bearer });
      assert.equal(post.status, 405);
      assert.equal(post.headers.get('allow'), 'GET, HEAD');
    });

    it('sends security headers, allowing framing only by the platform', async () => {
      const { access_token: bearer } = await g().token('controller');
      const res = await g().get('/kb/controller/', { bearer });
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      assert.match(res.headers.get('content-security-policy') ?? '', /frame-ancestors 'self' https:\/\/controller\.nexapp\.co\.in/);
      assert.equal(res.headers.get('cache-control'), 'private, no-cache');
    });
  });
});

describe('5-6. revocation, disabling and expiry stop existing access', () => {
  withGateway((g) => {
    it('a token stops working when it expires', async () => {
      const { access_token: bearer } = await g().token('controller');
      g().advance(599_000);
      assert.equal((await g().get('/kb/controller/', { bearer })).status, 200);
      g().advance(2_000);
      assert.equal((await errorOf(await g().get('/kb/controller/', { bearer }))).error, 'invalid_token');
    });

    it('disabling a platform stops its key and its tokens at once; enabling restores them', async () => {
      const { access_token: bearer } = await g().token('rms');
      await g().update((r, c) => setPlatformEnabled(r, 'rms', false, c));
      assert.deepEqual(Object.values(await errorOf(await g().get('/kb/docs/', { bearer }))).slice(0, 2), [403, 'platform_disabled']);
      assert.equal((await errorOf(await g().requestToken('rms'))).error, 'platform_disabled');
      await g().update((r, c) => setPlatformEnabled(r, 'rms', true, c));
      assert.equal((await g().get('/kb/docs/', { bearer })).status, 200);
    });

    it("revoking a key stops it and every token issued with it", async () => {
      const { access_token: bearer } = await g().token('controller');
      const prefix = g().keys.controller.slice(5, 17);
      await g().update((r, c) => revokeKey(r, 'controller', prefix, c));
      assert.equal((await errorOf(await g().get('/kb/controller/', { bearer }))).error, 'key_revoked');
      assert.equal((await errorOf(await g().requestToken('controller'))).error, 'key_revoked');
    });
  });
});

describe('the signed-in session, for the KB dashboard', () => {
  withGateway((g) => {
    it('tells a signed-in reader who they are and which platform they came from, never a credential', async () => {
      const { access_token: bearer, expires_at } = await g().token('controller', { sub: 'staff-7', name: 'Asha Rao', email: 'asha@example.com', role: 'Admin' });
      const res = await g().get('/kb/api/v1/session/', { bearer });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('cache-control'), 'no-store');
      const text = await res.text();
      assert.deepEqual(JSON.parse(text), {
        platform: { id: 'controller', name: 'Nexapp Controller' },
        user: { id: 'staff-7', name: 'Asha Rao', email: 'asha@example.com', role: 'Admin' },
        bundle: { id: 'controller', title: 'Nexapp Controller handbook' },
        access: { status: 'active', expires_at },
        signed_in_by: 'platform',
        home_url: '/kb/',
      });
      assert.ok(!text.includes('kbt_') && !text.includes('nxkb_') && !text.includes(bearer.split('.')[1]), 'no token or key');
    });

    it('answers for the platform of the session only', async () => {
      const { access_token: bearer } = await g().token('rms', { sub: 'ops-1' });
      const body = await (await g().get('/kb/api/v1/session/', { bearer, headers: { 'x-kb-platform': 'controller' } })).json() as Record<string, any>;
      assert.deepEqual([body.platform.id, body.bundle.id, body.user], ['rms', 'sdwan-lite', { id: 'ops-1' }]);
      assert.ok(!JSON.stringify(body).toLowerCase().includes('controller'));
    });

    it('works with the session cookie, and refuses without a session', async () => {
      const launch = await g().token('controller', { launch: true });
      const launched = await g().get(new URL(launch.launch_url).pathname + new URL(launch.launch_url).search);
      const cookie = (launched.headers.get('set-cookie') ?? '').split(';')[0];
      const viaCookie = await g().get('/kb/api/v1/session/', { headers: { cookie } });
      assert.equal(viaCookie.status, 200);
      // A browser session the KB itself keeps (it can sign out); a Bearer token is the platform's.
      assert.equal(((await viaCookie.json()) as Record<string, unknown>).signed_in_by, 'kb');
      const none = await errorOf(await g().get('/kb/api/v1/session/'));
      assert.deepEqual([none.status, none.error], [401, 'not_signed_in']);
    });

    it("serves the dashboard and a catalog of only the platform's own documentation", async () => {
      const { access_token: controller } = await g().token('controller');
      assert.equal((await g().get('/kb/', { bearer: controller })).status, 200);
      const res = await g().get('/kb/api/catalog', { bearer: controller });
      assert.equal(res.headers.get('content-type'), 'application/json; charset=utf-8');
      const own = await res.json() as { pages: { url: string }[] };
      assert.ok(own.pages.length > 0 && own.pages.every((p) => p.url.startsWith('/controller')));
      const { access_token: rms } = await g().token('rms');
      const other = await (await g().get('/kb/api/catalog', { bearer: rms })).text();
      assert.ok(!other.includes('/controller') && other.includes('/docs'));
      assert.equal((await g().get('/kb/api/catalog')).status, 401);
    });
  });
});

describe('the page a browser gets without a session', () => {
  withGateway((g) => {
    it('explains how to open the KB, names no platform, and allows no script', async () => {
      const res = await g().get('/kb/', { headers: { accept: 'text/html' } });
      assert.equal(res.status, 401);
      const csp = res.headers.get('content-security-policy') ?? '';
      assert.match(csp, /default-src 'none'; style-src 'nonce-[A-Za-z0-9+/=]+'/);
      assert.ok(!csp.includes('script-src'));
      const html = await res.text();
      assert.match(html, /Open the Knowledge Base from your platform/);
      assert.ok(!/\bcontroller\b|sd-?wan|\brms\b/i.test(html.replace(/data:[^)"]+/g, '')), 'names no platform');
      assert.ok(!html.includes('<script'));
    });

    it('says "signed out" after a sign-out, still naming no platform, with only inline fonts and images', async () => {
      const res = await g().get('/kb/?signed-out', { headers: { accept: 'text/html' } });
      assert.equal(res.status, 401);
      const csp = res.headers.get('content-security-policy') ?? '';
      assert.match(csp, /img-src data:; font-src data:;/);
      const html = await res.text();
      assert.match(html, /You have signed out/);
      const text = html.replace(/data:[^)"]+/g, '');
      assert.ok(!/\bcontroller\b|sd-?wan|\brms\b/i.test(text), 'names no platform');
    });

    it('mentions no admin page while it is off, which is the default', async () => {
      const local = await (await g().get('/kb/', { headers: { accept: 'text/html' } })).text();
      assert.ok(!local.includes('/kb/admin/'));
    });

    it('styles other errors the same way', async () => {
      const res = await g().get('/nowhere/', { headers: { accept: 'text/html' } });
      assert.equal(res.status, 404);
      assert.match(await res.text(), /<style nonce=/);
    });
  });
});

describe('the sign-in page with the admin page turned on', () => {
  withGateway((g) => {
    it('points the KB server itself to the admin page, but never a proxied visitor', async () => {
      const local = await (await g().get('/kb/', { headers: { accept: 'text/html' } })).text();
      assert.match(local, /href="\/kb\/admin\/"/);
      const proxied = await (await g().get('/kb/', { headers: { accept: 'text/html', 'x-forwarded-for': '203.0.113.9' } })).text();
      assert.ok(!proxied.includes('/kb/admin/'));
    });
  }, { env: { KB_ADMIN_PAGE: 'on' } });
});

describe('the platform comes only from the Integration Key', () => {
  withGateway((g) => {
    it('a query string, header or cookie naming another platform changes nothing', async () => {
      const { access_token: bearer } = await g().token('controller');
      const tries: [string, Record<string, string>][] = [
        ['/kb/docs/?platform=rms&bundle=sdwan-lite', {}],
        ['/kb/docs/', { 'x-kb-platform': 'rms', 'x-kb-bundle': 'sdwan-lite' }],
        ['/kb/docs/', { cookie: 'platform=rms; bundle=sdwan-lite' }],
      ];
      for (const [path, headers] of tries) assert.equal((await g().get(path, { bearer, headers })).status, 404, path);
      const urls = readSearchDocs(await (await g().get('/kb/api/search?tag=sdwan-lite', { bearer })).text()).map((d) => d.url);
      assert.ok(urls.length > 0 && urls.every((u) => u.startsWith('/controller')), 'search holds only its own records');
    });
  });
});

describe('a bundle that leaks another platform is never served', () => {
  withGateway((g) => {
    it("refuses the whole bundle when a page names another platform, rather than serve it", async () => {
      await writeFile(join(g().dist, 'controller', 'controller', 'firmware', 'index.html'), '<p>See the SDWAN Lite handbook</p>');
      const e = await errorOf(await g().requestToken('controller'));
      assert.deepEqual([e.status, e.error], [503, 'bundle_unavailable']);
      assert.equal((await g().get('/kb/docs/', { bearer: (await g().token('rms')).access_token })).status, 200, 'other platforms are unaffected');
    });
  });
});

describe('platform configuration problems', () => {
  withGateway((g) => {
    it('answers 503 when the platform bundle has not been built', async () => {
      await g().update((r, c) => setBundle(r, 'controller', 'not-built', c));
      const e = await errorOf(await g().requestToken('controller'));
      assert.deepEqual([e.status, e.error], [503, 'bundle_unavailable']);
      const status = await g().get('/kb/api/v1/integration/status/', { headers: { 'x-kb-integration-key': g().keys.controller } });
      assert.deepEqual(((await status.json()) as any).bundle, { id: 'not-built', available: false });
    });
  });
});

describe('browser sign-in with a launch link, and logout', () => {
  withGateway((g) => {
    it('a one-time launch link sets an HttpOnly session cookie and opens the docs', async () => {
      const body = await g().token('controller', { launch: true });
      assert.match(body.launch_url, /^https:\/\/kb\.nexapp\.co\.in\/kb\/api\/v1\/auth\/launch\/\?code=[A-Za-z0-9_-]{43}$/);
      const path = new URL(body.launch_url).pathname + new URL(body.launch_url).search;

      const launched = await g().get(path);
      assert.equal(launched.status, 303);
      assert.equal(launched.headers.get('location'), '/kb/', 'opens the platform dashboard');
      const cookie = launched.headers.get('set-cookie') ?? '';
      assert.match(cookie, /^kb_session=kbt_[^;]+; Path=\/kb; Max-Age=600; HttpOnly; Secure; SameSite=Lax$/);

      const session = cookie.split(';')[0];
      assert.equal((await g().get('/kb/controller/', { headers: { cookie: session } })).status, 200);
      assert.equal((await g().get(path)).status, 401, 'a launch link works once');
    });

    it('logout ends the session for its cookie and its token', async () => {
      const { access_token: bearer } = await g().token('controller');
      const out = await g().get('/kb/api/v1/auth/logout/', { method: 'POST', bearer });
      assert.equal(out.status, 204);
      assert.match(out.headers.get('set-cookie') ?? '', /kb_session=; Path=\/kb; Max-Age=0/);
      assert.equal((await errorOf(await g().get('/kb/controller/', { bearer }))).error, 'invalid_token');
      assert.equal((await g().get('/kb/api/v1/auth/logout/', { method: 'POST' })).status, 204, 'logout is idempotent');
    });
  });
});

describe('rate limiting', () => {
  withGateway((g) => {
    it('slows down repeated authentication attempts', async () => {
      const statuses: number[] = [];
      for (let i = 0; i < 3; i++) statuses.push((await g().get('/kb/api/v1/integration/status/', { headers: { 'x-kb-integration-key': 'nxkb_bad' } })).status);
      assert.deepEqual(statuses, [401, 401, 429]);
      const res = await g().get('/kb/api/v1/integration/status/', { headers: { 'x-kb-integration-key': 'nxkb_bad' } });
      assert.equal(res.headers.get('retry-after'), '1000');
    });
  }, { limits: { auth: { capacity: 2, perSecond: 0.001 } } });
});

describe('audit log', () => {
  withGateway((g) => {
    it('records sign-ins and failures without keys or tokens', async () => {
      const { access_token } = await g().token('controller', { launch: true });
      await g().get('/kb/api/v1/integration/status/', { headers: { 'x-kb-integration-key': `${g().keys.rms.slice(0, 18)}${'A'.repeat(43)}` } });
      await g().get('/kb/api/v1/auth/logout/', { method: 'POST', bearer: access_token });
      const log = await readFile(g().auditLog, 'utf8');
      const events = log.trim().split('\n').map((l) => JSON.parse(l));
      assert.deepEqual(events.map((e) => e.event), ['token_issued', 'key_auth_failed', 'session_ended']);
      assert.equal(events[0].detail.user, 'user-42');
      assert.equal(events[1].platform, 'rms');
      assert.equal(events[1].detail.reason, 'invalid_key');
      assert.ok(events[1].detail.ip);
      for (const secret of [g().keys.controller.slice(18), g().keys.rms.slice(18), access_token, access_token.split('.')[1]]) {
        assert.ok(!log.includes(secret), 'secret in audit log');
      }
    });
  });
});
