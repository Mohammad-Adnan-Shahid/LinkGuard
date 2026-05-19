
interface RateLimitEntry {
  count: number;
  startTime: number;
}

const store = new Map<string, RateLimitEntry>();
const WINDOW_MS = 60 * 1000; // 1 minute

/**
 * Check if a key (ip or ip:route) is rate-limited.
 * @param key       Unique key (e.g. IP address, or "login:1.2.3.4")
 * @param maxPerMin Optional override for max requests per minute (defaults to env var)
 */
export function isRateLimited(
  key: string,
  maxPerMin?: number
): boolean {
  const limit = maxPerMin ?? (Number(process.env.RATE_LIMIT_PER_MINUTE) || 10);
  const now = Date.now();

  const entry = store.get(key);

  if (!entry) {
    store.set(key, { count: 1, startTime: now });
    return false;
  }

  if (now - entry.startTime > WINDOW_MS) {
    store.set(key, { count: 1, startTime: now });
    return false;
  }

  if (entry.count >= limit) {
    return true;
  }

  entry.count += 1;
  return false;
}
