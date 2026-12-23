import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { appendAudit, redactKeys } from '../../lib/integration/audit.ts';
import type { AuditEvent } from '../../lib/integration/types.ts';

const KEY = 'nxkb_3f9a1b2c4d5e_' + 'A'.repeat(43);
const ev = (over: Partial<AuditEvent> = {}): AuditEvent => ({
  at: '2026-12-22T10:00:00.000Z',
  event: 'key_issued',
  actor: 'admin',
  platform: 'controller',
  prefix: '3f9a1b2c4d5e',
  ...over,
});

describe('audit log', () => {
  it('appends one JSON object per line, creating the folder with private permissions', async () => {
    const file = join(await mkdtemp(join(tmpdir(), 'kb-audit-')), 'logs', 'audit.log');
    await appendAudit(file, [ev(), ev({ event: 'key_revoked' })]);
    await appendAudit(file, [ev({ event: 'platform_disabled', prefix: undefined })]);
    const lines = (await readFile(file, 'utf8')).trimEnd().split('\n').map((l) => JSON.parse(l));
    assert.deepEqual(lines.map((l) => l.event), ['key_issued', 'key_revoked', 'platform_disabled']);
    assert.equal((await stat(file)).mode & 0o777, 0o600);
  });

  it('writes nothing for no events', async () => {
    const file = join(await mkdtemp(join(tmpdir(), 'kb-audit-')), 'audit.log');
    await appendAudit(file, []);
    await assert.rejects(stat(file), { code: 'ENOENT' });
  });

  it('masks a full key even if one slips into an event', async () => {
    const file = join(await mkdtemp(join(tmpdir(), 'kb-audit-')), 'audit.log');
    await appendAudit(file, [ev({ detail: { note: `pasted ${KEY} by mistake` } })]);
    const text = await readFile(file, 'utf8');
    assert.ok(!text.includes('A'.repeat(43)));
    assert.match(text, /nxkb_3f9a1b2c4d5e_\[REDACTED\]/);
  });

  it('redactKeys leaves masked keys and prefixes alone', () => {
    assert.equal(redactKeys('nxkb_3f9a1b2c4d5e_•••••••• 3f9a1b2c4d5e'), 'nxkb_3f9a1b2c4d5e_•••••••• 3f9a1b2c4d5e');
  });
});
