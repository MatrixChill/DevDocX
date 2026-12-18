import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  GROQ_DEFAULT_MODEL,
  GROQ_DEFAULT_FALLBACK,
  groqConfig,
  groqPublicInfo,
  listGroqModels,
} from "@/lib/ai/groq";
import { POST } from "@/app/api/chat/route";
import { resetRateLimits } from "@/lib/rate-limit";

/**
 * Deterministic tests for the AI integration. No network, no real key: the
 * upstream provider is a mocked `fetch`, so these tests prove the failure,
 * limits and streaming paths that cannot be exercised without credentials.
 */

const ENV_KEYS = [
  "GROQ_API_KEY",
  "GROQ_MODEL",
  "GROQ_FALLBACK_MODEL",
  "GROQ_ALLOW_PREVIEW",
  "AI_API_KEY",
  "OPENAI_API_KEY",
  "AI_BASE_URL",
  "AI_MODEL",
  "AI_DISABLED",
];

function clearEnv() {
  for (const key of ENV_KEYS) delete process.env[key];
}

// `chatRequest` varies x-forwarded-for to avoid sharing a bucket; the route only
// reads that header for a declared proxy.
process.env.TRUST_PROXY = "1";

let ipCounter = 0;
function chatRequest(body: unknown, ip?: string): Request {
  ipCounter += 1;
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip ?? `10.20.0.${ipCounter}`,
    },
    body: JSON.stringify(body),
  });
}

function userQuestion(content = "Qual IDE devo usar?") {
  return { messages: [{ role: "user", content }] };
}

