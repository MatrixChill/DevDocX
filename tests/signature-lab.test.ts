import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SIGNATURE_BY_ID,
  SIGNATURE_CATEGORIES,
  SIGNATURE_COUNT,
  SIGNATURE_DEMOS,
  SIGNATURE_GOALS,
  clampSignature,
  paletteOption,
  readSignaturePresets,
  saveSignaturePreset,
  searchSignature,
  signatureConfig,
  signatureForDemo,
  signatureForEffect,
  signatureForLibraryItem,
  signaturePrompt,
  signatureSummary,
} from "@/lib/signature-lab";

const fluid = SIGNATURE_BY_ID.get("fluid-orb")!;

describe("signature lab catalogue", () => {
  it("ships twenty unique demonstrations with four presets each", () => {
    expect(SIGNATURE_DEMOS).toHaveLength(20);
    expect(new Set(SIGNATURE_DEMOS.map((demo) => demo.id)).size).toBe(20);
    expect(SIGNATURE_DEMOS.every((demo) => demo.presets.length === 4)).toBe(true);
    expect(SIGNATURE_COUNT.demos).toBe(20);
    expect(SIGNATURE_COUNT.presets).toBe(80);
    expect(SIGNATURE_COUNT.uniqueTechniques).toBe(20);
  });

  it("gives every demonstration a real stage, bilingual copy and working controls", () => {
    for (const demo of SIGNATURE_DEMOS) {
      expect(["webgl", "canvas", "css"].includes(demo.tier)).toBe(true);
      expect(demo.techniquePt.length).toBeGreaterThan(30);
      expect(demo.techniqueEn.length).toBeGreaterThan(30);
      expect(demo.goals.length).toBeGreaterThan(0);
      expect(demo.params.length).toBeGreaterThanOrEqual(4);
      expect(demo.componentIds.length).toBeGreaterThan(0);
      expect(demo.libraryItemId).toMatch(/^(component|effect|video)-/);
      const params = demo.params.map((param) => param.key);
      expect(new Set(params).size).toBe(params.length);
      for (const param of demo.params) {
        expect(param.pt.length).toBeGreaterThan(2);
        expect(param.en.length).toBeGreaterThan(2);
      }
      for (const preset of demo.presets) {
        expect(preset.pt.length).toBeGreaterThan(2);
        expect(preset.en.length).toBeGreaterThan(2);
        expect(preset.values).toBeTruthy();
      }
    }
  });

  it("keeps the GPU stages distinct from the DOM and canvas ones", () => {
    expect(SIGNATURE_COUNT.webgl).toBe(6);
    expect(SIGNATURE_DEMOS.filter((demo) => demo.tier === "webgl")).toHaveLength(6);
    expect(SIGNATURE_DEMOS.filter((demo) => demo.tier !== "webgl")).toHaveLength(14);
    expect(SIGNATURE_DEMOS.filter((demo) => demo.tier === "canvas").length).toBeGreaterThan(0);
    expect(SIGNATURE_DEMOS.filter((demo) => demo.tier === "css").length).toBeGreaterThan(0);
  });

  it("covers every intention and category from the gallery", () => {
    for (const goal of SIGNATURE_GOALS) {
      expect(goal.pt.length).toBeGreaterThan(4);
      expect(goal.en.length).toBeGreaterThan(4);
      const results = SIGNATURE_DEMOS.filter((demo) => demo.goals.includes(goal.id));
      expect(results.length).toBeGreaterThan(0);
    }
    for (const category of SIGNATURE_CATEGORIES) {
      expect(SIGNATURE_DEMOS.some((demo) => demo.category === category.id)).toBe(true);
    }
  });
});

