import { describe, expect, it } from "vitest";
import { searchResources, EMPTY_QUERY, normaliseText, suggestionsFor, type Query } from "@/lib/search";
import { RESOURCES } from "@/lib/catalog";

const base = (patch: Partial<Query>): Query => ({ ...EMPTY_QUERY, ...patch });

describe("search", () => {
  it("finds a tool by name", () => {
    const result = searchResources(base({ q: "cursor" }));
    expect(result.items[0]?.slug).toBe("cursor");
  });

  it("ranks exact names above incidental matches", () => {
    const result = searchResources(base({ q: "postgresql" }));
    expect(result.items[0]?.name).toBe("PostgreSQL");
  });

  it("is accent and case insensitive", () => {
    const result = searchResources(base({ q: "SEGURANÇA" }));
    expect(result.total).toBeGreaterThan(0);
    expect(normaliseText("Segurança")).toBe("seguranca");
  });

  it("expands intent synonyms for free and ranks free options first", () => {
    const result = searchResources(base({ q: "grátis" }));
    expect(result.total).toBeGreaterThan(0);
    const top = result.items[0];
    expect(top).toBeDefined();
    expect(["free", "student", "freemium"].includes(top!.pricing) || top!.licenseGroup === "open").toBe(true);
  });

  it("returns nothing for noise instead of guessing", () => {
    const result = searchResources(base({ q: "zzzqxjv" }));
    expect(result.total).toBe(0);
    expect(result.items).toEqual([]);
  });

  it("combines text with filters", () => {
    const result = searchResources(base({ q: "design", pricing: ["free"], license: ["open"] }));
    expect(result.items.every((r) => r.pricing === "free" && r.licenseGroup === "open")).toBe(true);
  });

  it("filters by platform and category", () => {
    const result = searchResources(base({ category: "development/ide", platform: ["linux"] }));
    expect(result.total).toBeGreaterThan(3);
    expect(result.items.every((r) => r.category === "development/ide" && r.platforms.includes("linux"))).toBe(true);
  });

  it("requires all requested features", () => {
    const result = searchResources(base({ feature: ["self-hosted", "offline"] }));
    expect(result.items.every((r) => r.tags.includes("self-hosted") && r.tags.includes("offline"))).toBe(true);
  });

  it("paginates without losing results", () => {
    const first = searchResources(base({ perPage: 10, page: 1 }));
    const second = searchResources(base({ perPage: 10, page: 2 }));
    expect(first.items.length).toBe(10);
    expect(first.total).toBe(RESOURCES.length);
    expect(second.items[0]?.slug).not.toBe(first.items[0]?.slug);
  });

  it("suggests resources for the palette", () => {
    const items = suggestionsFor("tailwind", 3);
    expect(items.length).toBeGreaterThan(0);
    expect(items.some((i) => i.name === "Tailwind CSS")).toBe(true);
  });
});
