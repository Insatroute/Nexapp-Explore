import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stillSignedIn } from '../../components/home/session-check.ts';

const answer = (init: { status?: number; type?: ResponseType }) =>
  (async () => ({ status: init.status ?? 0, type: init.type ?? 'basic', ok: (init.status ?? 0) >= 200 && (init.status ?? 0) < 300 }) as Response) as typeof fetch;

describe('is the reader still signed in to their platform?', () => {
  it('yes while the session answers', async () => {
    assert.equal(await stillSignedIn(answer({ status: 200 })), 'yes');
  });

  it('no once the platform sends them to its login (logged out of the Controller)', async () => {
    assert.equal(await stillSignedIn(answer({ type: 'opaqueredirect' })), 'no');
  });

  it('no when the KB itself has no session', async () => {
    for (const status of [401, 403]) assert.equal(await stillSignedIn(answer({ status })), 'no', String(status));
  });

  it('unknown on a network failure or a server error: never hides the page for those', async () => {
    const offline = (async () => { throw new TypeError('Failed to fetch'); }) as typeof fetch;
    assert.equal(await stillSignedIn(offline), 'unknown');
    assert.equal(await stillSignedIn(answer({ status: 502 })), 'unknown');
  });

  it('asks without following redirects and without caching', async () => {
    let seen: RequestInit | undefined;
    let url = '';
    const spy = (async (u: string, init?: RequestInit) => { url = u; seen = init; return { status: 200, type: 'basic', ok: true } as Response; }) as typeof fetch;
    await stillSignedIn(spy);
    assert.equal(url, '/kb/api/v1/session/');
    assert.equal(seen?.redirect, 'manual');
    assert.equal(seen?.cache, 'no-store');
  });
});
