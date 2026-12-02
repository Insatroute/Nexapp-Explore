'use client';

import { ThemeSwitch, type ThemeSwitchProps } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { SunMoon } from 'lucide-react';

/**
 * The sidebar's theme control as a labelled row: an icon, "Theme", and Fumadocs' own switch
 * with all three choices (follow the system, light, dark), each drawn as its icon.
 */
export function ThemeRow({ className, ...props }: ThemeSwitchProps) {
  return (
    <div className={['mn-theme', className].filter(Boolean).join(' ')}>
      <SunMoon className="mn-theme__icon" aria-hidden="true" />
      <span className="mn-theme__label">Theme</span>
      <ThemeSwitch {...props} mode="light-dark-system" />
    </div>
  );
}
