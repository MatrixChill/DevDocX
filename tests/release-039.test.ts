import { describe, expect, it } from "vitest";
import { EFFECT_BY_ID, EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { EFFECT_COPY } from "@/lib/effect-atlas-en";
import { demoParams } from "@/lib/demo-params";
import { LIBRARY_ITEMS, LIBRARY_STATS } from "@/lib/library";
import { STATS } from "@/lib/stats";
import { ASSISTANT_EVAL_038 } from "@/lib/assistant-eval-038";
import { RESOURCES_BY_CATEGORY } from "@/lib/catalog";
import { retrieveForQuestion } from "@/lib/ai/retrieval";

const NEW_DEMOS = ["ferrofluid", "volumetric-light"] as const;

describe("DevDocX 0.39 engineering and creative release", () => {
  it("adds two distinct demos with real controls and English copy", () => {
    for (const id of NEW_DEMOS) {
      const entry = EFFECT_BY_ID.get(id);
      expect(entry, id).toBeDefined();
      expect(entry?.demo).toBe(id);
      expect(demoParams(entry!.demo).speed, id).toBe(true);
      expect(demoParams(entry!.demo).glow, id).toBe(true);
      expect(EFFECT_COPY[id]?.name.trim().length, id).toBeGreaterThan(3);
      expect(EFFECT_COPY[id]?.technique.trim().length, id).toBeGreaterThan(40);
    }
    expect(EFFECT_ENTRIES.length).toBeGreaterThanOrEqual(45);
    expect(LIBRARY_STATS.total).toBe(736);
    expect(new Set(LIBRARY_ITEMS.map((item) => item.id)).size).toBe(LIBRARY_ITEMS.length);
  });

  it("keeps the brand categories explicit and closing the catalogue total", () => {
    // Public edition: third-party logo files are not shipped; every resource uses a monogram.
    expect(STATS.brands.marks).toBe(0);
    expect(STATS.brands.associatedResources).toBeLessThanOrEqual(STATS.catalogue.unique);
    expect(STATS.brands.monogramResources).toBe(
      STATS.brands.reviewedNoMark + STATS.brands.unresolved,
    );
    expect(
      STATS.brands.associatedResources + STATS.brands.monogramResources,
    ).toBe(STATS.catalogue.unique);
  });

  it("covers 40–60 assistant scenarios with valid category names", () => {
    expect(ASSISTANT_EVAL_038.length).toBeGreaterThanOrEqual(40);
    expect(ASSISTANT_EVAL_038.length).toBeLessThanOrEqual(60);
    expect(ASSISTANT_EVAL_038.filter((entry) => entry.locale === "pt").length).toBeGreaterThanOrEqual(20);
    expect(ASSISTANT_EVAL_038.filter((entry) => entry.locale === "en").length).toBeGreaterThanOrEqual(15);
    for (const entry of ASSISTANT_EVAL_038) {
      for (const category of entry.expectedCategories) {
        expect(RESOURCES_BY_CATEGORY.has(category), `${entry.id}: ${category}`).toBe(true);
      }
    }
  });

  it("returns unique, real catalogue slugs within the requested limit", () => {
    for (const entry of ASSISTANT_EVAL_038.slice(0, 12)) {
      const resources = retrieveForQuestion(entry.question, { limit: 8 });
      expect(resources.length, entry.id).toBeLessThanOrEqual(8);
      expect(new Set(resources.map((resource) => resource.slug)).size, entry.id).toBe(resources.length);
      for (const resource of resources) {
        expect(resource.slug, entry.id).toMatch(/^[a-z0-9-]+$/);
        expect(resource.useClass, `${entry.id}: ${resource.slug}`).not.toBe("threat-analysis");
      }
    }
  });
});
