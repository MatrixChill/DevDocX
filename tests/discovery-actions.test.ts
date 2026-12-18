import { describe, expect, it } from "vitest";
import { EFFECT_BY_ID, EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { effectDiscoveryActions } from "@/lib/discovery-actions";

const EXPECTED_PT = [
  "Mais coisas como esta",
  "Onde posso utilizar isto?",
  "Como implementar no meu projeto?",
  "Experimentar agora",
  "Combinar com outros efeitos",
  "Comparar alternativas",
  "Explicar como se fosse principiante",
  "Mostrar opções gratuitas",
  "Encontrar uma versão mais leve",
  "Criar um projeto com isto",
];

describe("discovery actions for effects", () => {
  it("returns ten real actions for every effect in both languages", () => {
    for (const effect of EFFECT_ENTRIES) {
      for (const locale of ["pt", "en"] as const) {
        const actions = effectDiscoveryActions(effect.id, locale);
        expect(actions, `${effect.id}/${locale}`).toHaveLength(10);
        expect(new Set(actions.map((action) => action.id)).size, effect.id).toBe(10);
        for (const action of actions) {
          expect(action.label.length, `${effect.id}/${action.id}`).toBeGreaterThan(3);
          expect(action.body.length, `${effect.id}/${action.id}`).toBeGreaterThan(10);
          expect(action.href.startsWith("/"), `${effect.id}/${action.id}`).toBe(true);
        }
      }
    }
  });

  it("uses the requested Portuguese labels", () => {
    const labels = effectDiscoveryActions("liquid-glass", "pt").map((action) => action.label);
    expect(labels).toEqual(EXPECTED_PT);
  });

  it("points related and lighter actions at real effects", () => {
    for (const effect of EFFECT_ENTRIES) {
      const actions = effectDiscoveryActions(effect.id, "pt");
      const byId = new Map(actions.map((action) => [action.id, action]));
      for (const id of ["more-like-this", "lighter"]) {
        const href = byId.get(id)!.href;
        if (href.startsWith("/effects/")) {
          const target = href.slice("/effects/".length).split("#")[0]!;
          expect(EFFECT_BY_ID.has(target), `${effect.id}/${id}: ${href}`).toBe(true);
        } else {
          expect(href.startsWith("/effects?")).toBe(true);
        }
      }
      const tryNow = byId.get("try-now")!.href;
      expect(tryNow.startsWith("/effects/lab/") || tryNow === `/effects/${effect.id}#demo`).toBe(true);
      const assistant = byId.get("implement")!.href;
      expect(assistant.startsWith("/assistant?q=")).toBe(true);
      expect(decodeURIComponent(assistant).length).toBeGreaterThan(30);
    }
  });

  it("returns nothing for an unknown effect", () => {
    expect(effectDiscoveryActions("does-not-exist", "pt")).toEqual([]);
    expect(effectDiscoveryActions("does-not-exist", "en")).toEqual([]);
  });
});
