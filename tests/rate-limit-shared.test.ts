import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Isolated shared-limiter tests. A small in-process fake of the Upstash REST
 * EVAL protocol keeps every simulation local: no real Redis, no Groq key and
 * no provider quota is consumed. Fresh module imports represent separate
 * serverless instances because each has its own memory buckets and circuit.
 */

type Entry = { value: number; expiresAt: number | null };
type Mode = "ok" | "error" | "hang" | "invalid";

function createFakeRedis() {
  const store = new Map<string, Entry>();
  const calls: string[][] = [];
  let mode: Mode = "ok";
  const clock = () => Date.now();

  function get(key: string): Entry | null {
    const entry = store.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && entry.expiresAt <= clock()) {
      store.delete(key);
      return null;
    }
    return entry;
  }

  function pttl(key: string): number {
    const entry = get(key);
    if (!entry) return -2;
    if (entry.expiresAt === null) return -1;
    return Math.max(0, entry.expiresAt - clock());
  }

  function runScript(script: string, keys: string[], args: string[]): unknown {
    if (script.includes("DECR")) {
      const entry = get(keys[0] ?? "");
      const value = Number(entry?.value ?? 0);
      if (value <= 0) return 0;
      entry!.value = value - 1;
      return value - 1;
    }
    if (script.includes("PTTL")) {
      const n = keys.length;
      const limits = args.slice(0, n).map(Number);
      const windows = args.slice(n, 2 * n).map(Number);
      const costs = args.slice(2 * n, 3 * n).map(Number);
      const results: [number, number, number][] = [];
      let allAllowed = true;
      for (let index = 0; index < n; index += 1) {
        const entry = get(keys[index] ?? "");
        const current = entry?.value ?? 0;
        const windowOk = current + (costs[index] ?? 1) <= (limits[index] ?? 0) ? 1 : 0;
        if (windowOk === 0) allAllowed = false;
        results.push([current, pttl(keys[index] ?? ""), windowOk]);
      }
      if (allAllowed) {
        for (let index = 0; index < n; index += 1) {
          const key = keys[index] ?? "";
          let entry = get(key);
          if (!entry) {
            entry = { value: 0, expiresAt: null };
            store.set(key, entry);
          }
          entry.value += costs[index] ?? 1;
          let ttl = pttl(key);
          if (entry.value === (costs[index] ?? 1) || ttl < 0) {
            entry.expiresAt = clock() + (windows[index] ?? 0);
            ttl = windows[index] ?? 0;
          }
          results[index] = [entry.value, ttl, 1];
        }
      }
      return results;
    }
    // Concurrency slot acquisition.
    const ttl = Number(args[0]);
    const limit = Number(args[1]);
    const key = keys[0] ?? "";
    const entry = get(key);
    let current = entry?.value ?? 0;
    if (current >= limit) return 0;
    current += 1;
    if (!entry) store.set(key, { value: current, expiresAt: clock() + ttl });
    else entry.value = current;
    return current;
  }

  const fetchMock = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as string[];
    calls.push(body);
    if (mode === "error") return new Response("unavailable", { status: 503 });
    if (mode === "invalid") {
      return new Response(JSON.stringify({ result: "not-a-list" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (mode === "hang") {
      return await new Promise<Response>((_resolve, reject) => {
        const signal = init?.signal;
        const abort = () => reject(new DOMException("Aborted", "AbortError"));
        if (signal?.aborted) abort();
        signal?.addEventListener("abort", abort, { once: true });
      });
    }
    const [command, script, keyCount, ...rest] = body;
    if (command !== "EVAL") return new Response("bad command", { status: 400 });
    const count = Number(keyCount);
    const keys = rest.slice(0, count);
    const args = rest.slice(count);
    return new Response(JSON.stringify({ result: runScript(String(script), keys, args) }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  });

  return {
    fetchMock,
    store,
    calls,
    setMode: (next: Mode) => {
      mode = next;
    },
  };
}

async function freshLimiter() {
  vi.resetModules();
  return await import("@/lib/rate-limit");
}

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
  delete process.env.VERCEL_ENV;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("shared limiter fail-closed behaviour", () => {
  it("does not allow either of two instances to use the provider while Redis is down", async () => {
    const redis = createFakeRedis();
    redis.setMode("error");
    vi.stubGlobal("fetch", redis.fetchMock);
    const instanceA = await freshLimiter();
    const instanceB = await freshLimiter();

    const first = await instanceA.checkLimits([{ key: "chat:minute", limit: 2, windowMs: 60_000 }]);
    const second = await instanceB.checkLimits([{ key: "chat:minute", limit: 2, windowMs: 60_000 }]);
    expect(first[0]).toMatchObject({ ok: false, unavailable: true, shared: false });
    expect(second[0]).toMatchObject({ ok: false, unavailable: true, shared: false });

    // The failing call opened each instance's circuit, so a second call does not
    // retry immediately and still cannot fall back to process memory.
    const repeated = await instanceA.checkLimits([{ key: "chat:minute", limit: 2, windowMs: 60_000 }]);
    expect(repeated[0]).toMatchObject({ ok: false, unavailable: true });
    expect(redis.fetchMock).toHaveBeenCalledTimes(2);
    expect(redis.store.size).toBe(0);
  });

  it("blocks the reported third request after a Redis blip instead of letting a fresh instance answer", async () => {
    const redis = createFakeRedis();
    vi.stubGlobal("fetch", redis.fetchMock);
    const instanceA = await freshLimiter();
    const specs = [{ key: "chat:minute", limit: 2, windowMs: 60_000 }];

    // The two accepted requests increment Upstash.
    expect((await instanceA.checkLimits(specs))[0]?.ok).toBe(true);
    expect((await instanceA.checkLimits(specs))[0]?.ok).toBe(true);
    expect(redis.store.get("devdocx:rl:chat:minute")?.value).toBe(2);

    // Redis fails before the third request, which lands on a fresh instance.
    // The old code fell back to an empty process-local bucket and returned 200
    // while Upstash still said 2. The fixed code denies provider access.
    redis.setMode("error");
    const instanceB = await freshLimiter();
    const third = await instanceB.checkLimits(specs);
    expect(third[0]).toMatchObject({ ok: false, unavailable: true });
    expect(redis.store.get("devdocx:rl:chat:minute")?.value).toBe(2);
  });

  it("denies a concurrency slot when the shared store is unreachable", async () => {
    const redis = createFakeRedis();
    redis.setMode("error");
    vi.stubGlobal("fetch", redis.fetchMock);
    const instance = await freshLimiter();
    const slot = await instance.acquireConcurrencySlot("chat:inflight", 2);
    expect(slot).toMatchObject({ ok: false, unavailable: true });
  });

  it("times out a slow shared call and fails closed within the bound", async () => {
    const redis = createFakeRedis();
    redis.setMode("hang");
    vi.stubGlobal("fetch", redis.fetchMock);
    const instance = await freshLimiter();
    const started = Date.now();
    const states = await instance.checkLimits([{ key: "chat:minute", limit: 2, windowMs: 60_000 }]);
    const elapsed = Date.now() - started;
    expect(states[0]).toMatchObject({ ok: false, unavailable: true });
    expect(elapsed).toBeGreaterThanOrEqual(700);
    expect(elapsed).toBeLessThan(2_000);
    expect(redis.calls).toHaveLength(1);
  });

  it("recovers after the failure cooldown and enforces the shared limit again", async () => {
    let now = 1_800_000_000_000;
    const clock = vi.spyOn(Date, "now").mockImplementation(() => now);
    const redis = createFakeRedis();
    redis.setMode("error");
    vi.stubGlobal("fetch", redis.fetchMock);
    const instance = await freshLimiter();
    const specs = [{ key: "chat:minute", limit: 2, windowMs: 60_000 }];

    expect((await instance.checkLimits(specs))[0]).toMatchObject({ ok: false, unavailable: true });
    expect((await instance.checkLimits(specs))[0]).toMatchObject({ ok: false, unavailable: true });
    expect(redis.fetchMock).toHaveBeenCalledTimes(1);

    redis.setMode("ok");
    now += 30_001;
    const recovered = await instance.checkLimits(specs);
    expect(recovered[0]).toMatchObject({ ok: true, shared: true, unavailable: false, remaining: 1 });
    expect(redis.fetchMock).toHaveBeenCalledTimes(2);
    clock.mockRestore();
  });
});

describe("shared limiter atomicity and windows", () => {
  it("reserves at most the global limit across two instances under concurrency", async () => {
    const redis = createFakeRedis();
    vi.stubGlobal("fetch", redis.fetchMock);
    const instanceA = await freshLimiter();
    const instanceB = await freshLimiter();
    const specs = [{ key: "chat:minute", limit: 2, windowMs: 60_000 }];

    const results = await Promise.all(
      Array.from({ length: 10 }, (_, index) =>
        (index % 2 === 0 ? instanceA : instanceB).checkLimits(specs),
      ),
    );
    expect(results.filter((states) => states[0]?.ok)).toHaveLength(2);
    expect(results.filter((states) => !states[0]?.ok && states[0]?.unavailable)).toHaveLength(0);
    expect(redis.store.get("devdocx:rl:chat:minute")?.value).toBe(2);
  });

  it("reports the blocking cost window and increments nothing when a token reservation fails", async () => {
    const redis = createFakeRedis();
    vi.stubGlobal("fetch", redis.fetchMock);
    const instance = await freshLimiter();
    const specs = [
      { key: "chat:minute", limit: 10, windowMs: 60_000 },
      { key: "chat:tokens:minute", limit: 100, windowMs: 60_000, cost: 60 },
    ];

    const first = await instance.checkLimits(specs);
    expect(first[0]).toMatchObject({ ok: true });
    expect(first[1]).toMatchObject({ ok: true });
    expect(redis.store.get("devdocx:rl:chat:minute")?.value).toBe(1);
    expect(redis.store.get("devdocx:rl:chat:tokens:minute")?.value).toBe(60);

    const blocked = await instance.checkLimits(specs);
    // The minute window itself fits, but the token reservation does not.
    expect(blocked[0]).toMatchObject({ ok: true });
    expect(blocked[1]).toMatchObject({ ok: false });
    expect(redis.store.get("devdocx:rl:chat:minute")?.value).toBe(1);
    expect(redis.store.get("devdocx:rl:chat:tokens:minute")?.value).toBe(60);

    const smaller = await instance.checkLimits([
      specs[0]!,
      { ...specs[1]!, cost: 30 },
    ]);
    expect(smaller[0]).toMatchObject({ ok: true });
    expect(smaller[1]).toMatchObject({ ok: true });
    expect(redis.store.get("devdocx:rl:chat:minute")?.value).toBe(2);
    expect(redis.store.get("devdocx:rl:chat:tokens:minute")?.value).toBe(90);
  });

  it("starts a fresh count after the window expires", async () => {
    let now = 1_800_000_000_000;
    const clock = vi.spyOn(Date, "now").mockImplementation(() => now);
    const redis = createFakeRedis();
    vi.stubGlobal("fetch", redis.fetchMock);
    const instance = await freshLimiter();
    const specs = [{ key: "chat:minute", limit: 2, windowMs: 60_000 }];

    expect((await instance.checkLimits(specs))[0]?.ok).toBe(true);
    expect((await instance.checkLimits(specs))[0]?.ok).toBe(true);
    expect((await instance.checkLimits(specs))[0]?.ok).toBe(false);
    now += 60_001;
    expect((await instance.checkLimits(specs))[0]).toMatchObject({ ok: true, remaining: 1 });
    clock.mockRestore();
  });

  it("keeps concurrency slots atomic across instances and releases them", async () => {
    const redis = createFakeRedis();
    vi.stubGlobal("fetch", redis.fetchMock);
    const instanceA = await freshLimiter();
    const instanceB = await freshLimiter();

    const slots = await Promise.all(
      Array.from({ length: 6 }, (_, index) =>
        (index % 2 === 0 ? instanceA : instanceB).acquireConcurrencySlot("chat:inflight", 2),
      ),
    );
    const granted = slots.filter((slot) => slot.ok);
    expect(granted).toHaveLength(2);
    expect(redis.store.get("devdocx:lock:chat:inflight")?.value).toBe(2);

    await granted[0]!.release();
    const next = await instanceB.acquireConcurrencySlot("chat:inflight", 2);
    expect(next).toMatchObject({ ok: true, shared: true });
    await Promise.all([granted[1]!.release(), next.release()]);
    expect(redis.store.get("devdocx:lock:chat:inflight")?.value).toBe(0);
  });

  it("fails closed on invalid shared-store responses for windows and slots", async () => {
    const redis = createFakeRedis();
    redis.setMode("invalid");
    vi.stubGlobal("fetch", redis.fetchMock);
    const instance = await freshLimiter();
    const windows = await instance.checkLimits([{ key: "chat:minute", limit: 2, windowMs: 60_000 }]);
    expect(windows[0]).toMatchObject({ ok: false, unavailable: true });
    // A fresh instance also fails closed for a bad slot response; it never
    // falls back to a per-instance counter.
    const fresh = await freshLimiter();
    redis.setMode("invalid");
    const slot = await fresh.acquireConcurrencySlot("chat:inflight", 2);
    expect(slot).toMatchObject({ ok: false, unavailable: true });
    expect(redis.store.size).toBe(0);
  });

  it("expires a concurrency slot after its TTL when it was not released", async () => {
    let now = 1_800_000_000_000;
    const clock = vi.spyOn(Date, "now").mockImplementation(() => now);
    const redis = createFakeRedis();
    vi.stubGlobal("fetch", redis.fetchMock);
    const instance = await freshLimiter();

    const first = await instance.acquireConcurrencySlot("chat:inflight", 1, 45_000);
    expect(first).toMatchObject({ ok: true, shared: true });
    const busy = await instance.acquireConcurrencySlot("chat:inflight", 1, 45_000);
    expect(busy).toMatchObject({ ok: false, shared: true });
    expect(redis.store.get("devdocx:lock:chat:inflight")?.value).toBe(1);

    now += 45_001;
    const afterTtl = await instance.acquireConcurrencySlot("chat:inflight", 1, 45_000);
    expect(afterTtl).toMatchObject({ ok: true, shared: true });
    expect(redis.store.get("devdocx:lock:chat:inflight")?.value).toBe(1);
    clock.mockRestore();
  });

  it("keeps a slot until TTL when the release call fails, and does not throw", async () => {
    let now = 1_800_000_000_000;
    const clock = vi.spyOn(Date, "now").mockImplementation(() => now);
    const redis = createFakeRedis();
    vi.stubGlobal("fetch", redis.fetchMock);
    const instance = await freshLimiter();
    const slot = await instance.acquireConcurrencySlot("chat:inflight", 1, 45_000);
    expect(slot.ok).toBe(true);

    redis.setMode("error");
    await expect(slot.release()).resolves.toBeUndefined();
    expect(redis.store.get("devdocx:lock:chat:inflight")?.value).toBe(1);

    // The failed release did not open the limiter's circuit for slots; a new
    // acquire is still denied by the counter, then succeeds after the TTL.
    redis.setMode("ok");
    const stillBusy = await instance.acquireConcurrencySlot("chat:inflight", 1, 45_000);
    expect(stillBusy).toMatchObject({ ok: false, shared: true });
    now += 45_001;
    const afterTtl = await instance.acquireConcurrencySlot("chat:inflight", 1, 45_000);
    expect(afterTtl).toMatchObject({ ok: true, shared: true });
    clock.mockRestore();
  });
});

describe("chat route refuses the provider when shared quota is not guaranteed", () => {
  function chatRequest(ip = "10.70.0.1"): Request {
    return new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify({ messages: [{ role: "user", content: "Que IDE devo usar?" }] }),
    });
  }

  beforeEach(() => {
    delete process.env.AI_DISABLED;
    process.env.GROQ_API_KEY = "test-key";
    process.env.TRUST_PROXY = "1";
  });

  afterEach(() => {
    delete process.env.AI_DISABLED;
    delete process.env.GROQ_API_KEY;
    delete process.env.TRUST_PROXY;
    delete process.env.VERCEL_ENV;
  });

  it("returns the deterministic local fallback before Groq when the concurrency store fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 503 })));
    vi.resetModules();
    const { POST } = await import("@/app/api/chat/route");
    const response = await POST(chatRequest());
    expect(response.status).toBe(503);
    expect(response.headers.get("retry-after")).toBeTruthy();
    await expect(response.json()).resolves.toMatchObject({
      error: "limiter_unavailable",
      mode: "local",
      fallback: "local",
    });
    const urls = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.map(
      (call: unknown[]) => String(call[0]),
    );
    expect(urls.some((url) => url.includes("api.groq.com"))).toBe(false);
  });

  it("returns the deterministic local fallback when quota reservation fails after the slot", async () => {
    const urls: string[] = [];
    let limiterCalls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const url = String(input);
        urls.push(url);
        limiterCalls += 1;
        if (limiterCalls === 1) {
          return new Response(JSON.stringify({ result: 1 }), { status: 200 });
        }
        return new Response("down", { status: 503 });
      }),
    );
    vi.resetModules();
    const { POST } = await import("@/app/api/chat/route");
    const response = await POST(chatRequest("10.70.0.2"));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      error: "limiter_unavailable",
      mode: "local",
    });
    expect(urls.some((url) => url.includes("api.groq.com"))).toBe(false);
    // The slot acquired before the failed quota check is released.
    expect(urls).toHaveLength(3);
  });

  it("releases the shared concurrency slot when the provider returns an error", async () => {
    const redis = createFakeRedis();
    const urls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
        const url = String(input);
        urls.push(url);
        if (url.includes("fake.upstash.io")) return redis.fetchMock(input, init);
        if (url.includes("api.groq.com")) return new Response("provider down", { status: 500 });
        return new Response("unexpected", { status: 500 });
      }),
    );
    vi.resetModules();
    const { POST } = await import("@/app/api/chat/route");
    const response = await POST(chatRequest("10.70.0.4"));
    expect(response.status).toBe(502);
    expect(urls.some((url) => url.includes("api.groq.com"))).toBe(true);
    expect(redis.store.get("devdocx:lock:chat:inflight")?.value ?? 0).toBe(0);
  });

  it("refuses the provider in Vercel Production when the shared store is not configured", async () => {
    vi.unstubAllEnvs();
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    process.env.VERCEL_ENV = "production";
    process.env.GROQ_API_KEY = "test-key";
    process.env.TRUST_PROXY = "1";
    const fetchMock = vi.fn(async () => new Response("unexpected", { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    vi.resetModules();
    const { POST } = await import("@/app/api/chat/route");
    const response = await POST(chatRequest("10.70.0.3"));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      error: "shared_limiter_unconfigured",
      mode: "local",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
