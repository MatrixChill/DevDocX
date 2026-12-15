import { describe, expect, it } from "vitest";
import { planProject } from "@/lib/architect";
import { planMarkdown } from "@/lib/blueprint";
import { PASSPORTS, PASSPORT_COUNT, passportFor } from "@/lib/passport";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";

describe("blueprint — export", () => {
  it("writes a plan that a person can follow outside the app", () => {
    const plan = planProject({ idea: "Quero criar um antivírus defensivo" })!;
    const markdown = planMarkdown(plan, { name: "Projeto AV", design: "Matrix", os: ["win"] });
    expect(markdown.startsWith("# Projeto AV")).toBe(true);
    expect(markdown).toContain(plan.technologies[0]!.name);
    expect(markdown).toContain("- [ ]");
    expect(markdown).toContain("Referência de design: Matrix");
    expect(markdown).toContain("## Ressalva");
    expect(markdown).toContain("Não executa comandos");
  });

  it("says what is missing instead of pretending the plan is complete", () => {
    const plan = planProject({ idea: "Um SaaS com subscrição", budget: "free" })!;
    if (plan.missing.length > 0) {
      expect(planMarkdown(plan)).toContain("Sem correspondência no catálogo");
    }
  });
});

describe("passport — real resources only", () => {
  it("covers priority resources that exist in the catalogue", () => {
    expect(PASSPORT_COUNT).toBeGreaterThanOrEqual(14);
    for (const slug of Object.keys(PASSPORTS)) {
      expect(RESOURCE_BY_SLUG.has(slug), slug).toBe(true);
    }
  });

  it("only suggests alternatives that exist", () => {
    for (const [slug, entry] of Object.entries(PASSPORTS)) {
      for (const alt of entry.alternatives) {
        expect(RESOURCE_BY_SLUG.has(alt), `${slug} → ${alt}`).toBe(true);
      }
    }
  });

  it("gives every passport the full set of answers, in both languages", () => {
    for (const [slug, entry] of Object.entries(PASSPORTS)) {
      for (const key of ["what", "use", "when", "whenNot", "difficulty", "requirements", "limits", "example", "firstStep"] as const) {
        expect(entry[key].pt.length, `${slug}.${key}.pt`).toBeGreaterThan(10);
        expect(entry[key].en.length, `${slug}.${key}.en`).toBeGreaterThan(10);
      }
      expect(entry.whenNot.pt).not.toBe(entry.when.pt);
    }
  });

  it("returns nothing for a resource without a passport", () => {
    expect(passportFor("not-a-resource")).toBeUndefined();
  });
});
