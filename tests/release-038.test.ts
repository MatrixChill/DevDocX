import { describe, expect, it } from "vitest";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { demoParams } from "@/lib/demo-params";
import { CREATIVE_038, CREATIVE_038_STATS } from "@/lib/library-creative-038";
import { LIBRARY_ITEMS, LIBRARY_STATS } from "@/lib/library";
import { PROMPTS } from "@/lib/prompts";
import { PROMPT_EN_038 } from "@/lib/prompts-038-en";
import { PROMPTS_038 } from "@/lib/prompts-038";

const NEW_DEMOS = [
  { id: "fluid-ink", speed: true },
  { id: "dispersion", speed: false },
  { id: "magnetic-field", speed: true },
  { id: "type-particles", speed: true },
] as const;

describe("DevDocX 0.38 creative release", () => {
  it("registers the four original demos in the atlas", () => {
    for (const demo of NEW_DEMOS) {
      const entry = EFFECT_ENTRIES.find((item) => item.id === demo.id);
      expect(entry, demo.id).toBeDefined();
      expect(entry?.demo).toBe(demo.id);
      expect(entry?.name.trim().length).toBeGreaterThan(3);
    }
  });

  it("exposes functional parameters for the animated canvas demos", () => {
    for (const demo of NEW_DEMOS) {
      if (!demo.speed) continue;
      expect(demoParams(demo.id).speed).toBe(true);
    }
  });

  it("keeps creative entries unique, translated and honest about previews", () => {
    expect(CREATIVE_038_STATS.total).toBeGreaterThanOrEqual(30);
    expect(new Set(CREATIVE_038.map((item) => item.id)).size).toBe(CREATIVE_038.length);
    for (const item of CREATIVE_038) {
      expect(item.name.trim().length, item.id).toBeGreaterThan(2);
      expect(item.descriptionEn?.trim().length ?? 0, item.id).toBeGreaterThan(20);
      if (item.preview === "external") {
        expect(item.previewPending, item.id).toBe(true);
        expect(item.sourceUrl, item.id).toMatch(/^https:\/\//);
      }
    }
    expect(new Set(LIBRARY_ITEMS.map((item) => item.id)).size).toBe(LIBRARY_ITEMS.length);
    expect(LIBRARY_STATS.total).toBeGreaterThanOrEqual(727);
  });

  it("ships nine 0.38 prompts in both languages, untested by a model", () => {
    expect(PROMPTS_038).toHaveLength(9);
    for (const prompt of PROMPTS_038) {
      expect(prompt.tested, prompt.slug).toBe(false);
      expect(prompt.category.trim().length, prompt.slug).toBeGreaterThan(2);
      expect(prompt.variables.length, prompt.slug).toBeGreaterThan(0);
      const translation = PROMPT_EN_038[prompt.slug];
      expect(translation, prompt.slug).toBeDefined();
      expect(translation?.title.trim().length ?? 0).toBeGreaterThan(3);
      expect(translation?.template).toContain("## Acceptance criteria");
      expect(PROMPTS.some((item) => item.slug === prompt.slug)).toBe(true);
    }
  });
});
