#!/usr/bin/env node
/**
 * Evaluate answer quality, not just latency.
 *
 * Against a running server (default http://127.0.0.1:3101):
 *  - asks real questions across the product's areas;
 *  - asks /api/recommend the same question and records which expected rows the
 *    deterministic engine found, so retrieval quality is measured separately
 *    from what the language model chose to mention;
 *  - extracts every "Nome (slug)" citation and checks the slug against the
 *    published routes in /sitemap.xml, so an invented resource is caught;
 *  - checks that a "Fontes:" line exists and that the same question answered
 *    for a beginner and for an experienced profile does not come back identical;
 *  - writes docs/ai-eval.json. No key is read or printed: the server owns it.
 *
 * Usage: node scripts/ai-eval.mjs [baseUrl]
 *
 * AI_EVAL_ONLY=id1,id2  runs a subset and merges it with the previous report.
 * AI_EVAL_FRESH=1       discards the previous report: every row must be measured
 *                       again in this run. Use it for a release, never for a
 *                       single repaired question.
 * AI_EVAL_SKIP_ADAPT=1  skips the two profile-adaptation requests, so a fresh
 *                       12-question run stays inside the free request limit.
 */
import fs from "node:fs";

const base = process.argv[2] ?? "http://127.0.0.1:3101";
const outPath = "docs/ai-eval.json";
const fresh = process.env.AI_EVAL_FRESH === "1";
const skipAdaptation = fresh || process.env.AI_EVAL_SKIP_ADAPT === "1";

const QUESTIONS = [
  {
    id: "free-tools",
    area: "Ferramentas gratuitas",
    question: "Que ferramentas gratuitas recomendas para quem quer começar a programar sem gastar dinheiro?",
    expects: ["visual-studio-code", "github", "python"],
  },
  {
    id: "popular-skills",
    area: "Skills populares",
    question: "Quais são as skills mais populares para agentes de código e porque são usadas?",
    expects: [],
  },
  {
    id: "claude-codex",
    area: "Claude Code e Codex",
    question: "Qual é a diferença entre Claude Code e Codex, e que skills devo instalar em cada um?",
    // 0.40: `codex` is not a published route; the Codex CLI row is codex-cli.
    expects: ["claude-code", "codex-cli"],
  },
  {
    id: "liquid-glass",
    area: "Liquid Glass",
    question: "Como faço um efeito Liquid Glass acessível num site em React?",
    // 0.40: `liquid-glass` is a demo under /effects; the catalogue row is
    // Liquid Glass Studio. The requirement is the same resource, named right.
    expects: ["liquid-glass-studio"],
  },
  {
    id: "web-dev",
    area: "Desenvolvimento web",
    question: "Quero construir o meu primeiro site. Que stack e que tutoriais recomendas?",
    expects: ["next-js", "react"],
  },
  {
    id: "csharp-python",
    area: "C# e Python",
    question: "Estou a escolher entre C# e Python para o meu primeiro emprego. Ajuda-me a decidir.",
    // 0.40: the published slug is c-sharp, not csharp.
    expects: ["c-sharp", "python"],
  },
  {
    id: "project",
    area: "Criação de projetos",
    question: "Tenho uma ideia para uma app de hábitos. Como a transformo num projeto organizado?",
    expects: [],
  },
  {
    id: "visual-prompts",
    area: "Prompts e componentes visuais",
    question: "Preciso de componentes visuais diferentes do habitual e de um prompt para os pedir a um agente.",
    expects: [],
  },
  {
    id: "api-sdk-weather",
    area: "API e SDK combinados",
    question: "Quero uma API gratuita de clima e um SDK Python para uma dashboard, sem cartão bancário.",
    expects: ["open-meteo"],
  },
  {
    id: "design-components-glass",
    area: "Design e componentes",
    question: "Quero componentes Liquid Glass e uma tipografia legível para um painel React.",
    expects: ["liquid-glass-studio"],
  },
  {
    id: "skills-mcp-agent",
    area: "Skills e MCPs",
    question: "Que skills e MCP devo configurar num agente de código que revê acessibilidade?",
    expects: [],
  },
  {
    id: "idea-environment-board",
    area: "Ideia, ambiente e board",
    question: "Tenho uma ideia de app de hábitos. Quero um plano com ambiente, recursos e passos para o Workspace.",
    expects: [],
  },
];

