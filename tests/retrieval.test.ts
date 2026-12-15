import { describe, expect, it } from "vitest";
import { questionTokens, retrieveForQuestion } from "@/lib/ai/retrieval";

describe("assistant retrieval", () => {
  it("drops stopwords instead of requiring them in a resource", () => {
    const tokens = questionTokens("Quais são as skills mais populares para agentes de código?");
    expect(tokens).toContain("skills");
    expect(tokens).not.toContain("quais");
    expect(tokens).not.toContain("para");
    expect(tokens).not.toContain("são");
  });

  it("finds the skill catalogue for a natural-language question", () => {
    const results = retrieveForQuestion("Quais são as skills mais populares para agentes de código?");
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((r) => r.category === "integrations/skills")).toBe(true);
  });

  it("finds both named agents when the question names them", () => {
    const slugs = retrieveForQuestion("Qual é a diferença entre Claude Code e Codex?").map((r) => r.slug);
    expect(slugs).toContain("claude-code");
    expect(slugs).toContain("codex-cli");
  });

  it("brings the glass effects for a Liquid Glass question", () => {
    const results = retrieveForQuestion("Como faço um efeito Liquid Glass acessível em React?");
    expect(results.some((r) => r.category === "design/effects")).toBe(true);
  });

  it("respects the free-only profile", () => {
    const results = retrieveForQuestion("Que ferramentas recomendas para começar?", { freeOnly: true });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((r) => r.pricing !== "paid")).toBe(true);
  });

  it("never returns the same resource twice", () => {
    const slugs = retrieveForQuestion("skills mcp plugins claude codex react python design").map((r) => r.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("is deterministic", () => {
    const first = retrieveForQuestion("Quero começar um site em React").map((r) => r.slug);
    const second = retrieveForQuestion("Quero começar um site em React").map((r) => r.slug);
    expect(first).toEqual(second);
  });
});
