/**
 * Look of the integration admin page: the Nexapp Controller console's design (tokens,
 * top bar, cards, stat tiles, buttons, badges and fields from
 * nexapp-controller-new-ui/frontend/src/styles.css), so the page reads as part of the
 * same product. The page's Content-Security-Policy loads nothing from outside, so the
 * Eina 01 font and the Nexapp mark are inlined as data: URLs.
 */
import { readFileSync } from 'node:fs';

function dataUrl(path: string, type: string): string | undefined {
  try {
    return `data:${type};base64,${readFileSync(new URL(path, import.meta.url)).toString('base64')}`;
  } catch {
    return undefined;
  }
}

/** The Nexapp mark, or undefined if the file is missing (the page then shows a plain tile). */
export const MARK = dataUrl('../../components/home/nexapp-mark.png', 'image/png');

const FONTS = (
  [
    ['Eina01-Regular.woff2', 400],
    ['Eina01-SemiBold.woff2', 600],
    ['Eina01-Bold.woff2', 700],
  ] as const
)
  .map(([file, weight]) => {
    const src = dataUrl(`../../app/fonts/${file}`, 'font/woff2');
    return src ? `@font-face{font-family:'Eina01';src:url(${src}) format('woff2');font-weight:${weight};font-style:normal;font-display:swap}` : '';
  })
  .join('');

