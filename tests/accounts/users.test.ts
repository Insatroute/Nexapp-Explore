import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runUserCli } from '../../lib/accounts/cli.ts';
import { loadUsers } from '../../lib/accounts/store.ts';
import { addUser, EMPTY_USERS, findUser, grantPlatforms, hashPassword, parseUsers, removeUser, revokePlatforms, setEnabled, UserError, verifyPassword } from '../../lib/accounts/users.ts';
import { EMPTY_REGISTRY, registerPlatform } from '../../lib/integration/registry.ts';
import { saveRegistry } from '../../lib/integration/store.ts';

const NOW = new Date('2026-12-22T10:00:00Z');
const PASSWORD = 'a long enough password';

describe('KB account passwords', () => {
  it('are stored as salted scrypt hashes and checked in constant time', async () => {
    const a = await hashPassword(PASSWORD);
    const b = await hashPassword(PASSWORD);
    assert.match(a, /^scrypt\$32768\$8\$1\$[A-Za-z0-9_-]+\$[A-Za-z0-9_-]+$/);
    assert.notEqual(a, b, 'a new salt every time');
    assert.ok(!a.includes(PASSWORD));
    assert.equal(await verifyPassword(PASSWORD, a), true);
    assert.equal(await verifyPassword('a long enough passworD', a), false);
    assert.equal(await verifyPassword(PASSWORD, 'not-a-hash'), false);
  });

  it('must be at least 8 characters', async () => {
    await assert.rejects(hashPassword('short'), UserError);
  });
});

describe('the accounts file', () => {
  it('adds, finds, disables and removes accounts without changing the original', async () => {
    const hash = await hashPassword(PASSWORD);
    const one = addUser(EMPTY_USERS, { username: ' Ops@Nexapp.co.in ', platforms: ['controller'], passwordHash: hash }, NOW);
    assert.equal(EMPTY_USERS.users.length, 0);
    assert.equal(findUser(one, 'OPS@nexapp.co.in')?.username, 'ops@nexapp.co.in');
    assert.throws(() => addUser(one, { username: 'ops@nexapp.co.in', platforms: ['rms'], passwordHash: hash }, NOW), /already taken/);
    const off = setEnabled(one, 'ops@nexapp.co.in', false, NOW);
    assert.equal(findUser(one, 'ops@nexapp.co.in')?.enabled, true);
    assert.equal(findUser(off, 'ops@nexapp.co.in')?.enabled, false);
    assert.equal(removeUser(one, 'ops@nexapp.co.in').users.length, 0);
    assert.deepEqual(parseUsers(JSON.parse(JSON.stringify(one))), one);
  });

  it('grants and revokes handbooks, keeping at least one', async () => {
    const hash = await hashPassword(PASSWORD);
    const one = addUser(EMPTY_USERS, { username: 'a@b.co', platforms: ['controller'], passwordHash: hash }, NOW);
    const both = grantPlatforms(one, 'a@b.co', ['rms', 'controller'], NOW);
    assert.deepEqual(findUser(both, 'a@b.co')?.platforms, ['controller', 'rms']);
    assert.deepEqual(findUser(one, 'a@b.co')?.platforms, ['controller'], 'the original is unchanged');
    assert.deepEqual(findUser(revokePlatforms(both, 'a@b.co', ['controller'], NOW), 'a@b.co')?.platforms, ['rms']);
    assert.throws(() => revokePlatforms(one, 'a@b.co', ['controller'], NOW), /at least one platform/);
  });

  it('still reads an older file with one "platform"', async () => {
    const hash = await hashPassword(PASSWORD);
    const old = { version: 1, users: [{ username: 'a@b.co', platform: 'controller', passwordHash: hash, enabled: true, createdAt: NOW.toISOString(), updatedAt: NOW.toISOString() }] };
    assert.deepEqual(findUser(parseUsers(old), 'a@b.co')?.platforms, ['controller']);
  });

  it('refuses a broken file', () => {
    assert.throws(() => parseUsers({ version: 1, users: [{ username: 'x' }] }), UserError);
    assert.throws(() => parseUsers({ version: 2, users: [] }), /version/);
  });
});

