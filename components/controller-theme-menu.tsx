'use client';

import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover';
import { Check, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

type ThemeChoice = 'light' | 'dark' | 'system';

const CHOICES: readonly { readonly value: ThemeChoice; readonly label: string; readonly Icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

function isChoice(v: unknown): v is ThemeChoice {
  return v === 'light' || v === 'dark' || v === 'system';
}

/**
 * The handbook's theme picker: one icon button in the sidebar header (and the phone's top bar),
 * beside the logo, that opens a small menu of Light, Dark and System. It replaces the "Theme"
 * row that sat at the foot of the sidebar.
 */
export function NcThemeMenu() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => setMounted(true), []);

  // Before the page knows the saved theme, show System so the server and first paint agree.
  const current: ThemeChoice = mounted && isChoice(theme) ? theme : 'system';
  const CurrentIcon = CHOICES.find((c) => c.value === current)?.Icon ?? Monitor;

  const choose = (next: ThemeChoice) => {
    setOpen(false);
    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      document.startViewTransition(() => flushSync(() => setTheme(next)));
    } else {
      setTheme(next);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="nc-thememenu__trigger" aria-label={`Theme: ${current}`} title="Theme">
        <CurrentIcon aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="nc-thememenu__pop">
        <p className="nc-thememenu__head">Theme</p>
        <ul className="nc-thememenu__list" role="menu">
          {CHOICES.map(({ value, label, Icon }) => (
            <li key={value} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={current === value}
                className="nc-thememenu__item"
                data-active={current === value}
                onClick={() => choose(value)}
              >
                <Icon aria-hidden="true" />
                <span>{label}</span>
                {current === value ? <Check className="nc-thememenu__check" aria-hidden="true" /> : null}
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
