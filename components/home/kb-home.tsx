'use client';
import { ArrowRight, BookOpen, Fingerprint, LogOut, Network, LayoutDashboard, Router, ShieldCheck, ShieldHalf, type LucideIcon } from 'lucide-react';
import './kb-home.css';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { Catalog } from '@/lib/catalog-types';
import { loadKb, signedInLabel, signOutOfKb, switchHandbook, type KbChoice, type KbSession, type KbState } from './data';
import { stillSignedIn } from './session-check';
import { HeroArt } from './hero-art';
import { ErrorState, HomeSkeleton, SignedOut } from './states';

/**
 * Runs `reset` when the browser shows this page again from its back/forward cache
 * (the Back button after a handbook opened), so no button is left saying "Opening…".
 */
export function useShownAgain(reset: () => void) {
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) reset(); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  });
}

/**
 * Ends a session the KB keeps itself (its sign-in form or a launch link), then shows
 * the sign-in page. Inside a platform there is nothing to end here: the platform's
 * own login is the session, so the button is not shown.
 */
function SignOut() {
  const [busy, setBusy] = useState(false);
  useShownAgain(() => setBusy(false));
  const signOut = () => {
    setBusy(true);
    void signOutOfKb();
  };
  return (
    <button type="button" className="kc-btn kc-signout" onClick={signOut} disabled={busy} aria-label={busy ? 'Signing out' : 'Sign out'} title="Sign out">
      <LogOut aria-hidden />
    </button>
  );
}

/** Each product's own icon in "Your handbooks"; a handbook not listed gets a book. */
const HANDBOOK_ICONS: Readonly<Record<string, LucideIcon>> = {
  controller: LayoutDashboard,
  rms: Network,
  'nexapp-5g': Router,
  sse: ShieldHalf,
  trustiq: Fingerprint,
};

/**
 * A KB account given several handbooks: every one of them, side by side and alike, the
 * one open now included. Each opens its handbook; another than the open one moves the
 * session to it first. One not published on this KB says so when chosen.
 */
function Handbooks({ session }: { session: KbSession }) {
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState<string>();
  useShownAgain(() => { setBusy(undefined); setError(undefined); });
  const open = (p: KbChoice) => {
    setError(undefined);
    if (!p.available) {
      setError(`${p.bundleTitle} is not published on this Knowledge Base yet.`);
      return;
    }
    if (p.id === session.platform.id) {
      window.location.assign(p.url);
      return;
    }
    setBusy(p.id);
    switchHandbook(p.id, p.url).catch((err: Error) => {
      setBusy(undefined);
      setError(err.message);
    });
  };
  return (
    <div className="kc-switch">
      <span className="kc-switch__label">Your handbooks</span>
      <div className="kc-switch__list">
        {(session.platforms ?? []).map((p) => {
          const Icon = HANDBOOK_ICONS[p.id] ?? BookOpen;
          return (
          <button key={p.id} type="button" className="kc-btn kc-switch__book" disabled={busy !== undefined} onClick={() => open(p)}>
            <Icon aria-hidden /> <span>{busy === p.id ? 'Opening…' : p.bundleTitle}</span> <ArrowRight aria-hidden />
          </button>
          );
        })}
      </div>
      {error ? <p className="kc-switch__err" role="alert">{error}</p> : null}
    </div>
  );
}

function Welcome({ session, catalog }: { session: KbSession; catalog: Catalog }) {
  const first = session.user.name?.trim().split(/\s+/)[0];
  const home = catalog.roots[0];
  const many = (session.platforms ?? []).length > 1;
  return (
    <section className="kc-hero kc-hero--split">
      {session.signedInBy !== 'platform' ? <SignOut /> : null}
      <div className="kc-hero__art"><HeroArt /></div>
      <div className="kc-hero__main">
        <span className="kc-via"><ShieldCheck aria-hidden /> {signedInLabel(session)}</span>
        <h1 className="kc-hero__title">Welcome back{first ? `, ${first}` : ''}</h1>
        <p className="kc-hero__sub">
          {many ? 'Find documentation, guides and technical resources for every product you use.' : `Find documentation, guides and technical resources for ${session.platform.name}.`}
        </p>
        {home && !many ? (
          <div className="kc-hero__actions">
            <Link href={home.url} className="kc-btn kc-btn--primary">Open {session.bundle.title} <ArrowRight aria-hidden /></Link>
          </div>
        ) : null}
        {many ? <Handbooks session={session} /> : null}
      </div>
    </section>
  );
}

/** How often an open KB home checks the reader is still signed in to their platform. */
const RECHECK_MS = 60_000;

/**
 * The KB home: one page for every platform. What it shows comes from the reader's
 * session and their platform's own catalog, so it is personal to the reader and holds
 * only their platform's documentation.
 */
export function KbHome() {
  const [state, setState] = useState<KbState>({ kind: 'loading' });

  const load = useCallback((signal?: AbortSignal) => {
    setState({ kind: 'loading' });
    loadKb(signal).then(setState, (err: unknown) => {
      if ((err as Error).name === 'AbortError') return;
      setState({ kind: 'error', message: 'The knowledge base could not be reached. Check your connection and try again.' });
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  // Details stay on screen only while the platform login lasts. Checked every minute
  // and whenever the tab is shown again; once signed out, the details go at once and
  // the page reloads, which shows the platform's login (inside the platform) or the
  // KB's sign-in page (on the KB's own address).
  const ready = state.kind === 'ready';
  useEffect(() => {
    if (!ready) return;
    let stopped = false;
    const check = async () => {
      if (stopped || document.visibilityState !== 'visible') return;
      if ((await stillSignedIn()) === 'no' && !stopped) {
        stopped = true;
        setState({ kind: 'loading' });
        window.location.reload();
      }
    };
    const timer = window.setInterval(check, RECHECK_MS);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, [ready]);

  if (state.kind === 'loading') return <div className="kc"><HomeSkeleton /></div>;
  if (state.kind === 'signed-out') return <div className="kc"><SignedOut /></div>;
  if (state.kind === 'error') return <div className="kc"><ErrorState message={state.message} onRetry={() => load()} /></div>;

  const { session, catalog } = state;
  return (
    <div className="kc">
      <main className="kc-page">
        <Welcome session={session} catalog={catalog} />
      </main>
    </div>
  );
}
