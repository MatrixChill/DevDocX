import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { RESOURCES } from "@/lib/catalog";
import {
  BRAND_REGISTRY_SIZE,
  brandAuditStatus,
  brandCoverage,
  brandForName,
  brandForResource,
} from "@/lib/brand";

describe("public brand policy", () => {
  it("does not ship third-party brand SVG files", () => {
    expect(existsSync(path.join(process.cwd(), "public", "brands"))).toBe(false);
    expect(BRAND_REGISTRY_SIZE).toBe(0);
  });

  it("uses a monogram fallback for every catalogue resource", () => {
    for (const resource of RESOURCES) {
      expect(brandForResource(resource), resource.slug).toBeNull();
      expect(brandForName(resource.name), resource.name).toBeNull();
    }
    const coverage = brandCoverage(RESOURCES);
    expect(coverage.total).toBe(RESOURCES.length);
    expect(coverage.branded).toBe(0);
    expect(coverage.marks).toBe(0);
    expect(coverage.fallback).toBe(RESOURCES.length);
    expect(coverage.reviewedNoMark + coverage.unresolved).toBe(coverage.fallback);
    expect(coverage.reviewedNoMark).toBeGreaterThan(0);
    expect(coverage.unresolved).toBeGreaterThan(0);
  });

  it("separates reviewed no-mark entries from unresolved product marks", () => {
    expect(brandAuditStatus({ name: "Refactoring UI" })).toBe("no-mark");
    expect(brandAuditStatus({ name: "React" })).toBe("unresolved");
  });
});
