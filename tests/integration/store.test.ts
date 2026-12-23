import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, stat, utimes, writeFile, chmod } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  loadRegistry,
  saveRegistry,
  updateRegistry,
  withLock,
  createRegistryReader,
  permissionWarning,
} from '../../lib/integration/store.ts';
import { EMPTY_REGISTRY, registerPlatform, type Ctx } from '../../lib/integration/registry.ts';

const ctx: Ctx = { now: new Date('2026-12-22T10:00:00Z'), actor: 'admin', pepper: 'pep', graceHours: 24, maxActiveKeys: 2 };
const platform = (id: string) => ({ id, name: id, domains: [`${id}.example.com`] });
const tempFile = async () => join(await mkdtemp(join(tmpdir(), 'kb-store-')), 'conf', 'kb-integrations.json');

describe('loadRegistry / saveRegistry', () => {
  it('treats a missing file as an empty registry', async () => {
    assert.deepEqual(await loadRegistry(await tempFile()), EMPTY_REGISTRY);
  });

  it('round-trips a registry through a private file, leaving no temp files', async () => {
    const file = await tempFile();
    const { registry } = registerPlatform(EMPTY_REGISTRY, platform('controller'), ctx);
    await saveRegistry(file, registry);
    assert.deepEqual(await loadRegistry(file), registry);
    assert.equal((await stat(file)).mode & 0o777, 0o600);
    assert.deepEqual(await readdir(join(file, '..')), ['kb-integrations.json']);
  });

  it('refuses a file that is not JSON, or not a valid registry', async () => {
    const file = await tempFile();
    await saveRegistry(file, EMPTY_REGISTRY);
    await writeFile(file, '{ nope');
    await assert.rejects(loadRegistry(file), /not valid JSON/);
    await writeFile(file, '{"version": 9, "platforms": []}');
    await assert.rejects(loadRegistry(file), /version/);
  });

  it('warns when the file is readable by others', async () => {
    const file = await tempFile();
    assert.equal(await permissionWarning(file), undefined);
    await saveRegistry(file, EMPTY_REGISTRY);
    assert.equal(await permissionWarning(file), undefined);
    await chmod(file, 0o644);
    assert.match((await permissionWarning(file)) ?? '', /chmod 600/);
  });
});

describe('updateRegistry and locking', () => {
  it('serialises concurrent updates so none is lost', async () => {
    const file = await tempFile();
    const ids = Array.from({ length: 8 }, (_, i) => `platform-${i}`);
    await Promise.all(ids.map((id) => updateRegistry(file, (reg) => registerPlatform(reg, platform(id), ctx))));
    const saved = await loadRegistry(file);
    assert.deepEqual(saved.platforms.map((p) => p.id).sort(), ids.sort());
  });

  it('saves nothing when the change throws, and releases the lock', async () => {
    const file = await tempFile();
    await assert.rejects(updateRegistry(file, () => { throw new Error('boom'); }), /boom/);
    await assert.rejects(stat(file), { code: 'ENOENT' });
    await assert.rejects(stat(`${file}.lock`), { code: 'ENOENT' });
  });

  it('gives up with a clear message while another process holds the lock', async () => {
    const file = await tempFile();
    await saveRegistry(file, EMPTY_REGISTRY);
    await writeFile(`${file}.lock`, '999999\n');
    await assert.rejects(withLock(file, async () => 1, { timeoutMs: 100 }), /locked/);
  });

  it('breaks a stale lock left by a crashed process', async () => {
    const file = await tempFile();
    await saveRegistry(file, EMPTY_REGISTRY);
    await writeFile(`${file}.lock`, '999999\n');
    const old = new Date(Date.now() - 60_000);
    await utimes(`${file}.lock`, old, old);
    assert.equal(await withLock(file, async () => 'ran', { timeoutMs: 100, staleMs: 30_000 }), 'ran');
  });
});

describe('createRegistryReader', () => {
  it('reloads after the file is replaced, and keeps the last good registry on a bad edit', async () => {
    const file = await tempFile();
    const errors: Error[] = [];
    const reader = createRegistryReader(file, { checkEveryMs: 0, onError: (e) => errors.push(e) });
    assert.equal((await reader.get()).platforms.length, 0);

    await updateRegistry(file, (reg) => registerPlatform(reg, platform('controller'), ctx));
    assert.equal((await reader.get()).platforms.length, 1);

    await writeFile(`${file}.new`, '{ broken');
    const { rename } = await import('node:fs/promises');
    await rename(`${file}.new`, file);
    assert.equal((await reader.get()).platforms.length, 1);
    assert.equal(errors.length, 1);
    assert.match(errors[0].message, /not valid JSON/);
    assert.ok((await readFile(file, 'utf8')).includes('broken'));
  });
});
