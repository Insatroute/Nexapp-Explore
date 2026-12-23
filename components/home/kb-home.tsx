'use client';
import { ArrowRight, LogOut, ShieldCheck } from 'lucide-react';
import './kb-home.css';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { Catalog } from '@/lib/catalog-types';
import { loadKb, signedInLabel, signOutOfKb, type KbSession, type KbState } from './data';
import { stillSignedIn } from './session-check';
import { HeroArt } from './hero-art';
import { ErrorState, HomeSkeleton, SignedOut } from './states';

/**
 * Ends a session the KB keeps itself (its sign-in form or a launch link), then shows
 * the sign-in page. Inside a platform there is nothing to end here: the platform's
 * own login is the session, so the button is not shown.
 */
function SignOut() {
  const [busy, setBusy] = useState(false);
  const signOut = () => {
    setBusy(true);
    void signOutOfKb();
  };
  return (
    <button type="button" className="kc-btn" onClick={signOut} disabled={busy}>
      <LogOut aria-hidden /> {busy ? 'Signing out…' : 'Sign out'}
    </button>
  );
}

function Welcome({ session, catalog }: { session: KbSession; catalog: Catalog }) {
  const first = session.user.name?.trim().split(/\s+/)[0];
  const home = catalog.roots[0];
  return (
    <section className="kc-hero kc-hero--split">
      <div className="kc-hero__art"><HeroArt /></div>
      <div className="kc-hero__main">
        <span className="kc-via"><ShieldCheck aria-hidden /> {signedInLabel(session)}</span>
        <h1 className="kc-hero__title">Welcome back{first ? `, ${first}` : ''}</h1>
        <p className="kc-hero__sub">Find documentation, guides and technical resources for {session.platform.name}.</p>
        <div className="kc-hero__actions">
          {home ? <Link href={home.url} className="kc-btn kc-btn--primary">Open {session.bundle.title} <ArrowRight aria-hidden /></Link> : null}
          {session.signedInBy !== 'platform' ? <SignOut /> : null}
        </div>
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
