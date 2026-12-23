/**
 * What the KB dashboard reads, and from where:
 *
 * - the session, from the KB gateway (GET <base>/api/v1/session/): who is signed in and
 *   through which platform. The platform comes from the Integration Key that signed the
 *   reader in, never from anything the browser sends;
 * - the catalog, from the platform's own bundle (<base>/api/catalog): only that
 *   platform's pages, sections and files (lib/catalog-types.ts).
 *
 * Both answers are checked before use. Neither ever carries a token or a key.
 */
import type { Catalog } from '@/lib/catalog-types';

/** Must match `basePath` in next.config.mjs. */
export const BASE_PATH = '/kb';

export interface KbUser {
  readonly id: string;
  readonly name?: string;
  readonly email?: string;
  readonly role?: string;
}

export interface KbSession {
  readonly platform: { readonly id: string; readonly name: string };
  readonly user: KbUser;
  readonly bundle: { readonly id: string; readonly title: string };
  readonly access: { readonly status: string; readonly expires_at: string };
  /**
   * 'platform': the platform signs every request in (the KB served inside it), so its
   * login is the only check: no KB session times, no KB sign-out. 'kb': a session the
   * KB keeps itself, from a launch link. 'account': the KB's own sign-in form.
   */
  readonly signedInBy: 'platform' | 'kb' | 'account';
}

export type SignedOutReason = 'no-session';

export type KbState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'signed-out'; readonly reason: SignedOutReason }
  | { readonly kind: 'error'; readonly message: string }
  | { readonly kind: 'ready'; readonly session: KbSession; readonly catalog: Catalog };

const isText = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const isObject = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const optionalText = (v: unknown) => v === undefined || isText(v);

export function parseSession(raw: unknown): KbSession {
  if (!isObject(raw) || !isObject(raw.platform) || !isObject(raw.user) || !isObject(raw.bundle) || !isObject(raw.access)) {
    throw new Error('The knowledge base sent an unexpected answer');
  }
  const { platform, user, bundle, access } = raw;
  const valid = isText(platform.id) && isText(platform.name) && isText(user.id)
    && optionalText(user.name) && optionalText(user.email) && optionalText(user.role)
    && isText(bundle.id) && isText(bundle.title) && isText(access.status) && isText(access.expires_at);
  if (!valid) throw new Error('The knowledge base sent an unexpected answer');
  const signedInBy = raw.signed_in_by === 'platform' || raw.signed_in_by === 'account' ? raw.signed_in_by : 'kb';
  return { platform, user, bundle, access, signedInBy } as unknown as KbSession;
}

export function parseCatalogResponse(raw: unknown): Catalog {
  const lists = ['roots', 'sections', 'pages', 'resources'] as const;
  if (!isObject(raw) || raw.version !== 1 || lists.some((k) => !Array.isArray(raw[k]))) {
    throw new Error('The documentation catalog could not be read');
  }
  return raw as unknown as Catalog;
}

/** 401 and 403 mean "not signed in"; 404 means the page is served without the KB gateway (e.g. `next dev`). */
const SIGNED_OUT = new Set([401, 403, 404]);

export async function loadKb(signal?: AbortSignal): Promise<KbState> {
  const init: RequestInit = { credentials: 'same-origin', cache: 'no-store', signal };
  const sessionRes = await fetch(`${BASE_PATH}/api/v1/session/`, { ...init, redirect: 'manual' });
  // Inside the platform, a logged-out request is redirected to the platform's login.
  if (sessionRes.type === 'opaqueredirect' || SIGNED_OUT.has(sessionRes.status)) return { kind: 'signed-out', reason: 'no-session' };
  if (!sessionRes.ok) return { kind: 'error', message: `The knowledge base answered ${sessionRes.status}. Try again in a moment.` };
  const session = parseSession(await sessionRes.json());

  const catalogRes = await fetch(`${BASE_PATH}/api/catalog`, init);
  if (!catalogRes.ok) return { kind: 'error', message: 'Your documentation could not be loaded. Try again in a moment.' };
  return { kind: 'ready', session, catalog: parseCatalogResponse(await catalogRes.json()) };
}

/** How the reader is signed in, in words: a KB account is the KB's own login, not the platform's. */
export function signedInLabel(s: KbSession): string {
  return s.signedInBy === 'account' ? 'Signed in with a Knowledge Base account' : `Signed in through ${s.platform.name}`;
}

/**
 * Ends a session the KB keeps itself (its sign-in form or a launch link) and shows the
 * sign-in page. Inside a platform the platform's login is the session: not offered there.
 */
export async function signOutOfKb(): Promise<void> {
  try {
    await fetch(`${BASE_PATH}/api/v1/auth/logout/`, { method: 'POST', credentials: 'same-origin', cache: 'no-store' });
  } catch {
    // KB unreachable: the sign-in page asks for the session again and shows what it finds.
  }
  window.location.replace(`${BASE_PATH}/?signed-out`);
}
