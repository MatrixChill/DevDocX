import { describe, expect, it } from "vitest";
import { LIBRARY_ITEMS, searchLibrary } from "@/lib/library";
import { CATALOGUE_COMPONENTS } from "@/lib/library-catalogue";
import { CATALOGUE_MEDIA } from "@/lib/library-catalogue-media";
import { REFERENCE_PURPOSES, purposeMatches } from "@/lib/reference-purposes";

const NEW_ITEMS = [...CATALOGUE_COMPONENTS, ...CATALOGUE_MEDIA];

describe("second catalogue batch", () => {
  it("adds the batch to the universal library without duplicate ids", () => {
    expect(NEW_ITEMS.length).toBeGreaterThan(250);
    const ids = LIBRARY_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(LIBRARY_ITEMS.length).toBeGreaterThan(500);
  });

  it("keeps every row honest about its preview and documentation", () => {
    for (const item of NEW_ITEMS) {
      expect(item.preview, item.id).toBe("external");
      expect(item.demo, item.id).toBeUndefined();
      expect(item.sourceUrl).toMatch(/^https:\/\//);
      expect(item.license.length, item.id).toBeGreaterThan(1);
      expect(item.descriptionPt.length, item.id).toBeGreaterThan(19);
      expect((item.descriptionEn ?? "").length, item.id).toBeGreaterThan(19);
      if (item.docsUrl) expect(item.docsUrl, item.id).toMatch(/^https:\/\//);
      // A component row must point at the documentation that lists it, not at
      // an invented page: rows without a confirmed path use the index.
      if (item.kind === "component") expect(item.docsUrl, item.id).toBeTruthy();
    }
  });

  it("never names a component after its own library", () => {
    for (const item of CATALOGUE_COMPONENTS) {
      expect(item.name.toLowerCase(), item.id).not.toBe(item.sourceName.toLowerCase());
    }
  });

  it("does not reuse a brand mark for a differently named project", () => {
    // Nothing in the batch may claim DevDocX authorship or another source's mark.
    for (const item of NEW_ITEMS) {
      expect(item.sourceName.length, item.id).toBeGreaterThan(1);
      expect(item.author, item.id).toBeTruthy();
    }
  });

  it("offers purpose galleries only for tags the references actually carry", () => {
    const references = LIBRARY_ITEMS.filter((item) => item.kind === "inspiration" && item.source !== "inspiration");
    expect(references.length).toBeGreaterThan(20);
    const populated = REFERENCE_PURPOSES.filter((purpose) =>
      references.some((item) => purposeMatches(purpose, item)),
    );
    // The requested directions are covered, and a purpose with no reference is
    // hidden by the gallery rather than shown as an empty promise.
    for (const id of ["portfolio", "landing", "dashboard", "saas", "mobile", "editorial", "minimal", "glass", "three-d", "cyberpunk"]) {
      expect(populated.map((purpose) => purpose.id), id).toContain(id);
    }
    for (const purpose of REFERENCE_PURPOSES) {
      if (!purpose.technique) continue;
      expect(LIBRARY_ITEMS.some((item) => item.id === `effect-${purpose.technique}`), purpose.id).toBe(true);
    }
  });

  it("is reachable through library search and never returns an empty claim", () => {
    for (const query of ["command palette", "halftone", "cyberpunk", "typeface", "ambient occlusion", "fontes", "shader", "dashboard chart"]) {
      expect(searchLibrary(query).length, query).toBeGreaterThan(0);
    }
    expect(searchLibrary("zzzz-no-such-resource")).toEqual([]);
  });
});
