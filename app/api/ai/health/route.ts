import { NextResponse } from "next/server";
import { groqPublicInfo, listGroqModels } from "@/lib/ai/groq";
import { requestLocale } from "@/lib/api-locale";
import {
  checkLimits,
  clientKey,
  sharedLimiterConfigured,
  sharedLimiterRequired,
} from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODELS_CACHE_TTL_MS = 10 * 60_000;
const HEALTH_LIMIT_PER_MINUTE = 10;
let modelsCache: { at: number; served: string[] } | null = null;

/**
 * Reports whether an AI provider is configured and, when a Groq key exists,
 * whether the configured model ids are actually served by the account.
 * Never returns the key, the request headers or upstream payloads. The served
 * model list is cached so this route cannot amplify traffic to the provider.
 *
 * There are no accounts in DevDocX: callers are anonymous and no inbound
 * credential is accepted or trusted. The Groq key is read from server
 * environment only. Abuse protection for the upstream `GET /models` call is a
 * shared per-client limit stored in Upstash. When the shared store is required
 * (Vercel Production) or configured but unavailable, the provider is not
 * contacted and the response fails closed.
 */
export async function GET(request: Request) {
  const disabled = process.env.AI_DISABLED === "1";
  const info = groqPublicInfo(process.env);
  const en = requestLocale(request) === "en";
  const localOnly = (error: string, message: string, retryAfter = "30") =>
    NextResponse.json(
      {
        ...info,
        disabled,
        mode: disabled || !info.configured ? "local" : "provider",
        reachable: null,
        servedModels: [],
        error,
        warning: message,
      },
      { status: 503, headers: { "cache-control": "no-store", "retry-after": retryAfter } },
    );

  if (sharedLimiterRequired() && !sharedLimiterConfigured()) {
    return localOnly(
      "shared_limiter_unconfigured",
      en
        ? "The AI health check is unavailable because the shared quota is not configured."
        : "A verificação de estado da IA está indisponível porque a quota partilhada não está configurada.",
    );
  }

  const [limited] = await checkLimits([
    {
      key: `ai-health:${clientKey(request)}`,
      limit: HEALTH_LIMIT_PER_MINUTE,
      windowMs: 60_000,
    },
  ]);
  if (!limited || limited.unavailable) {
    const retryAt = limited?.resetAt ?? Date.now() + 30_000;
    return localOnly(
      "limiter_unavailable",
      en
        ? "The AI health check is unavailable because the shared quota could not be verified."
        : "A verificação de estado da IA está indisponível porque não foi possível confirmar a quota partilhada.",
      retryAt > Date.now() ? String(Math.max(1, Math.ceil((retryAt - Date.now()) / 1000))) : "30",
    );
  }
  if (!limited.ok) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: {
          "cache-control": "no-store",
          "retry-after": String(Math.max(1, Math.ceil((limited.resetAt - Date.now()) / 1000))),
        },
      },
    );
  }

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
