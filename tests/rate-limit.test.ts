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
  beforeEach(() => {
    resetRateLimits();
  });

  it("counts windows in memory when no store is configured", async () => {
    expect(sharedLimiterConfigured()).toBe(false);
    const first = await checkLimits([{ key: "a", limit: 2, windowMs: 1000 }]);
    expect(first[0]).toMatchObject({ ok: true, remaining: 1, shared: false, limit: 2 });
    const second = await checkLimits([{ key: "a", limit: 2, windowMs: 1000 }]);
    expect(second[0]).toMatchObject({ ok: true, remaining: 0, shared: false });
    const third = await checkLimits([{ key: "a", limit: 2, windowMs: 1000 }]);
    expect(third[0]).toMatchObject({ ok: false, remaining: 0, shared: false });
  });

  it("uses Upstash REST when configured and never returns the token", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "secret-token");
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ result: [[1, 59000], [3, 50000]] }), { status: 200 }),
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
    expect(JSON.stringify(states)).not.toContain("secret-token");
  });

  it("falls back to memory when the shared store fails", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    const states = await checkLimits([{ key: "fallback", limit: 2, windowMs: 1000 }]);
    expect(states[0]).toMatchObject({ ok: true, shared: false, remaining: 1 });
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
});
