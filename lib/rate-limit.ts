/**
 * Rate limiting for the public endpoints.
 *
 * - `rateLimit` is the original in-memory fixed window used by cheap,
 *   stateless endpoints. It is a courtesy limit per process.
 * - `checkLimits` and `acquireConcurrencySlot` use a shared Upstash Redis REST
 *   store when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set,
 *   so the AI limits hold across serverless instances. Without those variables
 *   (or if the store is unreachable) they fall back to the in-memory window for
 *   a short period instead of failing the assistant.
 *
 * On Vercel the edge WAF rate limit and the provider account limits apply
 * independently of both stores.
 */
type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const inflight = new Map<string, number>();
const SHARED_TIMEOUT_MS = 800;
const SHARED_RETRY_AFTER_FAILURE_MS = 30_000;
let sharedUnavailableUntil = 0;

type UpstashConfig = { url: string; token: string };

function upstashConfig(): UpstashConfig | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  // Never send the token to a non-HTTPS endpoint.
  if (!/^https:\/\/[^\s]+$/i.test(url)) return null;
  return { url: url.replace(/\/$/, ""), token };
}

/** True when a cross-instance store is configured. Never exposes its credentials. */
export function sharedLimiterConfigured(): boolean {
  return upstashConfig() !== null;
}

/** Test helper: clears every in-memory bucket, slot and failure cache. */
export function resetRateLimits() {
  buckets.clear();
  inflight.clear();
  sharedUnavailableUntil = 0;
}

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

export type WindowSpec = { key: string; limit: number; windowMs: number };
export type WindowState = {
  ok: boolean;
  remaining: number;
  resetAt: number;
  limit: number;
  shared: boolean;
};

const CHECK_WINDOWS_SCRIPT = `
local results = {}
for i = 1, #KEYS do
  local current = redis.call('INCR', KEYS[i])
  if current == 1 then
    redis.call('PEXPIRE', KEYS[i], ARGV[i])
  end
  local ttl = redis.call('PTTL', KEYS[i])
  results[i] = {current, ttl}
end
return results
`;

const ACQUIRE_SLOT_SCRIPT = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
return current
`;

const RELEASE_SLOT_SCRIPT = `
local value = tonumber(redis.call('GET', KEYS[1]) or '0')
if value > 0 then
  return redis.call('DECR', KEYS[1])
end
return 0
`;

async function redisEval<T>(config: UpstashConfig, script: string, keys: string[], args: string[]): Promise<T> {
  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      authorization: `Bearer ${config.token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(["EVAL", script, String(keys.length), ...keys, ...args]),
    signal: AbortSignal.timeout(SHARED_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`redis_${response.status}`);
  const payload = (await response.json()) as { result?: T; error?: string };
  if (payload.error !== undefined || payload.result === undefined) throw new Error("redis_error");
  return payload.result;
}

/**
 * Count every window in one round trip. If the shared store is configured it
 * is authoritative for all windows; on error or without configuration the
 * in-memory limiter is used and the result reports `shared: false`.
 */
export async function checkLimits(specs: WindowSpec[]): Promise<WindowState[]> {
  if (specs.length === 0) return [];
  const config = upstashConfig();
  if (config && Date.now() >= sharedUnavailableUntil) {
    try {
      const keys = specs.map((spec) => `devdocx:rl:${spec.key}`);
      const raw = await redisEval<[number, number][]>(
        config,
        CHECK_WINDOWS_SCRIPT,
        keys,
        specs.map((spec) => String(spec.windowMs)),
      );
      if (!Array.isArray(raw) || raw.length !== specs.length) throw new Error("redis_bad_shape");
      const now = Date.now();
      const states = specs.map((spec, index) => {
        const entry = raw[index];
        const count = Number(entry?.[0]);
        const ttl = Number(entry?.[1]);
        if (!Number.isFinite(count) || !Number.isFinite(ttl)) throw new Error("redis_bad_shape");
        return {
          ok: count <= spec.limit,
          remaining: Math.max(0, spec.limit - count),
          resetAt: now + Math.max(0, ttl),
          limit: spec.limit,
          shared: true,
        };
      });
      return states;
    } catch {
      sharedUnavailableUntil = Date.now() + SHARED_RETRY_AFTER_FAILURE_MS;
    }
  }
  return specs.map((spec) => {
    const result = rateLimit(`devdocx:rl:${spec.key}`, spec.limit, spec.windowMs);
    return { ...result, limit: spec.limit, shared: false };
  });
}

export type ConcurrencySlot = { ok: boolean; shared: boolean; release: () => Promise<void> };

/**
 * Limit simultaneous upstream streams. The shared counter carries a short TTL,
 * so a crashed instance cannot hold a slot forever.
 */
export async function acquireConcurrencySlot(
  key: string,
  limit: number,
  ttlMs = 45_000,
): Promise<ConcurrencySlot> {
  const config = upstashConfig();
  if (config && Date.now() >= sharedUnavailableUntil) {
    const redisKey = `devdocx:lock:${key}`;
    try {
      const count = Number(await redisEval<number>(config, ACQUIRE_SLOT_SCRIPT, [redisKey], [String(ttlMs)]));
      if (!Number.isFinite(count)) throw new Error("redis_bad_shape");
      if (count > limit) {
        await redisEval<number>(config, RELEASE_SLOT_SCRIPT, [redisKey], []).catch(() => undefined);
        return { ok: false, shared: true, release: async () => {} };
      }
      let released = false;
      return {
        ok: true,
        shared: true,
        release: async () => {
          if (released) return;
          released = true;
          try {
            await redisEval<number>(config, RELEASE_SLOT_SCRIPT, [redisKey], []);
          } catch {
            // The TTL clears a slot that could not be released.
          }
        },
      };
    } catch {
      sharedUnavailableUntil = Date.now() + SHARED_RETRY_AFTER_FAILURE_MS;
    }
  }
  const memoryKey = `devdocx:lock:${key}`;
  const current = (inflight.get(memoryKey) ?? 0) + 1;
  if (current > limit) {
    return { ok: false, shared: false, release: async () => {} };
  }
  inflight.set(memoryKey, current);
  let released = false;
  return {
    ok: true,
    shared: false,
    release: async () => {
      if (released) return;
      released = true;
      const left = (inflight.get(memoryKey) ?? 1) - 1;
      if (left <= 0) inflight.delete(memoryKey);
      else inflight.set(memoryKey, left);
    },
  };
}
