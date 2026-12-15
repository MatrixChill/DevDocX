import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DESIGN_RECIPES, RECIPE_BY_ID, recipeSpec } from "@/lib/recipes";
import { COMPONENT_BY_ID } from "@/lib/components";
import { STYLE_BY_ID } from "@/lib/styles";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";

const motionCss = readFileSync(path.join(process.cwd(), "app", "styles", "motion.css"), "utf8");

describe("design recipes", () => {
  it("has unique ids and a lookup for each one", () => {
    const ids = DESIGN_RECIPES.map((recipe) => recipe.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(RECIPE_BY_ID.size).toBe(DESIGN_RECIPES.length);
  });

  it("only names styles and components that exist in the catalogue", () => {
    for (const recipe of DESIGN_RECIPES) {
      expect(STYLE_BY_ID.has(recipe.styleId), `${recipe.id} → ${recipe.styleId}`).toBe(true);
      expect(recipe.componentIds.length).toBeGreaterThan(0);
      for (const id of recipe.componentIds) {
        expect(COMPONENT_BY_ID.has(id), `${recipe.id} → ${id}`).toBe(true);
      }
      expect(new Set(recipe.componentIds).size).toBe(recipe.componentIds.length);
    }
  });

  it("links only to effect atlas entries that exist", () => {
    for (const recipe of DESIGN_RECIPES) {
      for (const id of recipe.effectIds ?? []) {
        expect(EFFECT_BY_ID.has(id), `${recipe.id} → ${id}`).toBe(true);
      }
    }
    const withEffects = DESIGN_RECIPES.filter((recipe) => (recipe.effectIds ?? []).length > 0);
    expect(withEffects.length).toBeGreaterThanOrEqual(9);
  });

  it("uses motion tokens that are declared in motion.css", () => {
    for (const recipe of DESIGN_RECIPES) {
      for (const item of recipe.motion) {
        // A curve token is declared too; both forms start with an em dash prefix.
        expect(motionCss.includes(`${item.token}:`), `${recipe.id} → ${item.token}`).toBe(true);
      }
    }
  });

  it("writes a specification with the title and every component name", () => {
    for (const recipe of DESIGN_RECIPES) {
      const spec = recipeSpec(recipe);
      expect(spec).toContain(recipe.title);
      expect(spec).toContain(recipe.intent);
      for (const id of recipe.componentIds) {
        expect(spec).toContain(COMPONENT_BY_ID.get(id)!.name);
      }
      expect(spec).not.toContain("não encontrado no catálogo");
      for (const id of recipe.effectIds ?? []) {
        expect(spec).toContain(EFFECT_BY_ID.get(id)!.name);
      }
    }
  });
});
