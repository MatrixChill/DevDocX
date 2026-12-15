import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { categoriesInGroup } from "@/lib/taxonomy";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { SECURITY_LABS } from "@/lib/security-lab";
import { SECURITY_TRAILS } from "@/lib/security-trails";
import { SECURITY_PROMPTS } from "@/lib/prompts-security";
import { PROMPT_EN } from "@/lib/prompts-en";
import { RESEARCH_CASES } from "@/lib/digital-research";
import { RESEARCH_CASES_EN } from "@/lib/digital-research-en";
import { SECURITY_TRAILS_EN } from "@/lib/security-trails-en";
import { SECURITY_LABS_EN } from "@/lib/security-lab-en";
import { securityLabsFor, securityTrailsFor } from "@/lib/security-i18n";
import { SECURITY_LAB_DIAGRAMS } from "@/lib/security-lab-diagrams";
import { SECURITY_TRAIL_GUIDES, trailToolSlugs } from "@/lib/security-trail-guides";

describe("cybersecurity expansion", () => {
  it("publishes twenty security categories with resources", () => {
    const categories = categoriesInGroup("security");
    expect(categories).toHaveLength(20);
    for (const category of categories) {
      expect(category.nameEn.trim().length, category.slug).toBeGreaterThan(0);
      expect(category.blurbEn?.trim().length, category.slug).toBeGreaterThan(20);
    }
  });

  it("only references real catalogue resources in security trails", () => {
    const missing: string[] = [];
    for (const trail of SECURITY_TRAILS) {
      expect(trail.prerequisites.length, trail.slug).toBeGreaterThanOrEqual(3);
      expect(trail.steps.length, trail.slug).toBeGreaterThanOrEqual(4);
      expect(trail.exercises.length, trail.slug).toBeGreaterThanOrEqual(2);
      expect(trail.project.body.length, trail.slug).toBeGreaterThan(40);
      for (const step of trail.steps) {
        expect(step.body.length, `${trail.slug}: ${step.title}`).toBeGreaterThan(40);
        for (const slug of step.resources) {
          if (!RESOURCE_BY_SLUG.has(slug)) missing.push(`${trail.slug} → ${slug}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("has thirteen local labs with one correct answer and four explanations", () => {
    expect(SECURITY_LABS).toHaveLength(13);
    expect(new Set(SECURITY_LABS.map((lab) => lab.id)).size).toBe(SECURITY_LABS.length);
    for (const lab of SECURITY_LABS) {
      expect(lab.options.filter((option) => option.correct), lab.id).toHaveLength(1);
      expect(lab.options.length, lab.id).toBeGreaterThanOrEqual(3);
      for (const text of [lab.concept, lab.problem, lab.impact, lab.prevention]) {
        expect(text.length, lab.id).toBeGreaterThan(40);
      }
      expect(lab.sample.length, lab.id).toBeGreaterThan(0);
    }
  });

  it("covers every security trail lab in the lab collection", () => {
    const ids = new Set(SECURITY_LABS.map((lab) => lab.id));
    const missing = SECURITY_TRAILS.flatMap((trail) =>
      trail.labs.filter((lab) => !ids.has(lab)).map((lab) => `${trail.slug} → ${lab}`),
    );
    expect(missing).toEqual([]);
  });

  it("keeps dual-use and threat-analysis references explicitly classified", () => {
    for (const slug of ["gophish", "social-engineer-toolkit-set", "evilginx2", "zphisher", "modlishka"]) {
      const resource = RESOURCE_BY_SLUG.get(slug);
      expect(resource, slug).toBeDefined();
      expect(["dual-use", "threat-analysis"], slug).toContain(resource?.useClass);
      expect(resource?.context?.length, slug).toBeGreaterThan(20);
    }
    for (const slug of ["evilginx2", "zphisher", "modlishka"]) {
      expect(RESOURCE_BY_SLUG.get(slug)?.useClass, slug).toBe("threat-analysis");
    }
  });

  it("ships fourteen bilingual security prompts with the same variables", () => {
    expect(SECURITY_PROMPTS).toHaveLength(14);
    for (const prompt of SECURITY_PROMPTS) {
      expect(prompt.category).toBe("security");
      expect(PROMPT_EN[prompt.slug], prompt.slug).toBeDefined();
      expect(Object.keys(PROMPT_EN[prompt.slug]?.variables ?? {}).sort()).toEqual(
        prompt.variables.map((variable) => variable.key).sort(),
      );
    }
  });

  it("ships an English edition with the same trail and lab shape", () => {
    expect(Object.keys(SECURITY_TRAILS_EN).sort()).toEqual(SECURITY_TRAILS.map((trail) => trail.slug).sort());
    expect(Object.keys(SECURITY_LABS_EN).sort()).toEqual(SECURITY_LABS.map((lab) => lab.id).sort());
    for (const trail of SECURITY_TRAILS) {
      const english = SECURITY_TRAILS_EN[trail.slug];
      expect(english?.steps, trail.slug).toHaveLength(trail.steps.length);
      expect(english?.labs, trail.slug).toEqual(trail.labs);
      expect(english?.prerequisites, trail.slug).toHaveLength(trail.prerequisites.length);
    }
    for (const lab of SECURITY_LABS) {
      const english = SECURITY_LABS_EN[lab.id];
      expect(english?.options, lab.id).toHaveLength(lab.options.length);
      expect(english?.options.filter((option) => option.correct), lab.id).toHaveLength(1);
    }
    expect(securityTrailsFor("en")[0]?.summary).not.toBe(securityTrailsFor("pt")[0]?.summary);
    expect(securityLabsFor("en")[0]?.title).not.toBe(securityLabsFor("pt")[0]?.title);
    expect(Object.keys(RESEARCH_CASES_EN).sort()).toEqual(RESEARCH_CASES.map((item) => item.slug).sort());
  });

  it("gives every lab a bilingual diagram and every trail a beginner guide", () => {
    for (const lab of SECURITY_LABS) {
      for (const locale of ["pt", "en"] as const) {
        const diagram = SECURITY_LAB_DIAGRAMS[lab.id]?.[locale];
        expect(diagram, `${lab.id}:${locale}`).toBeDefined();
        expect(diagram!.nodes.length, `${lab.id}:${locale}`).toBeGreaterThanOrEqual(3);
        expect(diagram!.nodes.length, `${lab.id}:${locale}`).toBeLessThanOrEqual(5);
        expect(diagram!.caption.length, `${lab.id}:${locale}`).toBeGreaterThan(30);
        expect(diagram!.nodes.every((node) => node.trim().length > 2), `${lab.id}:${locale}`).toBe(true);
      }
    }
    for (const trail of SECURITY_TRAILS) {
      for (const locale of ["pt", "en"] as const) {
        const guide = SECURITY_TRAIL_GUIDES[trail.slug]?.[locale];
        expect(guide, `${trail.slug}:${locale}`).toBeDefined();
        expect(guide!.start.length, `${trail.slug}:${locale}`).toBeGreaterThan(60);
        expect(guide!.practice.length, `${trail.slug}:${locale}`).toBeGreaterThan(40);
        expect(guide!.time.length, `${trail.slug}:${locale}`).toBeGreaterThan(2);
        expect(guide!.assessment.length, `${trail.slug}:${locale}`).toBeGreaterThanOrEqual(3);
        expect(guide!.assessment.every((item) => item.trim().length > 20), `${trail.slug}:${locale}`).toBe(true);
      }
      for (const slug of trailToolSlugs(trail)) {
        expect(RESOURCE_BY_SLUG.has(slug), `${trail.slug} → ${slug}`).toBe(true);
      }
    }
    expect(securityTrailsFor("en")[0]?.guide?.start).not.toBe(securityTrailsFor("pt")[0]?.guide?.start);
    expect(securityLabsFor("en")[0]?.diagram?.caption).not.toBe(securityLabsFor("pt")[0]?.diagram?.caption);
  });

  it("keeps the English labs pointing at the same correct answers", () => {
    const english = securityLabsFor("en");
    const portuguese = securityLabsFor("pt");
    for (const lab of portuguese) {
      const translated = english.find((item) => item.id === lab.id);
      expect(translated, lab.id).toBeDefined();
      expect(translated!.options.map((option) => option.correct), lab.id).toEqual(
        lab.options.map((option) => option.correct),
      );
      expect(translated!.widget, lab.id).toBe(lab.widget);
    }
  });

  it("uses only synthetic data and never lets a lab run code or reach the network", () => {
    for (const lab of SECURITY_LABS) {
      const text = [lab.concept, lab.problem, lab.impact, lab.prevention, lab.instructions, ...lab.sample]
        .join("\n")
        .toLowerCase();
      expect(text, lab.id).not.toMatch(/@(gmail|hotmail|outlook|yahoo)\./);
      expect(text, lab.id).not.toMatch(/\b(sk-[a-z0-9]{10,}|ghp_[a-z0-9]{10,})\b/);
      for (const match of text.matchAll(/https?:\/\/([^\s/]+)/g)) {
        const host = match[1] ?? "";
        expect(host.endsWith(".example") || host === "example.com", `${lab.id}: ${host}`).toBe(true);
      }
    }
    const sources = [
      "lib/security-lab.ts",
      "lib/security-lab-en.ts",
      "components/security-lab.tsx",
    ];
    for (const file of sources) {
      const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
      for (const forbidden of ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "eval(", "new Function"]) {
        expect(source.includes(forbidden), `${file}: ${forbidden}`).toBe(false);
      }
    }
  });

  it("keeps research cases editorial, without download or circumvention links", () => {
    expect(RESEARCH_CASES).toHaveLength(4);
    for (const item of RESEARCH_CASES) {
      expect(item.verdict).toBe("Referência editorial");
      expect(RESEARCH_CASES_EN[item.slug]?.responsibleUse.length).toBeGreaterThan(40);
      const text = Object.values(item).join(" ");
      expect(text).not.toMatch(/https?:\/\//);
      expect(text.toLowerCase()).not.toContain("magnet:");
    }
  });
});
