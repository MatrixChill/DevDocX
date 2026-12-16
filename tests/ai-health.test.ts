import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  delete process.env.AI_DISABLED;
  process.env.GROQ_API_KEY = "test-key";
});

afterEach(() => {
  delete process.env.GROQ_API_KEY;
  delete process.env.AI_DISABLED;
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
});
