'use client';
/**
 * The Nexapp Controller handbook's reading tools, laid out as the Nexapp TrustIQ and SSE manuals have them (every Nexapp manual
 * looks the same). Copied from components/sse-kb.tsx under nc- names, not shared, so one handbook never breaks another:
 * - NcFilter: "Filter by name" at the top of the contents;
 * - NcQuickHelp: the pages most readers need first;
 * - NcTextSize: A-/A+ for the whole page;
 * - NcToc: "In this article", folding sections, collapsible to a rail;
 * - NcBreadcrumb / NcPageFooter: the way home first; neither prints;
 * - NcSticky: the bar that appears once the title scrolls away, with a reading-progress line;
 * - NcFeedback: "How is this page?".
 * The controller handbook has one edition, so nothing here filters by edition. Every link is prefetch={false}.
 */
import { NcUserMenu } from '@/components/controller-user-menu';
import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, ChevronRight, Focus, House, Link2, List, Pin, Search, X } from 'lucide-react';
import { useActiveAnchors, useTOCItems, TOCScrollArea } from 'fumadocs-ui/components/toc';
import type { TOCItemType } from 'fumadocs-core/toc';
import { PageBreadcrumb, PageFooter } from 'fumadocs-ui/layouts/docs/page';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { Feedback } from '@/components/feedback/client';
import type { ActionResponse, PageFeedback } from '@/components/feedback/schema';
import { applyFocus, PageTools } from '@/components/controller-page-tools';

const BASE = '/kb'; // next.config.mjs basePath
const HOME = '/controller';

/* ---------------------------------------------------------------- Filter by name ---- */
export type FilterPage = { title: string; url: string; chapter: string };

