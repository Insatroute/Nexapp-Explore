'use client';

import { ThemeSwitch, type ThemeSwitchProps } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { SunMoon } from 'lucide-react';

/**
 * The sidebar's theme control as a labelled row: an icon, "Theme", and Fumadocs' own switch
 * with all three choices (follow the system, light, dark), each drawn as its icon.
 */
export function NcThemeRow({ className, ...props }: ThemeSwitchProps) {
  return (
    <div className={['nc-theme', className].filter(Boolean).join(' ')}>
      <SunMoon className="nc-theme__icon" aria-hidden="true" />
      <span className="nc-theme__label">Theme</span>
      <ThemeSwitch {...props} mode="light-dark-system" />
    </div>
  );
}
