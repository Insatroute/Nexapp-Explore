import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../../lib/integration/cli.ts';

const PEPPER = 'cli-test-pepper-0123456789abcdef0123';
const KEY_RE = /nxkb_[0-9a-f]{12}_[A-Za-z0-9_-]{43}/;

async function setup() {
  const dir = await mkdtemp(join(tmpdir(), 'kb-cli-'));
  const env = {
    KB_KEY_PEPPER: PEPPER,
    KB_PUBLIC_URL: 'https://kb.nexapp.co.in',
    KB_INTEGRATIONS_FILE: join(dir, 'kb-integrations.json'),
    KB_AUDIT_LOG: join(dir, 'logs', 'audit.log'),
    KB_ADMIN: 'tester',
    KB_BUNDLES_FILE: join(dir, 'kb-bundles.json'),
  };
  await writeFile(env.KB_BUNDLES_FILE, JSON.stringify({
    version: 1,
    bundles: [
      { id: 'controller', title: 'Controller', routes: ['controller'] },
      { id: 'sdwan-lite', title: 'SDWAN Lite', routes: ['docs'] },
    ],
  }));
  const cli = async (argv: string[], stdin = '') => {
    let out = '';
    let err = '';
    const code = await run(argv, {
      env,
      cwd: dir,
      stdout: (s) => { out += s; },
      stderr: (s) => { err += s; },
      readSecret: async () => stdin,
    });
    return { code, out, err };
  };
  const files = async () => ({
    registry: await readFile(env.KB_INTEGRATIONS_FILE, 'utf8'),
    audit: await readFile(env.KB_AUDIT_LOG, 'utf8').catch(() => ''),
  });
  return { dir, env, cli, files };
}

const addController = (cli: Awaited<ReturnType<typeof setup>>['cli']) =>
  cli(['add', 'controller', '--name', 'Nexapp Controller', '--domain', 'controller.nexapp.co.in']);

