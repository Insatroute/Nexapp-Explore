'use client';

import { useEffect } from 'react';

/** (A copy of components/sse-auto-print.tsx for the 5G router manual.) The print page's button, and ?print=1 opens the dialog by itself once the pictures are in. */
export function AutoPrint() {
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('print')) return;
    const go = () => setTimeout(() => window.print(), 400);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  }, []);
  return (
    <button type="button" className="mn-btn mn-btn--primary mn-noprint" onClick={() => window.print()}>
      Print or save as PDF
    </button>
  );
}
