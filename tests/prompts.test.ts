import { describe, expect, it } from "vitest";
import { PROMPTS, PROMPT_CATEGORIES, fillPrompt } from "@/lib/prompts";
import { PROMPT_EVIDENCE } from "@/lib/prompt-evidence";

describe("prompt library", () => {
  it("has unique slugs and a realistic size", () => {
    const slugs = PROMPTS.map((prompt) => prompt.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(PROMPTS.length).toBeGreaterThanOrEqual(20);
  });

  it("classifies every prompt in a declared category", () => {
    const ids = new Set(PROMPT_CATEGORIES.map((category) => category.id));
    for (const prompt of PROMPTS) {
      expect(ids.has(prompt.category as (typeof PROMPT_CATEGORIES)[number]["id"])).toBe(true);
    }
  });

  it("declares exactly the variables its template uses", () => {
    for (const prompt of PROMPTS) {
      const used = new Set([...prompt.template.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]));
      const declared = new Set(prompt.variables.map((variable) => variable.key));
      expect([...used].sort(), prompt.slug).toEqual([...declared].sort());
    }
  });

  it("fills defaults without leaving placeholders behind", () => {
    for (const prompt of PROMPTS) {
      const values = Object.fromEntries(
        prompt.variables.map((variable) => [variable.key, variable.defaultValue ?? ""]),
      ) as Record<string, string>;
      expect(fillPrompt(prompt.template, values), prompt.slug).not.toMatch(/\{\{\w+\}\}/);
      expect(prompt.tested).toBe(false);
    }
  });

  it("only claims a running implementation where one was actually exercised", () => {
    const executed = Object.entries(PROMPT_EVIDENCE).filter(([, evidence]) => evidence.compiled || evidence.tested);
    expect(executed.map(([slug]) => slug)).toEqual(["componente-react-acessivel"]);
    expect(executed[0]?.[1].compiled).toBe(true);
    expect(executed[0]?.[1].tested).toBe(true);
    for (const [, evidence] of Object.entries(PROMPT_EVIDENCE)) {
      expect(evidence.notePt.length).toBeGreaterThan(40);
      expect(evidence.noteEn.length).toBeGreaterThan(40);
    }
  });
});
