import { trustiqSource } from '@/lib/trustiq-source';

// What changed in the Nexapp TrustIQ manual, as an Atom feed (owner, 2 Dec: "Follow", "wire it fully"). Outlook, Teams (RSS
// connector) and any feed reader can subscribe to it, so readers are told when an article changes without the static site
// needing accounts or a mail server. Newest change first, one entry per article, dated by when its source last changed.
// KB_PUBLIC_URL (e.g. https://kb.example.com/kb) makes the links absolute, as feed readers need; publish.sh passes it through.
export const revalidate = false;
export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET() {
  const base = (process.env.KB_PUBLIC_URL || '/kb').replace(/\/$/, '');
  const pages = trustiqSource.getPages()
    .map((p) => ({ p, at: (p.data as { updated?: string }).updated }))
    .filter((x) => x.at && !Number.isNaN(+new Date(x.at)))
    .sort((a, b) => +new Date(b.at!) - +new Date(a.at!))
    .slice(0, 100);
  const latest = pages[0]?.at ?? new Date(0).toISOString();
  const entries = pages.map(({ p, at }) => `  <entry>
    <title>${esc(p.data.title ?? p.url)}</title>
    <link href="${esc(base + p.url + '/')}"/>
    <id>${esc(base + p.url + '/')}</id>
    <updated>${new Date(at!).toISOString()}</updated>
    ${p.data.description ? `<summary>${esc(p.data.description)}</summary>` : ''}
  </entry>`).join('\n');
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Nexapp TrustIQ user manual: what changed</title>
  <subtitle>Articles of the Nexapp TrustIQ user manual, newest change first.</subtitle>
  <link href="${esc(base + '/trustiq/')}"/>
  <link rel="self" href="${esc(base + '/trustiq/feed.xml')}"/>
  <id>${esc(base + '/trustiq/')}</id>
  <updated>${new Date(latest).toISOString()}</updated>
  <author><name>Nexapp</name></author>
${entries}
</feed>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
