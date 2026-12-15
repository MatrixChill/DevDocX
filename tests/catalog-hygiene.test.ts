import { describe, expect, it } from "vitest";
import { RESOURCES } from "@/lib/catalog";

describe("catalogue hygiene", () => {
  it("never repeats a tag on the same resource", () => {
    const repeated = RESOURCES.filter((resource) => new Set(resource.tags).size !== resource.tags.length);
    expect(repeated.map((resource) => resource.slug)).toEqual([]);
  });

  it("keeps tags lowercase without trailing punctuation", () => {
    const malformed = RESOURCES.flatMap((resource) =>
      resource.tags
        .filter((tag) => tag !== tag.trim().toLowerCase() || /[.,;:!?]$/.test(tag))
        .map((tag) => `${resource.slug}:${tag}`),
    );
    expect(malformed).toEqual([]);
  });

  it("keeps slugs unique", () => {
    const slugs = RESOURCES.map((resource) => resource.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
