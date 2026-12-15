import { describe, expect, it } from "vitest";
import { RESOURCES } from "@/lib/catalog";
import { PREVIEW_KINDS, PREVIEW_MODES, previewFor, previewKindCounts } from "@/lib/preview";

describe("universal preview contract", () => {
  it("gives every published resource a valid, honest preview", () => {
    for (const resource of RESOURCES) {
      const spec = previewFor(resource, "pt");
      expect(PREVIEW_KINDS, resource.slug).toContain(spec.kind);
      expect(PREVIEW_MODES, resource.slug).toContain(spec.mode);
      expect(spec.label.length, resource.slug).toBeGreaterThan(2);
      expect(spec.attribution.length, resource.slug).toBeGreaterThan(10);
      expect(spec.fallback, resource.slug).toBe("static");
      expect(spec.aspect, resource.slug).toMatch(/^(16\/9|4\/3|1\/1|9\/16)$/);
      expect(["available", "needs-review"], resource.slug).toContain(spec.availability);
      expect(spec.checkedAt.length, resource.slug).toBeGreaterThan(0);
    }
  });

  it("never presents a local drawing as a real capture", () => {
    for (const resource of RESOURCES) {
      const spec = previewFor(resource, "pt");
      expect(spec.mode, resource.slug).not.toBe("screenshot");
      expect(spec.attribution.toLowerCase(), resource.slug).not.toContain("captura real");
    }
  });

  it("covers every preview kind and accounts for every resource", () => {
    const counts = previewKindCounts(RESOURCES);
    const sum = Object.values(counts).reduce((total, count) => total + count, 0);
    expect(sum).toBe(RESOURCES.length);
    for (const kind of PREVIEW_KINDS) {
      expect(counts[kind], kind).toBeGreaterThan(0);
    }
  });
});
