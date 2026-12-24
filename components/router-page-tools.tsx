'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { printWhenReady, usePrintInLight } from './router-auto-print';
import { Bell, BellRing, Bot, Check, Clock, Copy, Ellipsis, ExternalLink, FileDown, FileText, Focus, Link2, Printer, Share2, X } from 'lucide-react';

/**
 * A page's tools in the Nexapp SSE manual, laid out as documentation portals do (owner, 2 Dec:
 * Cato's knowledge base): "Updated on" and the reading time, Focus, then Follow, Share, Export
 * and a "…" menu with the page as Markdown and in an assistant.
 *
 * The site is static, so Follow is this browser's: it remembers the page and the day it last
 * changed, and says so when it has changed since. Everything here works without a server.
 */
const BASE = '/kb'; // next.config.mjs basePath: links built here carry it once, and only once
const FOLLOW_KEY = 'nx-manual-follow';
const FOCUS_KEY = 'nx-manual-focus';

type Followed = Record<string, { title: string; updated?: string }>;
const readFollowed = (): Followed => {
  try {
    return JSON.parse(localStorage.getItem(FOLLOW_KEY) ?? '{}') as Followed;
  } catch {
    return {};
  }
};
const writeFollowed = (f: Followed) => {
  try {
    localStorage.setItem(FOLLOW_KEY, JSON.stringify(f));
  } catch {
    /* storage blocked: following lasts for this page view */
  }
};

/** Focus: the contents and the "On this page" column fold away, the article stays. */
export function applyFocus(on: boolean) {
  document.documentElement.classList.toggle('mn-focus', on);
}

