/**
 * Is the reader still signed in to their platform? The KB home asks this while it is
 * open, so details stay on screen only while the platform login lasts.
 *
 * Served inside the platform (the Controller's /kb/ proxy), a logged-out request is
 * redirected to the platform's login: with redirects not followed, that arrives as an
 * 'opaqueredirect'. On the KB's own address a missing session answers 401 or 403.
 * A network failure or a server error is 'unknown': the page is never hidden for those.
 */
const SESSION_URL = '/kb/api/v1/session/';

export type SignedIn = 'yes' | 'no' | 'unknown';

export async function stillSignedIn(fetchFn: typeof fetch = fetch): Promise<SignedIn> {
  let res: Response;
  try {
    res = await fetchFn(SESSION_URL, { credentials: 'same-origin', cache: 'no-store', redirect: 'manual' });
  } catch {
    return 'unknown';
  }
  if (res.type === 'opaqueredirect' || res.status === 401 || res.status === 403) return 'no';
  return res.ok ? 'yes' : 'unknown';
}
