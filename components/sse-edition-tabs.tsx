'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Cloud, Code, Lock } from 'lucide-react';

/**
 * ZTNA | SSE: the manual's two editions as tabs at the top of the contents (owner, 2 Dec:
 * "give tab to switch"), in place of Fumadocs' dropdown. Switching keeps the reader on the
 * same page in the other edition when that edition has it (most screens are in both), and
 * otherwise opens the other edition's front page.
 */
const EDITIONS = [
  { key: 'ztna', label: 'ZTNA', Icon: Lock },
  { key: 'sse', label: 'SSE', Icon: Cloud },
  { key: 'api', label: 'API', Icon: Code },
] as const;

export function EditionTabs({ pages }: { pages: Record<'ztna' | 'sse' | 'api', string[]> }) {
  const path = (usePathname() ?? '').replace(/\/$/, '');
  const m = /^\/sse\/(ztna|sse|api)(\/.*)?$/.exec(path);
  const current = m?.[1];
  const rest = m?.[2] ?? '';
  return (
    <div className="mn-edtabs" role="tablist" aria-label="Edition">
      {EDITIONS.map(({ key, label, Icon }) => {
        const same = `/sse/${key}${rest}`;
        const href = rest && pages[key].includes(same) ? same : `/sse/${key}`;
        const on = current === key;
        return (
          <Link key={key} href={`${href}/`} role="tab" aria-selected={on} className={on ? 'mn-edtab mn-edtab--on' : 'mn-edtab'}>
            <Icon aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </div>
  );
}
