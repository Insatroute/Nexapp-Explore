'use client';
/**
 * The article bar of the Nexapp TrustIQ manual (owner, 2 Dec, after a Cato knowledge-base article): under the title, "Updated on"
 * with the reading time and Focus; then a tool row with the text size, Follow, Share, Export (PDF) and a "more" menu that holds
 * the Markdown actions (Copy Markdown, View as Markdown). None of it prints. The manual is for signed-in users only (owner, 3 Dec), so
 * nothing here sends a page's address to an outside service (no "open in an AI assistant") or links to the private source.
 *
 * - Focus hides the contents and "On this page" columns so the article sits alone in the middle; a thin "Explore articles" rail
 *   on the left and a contents button on the right bring them back (so does Esc). It lasts for the page being read.
 * - Follow is kept in this browser (a static site has no accounts to email): a followed article that changes afterwards says
 *   "Updated since you followed" here, until the reader opens it again.
 * - Share uses the device's share sheet where there is one, and always offers Copy link and Email.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bell, BellRing, Check, Clock, Copy, Ellipsis, ExternalLink, FileDown, Focus, House, Link2, ListTree, Mail, MessagesSquare, Rss, Search, Share2 } from 'lucide-react';
import { ClaudeMark, GeminiMark, MarkdownMark, OpenAIMark, PerplexityMark } from './trustiq-brands';
import { useSearchContext } from 'fumadocs-ui/contexts/search';

const FOCUS_KEY = 'tq.focus';
const FOLLOW_KEY = 'tq.follow';
const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v === null ? d : (JSON.parse(v) as T); } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* this browser keeps nothing */ } },
};
const fmt = (iso?: string) => {
  if (!iso) return null; const d = new Date(iso); if (Number.isNaN(+d)) return null;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
async function copyText(t: string) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }

/* ---------- a small menu: a button that opens a list, closes on outside click and Esc ---------- */
function Menu({ label, icon, children, text }: { label: string; icon: ReactNode; children: (close: () => void) => ReactNode; text?: string }) {
  const [open, setOpen] = useState(false); const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <span className="tq-menuwrap" ref={box}>
      <button type="button" className={`tq-tool${text ? ' tq-tool--text' : ''}`} aria-haspopup="menu" aria-expanded={open} aria-label={label} title={label} onClick={() => setOpen(!open)}>
        {icon}{text ? <span>{text}</span> : null}
      </button>
      {open ? <span className="tq-pop" role="menu">{children(() => setOpen(false))}</span> : null}
    </span>
  );
}

/* the assistants offered in the "more" menu; each opens in a new tab with a first message ready (Gemini takes none: the reader pastes) */
const AI: { name: string; icon: ReactNode; url: (q: string) => string }[] = [
  { name: 'ChatGPT', icon: <OpenAIMark />, url: (q) => `https://chatgpt.com/?q=${encodeURIComponent(q)}` },
  { name: 'Claude', icon: <ClaudeMark />, url: (q) => `https://claude.ai/new?q=${encodeURIComponent(q)}` },
  { name: 'Gemini', icon: <GeminiMark />, url: () => 'https://gemini.google.com/app' },
  { name: 'Microsoft Copilot', icon: <MessagesSquare size={15} aria-hidden="true" />, url: (q) => `https://copilot.microsoft.com/?q=${encodeURIComponent(q)}` },
  { name: 'Perplexity', icon: <PerplexityMark />, url: (q) => `https://www.perplexity.ai/search?q=${encodeURIComponent(q)}` },
];

/* ---------- title: copy a link to this article ---------- */
export function TqTitleLink() {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="tq-titlelink" aria-label={done ? 'Link copied' : 'Copy a link to this article'} title={done ? 'Link copied' : 'Copy link'}
      onClick={async () => { if (await copyText(location.href.split('#')[0])) { setDone(true); setTimeout(() => setDone(false), 1600); } }}>
      {done ? <Check size={18} /> : <Link2 size={18} />}
    </button>
  );
}

