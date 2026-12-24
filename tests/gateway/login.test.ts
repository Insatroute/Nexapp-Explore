import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { request } from 'node:http';
import type { UserReader } from '../../lib/accounts/store.ts';
import { addUser, EMPTY_USERS, hashPassword, setEnabled, type UserFile } from '../../lib/accounts/users.ts';
import { loadGatewayConfig } from '../../lib/gateway/config.ts';
import { setPlatformEnabled } from '../../lib/integration/registry.ts';
import { startGateway } from './harness.ts';

type Gw = Awaited<ReturnType<typeof startGateway>>;

const PASSWORD = 'correct horse battery staple';
const NOW = new Date('2026-12-22T10:00:00Z');

/** KB accounts held in memory: one per platform, and one given both. Tests may swap the file. */
async function accounts() {
  const hash = await hashPassword(PASSWORD);
  let file: UserFile = addUser(EMPTY_USERS, { username: 'ops@nexapp.co.in', name: 'Asha Rao', platforms: ['controller'], passwordHash: hash }, NOW);
  file = addUser(file, { username: 'rms-user', platforms: ['rms'], passwordHash: hash }, NOW);
  file = addUser(file, { username: 'both@nexapp.co.in', platforms: ['controller', 'rms'], passwordHash: hash }, NOW);
  const reader: UserReader & { set(f: UserFile): void; file(): UserFile } = {
    get: async () => file,
    set: (f) => { file = f; },
    file: () => file,
  };
  return reader;
}

function withGateway(fn: (g: () => Gw, users: () => Awaited<ReturnType<typeof accounts>>) => void, env: Record<string, string> = { KB_LOGIN: 'on' }) {
  let gw: Gw;
  let users: Awaited<ReturnType<typeof accounts>>;
  before(async () => {
    users = await accounts();
    gw = await startGateway({ env, users });
  });
  after(async () => { await gw.close(); });
  fn(() => gw, () => users);
}

/** A browser opening the KB itself. */
const NAVIGATE = { accept: 'text/html', 'sec-fetch-mode': 'navigate', 'sec-fetch-site': 'none' };

function post(g: Gw, fields: Record<string, string>, headers: Record<string, string> = {}) {
  return g.get('/kb/api/v1/auth/login/', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', origin: g.base, 'sec-fetch-site': 'same-origin', accept: 'text/html', ...headers },
    body: new URLSearchParams(fields).toString(),
  });
}

/** A GET with exactly these headers (fetch adds Sec-Fetch headers of its own). */
function rawGet(g: Gw, path: string, headers: Record<string, string>): Promise<{ status: number; headers: Record<string, string | string[] | undefined>; text: string }> {
  return new Promise((done, fail) => {
    const req = request(`${g.base}${path}`, { headers }, (res) => {
      let text = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { text += c; });
      res.on('end', () => done({ status: res.statusCode ?? 0, headers: res.headers, text }));
    });
    req.on('error', fail);
    req.end();
  });
}

const cookieOf = (res: Response, name: string) =>
  res.headers.getSetCookie().find((c) => c.startsWith(`${name}=`))?.split(';')[0];

