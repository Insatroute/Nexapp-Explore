'use client';
/**
 * The manual's theme control, as fumadocs.dev shows it (owner, 2 Dec): "Theme" with the three-way switch — follow the system,
 * light, dark. It is Fumadocs' own ThemeSwitch in `light-dark-system` mode with a label, put in through the layout's
 * `slots.themeSwitch` (app/trustiq/layout.tsx).
 */
import { useEffect } from 'react';
import { ThemeSwitch, type ThemeSwitchProps } from 'fumadocs-ui/layouts/shared/slots/theme-switch';

export function TqThemeSwitch(props: ThemeSwitchProps) {
  /* paper is white: a page printed or saved as PDF from the dark theme is printed in the light one, then the screen goes back
     (audit 2 Dec 3.1: dark margins and faint text) */
  useEffect(() => {
    const root = document.documentElement; let was: { dark: boolean; scheme: string } | null = null;
    const before = () => { was = { dark: root.classList.contains('dark'), scheme: root.style.colorScheme }; if (was.dark) { root.classList.remove('dark'); root.style.colorScheme = 'light'; } };
    const after = () => { if (was?.dark) { root.classList.add('dark'); root.style.colorScheme = was.scheme; } was = null; };
    window.addEventListener('beforeprint', before); window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, []);
  return (
    <div className="tq-themerow">
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
        <path d="M8 2.5v1M8 12.5v1M2.5 8h1M12.5 8h1M4.1 4.1l.7.7M11.2 11.2l.7.7M4.1 11.9l.7-.7M11.2 4.8l.7-.7" />
        <path d="M10.5 8A2.5 2.5 0 1 1 8 5.5" />
      </svg>
      <span className="tq-themerow__label">Theme</span>
      <ThemeSwitch {...props} mode="light-dark-system" />
    </div>
  );
}
