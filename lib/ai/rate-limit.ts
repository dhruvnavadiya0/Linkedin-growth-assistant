const windowStore = new Map<string, number[]>();

/**
 * Simple sliding-window in-memory rate limiter for server-side AI routes.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 12,
  windowMs = 60_000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const timestamps = (windowStore.get(key) ?? []).filter((t) => now - t < windowMs);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    windowStore.set(key, timestamps);
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  windowStore.set(key, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}
