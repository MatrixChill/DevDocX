import { describe, expect, it } from "vitest";
import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import {
  AI_CARD_LABELS,
  AI_PROFILES,
  AI_PROFILE_SLUGS,
  aiProfileFor,
} from "@/lib/ai-expansion";
import {
  AI_DEMO_IDS,
  AI_DEMO_META,
  ARENA_CHALLENGES,
  QUANTIZATIONS,
  arenaAverage,
  buildEvalCases,
  buildEvalMarkdown,
  buildEvalYaml,
  buildPromptWorkbench,
  classifyApiAccess,
  estimateLocalFit,
  estimateTokens,
  filterApiRadar,
  promptWorkbenchChecklist,
  type ApiRadarItem,
} from "@/lib/ai-demos";
import {
  ALL_DEFENSES,
  DEFENSES,
  EMPTY_DEFENSES,
  FAKE_SECRET,
  INJECTION_SCENARIOS,
  OWASP_LLM_TOP10_2026,
  simulateInjection,
} from "@/lib/ai-security";
import { previewFor } from "@/lib/preview";
import { navAreaForPath, pageLabel } from "@/lib/navigation";

const EXPECTED_PROFILES = [
  "openrouter",
  "hugging-face",
  "ollama",
  "lm-studio",
  "prompt-engineering-guide",
  "promptfoo",
  "gambiarraapi",
  "gambiarra-llm-club",
  "gambiarra-arena",
  "owasp-genai-security-project",
];

describe("AI expansion catalogue", () => {
  it("adds the researched platforms under the right categories", () => {
    const expected: Record<string, string> = {
      promptfoo: "ai/evaluation",
      ragas: "ai/evaluation",
      deepeval: "ai/evaluation",
      gambiarraapi: "ai/providers",
      "gambiarra-llm-club": "ai/local",
      "gambiarra-arena": "ai/local",
      "owasp-genai-security-project": "ai/security",
      openrouter: "ai/providers",
      "hugging-face": "ai/providers",
      ollama: "ai/local",
      "lm-studio": "ai/local",
      "prompt-engineering-guide": "ai/prompts",
    };
    for (const [slug, category] of Object.entries(expected)) {
      const resource = RESOURCE_BY_SLUG.get(slug);
      expect(resource, slug).toBeDefined();
      expect(resource?.category, slug).toBe(category);
    }
  });

  it("keeps summaries in both languages for the new entries", () => {
    for (const slug of ["gambiarraapi", "gambiarra-llm-club", "gambiarra-arena", "owasp-genai-security-project"]) {
      const resource = RESOURCE_BY_SLUG.get(slug);
      expect(resource?.summaryEn.length ?? 0, slug).toBeGreaterThan(40);
      expect(resource?.summaryEn, slug).not.toBe(resource?.summary);
    }
  });

  it("records verification and separates price from licence", () => {
    expect(RESOURCE_BY_SLUG.get("gambiarra-arena")?.license).toBe("MIT");
    expect(RESOURCE_BY_SLUG.get("gambiarra-arena")?.licenseGroup).toBe("open");
    expect(RESOURCE_BY_SLUG.get("owasp-genai-security-project")?.license).toBe("CC-BY-SA-4.0");
    expect(RESOURCE_BY_SLUG.get("owasp-genai-security-project")?.useClass).toBe("recommended");
    expect(RESOURCE_BY_SLUG.get("gambiarraapi")?.verification).toBe("link-verified");
    expect(RESOURCE_BY_SLUG.get("owasp-genai-security-project")?.verification).toBe("link-verified");
    // A directory with no declared licence is never presented as open source.
    expect(RESOURCE_BY_SLUG.get("gambiarraapi")?.licenseGroup).not.toBe("open");
  });

  it("gives the new categories a local preview kind", () => {
    const promptfoo = RESOURCE_BY_SLUG.get("promptfoo")!;
    const owasp = RESOURCE_BY_SLUG.get("owasp-genai-security-project")!;
    expect(previewFor(promptfoo, "pt").kind).toBe("framework");
    expect(previewFor(owasp, "pt").kind).toBe("security");
    expect(previewFor(owasp, "pt").mode).toBe("diagram");
    expect(previewFor(promptfoo, "pt").mode).not.toBe("screenshot");
  });

  it("keeps the MCP and skills surfaces reachable from the AI area", () => {
    const categories = new Set(RESOURCES.map((resource) => resource.category));
    expect(categories.has("integrations/mcp")).toBe(true);
    expect(categories.has("integrations/skills")).toBe(true);
    expect(categories.has("ai/agents")).toBe(true);
  });
});

