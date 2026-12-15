import { describe, expect, it } from "vitest";
import { CATEGORY_BY_SLUG } from "@/lib/taxonomy";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { STYLE_BY_ID } from "@/lib/styles";
import { TRAILS } from "@/lib/trails";
import {
  GOALS,
  goalEffects,
  goalPrompts,
  goalResources,
  goalStyles,
  goalTrails,
  goalsForQuery,
} from "@/lib/goals";

describe("discovery by goal", () => {
  it("has unique ids and bilingual copy", () => {
    expect(new Set(GOALS.map((goal) => goal.id)).size).toBe(GOALS.length);
    for (const goal of GOALS) {
      expect(goal.title.pt.length, goal.id).toBeGreaterThan(5);
      expect(goal.title.en.length, goal.id).toBeGreaterThan(5);
      expect(goal.summary.pt.length, goal.id).toBeGreaterThan(20);
      expect(goal.summary.en.length, goal.id).toBeGreaterThan(20);
      expect(goal.steps, goal.id).toHaveLength(3);
      expect(goal.steps.every((step) => step.pt.length > 10 && step.en.length > 10), goal.id).toBe(true);
    }
  });

  it("starts the website goal with HTML, CSS, JavaScript and beginner trails", () => {
    const website = GOALS.find((goal) => goal.id === "website")!;
    expect(website.anchors.slice(0, 4)).toEqual(["mdn-web-docs", "mdn-learn", "freecodecamp", "the-odin-project"]);
    expect(website.trails[0]).toBe("web-html-css-js");
    expect(website.anchors.indexOf("next-js")).toBeGreaterThan(website.anchors.indexOf("visual-studio-code"));
    expect(website.anchors.indexOf("astro")).toBeGreaterThan(website.anchors.indexOf("live-server"));
    expect(website.summary.pt.toLowerCase()).toContain("html");
  });

  it("points only at categories, trails, effects and styles that exist", () => {
    for (const goal of GOALS) {
      for (const category of goal.categories) {
        expect(CATEGORY_BY_SLUG.has(category), `${goal.id}: ${category}`).toBe(true);
      }
      for (const slug of goal.trails) {
        expect(TRAILS.some((trail) => trail.slug === slug), `${goal.id}: ${slug}`).toBe(true);
      }
      for (const id of goal.effects) {
        expect(EFFECT_ENTRIES.some((effect) => effect.id === id), `${goal.id}: ${id}`).toBe(true);
      }
      for (const id of goal.styles) {
        expect(STYLE_BY_ID.has(id), `${goal.id}: ${id}`).toBe(true);
      }
    }
  });

  it("uses only real curated anchors", () => {
    const missing: string[] = [];
    for (const goal of GOALS) {
      for (const slug of goal.anchors) {
        if (!RESOURCE_BY_SLUG.has(slug)) missing.push(`${goal.id}:${slug}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("assembles enough real content for every goal", () => {
    for (const goal of GOALS) {
      const resources = goalResources(goal, 12);
      expect(resources.length, goal.id).toBeGreaterThanOrEqual(6);
      expect(new Set(resources.map((resource) => resource.slug)).size, goal.id).toBe(resources.length);
      expect(goalTrails(goal).length, goal.id).toBeGreaterThan(0);
    }
  });

  it("resolves prompts without inventing a tool", () => {
    for (const goal of GOALS) {
      for (const prompt of goalPrompts(goal)) {
        expect(typeof prompt.slug).toBe("string");
        expect(prompt.title.length).toBeGreaterThan(5);
      }
    }
  });

  it("answers natural-language intent with the right goals", () => {
    expect(goalsForQuery("quero aprender hacking ético").map((goal) => goal.id)).toContain("learn-cybersecurity");
    expect(goalsForQuery("quero criar um jogo").map((goal) => goal.id)).toContain("game");
    expect(goalsForQuery("quero utilizar liquid glass").map((goal) => goal.id)).toContain("liquid-glass");
  });

  it("keeps the effects and styles references real", () => {
    for (const goal of GOALS) {
      expect(goalEffects(goal).every((effect) => EFFECT_ENTRIES.includes(effect))).toBe(true);
      expect(goalStyles(goal).every((style) => STYLE_BY_ID.get(style.id) === style)).toBe(true);
    }
  });
});