/* ---------- "Updated on" · reading time · Focus ---------- */
export function TqMeta({ updated, minutes, pageKey }: { updated?: string; minutes: number; pageKey: string }) {
  const [focus, setFocus] = useState(false);
  const [changed, setChanged] = useState(false);
  useEffect(() => {
    /* Focus starts off on every page (owner, 3 Dec: nothing hidden by default); a choice an earlier version remembered is cleared */
    try { localStorage.removeItem(FOCUS_KEY); } catch { /* nothing kept */ }
    const f = store.get<Record<string, string>>(FOLLOW_KEY, {});
    if (f[pageKey] && updated && new Date(updated) > new Date(f[pageKey])) { setChanged(true); f[pageKey] = updated; store.set(FOLLOW_KEY, f); }
  }, [pageKey, updated]);
  useEffect(() => {
    document.documentElement.classList.toggle('tq-focus', focus);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && focus) setF(false); };
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('keydown', esc); document.documentElement.classList.remove('tq-focus'); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);
  const setF = (v: boolean) => { setFocus(v); };
  /* the sticky bar's Focus button (TqSticky) toggles the same state */
  useEffect(() => { const t = () => setFocus((f) => !f); window.addEventListener('tq:focus', t); return () => window.removeEventListener('tq:focus', t); }, []);
  useEffect(() => { window.dispatchEvent(new CustomEvent('tq:focus-state', { detail: focus })); }, [focus]);
  const date = fmt(updated);
  return (
    <>
      <div className="tq-meta">
        <span className="tq-meta__l">
          {date ? <span>Updated on {date}</span> : null}
          {changed ? <span className="tq-chip-new">Updated since you followed</span> : null}
        </span>
        <span className="tq-meta__r">
          <span className="tq-meta__read"><Clock size={14} aria-hidden="true" />{minutes} min read</span>
          <button type="button" className={`tq-focusbtn${focus ? ' on' : ''}`} aria-pressed={focus} onClick={() => setF(!focus)}
            title={focus ? 'Show the contents again (Esc)' : 'Hide the contents and read the article alone'}>
            <Focus size={14} aria-hidden="true" /><span>{focus ? 'Exit focus' : 'Focus'}</span>
          </button>
        </span>
      </div>
      {focus ? (
        <>
          <button type="button" className="tq-rail" onClick={() => setF(false)}><span>Explore articles</span></button>
          <button type="button" className="tq-railtoc" onClick={() => setF(false)} aria-label="Show the contents" title="Show the contents"><ListTree size={18} /></button>
        </>
      ) : null}
    </>
  );
}

