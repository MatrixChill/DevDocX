import { describe, expect, it } from "vitest";
import {
  VISION_DEMO_INPUT,
  buildVision,
  visionAgentPrompt,
  visionJson,
  visionMarkdown,
} from "@/lib/vision";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";
import { RECIPE_BY_ID } from "@/lib/recipes";
import { PROMPT_BY_SLUG } from "@/lib/prompts";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { TRAIL_BY_SLUG } from "@/lib/trails";
import { STYLE_BY_ID } from "@/lib/styles";

describe("build my vision", () => {
  const plan = buildVision(VISION_DEMO_INPUT);

  it("is deterministic", () => {
    expect(buildVision(VISION_DEMO_INPUT)).toEqual(plan);
  });

  it("only references catalogue entries that exist", () => {
    expect(plan.recipeId && RECIPE_BY_ID.has(plan.recipeId)).toBe(true);
    expect(plan.styleId && STYLE_BY_ID.has(plan.styleId)).toBe(true);
    for (const id of plan.effectIds) expect(EFFECT_BY_ID.has(id), id).toBe(true);
    for (const slug of plan.promptSlugs) expect(PROMPT_BY_SLUG.has(slug), slug).toBe(true);
    for (const slug of plan.skillSlugs) expect(RESOURCE_BY_SLUG.has(slug), slug).toBe(true);
    for (const slug of plan.trailSlugs) expect(TRAIL_BY_SLUG.has(slug), slug).toBe(true);
    for (const role of plan.stack.roles) {
      for (const item of role.items) expect(RESOURCE_BY_SLUG.has(item.slug), item.slug).toBe(true);
    }
  });

  it("gives every step a proof, not a feeling", () => {
    expect(plan.steps.length).toBeGreaterThanOrEqual(8);
    for (const step of plan.steps) {
      expect(step.proof.length).toBeGreaterThan(10);
      expect(step.detail.length).toBeGreaterThan(10);
    }
  });

  it("takes the glass direction from the brief", () => {
    expect(plan.styleId).toBe("liquid-glass");
    expect(plan.effectIds).toContain("liquid-glass");
    expect(plan.constraints.join(" ")).toContain("Vidro");
  });

  it("exports a plan, a markdown file and both agent prompts", () => {
    const markdown = visionMarkdown(plan);
    expect(markdown).toContain(plan.title);
    expect(markdown).toContain("Passos com prova");
    expect(markdown).toContain("Lacunas declaradas");

    const json = JSON.parse(visionJson(plan));
    expect(json.deterministic).toBe(true);
    expect(json.catalog.effects).toEqual(plan.effectIds);

    for (const agent of ["claude-code", "codex"] as const) {
      const prompt = visionAgentPrompt(plan, agent);
      expect(prompt).toContain(VISION_DEMO_INPUT.idea.trim());
      expect(prompt).toContain("Restrições");
      expect(prompt).toContain("Definição de concluído");
    }
  });

  it("declares gaps rather than inventing a tool when nothing matches", () => {
    const plan = buildVision({ ...VISION_DEMO_INPUT, project: "game", budget: "zero" });
    for (const role of plan.stack.roles) expect(role.items.length).toBeGreaterThan(0);
    if (plan.gaps.length > 0) expect(plan.gaps.every((gap) => gap.length > 20)).toBe(true);
  });
});
