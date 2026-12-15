import { describe, expect, it } from "vitest";
import { ASSISTANT_EVAL_038 } from "@/lib/assistant-eval-038";
import { retrieveForQuestion } from "@/lib/ai/retrieval";
import { universalPicks } from "@/lib/ai/universal-context";
import { normaliseText } from "@/lib/search";

describe("0.38 assistant relevance evaluation", () => {
  it("has bilingual cases and no duplicate ids", () => {
    expect(ASSISTANT_EVAL_038.length).toBeGreaterThanOrEqual(10);
    expect(new Set(ASSISTANT_EVAL_038.map((entry) => entry.id)).size).toBe(ASSISTANT_EVAL_038.length);
    expect(ASSISTANT_EVAL_038.some((entry) => entry.locale === "pt")).toBe(true);
    expect(ASSISTANT_EVAL_038.some((entry) => entry.locale === "en")).toBe(true);
  });

  for (const entry of ASSISTANT_EVAL_038) {
    it(`${entry.id}: finds a real area for "${entry.question}"`, () => {
      const resources = retrieveForQuestion(entry.question, { limit: 8 });
      expect(resources.length, entry.id).toBeGreaterThanOrEqual(2);

      const categories = resources.map((resource) => resource.category);
      const matched = categories.filter((category) => entry.expectedCategories.includes(category));
      expect(
        matched.length,
        `${entry.id} → ${resources.map((resource) => `${resource.slug}:${resource.category}`).join(", ")}`,
      ).toBeGreaterThan(0);

      for (const resource of resources) {
        expect(resource.useClass, `${entry.id} → ${resource.slug}`).not.toBe("threat-analysis");
      }
    });
  }

  it("keeps partial questions honest instead of returning the whole catalogue", () => {
    const resources = retrieveForQuestion("quero uma coisa bonita", { limit: 8 });
    expect(resources.length).toBeLessThanOrEqual(8);
  });

  it("finds a named universal resource in both languages", () => {
    for (const question of ["quero usar Stripe para cobrar", "I want to use Stripe for billing"]) {
      const picks = universalPicks(question, 6);
      expect(picks.length, question).toBeGreaterThan(0);
      expect(
        picks.some((pick) => normaliseText(pick.name).includes("stripe")),
        `${question} → ${picks.map((pick) => pick.name).join(", ")}`,
      ).toBe(true);
    }
  });
});
