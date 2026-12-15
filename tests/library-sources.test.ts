import { describe, expect, it } from "vitest";
import { LIBRARY_ITEMS } from "@/lib/library";
import {
  LIBRARY_SOURCES,
  librarySourceFor,
  librarySourceKey,
  librarySourceName,
  relatedLibrarySources,
} from "@/lib/library-sources";

describe("library source pages", () => {
  it("derives every source from the same catalogue rows", () => {
    expect(LIBRARY_SOURCES.length).toBe(new Set(LIBRARY_ITEMS.map((item) => librarySourceKey(item.source))).size);
    const ids = LIBRARY_SOURCES.flatMap((source) => source.items.map((item) => item.id));
    expect(new Set(ids).size).toBe(LIBRARY_ITEMS.length);
    expect(ids.sort()).toEqual(LIBRARY_ITEMS.map((item) => item.id).sort());
  });

  it("keeps the named design libraries individually addressable", () => {
    for (const key of ["reactbits", "rareui", "magic", "aceternity", "motion", "animata", "shadcn", "liquidglass"]) {
      const source = librarySourceFor(key);
      expect(source, key).toBeDefined();
      expect(source!.count).toBe(source!.items.length);
      expect(source!.items.every((item) => librarySourceKey(item.source) === key)).toBe(true);
      expect(source!.name.length).toBeGreaterThan(0);
    }
    expect(librarySourceFor("reactbits")!.count).toBeGreaterThan(5);
    expect(librarySourceFor("reactbits")!.count).toBeGreaterThan(librarySourceFor("reactbits")!.items.filter((item) => item.source === "reactbits").length);
    expect(new Set(LIBRARY_SOURCES.map((source) => source.name)).size).toBe(LIBRARY_SOURCES.length);
  });

  it("consolidates Three.js and three.js while keeping the old link valid", () => {
    expect(LIBRARY_SOURCES.some((source) => source.key === "threejs")).toBe(false);
    const canonical = librarySourceFor("three-js")!;
    const alias = librarySourceFor("threejs")!;
    expect(alias).toBe(canonical);
    expect(canonical.count).toBeGreaterThan(20);
    expect(canonical.items.some((item) => item.source === "threejs")).toBe(true);
    expect(canonical.items.some((item) => item.source === "three-js")).toBe(true);
  });

  it("gives category-like sources an English name", () => {
    const inspiration = librarySourceFor("inspiration")!;
    expect(librarySourceName(inspiration, "pt")).toBe("Plataformas de inspiração");
    expect(librarySourceName(inspiration, "en")).toBe("Inspiration platforms");
    expect(librarySourceName(librarySourceFor("reference")!, "en")).toBe("Website references");
  });

  it("offers real related sources without returning the same page", () => {
    const source = librarySourceFor("reactbits")!;
    const related = relatedLibrarySources(source);
    expect(related.length).toBeGreaterThan(0);
    expect(related.every((entry) => entry.key !== source.key)).toBe(true);
  });
});
