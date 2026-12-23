'use client';
import { CircleAlert, LockKeyhole, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

/** While the reader's session is checked: the dashboard's own background with a spinner, nothing else. */
export function HomeSkeleton() {
  return (
    <main className="kc-loading" aria-busy="true">
      <div className="kc-loading__box" role="status">
        <span className="kc-loading__spinner" aria-hidden="true" />
        <p className="kc-loading__title">Opening the Knowledge Base</p>
        <p className="kc-loading__sub">Checking your sign-in&hellip;</p>
      </div>
    </main>
  );
}

function Notice({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <main className="kc-center">
      <div className="kc-notice">
        <span className="kc-notice__icon">{icon}</span>
        <h1 className="kc-notice__title">{title}</h1>
        {children}
      </div>
    </main>
  );
}

/** Opened without a session: the reader is sent back to their platform. */
export function SignedOut() {
  return (
    <Notice icon={<LockKeyhole size={20} aria-hidden />} title="Open the Knowledge Base from your platform">
      <p>Sign in to your platform and choose Knowledge Base there. You will see the documentation for your platform.</p>
    </Notice>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Notice icon={<CircleAlert size={20} aria-hidden />} title="Something went wrong">
      <p>{message}</p>
      <button type="button" onClick={onRetry} className="kc-btn kc-btn--primary" style={{ marginTop: 12 }}>
        <RefreshCw aria-hidden /> Try again
      </button>
    </Notice>
  );
}
