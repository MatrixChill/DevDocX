import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { recommendForQuestion, type Recommendation } from "@/lib/recommend";
import { EMPTY_QUERY, searchResources } from "@/lib/search";
import { RESOURCES } from "@/lib/catalog";

/**
 * A small, labelled evaluation of recommendation quality.
 *
 * Each case says what a good answer must contain, not the exact order: there is
 * usually more than one defensible tool. `expectedAny` is the set of catalogue
 * slugs that would satisfy the request; `freeOnly` and `os` are hard profile
 * constraints. The baseline is the old strict search (every token must match,
 * featured fallback), measured with the same cases so the comparison is fair.
 */

type Case = {
  id: string;
  query: string;
  expectedAny: string[];
  freeOnly?: boolean;
  os?: string;
  category: string;
};

const CASES: Case[] = [
  {
    id: "learn-free",
    query: "Quero aprender a programar de graça, por onde começo?",
    expectedAny: ["freecodecamp", "mdn-learn", "exercism", "roadmap-sh"],
    freeOnly: true,
    category: "aprendizagem",
  },
  {
    id: "light-editor",
    query: "Um editor leve para um portátil fraco, sem Electron",
    expectedAny: ["zed", "helix", "lapce", "sublime-text"],
    category: "desempenho",
  },
  {
    id: "ui-design",
    query: "Ferramenta para desenhar interfaces e protótipos",
    expectedAny: ["figma", "penpot"],
    category: "design",
  },
  {
    id: "terminal-agent",
    query: "Agente de código que corre no terminal",
    expectedAny: ["claude-code", "codex-cli", "opencode", "aider"],
    category: "agentes",
  },
  {
    id: "mcp-docs",
    query: "Servidor MCP para documentação atualizada de bibliotecas",
    expectedAny: ["context7"],
    category: "mcp",
  },
  {
    id: "database",
    query: "Base de dados relacional open source para começar",
    expectedAny: ["postgresql", "sqlite", "mariadb", "mysql"],
    category: "dados",
  },
  {
    id: "browser-tests",
    query: "Testar uma aplicação web em vários browsers",
    expectedAny: ["playwright"],
    category: "testes",
  },
  {
    id: "publish-free",
    query: "Publicar um site sem pagar alojamento",
    expectedAny: ["vercel", "netlify", "cloudflare-workers", "coolify"],
    freeOnly: true,
    category: "publicação",
  },
  {
    id: "3d",
    query: "Animações 3D no browser com React",
    expectedAny: ["three-js", "react-three-fiber", "spline"],
    category: "3d",
  },
  {
    id: "vscode",
    query: "Extensões úteis para VS Code",
    expectedAny: ["gitlens", "error-lens", "docker-vs-code", "tailwind-css-intellisense", "vitest-vs-code"],
    category: "editor",
  },
  {
    id: "figma-alt",
    query: "Alternativa open source ao Figma",
    expectedAny: ["penpot"],
    category: "open source",
  },
  {
    id: "skills",
    query: "Skills para agentes que mudem o comportamento",
    expectedAny: ["impeccable", "agent-skills", "superpowers", "verification-before-completion-superpowers"],
    category: "skills",
  },
  {
    id: "windows",
    query: "IDE para Windows com suporte a C#",
    expectedAny: ["visual-studio", "visual-studio-code", "rider"],
    os: "windows",
    category: "sistema operativo",
  },
];

const NONSENSE = "xyzzy plugh qwertyuiop";

function baseline(query: string, freeOnly = false): string[] {
  const result = searchResources({ ...EMPTY_QUERY, q: query, perPage: 8 });
  let items = result.items;
  if (items.length === 0) items = RESOURCES.filter((resource) => resource.featured);
  return items.filter((resource) => !freeOnly || resource.pricing !== "paid").slice(0, 5).map((r) => r.slug);
}

function hit(expectedAny: string[], slugs: string[]): boolean {
  return expectedAny.some((slug) => slugs.includes(slug));
}

function top(recs: Recommendation[]): string[] {
  return recs.slice(0, 5).map((rec) => rec.resource.slug);
}

describe("recommendation evaluation", () => {
  it("beats the strict-search baseline without breaking hard constraints", () => {
    let engineHits = 0;
    let baselineHits = 0;
    let freeCases = 0;
    let freeCorrect = 0;
    const byCategory: Record<string, { engine: boolean; baseline: boolean }> = {};
    const details: {
      id: string;
      category: string;
      query: string;
      expectedAny: string[];
      engineTop: string[];
      baselineTop: string[];
      engineHit: boolean;
      baselineHit: boolean;
      reasons: string[];
    }[] = [];

    for (const testCase of CASES) {
      const recs = recommendForQuestion(testCase.query, {
        freeOnly: testCase.freeOnly,
        os: testCase.os,
        limit: 8,
      });
      const engineSlugs = top(recs);
      const baselineSlugs = baseline(testCase.query, testCase.freeOnly);
      const engineHit = hit(testCase.expectedAny, engineSlugs);
      const baseHit = hit(testCase.expectedAny, baselineSlugs);
      if (engineHit) engineHits += 1;
      if (baseHit) baselineHits += 1;
      byCategory[testCase.category] = { engine: engineHit, baseline: baseHit };

      if (testCase.freeOnly) {
        freeCases += 1;
        const paid = recs.slice(0, 5).filter((rec) => rec.resource.pricing === "paid");
        if (paid.length === 0) freeCorrect += 1;
      }

      details.push({
        id: testCase.id,
        category: testCase.category,
        query: testCase.query,
        expectedAny: testCase.expectedAny,
        engineTop: engineSlugs,
        baselineTop: baselineSlugs,
        engineHit,
        baselineHit: baseHit,
        reasons: recs.slice(0, 5).flatMap((rec) => rec.reasons),
      });
    }

    const nonsense = recommendForQuestion(NONSENSE, { limit: 8 });
    const ambiguous = recommendForQuestion("algo para o meu projeto", { limit: 8 });
    const strong = recommendForQuestion("base de dados relacional open source", { limit: 1 });
    const diverse = recommendForQuestion("Claude Code skills plugins", { limit: 8 });
    const families = new Map<string, number>();
    for (const rec of diverse) {
      const family = rec.resource.name.split(" ")[0]?.toLowerCase() ?? rec.resource.slug;
      families.set(family, (families.get(family) ?? 0) + 1);
    }

    const metrics = {
      generatedAt: new Date().toISOString(),
      cases: CASES.length,
      hitAt5: { engine: engineHits / CASES.length, baseline: baselineHits / CASES.length },
      freeOnly: { cases: freeCases, correct: freeCorrect },
      nonsenseResults: nonsense.length,
      ambiguousTopScore: ambiguous[0]?.score ?? 0,
      strongTopScore: strong[0]?.score ?? 0,
      maxSameFamily: Math.max(...families.values()),
      reasonsCoverage: details.every((detail) => detail.reasons.length > 0),
      byCategory,
      details,
    };

    writeFileSync("docs/recommend-eval.json", `${JSON.stringify(metrics, null, 2)}\n`);

    expect(engineHits / CASES.length).toBeGreaterThanOrEqual(0.75);
    expect(engineHits).toBeGreaterThanOrEqual(baselineHits);
    expect(freeCases).toBeGreaterThan(0);
    expect(freeCorrect).toBe(freeCases);
    expect(nonsense).toEqual([]);
    expect(ambiguous[0]?.score ?? 0).toBeLessThan(strong[0]?.score ?? 0);
    expect(Math.max(...families.values())).toBeLessThanOrEqual(2);
  });
});
