/**
 * Append-only audit log: one JSON object per line, readable with `jq` or `grep`.
 *
 * Events carry key prefixes only. As a second guard, anything shaped like a complete
 * Integration Key is masked before it is written, so a mistake elsewhere cannot leak
 * a credential into the log.
 */
import { appendFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { AuditEvent } from './types.ts';

const FULL_KEY = /\b(nxkb_[0-9a-f]{12}_)[A-Za-z0-9_-]{8,}/g;

export function redactKeys(text: string): string {
  return text.replace(FULL_KEY, '$1[REDACTED]');
}

export async function appendAudit(file: string, events: readonly AuditEvent[]): Promise<void> {
  if (events.length === 0) return;
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  const lines = events.map((e) => redactKeys(JSON.stringify(e))).join('\n');
  await appendFile(file, `${lines}\n`, { encoding: 'utf8', mode: 0o600 });
}
