import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EFFECT_BY_ID, EFFECT_ENTRIES, EFFECT_FAMILIES, relatedEffects } from "@/lib/effect-atlas";
import { COMPONENT_BY_ID } from "@/lib/components";
import { STYLE_BY_ID } from "@/lib/styles";
import { demoParams } from "@/lib/demo-params";
import { EFFECT_COPY } from "@/lib/effect-atlas-en";

const demoSource = readFileSync(
  path.join(process.cwd(), "components", "design", "component-demo.tsx"),
  "utf8",
);

describe("effect atlas", () => {
  it("has unique ids and a lookup entry for each effect", () => {
    const ids = EFFECT_ENTRIES.map((effect) => effect.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(EFFECT_BY_ID.size).toBe(EFFECT_ENTRIES.length);
    expect(EFFECT_FAMILIES.length).toBeGreaterThanOrEqual(8);
    expect(EFFECT_FAMILIES.length).toBe(new Set(EFFECT_ENTRIES.map((effect) => effect.family)).size);
  });

  it("only names real components and styles", () => {
    for (const effect of EFFECT_ENTRIES) {
      expect(effect.componentIds.length, effect.id).toBeGreaterThan(0);
      for (const id of effect.componentIds) {
        expect(COMPONENT_BY_ID.has(id), `${effect.id} → ${id}`).toBe(true);
      }
      if (effect.styleId) {
        expect(STYLE_BY_ID.has(effect.styleId), `${effect.id} → ${effect.styleId}`).toBe(true);
      }
    }
  });

  it("points related effects at entries that exist", () => {
    for (const effect of EFFECT_ENTRIES) {
      for (const id of effect.related) {
        expect(EFFECT_BY_ID.has(id), `${effect.id} → ${id}`).toBe(true);
      }
      expect(relatedEffects(effect).length).toBe(Math.min(3, effect.related.length));
    }
  });

  it("never shows one demo for two different effects", () => {
    // A14-N09: 3D animation and 3D cards used the same tilt demo.
    const byDemo = new Map<string, string[]>();
    for (const effect of EFFECT_ENTRIES) {
      const ids = byDemo.get(effect.demo) ?? [];
      ids.push(effect.id);
      byDemo.set(effect.demo, ids);
    }
    expect([...byDemo].filter(([, ids]) => ids.length > 1)).toEqual([]);
  });

  it("every demo is implemented, not just linked", () => {
    for (const effect of EFFECT_ENTRIES) {
      expect(demoSource.includes(`case "${effect.demo}"`), `${effect.id} → ${effect.demo}`).toBe(true);
    }
  });

  it("declares exactly the controls its demo actually consumes", () => {
    for (const effect of EFFECT_ENTRIES) {
      expect(effect.params, effect.id).toEqual(demoParams(effect.demo));
    }
  });

  it("states requirements, performance and accessibility for every effect", () => {
    for (const effect of EFFECT_ENTRIES) {
      expect(effect.requirements.length, effect.id).toBeGreaterThan(0);
      expect(effect.performance.length, effect.id).toBeGreaterThan(0);
      expect(effect.accessibility.length, effect.id).toBeGreaterThan(20);
      expect(effect.technique.length, effect.id).toBeGreaterThan(30);
    }
  });

  it("has complete English editorial copy, not a machine fallback", () => {
    for (const effect of EFFECT_ENTRIES) {
      const copy = EFFECT_COPY[effect.id];
      expect(copy, effect.id).toBeDefined();
      expect(copy!.summary.length, effect.id).toBeGreaterThan(40);
      expect(copy!.technique.length, effect.id).toBeGreaterThan(40);
      expect(copy!.requirements.length, effect.id).toBe(effect.requirements.length);
      expect(copy!.performance.length, effect.id).toBe(effect.performance.length);
      expect(copy!.accessibility.length, effect.id).toBeGreaterThan(40);
      expect(JSON.stringify(copy), effect.id).not.toMatch(/\b(que|para|com|uma|não|conteúdo|página)\b/i);
    }
  });
});