/* ---------- the tool row: (text size slot) · Follow · Share · Export · more ---------- */
export function TqTools({ title, pageKey, updated, markdownUrl, onPrintLabel = 'Export as PDF', children, compact }:
  { title: string; pageKey: string; updated?: string; markdownUrl: string; onPrintLabel?: string; children?: ReactNode; compact?: boolean }) {
  const [following, setFollowing] = useState(false);
  const [note, setNote] = useState('');
  /* two tool rows (the article's and the sticky bar's) stay in step through an event */
  useEffect(() => { const read = () => setFollowing(!!store.get<Record<string, string>>(FOLLOW_KEY, {})[pageKey]); read(); window.addEventListener('tq:follow', read); return () => window.removeEventListener('tq:follow', read); }, [pageKey]);
  const say = (t: string) => { setNote(t); setTimeout(() => setNote(''), 2200); };
  const follow = () => {
    const f = store.get<Record<string, string>>(FOLLOW_KEY, {});
    if (following) { delete f[pageKey]; say('No longer following'); } else { f[pageKey] = updated || new Date().toISOString(); say('Following: this page will say when the article changes'); }
    store.set(FOLLOW_KEY, f); setFollowing(!following); window.dispatchEvent(new Event('tq:follow'));
  };
  const url = () => location.href.split('#')[0];
  const share = async (close: () => void) => {
    close();
    if (typeof navigator.share === 'function') { try { await navigator.share({ title, url: url() }); return; } catch { /* cancelled: nothing to do */ } }
  };
  return (
    <div className={`tq-tools${compact ? ' tq-tools--compact' : ''}`}>
      {compact ? null : <span className="tq-tools__l">{children}</span>}
      <span className="tq-tools__r">
        <Menu label={following ? 'Following this article' : 'Follow this article'} text={compact ? undefined : following ? 'Following' : 'Follow'}
          icon={following ? <BellRing size={16} aria-hidden="true" /> : <Bell size={16} aria-hidden="true" />}>
          {(close) => (
            <>
              <button type="button" role="menuitemcheckbox" aria-checked={following} className="tq-pop__i" onClick={() => { close(); follow(); }}>
                {following ? <Check size={15} aria-hidden="true" /> : <Bell size={15} aria-hidden="true" />}
                <span>{following ? 'Stop following this article' : 'Follow this article'}<small>In this browser: the article says when it has changed</small></span>
              </button>
              <a role="menuitem" className="tq-pop__i" href="/kb/trustiq/feed.xml" target="_blank" rel="noreferrer noopener" onClick={close}>
                <Rss size={15} aria-hidden="true" />
                <span>Subscribe to changes<small>A feed of changed articles, for a feed reader in a signed-in browser</small></span>
              </a>
            </>
          )}
        </Menu>
        <Menu label="Share" icon={<Share2 size={16} aria-hidden="true" />}>
          {(close) => (
            <>
              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? (
                <button type="button" role="menuitem" className="tq-pop__i" onClick={() => share(close)}><Share2 size={15} aria-hidden="true" />Share…</button>
              ) : null}
              <button type="button" role="menuitem" className="tq-pop__i" onClick={async () => { close(); say((await copyText(url())) ? 'Link copied' : 'Select the address bar to copy the link'); }}><Copy size={15} aria-hidden="true" />Copy link</button>
              <a role="menuitem" className="tq-pop__i" href={`mailto:?subject=${encodeURIComponent(`Nexapp TrustIQ: ${title}`)}&body=${encodeURIComponent(url())}`} onClick={close}><Mail size={15} aria-hidden="true" />Email</a>
            </>
          )}
        </Menu>
        <button type="button" className="tq-tool" aria-label={onPrintLabel} title={`${onPrintLabel} (the print dialog: choose Save as PDF)`} onClick={() => window.print()}><FileDown size={16} aria-hidden="true" /></button>
        {markdownUrl ? (
        <Menu label="More actions" icon={<Ellipsis size={16} aria-hidden="true" />}>
          {(close) => (
            <>
              <button type="button" role="menuitem" className="tq-pop__i" onClick={async () => {
                close(); try { const t = await (await fetch(markdownUrl)).text(); say((await copyText(t)) ? 'Markdown copied' : 'Could not copy: use View as Markdown'); } catch { say('Could not copy: use View as Markdown'); } }}>
                <Copy size={15} aria-hidden="true" />Copy Markdown</button>
              <a role="menuitem" className="tq-pop__i" href={markdownUrl} target="_blank" rel="noreferrer noopener" onClick={close}><MarkdownMark />View as Markdown</a>
              {/* the AI assistants (owner, 3 Dec: "add all ai"). The manual is behind sign-in, where an assistant cannot open a link,
                  so each one copies the article's Markdown first and opens the assistant ready for it to be pasted */}
              <span className="tq-pop__h" role="presentation">Ask an AI assistant about this article</span>
              {AI.map((ai) => (
                <button key={ai.name} type="button" role="menuitem" className="tq-pop__i" onClick={async () => {
                  close(); let copied = false; try { copied = await copyText(await (await fetch(markdownUrl)).text()); } catch { /* not copied */ }
                  window.open(ai.url(`I will paste an article from the Nexapp TrustIQ user manual ("${title}"). Answer my questions using only that article.`), '_blank', 'noopener,noreferrer');
                  say(copied ? `Article copied: paste it into ${ai.name}` : `Open ${ai.name}, then use Copy Markdown and paste the article`);
                }}>{ai.icon}<span>Open in {ai.name}</span><ExternalLink size={13} aria-hidden="true" className="tq-pop__ext" /></button>
              ))}
            </>
          )}
        </Menu>
        ) : null}
      </span>
      <span className="tq-tools__note" role="status" aria-live="polite">{note}</span>
    </div>
  );
}

