'use client';

import { useEffect, useState } from 'react';

/**
 * /sse/open/?r=<console route>: the console's "manual for this screen" link lands here and
 * goes on to the screen's page. A static export has no server to redirect, so the browser
 * reads the map the generator wrote (public/md/sse/route-map.json) and replaces the location.
 * A route the map does not know — a record's own page, say /sase/users/<id> — goes to the
 * closest screen above it, and anything else to the handbook's front page.
 */
const BASE = '/kb';

export default function OpenFromConsole() {
  const [note, setNote] = useState('Opening the page for this screen…');
  useEffect(() => {
    const route = new URLSearchParams(window.location.search).get('r') ?? '';
    fetch(`${BASE}/md/sse/route-map.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((map: Record<string, string>) => {
        let path = route.split('?')[0].replace(/\/+$/, '');
        while (path && !map[path]) path = path.slice(0, path.lastIndexOf('/'));
        window.location.replace(BASE + (map[path] ?? '/sse/'));
      })
      .catch(() => {
        setNote('Opening the handbook…');
        window.location.replace(`${BASE}/sse/`);
      });
  }, []);
  return <main className="p-8 text-sm text-fd-muted-foreground">{note}</main>;
}
