import { describe, expect, it } from "vitest";
import { buildStack } from "@/lib/stack-builder";
import { PACKS } from "@/lib/packs";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";

describe("stack builder", () => {
  it("respects a zero budget", () => {
    const stack = buildStack({
      project: "web",
      budget: "zero",
      os: "windows",
      language: "typescript",
      experience: "beginner",
      style: "liquid-glass",
    });
    const items = stack.roles.flatMap((r) => r.items);
    expect(items.length).toBeGreaterThan(5);
    expect(
      items.every((i) => i.pricing === "free" || i.pricing === "student" || i.licenseGroup === "open"),
    ).toBe(true);
    expect(stack.notes.some((n) => n.includes("Orçamento zero"))).toBe(true);
  });

  it("includes editor and deploy for a web project", () => {
    const stack = buildStack({
      project: "web",
      budget: "low",
      os: "mac",
      language: "any",
      experience: "intermediate",
      style: "none",
    });
    const roles = stack.roles.map((r) => r.role);
    expect(roles).toContain("Editor");
    expect(roles).toContain("Deploy");
  });
});

describe("packs", () => {
  it("references resources that exist", () => {
    for (const pack of PACKS) {
      const resolved = pack.items.filter((slug) => RESOURCE_BY_SLUG.has(slug));
      expect(resolved.length).toBeGreaterThanOrEqual(6);
    }
  });

  it("has unique pack slugs", () => {
    expect(new Set(PACKS.map((p) => p.slug)).size).toBe(PACKS.length);
  });
});