describe("signature values and prompts", () => {
  it("clamps unknown, out-of-range and hand-edited values", () => {
    const values = clampSignature(fluid, {
      speed: 99,
      deform: -5,
      palette: "does-not-exist",
      pointer: "not-a-select",
      unknown: "dropped",
    });
    expect(values.speed).toBeGreaterThanOrEqual(0.15);
    expect(values.speed).toBeLessThanOrEqual(2.4);
    expect(values.deform).toBe(0);
    expect(values.palette).toBe(paletteOption(fluid, undefined).id);
    expect(values.pointer).not.toBe("not-a-select");
    expect(values).not.toHaveProperty("unknown");
  });

  it("describes the visible controls in a saved preset, not raw keys", () => {
    const values = clampSignature(fluid, { palette: "aurora", deform: 0.6, pointer: "attract" });
    const summary = signatureSummary(fluid, values, "en");
    expect(summary).toContain("Aurora");
    expect(summary).toContain("Deformation 0.55");
    expect(summary).not.toContain("palette:");
    expect(summary).not.toContain("deform:");
  });

  it("writes a complete prompt with the exact values and technique", () => {
    const values = clampSignature(fluid, { palette: "ember", deform: 0.8, speed: 0.9 });
    const prompt = signaturePrompt({ demo: fluid, values, locale: "en" });
    expect(prompt).toContain("Implement an original version");
    expect(prompt).toContain("0.9");
    expect(prompt).toContain("Ember");
    expect(prompt).toContain(fluid.techniqueEn);
    expect(prompt).toContain("Acceptance criteria");
    expect(prompt).toContain("original code");
    expect(prompt).toContain("WebGL");
  });

  it("writes the same prompt in Portuguese without English headings", () => {
    const values = clampSignature(fluid, {});
    const prompt = signaturePrompt({ demo: fluid, values, locale: "pt" });
    expect(prompt).toContain("Implementa uma versão própria");
    expect(prompt).toContain("Critérios de aceitação");
    expect(prompt).not.toContain("Acceptance criteria");
    expect(prompt).not.toContain("Requirements:");
  });

  it("exports a versioned configuration that can be clamped back", () => {
    const values = clampSignature(fluid, { palette: "ice", deform: 1.2 });
    const parsed = JSON.parse(signatureConfig(fluid, values)) as {
      format: string;
      version: number;
      demo: string;
      values: Record<string, string | number>;
    };
    expect(parsed.format).toBe("devdocx-signature-config");
    expect(parsed.version).toBe(1);
    expect(parsed.demo).toBe("fluid-orb");
    expect(clampSignature(fluid, parsed.values)).toEqual(values);
  });
});

describe("signature search and links", () => {
  it("finds results by intention in both languages", () => {
    expect(searchSignature("animar letras").map((demo) => demo.id)).toContain("kinetic-type");
    expect(searchSignature("animated letters").map((demo) => demo.id)).toContain("kinetic-type");
    expect(searchSignature("orb tridimensional").map((demo) => demo.id)).toContain("glass-orb");
    expect(searchSignature("background").length).toBeGreaterThan(0);
  });

  it("maps classic effects and component demos to their advanced version", () => {
    expect(signatureForEffect("liquid-glass")?.id).toBe("glass-orb");
    expect(signatureForEffect("magnetic")?.id).toBe("magnetic-interface");
    expect(signatureForDemo("particle-text")?.id).toBe("particle-morph");
    expect(signatureForDemo("glass")?.id).toBe("glass-orb");
    expect(signatureForLibraryItem("component-fluid-orb")?.id).toBe("fluid-orb");
    expect(signatureForEffect("not-an-effect")).toBeUndefined();
  });
});

describe("signature local persistence", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("saves, reads and survives a corrupt store", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    });

    const values = clampSignature(fluid, { palette: "ember", deform: 1.1 });
    const saved = saveSignaturePreset({ demo: fluid, name: "Ember orb", values });
    expect(saved.some((preset) => preset.name === "Ember orb")).toBe(true);
    expect(readSignaturePresets()[0]?.values).toEqual(values);

    store.set("ddx-signature-presets-v1", "{broken");
    expect(readSignaturePresets()).toEqual([]);
  });
});
