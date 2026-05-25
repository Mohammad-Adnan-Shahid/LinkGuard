import { LRUCache } from "lru-cache";

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

const WINDOW_MS = 60 * 1000;

const cache = new LRUCache<string, RateLimitEntry>({
  max: 10000,
  ttl: WINDOW_MS * 2,
});

export function isRateLimited(key: string, maxPerMin?: number): boolean {
  const limit = maxPerMin ?? (Number(process.env.RATE_LIMIT_PER_MINUTE) || 10);
  const now = Date.now();

  const existing = cache.get(key);

  if (!existing) {
    cache.set(key, { count: 1, windowStart: now });
    return false;
  }

  if (now - existing.windowStart > WINDOW_MS) {
    cache.set(key, { count: 1, windowStart: now });
    return false;
  }

  if (existing.count >= limit) {
    return true;
  }

  existing.count += 1;
  cache.set(key, existing);
  return false;
}
