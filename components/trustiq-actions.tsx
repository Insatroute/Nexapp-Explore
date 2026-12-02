'use client';
/**
 * "How is this page?" for the Nexapp TrustIQ user manual: Fumadocs' own feedback component (`npx @fumadocs/cli add feedback`,
 * components/feedback/client.tsx), with the static-export sender the Fumadocs docs describe. The site has no server for a
 * server action, so the browser sends the rating:
 * - to NEXT_PUBLIC_TRUSTIQ_FEEDBACK_URL as JSON { opinion, url, message, page }, when that address is configured at build time;
 * - otherwise by opening an email to Nexapp support with the page, the rating and the comment filled in.
 */
import { Feedback } from '@/components/feedback/client';
import type { ActionResponse, PageFeedback } from '@/components/feedback/schema';

const SUPPORT = 'support@nexapp.co.in';
const ENDPOINT = process.env.NEXT_PUBLIC_TRUSTIQ_FEEDBACK_URL;

export function TqFeedback({ page }: { page: string; kind?: 'guide' | 'page' }) {
  const send = async (fb: PageFeedback): Promise<ActionResponse> => {
    if (ENDPOINT) {
      await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...fb, page }) });
      return {};
    }
    const subject = `Manual feedback (${fb.opinion === 'good' ? 'good' : 'needs work'}): ${page}`;
    const body = `Page: ${page}\n${fb.url}\n\nRating: ${fb.opinion}\n\n${fb.message}\n`;
    window.location.href = `mailto:${SUPPORT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return {};
  };
  return <Feedback onSendAction={send} />;
}
