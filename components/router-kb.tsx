'use client';
/**
 * The Nexapp 5G Router manual's copies of the Nexapp SSE manual's reading tools (components/router-kb.tsx), kept in a file of
 * their own as each handbook's are, so the two never break each other. One edition only: the whole manual.
 *
 * The SSE file's own notes follow. The Nexapp SSE manual's copies of the Nexapp TrustIQ manual's reading tools (owner, 3 Dec: "there is optimisation in the
 * TrustIQ KB, copy the optimisation and layout"). Copied, not shared, so the two handbooks never break each other (owner, 2 Dec:
 * "file separate for SSE"). Each mirrors its TrustIQ original under mn- names:
 * - RouterFilter: "Filter by name" at the top of the contents (components/trustiq-filter.tsx);
 * - RouterQuickHelp: the most-read pages, for the edition being read;
 * - RouterTextSize: A−/A+ for the whole page (components/trustiq-textsize.tsx);
 * - RouterToc: "In this article", folding sections, collapsible to a rail (components/trustiq-toc.tsx);
 * - RouterBreadcrumb / RouterPageFooter: the way home first; neither prints (components/trustiq-noprint.tsx);
 * - RouterSticky: the bar that appears once the title scrolls away, with a reading-progress line (components/trustiq-article.tsx);
 * - RouterFeedback: "How is this page?" (components/trustiq-actions.tsx).
 * Every link here is prefetch={false}: a link prefetched on sight cost a request on every page (TrustIQ, 3 Dec: "high performance").
 */
import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import Link from 'next/link';
import { NcUserMenu } from '@/components/controller-user-menu';
import { usePathname } from 'next/navigation';
import { Check, ChevronRight, Focus, House, Link2, List, Pin, Search, X } from 'lucide-react';
import { useActiveAnchors, useTOCItems, TOCScrollArea } from 'fumadocs-ui/components/toc';
import type { TOCItemType } from 'fumadocs-core/toc';
import { PageBreadcrumb, PageFooter } from 'fumadocs-ui/layouts/docs/page';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { Feedback } from '@/components/feedback/client';
import type { ActionResponse, PageFeedback } from '@/components/feedback/schema';
import { applyFocus, PageTools } from '@/components/router-page-tools';

const BASE = '/kb'; // next.config.mjs basePath
type Edition = 'router';
/** The 5G router manual has one edition: every page is in it. */
function editionOf(_path: string | null): Edition {
  return 'router';
}

/* ---------------------------------------------------------------- Filter by name ---- */
export type FilterPage = { title: string; url: string; chapter: string; edition: Edition };

