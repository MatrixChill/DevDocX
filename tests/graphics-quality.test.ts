import { describe, expect, it } from "vitest";
import {
  RENDER_BUDGETS,
  RENDER_PROFILES,
  budgetFor,
  chooseProfile,
  isRenderChoice,
  policyBudget,
  renderProfileLabel,
  stagePolicy,
  type DeviceSignals,
} from "@/lib/graphics-quality";

const base: DeviceSignals = {
  cores: 4,
  memory: null,
  mobile: false,
  coarse: false,
  reducedMotion: false,
  saveData: false,
  screenPixels: 2_073_600,
  dpr: 1,
  software: false,
};

describe("render profile detection", () => {
  it("keeps a capable desktop on high or ultra instead of degrading by default", () => {
    const high = chooseProfile({ ...base, cores: 8, memory: 8 });
    expect(high.profile).toBe("high");
    expect(high.reasons).toContain("capable");

    const ultra = chooseProfile({ ...base, cores: 16, memory: 16 });
    expect(ultra.profile).toBe("ultra");
    expect(ultra.reasons).toContain("very-capable");
  });

  it("drops to low for a weak or software renderer with a stated reason", () => {
    expect(chooseProfile({ ...base, cores: 2, memory: 2 }).profile).toBe("low");
    const software = chooseProfile({ ...base, cores: 16, memory: 16, software: true });
    expect(software.profile).toBe("low");
    expect(software.reasons).toEqual(["software"]);
  });

  it("respects reduced motion and touch devices without pretending they are broken", () => {
    expect(chooseProfile({ ...base, reducedMotion: true }).reasons).toContain("reduced-motion");
    const phone = chooseProfile({ ...base, cores: 8, memory: 8, mobile: true, coarse: true });
    expect(phone.profile).toBe("medium");
    expect(phone.reasons).toContain("mobile");
  });

  it("does not let one weak signal force the lowest profile", () => {
    // A 4-core, 8 GB desktop is mid-range, not broken: medium keeps motion and
    // resolution instead of collapsing to the phone profile.
    const fourCores = chooseProfile({ ...base, cores: 4, memory: 8 });
    expect(fourCores.profile).toBe("medium");
  });

  it("orders the budgets monotonically and caps particles at the demo maximum", () => {
    const order = RENDER_PROFILES.map((profile) => budgetFor(profile));
    for (let index = 1; index < order.length; index += 1) {
      expect(order[index]!.pixelBudget).toBeGreaterThan(order[index - 1]!.pixelBudget);
      expect(order[index]!.raymarchSteps).toBeGreaterThan(order[index - 1]!.raymarchSteps);
      expect(order[index]!.maxParticles).toBeGreaterThanOrEqual(order[index - 1]!.maxParticles);
      expect(order[index]!.maxFps).toBeGreaterThanOrEqual(order[index - 1]!.maxFps);
    }
    expect(RENDER_BUDGETS.ultra.maxParticles).toBe(3200);
    expect(RENDER_BUDGETS.low.particleScale).toBeLessThan(1);
  });

  it("rejects unknown stored choices and labels profiles bilingually", () => {
    expect(isRenderChoice("auto")).toBe(true);
    expect(isRenderChoice("high")).toBe(true);
    expect(isRenderChoice("maximum")).toBe(false);
    expect(renderProfileLabel("medium", "pt")).toBe("Média");
    expect(renderProfileLabel("medium", "en")).toBe("Medium");
  });
});

describe("display preference and render profile are one policy", () => {
  it("maps the four preferences to permission, motion and a ceiling", () => {
    expect(stagePolicy("off")).toMatchObject({ allowed: false, animated: false, ceiling: "low" });
    expect(stagePolicy("reduced")).toMatchObject({ allowed: true, animated: false, ceiling: "low" });
    expect(stagePolicy("balanced")).toMatchObject({ allowed: true, animated: true, ceiling: null });
    expect(stagePolicy("full")).toMatchObject({ allowed: true, animated: true, ceiling: null });
  });

  it("caps a powerful machine at low for reduced motion and leaves balanced untouched", () => {
    const reduced = policyBudget("ultra", "reduced");
    expect(reduced.pixelBudget).toBe(RENDER_BUDGETS.low.pixelBudget);
    expect(reduced.raymarchSteps).toBe(RENDER_BUDGETS.low.raymarchSteps);
    expect(reduced.maxFps).toBe(RENDER_BUDGETS.low.maxFps);
    expect(reduced.maxParticles).toBe(RENDER_BUDGETS.low.maxParticles);

    expect(policyBudget("ultra", "balanced")).toEqual(RENDER_BUDGETS.ultra);
    expect(policyBudget("high", "full")).toEqual(RENDER_BUDGETS.high);
  });

  it("never raises a modest profile to the ceiling", () => {
    const medium = policyBudget("medium", "full");
    expect(medium.id).toBe("medium");
    expect(medium.pixelBudget).toBe(RENDER_BUDGETS.medium.pixelBudget);
  });
});
