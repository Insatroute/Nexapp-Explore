/** Text the kb:platform CLI prints. Keys appear in full only in formatIssued. */
import type { IssuedKey, PlatformView } from './registry.ts';

export const USAGE = `Manage the platforms that integrate with the KB (npm run kb:platform -- <command>)

Platforms
  connect <id> [--name <name> --domain <host>] [--grace-hours N]
                                     one step: register the platform if new, otherwise give it a new key;
                                     prints the settings to paste into the platform (also: npm run kb:connect -- <id>)
  add <id> --name <name> --domain <host> [--domain <host>...] [--bundle <bundle>]
                                     register a platform and issue its first Integration Key
  list                               all platforms
  show <id>                          one platform, its keys (masked) and settings
  enable <id> | disable <id>         allow or stop every key of a platform
  domain add <id> <host>             add a domain the platform is served from
  domain remove <id> <host>
  bundle set <id> <bundle>           which documentation bundle (kb-bundles.json) its users may read

Integration Keys
  key create <id>                    issue an additional key (up to KB_MAX_ACTIVE_KEYS usable keys)
  key rotate <id> [--grace-hours N]  issue a new key; old keys stop after the grace period (KB_KEY_GRACE_HOURS)
  key revoke <id> <prefix>           stop one key at once (the 12 hex characters after "nxkb_")
  verify                             check a key read from stdin, e.g.  printenv KB_INTEGRATION_KEY | npm run kb:platform -- verify

Options
  --json                             machine-readable output (add, list, show, key create/rotate)
  -h, --help

Settings come from the environment: KB_ENV, KB_KEY_PEPPER, KB_PUBLIC_URL, KB_INTEGRATIONS_FILE,
KB_AUDIT_LOG, KB_BUNDLES_FILE, KB_KEY_GRACE_HOURS, KB_MAX_ACTIVE_KEYS, and KB_ADMIN (your name in the audit log).
See docs/platform-integration.md.
`;

export const DEV_PEPPER_WARNING =
  'Warning: KB_KEY_PEPPER is not set, so the development pepper is in use. Keys made now only work on a KB\n' +
  'that also runs without KB_KEY_PEPPER; never use them in production.\n';

function pad(rows: readonly (readonly string[])[]): string {
  const widths = rows[0].map((_, col) => Math.max(...rows.map((r) => r[col].length)));
  return rows.map((r) => r.map((cell, col) => cell.padEnd(widths[col])).join('  ').trimEnd()).join('\n');
}

export function formatIssued(
  platform: { readonly id: string; readonly name: string },
  issued: IssuedKey,
  integrationUrl: string,
  note?: string,
): string {
  return [
    `Platform:         ${platform.id} (${platform.name})`,
    `Integration URL:  ${integrationUrl}`,
    `Integration Key:  ${issued.plaintext}`,
    '',
    "Save this key in the platform's backend secrets now (for example as KB_INTEGRATION_KEY).",
    'It is shown only once: the KB stores only a hash of it and cannot show it again.',
    'Never put it in frontend code, browser storage or a URL.',
    ...(note ? ['', note] : []),
    '',
  ].join('\n');
}

export function formatConnect(
  platform: { readonly id: string; readonly name: string },
  issued: IssuedKey,
  urls: { readonly kbUrl: string; readonly integrationUrl: string },
  note?: string,
): string {
  return [
    `Paste these into the Knowledge Base settings of ${platform.name}:`,
    '',
    `  Platform ID:      ${platform.id}`,
    `  KB URL:           ${urls.kbUrl}`,
    `  Integration URL:  ${urls.integrationUrl}`,
    `  Integration Key:  ${issued.plaintext}`,
    '',
    "The key belongs only in the platform's backend settings, never in frontend code, browser storage or a URL.",
    'It is shown only once: the KB stores only a hash of it and cannot show it again.',
    ...(note ? ['', note] : []),
    '',
  ].join('\n');
}

export function formatList(views: readonly PlatformView[]): string {
  if (views.length === 0) {
    return 'No platforms are registered yet. Add one with:\n  npm run kb:platform -- add <id> --name <name> --domain <host>\n';
  }
  const rows = views.map((v) => [
    v.id,
    v.name,
    v.enabled ? 'enabled' : 'disabled',
    String(v.keys.filter((k) => k.status === 'active' || k.status === 'expiring').length),
    v.domains.join(', '),
  ]);
  return `${pad([['ID', 'NAME', 'STATUS', 'KEYS', 'DOMAINS'], ...rows])}\n`;
}

export function formatPlatform(v: PlatformView, bundleNote = ''): string {
  const keyRows = v.keys.map((k) => [
    k.masked,
    k.status,
    `created ${k.createdAt} by ${k.createdBy}`,
    k.revokedAt ? `revoked ${k.revokedAt}` : k.expiresAt ? `expires ${k.expiresAt}` : '',
  ]);
  return [
    `Platform:    ${v.id}`,
    `Name:        ${v.name}`,
    `Status:      ${v.enabled ? 'enabled' : 'disabled'}`,
    `Domains:     ${v.domains.join(', ')}`,
    `Bundle:      ${v.bundle}${bundleNote}`,
    `Created:     ${v.createdAt}`,
    `Updated:     ${v.updatedAt}`,
    'Keys:',
    keyRows.length ? pad(keyRows).replace(/^/gm, '  ') : '  (none)',
    '',
  ].join('\n');
}