function mark(text: string, words: string[]): ReactNode {
  if (!words.length) return text;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export function RouterFilter({ pages }: { pages: FilterPage[] }) {
  const edition = editionOf(usePathname());
  const [q, setQ] = useState('');
  const words = useMemo(() => q.trim().toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const hits = useMemo(
    () =>
      words.length
        ? pages
            .filter((p) => p.edition === edition)
            .filter((p) => {
              const t = `${p.title} ${p.chapter}`.toLowerCase();
              return words.every((w) => t.includes(w));
            })
            .slice(0, 40)
        : [],
    [pages, words, edition],
  );
  useEffect(() => {
    document.documentElement.classList.toggle('mn-filtering', words.length > 0);
    return () => document.documentElement.classList.remove('mn-filtering');
  }, [words.length]);
  return (
    <div className="mn-filter" role="search">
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
        <button type="button" className="mn-filter__x" onClick={() => setQ('')} aria-label="Clear the filter">
          <X size={14} />
        </button>
      ) : null}
      {words.length ? (
        hits.length ? (
          <ul className="mn-filter__res" aria-label={`${hits.length} matching pages`}>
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
          <p className="mn-filter__none" role="status">
            No page has that in its name. Try Search for the text inside pages.
          </p>
        )
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- Quick help ---- */
export type QuickLink = { label: string; url: string; edition: Edition };

export function RouterQuickHelp({ links }: { links: QuickLink[] }) {
  const edition = editionOf(usePathname());
  const mine = links.filter((l) => l.edition === edition);
  if (!mine.length) return null;
  return (
    <nav className="mn-quick" aria-label="Quick help">
      <p className="mn-quick__h">Quick help</p>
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
const SIZE_KEY = 'mn.text.size';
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

export function RouterTextSize() {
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
    <span className="mn-size" role="group" aria-label="Text size">
      <button type="button" className="mn-tool mn-size__b" onClick={() => step(-1)} disabled={i === 0} aria-label="Smaller text">
        A−
      </button>
      <span className="mn-size__v" aria-live="polite">
        {Math.round(SIZES[i] * 100)}%
      </span>
      <button type="button" className="mn-tool mn-size__b" onClick={() => step(1)} disabled={i === SIZES.length - 1} aria-label="Larger text">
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
    <ul className="mn-toc__list">
      {groups.map(({ item, kids }) => {
        const open = !shut[item.url] || kids.some(isOn);
        return (
          <li key={item.url}>
            <div className="mn-toc__row">
              {kids.length ? (
                <button
                  type="button"
                  className={`mn-toc__tw${open ? ' open' : ''}`}
                  aria-expanded={open}
                  aria-label={`${open ? 'Fold' : 'Unfold'} ${typeof item.title === 'string' ? item.title : 'this section'}`}
                  onClick={() => setShut((s) => ({ ...s, [item.url]: open }))}
                >
                  <span aria-hidden="true" />
                </button>
              ) : (
                <span className="mn-toc__sp" aria-hidden="true" />
              )}
              <a href={item.url} className={`mn-toc__a${isOn(item) ? ' on' : ''}`} aria-current={isOn(item) ? 'location' : undefined} onClick={onPick}>
                {item.title}
              </a>
            </div>
            {kids.length && open ? (
              <ul className="mn-toc__kids">
                {kids.map((k) => (
                  <li key={k.url}>
                    <a
                      href={k.url}
                      className={`mn-toc__a mn-toc__a--sub${isOn(k) ? ' on' : ''}`}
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

export function RouterToc() {
  const items = useTOCItems();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle('mn-toc-collapsed', collapsed);
    return () => document.documentElement.classList.remove('mn-toc-collapsed');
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
      className={`mn-toc sticky top-(--fd-docs-row-1) h-[calc(var(--fd-docs-height)-var(--fd-docs-row-1))] flex flex-col [grid-area:toc] w-(--fd-toc-width) pt-12 pe-4 pb-2 xl:layout:[--fd-toc-width:268px] max-xl:hidden${collapsed ? ' mn-toc--rail' : ''}`}
    >
      {collapsed ? (
        <>
          <span className="mn-toc__railbtn-wrap">
            <button type="button" className="mn-toc__railbtn" aria-label="In this article" aria-expanded={open} onClick={() => setOpen(!open)}>
              <List size={18} />
            </button>
            <span className="mn-toc__tip" role="tooltip">
              In this article
            </span>
          </span>
          {open ? (
            <>
              <div className="mn-toc__dim" onClick={() => setOpen(false)} aria-hidden="true" />
              <aside className="mn-toc__drawer" aria-label="In this article">
                <div className="mn-toc__head">
                  <p className="mn-toc__title">In this article</p>
                  <button type="button" className="mn-toc__icon" onClick={() => set(false)} aria-label="Keep the contents open beside the article" title="Keep it open beside the article">
                    <Pin size={15} />
                  </button>
                  <button type="button" className="mn-toc__icon" onClick={() => setOpen(false)} aria-label="Close" title="Close (Esc)">
                    <X size={16} />
                  </button>
                </div>
                <TOCScrollArea className="mn-toc__scroll">
                  <Tree items={items} onPick={() => setOpen(false)} />
                </TOCScrollArea>
              </aside>
            </>
          ) : null}
        </>
      ) : (
        <>
          <button type="button" className="mn-toc__edge" onClick={() => set(true)} aria-label="Collapse In this article" title="Collapse">
            <ChevronRight size={14} />
          </button>
          <p className="mn-toc__title">In this article</p>
          <TOCScrollArea className="mn-toc__scroll">
            <Tree items={items} />
          </TOCScrollArea>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Breadcrumb and footer ---- */
export function RouterBreadcrumb(props: ComponentProps<typeof PageBreadcrumb>) {
  return (
    <div className="mn-noprint nc-topbar">
      <div className="mn-crumbs">
        <Link href="/5g-router" prefetch={false} className="mn-crumbs__home" aria-label="Manual home" title="Manual home">
          <House size={14} />
        </Link>
        <span className="mn-crumbs__sep" aria-hidden="true">
          ›
        </span>
        <PageBreadcrumb {...props} />
      </div>
      {/* who is reading, the same in every handbook */}
      <NcUserMenu />
    </div>
  );
}

export function RouterPageFooter(props: ComponentProps<typeof PageFooter>) {
  return (
    <div className="mn-noprint">
      <PageFooter {...props} />
    </div>
  );
}

/* ---------------------------------------------------------------- Sticky bar ---- */
export function RouterSticky({ title, chapter, chapterUrl, path, markdown, edition, updated }: { title: string; chapter?: string | null; chapterUrl?: string | null; path: string; markdown?: string; edition?: string; updated?: string }) {
  const [show, setShow] = useState(false);
  const [focus, setFocus] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const h1 = document.querySelector('h1.mn-title');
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
  /* Focus is the page tools' (components/router-page-tools.tsx): follow it, and switch it the same way */
  useEffect(() => {
    const sync = () => setFocus(document.documentElement.classList.contains('mn-focus'));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  const toggleFocus = () => {
    const on = !focus;
    applyFocus(on);
    try {
      localStorage.setItem('nx-manual-focus', on ? '1' : '0');
    } catch {
      /* no storage */
    }
    window.dispatchEvent(new Event(on ? 'mn-focus-on' : 'mn-focus-off'));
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
    <div className={`mn-sticky mn-noprint not-prose${show ? ' on' : ''}`} aria-hidden={!show} inert={!show ? true : undefined}>
      <div className="mn-sticky__in">
        <nav className="mn-sticky__crumbs" aria-label="Where you are">
          <Link href="/5g-router" prefetch={false} aria-label="Manual home" title="Manual home">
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
        <div className="mn-sticky__row">
          <p className="mn-sticky__t" title={title}>
            {title}
          </p>
          <button type="button" className="mn-sticky__link" onClick={copyLink} aria-label={copied ? 'Link copied' : 'Copy a link to this article'} title={copied ? 'Link copied' : 'Copy link'}>
            {copied ? <Check size={15} /> : <Link2 size={15} />}
          </button>
          <span className="mn-sticky__a">
            <button type="button" className="mn-sticky__search" onClick={() => search.setOpenSearch(true)} aria-label="Search the manual">
              <Search size={14} aria-hidden="true" />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </button>
            <span className="mn-sticky__sep" aria-hidden="true" />
            <button
              type="button"
              className={`mn-tool mn-tool--icon${focus ? ' on' : ''}`}
              aria-pressed={focus}
              aria-label={focus ? 'Leave focus' : 'Focus'}
              title={focus ? 'Leave focus' : 'Focus: read the article alone'}
              onClick={toggleFocus}
            >
              <Focus aria-hidden="true" />
            </button>
            {/* Follow, Share, Export and "…", as icons (TrustIQ's sticky bar has them too) */}
            <PageTools compact title={title} path={path} markdown={markdown} edition={edition} updated={updated} />
          </span>
        </div>
      </div>
      <span className="mn-sticky__bar" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
    </div>
  );
}

/* ---------------------------------------------------------------- How is this page? ---- */
const SUPPORT = 'support@nexapp.co.in';
const FEEDBACK_URL = process.env.NEXT_PUBLIC_ROUTER_FEEDBACK_URL;

export function RouterFeedback({ page }: { page: string }) {
  const send = async (fb: PageFeedback): Promise<ActionResponse> => {
    if (FEEDBACK_URL) {
      await fetch(FEEDBACK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...fb, page }) });
      return {};
    }
    const subject = `Manual feedback (${fb.opinion === 'good' ? 'good' : 'needs work'}): ${page}`;
    const body = `Page: ${page}\n${fb.url}\n\nRating: ${fb.opinion}\n\n${fb.message}\n`;
    window.location.href = `mailto:${SUPPORT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return {};
  };
  return <Feedback onSendAction={send} />;
}
