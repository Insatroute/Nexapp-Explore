'use client';
/**
 * "In this article" for the Nexapp TrustIQ manual (owner, 2 Dec, after a Cato knowledge-base article), in Fumadocs' `toc` slot.
 * - Pinned: a column with the article's sections; a section with sub-sections folds open and closed with its triangle, and the
 *   one being read is marked. The arrow on its edge collapses it.
 * - Collapsed: a thin rail with a round contents button ("In this article" on hover). It opens the sections over the page, with
 *   the page dimmed behind; Esc, a click outside or choosing a section closes it.
 * Remembered in this browser. Built on Fumadocs' own TOC context (useTOCItems, useActiveAnchors), so it follows the page's headings.
 */
import { useEffect, useMemo, useState } from 'react';
import { useActiveAnchors, useTOCItems, TOCScrollArea } from 'fumadocs-ui/components/toc';
import type { TOCItemType } from 'fumadocs-core/toc';
import { ChevronRight, List, Pin, X } from 'lucide-react';

const KEY = 'tq.toc.collapsed';
type Node = { item: TOCItemType; kids: TOCItemType[] };
const label = (t: TOCItemType) => (typeof t.title === 'string' ? t.title : t.title);

function Tree({ items, onPick }: { items: TOCItemType[]; onPick?: () => void }) {
  const active = useActiveAnchors();
  /* the shallowest heading level is a section; anything deeper belongs to the section above it */
  const groups = useMemo(() => {
    const top = Math.min(...items.map((i) => i.depth));
    const out: Node[] = [];
    for (const i of items) { if (i.depth === top || !out.length) out.push({ item: i, kids: [] }); else out[out.length - 1].kids.push(i); }
    return out;
  }, [items]);
  const [shut, setShut] = useState<Record<string, boolean>>({});
  const isOn = (t: TOCItemType) => active.includes(t.url.slice(1));
  return (
    <ul className="tq-toc__list">
      {groups.map(({ item, kids }) => {
        const open = !shut[item.url] || kids.some(isOn);
        return (
          <li key={item.url} className="tq-toc__g">
            <div className="tq-toc__row">
              {kids.length ? (
                <button type="button" className={`tq-toc__tw${open ? ' open' : ''}`} aria-expanded={open} aria-label={`${open ? 'Fold' : 'Unfold'} ${typeof item.title === 'string' ? item.title : 'this section'}`}
                  onClick={() => setShut((s) => ({ ...s, [item.url]: open }))}><span aria-hidden="true" /></button>
              ) : <span className="tq-toc__sp" aria-hidden="true" />}
              <a href={item.url} className={`tq-toc__a${isOn(item) ? ' on' : ''}`} aria-current={isOn(item) ? 'location' : undefined} onClick={onPick}>{label(item)}</a>
            </div>
            {kids.length && open ? (
              <ul className="tq-toc__kids">
                {kids.map((k) => <li key={k.url}><a href={k.url} className={`tq-toc__a tq-toc__a--sub${isOn(k) ? ' on' : ''}`} style={{ paddingInlineStart: `${(k.depth - item.depth - 1) * 12}px` }} aria-current={isOn(k) ? 'location' : undefined} onClick={onPick}>{label(k)}</a></li>)}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function TqToc() {
  const items = useTOCItems();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  /* always open when a page opens (owner, 3 Dec: "should not be hidden by default; if the user wants, they can"): collapsing
     lasts for this page only, and a choice an earlier version remembered is cleared */
  useEffect(() => { try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } }, []);
  useEffect(() => { document.documentElement.classList.toggle('tq-toc-collapsed', collapsed); return () => document.documentElement.classList.remove('tq-toc-collapsed'); }, [collapsed]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', esc); return () => document.removeEventListener('keydown', esc);
  }, [open]);
  const set = (v: boolean) => { setCollapsed(v); setOpen(false); };
  if (!items.length) return <div id="nd-toc-placeholder" className="hidden xl:layout:[--fd-toc-width:268px]" />;

  return (
    <div id="nd-toc" className={`tq-toc sticky top-(--fd-docs-row-1) h-[calc(var(--fd-docs-height)-var(--fd-docs-row-1))] flex flex-col [grid-area:toc] w-(--fd-toc-width) pt-12 pe-4 pb-2 xl:layout:[--fd-toc-width:268px] max-xl:hidden${collapsed ? ' tq-toc--rail' : ''}`}>
      {collapsed ? (
        <>
          <span className="tq-toc__railbtn-wrap">
            <button type="button" className="tq-toc__railbtn" aria-label="In this article" aria-expanded={open} onClick={() => setOpen(!open)}><List size={18} /></button>
            <span className="tq-toc__tip" role="tooltip">In this article</span>
          </span>
          {open ? (
            <>
              <div className="tq-toc__dim" onClick={() => setOpen(false)} aria-hidden="true" />
              <aside className="tq-toc__drawer" aria-label="In this article">
                <div className="tq-toc__head">
                  <p className="tq-toc__title">In this article</p>
                  <button type="button" className="tq-toc__icon" onClick={() => set(false)} aria-label="Keep the contents open beside the article" title="Keep it open beside the article"><Pin size={15} /></button>
                  <button type="button" className="tq-toc__icon" onClick={() => setOpen(false)} aria-label="Close" title="Close (Esc)"><X size={16} /></button>
                </div>
                <TOCScrollArea className="tq-toc__scroll"><Tree items={items} onPick={() => setOpen(false)} /></TOCScrollArea>
              </aside>
            </>
          ) : null}
        </>
      ) : (
        <>
          <button type="button" className="tq-toc__edge" onClick={() => set(true)} aria-label="Collapse In this article" title="Collapse"><ChevronRight size={14} /></button>
          <p className="tq-toc__title">In this article</p>
          <TOCScrollArea className="tq-toc__scroll"><Tree items={items} /></TOCScrollArea>
        </>
      )}
    </div>
  );
}
