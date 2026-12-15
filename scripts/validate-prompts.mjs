#!/usr/bin/env node
/**
 * Validate a sample of the prompt library with a bilingual, format-independent
 * rubric, then (when GROQ_API_KEY is present) run the same sample against a real
 * model.
 *
 * The previous version marked an answer as complete only when a raw keyword
 * list happened to appear. The saved report shows why that was wrong: all six
 * answers finished normally, but the checker missed sections written as
 * "verificação" instead of "critério". This version asks the model for a
 * structure, records the answer's real finish reason, and evaluates the work
 * with `lib/answer-rubric.ts` (plan, code, parameters, verification, limits).
 *
 * A truncated or incomplete answer is retried once with a repair brief. Both
 * attempts are recorded; a repair is never presented as a first-try success.
 * Without GROQ_API_KEY the script still runs the local rubric and records a
 * skipped model run, instead of inventing results.
 */
import fs from "node:fs";
import { loadEnvFile } from "node:process";
import { PROMPTS } from "../lib/prompts.ts";
import { GROQ_BASE_URL, GROQ_DEFAULT_MODEL } from "../lib/ai/groq.ts";
import { evaluatePromptText } from "../lib/prompt-rubric.ts";
import { evaluateAnswer } from "../lib/answer-rubric.ts";

const SAMPLE = [
  // 0.38 prompts: one desktop, one game and one video brief.
  "desktop-apple-liquid-glass",
  "jogo-3d-ferramentas-gratuitas",
  "editor-video-por-codigo",
  "cena-3d-otica-web",
  "testes-acessibilidade-contrato",
  "liquid-glass-controlado",
];

const REPORT_PATH = "docs/prompt-validation.json";
const EVALUATOR = "devdocx-prompt-rubric-v3";
const now = new Date().toISOString();

for (const file of [".env.local", ".env"]) {
  try {
    loadEnvFile(file);
  } catch {
    // Optional; production injects the variable directly.
  }
}

const selected = PROMPTS.filter((prompt) => SAMPLE.includes(prompt.slug));
if (selected.length === 0) {
  console.error("Nenhum prompt da amostra foi encontrado.");
  process.exit(2);
}

function fillPrompt(prompt) {
  return prompt.template.replace(/\{\{(\w+)\}\}/g, (_, name) => {
    const variable = prompt.variables.find((item) => item.key === name);
    return variable?.defaultValue ?? variable?.placeholder ?? name;
  });
}

const prepared = selected.map((prompt) => {
  const filled = fillPrompt(prompt);
  return { prompt, filled, quality: evaluatePromptText(filled) };
});

const key = process.env.GROQ_API_KEY;
const model = process.env.GROQ_MODEL || GROQ_DEFAULT_MODEL;

const SECTION_BRIEF = [
  "Segue o pedido do utilizador como instruções de trabalho.",
  "Não inventes factos, versões, preços, medições ou compatibilidades; não executes ações destrutivas.",
  "Responde na língua do pedido, de forma concisa (máximo 650 palavras), com estas cinco secções mesmo que curtas:",
  "1. Plano — passos ordenados.",
  "2. Implementação — ficheiros, código ou comandos concretos.",
  "3. Parâmetros — cada valor relevante com unidade ou intervalo e o efeito de o aumentar.",
  "4. Verificação — comandos ou medições executáveis.",
  "5. Limitações — o que não pudeste verificar.",
  "Se uma secção não se aplicar, escreve uma linha a dizê-lo em vez de a omitir.",
].join("\n");

function writeReport(report) {
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + "\n");
}

if (!key) {
  writeReport({
    status: "skipped",
    evaluator: EVALUATOR,
    checkedAt: now,
    reason: "GROQ_API_KEY não está configurada; nenhuma resposta real foi gerada.",
    model: null,
    note:
      "A rubrica local foi executada sobre o texto preenchido de cada prompt. Isto avalia o pedido, não prova que uma implementação tenha sido feita ou testada.",
    sample: prepared.map(({ prompt, quality }) => ({
      slug: prompt.slug,
      promptScore: quality.score,
      promptPassed: quality.passed,
      criteria: quality.criteria,
      formatting: quality.formatting,
    })),
    summary: {
      prompts: prepared.length,
      promptQualityPassed: prepared.filter(({ quality }) => quality.passed).length,
      responsesOk: 0,
      repairs: 0,
    },
  });
  console.log(
    `SKIPPED: sem GROQ_API_KEY. Rubrica local em ${prepared.filter(({ quality }) => quality.passed).length}/${prepared.length} prompts; registo em ${REPORT_PATH}.`,
  );
  process.exit(0);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Free tiers rate-limit by tokens per minute; honour retry-after instead of failing. */
async function requestCompletion(body) {
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
    });
    if (response.status !== 429 || attempt === 4) return response;
    const retryAfter = Number(response.headers.get("retry-after") ?? 0);
    await sleep(Math.min(Math.max(retryAfter, 10) * 1000, 60_000));
  }
  throw new Error("unreachable");
}

