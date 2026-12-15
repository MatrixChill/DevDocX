import { describe, expect, it } from "vitest";
import { brandCoverage } from "@/lib/brand";
import { RESOURCES } from "@/lib/catalog";
import { LIBRARY_ITEMS } from "@/lib/library";
import { REFERENCE_PURPOSES, purposeMatches } from "@/lib/reference-purposes";

const references = LIBRARY_ITEMS.filter((item) => item.kind === "inspiration");

describe("visual library discovery", () => {
  it("keeps a large, deduplicated catalogue", () => {
    expect(LIBRARY_ITEMS.length).toBeGreaterThanOrEqual(635);
    expect(new Set(LIBRARY_ITEMS.map((item) => item.id)).size).toBe(LIBRARY_ITEMS.length);
  });

  it("adds the new reference websites with a stated reason, not a stack claim", () => {
    const ids = [
      "inspiration-site-ramp",
      "inspiration-site-pudding",
      "inspiration-site-lusion",
      "inspiration-site-spacex",
      "inspiration-site-valorant",
      "inspiration-site-figma",
      "inspiration-site-openai",
      "inspiration-site-nothing",
      "inspiration-site-nvidia",
      "inspiration-site-teenage-engineering",
    ];
    for (const id of ids) {
      const item = LIBRARY_ITEMS.find((row) => row.id === id);
      expect(item, id).toBeDefined();
      expect(item!.sourceUrl).toMatch(/^https:\/\//);
      expect(item!.descriptionPt.length).toBeGreaterThan(60);
      expect(item!.descriptionEn!.length).toBeGreaterThan(60);
      expect(item!.demo).toBeUndefined();
    }
  });

  it("offers the new purposes only when references actually carry them", () => {
    const expected = ["startup", "gaming", "interactive"];
    for (const id of expected) {
      const purpose = REFERENCE_PURPOSES.find((entry) => entry.id === id);
      expect(purpose, id).toBeDefined();
      const matches = references.filter((item) => purposeMatches(purpose!, item));
      // A purpose with no reference would be a dead filter button.
      expect(matches.length, id).toBeGreaterThan(0);
    }
  });

  it("gives every reference a preview mode and no invented local demo", () => {
    for (const item of references) {
      expect(["external", "authorized", "audiovisual", "interactive"]).toContain(item.preview);
      if (item.preview !== "interactive") expect(item.demo).toBeUndefined();
    }
  });

  it("closes the brand arithmetic to the catalogue total", () => {
    const brands = brandCoverage(RESOURCES);
    expect(brands.branded + brands.reviewedNoMark + brands.unresolved).toBe(brands.total);
    expect(brands.total).toBe(RESOURCES.length);
  });
});
