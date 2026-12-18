import { describe, expect, it } from "vitest";
import { DESIGN_COMPONENTS } from "@/lib/components";
import {
  analyzeReference,
  classifyVisualStyle,
  computeMetrics,
  contrastRatio,
  extractPalette,
  paletteToCss,
  readableInk,
  relativeLuminance,
  rgbToHex,
  sampleImageData,
  type Rgba,
} from "@/lib/reference-image";

function solid(r: number, g: number, b: number, count = 100): Rgba[] {
  return Array.from({ length: count }, () => ({ r, g, b, a: 255 }));
}

describe("reference image analysis", () => {
  it("extracts a measured palette with shares and ignores transparent pixels", () => {
    const pixels = [
      ...solid(10, 12, 10, 60),
      ...solid(61, 255, 134, 30),
      ...solid(245, 251, 246, 10),
      { r: 255, g: 0, b: 0, a: 0 },
    ];
    const palette = extractPalette(pixels, 4);
    expect(palette.length).toBeGreaterThanOrEqual(2);
    expect(palette.length).toBeLessThanOrEqual(4);
    expect(palette[0]!.hex).toBe("#0a0c0a");
    expect(palette[0]!.share).toBeCloseTo(0.6, 1);
    expect(palette.some((color) => color.hex === "#3dff86")).toBe(true);
    expect(palette.some((color) => color.hex === "#ff0000")).toBe(false);
    expect(palette.reduce((sum, color) => sum + color.share, 0)).toBeLessThanOrEqual(1.01);
    expect(extractPalette([])).toEqual([]);
  });

  it("computes deterministic luminance, saturation and night/day ratios", () => {
    const dark = computeMetrics(solid(8, 10, 8));
    expect(dark.darkRatio).toBe(1);
    expect(dark.lightRatio).toBe(0);
    expect(dark.averageLuminance).toBeLessThan(0.01);

    const light = computeMetrics(solid(250, 250, 250));
    expect(light.lightRatio).toBe(1);
    expect(light.darkRatio).toBe(0);
    expect(light.contrast).toBe(0);

    const vivid = computeMetrics(solid(61, 255, 134));
    expect(vivid.averageSaturation).toBeGreaterThan(0.6);
    expect(vivid.colorfulness).toBeGreaterThan(0.3);
    expect(computeMetrics([]).averageLuminance).toBe(0);
  });

  it("classifies styles from measured metrics, not filenames", () => {
    expect(classifyVisualStyle(computeMetrics(solid(18, 18, 20))).styleId).toBe("terminal-ui");
    expect(classifyVisualStyle({ ...computeMetrics(solid(10, 8, 20)), darkRatio: 0.8, averageSaturation: 0.7 }).styleId).toBe("cyberpunk");
    expect(classifyVisualStyle(computeMetrics(solid(246, 248, 244))).styleId).toBe("minimal");
    expect(classifyVisualStyle({ ...computeMetrics(solid(246, 248, 244)), lightRatio: 0.6, averageSaturation: 0.3 }).styleId).toBe("editorial");
    const estimate = classifyVisualStyle({ ...computeMetrics(solid(10, 8, 20)), darkRatio: 0.8, averageSaturation: 0.7 });
    expect(estimate.styleName.length).toBeGreaterThan(3);
    expect(estimate.confidence).toBeGreaterThan(0);
    expect(estimate.confidence).toBeLessThanOrEqual(1);
    expect(estimate.reasons.length).toBeGreaterThan(0);
  });

  it("produces a complete estimate with real catalogue components", () => {
    const analysis = analyzeReference(solid(12, 16, 12, 80).concat(solid(61, 255, 134, 20)));
    expect(analysis.palette.length).toBeGreaterThan(0);
    expect(analysis.typefaces.length).toBe(3);
    expect(analysis.materials.length).toBe(3);
    expect(analysis.effects.length).toBe(3);
    expect(analysis.components.length).toBeGreaterThanOrEqual(4);
    expect(analysis.components.length).toBeLessThanOrEqual(6);
    for (const component of analysis.components) {
      expect(DESIGN_COMPONENTS.some((entry) => entry.id === component.id), component.id).toBe(true);
    }
    expect(analysis.implementation.length).toBeGreaterThanOrEqual(4);
    for (const step of analysis.implementation) {
      expect(step.pt.length).toBeGreaterThan(20);
      expect(step.en.length).toBeGreaterThan(20);
    }
    expect(analysis.disclaimer.pt).toContain("local");
    expect(analysis.disclaimer.en).toContain("local");
    expect(analysis.disclaimer.en).toContain("estimate");
  });

  it("measures WCAG contrast and picks readable ink", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeGreaterThan(20);
    expect(contrastRatio("#3dff86", "#3dff86")).toBeCloseTo(1, 5);
    expect(readableInk("#0b120d")).toBe("#f5fbf6");
    expect(readableInk("#f5fbf6")).toBe("#0b120d");
    expect(relativeLuminance(255, 255, 255)).toBeCloseTo(1, 3);
    expect(relativeLuminance(0, 0, 0)).toBe(0);
    expect(contrastRatio("not-a-color", "#ffffff")).toBe(1);
  });

  it("samples bounded grids and formats CSS tokens", () => {
    const data = new Uint8ClampedArray(10 * 10 * 4).fill(255);
    const sample = sampleImageData(data, 10, 10, 20);
    expect(sample.length).toBeGreaterThan(0);
    expect(sample.length).toBeLessThanOrEqual(20);
    expect(sample[0]).toEqual({ r: 255, g: 255, b: 255, a: 255 });
    expect(sampleImageData(data, 0, 10)).toEqual([]);
    expect(rgbToHex(61, 255, 134)).toBe("#3dff86");
    const css = paletteToCss([
      { hex: "#0a0c0a", share: 0.5, luminance: 0.003 },
      { hex: "#3dff86", share: 0.2, luminance: 0.7 },
    ]);
    expect(css).toContain("--ref-1: #0a0c0a");
    expect(css).toContain("--ref-2: #3dff86");
  });
});
