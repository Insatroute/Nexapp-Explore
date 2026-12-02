'use client';
/**
 * Print / PDF, as the SDWAN Lite manual offers it: the browser's print dialog, where "Save as PDF" is one of the printers.
 * The manual's print styles (app/global.css, `.tq-theme` @media print) leave out the side bar, top bar and table of contents.
 */
export function TqPrint({ className, label = 'Print / PDF' }: { className?: string; label?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
        <path d="M4.5 6V2.5h7V6M4.5 11.5h-2v-4a1.5 1.5 0 0 1 1.5-1.5h8a1.5 1.5 0 0 1 1.5 1.5v4h-2M4.5 9.5h7v4h-7z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