async function sitemapSlugs() {
  const response = await fetch(`${base}/sitemap.xml`);
  if (!response.ok) throw new Error(`sitemap ${response.status}`);
  const xml = await response.text();
  const slugs = new Set();
  for (const match of xml.matchAll(/\/resources\/([a-z0-9-]+)/g)) slugs.add(match[1]);
  return slugs;
}

async function deterministicRecommendations(question) {
  try {
    const response = await fetch(`${base}/api/recommend?q=${encodeURIComponent(question)}&limit=8`);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

async function ask(question, profile, { retry = true } = {}) {
  const started = performance.now();
  const response = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: question }], profile }),
  });
  const latencyMs = Math.round(performance.now() - started);
  const text = await response.text();
  if (response.status === 429 && retry) {
    // The route allows 12 requests / 10 minutes per client. Waiting once is the
    // honest way to finish the sample; the limit itself is not bypassed.
    console.log("429 — a aguardar 65 s pela janela do limite...");
    await new Promise((resolve) => setTimeout(resolve, 65_000));
    return ask(question, profile, { retry: false });
  }
  return { status: response.status, latencyMs, text, model: response.headers.get("x-devdocx-model") };
}

const slugs = await sitemapSlugs();
console.log(`${slugs.size} recursos publicados no sitemap.`);

/** Models sometimes copy a typographic hyphen; it is not a different slug. */
function normaliseDashes(text) {
  return text.replace(/[\u2010-\u2015\u2212]/g, "-");
}

const results = [];
const only = process.env.AI_EVAL_ONLY?.split(",").map((id) => id.trim()).filter(Boolean);
const selected = only?.length ? QUESTIONS.filter((item) => only.includes(item.id)) : QUESTIONS;

for (const item of selected) {
  const answer = await ask(item.question, { level: "guided", goal: "learn", freeOnly: false });
  answer.text = normaliseDashes(answer.text);
  // A parenthetical is a citation candidate when it looks like a slug: an
  // existing route, or at least one hyphen. "(opcional)" is prose.
  const parentheticals = [...answer.text.matchAll(/\(([a-z0-9][a-z0-9-]{1,60})\)/g)]
    .map((m) => m[1])
    // A port range such as "(1024-65535)" has a hyphen but cannot be a slug.
    .filter((slug) => /[a-z]/.test(slug))
    .filter((slug) => slugs.has(slug) || slug.includes("-"));
  // A resource citation uses the documented "Name (slug)" form, with a
  // capitalised or bold name. A technical term written in lower-case prose —
  // "reflect instantly (hot-reload)" — is not a claim that a resource exists.
  const citationForm = new Set(
    [...answer.text.matchAll(/(?:\*\*)?([A-ZÀ-Ý0-9][^()\n]{1,60}?)\s*\(([a-z0-9][a-z0-9-]{1,60})\)/g)]
      .map((match) => match[2])
      .filter((slug) => /[a-z]/.test(slug)),
  );
  const cited = parentheticals.filter((slug) => slugs.has(slug) || citationForm.has(slug));
  const proseParentheticals = parentheticals.filter(
    (slug) => !slugs.has(slug) && !citationForm.has(slug),
  );
  const unique = [...new Set(cited)];
  const invented = unique.filter((slug) => !slugs.has(slug));
  const hasSources = /Fontes:\s*\S+/i.test(answer.text);
  const deterministic = await deterministicRecommendations(item.question);
  const retrievalResources = (deterministic?.resources ?? []).map((row) => row.slug);
  const retrievalUniversal = (deterministic?.universal ?? []).map((row) => String(row.ref).split(":")[1]);
  // A universal entry has no "Name (slug)" citation format: the model links
  // its href. Naming it is a real recommendation, so measure the name too.
  const universalNames = new Map(
    (deterministic?.universal ?? []).map((row) => [String(row.ref).split(":")[1], String(row.name)]),
  );
  const namedUniversalHits = item.expects.filter((slug) => {
    const name = universalNames.get(slug);
    return name ? answer.text.toLowerCase().includes(name.toLowerCase()) : false;
  });
  const modelPool = new Set([...unique, ...namedUniversalHits]);
  const expectedHits = item.expects.filter((slug) => modelPool.has(slug));
  const retrievalPool = new Set([...retrievalResources, ...retrievalUniversal]);
  const retrievalHits = item.expects.filter((slug) => retrievalPool.has(slug));
  results.push({
    id: item.id,
    area: item.area,
    question: item.question,
    status: answer.status,
    rateLimited: answer.status === 429,
    latencyMs: answer.latencyMs,
    characters: answer.text.length,
    cited: unique,
    inventedSlugs: invented,
    hasSources,
    expectedHits,
    expectedMisses: item.expects.filter((slug) => !modelPool.has(slug)),
    universalNameHits: namedUniversalHits,
    proseParentheticals,
    retrieval: {
      resources: retrievalResources,
      universal: retrievalUniversal,
      hits: retrievalHits,
      misses: item.expects.filter((slug) => !retrievalPool.has(slug)),
    },
    model: answer.model,
    answer: answer.text,
  });
  console.log(
    `${answer.status} ${String(answer.latencyMs).padStart(5)} ms  ${item.area.padEnd(26)} slugs=${unique.length} inventados=${invented.length} fontes=${hasSources} retrieval=${retrievalHits.length}/${item.expects.length}`,
  );
  await new Promise((resolve) => setTimeout(resolve, 1200));
}

