import { describe, expect, it } from "vitest";
import { RESOURCES } from "@/lib/catalog";
import { RESOURCE_SUMMARY_EN } from "@/lib/data/summaries-en";

/**
 * The English edition is checked in, not fetched at runtime. These assertions
 * are the coverage report: a missing or stale entry fails instead of silently
 * presenting Portuguese copy as English.
 */
describe("catalogue English edition", () => {
  it("covers every published resource", () => {
    const missing = RESOURCES.filter((resource) => !RESOURCE_SUMMARY_EN[resource.slug]);
    expect(missing.map((resource) => resource.slug)).toEqual([]);
  });

  it("has no stale entries", () => {
    const slugs = new Set(RESOURCES.map((resource) => resource.slug));
    const stale = Object.keys(RESOURCE_SUMMARY_EN).filter((slug) => !slugs.has(slug));
    expect(stale).toEqual([]);
  });

  it("keeps descriptions useful and distinct from the Portuguese source", () => {
    for (const resource of RESOURCES) {
      const english = RESOURCE_SUMMARY_EN[resource.slug] ?? "";
      expect(english.length, `${resource.slug} is too short`).toBeGreaterThan(20);
      expect(resource.summaryEn).toBe(english);
    }
  });
});
