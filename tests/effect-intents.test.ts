import { describe, expect, it } from "vitest";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import {
  EFFECT_INTENTS,
  EFFECT_INTENT_BY_ID,
  effectsForIntent,
  searchEffects,
} from "@/lib/effect-intents";
import { EFFECT_INTENT_COPY } from "@/lib/effect-intents-en";
import { discoverContent } from "@/lib/discover";
import { TRAIL_BY_SLUG } from "@/lib/trails";
import { PROMPT_BY_SLUG } from "@/lib/prompts";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";

describe("effect intents", () => {
  it("uses unique intents and real effects", () => {
    const ids = EFFECT_INTENTS.map((intent) => intent.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const intent of EFFECT_INTENTS) {
      expect(intent.effectIds.length).toBeGreaterThanOrEqual(2);
      for (const id of intent.effectIds) {
        expect(EFFECT_ENTRIES.some((effect) => effect.id === id), `${intent.id} → ${id}`).toBe(true);
      }
      expect(effectsForIntent(intent).length).toBe(intent.effectIds.length);
    }
  });

  it("only points at trails and prompts that exist", () => {
    for (const intent of EFFECT_INTENTS) {
      if (intent.trailSlug) expect(TRAIL_BY_SLUG.has(intent.trailSlug), `${intent.id} trail`).toBe(true);
      if (intent.promptSlug) expect(PROMPT_BY_SLUG.has(intent.promptSlug), `${intent.id} prompt`).toBe(true);
      for (const slug of intent.librarySlugs ?? []) {
        expect(RESOURCE_BY_SLUG.has(slug), `${intent.id} library ${slug}`).toBe(true);
      }
    }
  });

  it("has an English sentence and combination reason for every intent", () => {
    for (const intent of EFFECT_INTENTS) {
      const copy = EFFECT_INTENT_COPY[intent.id];
      expect(copy, intent.id).toBeDefined();
      expect(copy!.question.length, intent.id).toBeGreaterThan(10);
      expect(copy!.why.length, intent.id).toBeGreaterThan(30);
      expect(copy!.combination.length, intent.id).toBeGreaterThan(20);
      expect(JSON.stringify(copy), intent.id).not.toMatch(/\b(que|para|com|uma|não|página)\b/i);
    }
  });

  it("covers every effect at least once", () => {
    const covered = new Set(EFFECT_INTENTS.flatMap((intent) => intent.effectIds));
    for (const effect of EFFECT_ENTRIES) {
      expect(covered.has(effect.id), effect.id).toBe(true);
    }
  });

  it("turns a goal sentence into the transitions that answer it", () => {
    const results = searchEffects("quero efeitos bonitos quando mudo de página");
    expect(results.length).toBeGreaterThan(0);
    expect(results.slice(0, 5).map((effect) => effect.id)).toContain("transitions");
  });

  it("recognises the words people use before they know the technique", () => {
    expect(searchEffects("letras animadas")[0]?.id).toBe("text-animations");
    expect(searchEffects("vidro")[0]?.family).toBe("Vidro e refração");
    expect(searchEffects("rato")[0]?.id).toBe("pointer-follow");
    expect(searchEffects("partículas")[0]?.id).toBe("particles");
    expect(searchEffects("profundidade").slice(0, 3).map((effect) => effect.id)).toContain("depth-3d");
  });

  it("returns nothing for a query with no effect in it", () => {
    expect(searchEffects("xilofone quântico")).toEqual([]);
    expect(searchEffects("")).toEqual([]);
  });

  it("keeps every intent findable by its own question", () => {
    for (const intent of EFFECT_INTENTS) {
      const found = searchEffects(intent.question);
      expect(found.length, intent.id).toBeGreaterThan(0);
      expect(found.map((effect) => effect.id), intent.id).toContain(intent.effectIds[0]);
    }
    expect(EFFECT_INTENT_BY_ID.get("glass")?.effectIds).toContain("liquid-glass");
  });
});

describe("cross-content discovery", () => {
  it("answers a transition question with effects, and never with invented rows", () => {
    const groups = discoverContent("quero efeitos bonitos quando mudo de página");
    const effects = groups.find((group) => group.label === "Efeitos para ver");
    expect(effects?.rows.length).toBeGreaterThan(0);
    for (const row of effects?.rows ?? []) {
      expect(row.href).toMatch(/^\/effects\/[a-z0-9-]+$/);
      expect(EFFECT_ENTRIES.some((effect) => `/effects/${effect.id}` === row.href)).toBe(true);
    }
  });

  it("finds a trail by what the person wants to learn", () => {
    const groups = discoverContent("aprender react para produção");
    const trails = groups.find((group) => group.label === "Percursos");
    expect(trails?.rows.some((row) => row.href.includes("/tutorials/"))).toBe(true);
  });

  it("speaks the interface language without changing the results", () => {
    const pt = discoverContent("quero efeitos quando mudo de página", 4, "pt");
    const en = discoverContent("quero efeitos quando mudo de página", 4, "en");
    expect(pt.find((group) => group.label === "Efeitos para ver")?.rows[0]?.href).toBe(
      en.find((group) => group.label === "Effects to try")?.rows[0]?.href,
    );
  });

  it("is empty for blank or unrelated input", () => {
    expect(discoverContent("")).toEqual([]);
    expect(discoverContent("xilofone quântico")).toEqual([]);
  });
});