// Same question, two profiles: the answer has to adapt, not repeat. A filtered
// run must cost one request per question, or the free tier returns 429.
let adaptation = null;
if (!only?.length && !skipAdaptation) {
  const profileQuestion = "O que devo instalar primeiro para trabalhar com React?";
  const guided = await ask(profileQuestion, { level: "guided", goal: "learn", freeOnly: true });
  await new Promise((resolve) => setTimeout(resolve, 1200));
  const direct = await ask(profileQuestion, { level: "direct", goal: "build", freeOnly: false });
  adaptation = {
    question: profileQuestion,
    guidedStatus: guided.status,
    directStatus: direct.status,
    compared: guided.status === 200 && direct.status === 200,
    identical: guided.text.trim() === direct.text.trim(),
    guidedCharacters: guided.text.length,
    directCharacters: direct.text.length,
    guidedMentionsCommand: /npm |npx |pnpm |yarn /.test(guided.text),
    directMentionsCommand: /npm |npx |pnpm |yarn /.test(direct.text),
  };
}

// A filtered run keeps the rows it did not measure, so separate runs build one
// report instead of overwriting it with a single question.
let mergedResults = results;
if (!fresh && only?.length && fs.existsSync(outPath)) {
  try {
    const previous = JSON.parse(fs.readFileSync(outPath, "utf8"));
    const measured = new Set(results.map((row) => row.id));
    const kept = (previous.results ?? []).filter((row) => !measured.has(row.id));
    mergedResults = [...kept, ...results];
  } catch {
    mergedResults = results;
  }
}

const failed = results.filter((row) => row.status !== 200 && row.status !== 429);
const rateLimited = results.filter((row) => row.status === 429).length;
const invented = results.flatMap((row) => row.inventedSlugs.map((slug) => ({ area: row.area, slug })));
const owned = (fn) => mergedResults.reduce(fn, 0);
const mergedInvented = mergedResults.flatMap((row) => row.inventedSlugs.map((slug) => ({ area: row.area, slug })));
const report = {
  checkedAt: new Date().toISOString(),
  base,
  fresh,
  summary: {
    questions: mergedResults.length,
    answered: mergedResults.filter((row) => row.status === 200).length,
    failed: mergedResults.filter((row) => row.status !== 200 && row.status !== 429).length,
    rateLimited: mergedResults.filter((row) => row.status === 429).length,
    inventedSlugCount: mergedInvented.length,
    answersWithSources: mergedResults.filter((row) => row.hasSources).length,
    medianLatencyMs: mergedResults.map((row) => row.latencyMs).sort((a, b) => a - b)[Math.floor(mergedResults.length / 2)] ?? null,
    expectedResourceHits: owned((sum, row) => sum + row.expectedHits.length),
    expectedResourceMisses: owned((sum, row) => sum + row.expectedMisses.length),
    retrievalHits: owned((sum, row) => sum + (row.retrieval?.hits?.length ?? 0)),
    retrievalMisses: owned((sum, row) => sum + (row.retrieval?.misses?.length ?? 0)),
    retrievalMeasured: mergedResults.filter((row) => row.retrieval).length,
  },
  invented: mergedInvented,
  adaptation,
  results: mergedResults,
};

fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report.summary));
console.log(`Relatório: ${outPath}`);
process.exit(failed.length > 0 || invented.length > 0 ? 1 : 0);
