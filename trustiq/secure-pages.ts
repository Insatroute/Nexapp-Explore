/**
 * A content security policy on every page of the Nexapp TrustIQ manual (owner, 3 Dec: "security is important", "VAPT and all").
 *
 * The site is static, so no server can add a per-page header with a fresh nonce. Each built page instead gets a
 * <meta http-equiv="Content-Security-Policy"> as the first thing in its <head>, allowing scripts only from this site and the
 * exact inline scripts that page was built with (their SHA-256 hashes). An injected script runs nowhere. Styles allow inline
 * (React sets style attributes); nothing else may load from another site; no plugins; no <base> rewrite; forms post only here.
 * The policies a <meta> cannot carry (frame-ancestors, HSTS) are headers: scripts/secure/nginx-kb.conf.
 *
 * Runs after `next build` (package.json "build"); does nothing when the TrustIQ handbook was not built.
 * Checks itself: a page whose inline scripts do not all carry a hash fails the build.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import * as path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', 'out', 'trustiq');
if (!existsSync(ROOT)) { console.log('trustiq: not built here, no pages to secure'); process.exit(0); }
/* A site served over plain http (an internal host on a bare port) must not ask the browser to upgrade every request to https:
   nothing answers there, so no style, script or font would load. Set TRUSTIQ_CSP_HTTP=1 when building for such a host. */
const UPGRADE = process.env.TRUSTIQ_CSP_HTTP !== '1';
const FEEDBACK = process.env.NEXT_PUBLIC_TRUSTIQ_FEEDBACK_URL ? new URL(process.env.NEXT_PUBLIC_TRUSTIQ_FEEDBACK_URL).origin : '';

const files: string[] = [];
const walk = (d: string) => { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) files.push(p); } };
walk(ROOT);

/* names a reader must never see (owner rules: the engine, its maker, the identity product, the docs framework) */
const FORBIDDEN = new RegExp([['pac', 'ket', '\\s*', 'fence'].join(''), 'akamai', 'fingerbank', 'keycloak', 'fumadocs'].join('|'), 'i');
const visible = (html: string) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
const leaks: string[] = [];

let pages = 0; let hashes = 0;
for (const f of files) {
  let html = readFileSync(f, 'utf8');
  { const m = FORBIDDEN.exec(visible(html)); if (m) leaks.push(`${path.relative(ROOT, f)}: "${m[0]}"`); }
  html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const sha = [...new Set(inline.map((s) => `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`))];
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${sha.join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${FEEDBACK ? ` ${FEEDBACK}` : ''}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(UPGRADE ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy.replace(/"/g, '&quot;')}">`;
  if (!/<head[^>]*>/.test(html)) throw new Error(`no <head> in ${f}`);
  html = html.replace(/<head([^>]*)>/, `<head$1>${meta}`);
  /* self-check: every inline script of the page is in its policy */
  for (const s of inline) if (!policy.includes(createHash('sha256').update(s, 'utf8').digest('base64'))) throw new Error(`inline script without a hash in ${f}`);
  writeFileSync(f, html); pages++; hashes += sha.length;
}
console.log(`trustiq: content security policy on ${pages} pages (${hashes} inline scripts allowed by hash, nothing else)`);
if (leaks.length) { console.error(`trustiq: ${leaks.length} page(s) show a name readers must not see:\n  ${leaks.slice(0, 20).join('\n  ')}`); process.exit(1); }
console.log('trustiq: no page shows a forbidden name');
