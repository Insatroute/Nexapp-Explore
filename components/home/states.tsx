'use client';
import { CircleAlert, LockKeyhole, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

export function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your knowledge base">
      <div className="kc-page">
        <div className="kc-skel" style={{ height: 300 }} />
      </div>
    </div>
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
