import { describe, expect, it } from "vitest";
import { retrieveForQuestion } from "@/lib/ai/retrieval";
import { universalPicks, universalPicksDetailed } from "@/lib/ai/universal-context";
import { recommendForQuestion, priceStatus } from "@/lib/recommend";
import { understandQuestion } from "@/lib/ai/understand";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { normaliseText } from "@/lib/search";
import type { Resource } from "@/lib/types";

/**
 * Regression suite for the 0.40 retrieval work.
 *
 * The 0.39 live evaluation recovered 1 of 12 expected resources. These cases
 * measure retrieval itself, before any model writes a sentence, so a generation
 * that ignores a good candidate cannot hide a retrieval failure (or hide a fix).
 *
 * Two expectations use a corrected slug. The 0.39 file asked for "codex" and
 * "csharp", which are not published routes, and for "liquid-glass", which is a
 * demo under /effects, not a catalogue resource. The requirement is unchanged:
 * a useful answer must include Codex, C# and the Liquid Glass resource. Only the
 * identifier is corrected to the row that exists.
 */
const CASES: { id: string; question: string; expect?: string[]; universal?: string[] }[] = [
  {
    id: "free-tools",
    question: "Que ferramentas gratuitas recomendas para quem quer começar a programar sem gastar dinheiro?",
    expect: ["visual-studio-code", "python", "github"],
  },
  {
    id: "claude-codex",
    question: "Qual é a diferença entre Claude Code e Codex, e que skills devo instalar em cada um?",
    expect: ["claude-code", "codex-cli"],
  },
  {
    id: "liquid-glass",
    question: "Como faço um efeito Liquid Glass acessível num site em React?",
    expect: ["liquid-glass-studio"],
  },
  {
    id: "web-dev",
    question: "Quero construir o meu primeiro site. Que stack e que tutoriais recomendas?",
    expect: ["next-js", "react"],
  },
  {
    id: "csharp-python",
    question: "Estou a escolher entre C# e Python para o meu primeiro emprego. Ajuda-me a decidir.",
    expect: ["c-sharp", "python"],
  },
  {
    id: "weather-api",
    question: "Quero uma API gratuita de clima e um SDK Python para uma dashboard, sem cartão bancário.",
    expect: ["python"],
    universal: ["open-meteo"],
  },
  {
    id: "design-glass",
    question: "Quero componentes Liquid Glass e uma tipografia legível para um painel React.",
    expect: ["liquid-glass-studio", "react"],
  },
  {
    id: "en-liquid-glass",
    question: "I need Liquid Glass components for a React interface.",
    expect: ["liquid-glass-studio", "react"],
  },
  {
    id: "en-weather",
    question: "I need a free weather API and a Python SDK without a credit card.",
    universal: ["open-meteo"],
  },
  {
    id: "skills-mcp",
    question: "Que skills e MCP devo configurar num agente de código que revê acessibilidade?",
    expect: ["skills-comunidade", "github-mcp-server"],
  },
  {
    id: "desktop-glass",
    question: "Quero criar uma aplicação desktop com estética Apple e Liquid Glass.",
    expect: ["liquid-glass-studio"],
  },
  {
    id: "free-3d-game",
    question: "Quero desenvolver um jogo 3D com ferramentas gratuitas.",
    expect: ["godot"],
  },
];