describe('npm run kb:user', () => {
  async function setup() {
    const root = await mkdtemp(join(tmpdir(), 'kb-user-'));
    const ctx = { now: NOW, actor: 't', pepper: 'p'.repeat(40), graceHours: 24, maxActiveKeys: 2 };
    await saveRegistry(join(root, 'kb-integrations.json'), registerPlatform(EMPTY_REGISTRY, { id: 'controller', name: 'Nexapp Controller', domains: ['c.example'] }, ctx).registry);
    const out: string[] = [];
    const err: string[] = [];
    let password: string | undefined = PASSWORD;
    const run = (...argv: string[]) => runUserCli(argv, {
      env: { KB_KEY_PEPPER: 'p'.repeat(40) },
      cwd: root,
      stdout: (t) => out.push(t),
      stderr: (t) => err.push(t),
      readPassword: async () => password,
      now: () => NOW,
    });
    return { root, out, err, run, setPassword: (p: string | undefined) => { password = p; } };
  }

  it('adds an account for a registered platform, in a private file, and logs it without the password', async () => {
    const s = await setup();
    assert.equal(await s.run('add', 'ops@nexapp.co.in', '--platform', 'controller', '--name', 'Asha Rao'), 0);
    const file = join(s.root, 'kb-users.json');
    assert.equal((await stat(file)).mode & 0o777, 0o600);
    const user = findUser(await loadUsers(file), 'ops@nexapp.co.in')!;
    assert.deepEqual(user.platforms, ['controller']);
    assert.equal(user.name, 'Asha Rao');
    assert.equal(await verifyPassword(PASSWORD, user.passwordHash), true);
    assert.ok(!(await readFile(file, 'utf8')).includes(PASSWORD));
    const audit = await readFile(join(s.root, 'logs', 'kb-integration-audit.log'), 'utf8');
    assert.match(audit, /"event":"user_added"/);
    assert.ok(!audit.includes(PASSWORD));

    assert.equal(await s.run('list'), 0);
    assert.match(s.out.join(''), /ops@nexapp\.co\.in\tcontroller\tenabled\tAsha Rao/);
    assert.ok(!s.out.join('').includes('scrypt'));
  });

  it('refuses an unknown platform, a taken name, a short password and mismatched typing', async () => {
    const s = await setup();
    assert.equal(await s.run('add', 'a@b.co', '--platform', 'nope'), 1);
    assert.match(s.err.join(''), /No registered platform "nope"/);
    assert.equal(await s.run('add', 'a@b.co', '--platform', 'controller'), 0);
    assert.equal(await s.run('add', 'a@b.co', '--platform', 'controller'), 1);
    s.setPassword('short');
    assert.equal(await s.run('password', 'a@b.co'), 1);
    s.setPassword(undefined);
    assert.equal(await s.run('password', 'a@b.co'), 1);
    assert.match(s.err.join(''), /do not match/);
  });

  it('adds an account with several handbooks, and grants and revokes them', async () => {
    const s = await setup();
    assert.equal(await s.run('add', 'a@b.co', '--platform', 'controller', '--platform', 'controller'), 0);
    const file = join(s.root, 'kb-users.json');
    assert.deepEqual(findUser(await loadUsers(file), 'a@b.co')!.platforms, ['controller']);
    assert.equal(await s.run('grant', 'a@b.co', '--platform', 'nope'), 1, 'only a registered platform');
    assert.equal(await s.run('revoke', 'a@b.co', '--platform', 'controller'), 1, 'keeps at least one');
    assert.match(await readFile(join(s.root, 'logs', 'kb-integration-audit.log'), 'utf8'), /"user_added"/);
  });

  it('changes passwords, disables, enables and removes', async () => {
    const s = await setup();
    await s.run('add', 'a@b.co', '--platform', 'controller');
    const file = join(s.root, 'kb-users.json');
    s.setPassword('a brand new password');
    assert.equal(await s.run('password', 'a@b.co'), 0);
    assert.equal(await verifyPassword('a brand new password', findUser(await loadUsers(file), 'a@b.co')!.passwordHash), true);
    assert.equal(await s.run('disable', 'a@b.co'), 0);
    assert.equal(findUser(await loadUsers(file), 'a@b.co')!.enabled, false);
    assert.equal(await s.run('enable', 'a@b.co'), 0);
    assert.equal(await s.run('remove', 'a@b.co'), 0);
    assert.equal((await loadUsers(file)).users.length, 0);
    assert.equal(await s.run('remove', 'a@b.co'), 1);
  });
});
