/** HTML for the integration admin page. Every value is escaped; there is no templating library. */
import type { BundleConfig } from '../bundles/config.ts';
import type { IssuedKey, KeyView, PlatformView } from '../integration/registry.ts';
import { COPY_SCRIPT, CSS, MARK } from './style.ts';

export function esc(value: unknown): string {
  return String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function layout(title: string, body: string, nonce: string, heading = 'Platform integrations'): string {
  const logo = MARK ? `<img class="tb__logo" src="${MARK}" alt="">` : '<div class="tb__tile">KB</div>';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title><style nonce="${nonce}">${CSS}</style></head>
<body><header class="tb">${logo}<div class="tb__head"><div class="tb__crumbs"><a href="/kb/admin/">Knowledge Base</a><span class="tb__sep">/</span>Admin</div>
<p class="tb__title">${esc(heading)}</p></div><div class="tb__actions"><span class="local" title="This page answers only on this machine">This machine only</span></div></header>
<main>${body}</main><script nonce="${nonce}">${COPY_SCRIPT}</script></body></html>`;
}

/** A 24px Lucide-style stroke icon. */
const icon = (paths: string) =>
  `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  platforms: icon('<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01"/><path d="M6 18h.01"/>'),
  key: icon('<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>'),
  clock: icon('<path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="10"/>'),
  globe: icon('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'),
};

function stat(label: string, value: number, caption: string, iconSvg: string, tone = ''): string {
  return `<div class="stat${tone ? ` stat--${tone}` : ''}"><div class="stat__top"><span class="stat__label">${esc(label)}</span><span class="stat__icon">${iconSvg}</span></div>
<span class="stat__value">${value}</span><span class="stat__caption">${esc(caption)}</span></div>`;
}

/** Counts from the registry itself: nothing here is typed in. */
function stats(platforms: readonly PlatformView[]): string {
  const keys = platforms.flatMap((p) => p.keys);
  const enabled = platforms.filter((p) => p.enabled).length;
  const working = keys.filter(isLive).length;
  const expiring = keys.filter((k) => k.status === 'expiring').length;
  const domains = platforms.reduce((n, p) => n + p.domains.length, 0);
  return `<section class="stats" aria-label="Overview">
${stat('Platforms', platforms.length, `${enabled} enabled`, ICONS.platforms, enabled ? 'ok' : '')}
${stat('Working keys', working, working ? 'active or expiring' : 'none yet', ICONS.key)}
${stat('Keys expiring', expiring, expiring ? 'old keys after a rotation' : 'nothing pending', ICONS.clock, expiring ? 'warn' : '')}
${stat('Domains', domains, 'where platforms run', ICONS.globe)}</section>`;
}

const csrfField = (csrf: string) => `<input type="hidden" name="csrf" value="${esc(csrf)}">`;
const hidden = (name: string, value: string) => `<input type="hidden" name="${name}" value="${esc(value)}">`;
const when = (iso: string) => esc(iso.slice(0, 16).replace('T', ' '));

function action(path: string, csrf: string, label: string, fields = '', cls = '', title = ''): string {
  const attrs = `${cls ? ` class="${cls}"` : ''}${title ? ` title="${esc(title)}" aria-label="${esc(title)}"` : ''}`;
  return `<form class="inline" method="post" action="${esc(path)}">${csrfField(csrf)}${fields}<button${attrs}>${esc(label)}</button></form>`;
}

/**
 * A platform reads the bundle with its own id. Only a missing one is worth showing:
 * its users would get no documentation at all.
 */
function missingDocs(p: PlatformView, bundles: BundleConfig): string {
  return bundles.bundles.some((b) => b.id === p.bundle)
    ? ''
    : `<div class="p-warn">There is no documentation named ${esc(`"${p.bundle}"`)} in kb-bundles.json yet, so this platform's users get none.</div>`;
}

const STATUS_CLASS: Readonly<Record<string, string>> = { active: 'ok', expiring: 'warn' };
const isLive = (k: KeyView) => k.status === 'active' || k.status === 'expiring';

function keyRow(k: KeyView, base: string, csrf: string): string {
  const meta = `Created ${when(k.createdAt)} by ${esc(k.createdBy)}`
    + `${k.expiresAt ? ` · expires ${when(k.expiresAt)}` : ''}${k.revokedAt ? ` · revoked ${when(k.revokedAt)}` : ''}`;
  return `<div class="key${isLive(k) ? '' : ' dim'}"><span class="mono">${esc(k.masked)}</span>
<span><span class="badge ${STATUS_CLASS[k.status] ?? ''}">${esc(k.status)}</span></span><span class="meta">${meta}</span>
<span>${isLive(k) ? action(`${base}/revoke`, csrf, 'Revoke', hidden('prefix', k.prefix), 'ghost-danger sm') : ''}</span></div>`;
}

function keysSection(p: PlatformView, base: string, csrf: string): string {
  const live = p.keys.filter(isLive);
  const old = p.keys.filter((k) => !isLive(k));
  const rows = live.map((k) => keyRow(k, base, csrf)).join('');
  const history = old.length
    ? `<details><summary>${old.length} revoked or expired key${old.length > 1 ? 's' : ''}</summary>${old.map((k) => keyRow(k, base, csrf)).join('')}</details>`
    : '';
  const header = rows ? '<div class="keys-h"><span>Key</span><span>Status</span><span>Details</span><span></span></div>' : '';
  return `${header}<div class="keys">${rows || '<div class="empty">No working key. Generate one to connect this platform.</div>'}</div>${history}`;
}

function domainChips(p: PlatformView, base: string, csrf: string): string {
  const removable = p.domains.length > 1;
  return p.domains.map((d) => removable
    ? `<span class="chip mono">${esc(d)}${action(`${base}/domains/remove`, csrf, '×', hidden('domain', d), '', `Remove ${d}`)}</span>`
    : `<span class="chip solo mono">${esc(d)}</span>`).join('');
}

function platformCard(p: PlatformView, bundles: BundleConfig, csrf: string): string {
  const base = `/kb/admin/platforms/${p.id}`;
  const toggle = p.enabled ? 'disable' : 'enable';
  return `<section class="card" id="p-${esc(p.id)}">
<div class="p-head"><div class="avatar">${esc(p.name.slice(0, 1).toUpperCase())}</div>
<div class="p-title"><div class="p-name"><strong>${esc(p.name)}</strong><span class="mono">${esc(p.id)}</span>
<span class="badge ${p.enabled ? 'ok' : 'bad'}">${p.enabled ? 'enabled' : 'disabled'}</span></div>
<div class="chips">${domainChips(p, base, csrf)}</div></div>
<div class="p-actions">${action(`${base}/${toggle}`, csrf, p.enabled ? 'Disable' : 'Enable', '', p.enabled ? 'ghost-danger' : '')}
${action(`${base}/rotate`, csrf, 'Generate new key', '', 'primary')}</div></div>
${keysSection(p, base, csrf)}
${missingDocs(p, bundles)}</section>`;
}

function generateForm(csrf: string, f: Readonly<Record<string, string>>): string {
  return `<aside class="card sticky"><div class="card-h"><h2>Generate integration details</h2>
<p>New platform: fill in every field. Listed platform: its ID alone issues a new key.</p></div>
<form class="card-b" method="post" action="/kb/admin/generate">${csrfField(csrf)}
<div class="field"><label for="id">Platform ID</label><input id="id" name="id" required pattern="[a-z][a-z0-9\\-]{1,49}" placeholder="controller" value="${esc(f.id ?? '')}">
<div class="hint">Lowercase letters, digits and dashes. The platform gets the documentation with this id.</div></div>
<div class="field"><label for="name">Name</label><input id="name" name="name" placeholder="Nexapp Controller" value="${esc(f.name ?? '')}"></div>
<div class="field"><label for="domain">Domain</label><input id="domain" name="domain" placeholder="controller.nexapp.co.in" value="${esc(f.domain ?? '')}">
<div class="hint">Where the platform runs. You can add more later.</div></div>
<button class="primary block">Generate</button></form></aside>`;
}

export function dashboard(opts: {
  readonly platforms: readonly PlatformView[];
  readonly bundles: BundleConfig;
  readonly csrf: string;
  readonly integrationUrl: string;
  readonly error?: string;
  readonly notice?: string;
  readonly form?: Readonly<Record<string, string>>;
}): string {
  const count = opts.platforms.length;
  const list = count
    ? `<div class="platforms">${opts.platforms.map((p) => platformCard(p, opts.bundles, opts.csrf)).join('')}</div>`
    : '<div class="card blank">No platforms yet. Use the form to connect the first one.</div>';
  return `${stats(opts.platforms)}
${opts.error ? `<div class="alert error">${esc(opts.error)}</div>` : ''}${opts.notice ? `<div class="alert notice">${esc(opts.notice)}</div>` : ''}
<section class="card endpoint"><div class="endpoint__text"><span class="endpoint__label">Integration URL</span>
<span class="endpoint__hint">Each platform uses this with its Integration Key. Each platform sees only its own documentation.</span></div>
<code>${esc(opts.integrationUrl)}</code><button type="button" data-copy-text="${esc(opts.integrationUrl)}">Copy</button></section>
<div class="layout">${generateForm(opts.csrf, opts.form ?? {})}
<div><div class="section-title"><h2>Platforms</h2><span>${count} connected</span></div>${list}</div></div>`;
}

export function keyPage(opts: {
  readonly platform: { readonly id: string; readonly name: string };
  readonly issued: IssuedKey;
  readonly kbUrl: string;
  readonly integrationUrl: string;
  readonly note?: string;
}): string {
  const field = (id: string, label: string, value: string, cls = '') => `<div class="field"><label for="${id}">${esc(label)}</label>
<div class="secret ${cls}"><input id="${id}" readonly value="${esc(value)}"><button type="button" data-copy="${id}">Copy</button></div></div>`;
  return `<div class="success"><div class="tick">✓</div>
<div class="head"><h1>Integration details for ${esc(opts.platform.name)}</h1>
<p>Paste these into the platform's Knowledge Base settings.</p></div>
<div class="alert caution"><div><strong>The key is shown only once.</strong>
The KB keeps only a hash of it and cannot show it again. It belongs only in the platform's backend settings: never in frontend code, browser storage or a URL.</div></div>
${opts.note ? `<div class="alert notice">${esc(opts.note)}</div>` : ''}
<section class="card details"><div class="card-b">
${field('f-id', 'Platform ID', opts.platform.id)}${field('f-kb', 'KB URL', opts.kbUrl)}
${field('f-url', 'Integration URL', opts.integrationUrl)}${field('f-key', 'Integration Key', opts.issued.plaintext, 'highlight')}</div></section>
<a class="back" href="/kb/admin/">← Back to all platforms</a></div>`;
}
