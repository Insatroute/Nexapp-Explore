/**
 * A map whose entries expire, with a hard size limit. Holds logged-out token ids
 * and one-time launch codes.
 *
 * When full of entries that are still live it refuses new ones rather than growing.
 */
export class ExpiringMap<V> {
  readonly #entries = new Map<string, { value: V; expiresAt: number }>();
  readonly #maxEntries: number;

  constructor(maxEntries = 100_000) {
    this.#maxEntries = maxEntries;
  }

  get size(): number {
    return this.#entries.size;
  }

  set(key: string, value: V, expiresAt: number, now: number): void {
    if (!this.#entries.has(key) && this.#entries.size >= this.#maxEntries) {
      this.sweep(now);
      if (this.#entries.size >= this.#maxEntries) throw new Error('ExpiringMap is full');
    }
    this.#entries.set(key, { value, expiresAt });
  }

  get(key: string, now: number): V | undefined {
    const entry = this.#entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= now) {
      this.#entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  has(key: string, now: number): boolean {
    return this.get(key, now) !== undefined;
  }

  /** Returns the value and removes it, so it can be used only once. */
  take(key: string, now: number): V | undefined {
    const value = this.get(key, now);
    this.#entries.delete(key);
    return value;
  }

  sweep(now: number): void {
    for (const [key, entry] of this.#entries) if (entry.expiresAt <= now) this.#entries.delete(key);
  }
}
