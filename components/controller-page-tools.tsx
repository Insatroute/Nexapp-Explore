'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bell, BellRing, BookDown, Check, Clock, Ellipsis, FileDown, Focus, Link2, Share2, X } from 'lucide-react';

/**
 * A page's tools in the Nexapp Controller handbook, copied from components/sse-page-tools.tsx under nc- names (every Nexapp
 * manual looks the same; each keeps its own files): "Updated on" and the reading time when a page has them, Focus, then Follow,
 * Share, Export this page and a "…" menu with the whole handbook as a PDF.
 *
 * The site is static, so Follow is this browser's: it remembers the page and the day it last changed, and says so when it has
 * changed since. Everything here works without a server.
 */
/** The whole handbook as one PDF (public/, written by scripts/build-pdf.ts). */
const PDF = '/nexapp-controller-handbook.pdf';
const BASE = '/kb'; // next.config.mjs basePath: links built here carry it once, and only once
const FOLLOW_KEY = 'nc-manual-follow';
const FOCUS_KEY = 'nc-manual-focus';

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
  document.documentElement.classList.toggle('nc-focus', on);
}

export function PageTools({
  title,
  path,
  updated,
  minutes,
  children,
  compact,
}: {
  /** Icons alone, for the sticky bar (components/controller-kb.tsx). */
  compact?: boolean;
  /** Shown at the start of the tools row: the text size (components/controller-kb.tsx), as the TrustIQ manual has it. */
  children?: ReactNode;
  title: string;
  /** The page's path without the base path, e.g. /controller/integrations/terraform */
  path: string;
  updated?: string;
  minutes?: number;
}) {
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
    // The folded contents' strip and the sticky bar (components/controller-kb.tsx) switch focus too.
    const off = () => setFocus(false);
    const on2 = () => setFocus(true);
    window.addEventListener('nc-focus-off', off);
    window.addEventListener('nc-focus-on', on2);
    // The page has two of these (the tools row and the sticky bar's compact one): Follow in one shows in the other.
    const follow = (e: Event) => {
      const d = (e as CustomEvent<{ path: string; on: boolean }>).detail;
      if (d?.path === path) {
        setFollowing(d.on);
        setChanged(false);
      }
    };
    window.addEventListener('nc-follow', follow);
    return () => {
      window.removeEventListener('nc-focus-off', off);
      window.removeEventListener('nc-focus-on', on2);
      window.removeEventListener('nc-follow', follow);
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
    window.dispatchEvent(new CustomEvent('nc-follow', { detail: { path, on: !following } }));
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

  const when = updated ? new Date(updated + (updated.length === 10 ? 'T00:00:00Z' : '')) : undefined;
  const day = when && !Number.isNaN(when.getTime()) ? when.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';

  /* the actions: in the tools row, and as icons alone in the sticky bar (as the TrustIQ manual's sticky bar has them) */
  const actions = (
    <>
      <button
        type="button"
        className={`nc-tool${compact ? ' nc-tool--icon' : ''}${following ? ' on' : ''}`}
        aria-pressed={following}
        aria-label={compact ? (following ? 'Following' : 'Follow') : undefined}
        onClick={toggleFollow}
        title="Follow: this browser tells you when this page changes"
      >
        {following ? <BellRing aria-hidden="true" /> : <Bell aria-hidden="true" />}
        {compact ? null : following ? 'Following' : 'Follow'}
      </button>
      <button type="button" className="nc-tool nc-tool--icon" onClick={share} aria-label="Share this page" title="Share this page">
        <Share2 aria-hidden="true" />
      </button>
      <button type="button" className="nc-tool nc-tool--icon" onClick={() => window.print()} aria-label="Export this page as PDF" title="Export this page as PDF">
        <FileDown aria-hidden="true" />
      </button>
      <div className="nc-menu" ref={menuRef}>
        <button type="button" className="nc-tool nc-tool--icon" aria-haspopup="menu" aria-expanded={menu} aria-label="More" title="More" onClick={() => setMenu(!menu)}>
          <Ellipsis aria-hidden="true" />
        </button>
        {menu ? (
          <div className="nc-menu__list" role="menu">
            <a role="menuitem" href={`${BASE}${PDF}`} target="_blank" rel="noopener" onClick={() => setMenu(false)}>
              <BookDown aria-hidden="true" />
              Download the whole handbook (PDF)
            </a>
          </div>
        ) : null}
      </div>
    </>
  );
  const status = (
    <p className={compact ? 'nc-tools__note nc-tools__note--float' : 'nc-tools__note'} role="status" aria-live="polite">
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
      <span className="nc-tools--compact">
        {actions}
        {status}
      </span>
    );

  return (
    <div className="nc-tools">
      <div className="nc-tools__meta">
        <span>{day ? `Updated on ${day}` : ''}</span>
        <span className="nc-tools__right">
          {minutes ? (
            <span className="nc-tools__read">
              <Clock aria-hidden="true" />
              {minutes} min read
            </span>
          ) : null}
          <button type="button" className={focus ? 'nc-tool nc-tool--focus on' : 'nc-tool nc-tool--focus'} aria-pressed={focus} onClick={toggleFocus}>
            {focus ? <X aria-hidden="true" /> : <Focus aria-hidden="true" />}
            {focus ? 'Leave focus' : 'Focus'}
          </button>
        </span>
      </div>
      <div className="nc-tools__bar">
        {children ? <span className="nc-tools__start">{children}</span> : null}
        {changed ? <span className="nc-tools__changed">Updated since you followed it</span> : null}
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
      className="nc-titlelink"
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
      className="nc-focusstrip"
      onClick={() => {
        applyFocus(false);
        try {
          localStorage.setItem(FOCUS_KEY, '0');
        } catch {
          /* no storage */
        }
        window.dispatchEvent(new Event('nc-focus-off'));
      }}
    >
      Explore articles
    </button>
  );
}
