/**
 * The page a browser gets when the KB cannot show it something, most often because it
 * has no session: the KB opens only through a platform, so it says how.
 *
 * It is laid out like the Nexapp Controller's sign-in page (AuthShell.jsx and the
 * `.login2` styles in nexapp-controller-new-ui/frontend/src): the dark panel on the left,
 * the white pane with the Nexapp logo on the right. The logo and the panel's fonts (Sora,
 * Inter: SIL OFL) are copied into ./assets and inlined, so the page needs no other request.
 *
 * It names no platform (whoever is reading has not proven which one they came from).
 * With KB_LOGIN=on, a browser that opened the KB directly gets an email and password
 * form for the KB's own accounts instead of the steps (see login.ts). It runs no script. Its styles carry a per-response nonce under a strict CSP. On the KB
 * server itself it also points to the admin page.
 */
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';

export interface ErrorPage {
  readonly html: string;
  readonly csp: string;
}

export interface ErrorPageOptions {
  readonly status: number;
  readonly message: string;
  readonly basePath: string;
  readonly onKbServer: boolean;
  /** The reader has just signed out of the KB home. */
  readonly signedOut?: boolean;
  /** Show the username and password form (or its code step) instead of the steps. */
  readonly login?: LoginView;
}

export interface LoginView {
  /** Where the form posts: the KB's own login endpoint. */
  readonly action: string;
  readonly error?: string;
  /** The email typed last time, kept after a failed attempt. Never the password. */
  readonly username?: string;
  /** The reader has just signed out. */
  readonly signedOut?: boolean;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** A data: URL for a file in ./assets, or undefined if it is missing (the page then falls back). */
function asset(name: string, type: string): string | undefined {
  try {
    return `data:${type};base64,${readFileSync(new URL(`./assets/${name}`, import.meta.url)).toString('base64')}`;
  } catch {
    return undefined;
  }
}

const LOGO = asset('nexapp-logo.png', 'image/png');
/** The KB's tab icon (app/icon.svg, the site's own favicon), inlined like the logo. */
const ICON = (() => {
  try {
    return `data:image/svg+xml;base64,${readFileSync(new URL('../../app/icon.svg', import.meta.url)).toString('base64')}`;
  } catch {
    return undefined;
  }
})();
const FONTS = (
  [
    ['NxSora', 'Sora-Bold.woff2', 700],
    ['NxInter', 'Inter-Regular.woff2', 400],
    ['NxInter', 'Inter-SemiBold.woff2', 600],
  ] as const
)
  .map(([family, file, weight]) => {
    const src = asset(file, 'font/woff2');
    return src ? `@font-face{font-family:'${family}';src:url(${src}) format('woff2');font-weight:${weight};font-style:normal;font-display:swap}` : '';
  })
  .join('');

// The Controller's `.login2` rules, with the sign-in form's parts swapped for the
// steps list and notes this page shows.
// Like the Controller login (AuthShell.jsx): a smaller screen shows the same picture,
// scaled down, instead of filling edge to edge. The scale is min(width/1600,
// height/860), floored to the step below and never under 0.7, picked by media queries
// because this page runs no script. Two-panel layout only; phones keep full size.
const SCALE = [0.95, 0.9, 0.85, 0.8, 0.75, 0.7]
  .map((z) => `@media (min-width:901px) and ((max-width:${Math.round(1600 * (z + 0.05)) - 1}px) or (max-height:${Math.round(860 * (z + 0.05)) - 1}px)){.login2__promoin,.login2__card,.login2__copy{zoom:${z}}}`)
  .join('\n');

const CSS = `${FONTS}
*{box-sizing:border-box}html,body{margin:0;height:100%}
.login2{min-height:100%;display:grid;grid-template-columns:1.35fr 1fr;background:#fff;font-family:'NxInter','Inter',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a}
.login2__promo{position:relative;overflow:hidden;color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:52px clamp(32px,5.5vw,80px);
  background:radial-gradient(55% 45% at 0% 0%,rgba(67,86,200,.42) 0%,rgba(67,86,200,0) 75%),radial-gradient(50% 40% at 42% 42%,rgba(28,96,140,.20) 0%,rgba(28,96,140,0) 75%),radial-gradient(45% 40% at 100% 100%,rgba(245,151,42,.13) 0%,rgba(245,151,42,0) 75%),linear-gradient(165deg,#0c1324 0%,#090f1c 55%,#070b15 100%)}
.login2__promo::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(rgba(255,255,255,.14) 1px,transparent 1.3px) 0 0/22px 22px;-webkit-mask-image:radial-gradient(ellipse 62% 58% at 48% 48%,#000 25%,transparent 78%);mask-image:radial-gradient(ellipse 62% 58% at 48% 48%,#000 25%,transparent 78%)}
.login2__promoin{position:relative;z-index:2;width:100%;max-width:620px}
.login2__product{margin:0 0 44px;white-space:nowrap;font-family:'NxSora','NxInter',sans-serif;font-size:clamp(28px,3.2vw,44px);line-height:1.05;font-weight:700;letter-spacing:-.02em;color:#f1f5f9}
.login2__product span,.login2__promoin h1 span{color:#f5972a}
.login2__tag{margin:0 0 10px;font-size:13px;font-weight:600;color:#38bdf8}
.login2__promoin h1{margin:0 0 22px;font-family:'NxSora','NxInter',sans-serif;font-size:clamp(28px,2.65vw,36px);line-height:1.12;font-weight:700;letter-spacing:-.02em;color:#f1f5f9}
.login2__sub{margin:0 0 28px;font-size:15px;line-height:1.6;color:#b4c0d0;max-width:500px}
.login2__tiles{list-style:none;margin:0 0 72px;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.login2__tiles li{display:flex;align-items:center;gap:10px;min-height:62px;padding:12px 14px;border-radius:8px;background:#0e1524;border:1px solid #1e2738}
.login2__tiles i{flex:none;width:32px;height:32px;border-radius:7px;display:grid;place-items:center;background:#0d2233;border:1px solid #16364b;color:#38bdf8;font-style:normal}
.login2__tiles span{display:flex;flex-direction:column;gap:1px;min-width:0}
.login2__tiles strong{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14.5px;font-weight:600;color:#f1f5f9}
.login2__tiles small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12.5px;line-height:1.35;color:#8ea0b8}
.login2__proto{margin:0;font-size:13px;color:#8ea0b8;letter-spacing:.01em}.login2__proto strong{color:#f1f5f9;font-weight:600}
@media (max-width:1280px){.login2__tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
.login2__pane{display:flex;flex-direction:column;padding:40px 60px;overflow-y:auto;background:#fff}
.login2__card{width:100%;max-width:360px;margin:auto}
.login2__logo{height:32px;width:auto;display:block;margin:0 0 32px}
.login2__wordmark{margin:0 0 32px;font-family:'NxSora','NxInter',sans-serif;font-weight:700;font-size:20px;color:#3d474f}
.login2__card h2{margin:0 0 5px;font-size:27px;font-weight:700;letter-spacing:-.02em;color:#0f172a}
.login2__lede{margin:0 0 26px;color:#94a3b8;font-size:14px;line-height:1.5}
.login2__steps{margin:0 0 16px;padding:12px 14px;border:1px solid #e2e8f0;border-radius:6px;background:#f8fafc;font-size:13.5px;line-height:1.55;color:#475569;list-style:none;counter-reset:step}
.login2__steps li{display:flex;align-items:flex-start;gap:10px;margin:6px 0;counter-increment:step}
.login2__steps li::before{content:counter(step);flex:none;width:20px;height:20px;margin-top:1px;border-radius:50%;background:#24415d;color:#fff;display:grid;place-items:center;font-size:11px;font-weight:600;line-height:1}
.login2__steps strong{color:#0f172a;font-weight:600}
.login2__note{margin:0 0 16px;font-size:12px;color:#94a3b8;text-align:center}
.login2__err{margin:0 0 16px;padding:11px 13px;font-size:12.5px;font-weight:500;border:1px solid #fecaca;background:#fef2f2;color:#d0342c;border-radius:6px}
.login2__btn{width:100%;height:46px;display:flex;align-items:center;justify-content:center;margin-top:4px;font-size:14px;font-weight:600;color:#fff;background:#24415d;border:1px solid transparent;border-radius:6px;text-decoration:none}
.login2__btn:hover{background:#1a3247}
.login2__or{display:flex;align-items:center;gap:10px;margin:22px 0 14px;color:#94a3b8;font-size:12px}.login2__or::before,.login2__or::after{content:'';flex:1;border-top:1px solid #e2e8f0}
.login2__admin{font-size:12.5px;line-height:1.55;color:#64748b}.login2__admin p{margin:0 0 8px}.login2__admin strong{color:#475569}
code{font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:12px;color:#475569}
.login2__copy{margin:28px 0 0;padding-top:8px;font-size:12px;color:#94a3b8;text-align:center}.login2__copy p{margin:0}
.login2__lab{display:block;font-size:12.5px;font-weight:600;color:#475569;margin:0 0 7px}
.login2__in{box-sizing:border-box;width:100%;height:46px;padding:12px 14px;margin:0 0 16px;font-family:inherit;font-size:14px;color:#0f172a;background:#fff;border:1px solid #e2e8f0;outline:none;border-radius:6px;transition:border-color .15s,box-shadow .15s}
.login2__in:focus{border-color:#24415d;box-shadow:inset 0 0 0 1px #24415d}
.login2__in::placeholder{color:#b0bac9}
.login2__in:-webkit-autofill{-webkit-text-fill-color:#0f172a;-webkit-box-shadow:inset 0 0 0 100px #fff;box-shadow:inset 0 0 0 100px #fff}
.login2__form .login2__btn{cursor:pointer;font-family:inherit}
${SCALE}
@media (max-width:900px){.login2{grid-template-columns:1fr}.login2__promo{display:none}.login2__pane{padding:40px 24px}}
`;

const svg = (body: string) =>
  `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

// What the knowledge base gives every platform's reader. Platform-neutral on purpose.
const FEATURES: readonly (readonly [string, string, string])[] = [
  [svg('<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'), 'Guides', 'Step-by-step how-tos'],
  [svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'), 'Search', 'Every page, instantly'],
  [svg('<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>'), 'Reference', 'Settings explained'],
  [svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'), 'Private', 'Your platform only'],
  [svg('<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'), 'One click', 'From your platform'],
  [svg('<path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="10"/>'), 'Recent', 'Pick up where you left off'],
];

function promo(): string {
  const tiles = FEATURES.map(([icon, title, sub]) => `<li><i>${icon}</i><span><strong>${title}</strong><small>${sub}</small></span></li>`).join('');
  return `<section class="login2__promo" aria-hidden="true"><div class="login2__promoin">
<p class="login2__product">Nexapp <span>Knowledge Base</span></p>
<p class="login2__tag">Guides, reference and answers</p>
<h1>Everything you need to know, in <span>one place</span>.</h1>
<p class="login2__sub">Step-by-step guides and reference for the Nexapp platform you use, opened straight from that platform with your own documentation only.</p>
<ul class="login2__tiles">${tiles}</ul>
<p class="login2__proto">Guides · Reference · Search · <strong>Your platform only</strong></p>
</div></section>`;
}

const STEPS = '<ol class="login2__steps"><li><span>Sign in to your platform.</span></li><li><span>Choose <strong>Knowledge Base</strong> in your user menu.</span></li><li><span>It opens here, signed in.</span></li></ol>';

function adminNote(basePath: string): string {
  return `<div class="login2__or">KB server</div><a class="login2__btn" href="${esc(basePath)}/admin/">Open the integration admin page</a>`;
}

function loginForm(v: LoginView): string {
  const err = v.error ? `<div class="login2__err" role="alert">${esc(v.error)}</div>` : '';
  const user = v.username ? ` value="${esc(v.username)}"` : '';
  const [title, lede] = v.signedOut ? ['You have signed out', 'Sign in again to read your documentation'] : ['Welcome back', 'Sign in to the Knowledge Base'];
  return `<h2>${title}</h2><p class="login2__lede">${lede}</p>${err}
<form class="login2__form" method="post" action="${esc(v.action)}">
<label class="login2__lab" for="kb-user">Email</label>
<input id="kb-user" class="login2__in" name="username" required maxlength="254" placeholder="name@company.com" autocapitalize="none" spellcheck="false" autocomplete="username"${user}${v.username ? '' : ' autofocus'}>
<label class="login2__lab" for="kb-pw">Password</label>
<input id="kb-pw" class="login2__in" name="password" type="password" required maxlength="1024" autocomplete="current-password"${v.username ? ' autofocus' : ''}>
<button type="submit" class="login2__btn">Sign in</button>
</form>`;
}

function pane(opts: ErrorPageOptions): string {
  const signIn = opts.status === 401 || opts.login !== undefined;
  let body: string;
  if (opts.login) {
    body = loginForm(opts.login);
  } else if (signIn && opts.signedOut) {
    body = `<h2>You have signed out</h2><p class="login2__lede">To read your documentation again, open the Knowledge Base from your platform.</p>${STEPS}`;
  } else if (signIn) {
    body = `<h2>Open the Knowledge Base from your platform</h2><p class="login2__lede"></p>${STEPS}`;
  } else {
    const title = opts.status === 404 ? 'Page not found' : 'The knowledge base cannot show this';
    body = `<h2>${esc(title)}</h2><p class="login2__lede">Open the Knowledge Base again from your platform.</p><div class="login2__err" role="alert">${esc(opts.message)}</div>`;
  }
  const logo = LOGO ? `<img class="login2__logo" src="${LOGO}" alt="Nexapp Technologies">` : '<p class="login2__wordmark">NEXAPP</p>';
  return `<section class="login2__pane"><div class="login2__card">${logo}${body}${signIn && opts.onKbServer ? adminNote(opts.basePath) : ''}</div>
<div class="login2__copy"><p>© Nexapp Technologies · Knowledge Base</p></div></section>`;
}

export function errorPage(opts: ErrorPageOptions): ErrorPage {
  const nonce = randomBytes(16).toString('base64');
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Knowledge Base</title>${ICON ? `<link rel="icon" type="image/svg+xml" href="${ICON}">` : ''}<style nonce="${nonce}">${CSS}</style></head>
<body><main class="login2">${promo()}${pane(opts)}</main></body></html>`;
  const forms = opts.login ? "'self'" : "'none'";
  return { html, csp: `default-src 'none'; style-src 'nonce-${nonce}'; img-src data:; font-src data:; base-uri 'none'; form-action ${forms}` };
}
