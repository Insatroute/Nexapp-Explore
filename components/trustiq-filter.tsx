'use client';
/**
 * "Filter by name" at the top of the TrustIQ manual's contents (owner, 2 Dec, after a Cato knowledge-base article). Typing
 * narrows the manual to the pages whose title has those words, each with the chapter it sits in; the contents tree comes back
 * when the box is cleared (× or Esc). The page list is the manual's own page tree, passed in by app/trustiq/layout.tsx.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

export type FilterPage = { title: string; url: string; chapter: string };

function mark(text: string, words: string[]): ReactNode {
  if (!words.length) return text;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export function TqFilter({ pages }: { pages: FilterPage[] }) {
  const [q, setQ] = useState('');
  const words = useMemo(() => q.trim().toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const hits = useMemo(() => (words.length ? pages.filter((p) => { const t = `${p.title} ${p.chapter}`.toLowerCase(); return words.every((w) => t.includes(w)); }).slice(0, 40) : []), [pages, words]);
  useEffect(() => { document.documentElement.classList.toggle('tq-filtering', words.length > 0); return () => document.documentElement.classList.remove('tq-filtering'); }, [words.length]);
  return (
    <div className="tq-filter" role="search">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setQ(''); }}
        placeholder="Filter by name" aria-label="Filter the contents by page name" />
      {q ? <button type="button" className="tq-filter__x" onClick={() => setQ('')} aria-label="Clear the filter"><X size={14} /></button> : null}
      {words.length ? (
        hits.length ? (
          <ul className="tq-filter__res" aria-label={`${hits.length} matching pages`}>
            {hits.map((p) => <li key={p.url}><Link href={p.url} prefetch={false} onClick={() => setQ('')}><span>{mark(p.title, words)}</span><small>{p.chapter}</small></Link></li>)}
          </ul>
        ) : <p className="tq-filter__none" role="status">No page has that in its name. Try Search for the text inside pages.</p>
      ) : null}
    </div>
  );
}
