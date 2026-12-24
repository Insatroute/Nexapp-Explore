'use client';

import { useEffect } from 'react';

/** The whole manual's fonts on paper (print.css) are used nowhere on screen, so the browser does not fetch them by itself. */
function loadPrintFonts(): Promise<unknown> {
  return Promise.all([...document.fonts].filter((f) => /^["']?MN /.test(f.family)).map((f) => f.load().catch(() => null)));
}

/**
 * Print, once every picture is in: pictures load lazily as the page scrolls, so a page printed straight away
 * would have holes where the pictures below the fold should be.
 */
export async function printWhenReady(): Promise<void> {
  const imgs = [...document.images];
  imgs.forEach((im) => { if (im.loading === 'lazy') im.loading = 'eager'; });
  await Promise.all(
    imgs.map((im) => (im.complete ? null : new Promise((ok) => { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); }))),
  );
  await loadPrintFonts();
  window.print();
}

/** Paper is white: a reader in the dark theme prints in the light one, and gets the dark one back afterwards. */
export function usePrintInLight(): void {
  useEffect(() => {
    const root = document.documentElement;
    let wasDark = false;
    const before = () => {
      wasDark = root.classList.contains('dark');
      if (wasDark) { root.classList.replace('dark', 'light'); root.style.colorScheme = 'light'; }
    };
    const after = () => {
      if (wasDark) { root.classList.replace('light', 'dark'); root.style.colorScheme = 'dark'; }
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, []);
}

/** (A copy of components/sse-auto-print.tsx for the 5G router manual.) The print page's button, and ?print=1 opens the dialog by itself once the pictures are in. */
export function AutoPrint() {
  usePrintInLight();
  useEffect(() => void loadPrintFonts(), []); // for Ctrl+P, which does not wait
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('print')) return;
    const go = () => setTimeout(() => void printWhenReady(), 400);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  }, []);
  return (
    <button type="button" className="mn-btn mn-btn--primary mn-noprint" onClick={() => void printWhenReady()}>
      Print or save as PDF
    </button>
  );
}