function streamOf(...chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

function sse(content: string): Response {
  return new Response(
    streamOf(`data: {"choices":[{"delta":{"content":${JSON.stringify(content)}}}]}\n\n`, "data: [DONE]\n\n"),
    { status: 200, headers: { "content-type": "text/event-stream" } },
  );
}

beforeEach(() => {
  resetRateLimits();
  clearEnv();
});
afterEach(() => {
  clearEnv();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Groq model policy", () => {
  it("replaces a retired model with the documented production default", () => {
    const config = groqConfig({
      GROQ_API_KEY: "test-key",
      GROQ_MODEL: "llama-3.3-70b-versatile",
      GROQ_FALLBACK_MODEL: "llama-3.1-8b-instant",
    });
    expect(config.models[0]).toBe(GROQ_DEFAULT_MODEL);
    expect(config.retiredModelConfigured).toBe(true);
    expect(config.configured).toBe(true);
  });

  it("drops an unknown model unless the operator explicitly allows it", () => {
    const strict = groqConfig({ GROQ_MODEL: "vendor/unverified-model" });
    expect(strict.models).toEqual([GROQ_DEFAULT_MODEL, GROQ_DEFAULT_FALLBACK]);

    const optedIn = groqConfig({ GROQ_MODEL: "vendor/unverified-model", GROQ_ALLOW_PREVIEW: "1" });
    expect(optedIn.models[0]).toBe("vendor/unverified-model");

    // A documented preview model is allowed when configured, but never chosen by default.
    const preview = groqConfig({ GROQ_MODEL: "qwen/qwen3.8-27b" });
    expect(preview.models[0]).toBe("qwen/qwen3.8-27b");
    expect(preview.previewModelConfigured).toBe(true);
    expect(groqConfig({}).models[0]).toBe(GROQ_DEFAULT_MODEL);
  });

  it("never includes the API key in the public description", () => {
    const secret = "gsk_this_must_never_leak_123";
    const info = groqPublicInfo({ GROQ_API_KEY: secret, GROQ_MODEL: "llama-3.3-70b-versatile" });
    const serialised = JSON.stringify(info);
    expect(serialised).not.toContain(secret);
    expect(info.model).toBe(GROQ_DEFAULT_MODEL);
    expect(info.fallbackModels).toEqual([GROQ_DEFAULT_FALLBACK]);
  });

  it("lists models and fails loudly on a provider error", async () => {
    const ok = vi.fn(async () =>
      new Response(JSON.stringify({ data: [{ id: "openai/gpt-oss-120b" }, { id: "" }] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", ok);
    await expect(listGroqModels("key")).resolves.toEqual(["openai/gpt-oss-120b"]);

    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    await expect(listGroqModels("key")).rejects.toThrow("groq_models_500");
  });
});

describe("chat route without a provider", () => {
  it("returns 503 with a usable local message instead of pretending to answer", async () => {
    const response = await POST(chatRequest(userQuestion()));
    expect(response.status).toBe(503);
    const payload = (await response.json()) as { error: string; mode: string };
    expect(payload.error).toBe("unconfigured");
    expect(payload.mode).toBe("local");
  });

  it("rejects an invalid body before touching the network", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    process.env.GROQ_API_KEY = "test-key";
    const response = await POST(chatRequest({ messages: [] }));
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("chat route with a mocked Groq", () => {
  it("streams only the assistant text, with the provider headers", async () => {
    process.env.GROQ_API_KEY = "test-key";
    const fetchMock = vi.fn(async () => sse("Olá! Usa o VS Code."));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(chatRequest(userQuestion()));
    expect(response.status).toBe(200);
    expect(response.headers.get("x-devdocx-provider")).toBe("groq");
    expect(response.headers.get("x-devdocx-model")).toBe(GROQ_DEFAULT_MODEL);
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.text()).resolves.toBe("Olá! Usa o VS Code.");

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const upstreamBody = JSON.parse(String(init.body)) as { model: string; stream: boolean };
    expect(upstreamBody.model).toBe(GROQ_DEFAULT_MODEL);
    expect(upstreamBody.stream).toBe(true);
  });

  it("falls back to the second configured model when the first is decommissioned", async () => {
    process.env.GROQ_API_KEY = "test-key";
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as { model: string };
      if (body.model === GROQ_DEFAULT_MODEL) {
        return new Response(JSON.stringify({ error: { message: "model decommissioned" } }), { status: 404 });
      }
      return sse("resposta do fallback");
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(chatRequest(userQuestion()));
    expect(response.status).toBe(200);
    expect(response.headers.get("x-devdocx-model")).toBe(GROQ_DEFAULT_FALLBACK);
    await expect(response.text()).resolves.toBe("resposta do fallback");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("reserves a separate quota slot for each fallback model attempt", async () => {
    process.env.GROQ_API_KEY = "test-key";
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as { model: string };
      if (body.model === GROQ_DEFAULT_MODEL) {
        return new Response(JSON.stringify({ error: { message: "model decommissioned" } }), { status: 404 });
      }
      return sse("resposta do fallback");
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = await POST(chatRequest(userQuestion()));
    expect(first.status).toBe(200);
    await first.text();
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // First question used two provider reservations (primary + fallback), so
    // the next question in the same minute hits the global per-minute limit.
    const second = await POST(chatRequest(userQuestion()));
    expect(second.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await expect(second.json()).resolves.toMatchObject({ error: "rate_limited", mode: "local" });
  });

  it("does not call a fallback model when its own reservation is refused", async () => {
    process.env.GROQ_API_KEY = "test-key";
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ error: { message: "model decommissioned" } }), { status: 404 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    // The long prompt fits one token reservation, but not two; the fallback
    // must not be sent without its own valid reservation.
    const response = await POST(chatRequest(userQuestion("x".repeat(4000))));
    expect(response.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await expect(response.json()).resolves.toMatchObject({ error: "rate_limited", mode: "local" });
  });

  it("does not retry a rate limit and reports it as upstream throttling", async () => {
    process.env.GROQ_API_KEY = "test-key";
    const fetchMock = vi.fn(async () => new Response("slow down", { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(chatRequest(userQuestion()));
    expect(response.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(response.headers.get("retry-after")).toBe("10");
    const payload = (await response.json()) as { message: string };
    expect(payload.message).toMatch(/limitar pedidos/i);
  });

  it("reports an exhausted daily quota with a clear message and retry-after", async () => {
    process.env.GROQ_API_KEY = "test-key";
    const fetchMock = vi.fn(async () =>
      new Response("quota", {
        status: 429,
        headers: { "retry-after": "3600", "x-ratelimit-remaining-requests": "0" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(chatRequest(userQuestion()));
    expect(response.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(response.headers.get("retry-after")).toBe("3600");
    const payload = (await response.json()) as { error: string; message: string; mode: string };
    expect(payload.error).toBe("daily_limit");
    expect(payload.mode).toBe("local");
    expect(payload.message).toMatch(/limite diário/i);
  });

  it("aborts the upstream request when the reader cancels the stream", async () => {
    process.env.GROQ_API_KEY = "test-key";
    let upstreamSignal: AbortSignal | undefined;
    const neverEnding = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('data: {"choices":[{"delta":{"content":"a"}}]}\n\n'));
      },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        upstreamSignal = init.signal ?? undefined;
        return new Response(neverEnding, { status: 200 });
      }),
    );

    const response = await POST(chatRequest(userQuestion()));
    expect(response.status).toBe(200);
    await response.body?.cancel();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(upstreamSignal?.aborted).toBe(true);
  });

  it("sends matching platform gallery deep links to the upstream prompt without leaking the key", async () => {
    process.env.GROQ_API_KEY = "test-key-secret";
    const fetchMock = vi.fn(async () => sse("Usa o diálogo com foco preso do shadcn/ui."));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(chatRequest(userQuestion("Como faço um diálogo com foco preso no shadcn?")));
    expect(response.status).toBe(200);
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const upstreamBody = JSON.parse(String(init.body)) as { messages: Array<{ role: string; content: string }> };
    const joined = upstreamBody.messages.map((message) => message.content).join("\n");
    expect(joined).toContain("/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
    expect(joined).toContain("galerias por plataforma");
    expect(joined).not.toContain("test-key-secret");
    expect(JSON.stringify([...response.headers.entries()])).not.toContain("test-key-secret");
    await expect(response.text()).resolves.toContain("diálogo com foco preso");
  });

  it("ignores malformed upstream chunks instead of leaking them", async () => {
    process.env.GROQ_API_KEY = "test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(streamOf("data: {not json}\n\n", 'data: {"choices":[{"delta":{"content":"ok"}}]}\n\n'), {
          status: 200,
        }),
      ),
    );
    const response = await POST(chatRequest(userQuestion()));
    await expect(response.text()).resolves.toBe("ok");
  });
});