/* ---------- the sticky bar (owner, 3 Dec, after a Cato knowledge-base article: "when we scroll the page the panel comes") ----------
   Once the article's title has scrolled away, a slim bar stays at the top of the article: where you are (chapter › title) and
   the same actions, as icons: Focus, Search, Follow, Share, Export and more. It hides again when the title is back in view. */
export function TqSticky(props: { title: string; chapter?: string | null; chapterUrl?: string | null; pageKey: string; updated?: string; markdownUrl: string }) {
  const [show, setShow] = useState(false);
  const [focus, setFocus] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const h1 = document.querySelector('h1.tq-title'); if (!h1) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(h1); return () => io.disconnect();
  }, []);
  /* how far through the article the reader is, for the line under the bar */
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const d = document.documentElement; const max = d.scrollHeight - d.clientHeight; setProgress(max > 0 ? Math.min(1, Math.max(0, d.scrollTop / max)) : 0); }); };
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  useEffect(() => { const f = (e: Event) => setFocus(!!(e as CustomEvent).detail); window.addEventListener('tq:focus-state', f); return () => window.removeEventListener('tq:focus-state', f); }, []);
  const search = useSearchContext();
  const copyLink = async () => { if (await copyText(location.href.split('#')[0])) { setCopied(true); setTimeout(() => setCopied(false), 1600); } };
  return (
    <div className={`tq-sticky tq-noprint not-prose${show ? ' on' : ''}`} aria-hidden={!show} inert={!show ? true : undefined}>
      <div className="tq-sticky__in">
        <nav className="tq-sticky__crumbs" aria-label="Where you are">
          <a href="/kb/trustiq/" aria-label="Manual home" title="Manual home"><House size={13} aria-hidden="true" /></a>
          <span aria-hidden="true">›</span>
          {props.chapter ? (props.chapterUrl ? <a href={`/kb${props.chapterUrl}/`}>{props.chapter}</a> : <span>{props.chapter}</span>) : null}
        </nav>
        <div className="tq-sticky__row">
          <p className="tq-sticky__t" title={props.title}>{props.title}</p>
          <button type="button" className="tq-sticky__link" onClick={copyLink} aria-label={copied ? 'Link copied' : 'Copy a link to this article'} title={copied ? 'Link copied' : 'Copy link'}>{copied ? <Check size={15} /> : <Link2 size={15} />}</button>
          <span className="tq-sticky__a">
            <button type="button" className="tq-sticky__search" onClick={() => search.setOpenSearch(true)} aria-label="Search the manual">
              <Search size={14} aria-hidden="true" /><span>Search</span><kbd>Ctrl K</kbd>
            </button>
            <span className="tq-sticky__sep" aria-hidden="true" />
            <button type="button" className={`tq-tool${focus ? ' on' : ''}`} aria-pressed={focus} aria-label={focus ? 'Exit focus' : 'Focus'} title={focus ? 'Exit focus (Esc)' : 'Focus: read the article alone'} onClick={() => window.dispatchEvent(new Event('tq:focus'))}><Focus size={16} aria-hidden="true" /></button>
            <TqTools compact title={props.title} pageKey={props.pageKey} updated={props.updated} markdownUrl={props.markdownUrl} />
          </span>
        </div>
      </div>
      <span className="tq-sticky__bar" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
    </div>
  );
}
