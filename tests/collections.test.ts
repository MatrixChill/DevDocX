import { describe, expect, it } from "vitest";
import { COLLECTIONS } from "@/lib/collections";
import { RESOURCES } from "@/lib/catalog";

const SLUGS = new Set(RESOURCES.map((resource) => resource.slug));

describe("editorial collections", () => {
  it("has the nine promised collections with unique ids", () => {
    expect(COLLECTIONS.length).toBeGreaterThanOrEqual(9);
    expect(new Set(COLLECTIONS.map((collection) => collection.id)).size).toBe(COLLECTIONS.length);
  });

  it("only recommends resources that exist", () => {
    const missing = COLLECTIONS.flatMap((collection) =>
      collection.picks.filter((pick) => !SLUGS.has(pick.slug)).map((pick) => `${collection.id} → ${pick.slug}`),
    );
    expect(missing).toEqual([]);
  });

  it("does not repeat a resource inside the same collection", () => {
    for (const collection of COLLECTIONS) {
      const slugs = collection.picks.map((pick) => pick.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it("states a criterion and a specific reason for every pick", () => {
    for (const collection of COLLECTIONS) {
      expect(collection.criteria.length).toBeGreaterThan(50);
      expect(collection.picks.length).toBeGreaterThanOrEqual(4);
      for (const pick of collection.picks) {
        expect(pick.reason.length).toBeGreaterThan(50);
        expect(pick.reason).not.toMatch(/^(melhor|popular|bom|top)\b/i);
      }
    }
  });
});
