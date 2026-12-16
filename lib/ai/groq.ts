/**
 * Groq model policy, verified against console.groq.com/docs/models and
 * /docs/deprecations on 2026-12-04; free-plan limits rechecked on 2026-12-16.
 *
 * - Self-serve production chat models: openai/gpt-oss-120b and
 *   openai/gpt-oss-20b.
 * - llama-3.3-70b-versatile and llama-3.1-8b-instant were shut down for free
 *   and developer tiers on 2026-08-16 and remain Enterprise-only.
 * - qwen/qwen3.8-27b is preview; it can disappear without notice, so it is
 *   never selected by default.
 */

export const GROQ_BASE_URL = "https://api.groq.com/openai/v1";

export const GROQ_PRODUCTION_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"] as const;
export const GROQ_PREVIEW_MODELS = ["qwen/qwen3.8-27b"] as const;
export const GROQ_RETIRED_MODELS = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"] as const;

export const GROQ_DEFAULT_MODEL = GROQ_PRODUCTION_MODELS[0];
export const GROQ_DEFAULT_FALLBACK = GROQ_PRODUCTION_MODELS[1];

const RETIRED = new Set<string>(GROQ_RETIRED_MODELS);
const ALLOWED = new Set<string>([...GROQ_PRODUCTION_MODELS, ...GROQ_PREVIEW_MODELS]);

export type GroqConfig = {
  apiKey?: string;
  baseUrl: string;
  models: string[];
  configured: boolean;
  retiredModelConfigured: boolean;
  previewModelConfigured: boolean;
};

/**
 * Resolve the Groq configuration without leaking the key. A retired model is
 * replaced by its documented successor; a model outside the verified list is
 * kept only if the operator explicitly opted into preview/unknown ids.
 */
export function groqConfig(env: Record<string, string | undefined>): GroqConfig {
  const apiKey = env.GROQ_API_KEY;
  const requested = (env.GROQ_MODEL || GROQ_DEFAULT_MODEL).trim();
  const fallback = (env.GROQ_FALLBACK_MODEL || GROQ_DEFAULT_FALLBACK).trim();
  const allowPreview = env.GROQ_ALLOW_PREVIEW === "1";

  const normalise = (model: string) => (RETIRED.has(model) ? GROQ_DEFAULT_MODEL : model);
  const allowed = (model: string) => ALLOWED.has(model) || allowPreview;

  const primary = requested ? normalise(requested) : "";
  const secondary = fallback ? normalise(fallback) : "";

  // A rejected primary must fall back to the documented production default,
  // not silently leave only the weaker fallback in the list.
  const resolved = [primary && allowed(primary) ? primary : GROQ_DEFAULT_MODEL];
  if (secondary && allowed(secondary) && secondary !== resolved[0]) resolved.push(secondary);

  const models = [...new Set(resolved)];

  return {
    apiKey,
    baseUrl: GROQ_BASE_URL,
    models,
    configured: Boolean(apiKey),
    retiredModelConfigured: RETIRED.has(requested),
    previewModelConfigured: models.some((model) => (GROQ_PREVIEW_MODELS as readonly string[]).includes(model)),
  };
}

/** Public description for GET /api/chat and /api/ai/health. No secrets. */
export function groqPublicInfo(env: Record<string, string | undefined>) {
  const config = groqConfig(env);
  return {
    provider: "groq" as const,
    configured: config.configured,
    model: config.configured ? config.models[0] : null,
    fallbackModels: config.configured ? config.models.slice(1) : [],
    productionModels: [...GROQ_PRODUCTION_MODELS],
    previewModels: [...GROQ_PREVIEW_MODELS],
    retiredModels: [...GROQ_RETIRED_MODELS],
    retiredModelConfigured: config.retiredModelConfigured,
    previewModelConfigured: config.previewModelConfigured,
    checkedAt: "2026-12-04",
    note:
      "llama-3.3-70b-versatile e llama-3.1-8b-instant foram desligados para os planos free e developer a 16/08/2026; o padrão é openai/gpt-oss-120b com fallback openai/gpt-oss-20b.",
  };
}

/** Server-side model listing, used by the health endpoint when a key exists. */
export async function listGroqModels(apiKey: string, signal?: AbortSignal): Promise<string[]> {
  const response = await fetch(`${GROQ_BASE_URL}/models`, {
    headers: { authorization: `Bearer ${apiKey}` },
    signal,
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`groq_models_${response.status}`);
  const payload = (await response.json()) as { data?: { id?: string }[] };
  return (payload.data ?? []).map((model) => model.id).filter((id): id is string => Boolean(id));
}
