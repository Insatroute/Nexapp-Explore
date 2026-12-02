import { createOpenAPI } from 'fumadocs-openapi/server';
import { readdirSync } from 'node:fs';

/**
 * The Nexapp SSE API reference's specs: one OpenAPI document per area, written by
 * nexapp-sse/generate-api.ts as sse-openapi/<api>--<area>.json. Each is registered under the id
 * <api>/<area>; lib/sse-source.ts turns every document into a page with staticSource (one page
 * per file), so a page's path is its document's id and the two cannot drift apart. Read from
 * the directory, so the runtime loads exactly what the last generate wrote; absent before the
 * first run, which leaves the API tab with no pages rather than failing.
 */
function specs(): Record<string, string> {
  try {
    return Object.fromEntries(
      readdirSync('sse-openapi')
        .filter((f) => f.endsWith('.json') && f.includes('--'))
        .sort()
        .map((f) => [f.replace(/\.json$/, '').replace('--', '/'), `./sse-openapi/${f}`]),
    );
  } catch {
    return {};
  }
}

export const openapiSse = createOpenAPI({ input: specs() });
