import { NextResponse } from "next/server";
import { groqPublicInfo, listGroqModels } from "@/lib/ai/groq";
import { requestLocale } from "@/lib/api-locale";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Reports whether an AI provider is configured and, when a Groq key exists,
 * whether the configured model ids are actually served by the account.
 * Never returns the key, the request headers or upstream payloads.
 */
export async function GET(request: Request) {
  // This route makes an authenticated upstream request; it must not become a
  // free traffic amplifier for an anonymous caller.
  const limited = rateLimit(`ai-health:${clientKey(request)}`, 20, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "retry-after": String(Math.ceil((limited.resetAt - Date.now()) / 1000)) } },
    );
  }
  const info = groqPublicInfo(process.env);
  const en = requestLocale(request) === "en";
  if (!info.configured || !process.env.GROQ_API_KEY) {
    return NextResponse.json(
      { ...info, mode: "local", reachable: null, servedModels: [] },
      { headers: { "cache-control": "no-store" } },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const served = await listGroqModels(process.env.GROQ_API_KEY, controller.signal);
    const missing = info.model ? served.filter((id) => id === info.model).length === 0 : false;
    return NextResponse.json(
      {
        ...info,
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
  } catch {
    return NextResponse.json(
      { ...info, mode: "provider", reachable: false, servedModels: [] },
      { status: 502, headers: { "cache-control": "no-store" } },
    );
  } finally {
    clearTimeout(timeout);
  }
}