export const CSS = `${FONTS}
:root{color-scheme:light dark;
--font:'Eina01','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
--mono:ui-monospace,'SF Mono',SFMono-Regular,'JetBrains Mono','Cascadia Mono',Menlo,Consolas,monospace;
--fs-2xs:10px;--fs-xs:11px;--fs-sm:12px;--fs:12.5px;--fs-md:13px;--fs-lg:14px;--fs-xl:17px;
--bg:#eef2f9;--surface:#fff;--surface-2:#f7f9fd;--fg:#3d474f;--fg-2:#4a555e;--muted:#8593ae;
--line:rgba(11,22,40,.10);--line-soft:rgba(11,22,40,.06);
--accent:#2f80ff;--accent-ink:#2f80ff;--accent-fg:#fff;--accent-sq:rgba(47,128,255,.10);--accent-sq-ink:#1a56bd;
--ok:#1e874b;--ok-bg:rgba(46,204,113,.12);--warn:#8a732b;--warn-bg:rgba(242,201,76,.16);--bad:#ca4b4b;--bad-bg:rgba(235,87,87,.12);
--r:6px;--shadow:0 1px 2px rgba(13,20,32,.07);--ctl-h:30px}
@media (prefers-color-scheme:dark){:root{
--bg:#0b0f14;--surface:#131a22;--surface-2:#161e27;--fg:#e8eef6;--fg-2:#b3bfcd;--muted:#7d8a9a;--line:#253040;--line-soft:#1c2530;
--accent:#3d6491;--accent-ink:#7ab0ff;--accent-sq:#16233a;--accent-sq-ink:#7ab0ff;--shadow:none}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg-2);font:var(--fs)/1.5 var(--font)}
code,.mono{font-family:var(--mono);font-size:var(--fs-sm)}
a{color:var(--accent-ink);text-decoration:none}a:hover{text-decoration:underline}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

/* top bar (.tb) */
.tb{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:12px;height:52px;padding:0 26px;
  background:color-mix(in srgb,var(--surface) 85%,transparent);backdrop-filter:saturate(180%) blur(10px);border-bottom:1px solid var(--line)}
.tb__logo{width:28px;height:28px;flex:none;display:block}
.tb__tile{width:28px;height:28px;border-radius:var(--r);background:var(--accent);color:#fff;display:grid;place-items:center;font-weight:700;font-size:var(--fs-xs)}
.tb__head{min-width:0}
.tb__crumbs{font-size:var(--fs-xs);color:var(--muted);white-space:nowrap}.tb__crumbs a{color:var(--muted)}.tb__sep{margin:0 6px;opacity:.55}
.tb__title{margin:1px 0 0;font-size:var(--fs-xl);font-weight:700;letter-spacing:-.011em;line-height:1.25;color:var(--fg);white-space:nowrap}
.tb__actions{margin-left:auto;display:flex;align-items:center;gap:6px}
.local{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 9px;border-radius:var(--r);background:var(--ok-bg);color:var(--ok);font-size:var(--fs-xs);font-weight:600;white-space:nowrap}
.local::before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}

main{max-width:1320px;margin:0 auto;padding:18px 26px 48px}

/* stat tiles (.stats, .stat) */
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:12px;margin-bottom:14px}
.stat{display:flex;flex-direction:column;gap:2px;min-width:0;padding:14px 16px 13px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--shadow)}
.stat__top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.stat__label{font-size:var(--fs-md);font-weight:700;color:var(--fg)}
.stat__icon{width:28px;height:28px;flex:none;display:grid;place-items:center;border-radius:var(--r);background:var(--accent-sq);color:var(--accent-sq-ink)}
.stat--ok .stat__icon{background:var(--ok-bg);color:var(--ok)}.stat--warn .stat__icon{background:var(--warn-bg);color:var(--warn)}
.stat__value{margin-top:6px;font-size:22px;font-weight:700;letter-spacing:-.011em;line-height:1.1;color:var(--fg)}
.stat__caption{font-size:var(--fs-xs);color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* cards (.card) */
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--shadow);overflow:hidden}
.card-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid var(--line)}
.card-h h2{margin:0;font-size:var(--fs-lg);font-weight:700;letter-spacing:-.011em;color:var(--fg)}
.card-h p{margin:2px 0 0;font-size:var(--fs-xs);color:var(--muted)}
.card-b{padding:14px}
.layout{display:grid;grid-template-columns:320px minmax(0,1fr);gap:14px;align-items:start}
@media (max-width:960px){.layout{grid-template-columns:1fr}}
.sticky{position:sticky;top:66px}
.endpoint{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;padding:10px 14px}
.endpoint__text{min-width:0}
.endpoint__label{display:block;font-size:var(--fs-md);font-weight:700;color:var(--fg)}
.endpoint__hint{display:block;font-size:var(--fs-xs);color:var(--muted)}
.endpoint code{flex:1 1 260px;min-width:0;display:flex;align-items:center;height:var(--ctl-h);padding:0 10px;border:1px solid var(--line);border-radius:var(--r);background:var(--surface-2);color:var(--fg);overflow-wrap:anywhere}

/* fields */
.field{margin-bottom:13px}
label{display:block;font-weight:600;font-size:var(--fs);color:var(--fg);margin:0 0 5px}
.hint{color:var(--muted);font-size:var(--fs-xs);margin-top:4px}
input,select{font:inherit;font-size:var(--fs);width:100%;height:var(--ctl-h);padding:0 10px;border:1px solid var(--line);border-radius:var(--r);background:var(--surface-2);color:var(--fg)}
input::placeholder{color:var(--muted)}
input:focus,select:focus{outline:none;border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);background:var(--surface)}

/* buttons (.btn) */
button{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:var(--ctl-h);padding:0 11px;line-height:1;
  font:inherit;font-size:var(--fs);font-weight:600;border:1px solid var(--line);border-radius:var(--r);background:var(--surface);color:var(--fg);cursor:pointer;white-space:nowrap}
button:hover{border-color:var(--accent);color:var(--accent-ink)}
button.primary{background:var(--accent);border-color:var(--accent);color:var(--accent-fg)}
button.primary:hover{filter:brightness(1.07);color:var(--accent-fg)}
button.block{width:100%;height:34px}
button.ghost-danger{color:var(--bad);border-color:transparent;background:transparent}
button.ghost-danger:hover{background:var(--bad-bg);color:var(--bad);border-color:transparent}
button.sm{height:26px;padding:0 9px;font-size:var(--fs-sm)}
form.inline{display:inline}

/* platforms */
.section-title{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}
.section-title h2{margin:0;font-size:var(--fs-lg);font-weight:700;color:var(--fg)}
.section-title span{color:var(--muted);font-size:var(--fs-xs)}
.platforms{display:grid;gap:14px}
.p-head{display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.avatar{width:34px;height:34px;flex:none;border-radius:var(--r);display:grid;place-items:center;font-weight:700;font-size:var(--fs-lg);color:#fff;
  background:linear-gradient(135deg,var(--accent) 0%,color-mix(in srgb,var(--accent) 55%,#fff) 100%)}
.p-title{flex:1;min-width:220px}
.p-name{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.p-name strong{font-size:var(--fs-lg);color:var(--fg)}
.p-name .mono{color:var(--muted)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.chip{display:inline-flex;align-items:center;gap:2px;height:22px;padding:0 3px 0 8px;border-radius:var(--r);background:var(--surface-2);border:1px solid var(--line);color:var(--fg-2);font-size:var(--fs-xs)}
.chip.solo{padding-right:8px}
.chip button{height:18px;border:0;background:transparent;padding:0 5px;color:var(--muted);font-size:13px}
.chip button:hover{color:var(--bad);background:var(--bad-bg)}
.p-actions{display:flex;gap:6px;align-items:center}
.badge{display:inline-flex;align-items:center;gap:5px;height:20px;padding:0 7px;border-radius:var(--r);font-size:var(--fs-xs);font-weight:600;background:var(--line-soft);color:var(--muted);text-transform:capitalize}
.badge::before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}
.badge.ok{background:var(--ok-bg);color:var(--ok)}.badge.warn{background:var(--warn-bg);color:var(--warn)}.badge.bad{background:var(--bad-bg);color:var(--bad)}
.keys-h,.key{display:grid;grid-template-columns:minmax(200px,auto) 92px 1fr 80px;gap:12px;align-items:center}
.keys-h{padding:7px 14px;background:var(--surface-2);border-bottom:1px solid var(--line);font-size:var(--fs-2xs);font-weight:700;color:var(--muted);letter-spacing:.06em;text-transform:uppercase}
.keys{padding:0 14px}
.key{padding:9px 0;border-top:1px solid var(--line-soft)}
.key:first-child{border-top:0}
.key .mono{color:var(--fg)}
.key .meta{color:var(--muted);font-size:var(--fs-xs)}
.key > span:last-child,.keys-h > span:last-child{text-align:right}
.key.dim{opacity:.6}.key.dim .mono{text-decoration:line-through}
@media (max-width:700px){.keys-h{display:none}.key{grid-template-columns:1fr auto}.key .meta{grid-column:1/-1}}
details{padding:0 14px 8px}summary{cursor:pointer;color:var(--muted);font-size:var(--fs-xs);padding:6px 0}
.empty{color:var(--muted);padding:12px 0}
.p-warn{padding:10px 14px;border-top:1px solid var(--line);background:var(--bad-bg);color:var(--bad);font-weight:600}

/* alerts */
.alert{display:flex;gap:10px;padding:10px 13px;border-radius:var(--r);margin:0 0 14px;border:1px solid}
.alert.error{background:var(--bad-bg);border-color:color-mix(in srgb,var(--bad) 35%,transparent);color:var(--bad)}
.alert.notice{background:var(--ok-bg);border-color:color-mix(in srgb,var(--ok) 35%,transparent);color:var(--ok)}
.alert.caution{background:var(--warn-bg);border-color:color-mix(in srgb,var(--warn) 35%,transparent);color:var(--fg)}
.alert strong{display:block;color:var(--fg)}
.blank{text-align:center;padding:40px 20px;color:var(--muted)}

/* key page */
.success{max-width:720px;margin:0 auto}
.success .tick{width:40px;height:40px;border-radius:var(--r);background:var(--ok-bg);color:var(--ok);display:grid;place-items:center;font-size:20px;margin-bottom:10px}
.head h1{font-size:var(--fs-xl);font-weight:700;color:var(--fg);margin:0 0 4px;letter-spacing:-.011em}
.head p{margin:0 0 14px;color:var(--muted)}
.secret{display:flex;gap:6px}.secret input{font-family:var(--mono);font-size:var(--fs-sm)}
.secret.highlight input{border-color:var(--accent);background:var(--accent-sq)}
.back{display:inline-block;margin-top:14px;font-weight:600}
@media (max-width:640px){.tb{padding:0 14px}.tb__crumbs{display:none}main{padding:14px}}
`;

/** Copies a readonly field (data-copy="<input id>") or a literal (data-copy-text). */
export const COPY_SCRIPT = `document.querySelectorAll('[data-copy],[data-copy-text]').forEach(function(b){b.addEventListener('click',function(){
var id=b.getAttribute('data-copy'),i=id&&document.getElementById(id),v=i?i.value:b.getAttribute('data-copy-text');if(i)i.select();
navigator.clipboard.writeText(v).then(function(){var t=b.textContent;b.textContent='Copied';setTimeout(function(){b.textContent=t;},1500);});});});`;
