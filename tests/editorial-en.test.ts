import { describe, expect, it } from "vitest";
import { EDITORIAL_AREA_LABELS, EDITORIAL_AREA_LABELS_EN, EDITORIAL_PICKS, PROMPT_PICKS } from "@/lib/curation";
import { SKILL_SECTIONS, skillSectionFor } from "@/lib/skill-curation";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";

/** The English edition is local data; a missing or copied string is a bug. */
describe("English editorial edition", () => {
  it("has an English argument for every editorial pick", () => {
    for (const pick of EDITORIAL_PICKS) {
      expect(pick.reasonEn.length, pick.slug).toBeGreaterThan(40);
      expect(pick.reasonEn, pick.slug).not.toBe(pick.reason);
    }
  });

  it("has an English reason for every prompt pick", () => {
    for (const pick of PROMPT_PICKS) {
      expect(pick.reasonEn.length, pick.slug).toBeGreaterThan(30);
      expect(pick.reasonEn, pick.slug).not.toBe(pick.reason);
    }
  });

  it("labels every editorial area in both languages", () => {
    const areas = Object.keys(EDITORIAL_AREA_LABELS);
    expect(Object.keys(EDITORIAL_AREA_LABELS_EN)).toEqual(areas);
    for (const area of areas) {
      expect(EDITORIAL_AREA_LABELS_EN[area as keyof typeof EDITORIAL_AREA_LABELS_EN].length).toBeGreaterThan(2);
    }
  });

  it("translates every skill section title and blurb", () => {
    for (const section of SKILL_SECTIONS) {
      expect(section.titleEn.length, section.id).toBeGreaterThan(3);
      expect(section.blurbEn.length, section.id).toBeGreaterThan(40);
      expect(section.titleEn, section.id).not.toBe(section.title);
      expect(section.blurbEn, section.id).not.toBe(section.blurb);
    }
  });

  it("generates both editions of the derived pros and cons", () => {
    const resource = RESOURCE_BY_SLUG.get("react");
    expect(resource).toBeTruthy();
    if (!resource) return;
    expect(resource.prosEn.length).toBe(resource.pros.length);
    expect(resource.consEn.length).toBe(resource.cons.length);
    expect(resource.prosEn.join(" ")).toMatch(/source|platform|cost|run|install|works/i);
    expect(resource.prosEn).not.toEqual(resource.pros);
  });

  it("returns the English section without touching Portuguese callers", () => {
    const first = SKILL_SECTIONS[0];
    expect(first).toBeTruthy();
    if (!first) return;
    expect(skillSectionFor(first, "pt")).toBe(first);
    expect(skillSectionFor(first, "en").title).toBe(first.titleEn);
    expect(skillSectionFor(first, "en").basis).toBe("mixed");
  });
});
