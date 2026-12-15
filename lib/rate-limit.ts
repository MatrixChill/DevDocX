/**
 * Minimal fixed-window rate limiter for AI endpoints.
 *
 * In-memory and per-instance: it raises the cost of casual abuse, it does not
 * replace a shared store in a multi-instance deployment. Documented as such in
 * docs/architecture.md rather than presented as production-grade.
 */
type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  // Every route calls this, so the map cannot grow without bound when many
  // distinct client keys exist (TRUST_PROXY=1 behind a real proxy).
  pruneBuckets(now);
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const bucket = { count: 1, resetAt: now + windowMs };
    buckets.set(key, bucket);
    return { ok: true, remaining: limit - 1, resetAt: bucket.resetAt };
  }

  if (existing.count >= limit) {
    return { ok: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return { ok: true, remaining: limit - existing.count, resetAt: existing.resetAt };
}

/**
 * The forwarding headers are written by the client unless a reverse proxy
 * overwrites them. Trusting them by default let one caller mint a new bucket
 * per request. `TRUST_PROXY=1` is only correct behind a proxy that replaces the
 * header; without it every request shares one bucket, so spoofing cannot raise
 * the limit.
 */
export function clientKey(request: Request): string {
  if (process.env.TRUST_PROXY !== "1") return "direct";
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

/** Keeps the map from growing without bound in long-lived processes. */
export function pruneBuckets(now = Date.now()) {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}
