import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  acquireConcurrencySlot,
  checkLimits,
  clientKey,
  pruneBuckets,
  rateLimit,
  resetRateLimits,
  sharedLimiterConfigured,
} from "@/lib/rate-limit";

function request(headers: Record<string, string>): Request {
  return new Request("http://localhost/api/search", { headers });
}

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
  resetRateLimits();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("rate limit keys", () => {
  it("ignores a forwarded address unless a proxy is declared", () => {
    expect(clientKey(request({ "x-forwarded-for": "203.0.113.7" }))).toBe("direct");
    expect(clientKey(request({ "x-forwarded-for": "198.51.100.4" }))).toBe("direct");
  });

  it("uses the first forwarded address when TRUST_PROXY=1", () => {
    vi.stubEnv("TRUST_PROXY", "1");
    expect(clientKey(request({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
    expect(clientKey(request({ "x-real-ip": "198.51.100.4" }))).toBe("198.51.100.4");
    expect(clientKey(request({}))).toBe("unknown");
  });
});

describe("fixed window", () => {
  it("counts up to the limit and reports the reset", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000_000);
    expect(rateLimit("test-window-a", 2, 1000)).toMatchObject({ ok: true, remaining: 1 });
    expect(rateLimit("test-window-a", 2, 1000)).toMatchObject({ ok: true, remaining: 0 });
    expect(rateLimit("test-window-a", 2, 1000)).toMatchObject({ ok: false, remaining: 0 });
    now.mockReturnValue(1_001_001);
    expect(rateLimit("test-window-a", 2, 1000)).toMatchObject({ ok: true, remaining: 1 });
    now.mockRestore();
  });

  it("prunes expired buckets only when the map is large", () => {
    expect(() => pruneBuckets()).not.toThrow();
  });
});

describe("shared windows", () => {
  it("counts windows in memory when no store is configured", async () => {
    expect(sharedLimiterConfigured()).toBe(false);
    const first = await checkLimits([{ key: "a", limit: 2, windowMs: 1000 }]);
    expect(first[0]).toMatchObject({ ok: true, remaining: 1, shared: false, limit: 2 });
    const second = await checkLimits([{ key: "a", limit: 2, windowMs: 1000 }]);
    expect(second[0]).toMatchObject({ ok: true, remaining: 0, shared: false });
    const third = await checkLimits([{ key: "a", limit: 2, windowMs: 1000 }]);
    expect(third[0]).toMatchObject({ ok: false, remaining: 0, shared: false });
  });

  it("does not increment any window when one window is blocked", async () => {
    const specs = [
      { key: "gate", limit: 1, windowMs: 60_000 },
      { key: "other", limit: 5, windowMs: 60_000 },
    ];
    const first = await checkLimits(specs);
    expect(first[0]).toMatchObject({ ok: true, remaining: 0 });
    expect(first[1]).toMatchObject({ ok: true, remaining: 4 });

    const blocked = await checkLimits(specs);
    expect(blocked[0]?.ok).toBe(false);
    expect(blocked[1]).toMatchObject({ ok: true, remaining: 4 });

    // The blocked request did not add to the second window.
    const otherAfter = await checkLimits([{ key: "other", limit: 5, windowMs: 60_000 }]);
    expect(otherAfter[0]).toMatchObject({ ok: true, remaining: 3 });
  });

  it("enforces a token cost window without exceeding the budget", async () => {
    const spec = { key: "tokens", limit: 100, windowMs: 60_000, cost: 60 };
    expect((await checkLimits([spec]))[0]).toMatchObject({ ok: true, remaining: 40 });
    // Blocked: 60 already used + 60 cost exceeds 100; the count stays at 60.
    expect((await checkLimits([spec]))[0]).toMatchObject({ ok: false, remaining: 40 });
    const smaller = await checkLimits([{ ...spec, cost: 30 }]);
    expect(smaller[0]).toMatchObject({ ok: true, remaining: 10 });
  });

  it("uses Upstash REST when configured and never returns the token", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "secret-token");
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ result: [[1, 59000, 1], [2, 50000, 0]] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    expect(sharedLimiterConfigured()).toBe(true);
    const states = await checkLimits([
      { key: "minute", limit: 2, windowMs: 60_000 },
      { key: "day", limit: 2, windowMs: 86_400_000 },
    ]);
    expect(states[0]).toMatchObject({ ok: true, remaining: 1, shared: true, limit: 2 });
    expect(states[1]).toMatchObject({ ok: false, remaining: 0, shared: true, limit: 2 });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://example.upstash.io");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer secret-token");
    const body = JSON.parse(String(init.body)) as string[];
    expect(body[0]).toBe("EVAL");
    expect(body.slice(3, 5)).toEqual(["devdocx:rl:minute", "devdocx:rl:day"]);
    // limits, windows, then costs for each of the two keys
    expect(body.slice(5)).toEqual(["2", "2", "60000", "86400000", "1", "1"]);
    expect(JSON.stringify(states)).not.toContain("secret-token");
  });

  it("sends the token cost to the shared script", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ result: [[2045, 80000000, 1]] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const states = await checkLimits([
      { key: "tokens:day", limit: 160_000, windowMs: 86_400_000, cost: 2045 },
    ]);
    expect(states[0]).toMatchObject({ ok: true, remaining: 157955, shared: true });
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as string[];
    expect(body.slice(3)).toEqual(["devdocx:rl:tokens:day", "160000", "86400000", "2045"]);
  });

  it("accepts the Vercel Marketplace KV_REST_API variables", async () => {
    vi.stubEnv("KV_REST_API_URL", "https://market.upstash.io");
    vi.stubEnv("KV_REST_API_TOKEN", "market-token");
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ result: [[1, 1000, 1]] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    expect(sharedLimiterConfigured()).toBe(true);
    const states = await checkLimits([{ key: "market", limit: 2, windowMs: 1000 }]);
    expect(states[0]).toMatchObject({ ok: true, shared: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://market.upstash.io");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer market-token");
  });

  it("fails closed when the shared store fails instead of using per-instance memory", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    const states = await checkLimits([{ key: "fallback", limit: 2, windowMs: 1000 }]);
    expect(states[0]).toMatchObject({ ok: false, shared: false, unavailable: true, remaining: 0 });
  });

  it("limits concurrent slots and releases them", async () => {
    const first = await acquireConcurrencySlot("slot-test", 1);
    expect(first.ok).toBe(true);
    const second = await acquireConcurrencySlot("slot-test", 1);
    expect(second.ok).toBe(false);
    await first.release();
    const third = await acquireConcurrencySlot("slot-test", 1);
    expect(third.ok).toBe(true);
    await third.release();
  });

  it("acquires and releases shared concurrency slots atomically", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: 1 }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: 0 }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: 0 }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const first = await acquireConcurrencySlot("chat:inflight", 2);
    expect(first).toMatchObject({ ok: true, shared: true });
    const second = await acquireConcurrencySlot("chat:inflight", 2);
    expect(second).toMatchObject({ ok: false, shared: true });
    await first.release();
    await first.release();
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as string[];
    expect(body[0]).toBe("EVAL");
    expect(body.slice(3)).toEqual(["devdocx:lock:chat:inflight", "45000", "2"]);
    const [, releaseInit] = fetchMock.mock.calls[2] as unknown as [string, RequestInit];
    const releaseBody = JSON.parse(String(releaseInit.body)) as string[];
    expect(releaseBody[1]).toContain("DECR");
  });
});