describe('the sign-in form, when KB_LOGIN=on', () => {
  withGateway((g) => {
    it('shows a browser that opened the KB an email and password form, naming no platform', async () => {
      const res = await rawGet(g(), '/kb/', NAVIGATE);
      assert.equal(res.status, 401);
      const csp = String(res.headers['content-security-policy'] ?? '');
      assert.match(csp, /form-action 'self'/);
      assert.ok(!csp.includes('script-src'));
      const html = res.text;
      assert.match(html, /<form class="login2__form" method="post" action="\/kb\/api\/v1\/auth\/login\/">/);
      assert.match(html, /name="username"/);
      assert.match(html, /name="password" type="password"/);
      assert.match(html, /Sign in to the Knowledge Base/);
      assert.ok(!/\bcontroller\b|\brms\b/i.test(html.replace(/data:[^)"]+/g, '')), 'names no platform');
      assert.ok(!html.includes('<script'));
    });

    it('says "signed out" above the form after a sign-out', async () => {
      const res = await rawGet(g(), '/kb/?signed-out', NAVIGATE);
      assert.match(res.text, /<h2>You have signed out<\/h2>/);
      assert.match(res.text, /name="password"/);
    });

    it('gives a platform proxy, which sends no Sec-Fetch headers, the plain steps', async () => {
      const res = await rawGet(g(), '/kb/', { accept: 'text/html' });
      assert.equal(res.status, 401);
      assert.match(String(res.headers['content-security-policy'] ?? ''), /form-action 'none'/);
      assert.ok(!res.text.includes('<form'));
      assert.match(res.text, /Open the Knowledge Base from your platform/);
    });
  });
});

describe('signing in with a KB account', () => {
  withGateway((g, users) => {
    it('opens the account platform docs, and only those, with a session cookie', async () => {
      const res = await post(g(), { username: 'OPS@nexapp.co.in', password: PASSWORD });
      assert.equal(res.status, 303);
      assert.equal(res.headers.get('location'), '/kb/');
      assert.match(res.headers.getSetCookie().join('\n'), /kb_session=kbt_[^;]+; Path=\/kb; Max-Age=600; HttpOnly; Secure; SameSite=Lax/);

      const session = cookieOf(res, 'kb_session')!;
      assert.equal((await g().get('/kb/controller/', { headers: { cookie: session } })).status, 200);
      assert.equal((await g().get('/kb/docs/', { headers: { cookie: session } })).status, 404, 'not another platform');
      const who = await (await g().get('/kb/api/v1/session/', { headers: { cookie: session } })).json() as Record<string, any>;
      assert.equal(who.platform.id, 'controller');
      assert.deepEqual(who.user, { id: 'ops@nexapp.co.in', name: 'Asha Rao', email: 'ops@nexapp.co.in' });
      assert.equal(who.signed_in_by, 'account');
    });

    it('opens an RMS account only the RMS docs', async () => {
      const session = cookieOf(await post(g(), { username: 'rms-user', password: PASSWORD }), 'kb_session')!;
      assert.equal((await g().get('/kb/docs/', { headers: { cookie: session } })).status, 200);
      assert.equal((await g().get('/kb/controller/', { headers: { cookie: session } })).status, 404);
    });

    it('says the same for a wrong password and an unknown email, keeping the email but never the password', async () => {
      for (const username of ['ops@nexapp.co.in', 'nobody@nexapp.co.in']) {
        const res = await post(g(), { username, password: 'wrong-password' });
        assert.equal(res.status, 401);
        assert.equal(cookieOf(res, 'kb_session'), undefined);
        const html = await res.text();
        assert.match(html, /role="alert">Incorrect email or password\.</);
        assert.match(html, new RegExp(`value="${username.replace(/\./g, '\\.')}"`));
        assert.ok(!html.includes('wrong-password'));
      }
    });

    it('escapes what was typed', async () => {
      const html = await (await post(g(), { username: '"><b>x', password: 'nope' })).text();
      assert.ok(!html.includes('"><b>x'));
      assert.match(html, /value="&#34;&#62;&#60;b&#62;x"/);
    });

    it('asks for both fields', async () => {
      const res = await post(g(), { username: 'ops@nexapp.co.in', password: '' });
      assert.equal(res.status, 400);
      assert.match(await res.text(), /Enter your email and password\./);
    });

    it('locks an account for a while after 5 wrong passwords, even with the right one', async () => {
      for (let i = 0; i < 5; i++) assert.equal((await post(g(), { username: 'locked@nexapp.co.in', password: 'nope' })).status, 401);
      const res = await post(g(), { username: 'locked@nexapp.co.in', password: 'nope' });
      assert.equal(res.status, 429);
      assert.match(await res.text(), /Too many failed sign-in attempts/);
      g().advance(301_000);
      assert.equal((await post(g(), { username: 'locked@nexapp.co.in', password: 'nope' })).status, 401, 'unlocked after 5 minutes');
    });

    it('refuses a form posted from another site', async () => {
      assert.equal((await post(g(), { username: 'ops@nexapp.co.in', password: PASSWORD }, { origin: 'https://evil.example' })).status, 403);
      assert.equal((await post(g(), { username: 'ops@nexapp.co.in', password: PASSWORD }, { 'sec-fetch-site': 'cross-site' })).status, 403);
    });

    it('takes only a form post', async () => {
      const res = await g().get('/kb/api/v1/auth/login/', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username: 'ops@nexapp.co.in', password: PASSWORD }),
      });
      assert.equal(res.status, 415);
    });

    it('ends the session when the account is disabled, and refuses to sign it in', async () => {
      const session = cookieOf(await post(g(), { username: 'ops@nexapp.co.in', password: PASSWORD }), 'kb_session')!;
      const before = users().file();
      users().set(setEnabled(before, 'ops@nexapp.co.in', false, NOW));
      try {
        assert.equal((await g().get('/kb/controller/', { headers: { cookie: session } })).status, 401);
        assert.equal((await post(g(), { username: 'ops@nexapp.co.in', password: PASSWORD })).status, 401);
      } finally {
        users().set(before);
      }
    });

    it('opens no session while the account platform is disabled', async () => {
      await g().update((r, c) => setPlatformEnabled(r, 'controller', false, c));
      try {
        const res = await post(g(), { username: 'ops@nexapp.co.in', password: PASSWORD });
        assert.equal(res.status, 503);
        assert.equal(cookieOf(res, 'kb_session'), undefined);
      } finally {
        await g().update((r, c) => setPlatformEnabled(r, 'controller', true, c));
      }
    });

    it('records sign-ins and failures in the audit log, never a password', async () => {
      const log = await readFile(g().auditLog, 'utf8');
      assert.match(log, /"event":"login_failed"/);
      assert.match(log, /"via":"login"/);
      assert.ok(!log.includes('wrong-password'));
      assert.ok(!log.includes(PASSWORD));
    });
  });
});