describe('kb:platform add', () => {
  it('registers a platform and prints its Integration URL and key once', async () => {
    const { cli, files, env } = await setup();
    const r = await addController(cli);
    assert.equal(r.code, 0, r.err);
    assert.match(r.out, /Integration URL:\s+https:\/\/kb\.nexapp\.co\.in\/kb\/api\/v1\//);
    const key = KEY_RE.exec(r.out)?.[0];
    assert.ok(key, 'key printed');
    assert.match(r.out, /shown only once/);

    const { registry, audit } = await files();
    assert.ok(!registry.includes(key) && !audit.includes(key), 'plaintext key persisted');
    assert.ok(!registry.includes(key.slice(18)) && !audit.includes(key.slice(18)));
    assert.equal((await stat(env.KB_INTEGRATIONS_FILE)).mode & 0o777, 0o600);
    assert.deepEqual(
      audit.trim().split('\n').map((l) => JSON.parse(l).event),
      ['platform_registered', 'key_issued'],
    );
    assert.ok(audit.includes('"actor":"tester"'));
  });

  it('prints JSON for scripts with --json', async () => {
    const { cli } = await setup();
    const r = await cli(['add', 'rms', '--name', 'RMS', '--domain', 'rms.instaroute.co.in', '--json']);
    const body = JSON.parse(r.out);
    assert.equal(body.platform, 'rms');
    assert.equal(body.integrationUrl, 'https://kb.nexapp.co.in/kb/api/v1/');
    assert.match(body.integrationKey, KEY_RE);
  });

  it('reports a conflict and an invalid domain with exit code 1', async () => {
    const { cli } = await setup();
    await addController(cli);
    const dup = await addController(cli);
    assert.equal(dup.code, 1);
    assert.match(dup.err, /conflict/);
    const bad = await cli(['add', 'rms', '--name', 'RMS', '--domain', 'https://rms.instaroute.co.in/']);
    assert.equal(bad.code, 1);
    assert.match(bad.err, /invalid_input/);
  });
});

describe('kb:platform list and show', () => {
  it('shows keys masked, never in full', async () => {
    const { cli } = await setup();
    const key = KEY_RE.exec((await addController(cli)).out)![0];
    const list = await cli(['list']);
    assert.match(list.out, /controller\s+Nexapp Controller\s+enabled/);
    const show = await cli(['show', 'controller']);
    assert.ok(!show.out.includes(key));
    assert.match(show.out, /nxkb_[0-9a-f]{12}_•+\s+active/);
    const json = JSON.parse((await cli(['show', 'controller', '--json'])).out);
    assert.equal(json.keys[0].status, 'active');
    assert.ok(!JSON.stringify(json).includes('hash'));
  });

  it('says so when nothing is registered, or the platform is unknown', async () => {
    const { cli } = await setup();
    assert.match((await cli(['list'])).out, /No platforms/);
    const r = await cli(['show', 'nope']);
    assert.equal(r.code, 1);
    assert.match(r.err, /not_found/);
  });
});

describe('kb:platform keys', () => {
  it('rotates with a grace period, then revokes by prefix', async () => {
    const { cli } = await setup();
    const first = KEY_RE.exec((await addController(cli)).out)![0];
    const rotated = await cli(['key', 'rotate', 'controller', '--grace-hours', '2']);
    assert.equal(rotated.code, 0, rotated.err);
    const second = KEY_RE.exec(rotated.out)![0];
    assert.notEqual(first, second);
    assert.match((await cli(['show', 'controller'])).out, /expiring/);

    const prefix = first.slice(5, 17);
    assert.equal((await cli(['key', 'revoke', 'controller', prefix])).code, 0);
    assert.equal((await cli(['verify'], first)).code, 1);
    assert.equal((await cli(['verify'], second)).code, 0);
  });

  it('issues an extra key up to the limit', async () => {
    const { cli } = await setup();
    await addController(cli);
    assert.equal((await cli(['key', 'create', 'controller'])).code, 0);
    const third = await cli(['key', 'create', 'controller']);
    assert.equal(third.code, 1);
    assert.match(third.err, /too_many_keys/);
  });
});

describe('kb:platform verify', () => {
  it('reads the key from stdin, never from the command line', async () => {
    const { cli, files } = await setup();
    const key = KEY_RE.exec((await addController(cli)).out)![0];
    const ok = await cli(['verify'], `${key}\n`);
    assert.equal(ok.code, 0, ok.err);
    assert.match(ok.out, /valid.*controller/i);

    const usage = await cli(['verify', key]);
    assert.equal(usage.code, 2);
    assert.match(usage.err, /stdin/);

    const bad = await cli(['verify'], key.slice(0, -1) + (key.endsWith('A') ? 'B' : 'A'));
    assert.equal(bad.code, 1);
    assert.match(bad.err, /invalid_key/);
    const lastAudit = JSON.parse((await files()).audit.trim().split('\n').pop()!);
    assert.equal(lastAudit.event, 'key_auth_failed');
    assert.equal(lastAudit.prefix, key.slice(5, 17));
    assert.equal(lastAudit.detail.reason, 'invalid_key');
  });
});

describe('kb:platform enable, disable and domains', () => {
  it('disables and re-enables a platform', async () => {
    const { cli } = await setup();
    const key = KEY_RE.exec((await addController(cli)).out)![0];
    assert.equal((await cli(['disable', 'controller'])).code, 0);
    const v = await cli(['verify'], key);
    assert.match(v.err, /platform_disabled/);
    assert.equal((await cli(['enable', 'controller'])).code, 0);
    assert.equal((await cli(['verify'], key)).code, 0);
  });

  it('adds and removes domains', async () => {
    const { cli } = await setup();
    await addController(cli);
    assert.equal((await cli(['domain', 'add', 'controller', 'kb.controller.nexapp.co.in'])).code, 0);
    assert.equal((await cli(['domain', 'remove', 'controller', 'controller.nexapp.co.in'])).code, 0);
    assert.match((await cli(['show', 'controller'])).out, /Domains:\s+kb\.controller\.nexapp\.co\.in\n/);
  });
});

describe('kb:platform usage and configuration', () => {
  it('prints help, and exits 2 on an unknown command or option', async () => {
    const { cli } = await setup();
    assert.match((await cli(['--help'])).out, /kb:platform/);
    assert.equal((await cli([])).code, 2);
    assert.equal((await cli(['frobnicate'])).code, 2);
    assert.equal((await cli(['list', '--bogus'])).code, 2);
    assert.equal((await cli(['add', 'x1', '--name', 'X'])).code, 2);
  });

  it('refuses to run with an invalid configuration', async () => {
    const { env, dir } = await setup();
    let err = '';
    const code = await run(['list'], {
      env: { ...env, KB_ENV: 'production', KB_PUBLIC_URL: 'http://kb' },
      cwd: dir,
      stdout: () => undefined,
      stderr: (s) => { err += s; },
      readSecret: async () => '',
    });
    assert.equal(code, 1);
    assert.match(err, /https/);
  });

  it('warns when the development pepper is in use', async () => {
    const { env, dir } = await setup();
    let err = '';
    const { KB_KEY_PEPPER: _drop, ...devEnv } = env;
    await run(['add', 'controller', '--name', 'C', '--domain', 'controller.nexapp.co.in'], {
      env: devEnv,
      cwd: dir,
      stdout: () => undefined,
      stderr: (s) => { err += s; },
      readSecret: async () => '',
    });
    assert.match(err, /KB_KEY_PEPPER/);
  });
});

describe('kb:platform bundles', () => {
  it('points a platform at a bundle, warning when kb-bundles.json does not define it', async () => {
    const { cli, files } = await setup();
    const added = await cli(['add', 'rms', '--name', 'RMS', '--domain', 'rms.instaroute.co.in']);
    assert.equal(added.code, 0);
    assert.match(added.err, /bundle "rms" is not defined in .*kb-bundles\.json.*controller, sdwan-lite/s);
    assert.match((await cli(['show', 'rms'])).out, /Bundle:\s+rms \(not defined in kb-bundles\.json\)/);

    const set = await cli(['bundle', 'set', 'rms', 'sdwan-lite']);
    assert.equal(set.code, 0, set.err);
    assert.equal(set.err, '');
    assert.match((await cli(['show', 'rms'])).out, /Bundle:\s+sdwan-lite\n/);
    assert.match((await files()).audit, /"event":"bundle_changed"/);
    assert.equal((await cli(['bundle', 'frob', 'rms'])).code, 2);
  });

  it('says nothing about bundles when the controller bundle exists', async () => {
    const { cli } = await setup();
    assert.doesNotMatch((await addController(cli)).err, /bundle/);
  });
});

describe('kb:connect (one-step setup)', () => {
  it('registers a new platform and prints what to paste into it', async () => {
    const { cli } = await setup();
    const r = await cli(['connect', 'controller', '--name', 'Nexapp Controller', '--domain', 'controller.nexapp.co.in']);
    assert.equal(r.code, 0, r.err);
    assert.match(r.out, /Platform ID:\s+controller\n/);
    assert.match(r.out, /KB URL:\s+https:\/\/kb\.nexapp\.co\.in\n/);
    assert.match(r.out, /Integration URL:\s+https:\/\/kb\.nexapp\.co\.in\/kb\/api\/v1\/\n/);
    assert.match(r.out, KEY_RE);
    assert.doesNotMatch(r.out, /public/i, 'the key is the only credential');
  });

  it("gives an existing platform a new key; the old one keeps working through the grace period", async () => {
    const { cli } = await setup();
    const first = KEY_RE.exec((await addController(cli)).out)![0];
    const r = await cli(['connect', 'controller']);
    assert.equal(r.code, 0, r.err);
    const second = KEY_RE.exec(r.out)![0];
    assert.notEqual(first, second);
    assert.match(r.out, /previous key keeps working for 24 hour/);
    assert.equal((await cli(['verify'], first)).code, 0);
    assert.equal((await cli(['verify'], second)).code, 0);
  });

  it('asks for --name and --domain only when the platform is new', async () => {
    const { cli } = await setup();
    const r = await cli(['connect', 'rms']);
    assert.equal(r.code, 2);
    assert.match(r.err, /"rms" is not registered yet.*--name.*--domain/s);
  });

  it('prints JSON for scripts', async () => {
    const { cli } = await setup();
    const body = JSON.parse((await cli(['connect', 'controller', '--name', 'C', '--domain', 'controller.nexapp.co.in', '--json'])).out);
    assert.deepEqual(Object.keys(body).sort(), ['integrationKey', 'integrationUrl', 'kbUrl', 'platform', 'prefix']);
  });
});