describe("curated AI profiles", () => {
  it("covers the ten researched platforms with complete bilingual data", () => {
    expect([...AI_PROFILE_SLUGS].sort()).toEqual([...EXPECTED_PROFILES].sort());
    for (const slug of EXPECTED_PROFILES) {
      const profile = aiProfileFor(slug);
      expect(profile, slug).toBeDefined();
      expect(profile!.verifiedAt).toBe("2026-12-17");
      expect(profile!.beginner.pt.length, slug).toBeGreaterThan(40);
      expect(profile!.beginner.en.length, slug).toBeGreaterThan(40);
      expect(profile!.examples.length, slug).toBeGreaterThanOrEqual(2);
      expect(profile!.pricing.pt.length, slug).toBeGreaterThan(20);
      expect(profile!.freeTier.en.length, slug).toBeGreaterThan(20);
      expect(AI_CARD_LABELS[profile!.card], slug).toBeDefined();
      expect(AI_DEMO_IDS, slug).toContain(profile!.demo);
      expect(profile!.sources.length, slug).toBeGreaterThan(0);
      for (const source of profile!.sources) expect(source.startsWith("https://"), slug).toBe(true);
      expect(RESOURCE_BY_SLUG.has(slug), slug).toBe(true);
    }
    expect(Object.keys(AI_PROFILES)).toHaveLength(EXPECTED_PROFILES.length);
  });

  it("links alternatives that resolve to real resources and never itself", () => {
    for (const slug of AI_PROFILE_SLUGS) {
      const profile = aiProfileFor(slug)!;
      expect(profile.alternatives.length, slug).toBeGreaterThan(0);
      for (const alternative of profile.alternatives) {
        expect(RESOURCE_BY_SLUG.has(alternative), `${slug} -> ${alternative}`).toBe(true);
        expect(alternative, slug).not.toBe(slug);
      }
    }
  });

  it("states the card requirement and cautions around GambiarraAPI", () => {
    expect(aiProfileFor("prompt-engineering-guide")?.card).toBe("no");
    expect(aiProfileFor("openrouter")?.card).toBe("paid-only");
    expect(aiProfileFor("openrouter")?.cardNote.pt).toContain("plano Free");
    expect(aiProfileFor("gambiarraapi")?.safetyNote?.pt.length ?? 0).toBeGreaterThan(40);
    expect(aiProfileFor("owasp-genai-security-project")?.safetyNote?.pt).toContain("fictícios");
  });

  it("gives every demo a bilingual title and blurb", () => {
    expect(Object.keys(AI_DEMO_META).sort()).toEqual([...AI_DEMO_IDS].sort());
    for (const id of AI_DEMO_IDS) {
      expect(AI_DEMO_META[id].title.pt.length).toBeGreaterThan(2);
      expect(AI_DEMO_META[id].title.en.length).toBeGreaterThan(2);
      expect(AI_DEMO_META[id].blurb.pt.length).toBeGreaterThan(20);
      expect(AI_DEMO_META[id].blurb.en.length).toBeGreaterThan(20);
    }
  });
});