async function complete(promptText) {
  const response = await requestCompletion({
    model,
    temperature: 0.35,
    // gpt-oss spends completion tokens on reasoning before the answer; a
    // 500-token cap truncated every sample before any deliverable appeared.
    max_tokens: 8000,
    reasoning_effort: "low",
    messages: [
      { role: "system", content: SECTION_BRIEF },
      { role: "user", content: promptText },
    ],
  });
  if (!response.ok) return { error: `HTTP ${response.status}` };
  const body = await response.json();
  const choice = body.choices?.[0];
  return {
    text: choice?.message?.content ?? "",
    finishReason: choice?.finish_reason ?? null,
    tokens: body.usage?.total_tokens ?? null,
  };
}

function missingSections(result) {
  return result.checks
    .filter((check) => check.score === 0)
    .map((check) => (check.id === "code" ? "Implementação" : check.id === "plan" ? "Plano" : check.id === "parameters" ? "Parâmetros" : check.id === "verification" ? "Verificação" : "Limitações"));
}

const results = [];
for (const { prompt, filled, quality } of prepared) {
  const started = performance.now();
  let attempts = 0;
  let repaired = false;
  let firstAttempt = null;
  try {
    let reply = await complete(filled);
    attempts = 1;
    firstAttempt = reply.error ? { error: reply.error } : null;
    if (!reply.error) {
      const firstResult = evaluateAnswer(reply.text);
      const truncated = reply.finishReason !== "stop";
      if (truncated || !firstResult.passed) {
        // One repair, with the exact missing structure, instead of accepting a
        // partial answer or silently dropping the sample.
        repaired = true;
        const missing = missingSections(firstResult);
        const repairBrief = [
          "A resposta anterior ficou incompleta ou não verificável.",
          truncated ? "Foi cortada pelo limite de tokens." : `Faltou desenvolver: ${missing.length ? missing.join(", ") : "a verificação"}.`,
          "Reescreve a resposta completa e compacta, com as cinco secções: Plano, Implementação, Parâmetros, Verificação, Limitações.",
          "Mantém o mesmo pedido e não repitas desculpas nem meta-comentário.",
          "",
          "Pedido original:",
          filled,
        ].join("\n");
        reply = await complete(repairBrief);
        attempts = 2;
      }
    }
    const latencyMs = Math.round(performance.now() - started);
    if (reply.error) {
      results.push({
        slug: prompt.slug,
        ok: false,
        latencyMs,
        attempts,
        repaired,
        promptScore: quality.score,
        promptPassed: quality.passed,
        error: reply.error,
      });
    } else {
      const answer = evaluateAnswer(reply.text);
      results.push({
        slug: prompt.slug,
        ok: answer.passed && reply.finishReason === "stop",
        latencyMs,
        attempts,
        repaired,
        characters: reply.text.length,
        finishReason: reply.finishReason,
        tokens: reply.tokens ?? null,
        promptScore: quality.score,
        promptPassed: quality.passed,
        promptCriteria: quality.criteria,
        answerScore: answer.score,
        answerPassed: answer.passed,
        answerChecks: answer.checks,
        codeBlocks: answer.codeBlocks,
        firstAttemptIncomplete: Boolean(firstAttempt),
        excerpt: reply.text.slice(0, 800),
      });
    }
  } catch {
    results.push({
      slug: prompt.slug,
      ok: false,
      latencyMs: Math.round(performance.now() - started),
      attempts,
      repaired,
      promptScore: quality.score,
      promptPassed: quality.passed,
      error: "pedido interrompido ou expirou",
    });
  }
  // gpt-oss on the free tier is token-per-minute limited; space the samples.
  await sleep(2_000);
}

const promptsPassed = prepared.filter(({ quality }) => quality.passed).length;
const report = {
  status: results.every((result) => result.ok) && promptsPassed === prepared.length ? "ok" : "partial",
  evaluator: EVALUATOR,
  checkedAt: now,
  model,
  note:
    "A rubrica do pedido é independente do idioma e da formatação. A rubrica da resposta verifica plano, código, parâmetros, verificação e limites; aprovar significa que a resposta contém trabalho verificável, não que tenha sido implementada ou medida.",
  sample: results,
  promptQuality: prepared.map(({ prompt, quality }) => ({
    slug: prompt.slug,
    score: quality.score,
    passed: quality.passed,
    criteria: quality.criteria,
    formatting: quality.formatting,
  })),
  summary: {
    prompts: prepared.length,
    promptQualityPassed: promptsPassed,
    responsesOk: results.filter((result) => result.ok).length,
    repairs: results.filter((result) => result.repaired).length,
  },
};
writeReport(report);

for (const result of results) {
  const checks = result.answerChecks
    ? result.answerChecks.map((entry) => `${entry.id}:${entry.score}`).join(" ")
    : "";
  console.log(
    `${result.ok ? "OK  " : "FALHA"} ${result.slug} pedido=${result.promptScore} resposta=${result.answerScore ?? "—"} ${result.latencyMs ? `${result.latencyMs} ms` : ""} ${result.repaired ? "reparada" : ""} ${checks} ${result.error ?? ""}`,
  );
}
console.log(
  `Rubrica local: ${promptsPassed}/${prepared.length} pedidos. Respostas completas: ${report.summary.responsesOk}/${prepared.length}. Reparações: ${report.summary.repairs}.`,
);
process.exit(report.status === "ok" ? 0 : 1);
