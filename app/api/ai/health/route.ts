import { NextResponse } from "next/server";
import { groqPublicInfo, listGroqModels } from "@/lib/ai/groq";
import { requestLocale } from "@/lib/api-locale";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODELS_CACHE_TTL_MS = 10 * 60_000;
let modelsCache: { at: number; served: string[] } | null = null;

/**
 * Reports whether an AI provider is configured and, when a Groq key exists,
 * whether the configured model ids are actually served by the account.
 * Never returns the key, the request headers or upstream payloads. The served
 * model list is cached so this route cannot amplify traffic to the provider.
 */
export async function GET(request: Request) {
  // This route makes an authenticated upstream request; it must not become a
  // free traffic amplifier for an anonymous caller.
  const limited = rateLimit(`ai-health:${clientKey(request)}`, 10, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "retry-after": String(Math.ceil((limited.resetAt - Date.now()) / 1000)) } },
    );
  }
  const disabled = process.env.AI_DISABLED === "1";
  const info = groqPublicInfo(process.env);
  const en = requestLocale(request) === "en";
  if (disabled || !info.configured || !process.env.GROQ_API_KEY) {
    return NextResponse.json(
      {
        ...info,
        configured: false,
        disabled,
        model: disabled ? null : info.model,
        fallbackModels: disabled ? [] : info.fallbackModels,
        mode: "local",
        reachable: null,
        servedModels: [],
      },
      { headers: { "cache-control": "no-store" } },
    );
  }

  let served: string[];
  if (modelsCache && Date.now() - modelsCache.at < MODELS_CACHE_TTL_MS) {
    served = modelsCache.served;
  } else {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);
    try {
      served = await listGroqModels(process.env.GROQ_API_KEY, controller.signal);
      modelsCache = { at: Date.now(), served };
    } catch {
      return NextResponse.json(
        { ...info, disabled, mode: "provider", reachable: false, servedModels: [] },
        { status: 502, headers: { "cache-control": "no-store" } },
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  const missing = info.model ? !served.includes(info.model) : false;
  return NextResponse.json(
    {
      ...info,
      disabled,
      mode: "provider",
      reachable: true,
      servedModels: served.filter((id) => id.includes("gpt-oss") || id.includes("qwen")),
      configuredModelServed: info.model ? served.includes(info.model) : null,
      warning: missing
        ? en
          ? "The configured model does not appear in the list served by the account."
          : "O modelo configurado não aparece na lista servida pela conta."
        : null,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
