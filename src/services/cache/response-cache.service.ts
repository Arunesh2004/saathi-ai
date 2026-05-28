/**
 * Response Cache Service
 * 
 * Implements a lightweight in-memory cache for deterministic lookups.
 * Reduces vector search overhead for common scheme queries and educational transitions.
 */
export class ResponseCacheService {
  private static cache = new Map<string, { data: unknown; expiry: number }>();
  private static readonly TTL_MS = 1000 * 60 * 15; // 15 minutes TTL

  static get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return null;
    }
    return entry.data as T;
  }

  static set(key: string, data: unknown): void {
    this.cache.set(key, {
      data,
      expiry: Date.now() + this.TTL_MS,
    });
  }

  static generateKey(domain: string, identifier: string): string {
    return `${domain}::${identifier}`.toLowerCase();
  }
}
