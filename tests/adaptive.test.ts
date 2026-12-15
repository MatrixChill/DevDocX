import { describe, expect, it } from "vitest";
import {
  GRAPHICS_MODES,
  GRAPHICS_MODE_DEFINITIONS,
  createPerformanceGovernor,
  deriveModeFromQuality,
  downgradeFrom,
  graphicsModeLabel,
  isGraphicsMode,
  planFor,
  suggestionFromSlow,
} from "@/lib/adaptive";
import { budgetFor } from "@/lib/graphics-quality";

describe("adaptive graphics modes", () => {
  it("exposes exactly the six visitor-facing modes, each with copy", () => {
    expect(GRAPHICS_MODES).toEqual(["auto", "ultra", "high", "balanced", "economy", "essential"]);
    for (const mode of GRAPHICS_MODES) {
      const definition = GRAPHICS_MODE_DEFINITIONS[mode];
      expect(definition.id).toBe(mode);
      expect(definition.label.pt.length).toBeGreaterThan(2);
      expect(definition.label.en.length).toBeGreaterThan(2);
      expect(definition.hint.pt.length).toBeGreaterThan(10);
    }
    expect(graphicsModeLabel("economy", "pt")).toBe("Económica");
    expect(isGraphicsMode("maximum")).toBe(false);
  });

  it("maps the old quality preference to a mode instead of losing it", () => {
    expect(deriveModeFromQuality("full")).toBe("high");
    expect(deriveModeFromQuality("balanced")).toBe("auto");
    expect(deriveModeFromQuality("reduced")).toBe("economy");
    expect(deriveModeFromQuality("off")).toBe("essential");
  });

  it("resolves manual modes to their own budget and never above the ceiling", () => {
    const ultra = planFor("ultra", "low");
    expect(ultra.profile).toBe("ultra");
    expect(ultra.budget.maxParticles).toBe(budgetFor("ultra").maxParticles);
    expect(ultra.maxLiveStages).toBe(4);

    const essential = planFor("essential", "ultra");
    expect(essential.profile).toBe("low");
    expect(essential.preview).toBe("poster");
    expect(essential.maxLiveStages).toBe(0);
    expect(essential.heavyDemos).toBe(false);
  });

  it("keeps the measured profile in automatic mode and only lowers with evidence", () => {
    const measured = planFor("auto", "high");
    expect(measured.profile).toBe("high");
    expect(measured.measured).toBe(false);

    const lowered = planFor("auto", "high", "medium");
    expect(lowered.profile).toBe("medium");
    expect(lowered.measured).toBe(true);
    expect(lowered.preview).toBe("live");

    // A stale suggestion never raises quality.
    expect(planFor("auto", "medium", "ultra").profile).toBe("medium");
  });

  it("gives the low profile fewer live engines and a reduced preview", () => {
    const low = planFor("auto", "low");
    expect(low.preview).toBe("reduced");
    expect(low.maxLiveStages).toBe(1);
    expect(low.heavyDemos).toBe(false);
  });

  it("walks down the ladder and stops at the floor", () => {
    expect(downgradeFrom("ultra")).toBe("high");
    expect(downgradeFrom("medium")).toBe("low");
    expect(downgradeFrom("low")).toBeNull();
    expect(suggestionFromSlow("low", 20)).toBeNull();
    expect(suggestionFromSlow("high", 27.6)).toEqual({ profile: "high", fps: 28, suggestion: "medium" });
  });
});

describe("measured frame governor", () => {
  it("ignores the first frames and a single long one", () => {
    const governor = createPerformanceGovernor();
    for (let i = 0; i < 10; i += 1) governor.push(16, i * 16);
    const verdict = governor.push(120, 400);
    expect(verdict.canSuggest).toBe(false);
    expect(verdict.steady).toBe(false);
  });

  it("asks for a lower level after sustained slowness, then respects the cooldown", () => {
    const governor = createPerformanceGovernor({ minSamples: 40, sustainedMs: 1_000, cooldownMs: 10_000 });
    let now = 0;
    for (let i = 0; i < 40; i += 1) {
      now += 40;
      governor.push(40, now);
    }
    let suggested = false;
    for (let i = 0; i < 40; i += 1) {
      now += 40;
      if (governor.push(40, now).canSuggest) suggested = true;
    }
    expect(suggested).toBe(true);

    // Immediately afterwards the same measurements cannot suggest again.
    let second = false;
    for (let i = 0; i < 40; i += 1) {
      now += 40;
      if (governor.push(40, now).canSuggest) second = true;
    }
    expect(second).toBe(false);
  });

  it("stays steady on fast frames and reports the smoothed rate", () => {
    const governor = createPerformanceGovernor();
    let last = { fps: 0, steady: false, canSuggest: false };
    for (let i = 0; i < 80; i += 1) last = governor.push(16.7, i * 16.7);
    expect(last.fps).toBeGreaterThan(55);
    expect(last.steady).toBe(true);
    expect(last.canSuggest).toBe(false);
  });
});
