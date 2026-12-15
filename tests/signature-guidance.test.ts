import { describe, expect, it } from "vitest";
import {
  IMPACT_COPY,
  SIGNATURE_DEMOS,
  SIGNATURE_GOALS,
  parseSignaturePresetFile,
  recommendedSignature,
  searchSignature,
  signatureCss,
  signaturePresetFile,
  signaturePrompt,
} from "@/lib/signature-lab";

describe("beginner guidance", () => {
  it("gives every demonstration a plain explanation, use cases and a real cost", () => {
    for (const demo of SIGNATURE_DEMOS) {
      expect(demo.plainPt.length, `${demo.id} plainPt`).toBeGreaterThan(60);
      expect(demo.plainEn.length, `${demo.id} plainEn`).toBeGreaterThan(60);
      expect(demo.useCasesPt.length, `${demo.id} useCasesPt`).toBe(3);
      expect(demo.useCasesEn.length, `${demo.id} useCasesEn`).toBe(3);
      expect(demo.impactPt.length, `${demo.id} impactPt`).toBeGreaterThan(40);
      expect(demo.impactEn.length, `${demo.id} impactEn`).toBeGreaterThan(40);
      expect(IMPACT_COPY[demo.impact]).toBeTruthy();
    }
  });

  it("explains a technical term in the plain text without requiring it", () => {
    const orb = SIGNATURE_DEMOS.find((demo) => demo.id === "fluid-orb")!;
    expect(orb.plainPt.toLowerCase()).not.toContain("sdf");
    expect(orb.plainPt.toLowerCase()).not.toContain("raymarching");
    expect(orb.techniquePt.toLowerCase()).toContain("raymarching");
  });

  it("finds a demo from a result the visitor wants, not its technical name", () => {
    const cover = searchSignature("quero uma capa para o meu video");
    expect(cover.map((demo) => demo.id)).toContain("cinematic-motion");
    const ink = searchSignature("tinta que se arrasta no fundo");
    expect(ink.map((demo) => demo.id)).toContain("interactive-fluid");
    const letters = searchSignature("animar as letras do titulo");
    expect(letters.map((demo) => demo.id)).toContain("kinetic-type");
  });

  it("still invents nothing for an unrelated sentence", () => {
    expect(searchSignature("receita de bacalhau com batatas")).toHaveLength(0);
  });

  it("recommends three runnable demos for every profile", () => {
    for (const profile of ["low", "medium", "high", "ultra"] as const) {
      const list = recommendedSignature(profile);
      expect(list).toHaveLength(3);
      expect(new Set(list.map((demo) => demo.id)).size).toBe(3);
    }
    expect(recommendedSignature("low").every((demo) => demo.tier !== "webgl")).toBe(true);
    expect(recommendedSignature("ultra").some((demo) => demo.tier === "webgl")).toBe(true);
  });

  it("keeps the intent goals pointing at real demos", () => {
    for (const goal of SIGNATURE_GOALS) {
      expect(SIGNATURE_DEMOS.some((demo) => demo.goals.includes(goal.id))).toBe(true);
    }
  });
});

describe("portable outputs", () => {
  const demo = SIGNATURE_DEMOS[0]!;

  it("writes the values as CSS custom properties and a real reduced-motion guard", () => {
    const css = signatureCss(demo, demo.defaults, "pt");
    expect(css).toContain("--sig-a: #5eead4;");
    expect(css).toContain("--sig-speed: 0.75;");
    expect(css).toContain("--sig-palette: \"aurora\";");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("só CSS não reproduz o efeito");
  });

  it("round-trips a preset file for the same demo and rejects another demo", () => {
    const raw = signaturePresetFile(demo, [], true);
    const parsed = parseSignaturePresetFile(raw, demo);
    expect(parsed.error).toBeUndefined();
    expect(parsed.presets).toHaveLength(demo.presets.length);
    expect(parsed.presets[0]!.values).toEqual(demo.presets[0]!.values);

    const other = SIGNATURE_DEMOS[1]!;
    expect(parseSignaturePresetFile(raw, other).error).toBe("demo");
    expect(parseSignaturePresetFile("{", demo).error).toBe("json");
  });

  it("clamps a hand-edited preset instead of trusting it", () => {
    const raw = JSON.stringify({
      format: "devdocx-signature-presets",
      version: 1,
      demo: demo.id,
      presets: [{ name: "Hacked", values: { speed: 9999, palette: "unknown" } }],
    });
    const parsed = parseSignaturePresetFile(raw, demo);
    expect(parsed.presets[0]!.values.speed).toBe(2.2);
    expect(parsed.presets[0]!.values.palette).toBe("aurora");
  });

  it("describes the Fluid Orb as a liquid sphere, not a glass panel", () => {
    const orb = SIGNATURE_DEMOS.find((demo) => demo.id === "fluid-orb")!;
    const pt = signaturePrompt({ demo: orb, values: orb.defaults, locale: "pt" });
    const en = signaturePrompt({ demo: orb, values: orb.defaults, locale: "en" });
    expect(pt).toContain("SDF esférica");
    expect(pt).not.toContain("superfície de vidro");
    expect(en.toLowerCase()).toContain("spherical sdf");
    expect(en.toLowerCase()).not.toContain("glass surface");
  });

  it("keeps the generated prompt honest about quality and licensing", () => {
    const prompt = signaturePrompt({ demo, values: demo.defaults, locale: "en" });
    expect(prompt).toContain("Acceptance criteria");
    expect(prompt).toContain("licence");
    expect(prompt).toContain("One WebGL or canvas context");
    expect(prompt).toContain("Respect the render profile");
  });
});
