/**
 * Simple in-memory sliding-window rate limiter for public form APIs.
 *
 * Suitable for a single serverless instance (per-instance limiting). For
 * strict global limits swap the store for Redis/Upstash later — the call
 * sites won't change.
 */

interface Bucket {
  timestamps: number[];
}

const store = new Map<string, Bucket>();

// Periodically drop stale keys so the map doesn't grow unbounded.
const SWEEP_INTERVAL = 10 * 60 * 1000;
let lastSweep = Date.now();

function sweep(windowMs: number) {
  const now = Date.now();
  if (now - lastSweep < SWEEP_INTERVAL) return;
  lastSweep = now;
  for (const [key, bucket] of store) {
    bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);
    if (bucket.timestamps.length === 0) store.delete(key);
  }
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  /** Milliseconds until the oldest hit leaves the window (0 when allowed). */
  retryAfterMs: number;
}

/**
 * Check & record a hit for `key`. Default policy: 5 requests per minute.
 */
export function rateLimit(
  key: string,
  limit = 5,
  windowMs = 60_000
): RateLimitResult {
  sweep(windowMs);
  const now = Date.now();
  const bucket = store.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= limit) {
    store.set(key, bucket);
    return {
      success: false,
      remaining: 0,
      retryAfterMs: windowMs - (now - bucket.timestamps[0]),
    };
  }

  bucket.timestamps.push(now);
  store.set(key, bucket);
  return {
    success: true,
    remaining: limit - bucket.timestamps.length,
    retryAfterMs: 0,
  };
}

/** Best-effort client IP extraction from request headers (Vercel/proxies). */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}
