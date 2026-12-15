import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { RESOURCES } from "@/lib/catalog";
import { BRANDS } from "@/lib/brand-data";
import { brandAuditStatus, brandCoverage, brandForName, brandForResource } from "@/lib/brand";
import { EXTRA_BRANDS } from "@/lib/brand-extra";

describe("brand registry", () => {
  it("reports a complete, honest coverage split", () => {
    const coverage = brandCoverage(RESOURCES);
    expect(coverage.total).toBe(RESOURCES.length);
    expect(coverage.branded + coverage.fallback).toBe(RESOURCES.length);
    expect(coverage.branded).toBeGreaterThan(300);
    expect(coverage.colourTone + coverage.darkTone + coverage.lightTone).toBe(coverage.branded);
    expect(coverage.logos + coverage.devicon + coverage.simpleIcons + coverage.vendor).toBe(coverage.branded);
    expect(coverage.marks).toBe(Object.keys(BRANDS).length + EXTRA_BRANDS.length);
    expect(coverage.reviewedNoMark + coverage.unresolved).toBe(coverage.fallback);
    expect(coverage.branded).toBeGreaterThanOrEqual(397);
  });

  it("has a local SVG for every stored mark", () => {
    const missing = Object.keys(BRANDS).filter(
      (key) => !existsSync(path.join(process.cwd(), "public", "brands", `${key}.svg`)),
    );
    expect(missing).toEqual([]);
  });

  it("consolidates Three.js and three.js into one canonical mark", () => {
    const a = brandForName("Three.js");
    const b = brandForName("three.js");
    const c = brandForName("three-js");
    expect(a?.key).toBe("threejs");
    expect(b?.key).toBe("threejs");
    expect(c?.key).toBe("threejs");
    expect(b?.src).toBe("/brands/threejs.svg");
  });

  it("never borrows a related product's logo", () => {
    expect(brandForName("React Bits")?.key ?? "none").not.toBe("react");
    expect(brandForName("Magic UI")?.key ?? "none").not.toBe("magic");
    expect(brandForName("Motion Primitives")?.key ?? "none").not.toBe("motion");
    expect(brandForName("Rare UI")?.key ?? "none").not.toBe("rare");
  });

  it("resolves a mark or an explicit monogram for every resource", () => {
    for (const resource of RESOURCES) {
      const brand = brandForResource(resource);
      if (!brand) continue;
      expect(brand.src, resource.slug).toBe(`/brands/${brand.key}.svg`);
      expect(["color", "dark", "light"], resource.slug).toContain(brand.tone);
      expect(["logos", "devicon", "simple-icons", "vendor"], resource.slug).toContain(brand.source);
    }
  });

  it("separates reviewed no-brand entries from unresolved product marks", () => {
    expect(brandAuditStatus({ name: "Refactoring UI" })).toBe("no-mark");
    // React Bits was resolved from its own repository in 0.55.
    expect(brandAuditStatus({ name: "React Bits" })).toBe("official");
    expect(brandAuditStatus({ name: "Aceternity UI" })).toBe("unresolved");
    expect(brandAuditStatus({ name: "React" })).toBe("official");
    const coverage = brandCoverage(RESOURCES);
    expect(coverage.reviewedNoMark).toBeGreaterThan(0);
    expect(coverage.unresolved).toBeGreaterThan(0);
  });
});