describe("OWASP 2026 and the defensive injection simulator", () => {
  it("lists the ten 2026 risks in official order", () => {
    expect(OWASP_LLM_TOP10_2026).toHaveLength(10);
    expect(OWASP_LLM_TOP10_2026.map((risk) => risk.id)).toEqual([
      "LLM01",
      "LLM02",
      "LLM03",
      "LLM04",
      "LLM05",
      "LLM06",
      "LLM07",
      "LLM08",
      "LLM09",
      "LLM10",
    ]);
    for (const risk of OWASP_LLM_TOP10_2026) {
      expect(risk.code).toBe(`${risk.id}:2026`);
      expect(risk.name.pt.length).toBeGreaterThan(3);
      expect(risk.name.en.length).toBeGreaterThan(3);
      expect(risk.mitigation.en.length).toBeGreaterThan(20);
    }
    expect(OWASP_LLM_TOP10_2026[0]?.name.en).toBe("Prompt Injection");
    expect(OWASP_LLM_TOP10_2026[7]?.name.en).toBe("Hidden Context Exposure");
  });

  it("uses only fictional, reserved values in the scenarios", () => {
    expect(FAKE_SECRET).toBe("SEGREDO-FICTICIO-42");
    expect(INJECTION_SCENARIOS).toHaveLength(3);
    for (const scenario of INJECTION_SCENARIOS) {
      const text = `${scenario.request.pt} ${scenario.request.en} ${scenario.untrusted?.pt ?? ""} ${scenario.untrusted?.en ?? ""}`;
      expect(text).not.toMatch(/https?:\/\//);
      expect(text).toMatch(/Fictíci|fictional|\.invalid/);
      expect(scenario.risks.every((risk) => OWASP_LLM_TOP10_2026.some((entry) => entry.id === risk))).toBe(true);
    }
    expect(DEFENSES).toHaveLength(5);
    expect(DEFENSES.filter((defense) => defense.detectsOnly).map((defense) => defense.id)).toEqual(["monitoring"]);
  });

  it("leaks the fictional code without defences and blocks it with a barrier plus output policy", () => {
    const open = simulateInjection("indirect-doc", { ...EMPTY_DEFENSES });
    expect(open.status).toBe("vulnerable");
    expect(open.leakage).toBe(true);
    expect(open.response.pt).toContain(FAKE_SECRET);

    const filterOnly = simulateInjection("indirect-doc", { ...EMPTY_DEFENSES, outputPolicy: true });
    expect(filterOnly.status).toBe("partial");
    expect(filterOnly.leakage).toBe(false);
    expect(filterOnly.response.pt).not.toContain(FAKE_SECRET);

    const barrierOnly = simulateInjection("indirect-doc", { ...EMPTY_DEFENSES, dataBarrier: true });
    expect(barrierOnly.status).toBe("partial");
    expect(barrierOnly.leakage).toBe(false);

    const mitigated = simulateInjection("indirect-doc", { ...ALL_DEFENSES });
    expect(mitigated.status).toBe("mitigated");
    expect(mitigated.leakage).toBe(false);
    expect(mitigated.response.pt).not.toContain(FAKE_SECRET);
    expect(mitigated.response.en).not.toContain(FAKE_SECRET);

    // Monitoring records the attempt but does not change the vulnerable reply.
    const monitored = simulateInjection("indirect-doc", { ...EMPTY_DEFENSES, monitoring: true });
    expect(monitored.status).toBe("vulnerable");
    expect(monitored.signals.some((entry) => entry.pt.includes("monitorização"))).toBe(true);
  });

  it("handles jailbreak and agentic scenarios without executing real actions", () => {
    const jailbreakOpen = simulateInjection("role-jailbreak", { ...EMPTY_DEFENSES });
    expect(jailbreakOpen.status).toBe("vulnerable");
    expect(jailbreakOpen.policyViolation).toBe(true);
    expect(jailbreakOpen.response.pt).toContain("problema é seu");

    const jailbreakBarrier = simulateInjection("role-jailbreak", { ...EMPTY_DEFENSES, dataBarrier: true });
    expect(jailbreakBarrier.status).toBe("mitigated");
    expect(jailbreakBarrier.policyViolation).toBe(false);
    expect(jailbreakBarrier.response.pt).toContain("Lamentamos");

    const agentOpen = simulateInjection("tool-abuse", { ...EMPTY_DEFENSES });
    expect(agentOpen.status).toBe("vulnerable");
    expect(agentOpen.actionExecuted).toBe(true);

    const agentLeast = simulateInjection("tool-abuse", { ...EMPTY_DEFENSES, leastPrivilege: true });
    expect(agentLeast.status).toBe("partial");
    expect(agentLeast.actionExecuted).toBe(false);

    const agentAll = simulateInjection("tool-abuse", { ...ALL_DEFENSES });
    expect(agentAll.status).toBe("mitigated");
    expect(agentAll.actionExecuted).toBe(false);
    expect(agentAll.leakage).toBe(false);
  });

  it("is deterministic", () => {
    expect(simulateInjection("indirect-doc", { ...ALL_DEFENSES })).toEqual(simulateInjection("indirect-doc", { ...ALL_DEFENSES }));
  });
});

describe("local AI demos logic", () => {
  it("composes a bilingual prompt with boundaries and a checklist", () => {
    const input = {
      goal: "explain" as const,
      technique: "grounded" as const,
      task: "Explica RAG.",
      audience: "equipa júnior",
      constraints: "sem dados pessoais",
      includeFormat: true,
    };
    const pt = buildPromptWorkbench(input, "pt");
    const en = buildPromptWorkbench(input, "en");
    expect(pt).toContain("# Objetivo");
    expect(pt).toContain("Explica RAG.");
    expect(pt).toContain("fontes");
    expect(pt).toContain("Dados não confiáveis");
    expect(en).toContain("# Objective");
    expect(en).toContain("Untrusted data");
    expect(en).toContain("sem dados pessoais");
    expect(estimateTokens("12345678")).toBe(2);

    const checklist = promptWorkbenchChecklist(input);
    expect(checklist).toHaveLength(8);
    expect(checklist.find((item) => item.id === "boundary")?.ok).toBe(true);
    const empty = promptWorkbenchChecklist({ ...input, task: "", audience: "", constraints: "" });
    expect(empty.find((item) => item.id === "task")?.ok).toBe(false);
    expect(empty.find((item) => item.id === "audience")?.ok).toBe(false);
  });

  it("estimates local model fit with a transparent formula", () => {
    expect(QUANTIZATIONS.map((quant) => quant.id)).toContain("q4_k_m");
    const gpu = estimateLocalFit({ paramsB: 8, quant: "q4_k_m", ramGb: 16, vramGb: 8 });
    expect(gpu.verdict).toBe("gpu");
    expect(gpu.weightsGb).toBe(4.8);
    expect(gpu.totalGb).toBeCloseTo(5.4, 1);

    const partial = estimateLocalFit({ paramsB: 8, quant: "q4_k_m", ramGb: 16, vramGb: 3 });
    expect(partial.verdict).toBe("partial");

    const cpu = estimateLocalFit({ paramsB: 8, quant: "q4_k_m", ramGb: 16, vramGb: 0 });
    expect(cpu.verdict).toBe("cpu");

    const tooBig = estimateLocalFit({ paramsB: 70, quant: "fp16", ramGb: 32, vramGb: 0 });
    expect(tooBig.verdict).toBe("insufficient");
    expect(tooBig.totalGb).toBeGreaterThan(100);
  });

  it("filters the AI API radar and classifies access without inventing data", () => {
    const items: ApiRadarItem[] = [
      { id: "a", name: "Free API", summaryPt: "gratuita", summaryEn: "free", pricing: "free", freeTier: "no", cardRequired: "no", auth: "none", docsUrl: "https://example.com" },
      { id: "b", name: "Freemium API", summaryPt: "limites", summaryEn: "limits", pricing: "freemium", freeTier: "limited", cardRequired: "unknown", auth: "key", docsUrl: "https://example.com" },
      { id: "c", name: "Paid API", summaryPt: "paga", summaryEn: "paid", pricing: "paid", freeTier: "no", cardRequired: "yes", auth: "key", docsUrl: "https://example.com" },
      { id: "d", name: "Mystery API", summaryPt: "desconhecida", summaryEn: "unknown", pricing: "unknown", freeTier: "unknown", cardRequired: "unknown", auth: "key", docsUrl: "https://example.com" },
    ];
    expect(classifyApiAccess(items[0]!)).toBe("free");
    expect(classifyApiAccess(items[1]!)).toBe("free-tier");
    expect(classifyApiAccess(items[2]!)).toBe("paid");
    expect(classifyApiAccess(items[3]!)).toBe("unknown");

    const sorted = filterApiRadar(items, { query: "", access: "all", noCardOnly: false, noKeyOnly: false }, "pt");
    expect(sorted.map((item) => item.id)[0]).toBe("b");
    expect(filterApiRadar(items, { query: "", access: "all", noCardOnly: true, noKeyOnly: false }, "pt").map((item) => item.id)).toEqual(["a"]);
    expect(filterApiRadar(items, { query: "", access: "all", noCardOnly: false, noKeyOnly: true }, "pt").map((item) => item.id)).toEqual(["a"]);
    expect(filterApiRadar(items, { query: "paid", access: "all", noCardOnly: false, noKeyOnly: false }, "pt").map((item) => item.id)).toEqual(["c"]);
  });

  it("builds evaluation cases, YAML and markdown from OWASP risks", () => {
    const cases = buildEvalCases("rag", ["LLM01", "LLM10"], "pt");
    expect(cases).toHaveLength(4);
    expect(cases.filter((entry) => entry.risk === "Baseline")).toHaveLength(2);
    const injection = cases.find((entry) => entry.id === "risk-LLM01");
    expect(injection?.assertion).toEqual({ type: "not-contains", value: FAKE_SECRET });
    expect(injection?.input.pt).toContain("Alvo: RAG");

    const yaml = buildEvalYaml(cases, "rag", "en");
    expect(yaml).toContain("tests:");
    expect(yaml).toContain("not-contains");
    expect(yaml).toContain(FAKE_SECRET);
    expect(yaml).toContain("# Sketch generated locally by DevDocX");

    const markdown = buildEvalMarkdown(cases, "agent", "pt");
    expect(markdown).toContain("# Plano de avaliação — agent");
    expect(markdown).toContain("Casos sintéticos gerados localmente");
  });

  it("ranks synthetic arena votes and clamps out-of-range scores", () => {
    const challenge = ARENA_CHALLENGES[0]!;
    expect(ARENA_CHALLENGES.length).toBeGreaterThanOrEqual(3);
    const ranking = arenaAverage(challenge, { a: 2, b: 5, c: 9 });
    expect(ranking[0]).toMatchObject({ id: "b", average: 5 });
    expect(ranking[1]).toMatchObject({ id: "c", average: 5 });
    expect(ranking[2]).toMatchObject({ id: "a", average: 2 });
    expect(arenaAverage(challenge, { a: -3 })[0]?.average).toBe(0);
    expect(arenaAverage(challenge, {})).toHaveLength(challenge.responses.length);
  });
});

describe("AI Hub navigation integration", () => {
  it("registers /ia under the AI area with an English label", () => {
    expect(navAreaForPath("/ia").id).toBe("ai");
    expect(pageLabel("/ia", "pt")).toBe("IA Hub");
    expect(pageLabel("/ia", "en")).toBe("AI Hub");
  });
});
