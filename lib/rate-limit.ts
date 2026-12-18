/**
 * Rate limiting for the public endpoints.
 *
 * - `rateLimit` is the original in-memory fixed window used by cheap,
 *   stateless endpoints. It is a courtesy limit per process.
 * - `checkLimits` and `acquireConcurrencySlot` use a shared Upstash Redis REST
 *   store when `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` or the Vercel
 *   Marketplace pair `KV_REST_API_URL`/`KV_REST_API_TOKEN` is set, so the AI
 *   limits hold across serverless instances.
 *
 * When the shared store is configured it is authoritative. If it is slow,
 * unreachable or returns an invalid response, the call fails closed: the
 * assistant must use the deterministic local fallback instead of spending the
 * provider key on a quota that cannot be enforced across instances. Process
 * memory is used only when no shared store is configured (local development)
 * or for endpoints that never call the AI provider.
 *
 * `checkLimits` checks every window before incrementing any of them, so a
 * rejected request never consumes the daily request or token budget. A window
 * has a counter and an optional cost (the token estimate for token budgets).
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
  // Direct Upstash variables first, then the names injected by the Vercel
  // Marketplace Upstash for Redis integration. Both values always come from
  // the same pair, never mixed across databases.
  const pairs = [
    { url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN },
    { url: process.env.KV_REST_API_URL, token: process.env.KV_REST_API_TOKEN },
  ];
  for (const pair of pairs) {
    const url = pair.url?.trim();
    const token = pair.token?.trim();
    if (!url || !token) continue;
    // Never send the token to a non-HTTPS endpoint.
    if (!/^https:\/\/[^\s]+$/i.test(url)) return null;
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

/** True when a cross-instance store is configured. Never exposes its credentials. */
export function sharedLimiterConfigured(): boolean {
  return upstashConfig() !== null;
}

/**
 * In Vercel Production the shared store is mandatory for the AI assistant:
 * without it, different instances could each spend the full global budget.
 */
