import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { analyzeReference, sampleImageGrid, type ReferenceAnalysis } from "@/lib/reference-image";
import { referenceRecipe } from "@/lib/gallery-integration";
import { defaultRecipe } from "@/lib/mixer";

const FIXTURES: Record<string, string> = {
  "dashboard.png": "bento",
  "minimal.png": "minimal",
  "cyberpunk.png": "cyberpunk",
  "liquid-glass.png": "liquid-glass",
  "brutalism.png": "brutalism",
  "mobile.png": "apple",
  "portfolio.png": "editorial",
  "spatial-3d.png": "spatial",
};

async function analyseFixture(file: string): Promise<ReferenceAnalysis> {
  const { data, info } = await sharp(`e2e/fixtures/references/${file}`)
    .resize({ width: 220, height: 220, fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const grid = sampleImageGrid(data, info.width, info.height, 2400);
  return analyzeReference(grid.pixels, { width: grid.width, height: grid.height });
}

describe("reference image fixture discovery", () => {
  it("classifies eight genuinely different visual references", async () => {
    for (const [file, expectedStyle] of Object.entries(FIXTURES)) {
      const analysis = await analyseFixture(file);
      expect(analysis.style.styleId, file).toBe(expectedStyle);
      expect(analysis.style.confidence, file).toBeGreaterThanOrEqual(0.5);
      expect(analysis.metrics.edgeDensity, file).toBeTypeOf("number");
      expect(analysis.metrics.hueSpread, file).toBeTypeOf("number");
      expect(analysis.metrics.aspect, file).toBeTypeOf("number");
      expect(analysis.components.length, file).toBeGreaterThanOrEqual(4);
      expect(analysis.effects.length, file).toBe(3);
      expect(analysis.materials.length, file).toBe(3);
      expect(analysis.typefaces.length, file).toBe(3);
    }
  });

  it("returns different recommendations for each reference and valid Mixer recipes", async () => {
    const analyses = new Map<string, ReferenceAnalysis>();
    for (const file of Object.keys(FIXTURES)) analyses.set(file, await analyseFixture(file));

    const componentSets = new Set<string>();
    const effectSets = new Set<string>();
    const materialSets = new Set<string>();
    const recipeShapes = new Set<string>();
    for (const [file, analysis] of analyses) {
      componentSets.add(analysis.components.map((entry) => entry.id).sort().join(","));
      effectSets.add(analysis.effects.map((entry) => entry.id).join(","));
      materialSets.add(analysis.materials.map((entry) => entry.id).join(","));
      const recipe = referenceRecipe(analysis, "pt");
      expect(recipe.version, file).toBe(defaultRecipe("pt").version);
      expect(recipe.name.length, file).toBeGreaterThan(5);
      expect(recipe.name.length, file).toBeLessThanOrEqual(60);
      expect(recipe.palette.length, file).toBeGreaterThan(0);
      expect(recipe.headline, file).toContain(analysis.style.styleName);
      expect(recipe.motion, file).toBe("full");
      recipeShapes.add(
        JSON.stringify([
          recipe.scenario,
          recipe.palette,
          recipe.background,
          recipe.orb,
          recipe.glass,
          recipe.type,
          recipe.texture,
          recipe.kinetic,
        ]),
      );
    }
    expect(componentSets.size).toBe(8);
    expect(effectSets.size).toBe(8);
    expect(materialSets.size).toBeGreaterThanOrEqual(6);
    expect(recipeShapes.size).toBeGreaterThanOrEqual(7);
  });

  it("keeps the English recipe copy in English and changes with style", async () => {
    const minimal = await analyseFixture("minimal.png");
    const cyberpunk = await analyseFixture("cyberpunk.png");
    const minimalRecipe = referenceRecipe(minimal, "en");
    const cyberpunkRecipe = referenceRecipe(cyberpunk, "en");
    expect(minimalRecipe.headline).toContain("Inspired by");
    expect(minimalRecipe.scenario).toBe("portfolio");
    expect(cyberpunkRecipe.scenario).toBe("dashboard");
    expect(cyberpunkRecipe.particles.on).toBe(true);
    expect(cyberpunkRecipe.background).not.toBe(minimalRecipe.background);
    expect(minimalRecipe.background).toBe("none");
  });
});
