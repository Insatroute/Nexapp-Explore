import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { resolveStatic } from '../../lib/gateway/static.ts';

async function bundle() {
  const root = await mkdtemp(join(tmpdir(), 'kb-static-'));
  const dir = join(root, 'controller');
  for (const f of ['index.html', 'controller/index.html', 'controller/firmware/index.html', '_next/static/a.js', 'api/search', 'img/a.png', 'controller/index.txt']) {
    await mkdir(dirname(join(dir, f)), { recursive: true });
    await writeFile(join(dir, f), f);
  }
  await writeFile(join(root, 'secret.txt'), 'outside');
  await symlink(join(root, 'secret.txt'), join(dir, 'img', 'escape.png'));
  return dir;
}

describe('resolveStatic', () => {
  it('serves pages, assets and the search index with the right type', async () => {
    const dir = await bundle();
    const page = await resolveStatic(dir, '/kb', '/kb/controller/firmware/');
    assert.equal(page.kind, 'file');
    assert.ok(page.kind === 'file' && page.path.endsWith('controller/firmware/index.html'));
    assert.equal(page.kind === 'file' && page.contentType, 'text/html; charset=utf-8');

    const js = await resolveStatic(dir, '/kb', '/kb/_next/static/a.js');
    assert.ok(js.kind === 'file' && js.immutable && js.contentType.startsWith('text/javascript'));
    const search = await resolveStatic(dir, '/kb', '/kb/api/search');
    assert.ok(search.kind === 'file' && search.contentType === 'application/json; charset=utf-8' && !search.immutable);
    const png = await resolveStatic(dir, '/kb', '/kb/img/a.png');
    assert.ok(png.kind === 'file' && png.contentType === 'image/png');
  });

  it('adds the trailing slash to a folder, as the static export expects', async () => {
    const dir = await bundle();
    assert.deepEqual(await resolveStatic(dir, '/kb', '/kb/controller'), { kind: 'redirect', location: '/kb/controller/' });
    assert.deepEqual(await resolveStatic(dir, '/kb', '/kb'), { kind: 'redirect', location: '/kb/' });
  });

  it('never leaves the bundle folder', async () => {
    const dir = await bundle();
    for (const path of [
      '/kb/../secret.txt', '/kb/%2e%2e/secret.txt', '/kb/controller/..%2f..%2fsecret.txt', '/kb/controller/%2e%2e/%2e%2e/secret.txt',
      '/kb/controller/%00', '/kb/img/escape.png', '/kb/controller\\..\\..\\secret.txt', '/kb/%zz', '/other/controller/', '/kbx/controller/',
    ]) {
      assert.deepEqual(await resolveStatic(dir, '/kb', path), { kind: 'missing' }, path);
    }
  });

  it('reports a missing file as missing', async () => {
    assert.deepEqual(await resolveStatic(await bundle(), '/kb', '/kb/docs/'), { kind: 'missing' });
  });
});
