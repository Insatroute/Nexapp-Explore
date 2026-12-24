'use client';

/**
 * Who is reading, at the right of the handbook's top bar, as the Controller's own top
 * bar shows it: a greeting with the reader's name and an avatar that opens a menu
 * with the account, how they signed in, the KB home, the Theme row (dark, light,
 * system) and, for a session the KB keeps itself, Sign out.
 *
 * It reads the same session answer the KB home does (/kb/api/v1/session/), once per
 * page load. Without a session (a preview with no KB gateway, say) it shows nothing.
 */
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover';
import { ArrowLeftRight, Check, House, LogOut, Monitor, Moon, ShieldCheck, Sun, type LucideIcon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import './kb-shell.css';
import { BASE_PATH, parseSession, signedInLabel, signOutOfKb, switchHandbook, type KbSession } from '@/components/home/data';

let sessionOnce: Promise<KbSession | undefined> | undefined;

/** One request per page load, shared by every page the reader moves to. */
function readSession(): Promise<KbSession | undefined> {
  sessionOnce ??= fetch(`${BASE_PATH}/api/v1/session/`, { credentials: 'same-origin', cache: 'no-store', redirect: 'manual' })
    .then(async (res) => (res.ok ? parseSession(await res.json()) : undefined))
    .catch(() => undefined);
  return sessionOnce;
}

function greeting(now: Date): string {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

type ThemeChoice = 'dark' | 'light' | 'system';

// In the Controller menu's order: dark, light, system.
const THEMES: readonly { readonly value: ThemeChoice; readonly label: string; readonly Icon: LucideIcon }[] = [
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'system', label: 'System', Icon: Monitor },
];

/** The Controller menu's Theme row: a label and three icon buttons, the current one lit. */
function ThemeRow() {
  const { theme, setTheme } = useTheme();
  const current: ThemeChoice = theme === 'dark' || theme === 'light' ? theme : 'system';
  const choose = (next: ThemeChoice) => {
    if ('startViewTransition' in document) document.startViewTransition(() => flushSync(() => setTheme(next)));
    else setTheme(next);
  };
  return (
    <div className="nc-who__theme">
      <span className="nc-who__themelabel"><Sun aria-hidden="true" /> Theme</span>
      <div className="nc-who__seg" role="radiogroup" aria-label="Theme">
        {THEMES.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={current === value}
            aria-label={label}
            title={label}
            className="nc-who__segbtn"
            data-active={current === value}
            onClick={() => choose(value)}
          >
            <Icon aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

function displayName(s: KbSession): string {
  return s.user.name?.trim() || s.user.email || s.user.id;
}

function SignOutItem({ busy, onSignOut }: { busy: boolean; onSignOut: () => void }) {
  return (
    <div className="nc-who__list nc-who__list--foot">
      <button type="button" className="nc-who__item" disabled={busy} onClick={onSignOut}>
        <LogOut aria-hidden="true" /> {busy ? 'Signing out…' : 'Sign out'}
      </button>
    </div>
  );
}

export function NcUserMenu() {
  const [session, setSession] = useState<KbSession>();
  const [hello, setHello] = useState('');
  const [busy, setBusy] = useState(false);
  const [switching, setSwitching] = useState(false);
  // Back from the handbook it opened: the browser restores this page as it was left.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) { setSwitching(false); setBusy(false); } };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  useEffect(() => {
    let live = true;
    void readSession().then((s) => {
      if (!live) return;
      setSession(s);
      setHello(greeting(new Date()));
    });
    return () => { live = false; };
  }, []);

  if (!session) return null;
  const name = displayName(session);
  const initial = name.charAt(0).toUpperCase();
  const email = session.user.email && session.user.email !== name ? session.user.email : undefined;

  return (
    <div className="nc-who">
      <span className="nc-who__hello">
        {hello}, <strong>{name}</strong>
      </span>
      <Popover>
        <PopoverTrigger className="nc-who__trigger" aria-label={`Account: ${name}`} title={name}>
          <span className="nc-who__avatar" aria-hidden="true">{initial}</span>
        </PopoverTrigger>
        <PopoverContent align="end" className="nc-who__pop">
          <div className="nc-who__card">
            <span className="nc-who__avatar nc-who__avatar--big" aria-hidden="true">{initial}</span>
            <strong className="nc-who__name">{name}</strong>
            {email ? <span className="nc-who__email">{email}</span> : null}
            <span className="nc-who__via"><ShieldCheck aria-hidden="true" /> {signedInLabel(session)}</span>
          </div>
          <ul className="nc-who__list" role="menu">
            <li role="none">
              <a role="menuitem" className="nc-who__item" href={`${BASE_PATH}/`}>
                <House aria-hidden="true" /> Knowledge Base home
              </a>
            </li>
          </ul>
          {(session.platforms ?? []).length > 1 ? (
            <div className="nc-who__list nc-who__list--foot">
              <p className="nc-who__head">Switch handbook</p>
              {session.platforms!.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="nc-who__item"
                  data-active={p.id === session.platform.id}
                  disabled={p.id === session.platform.id || switching}
                  title={p.available ? undefined : 'Not published on this Knowledge Base yet'}
                  onClick={() => {
                    if (!p.available) return;
                    setSwitching(true);
                    switchHandbook(p.id, p.url).catch(() => setSwitching(false));
                  }}
                >
                  <ArrowLeftRight aria-hidden="true" /> {p.bundleTitle}
                  {p.id === session.platform.id ? <Check className="nc-who__check" aria-hidden="true" /> : null}
                </button>
              ))}
            </div>
          ) : null}
          <ThemeRow />
          {session.signedInBy !== 'platform' ? <SignOutItem busy={busy} onSignOut={() => { setBusy(true); void signOutOfKb(); }} /> : null}
        </PopoverContent>
      </Popover>
    </div>
  );
}
