import { describe, expect, it } from "vitest";
import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { PROMPTS } from "@/lib/prompts";
import { TRAILS } from "@/lib/trails";
import { nextStepsFor, relationCoverage, relationGroups } from "@/lib/relations";

describe("universal relation engine", () => {
  it("never includes the resource itself or an empty reason", () => {
    for (const resource of RESOURCES) {
      for (const group of relationGroups(resource, "pt")) {
        for (const item of group.items) {
          expect(item.reason.length, `${resource.slug}/${group.id}`).toBeGreaterThan(8);
          if (item.resource) expect(item.resource.slug).not.toBe(resource.slug);
        }
      }
    }
  });

  it("keeps pricing and licence groups faithful to the declared fields", () => {
    for (const resource of RESOURCES.slice(0, 250)) {
      for (const group of relationGroups(resource, "pt")) {
        if (group.id === "free") {
          for (const item of group.items) {
            expect(["free", "student"]).toContain(item.resource?.pricing);
          }
        }
        if (group.id === "open-source") {
          for (const item of group.items) {
            expect(item.resource?.licenseGroup).toBe("open");
          }
        }
      }
    }
  });

  it("only claims compatibility declared by the catalogue", () => {
    for (const resource of RESOURCES.slice(0, 250)) {
      for (const group of relationGroups(resource, "pt")) {
        if (group.id !== "compatible") continue;
        for (const item of group.items) {
          const other = item.resource;
          if (!other) continue;
          const direct =
            resource.compatibility.includes(other.slug) || other.compatibility.includes(resource.slug);
          const shared = resource.compatibility.some((token) => other.compatibility.includes(token));
          expect(direct || shared, `${resource.slug} ↔ ${other.slug}`).toBe(true);
        }
      }
    }
  });

  it("links trails and prompts only when the resource is actually present", () => {
    for (const resource of RESOURCES.slice(0, 250)) {
      for (const group of relationGroups(resource, "pt")) {
        if (group.id === "trails") {
          for (const item of group.items) {
            const trail = item.trail;
            expect(trail).toBeTruthy();
            expect(trail?.steps.some((step) => step.resources.includes(resource.slug))).toBe(true);
            expect(TRAILS.some((candidate) => candidate.slug === trail?.slug)).toBe(true);
          }
        }
        if (group.id === "prompts") {
          for (const item of group.items) {
            const prompt = item.prompt;
            expect(prompt?.tools.some((tool) => tool.slug === resource.slug)).toBe(true);
            expect(PROMPTS.some((candidate) => candidate.slug === prompt?.slug)).toBe(true);
          }
        }
      }
    }
  });

  it("produces useful paths for most of the catalogue", () => {
    const coverage = relationCoverage();
    expect(coverage.total).toBe(RESOURCES.length);
    expect(coverage.withRelations).toBeGreaterThan(RESOURCES.length * 0.6);
    expect(coverage.groups.free ?? 0).toBeGreaterThan(0);
    expect(coverage.groups.trails ?? 0).toBeGreaterThan(0);
    expect(coverage.groups.prompts ?? 0).toBeGreaterThan(0);
  });

  it("offers three grounded next steps", () => {
    const resource = RESOURCE_BY_SLUG.get("three-js");
    expect(resource).toBeTruthy();
    if (!resource) return;
    const steps = nextStepsFor(resource, "pt");
    expect(steps).toHaveLength(3);
    expect(steps.every((step) => step.href.startsWith("/"))).toBe(true);
    expect(steps.every((step) => step.reason.pt.length > 10 && step.reason.en.length > 10)).toBe(true);
  });
});