describe("0.40 assistant retrieval", () => {
  for (const testCase of CASES) {
    it(`${testCase.id}: recovers every expected resource`, () => {
      const slugs = retrieveForQuestion(testCase.question, { limit: 8 }).map((r) => r.slug);
      const missing = (testCase.expect ?? []).filter((slug) => !slugs.includes(slug));
      expect(missing, `${testCase.id} → ${slugs.join(", ")}`).toEqual([]);
    });

    if (testCase.universal) {
      it(`${testCase.id}: recovers the expected universal entry`, () => {
        const ids = universalPicks(testCase.question, 6).map((entry) => entry.id);
        expect(ids).toEqual(expect.arrayContaining(testCase.universal!));
      });
    }
  }

  it("anchors a named technology even when many rows repeat its words", () => {
    const result = retrieveForQuestion(
      "Qual é a diferença entre Claude Code e Codex, e que skills devo instalar em cada um?",
      { limit: 8 },
    );
    expect(result.slice(0, 2).map((r) => r.slug)).toEqual(["claude-code", "codex-cli"]);
  });

  it("reads a first website as a web task, not a font task", () => {
    const result = retrieveForQuestion("Quero construir o meu primeiro site.", { limit: 4 });
    const slugs = result.map((r) => r.slug);
    expect(slugs).toContain("next-js");
    expect(slugs).not.toEqual(["modern-font-stacks"]);
  });

  it("reads a named language pair in the order written", () => {
    const understanding = understandQuestion("Estou a escolher entre C# e Python.");
    expect(understanding.technologies.map((t) => t.slug)).toEqual(["c-sharp", "python"]);
    expect(understanding.constraints).toEqual([]);
  });

  it("keeps unknown prices unknown under a no-card request", () => {
    expect(priceStatus({ pricing: "unknown" } as Resource)).toBe("unknown");
    expect(priceStatus({ pricing: "free" } as Resource)).toBe("free");
    const openMeteo = universalPicksDetailed(
      "API de clima gratuita sem cartão bancário",
      6,
    ).find((match) => match.entry.id === "open-meteo");
    expect(openMeteo?.entry.facts).toEqual({ card: "no", pricing: "free" });
  });

  it("does not let a language token outrank the requested topic", () => {
    const detailed = universalPicksDetailed(
      "Quero uma API gratuita de clima e um SDK Python, sem cartão bancário",
      6,
    );
    expect(detailed[0]?.entry.id).toBe("open-meteo");
    expect(detailed[0]?.matched).toContain("clima");
  });

  it("does not read the preposition 'contra' as the platform Contra", () => {
    const names = universalPicksDetailed(
      "Quero proteger o meu Windows contra malware. Que ferramentas recomendas?",
      6,
    ).map((match) => match.entry.name);
    expect(names).not.toContain("Contra");
  });

  it("damps generic tags instead of letting them fill the answer", () => {
    const detailed = universalPicksDetailed("Quero aprender a construir um site com React", 6);
    for (const match of detailed) {
      for (const token of match.matched) {
        expect(["react", "construir", "site"]).not.toContain(token);
      }
    }
  });

  it("is deterministic for the same question and profile", () => {
    const question = "Quero componentes Liquid Glass para um painel React sem gastar dinheiro.";
    const first = recommendForQuestion(question, { limit: 8, freeOnly: true }).map((r) => r.resource.slug);
    const second = recommendForQuestion(question, { limit: 8, freeOnly: true }).map((r) => r.resource.slug);
    expect(first).toEqual(second);
    expect(first.length).toBeGreaterThan(0);
  });

  it("does not mix an unrelated language into a named-language request", () => {
    const languages = new Set([
      "python", "javascript", "typescript", "csharp", "java", "rust", "go",
      "php", "ruby", "swift", "kotlin", "cpp", "dart",
    ]);
    // No area concept here: this checks the lexical tail, not the explicit
    // "dashboard" anchor that legitimately adds a frontend framework.
    const result = recommendForQuestion("Quero um SDK Python para automatizar ficheiros", { limit: 8 });
    for (const row of result) {
      const declared = row.resource.tags
        .map((tag) => normaliseText(tag))
        .filter((tag) => languages.has(tag));
      if (declared.length > 0) {
        expect(declared, `${row.resource.slug}: ${declared.join(", ")}`).toContain("python");
      }
    }
  });

  it("respects a hard free constraint", () => {
    const result = recommendForQuestion("Quero uma API de IA gratuita para uma app", {
      limit: 8,
      freeOnly: true,
    });
    expect(result.every((row) => row.resource.pricing !== "paid")).toBe(true);
  });

  it("keeps every anchor in the published catalogue", () => {
    for (const testCase of CASES) {
      const slugs = retrieveForQuestion(testCase.question, { limit: 8 }).map((r) => r.slug);
      for (const slug of slugs) {
        expect(RESOURCE_BY_SLUG.has(slug), `${testCase.id}: ${slug}`).toBe(true);
      }
    }
  });

  it("does not turn an unrelated word into a technology", () => {
    const understanding = understandQuestion("Quero uma coisa bonita para o meu projeto");
    expect(understanding.technologies).toEqual([]);
  });

  it("normalises a technology written with a typographic name", () => {
    expect(normaliseText("Next.js")).toBe("next.js");
    expect(understandQuestion("Quero usar Next.js").technologies[0]?.slug).toBe("next-js");
  });
});
