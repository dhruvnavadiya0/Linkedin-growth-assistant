import { NextResponse, type NextRequest } from 'next/server';

const windowStore = new Map<string, number[]>();
const MAX_TRACKED_KEYS = 500;

function pruneExpired(now: number, windowMs: number) {
  if (windowStore.size <= MAX_TRACKED_KEYS) return;
  for (const [k, list] of windowStore.entries()) {
    const active = list.filter((t) => now - t < windowMs);
    if (active.length === 0) {
      windowStore.delete(k);
    } else {
      windowStore.set(k, active);
    }
  }
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'local';
}

/**
 * Sliding-window in-memory rate limiter for server-side AI routes.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 60_000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  pruneExpired(now, windowMs);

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

/**
 * Enforces both per-client-IP and global per-instance rate limits on AI endpoints
 * to protect Gemini API quotas. Returns a 429 NextResponse if blocked, else null.
 */
export function enforceAiRateLimit(
  request: NextRequest,
  workspaceId: string
): NextResponse | null {
  const ip = getClientIp(request);

  // Per-visitor limit: 8 AI generations per minute per IP+workspace
  const clientLimit = checkRateLimit(`ai:${workspaceId}:${ip}`, 8, 60_000);
  if (!clientLimit.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Please wait ${clientLimit.retryAfterSeconds}s and try again.` },
      { status: 429, headers: { 'Retry-After': String(clientLimit.retryAfterSeconds) } }
    );
  }

  // Global per-instance safety cap: 30 AI generations per minute across all visitors
  const globalLimit = checkRateLimit('ai:global', 30, 60_000);
  if (!globalLimit.allowed) {
    return NextResponse.json(
      { error: `AI service is busy. Please wait ${globalLimit.retryAfterSeconds}s and try again.` },
      { status: 429, headers: { 'Retry-After': String(globalLimit.retryAfterSeconds) } }
    );
  }

  return null;
}
