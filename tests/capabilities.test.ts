import { describe, expect, it } from "vitest";
import {
  CAPABILITY_COPY,
  CAPABILITY_IDS,
  UNVERIFIED_CAPABILITIES,
  capabilityNotes,
  isSoftwareRenderer,
  shouldUseFallback,
  type Capabilities,
} from "@/lib/capabilities";

describe("capability detection contract", () => {
  it("has a label and a stated alternative for every capability", () => {
    for (const id of CAPABILITY_IDS) {
      const copy = CAPABILITY_COPY[id];
      expect(copy, id).toBeTruthy();
      expect(copy.label.pt.length).toBeGreaterThan(2);
      expect(copy.alternative?.pt.length ?? 0).toBeGreaterThan(5);
      expect(copy.alternative?.en.length ?? 0).toBeGreaterThan(5);
    }
  });

  it("reports unverified instead of pretending a feature works", () => {
    const notes = capabilityNotes(UNVERIFIED_CAPABILITIES, "pt");
    expect(notes).toHaveLength(CAPABILITY_IDS.length);
    for (const note of notes) {
      expect(note.state).toBe("unverified");
      expect(note.alternative).toBeTruthy();
    }
  });

  it("removes the alternative when the feature is supported", () => {
    const supported: Capabilities = { ...UNVERIFIED_CAPABILITIES, webgl: "supported", webgl2: "supported" };
    const notes = capabilityNotes(supported, "en");
    expect(notes.find((note) => note.id === "webgl")?.alternative).toBeNull();
    expect(notes.find((note) => note.id === "avif")?.alternative).toBeTruthy();
  });

  it("chooses a fallback only when the feature is known to be missing", () => {
    const missing: Capabilities = { ...UNVERIFIED_CAPABILITIES, webgl: "unsupported", backdropFilter: "unsupported" };
    expect(shouldUseFallback(missing, "webgl")).toBe(true);
    expect(shouldUseFallback(missing, "glass")).toBe(true);
    expect(shouldUseFallback(missing, "transition")).toBe(false);
    expect(shouldUseFallback({ ...missing, mediaRecorder: "unsupported" }, "video")).toBe(true);
    expect(shouldUseFallback(UNVERIFIED_CAPABILITIES, "webgl")).toBe(false);
  });

  it("recognises software rasterisers without guessing on real GPUs", () => {
    expect(isSoftwareRenderer("Google SwiftShader")).toBe(true);
    expect(isSoftwareRenderer("ANGLE (Microsoft Basic Render Driver Direct3D11)")).toBe(true);
    expect(isSoftwareRenderer("ANGLE (NVIDIA GeForce RTX 3060 Direct3D11)")).toBe(false);
    expect(isSoftwareRenderer(null)).toBe(false);
  });
});
