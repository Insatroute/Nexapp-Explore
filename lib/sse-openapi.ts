import { createOpenAPI } from 'fumadocs-openapi/server';
import { readdirSync } from 'node:fs';

/**
 * The Nexapp SSE API reference's specs: one OpenAPI document per area, written by
 * nexapp-sse/generate-api.ts into sse-openapi/. Read from the directory, so the runtime
 * loads exactly what the last generate wrote; absent before the first run, which leaves the
 * API tab with no pages rather than failing.
 */
function specFiles(): string[] {
  try {
    return readdirSync('sse-openapi')
      .filter((f) => f.endsWith('.json'))
      .sort()
      .map((f) => `./sse-openapi/${f}`);
  } catch {
    return [];
  }
}

export const openapiSse = createOpenAPI({ input: specFiles() });
