import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
  delete process.env.AI_DISABLED;
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.VERCEL_ENV;
  process.env.GROQ_API_KEY = "test-key";
});

afterEach(() => {
  delete process.env.GROQ_API_KEY;
  delete process.env.AI_DISABLED;
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.VERCEL_ENV;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("AI health endpoint", () => {
  it("does not call the provider when AI_DISABLED=1 even if a key exists", async () => {
    const { GET } = await import("@/app/api/ai/health/route");
    process.env.AI_DISABLED = "1";
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await GET(new Request("http://localhost/api/ai/health"));
    expect(response.status).toBe(200);
    const payload = (await response.json()) as { configured: boolean; disabled: boolean; mode: string };
    expect(payload.configured).toBe(false);
    expect(payload.disabled).toBe(true);
    expect(payload.mode).toBe("local");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("caches the served model list and never returns the key", async () => {
    const { GET } = await import("@/app/api/ai/health/route");
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ data: [{ id: "openai/gpt-oss-120b" }, { id: "openai/gpt-oss-20b" }] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const first = await GET(new Request("http://localhost/api/ai/health"));
    const second = await GET(new Request("http://localhost/api/ai/health"));
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const text = await second.text();
    expect(text).not.toContain("test-key");
    expect(text).toContain("openai/gpt-oss-120b");
  });

  it("uses the shared limiter and reports 429 without contacting the provider", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    const urls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const url = String(input);
        urls.push(url);
        if (url.includes("fake.upstash.io")) {
          return new Response(JSON.stringify({ result: [[10, 60_000, 0]] }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        return new Response("unexpected provider call", { status: 500 });
      }),
    );
    const { GET } = await import("@/app/api/ai/health/route");
    const response = await GET(new Request("http://localhost/api/ai/health"));
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBeTruthy();
    await expect(response.json()).resolves.toMatchObject({ error: "rate_limited" });
    expect(urls.filter((url) => url.includes("fake.upstash.io"))).toHaveLength(1);
    expect(urls.some((url) => url.includes("api.groq.com"))).toBe(false);
  });

  it("fails closed without contacting the provider when the shared store fails", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    const urls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const url = String(input);
        urls.push(url);
        if (url.includes("fake.upstash.io")) return new Response("down", { status: 503 });
        return new Response("unexpected provider call", { status: 500 });
      }),
    );
    const { GET } = await import("@/app/api/ai/health/route");
    const response = await GET(new Request("http://localhost/api/ai/health"));
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("retry-after")).toBeTruthy();
    await expect(response.json()).resolves.toMatchObject({ error: "limiter_unavailable", reachable: null });
    expect(urls.some((url) => url.includes("api.groq.com"))).toBe(false);
  });

  it("fails closed on an invalid shared-store response", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    const urls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const url = String(input);
        urls.push(url);
        if (url.includes("fake.upstash.io")) {
          return new Response(JSON.stringify({ result: "broken" }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        return new Response("unexpected provider call", { status: 500 });
      }),
    );
    const { GET } = await import("@/app/api/ai/health/route");
    const response = await GET(new Request("http://localhost/api/ai/health"));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ error: "limiter_unavailable" });
    expect(urls.some((url) => url.includes("api.groq.com"))).toBe(false);
  });

  it("refuses to contact the provider in Vercel Production without a shared store", async () => {
    process.env.VERCEL_ENV = "production";
    const fetchMock = vi.fn(async () => new Response("unexpected", { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    const { GET } = await import("@/app/api/ai/health/route");
    const response = await GET(new Request("http://localhost/api/ai/health"));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      error: "shared_limiter_unconfigured",
      reachable: null,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ignores client credentials and authenticates to Groq only with the server key", async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      expect(headers.get("authorization")).toBe("Bearer test-key");
      return new Response(JSON.stringify({ data: [{ id: "openai/gpt-oss-120b" }] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    const { GET } = await import("@/app/api/ai/health/route");
    const response = await GET(
      new Request("http://localhost/api/ai/health", {
        headers: {
          authorization: "Bearer client-supplied-token",
          cookie: "session=client-supplied",
        },
      }),
    );
    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const text = await response.text();
    expect(text).not.toContain("client-supplied-token");
    expect(text).not.toContain("client-supplied");
    expect(text).not.toContain("test-key");
  });
});