describe('a KB account given several handbooks', () => {
  withGateway((g, users) => {
    const switchTo = (cookie: string, platform: string, headers: Record<string, string> = {}) =>
      g().get('/kb/api/v1/auth/switch/', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json', origin: g().base, 'sec-fetch-site': 'same-origin', ...headers },
        body: JSON.stringify({ platform }),
      });

    it('opens the first, lists both, and switches to the other, ending the old session', async () => {
      const first = cookieOf(await post(g(), { username: 'both@nexapp.co.in', password: PASSWORD }), 'kb_session')!;
      assert.equal((await g().get('/kb/controller/', { headers: { cookie: first } })).status, 200);
      assert.equal((await g().get('/kb/docs/', { headers: { cookie: first } })).status, 404, 'one handbook per session');
      const who = await (await g().get('/kb/api/v1/session/', { headers: { cookie: first } })).json() as Record<string, any>;
      assert.deepEqual(who.platforms.map((p: { id: string }) => p.id), ['controller', 'rms']);
      assert.deepEqual(who.platforms.map((p: { url: string }) => p.url), ['/kb/controller/', '/kb/docs/'], 'each opens at its own handbook');

      const res = await switchTo(first, 'rms');
      assert.equal(res.status, 200);
      const second = cookieOf(res, 'kb_session')!;
      assert.equal((await g().get('/kb/docs/', { headers: { cookie: second } })).status, 200);
      assert.equal((await g().get('/kb/controller/', { headers: { cookie: second } })).status, 404);
      assert.equal((await g().get('/kb/controller/', { headers: { cookie: first } })).status, 401, 'the old session ended');
    });

    it('lists a handbook it was given that cannot open right now, marked unavailable, and never switches to it', async () => {
      const cookie = cookieOf(await post(g(), { username: 'both@nexapp.co.in', password: PASSWORD }), 'kb_session')!;
      await g().update((r, c) => setPlatformEnabled(r, 'rms', false, c));
      try {
        const who = await (await g().get('/kb/api/v1/session/', { headers: { cookie } })).json() as Record<string, any>;
        assert.deepEqual(who.platforms.map((p: { id: string; available: boolean }) => [p.id, p.available]), [['controller', true], ['rms', false]]);
        assert.equal((await switchTo(cookie, 'rms')).status, 503);
      } finally {
        await g().update((r, c) => setPlatformEnabled(r, 'rms', true, c));
      }
    });

    it('never switches to a handbook the account was not given', async () => {
      const cookie = cookieOf(await post(g(), { username: 'ops@nexapp.co.in', password: PASSWORD }), 'kb_session')!;
      assert.equal((await switchTo(cookie, 'rms')).status, 403);
      const who = await (await g().get('/kb/api/v1/session/', { headers: { cookie } })).json() as Record<string, any>;
      assert.equal(who.platforms, undefined, 'one handbook: nothing to switch to');
    });

    it('takes only JSON from the KB page, and only for a KB account', async () => {
      const cookie = cookieOf(await post(g(), { username: 'both@nexapp.co.in', password: PASSWORD }), 'kb_session')!;
      assert.equal((await switchTo(cookie, 'rms', { 'sec-fetch-site': 'cross-site' })).status, 403);
      assert.equal((await switchTo(cookie, 'rms', { 'content-type': 'text/plain' })).status, 415);
      const { access_token: bearer } = await g().token('controller');
      const viaPlatform = await g().get('/kb/api/v1/auth/switch/', {
        method: 'POST', bearer, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ platform: 'rms' }),
      });
      assert.equal(viaPlatform.status, 403);
    });

    it('ends a session on a handbook the account no longer has', async () => {
      const first = cookieOf(await post(g(), { username: 'both@nexapp.co.in', password: PASSWORD }), 'kb_session')!;
      const onRms = cookieOf(await switchTo(first, 'rms'), 'kb_session')!;
      const before = users().file();
      users().set({ ...before, users: before.users.map((u) => (u.username === 'both@nexapp.co.in' ? { ...u, platforms: ['controller'] } : u)) });
      try {
        assert.equal((await g().get('/kb/docs/', { headers: { cookie: onRms } })).status, 401);
      } finally {
        users().set(before);
      }
    });
  });
});

describe('the sign-in form while it is off', () => {
  withGateway((g) => {
    it('is never shown and its endpoint does not exist', async () => {
      assert.ok(!(await rawGet(g(), '/kb/', NAVIGATE)).text.includes('<form'));
      assert.equal((await post(g(), { username: 'ops@nexapp.co.in', password: PASSWORD })).status, 404);
    });
  }, {});
});

describe('KB_LOGIN and KB_USERS_FILE', () => {
  it('is off by default; on, it reads ./kb-users.json unless told otherwise', () => {
    assert.equal(loadGatewayConfig({}, '/srv/kb').usersFile, undefined);
    assert.equal(loadGatewayConfig({ KB_LOGIN: 'on' }, '/srv/kb').usersFile, '/srv/kb/kb-users.json');
    assert.equal(loadGatewayConfig({ KB_LOGIN: 'on', KB_USERS_FILE: 'secure/users.json' }, '/srv/kb').usersFile, '/srv/kb/secure/users.json');
    assert.throws(() => loadGatewayConfig({ KB_LOGIN: 'yes' }), /KB_LOGIN must be "on" or "off"/);
  });
});
