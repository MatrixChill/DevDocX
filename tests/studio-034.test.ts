import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  PAIRINGS,
  TYPEFACES,
  TYPEFACE_BY_ID,
  TYPE_CATEGORIES,
  buildFontCss,
  buildTypographyPrompt,
} from "@/lib/typefaces";
import {
  GRADIENT_PRESETS,
  PALETTES,
  PALETTE_BY_ID,
  TOKEN_ORDER,
  buildGradientCss,
  buildPaletteCss,
  buildPalettePrompt,
  contrastRatio,
  formatColor,
  pairContrast,
} from "@/lib/palettes";
import { DESIGN_COMPONENTS, COMPONENT_BY_ID } from "@/lib/components";
import { COMPONENT_DETAIL_EN } from "@/lib/component-detail-en";
import { COMPONENT_DESC_EN, COMPONENT_CATEGORY_LABELS_EN } from "@/lib/components-en";
import { STYLE_BY_ID } from "@/lib/styles";

describe("Typography Studio data", () => {
  it("serves a real WOFF2 file for every face and style", () => {
    for (const face of TYPEFACES) {
      for (const file of Object.values(face.files)) {
        expect(file.startsWith("/fonts/")).toBe(true);
        expect(existsSync(join(process.cwd(), "public", file))).toBe(true);
      }
    }
  });

  it("has unique ids and valid weight ranges", () => {
    expect(new Set(TYPEFACES.map((face) => face.id)).size).toBe(TYPEFACES.length);
    for (const face of TYPEFACES) {
      expect(face.weight.min).toBeLessThanOrEqual(face.weight.max);
      expect(face.license).toBe("OFL-1.1");
      expect(face.fontsource.length).toBeGreaterThan(0);
      expect(face.familyUrl.startsWith("https://fonts.google.com/")).toBe(true);
      expect(new Set(face.axes.map((axis) => axis.tag)).size).toBe(face.axes.length);
      for (const axis of face.axes) {
        expect(axis.min).toBeLessThanOrEqual(axis.value);
        expect(axis.max).toBeGreaterThanOrEqual(axis.value);
      }
    }
  });

  it("covers every category and only pairs real faces", () => {
    const categories = new Set(TYPEFACES.map((face) => face.category));
    for (const category of TYPE_CATEGORIES) expect(categories.has(category.id)).toBe(true);
    for (const pair of PAIRINGS) {
      expect(TYPEFACE_BY_ID.has(pair.heading)).toBe(true);
      expect(TYPEFACE_BY_ID.has(pair.body)).toBe(true);
      expect(pair.heading).not.toBe(pair.body);
      expect(pair.rationaleEn.length).toBeGreaterThan(20);
    }
  });

  it("exports CSS and a prompt with the live values", () => {
    const face = TYPEFACE_BY_ID.get("fraunces")!;
    const css = buildFontCss(face, {
      size: 72,
      weight: 640,
      tracking: 0.01,
      leading: 1.05,
      italic: true,
      axes: { opsz: 96, SOFT: 40, WONK: 1 },
    });
    expect(css).toContain('font-family: "Fraunces"');
    expect(css).toContain("font-size: 72px");
    expect(css).toContain('"opsz" 96');
    expect(css).toContain("SIL Open Font License");
    const prompt = buildTypographyPrompt(face, {
      size: 72,
      weight: 640,
      tracking: 0.01,
      leading: 1.05,
      italic: true,
      axes: { opsz: 96, SOFT: 40, WONK: 1 },
    }, "en");
    expect(prompt).toContain("Fraunces");
    expect(prompt).toContain("opsz=96");
    expect(prompt).toContain("SIL Open Font License");
  });
});

describe("Color & Gradient Studio data", () => {
  it("keeps every palette complete and links only real resources", () => {
    expect(new Set(PALETTES.map((palette) => palette.id)).size).toBe(PALETTES.length);
    for (const palette of PALETTES) {
      for (const mode of ["light", "dark"] as const) {
        for (const token of TOKEN_ORDER) {
          expect(palette[mode][token]).toMatch(/^#[0-9a-f]{6}$/i);
        }
      }
      expect(TYPEFACE_BY_ID.has(palette.typePair[0])).toBe(true);
      expect(TYPEFACE_BY_ID.has(palette.typePair[1])).toBe(true);
      expect(STYLE_BY_ID.has(palette.style)).toBe(true);
      for (const component of palette.components) expect(COMPONENT_BY_ID.has(component)).toBe(true);
    }
  });

  it("measures WCAG contrast instead of assuming it", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
    for (const palette of PALETTES) {
      for (const mode of ["light", "dark"] as const) {
        const tokens = palette[mode];
        for (const pair of pairContrast(tokens)) {
          expect(
            contrastRatio(pair.a, pair.b),
            `${palette.id}/${mode}/${pair.key}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it("formats a colour in all four notations", () => {
    expect(formatColor("#0b5fbf", "hex")).toBe("#0B5FBF");
    expect(formatColor("#0b5fbf", "rgb")).toBe("rgb(11, 95, 191)");
    expect(formatColor("#0b5fbf", "hsl")).toMatch(/^hsl\(\d+ \d+% \d+%\)$/);
    expect(formatColor("#0b5fbf", "oklch")).toMatch(/^oklch\([\d.]+% [\d.]+ [\d.]+\)$/);
  });

  it("builds gradients and export CSS from the same values", () => {
    const spec = GRADIENT_PRESETS[0]!.spec;
    expect(buildGradientCss(spec)).toContain("linear-gradient(135deg");
    expect(new Set(GRADIENT_PRESETS.map((preset) => preset.id)).size).toBe(GRADIENT_PRESETS.length);
    const palette = PALETTE_BY_ID.get("matrix-terminal")!;
    const css = buildPaletteCss(palette.dark, spec, "dark");
    expect(css).toContain("--color-accent: #3dff86;");
    expect(css).toContain('data-theme="dark"');
    expect(css).toContain("linear-gradient");
    const prompt = buildPalettePrompt(palette.name, palette.dark, spec, "dark", "en");
    expect(prompt).toContain("Matrix Terminal");
    expect(prompt).toContain("--color-accent: #3dff86");
    expect(prompt).toContain("AA");
  });
});

describe("component detail copy in English", () => {
  it("translates technique, accessibility and usage for every component", () => {
    expect(DESIGN_COMPONENTS.length).toBe(108);
    for (const component of DESIGN_COMPONENTS) {
      const detail = COMPONENT_DETAIL_EN[component.id];
      expect(detail, component.id).toBeTruthy();
      expect(detail!.technique.length, component.id).toBeGreaterThan(20);
      expect(detail!.a11y.length, component.id).toBeGreaterThan(20);
      expect(detail!.usage.length, component.id).toBeGreaterThan(10);
      expect(COMPONENT_DESC_EN[component.id], component.id).toBeTruthy();
      expect(COMPONENT_CATEGORY_LABELS_EN[component.category], component.category).toBeTruthy();
    }
  });
});
