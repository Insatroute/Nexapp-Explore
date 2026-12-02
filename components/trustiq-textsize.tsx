'use client';
/**
 * Text size for the TrustIQ manual (owner, 2 Dec: "give an option to increase the size of the font, it might not be visible to
 * someone"). A−/A+ step the whole page (Fumadocs sizes everything in rem, so the side bar, contents and text grow together and the
 * layout stays responsive). Kept in this browser; a printed page or PDF is always at the normal size.
 */
import { useEffect, useState } from 'react';

const SIZES = [1, 1.15, 1.3, 1.5];
const KEY = 'tq.text.size';
const read = () => { try { const i = Number(localStorage.getItem(KEY)); return i >= 0 && i < SIZES.length ? i : 0; } catch { return 0; } };
/* steps from the site's own root size (global.css sets it), not the browser's 16px */
const apply = (i: number) => {
  const root = document.documentElement; root.style.fontSize = '';
  if (i) root.style.fontSize = `${parseFloat(getComputedStyle(root).fontSize) * SIZES[i]}px`;
};

export function TqTextSize({ className }: { className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const at = read(); setI(at); apply(at);
    // a printed page or PDF is at the manual's normal size; the screen size comes back after the print dialog
    const before = () => apply(0); const after = () => apply(read());
    window.addEventListener('beforeprint', before); window.addEventListener('afterprint', after);
    // leaving the TrustIQ manual (another handbook) puts the page back to its normal size
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); apply(0); };
  }, []);
  const step = (d: number) => {
    const n = Math.max(0, Math.min(SIZES.length - 1, i + d));
    setI(n); apply(n);
    try { localStorage.setItem(KEY, String(n)); } catch { /* this browser keeps nothing: the size lasts for this page */ }
  };
  return (
    <span className={`tq-size ${className ?? ''}`} role="group" aria-label="Text size">
      <button type="button" className="tq-act tq-size__b" onClick={() => step(-1)} disabled={i === 0} aria-label="Smaller text">A−</button>
      <span className="tq-size__v" aria-live="polite">{Math.round(SIZES[i] * 100)}%</span>
      <button type="button" className="tq-act tq-size__b" onClick={() => step(1)} disabled={i === SIZES.length - 1} aria-label="Larger text">A+</button>
    </span>
  );
}
