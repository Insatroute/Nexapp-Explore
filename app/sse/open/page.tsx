'use client';

import { useEffect, useState } from 'react';

/**
 * /sse/open/?r=<console route>&e=<ztna|sse>: the console's "manual for this screen" link lands
 * here and goes on to the screen's page in the edition that console runs (e=sse from a console
 * with SSE switched on; ZTNA otherwise). A static export has no server to redirect, so the
 * browser reads the maps the generator wrote (public/md/sse/route-map.json, one per edition)
 * and replaces the location. A route the map does not know (a record's own page, say
 * /sase/users/<id>) goes to the closest screen above it, and anything else to the edition's
 * front page.
 */
const BASE = '/kb';

export default function OpenFromConsole() {
  const [note, setNote] = useState('Opening the page for this screen…');
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const route = q.get('r') ?? '';
    const edition = q.get('e') === 'sse' ? 'sse' : 'ztna';
    fetch(`${BASE}/md/sse/route-map.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((maps: Record<string, Record<string, string>>) => {
        const map = maps[edition] ?? {};
        let path = route.split('?')[0].replace(/\/+$/, '');
        while (path && !map[path]) path = path.slice(0, path.lastIndexOf('/'));
        window.location.replace(BASE + (map[path] ?? `/sse/${edition}/`));
      })
      .catch(() => {
        setNote('Opening the manual…');
        window.location.replace(`${BASE}/sse/`);
      });
  }, []);
  return <main className="p-8 text-sm text-fd-muted-foreground">{note}</main>;
}
