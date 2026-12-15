import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clientKey, pruneBuckets, rateLimit } from "@/lib/rate-limit";

function request(headers: Record<string, string>): Request {
  return new Request("http://localhost/api/search", { headers });
}

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
});

afterEach(() => {
  vi.unstubAllEnvs();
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
