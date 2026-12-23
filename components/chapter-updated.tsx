'use client';
import { useEffect, useState } from 'react';
import { timeAgo } from '@/components/home/format';

/**
 * "Updated today" for a chapter tile. The page is built once and read for weeks, so the
 * relative time is worked out in the browser after it loads; until then (and when the date
 * is unknown) the tile shows its section count instead.
 */
export function ChapterUpdated({ iso, fallback }: { iso?: string; fallback: string }) {
  const [text, setText] = useState(fallback);
  useEffect(() => {
    if (iso) setText(`Updated ${timeAgo(iso)}`);
  }, [iso]);
  return <span className="nc-cat__meta">{text}</span>;
}
