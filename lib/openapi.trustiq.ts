import { createOpenAPI } from 'fumadocs-openapi/server';
import { readdirSync } from 'node:fs';

// The Nexapp TrustIQ API reference: one spec per group, written by trustiq/generate-api.ts, so each page preloads only its own
// schemas (as lib/openapi.controller.ts does). Absent before the first build or without the console's API description.
const SPEC_DIR = 'trustiq-openapi';
function specFiles(): string[] {
  try { return readdirSync(SPEC_DIR).filter((f) => f.endsWith('.json')).sort().map((f) => `./${SPEC_DIR}/${f}`); } catch { return []; }
}
export const openapiTrustiq = createOpenAPI({ input: specFiles() });