export function sharedLimiterRequired(): boolean {
  return process.env.VERCEL_ENV === "production";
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

export type WindowSpec = { key: string; limit: number; windowMs: number; cost?: number };
export type WindowState = {
  ok: boolean;
  remaining: number;
  resetAt: number;
  limit: number;
  shared: boolean;
  /** True when the shared store could not confirm the quota; callers must fail closed. */
  unavailable: boolean;
};

/**
 * Atomically check every window first and only increment when all pass.
 * ARGV: limits[1..n], windowMs[n+1..2n], costs[2n+1..3n].
 * Each window returns its own pass/fail flag so a rejected cost reservation
 * identifies the blocking window; when any window fails, nothing is incremented.
 */
const CHECK_WINDOWS_SCRIPT = `
local n = #KEYS
local allAllowed = 1
local results = {}
for i = 1, n do
  local current = tonumber(redis.call('GET', KEYS[i]) or '0')
  local limit = tonumber(ARGV[i])
  local cost = tonumber(ARGV[2 * n + i])
  local ttl = redis.call('PTTL', KEYS[i])
  local windowOk = 0
  if current + cost <= limit then
    windowOk = 1
  else
    allAllowed = 0
  end
  results[i] = {current, ttl, windowOk}
end
if allAllowed == 1 then
  for i = 1, n do
    local window = tonumber(ARGV[n + i])
    local cost = tonumber(ARGV[2 * n + i])
    local current = redis.call('INCRBY', KEYS[i], cost)
    local ttl = redis.call('PTTL', KEYS[i])
    if current == cost or ttl < 0 then
      redis.call('PEXPIRE', KEYS[i], window)
      ttl = window
    end
    results[i] = {current, ttl, 1}
  end
end
return results
`;

/** Atomically acquire one of `limit` slots; returns 0 when full. */
const ACQUIRE_SLOT_SCRIPT = `
local limit = tonumber(ARGV[2])
local current = tonumber(redis.call('GET', KEYS[1]) or '0')
if current >= limit then
  return 0
end
current = redis.call('INCR', KEYS[1])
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

function specCost(spec: WindowSpec): number {
  return Math.max(1, Math.ceil(spec.cost ?? 1));
}

function markSharedUnavailable(now = Date.now()) {
  sharedUnavailableUntil = now + SHARED_RETRY_AFTER_FAILURE_MS;
  return sharedUnavailableUntil;
}

function unavailableWindows(specs: WindowSpec[], resetAt: number): WindowState[] {
  return specs.map((spec) => ({
    ok: false,
    remaining: 0,
    resetAt,
    limit: spec.limit,
    shared: false,
    unavailable: true,
  }));
}

/** In-memory equivalent of the atomic script, with the same check-first rule. */
function checkMemoryWindows(specs: WindowSpec[]): WindowState[] {
  const now = Date.now();
  pruneBuckets(now);
  const entries = specs.map((spec) => {
    const key = `devdocx:rl:${spec.key}`;
    const existing = buckets.get(key);
    const active = existing && existing.resetAt > now ? existing : null;
    return {
      spec,
      key,
      count: active?.count ?? 0,
      resetAt: active?.resetAt ?? now + spec.windowMs,
      cost: specCost(spec),
    };
  });
  const allowed = entries.every((entry) => entry.count + entry.cost <= entry.spec.limit);
  return entries.map((entry) => {
    if (allowed) {
      const nextCount = entry.count + entry.cost;
      buckets.set(entry.key, { count: nextCount, resetAt: entry.resetAt });
      return {
        ok: true,
        remaining: Math.max(0, entry.spec.limit - nextCount),
        resetAt: entry.resetAt,
        limit: entry.spec.limit,
        shared: false,
        unavailable: false,
      };
    }
    return {
      ok: entry.count + entry.cost <= entry.spec.limit,
      remaining: Math.max(0, entry.spec.limit - entry.count),
      resetAt: entry.resetAt,
      limit: entry.spec.limit,
      shared: false,
      unavailable: false,
    };
  });
}

/**
 * Check every window in one atomic round trip. If the shared store is
 * configured it is authoritative for all windows. On timeout, transport error
 * or an invalid response the result is marked `unavailable` and no memory
 * fallback is allowed: the caller must serve the deterministic local answer.
 * Without a configured store (local development) the in-memory limiter is used.
 */
export async function checkLimits(specs: WindowSpec[]): Promise<WindowState[]> {
  if (specs.length === 0) return [];
  const config = upstashConfig();
  if (config) {
    if (Date.now() < sharedUnavailableUntil) {
      return unavailableWindows(specs, sharedUnavailableUntil);
    }
    try {
      const keys = specs.map((spec) => `devdocx:rl:${spec.key}`);
      const raw = await redisEval<[number, number, number][]>(
        config,
        CHECK_WINDOWS_SCRIPT,
        keys,
        [
          ...specs.map((spec) => String(spec.limit)),
          ...specs.map((spec) => String(spec.windowMs)),
          ...specs.map((spec) => String(specCost(spec))),
        ],
      );
      if (!Array.isArray(raw) || raw.length !== specs.length) throw new Error("redis_bad_shape");
      const now = Date.now();
      const states = specs.map((spec, index) => {
        const entry = raw[index];
        const count = Number(entry?.[0]);
        const ttl = Number(entry?.[1]);
        const allowed = Number(entry?.[2]);
        if (!Number.isFinite(count) || !Number.isFinite(ttl) || !Number.isFinite(allowed)) {
          throw new Error("redis_bad_shape");
        }
        return {
          ok: allowed === 1,
          remaining: Math.max(0, spec.limit - count),
          resetAt: now + Math.max(0, ttl),
          limit: spec.limit,
          shared: true,
          unavailable: false,
        };
      });
      return states;
    } catch {
      return unavailableWindows(specs, markSharedUnavailable());
    }
  }
  return checkMemoryWindows(specs);
}

export type ConcurrencySlot = {
  ok: boolean;
  shared: boolean;
  unavailable?: boolean;
  release: () => Promise<void>;
};

/**
 * Limit simultaneous upstream streams. The shared counter is acquired
 * atomically with the limit check and carries a short TTL, so a crashed
 * instance cannot hold a slot forever. When the shared store is configured and
 * cannot be reached, the slot is denied (`unavailable: true`) instead of
 * falling back to a per-instance counter.
 */
export async function acquireConcurrencySlot(
  key: string,
  limit: number,
  ttlMs = 45_000,
): Promise<ConcurrencySlot> {
  const config = upstashConfig();
  if (config) {
    if (Date.now() < sharedUnavailableUntil) {
      return { ok: false, shared: false, unavailable: true, release: async () => {} };
    }
    const redisKey = `devdocx:lock:${key}`;
    try {
      const count = Number(
        await redisEval<number>(config, ACQUIRE_SLOT_SCRIPT, [redisKey], [String(ttlMs), String(limit)]),
      );
      if (!Number.isFinite(count)) throw new Error("redis_bad_shape");
      if (count <= 0) {
        return { ok: false, shared: true, unavailable: false, release: async () => {} };
      }
      let released = false;
      return {
        ok: true,
        shared: true,
        unavailable: false,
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
      markSharedUnavailable();
      return { ok: false, shared: false, unavailable: true, release: async () => {} };
    }
  }
  const memoryKey = `devdocx:lock:${key}`;
  const current = (inflight.get(memoryKey) ?? 0) + 1;
  if (current > limit) {
    return { ok: false, shared: false, unavailable: false, release: async () => {} };
  }
  inflight.set(memoryKey, current);
  let released = false;
  return {
    ok: true,
    shared: false,
    unavailable: false,
    release: async () => {
      if (released) return;
      released = true;
      const left = (inflight.get(memoryKey) ?? 1) - 1;
      if (left <= 0) inflight.delete(memoryKey);
      else inflight.set(memoryKey, left);
    },
  };
}
