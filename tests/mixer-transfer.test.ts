import { beforeEach, describe, expect, it, vi } from "vitest";
import { defaultRecipe } from "@/lib/mixer";

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string) {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.values.set(key, String(value));
  }
  removeItem(key: string) {
    this.values.delete(key);
  }
  clear() {
    this.values.clear();
  }
}

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("localStorage", new MemoryStorage());
  vi.stubGlobal("window", new EventTarget());
});

describe("mixer recipes in a saved-library file", () => {
  const recipe = { ...defaultRecipe(), name: "Aurora board" };

  it("restores a valid recipe with its original id", async () => {
    const { importMixerSaved, readMixerSaved } = await import("@/lib/mixer-store");
    const count = importMixerSaved([{ id: "mx-abc-1234", name: "Aurora board", savedAt: "2026-12-13", recipe }]);
    expect(count).toBe(1);
    expect(readMixerSaved()[0]?.id).toBe("mx-abc-1234");
    expect(readMixerSaved()[0]?.recipe.glass.blur).toBe(recipe.glass.blur);
  });

  it("gives a colliding id a new one instead of overwriting the recipe there", async () => {
    const { importMixerSaved, readMixerSaved } = await import("@/lib/mixer-store");
    importMixerSaved([{ id: "mx-abc-1234", name: "Primeira", recipe }]);
    importMixerSaved([{ id: "mx-abc-1234", name: "Segunda", recipe: { ...recipe, name: "Segunda" } }]);
    const all = readMixerSaved();
    expect(all).toHaveLength(2);
    expect(new Set(all.map((entry) => entry.id)).size).toBe(2);
    expect(all.map((entry) => entry.name)).toContain("Segunda");
  });

  it("ignores a recipe this build cannot draw", async () => {
    const { importMixerSaved, readMixerSaved } = await import("@/lib/mixer-store");
    expect(importMixerSaved([{ id: "mx-abc-1234", recipe: { ...recipe, version: 2 } }])).toBe(0);
    expect(readMixerSaved()).toHaveLength(0);
    expect(importMixerSaved("not a list")).toBe(0);
  });
});