export function PageTools({
  title,
  path,
  markdown,
  edition,
  updated,
  minutes,
  children,
  compact,
}: {
  /** Icons alone, for the sticky bar (components/router-kb.tsx). */
  compact?: boolean;
  /** Shown at the start of the tools row: the text size (components/router-kb.tsx), as the TrustIQ manual has it. */
  children?: ReactNode;
  title: string;
  /** The page's path without the base path, e.g. /sse/ztna/private-apps/applications */
  path: string;
  /** The Markdown twin's path without the base path, e.g. /md/sse/ztna/….md */
  markdown?: string;
  edition?: string;
  updated?: string;
  minutes?: number;
}) {
  usePrintInLight();
  const [focus, setFocus] = useState(false);
  const [following, setFollowing] = useState(false);
  const [changed, setChanged] = useState(false);
  const [note, setNote] = useState('');
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let on = false;
    try {
      on = localStorage.getItem(FOCUS_KEY) === '1';
    } catch {
      /* no storage */
    }
    setFocus(on);
    applyFocus(on);
    const f = readFollowed()[path];
    setFollowing(Boolean(f));
    setChanged(Boolean(f && updated && f.updated && f.updated !== updated));
    // The folded contents' strip and the sticky bar (components/router-kb.tsx) switch focus too.
    const off = () => setFocus(false);
    const on2 = () => setFocus(true);
    window.addEventListener('mn-focus-off', off);
    window.addEventListener('mn-focus-on', on2);
    // The page has two of these (the tools row and the sticky bar's compact one): Follow in one shows in the other.
    const follow = (e: Event) => {
      const d = (e as CustomEvent<{ path: string; on: boolean }>).detail;
      if (d?.path === path) {
        setFollowing(d.on);
        setChanged(false);
      }
    };
    window.addEventListener('mn-follow', follow);
    return () => {
      window.removeEventListener('mn-focus-off', off);
      window.removeEventListener('mn-focus-on', on2);
      window.removeEventListener('mn-follow', follow);
    };
  }, [path, updated]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [menu]);

  const say = (text: string) => {
    setNote(text);
    window.setTimeout(() => setNote(''), 2500);
  };
  const pageUrl = () => `${window.location.origin}${BASE}${path}/`;
  const mdUrl = () => (markdown ? `${window.location.origin}${BASE}${markdown}` : '');

  const toggleFocus = () => {
    const on = !focus;
    setFocus(on);
    applyFocus(on);
    try {
      localStorage.setItem(FOCUS_KEY, on ? '1' : '0');
    } catch {
      /* no storage */
    }
  };
  const toggleFollow = () => {
    const f = readFollowed();
    if (following) delete f[path];
    else f[path] = { title, updated };
    writeFollowed(f);
    setFollowing(!following);
    setChanged(false);
    window.dispatchEvent(new CustomEvent('mn-follow', { detail: { path, on: !following } }));
    say(following ? 'No longer following this page' : 'Following: this browser will tell you when this page changes');
  };
  const share = async () => {
    const url = pageUrl();
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        say('Link copied');
      }
    } catch {
      /* the share sheet was closed */
    }
  };
  const copyMarkdown = async () => {
    setMenu(false);
    try {
      const res = await fetch(mdUrl());
      if (!res.ok) throw new Error(String(res.status));
      await navigator.clipboard.writeText(await res.text());
      say('Page copied as Markdown');
    } catch {
      say('Could not copy the page');
    }
  };
  const ask = (site: 'chatgpt' | 'claude') => {
    const q = encodeURIComponent(`Read ${mdUrl()} and answer questions about it.`);
    window.open(site === 'chatgpt' ? `https://chatgpt.com/?hints=search&q=${q}` : `https://claude.ai/new?q=${q}`, '_blank', 'noopener');
    setMenu(false);
  };

  const when = updated ? new Date(updated + (updated.length === 10 ? 'T00:00:00Z' : '')) : undefined;
  const day = when && !Number.isNaN(when.getTime()) ? when.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';

  /* the actions: in the tools row, and as icons alone in the sticky bar (as the TrustIQ manual's sticky bar has them) */
  const actions = (
    <>
      <button
        type="button"
        className={`mn-tool${compact ? ' mn-tool--icon' : ''}${following ? ' on' : ''}`}
        aria-pressed={following}
        aria-label={compact ? (following ? 'Following' : 'Follow') : undefined}
        onClick={toggleFollow}
        title="Follow: this browser tells you when this page changes"
      >
        {following ? <BellRing aria-hidden="true" /> : <Bell aria-hidden="true" />}
        {compact ? null : following ? 'Following' : 'Follow'}
      </button>
      <button type="button" className="mn-tool mn-tool--icon" onClick={share} aria-label="Share this page" title="Share this page">
        <Share2 aria-hidden="true" />
      </button>
      <button type="button" className="mn-tool mn-tool--icon" onClick={() => void printWhenReady()} aria-label="Export this page as PDF" title="Export this page as PDF">
        <FileDown aria-hidden="true" />
      </button>
      <div className="mn-menu" ref={menuRef}>
        <button type="button" className="mn-tool mn-tool--icon" aria-haspopup="menu" aria-expanded={menu} aria-label="More" title="More" onClick={() => setMenu(!menu)}>
          <Ellipsis aria-hidden="true" />
        </button>
        {menu ? (
          <div className="mn-menu__list" role="menu">
            {markdown ? (
              <>
                <button type="button" role="menuitem" onClick={copyMarkdown}>
                  <Copy aria-hidden="true" />
                  Copy as Markdown
                </button>
                <a role="menuitem" href={`${BASE}${markdown}`} target="_blank" rel="noopener">
                  <FileText aria-hidden="true" />
                  View as Markdown
                  <ExternalLink className="mn-menu__ext" aria-hidden="true" />
                </a>
                <button type="button" role="menuitem" onClick={() => ask('chatgpt')}>
                  <Bot aria-hidden="true" />
                  Open in ChatGPT
                  <ExternalLink className="mn-menu__ext" aria-hidden="true" />
                </button>
                <button type="button" role="menuitem" onClick={() => ask('claude')}>
                  <Bot aria-hidden="true" />
                  Open in Claude
                  <ExternalLink className="mn-menu__ext" aria-hidden="true" />
                </button>
              </>
            ) : null}
            {edition ? (
              <a role="menuitem" href={`${BASE}/5g-router/print/?print=1`}>
                <Printer aria-hidden="true" />
                Print the whole manual
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  );
  const status = (
    <p className={compact ? 'mn-tools__note mn-tools__note--float' : 'mn-tools__note'} role="status" aria-live="polite">
      {note ? (
        <>
          <Check aria-hidden="true" />
          {note}
        </>
      ) : null}
    </p>
  );

  if (compact)
    return (
      <span className="mn-tools--compact">
        {actions}
        {status}
      </span>
    );

  return (
    <div className="mn-tools">
      <div className="mn-tools__meta">
        <span>{day ? `Updated on ${day}` : ''}</span>
        <span className="mn-tools__right">
          {minutes ? (
            <span className="mn-tools__read">
              <Clock aria-hidden="true" />
              {minutes} min read
            </span>
          ) : null}
          <button type="button" className={focus ? 'mn-tool mn-tool--focus on' : 'mn-tool mn-tool--focus'} aria-pressed={focus} onClick={toggleFocus}>
            {focus ? <X aria-hidden="true" /> : <Focus aria-hidden="true" />}
            {focus ? 'Leave focus' : 'Focus'}
          </button>
        </span>
      </div>
      <div className="mn-tools__bar">
        {children ? <span className="mn-tools__start">{children}</span> : null}
        {changed ? <span className="mn-tools__changed">Updated since you followed it</span> : null}
        {actions}
      </div>
      {status}
    </div>
  );
}

/** The link icon beside a page's title: copies the page's own address. */
export function TitleLink({ path }: { path: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="mn-titlelink"
      aria-label="Copy a link to this page"
      title={done ? 'Link copied' : 'Copy a link to this page'}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(`${window.location.origin}${BASE}${path}/`);
          setDone(true);
          window.setTimeout(() => setDone(false), 2000);
        } catch {
          /* clipboard blocked */
        }
      }}
    >
      {done ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
    </button>
  );
}

/** In focus, the folded contents: a narrow strip that opens them again. */
export function FocusStrip() {
  return (
    <button
      type="button"
      className="mn-focusstrip"
      onClick={() => {
        applyFocus(false);
        try {
          localStorage.setItem(FOCUS_KEY, '0');
        } catch {
          /* no storage */
        }
        window.dispatchEvent(new Event('mn-focus-off'));
      }}
    >
      Explore articles
    </button>
  );
}
