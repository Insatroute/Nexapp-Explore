/** Token-bucket rate limiting, in memory, per key (an IP address, a key prefix, a token id). */

export interface Limit {
  /** Requests allowed in a burst. */
  readonly capacity: number;
  /** Requests regained per second. */
  readonly perSecond: number;
}

export interface Verdict {
  readonly ok: boolean;
  /** When refused: seconds until one more request is allowed. */
  readonly retryAfterSeconds: number;
}

export class RateLimiter {
  readonly #limit: Limit;
  readonly #maxKeys: number;
  readonly #buckets = new Map<string, { tokens: number; at: number }>();

  constructor(limit: Limit, maxKeys = 50_000) {
    this.#limit = limit;
    this.#maxKeys = maxKeys;
  }

  get size(): number {
    return this.#buckets.size;
  }

  take(key: string, now: number): Verdict {
    const { capacity, perSecond } = this.#limit;
    const bucket = this.#buckets.get(key) ?? { tokens: capacity, at: now };
    const tokens = Math.min(capacity, bucket.tokens + ((now - bucket.at) / 1000) * perSecond);
    const ok = tokens >= 1;
    this.#buckets.delete(key); // re-insert so the map stays ordered by last use
    this.#buckets.set(key, { tokens: ok ? tokens - 1 : tokens, at: now });
    this.#trim();
    return { ok, retryAfterSeconds: ok ? 0 : Math.ceil((1 - tokens) / perSecond) };
  }

  #trim(): void {
    // Forget the least recently used buckets; a forgotten bucket starts full again.
    for (const key of this.#buckets.keys()) {
      if (this.#buckets.size <= this.#maxKeys) break;
      this.#buckets.delete(key);
    }
  }
}
