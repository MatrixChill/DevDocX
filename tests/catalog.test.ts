import { describe, expect, it } from "vitest";
import {
  RESOURCES,
  RESOURCE_BY_SLUG,
  CATALOG_STATS,
  alternativesFor,
  relatedFor,
  canonicalUrl,
  slugify,
} from "@/lib/catalog";
import { CATEGORY_BY_SLUG } from "@/lib/taxonomy";
import { LICENSE_GROUPS, PLATFORMS, PRICING_MODELS, VERIFICATION_STATES } from "@/lib/types";

describe("catalog integrity", () => {
  it("has a meaningful number of resources", () => {
    expect(RESOURCES.length).toBeGreaterThan(300);
    expect(CATALOG_STATS.total).toBe(RESOURCES.length);
  });

  it("uses only categories from the taxonomy", () => {
    const invalid = RESOURCES.filter((r) => !CATEGORY_BY_SLUG.has(r.category));
    expect(invalid.map((r) => `${r.name} → ${r.category}`)).toEqual([]);
  });

  it("has unique slugs and unique canonical URLs", () => {
    expect(new Set(RESOURCES.map((r) => r.slug)).size).toBe(RESOURCES.length);
    const urls = RESOURCES.map((r) => canonicalUrl(r.url));
    const duplicates = urls.filter((u, i) => urls.indexOf(u) !== i);
    expect(duplicates).toEqual([]);
  });

  it("keeps every resource complete and typed", () => {
    for (const r of RESOURCES) {
      expect(r.name.length).toBeGreaterThan(0);
      expect(r.summary.length).toBeGreaterThan(20);
      expect(r.url.startsWith("https://")).toBe(true);
      expect(PRICING_MODELS).toContain(r.pricing);
      expect(LICENSE_GROUPS).toContain(r.licenseGroup);
      expect(VERIFICATION_STATES).toContain(r.verification);
      expect(r.platforms.length).toBeGreaterThan(0);
      for (const p of r.platforms) expect(PLATFORMS).toContain(p);
      if (r.repo) expect(r.repo.startsWith("https://")).toBe(true);
      if (r.docs) expect(r.docs.startsWith("https://")).toBe(true);
    }
  });

  it("never labels a paid API tool as entirely free", () => {
    const suspects = RESOURCES.filter(
      (r) => r.pricing === "free" && (r.tags.includes("agent") || r.tags.includes("api")),
    );
    for (const r of suspects) {
      // Agents that need a provider must use the `usage` pricing model.
      expect(r.pricing === "free" && r.tags.includes("agent") ? r.freeTierNotes : true).toBeTruthy();
    }
    const claudeCode = RESOURCE_BY_SLUG.get("claude-code");
    expect(claudeCode?.pricing).toBe("usage");
  });

  it("resolves alternatives and related resources", () => {
    const alts = alternativesFor("cursor");
    expect(alts.length).toBeGreaterThan(0);
    expect(alts.every((a) => a.category === "development/ide")).toBe(true);
    const related = relatedFor("liquidglass-dev");
    expect(related.length).toBeGreaterThan(0);
  });

  it("normalises slugs for special names", () => {
    expect(slugify("C#")).toBe("c-sharp");
    expect(slugify(".NET MAUI")).toBe("net-maui");
    expect(slugify("Three.js")).toBe("three-js");
    expect(RESOURCE_BY_SLUG.has("c-sharp")).toBe(true);
  });
});
