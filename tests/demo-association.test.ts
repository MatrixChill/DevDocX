import { describe, expect, it } from "vitest";
import { COMPONENT_BY_ID, DESIGN_COMPONENTS } from "@/lib/components";

/**
 * The audit found different resources presenting the same generic demo. These
 * assertions pin the association between a named component and its technique.
 */
describe("component demonstrations", () => {
  const demoOf = (id: string) => COMPONENT_BY_ID.get(id)?.demo;

  it("gives Split Text and Decrypted Text different demonstrations", () => {
    expect(demoOf("split-text")).toBe("split-text");
    expect(demoOf("decrypted-text")).toBe("decrypted");
    expect(demoOf("split-text")).not.toBe(demoOf("decrypted-text"));
    expect(demoOf("split-text")).not.toBe("typing");
    expect(demoOf("decrypted-text")).not.toBe("typing");
  });

  it("keeps Shimmer Button a button and Shiny Text a text effect", () => {
    expect(demoOf("shimmer-button")).toBe("shimmer");
    expect(demoOf("shiny-text")).toBe("shiny-text");
    expect(demoOf("shimmer-button")).not.toBe(demoOf("shiny-text"));
  });

  it("keeps a broad set of distinct demonstrations", () => {
    // Several entries legitimately share a technique family (a reveal is still a
    // reveal). What must not return is the 0.45 state where every kind pointed
    // at one of 30 generic templates: 0.47 has 41 distinct demonstrations and
    // the pairs named by the audit are unique (asserted above).
    const distinct = new Set(DESIGN_COMPONENTS.map((component) => component.demo)).size;
    expect(distinct).toBeGreaterThanOrEqual(41);
  });

  it("gives Fluid Orb and Ripple Distortion their own effects", () => {
    expect(demoOf("fluid-orb")).toBe("orb");
    expect(demoOf("ripple-distortion")).toBe("ripple");
  });
});
