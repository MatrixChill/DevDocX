import { describe, expect, it } from "vitest";
import { MOTION_EASES, MOTION_FONTS, MOTION_PRESETS, MOTION_RATIOS, motionPrompt, motionRecipe } from "@/lib/video-lab";

describe("video playground data", () => {
  it("offers twenty-four distinct presets with durations that fit the timeline", () => {
    expect(MOTION_PRESETS).toHaveLength(24);
    expect(new Set(MOTION_PRESETS.map((preset) => preset.id)).size).toBe(MOTION_PRESETS.length);
    for (const preset of MOTION_PRESETS) {
      expect(preset.duration).toBeGreaterThanOrEqual(1.5);
      expect(preset.duration).toBeLessThanOrEqual(8);
      expect(preset.hintPt.length).toBeGreaterThan(20);
      expect(preset.hintEn.length).toBeGreaterThan(20);
    }
  });

  it("exposes typography, easing and three ratios", () => {
    expect(MOTION_FONTS.map((font) => font.id)).toEqual(["sans", "serif", "mono"]);
    expect(MOTION_EASES.map((ease) => ease.id)).toEqual(["linear", "smooth", "snap"]);
    expect(MOTION_RATIOS.map((ratio) => ratio.id)).toEqual(["16:9", "9:16", "1:1"]);
  });

  it("describes a real reproduction recipe for every preset in both languages", () => {
    for (const preset of MOTION_PRESETS) {
      expect(motionRecipe(preset.id, "pt").length).toBeGreaterThan(50);
      expect(motionRecipe(preset.id, "en").length).toBeGreaterThan(50);
    }
  });

  it("writes the selected typeface, easing and scale into the prompt", () => {
    const prompt = motionPrompt({
      preset: "logo-reveal",
      locale: "en",
      text: "DEVDOCX",
      sub: "creative library",
      accent: "#9ae66e",
      seconds: 4,
      ratio: "16:9",
      font: "serif",
      ease: "snap",
      scale: 1.5,
    });
    expect(prompt).toContain("Logo reveal");
    expect(prompt).toContain("serif");
    expect(prompt).toContain("snap");
    expect(prompt).toContain("1.5×");
    expect(prompt).not.toContain("GIF");
  });

  it("names the shared cinematic composition as a real reproduction path", () => {
    expect(motionRecipe("signature-cinematic", "en")).toContain("drawCinematicFrame");
    expect(motionRecipe("signature-cinematic", "pt")).toContain("Signature Lab");
  });
});
