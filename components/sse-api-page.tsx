'use client';
import { createOpenAPIPage } from 'fumadocs-openapi/ui';
import type { MediaAdapter } from 'fumadocs-openapi';

/**
 * The Nexapp SSE API reference's page renderer (app/sse/api). It adds one media type to Fumadocs' own: text/csv, for the
 * console's CSV imports (e.g. POST /pinning-bypass-entries/import-csv), which the renderer otherwise refuses and so stops the
 * build. The body is sent as written; the examples set it as a string.
 */
const csv: MediaAdapter = {
  encode: (data) => (typeof data.body === 'string' ? data.body : String(data.body ?? '')),
  generateExample(data, ctx) {
    const text = JSON.stringify(typeof data.body === 'string' ? data.body : 'name,value\n');
    if (ctx.lang === 'js') return `const body = ${text};`;
    if (ctx.lang === 'python') return `body = ${text}`;
    if (ctx.lang === 'go') return `body := strings.NewReader(${text})`;
    return undefined;
  },
};

export const SseOpenAPIPage = createOpenAPIPage({ mediaAdapters: { 'text/csv': csv } });
