import { describe, expect, it } from "vitest";
import { ASSISTANT_EVAL_040 } from "@/lib/assistant-eval-040";
import { retrieveForQuestion } from "@/lib/ai/retrieval";
import { universalPicks, universalPicksDetailed } from "@/lib/ai/universal-context";
import { priceStatus, recommendForQuestion } from "@/lib/recommend";
import { understandQuestion } from "@/lib/ai/understand";
import { RESOURCES_BY_CATEGORY } from "@/lib/catalog";
import { normaliseText } from "@/lib/search";
import type { Resource } from "@/lib/types";

const CASES = ASSISTANT_EVAL_040;
const RETRIEVED = new Map(
  CASES.map((entry) => [entry.id, retrieveForQuestion(entry.question, { limit: 8 })]),
);

function categoryHit(entry: (typeof CASES)[number]): boolean {
  const categories = new Set((RETRIEVED.get(entry.id) ?? []).map((resource) => resource.category));
  return entry.expectedCategories.some((category) => categories.has(category));
}

describe("0.40 held-out assistant evaluation", () => {
  it("has at least 50 independent cases in both languages", () => {
    expect(CASES.length).toBeGreaterThanOrEqual(50);
    expect(new Set(CASES.map((entry) => entry.id)).size).toBe(CASES.length);
    expect(CASES.filter((entry) => entry.locale === "pt").length).toBeGreaterThanOrEqual(20);
    expect(CASES.filter((entry) => entry.locale === "en").length).toBeGreaterThanOrEqual(20);
    for (const entry of CASES) {
      for (const category of entry.expectedCategories) {
        expect(RESOURCES_BY_CATEGORY.has(category), `${entry.id}: ${category}`).toBe(true);
      }
    }
  });

  it("reaches the expected area in at least 90% of cases", () => {
    const hits = CASES.filter(categoryHit);
    const ratio = hits.length / CASES.length;
    const missed = CASES.filter((entry) => !categoryHit(entry)).map((entry) => entry.id);
    expect(ratio, `missed: ${missed.join(", ")}`).toBeGreaterThanOrEqual(0.9);
  });

  it("keeps the hit rate in each language above 85%", () => {
    for (const locale of ["pt", "en"] as const) {
      const cases = CASES.filter((entry) => entry.locale === locale);
      const ratio = cases.filter(categoryHit).length / cases.length;
      expect(ratio, locale).toBeGreaterThanOrEqual(0.85);
    }
  });

  it("returns unique published resources and never a threat-analysis row", () => {
    for (const [id, resources] of RETRIEVED) {
      expect(resources.length, id).toBeLessThanOrEqual(8);
      expect(new Set(resources.map((resource) => resource.slug)).size, id).toBe(resources.length);
      for (const resource of resources) {
        expect(resource.slug, `${id}: ${resource.slug}`).toMatch(/^[a-z0-9-]+$/);
        expect(resource.useClass, `${id}: ${resource.slug}`).not.toBe("threat-analysis");
      }
    }
  });

  it("honours a free request without presenting a trial or usage plan as free", () => {
    for (const entry of CASES.filter((item) => item.constraints?.includes("free"))) {
      const resources = (RETRIEVED.get(entry.id) ?? []).slice(0, 5);
      expect(
        resources.some((resource) => ["free", "freemium", "student"].includes(resource.pricing)),
        entry.id,
      ).toBe(true);
    }
    const freeOnly = retrieveForQuestion("Quero ferramentas gratuitas para começar", {
      freeOnly: true,
      limit: 8,
    });
    expect(freeOnly.length).toBeGreaterThan(0);
    expect(freeOnly.every((resource) => ["free", "freemium", "student"].includes(resource.pricing))).toBe(true);
  });

  it("never offers an API that requires a card when the request forbids one", () => {
    for (const entry of CASES.filter((item) => item.constraints?.includes("no-card"))) {
      const cards = universalPicks(entry.question, 6).map((pick) => pick.facts?.card);
      expect(cards, entry.id).not.toContain("yes");
    }
  });

  it("puts a local AI runtime before a hosted provider when the request is offline", () => {
    const question = "I want a local AI model that works offline on my laptop.";
    const categories = retrieveForQuestion(question, { limit: 5 }).map((resource) => resource.category);
    expect(categories.slice(0, 2)).toContain("ai/local");
    const understanding = understandQuestion(question);
    expect(understanding.constraints).toContain("offline");
    expect(understanding.concepts[0]?.category).toBe("ai/local");
  });

  it("prefers open licences when open source is an explicit requirement", () => {
    const resources = retrieveForQuestion("Quero uma base de dados relacional open source", {
      limit: 6,
    });
    const open = resources.filter((resource) => resource.licenseGroup === "open");
    expect(open.length).toBeGreaterThanOrEqual(3);
  });

  it("distinguishes every price state instead of collapsing them", () => {
    const states = (["free", "freemium", "trial", "paid", "usage", "student", "unknown"] as const).map(
      (pricing) => priceStatus({ pricing } as Resource),
    );
    expect(states).toEqual(["free", "free-plan", "trial", "paid", "usage", "student", "unknown"]);
  });

  it("does not treat an unknown product name as a known technology", () => {
    expect(understandQuestion("Is there a tool called NebulaForge Quantum IDE?").technologies).toEqual(
      [],
    );
    expect(understandQuestion("Quero usar o produto InventadoJS 9000").technologies).toEqual([]);
  });

  it("keeps a secondary language from replacing the requested area", () => {
    const resources = retrieveForQuestion("Quero um site em Vue para a minha banda", { limit: 8 });
    const categories = resources.map((resource) => resource.category);
    expect(
      categories.some((category) => category === "development/frameworks" || category === "design/frontend"),
    ).toBe(true);
    expect(normaliseText(resources[0]?.name ?? "")).not.toBe("");
  });

  it("finds a free weather API through a misspelled English request", () => {
    const picks = universalPicksDetailed("i ned a free wetaer api with no credt card", 6);
    expect(picks.some((pick) => ["open-meteo", "openweather"].includes(pick.entry.id))).toBe(true);
    expect(picks.every((pick) => pick.entry.facts?.card !== "yes")).toBe(true);
  });

  it("is deterministic across the held-out set", () => {
    for (const entry of CASES.slice(0, 12)) {
      const first = retrieveForQuestion(entry.question, { limit: 6 }).map((resource) => resource.slug);
      const second = retrieveForQuestion(entry.question, { limit: 6 }).map((resource) => resource.slug);
      expect(first, entry.id).toEqual(second);
    }
  });

  it("produces recommendations without any text generation", () => {
    const result = recommendForQuestion("Quero construir uma app desktop com IA local", { limit: 6 });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((row) => row.reasons.length > 0)).toBe(true);
  });
});
