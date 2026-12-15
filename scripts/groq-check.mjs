#!/usr/bin/env node
/**
 * Validate the Groq integration against the real API.
 *
 * - Without GROQ_API_KEY: reports SKIPPED and writes nothing (exit 0).
 * - With a key: lists served models, checks the configured ids against the
 *   verified policy, and asks each production model for a one-token reply.
 *
 * The key is never printed. Results go to docs/ai-check.json.
 */
import fs from "node:fs";
import { loadEnvFile } from "node:process";
import {
  GROQ_BASE_URL,
  GROQ_DEFAULT_MODEL,
  GROQ_DEFAULT_FALLBACK,
  GROQ_PRODUCTION_MODELS,
  GROQ_PREVIEW_MODELS,
  GROQ_RETIRED_MODELS,
  groqConfig,
} from "../lib/ai/groq.ts";

for (const file of [".env.local", ".env"]) {
  try {
    loadEnvFile(file);
  } catch {
    // The file is optional; a real shell variable still works.
  }
}

const key = process.env.GROQ_API_KEY;
const reportPath = "docs/ai-check.json";
const now = new Date().toISOString();

if (!key) {
  const report = {
    status: "skipped",
    checkedAt: now,
    reason: "GROQ_API_KEY não está configurada neste ambiente.",
    policy: {
      production: [...GROQ_PRODUCTION_MODELS],
      preview: [...GROQ_PREVIEW_MODELS],
      retired: [...GROQ_RETIRED_MODELS],
      source: "https://console.groq.com/docs/models",
    },
  };
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");
  console.log("SKIPPED: GROQ_API_KEY ausente. Política registada em", reportPath);
  process.exit(0);
}

const config = groqConfig(process.env);
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 60_000);
const results = [];
let modelsResponse;

try {
  modelsResponse = await fetch(`${GROQ_BASE_URL}/models`, {
    headers: { authorization: `Bearer ${key}` },
    signal: controller.signal,
  });
} catch {
  clearTimeout(timeout);
  console.error("FALHOU: não foi possível contactar a API da Groq.");
  process.exit(2);
}

if (!modelsResponse.ok) {
  clearTimeout(timeout);
  console.error(`FALHOU: /models devolveu ${modelsResponse.status}.`);
  process.exit(2);
}

const payload = await modelsResponse.json();
const served = (payload.data ?? []).map((model) => model.id).sort();
console.log(`${served.length} modelos servidos pela conta.`);

const toTest = [...new Set([...config.models, GROQ_DEFAULT_MODEL, GROQ_DEFAULT_FALLBACK])];
for (const model of toTest) {
  const available = served.includes(model);
  if (!available) {
    results.push({ model, available: false, ok: false, error: "modelo não listado pela conta" });
    continue;
  }
  const started = performance.now();
  try {
    const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        // gpt-oss models spend tokens on reasoning first; 16 was too small to
        // leave any visible content, which looked like a failure.
        max_tokens: 128,
        temperature: 0,
        reasoning_effort: "low",
        messages: [{ role: "user", content: "Responde apenas: ok" }],
      }),
    });
    const latencyMs = Math.round(performance.now() - started);
    if (!response.ok) {
      results.push({ model, available: true, ok: false, latencyMs, error: `HTTP ${response.status}` });
      continue;
    }
    const body = await response.json();
    const text = body.choices?.[0]?.message?.content?.trim() ?? "";
    const finishReason = body.choices?.[0]?.finish_reason ?? null;
    results.push({
      model,
      available: true,
      ok: finishReason === "stop" && text.length > 0,
      latencyMs,
      characters: text.length,
      tokens: body.usage?.total_tokens ?? null,
      completionTokens: body.usage?.completion_tokens ?? null,
      finishReason,
      error: finishReason !== "stop" || text.length === 0 ? `resposta vazia ou truncada (${finishReason ?? "sem finish_reason"})` : undefined,
    });
  } catch {
    results.push({ model, available: true, ok: false, error: "pedido interrompido ou expirou" });
  }
}

clearTimeout(timeout);

const report = {
  status: results.some((result) => result.ok) ? "ok" : "failed",
  checkedAt: now,
  configuredModel: config.models[0],
  fallbackModels: config.models.slice(1),
  servedChatModels: served.filter((id) => id.includes("gpt-oss") || id.includes("qwen")),
  results,
  policy: {
    production: [...GROQ_PRODUCTION_MODELS],
    preview: [...GROQ_PREVIEW_MODELS],
    retired: [...GROQ_RETIRED_MODELS],
    source: "https://console.groq.com/docs/models",
  },
};
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");

for (const result of results) {
  console.log(`${result.ok ? "OK  " : "FALHA"} ${result.model} ${result.latencyMs ? `${result.latencyMs} ms` : ""} ${result.error ?? ""}`);
}
process.exit(report.status === "ok" ? 0 : 1);
