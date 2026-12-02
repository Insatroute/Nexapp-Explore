import { trustiqSource } from '@/lib/trustiq-source';

// llms-full.txt: the whole Nexapp TrustIQ manual as one Markdown file, in contents order (Fumadocs LLMs integration, static form).
export const revalidate = false;
export const dynamic = 'force-static';

export async function GET() {
  const parts = await Promise.all(
    trustiqSource.getPages().filter((p) => p.slugs[0] !== 'api').map(async (p) => `# ${p.data.title} (/kb${p.url}/)\n\n${p.data.description ? `${p.data.description}\n\n` : ''}${await p.data.getText('processed')}`),
  );
  return new Response(parts.join('\n\n---\n\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
