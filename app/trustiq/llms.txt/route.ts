import { trustiqSource } from '@/lib/trustiq-source';
import { llms } from 'fumadocs-core/source/llms';

// llms.txt for the Nexapp TrustIQ manual (Fumadocs LLMs integration): the contents as Markdown links, pre-rendered at build time.
// Page links carry the site's /kb base path, as a static file has no rewrite to add it.
export const revalidate = false;
export const dynamic = 'force-static';

export function GET() {
  const text = llms(trustiqSource).index().replace(/\]\(\/trustiq/g, '](/kb/trustiq');
  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