function mark(text: string, words: string[]): ReactNode {
  if (!words.length) return text;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export function NcFilter({ pages }: { pages: FilterPage[] }) {
  const [q, setQ] = useState('');
  const words = useMemo(() => q.trim().toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const hits = useMemo(
    () =>
      words.length
        ? pages
            .filter((p) => {
              const t = `${p.title} ${p.chapter}`.toLowerCase();
              return words.every((w) => t.includes(w));
            })
            .slice(0, 40)
        : [],
    [pages, words],
  );
  useEffect(() => {
    document.documentElement.classList.toggle('nc-filtering', words.length > 0);
    return () => document.documentElement.classList.remove('nc-filtering');
  }, [words.length]);
  return (
    <div className="nc-filter" role="search">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setQ('');
        }}
        placeholder="Filter by name"
        aria-label="Filter the contents by page name"
      />
      {q ? (
        <button type="button" className="nc-filter__x" onClick={() => setQ('')} aria-label="Clear the filter">
          <X size={14} />
        </button>
      ) : null}
      {words.length ? (
        hits.length ? (
          <ul className="nc-filter__res" aria-label={`${hits.length} matching pages`}>
            {hits.map((p) => (
              <li key={p.url}>
                <Link href={p.url} prefetch={false} onClick={() => setQ('')}>
                  <span>{mark(p.title, words)}</span>
                  <small>{p.chapter}</small>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="nc-filter__none" role="status">
            No page has that in its name. Try Search for the text inside pages.
          </p>
        )
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- Quick help ---- */
export type QuickLink = { label: string; url: string };

export function NcQuickHelp({ links }: { links: QuickLink[] }) {
  const mine = links;
  if (!mine.length) return null;
  return (
    <nav className="nc-quick" aria-label="Quick help">
      <p className="nc-quick__h">Quick help</p>
      <ul>
        {mine.map((l) => (
          <li key={l.url}>
            <Link href={l.url} prefetch={false}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ---------------------------------------------------------------- Text size ---- */
const SIZES = [1, 1.15, 1.3, 1.5];
const SIZE_KEY = 'nc.text.size';
const readSize = () => {
  try {
    const i = Number(localStorage.getItem(SIZE_KEY));
    return i >= 0 && i < SIZES.length ? i : 0;
  } catch {
    return 0;
  }
};
/* steps from the site's own root size (global.css sets it), not the browser's 16px */
const applySize = (i: number) => {
  const root = document.documentElement;
  root.style.fontSize = '';
  if (i) root.style.fontSize = `${parseFloat(getComputedStyle(root).fontSize) * SIZES[i]}px`;
};

export function NcTextSize() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const at = readSize();
    setI(at);
    applySize(at);
    // a printed page or PDF is at the manual's normal size
    const before = () => applySize(0);
    const after = () => applySize(readSize());
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    // leaving this manual puts the page back to its normal size
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
      applySize(0);
    };
  }, []);
  const step = (d: number) => {
    const n = Math.max(0, Math.min(SIZES.length - 1, i + d));
    setI(n);
    applySize(n);
    try {
      localStorage.setItem(SIZE_KEY, String(n));
    } catch {
      /* this browser keeps nothing: the size lasts for this page */
    }
  };
  return (
    <span className="nc-size" role="group" aria-label="Text size">
      <button type="button" className="nc-tool nc-size__b" onClick={() => step(-1)} disabled={i === 0} aria-label="Smaller text">
        A−
      </button>
      <span className="nc-size__v" aria-live="polite">
        {Math.round(SIZES[i] * 100)}%
      </span>
      <button type="button" className="nc-tool nc-size__b" onClick={() => step(1)} disabled={i === SIZES.length - 1} aria-label="Larger text">
        A+
      </button>
    </span>
  );
}

/* ---------------------------------------------------------------- In this article ---- */
type TocNode = { item: TOCItemType; kids: TOCItemType[] };

function Tree({ items, onPick }: { items: TOCItemType[]; onPick?: () => void }) {
  const active = useActiveAnchors();
  /* the shallowest heading level is a section; anything deeper belongs to the section above it */
  const groups = useMemo(() => {
    const top = Math.min(...items.map((i) => i.depth));
    const out: TocNode[] = [];
    for (const i of items) {
      if (i.depth === top || !out.length) out.push({ item: i, kids: [] });
      else out[out.length - 1].kids.push(i);
    }
    return out;
  }, [items]);
  const [shut, setShut] = useState<Record<string, boolean>>({});
  const isOn = (t: TOCItemType) => active.includes(t.url.slice(1));
  return (
    <ul className="nc-toc__list">
      {groups.map(({ item, kids }) => {
        const open = !shut[item.url] || kids.some(isOn);
        return (
          <li key={item.url}>
            <div className="nc-toc__row">
              {kids.length ? (
                <button
                  type="button"
                  className={`nc-toc__tw${open ? ' open' : ''}`}
                  aria-expanded={open}
                  aria-label={`${open ? 'Fold' : 'Unfold'} ${typeof item.title === 'string' ? item.title : 'this section'}`}
                  onClick={() => setShut((s) => ({ ...s, [item.url]: open }))}
                >
                  <span aria-hidden="true" />
                </button>
              ) : (
                <span className="nc-toc__sp" aria-hidden="true" />
              )}
              <a href={item.url} className={`nc-toc__a${isOn(item) ? ' on' : ''}`} aria-current={isOn(item) ? 'location' : undefined} onClick={onPick}>
                {item.title}
              </a>
            </div>
            {kids.length && open ? (
              <ul className="nc-toc__kids">
                {kids.map((k) => (
                  <li key={k.url}>
                    <a
                      href={k.url}
                      className={`nc-toc__a nc-toc__a--sub${isOn(k) ? ' on' : ''}`}
                      style={{ paddingInlineStart: `${(k.depth - item.depth - 1) * 12}px` }}
                      aria-current={isOn(k) ? 'location' : undefined}
                      onClick={onPick}
                    >
                      {k.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function NcToc() {
  const items = useTOCItems();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle('nc-toc-collapsed', collapsed);
    return () => document.documentElement.classList.remove('nc-toc-collapsed');
  }, [collapsed]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open]);
  const set = (v: boolean) => {
    setCollapsed(v);
    setOpen(false);
  };
  if (!items.length) return <div id="nd-toc-placeholder" className="hidden xl:layout:[--fd-toc-width:268px]" />;

  return (
    <div
      id="nd-toc"
      className={`nc-toc sticky top-(--fd-docs-row-1) h-[calc(var(--fd-docs-height)-var(--fd-docs-row-1))] flex flex-col [grid-area:toc] w-(--fd-toc-width) pt-12 pe-4 pb-2 xl:layout:[--fd-toc-width:268px] max-xl:hidden${collapsed ? ' nc-toc--rail' : ''}`}
    >
      {collapsed ? (
        <>
          <span className="nc-toc__railbtn-wrap">
            <button type="button" className="nc-toc__railbtn" aria-label="In this article" aria-expanded={open} onClick={() => setOpen(!open)}>
              <List size={18} />
            </button>
            <span className="nc-toc__tip" role="tooltip">
              In this article
            </span>
          </span>
          {open ? (
            <>
              <div className="nc-toc__dim" onClick={() => setOpen(false)} aria-hidden="true" />
              <aside className="nc-toc__drawer" aria-label="In this article">
                <div className="nc-toc__head">
                  <p className="nc-toc__title">In this article</p>
                  <button type="button" className="nc-toc__icon" onClick={() => set(false)} aria-label="Keep the contents open beside the article" title="Keep it open beside the article">
                    <Pin size={15} />
                  </button>
                  <button type="button" className="nc-toc__icon" onClick={() => setOpen(false)} aria-label="Close" title="Close (Esc)">
                    <X size={16} />
                  </button>
                </div>
                <TOCScrollArea className="nc-toc__scroll">
                  <Tree items={items} onPick={() => setOpen(false)} />
                </TOCScrollArea>
              </aside>
            </>
          ) : null}
        </>
      ) : (
        <>
          <button type="button" className="nc-toc__edge" onClick={() => set(true)} aria-label="Collapse In this article" title="Collapse">
            <ChevronRight size={14} />
          </button>
          <p className="nc-toc__title">In this article</p>
          <TOCScrollArea className="nc-toc__scroll">
            <Tree items={items} />
          </TOCScrollArea>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Breadcrumb and footer ---- */
export function NcBreadcrumb(props: ComponentProps<typeof PageBreadcrumb>) {
  return (
    <div className="nc-noprint nc-topbar">
      <div className="nc-crumbs">
        <Link href={HOME} prefetch={false} className="nc-crumbs__home" aria-label="Handbook home" title="Handbook home">
          <House size={14} />
        </Link>
        <span className="nc-crumbs__sep" aria-hidden="true">
          ›
        </span>
        <PageBreadcrumb {...props} />
      </div>
      {/* who is reading, as the Controller's top bar shows it */}
      <NcUserMenu />
    </div>
  );
}

export function NcPageFooter(props: ComponentProps<typeof PageFooter>) {
  return (
    <div className="nc-noprint">
      <PageFooter {...props} />
    </div>
  );
}

/* ---------------------------------------------------------------- Sticky bar ---- */
export function NcSticky({ title, chapter, chapterUrl, path }: { title: string; chapter?: string | null; chapterUrl?: string | null; path: string }) {
  const [show, setShow] = useState(false);
  const [focus, setFocus] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const h1 = document.querySelector('h1.nc-title');
    if (!h1) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(h1);
    return () => io.disconnect();
  }, []);
  /* how far through the article the reader is, for the line under the bar */
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const d = document.documentElement;
        const max = d.scrollHeight - d.clientHeight;
        setProgress(max > 0 ? Math.min(1, Math.max(0, d.scrollTop / max)) : 0);
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, []);
  /* Focus is the page tools' (components/controller-page-tools.tsx): follow it, and switch it the same way */
  useEffect(() => {
    const sync = () => setFocus(document.documentElement.classList.contains('nc-focus'));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  const toggleFocus = () => {
    const on = !focus;
    applyFocus(on);
    try {
      localStorage.setItem('nc-manual-focus', on ? '1' : '0');
    } catch {
      /* no storage */
    }
    window.dispatchEvent(new Event(on ? 'nc-focus-on' : 'nc-focus-off'));
  };
  const search = useSearchContext();
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${BASE}${path}/`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <div className={`nc-sticky nc-noprint not-prose${show ? ' on' : ''}`} aria-hidden={!show} inert={!show ? true : undefined}>
      <div className="nc-sticky__in">
        <nav className="nc-sticky__crumbs" aria-label="Where you are">
          <Link href={HOME} prefetch={false} aria-label="Handbook home" title="Handbook home">
            <House size={13} aria-hidden="true" />
          </Link>
          <span aria-hidden="true">›</span>
          {chapter ? (
            chapterUrl ? (
              <Link href={chapterUrl} prefetch={false}>
                {chapter}
              </Link>
            ) : (
              <span>{chapter}</span>
            )
          ) : null}
        </nav>
        <div className="nc-sticky__row">
          <p className="nc-sticky__t" title={title}>
            {title}
          </p>
          <button type="button" className="nc-sticky__link" onClick={copyLink} aria-label={copied ? 'Link copied' : 'Copy a link to this article'} title={copied ? 'Link copied' : 'Copy link'}>
            {copied ? <Check size={15} /> : <Link2 size={15} />}
          </button>
          <span className="nc-sticky__a">
            <button type="button" className="nc-sticky__search" onClick={() => search.setOpenSearch(true)} aria-label="Search the handbook">
              <Search size={14} aria-hidden="true" />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </button>
            <span className="nc-sticky__sep" aria-hidden="true" />
            <button
              type="button"
              className={`nc-tool nc-tool--icon${focus ? ' on' : ''}`}
              aria-pressed={focus}
              aria-label={focus ? 'Leave focus' : 'Focus'}
              title={focus ? 'Leave focus' : 'Focus: read the article alone'}
              onClick={toggleFocus}
            >
              <Focus aria-hidden="true" />
            </button>
            {/* Follow, Share, Export and "…", as icons (TrustIQ's sticky bar has them too) */}
            <PageTools compact title={title} path={path} />
          </span>
        </div>
      </div>
      <span className="nc-sticky__bar" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
    </div>
  );
}

/* ---------------------------------------------------------------- How is this page? ---- */
const SUPPORT = 'support@nexapp.co.in';
const FEEDBACK_URL = process.env.NEXT_PUBLIC_CONTROLLER_FEEDBACK_URL;

export function NcFeedback({ page }: { page: string }) {
  const send = async (fb: PageFeedback): Promise<ActionResponse> => {
    if (FEEDBACK_URL) {
      await fetch(FEEDBACK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...fb, page }) });
      return {};
    }
    const subject = `Controller handbook feedback (${fb.opinion === 'good' ? 'good' : 'needs work'}): ${page}`;
    const body = `Page: ${page}\n${fb.url}\n\nRating: ${fb.opinion}\n\n${fb.message}\n`;
    window.location.href = `mailto:${SUPPORT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return {};
  };
  return <Feedback onSendAction={send} />;
}
