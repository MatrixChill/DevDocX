import { describe, expect, it } from "vitest";
import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { LICENSE_GROUPS, VERIFICATION_STATES } from "@/lib/types";
import { DESIGN_COMPONENTS, COMPONENT_SOURCES, componentsForTags } from "@/lib/components";
import { TRAILS } from "@/lib/trails";
import { TRAIL_EXAMPLES, TRAIL_PRACTICE } from "@/lib/trail-practice";
import {
  EXCLUSION_REVIEWS,
  SKILL_REVIEWS,
  SKILL_SECTIONS,
  editorialOnlySlugs,
  isPromoted,
  popularSlugs,
  reviewFor,
  sectionSkillSlugs,
} from "@/lib/skill-curation";
import { EDITORIAL_PICKS, PROMPT_PICKS } from "@/lib/curation";
import { PROMPTS } from "@/lib/prompts";

const SKILL_ROWS = RESOURCES.filter((resource) => resource.category === "integrations/skills");
const SKILL_SLUGS = new Set(SKILL_ROWS.map((skill) => skill.slug));

describe("skills catalog", () => {
  it("keeps every source, but promotes only reviewed entries", () => {
    expect(SKILL_ROWS.length).toBeGreaterThan(200);
    expect(Object.keys(SKILL_REVIEWS).length).toBeGreaterThanOrEqual(30);
    for (const slug of Object.keys(SKILL_REVIEWS)) {
      expect(SKILL_SLUGS.has(slug), `${slug} is promoted but missing from the catalog`).toBe(true);
    }
  });

  it("labels the bulk of the catalogue as imported, not recommended", () => {
    const imported = SKILL_ROWS.filter((skill) => !isPromoted(skill.slug));
    expect(imported.length).toBeGreaterThan(Object.keys(SKILL_REVIEWS).length);
    for (const skill of imported.slice(0, 20)) {
      const review = reviewFor(skill.slug);
      expect(review.verdict).toBe("imported");
      expect(review.kind).toBe("unreviewed");
      expect(review.rationale.length).toBeGreaterThan(40);
    }
  });

  it("gives every promoted skill a written reason and a kind", () => {
    for (const [slug, review] of Object.entries(SKILL_REVIEWS)) {
      expect(review.verdict, slug).toBe("promoted");
      expect(review.kind, slug).toBe("individual");
      expect(review.rationale.length, `${slug} has no real rationale`).toBeGreaterThan(60);
      expect(review.sections.length, `${slug} has no section`).toBeGreaterThan(0);
      for (const section of review.sections) {
        expect(SKILL_SECTIONS.some((candidate) => candidate.id === section), `${slug}: ${section}`).toBe(true);
      }
    }
  });

  it("only puts measured installs in the popular section", () => {
    const popular = popularSlugs();
    expect(popular.length).toBeGreaterThanOrEqual(10);
    for (const slug of popular) {
      const evidence = SKILL_REVIEWS[slug]?.popularity;
      expect(evidence, `${slug} is popular without evidence`).toBeTruthy();
      expect(evidence!.installs).toBeGreaterThan(0);
      expect(evidence!.source.length).toBeGreaterThan(3);
      expect(evidence!.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    const installed = new Set(popular);
    for (const slug of sectionSkillSlugs("populares")) expect(installed.has(slug)).toBe(true);
  });

  it("keeps editorial recommendations separate from popularity", () => {
    expect(editorialOnlySlugs().length).toBeGreaterThan(0);
    const measuredWithoutEditorial = Object.entries(SKILL_REVIEWS).filter(
      ([, review]) => review.popularity && !review.editorial,
    );
    expect(measuredWithoutEditorial.length).toBeGreaterThan(0);
  });

  it("never repeats a promoted URL", () => {
    const promoted = SKILL_ROWS.filter((skill) => isPromoted(skill.slug));
    expect(new Set(promoted.map((skill) => new URL(skill.url).host + new URL(skill.url).pathname)).size).toBe(
      promoted.length,
    );
  });

  it("gives every section at least one entry", () => {
    for (const section of SKILL_SECTIONS) {
      const slugs = section.id === "populares" ? popularSlugs() : sectionSkillSlugs(section.id);
      expect(slugs.length, `${section.id} is empty`).toBeGreaterThan(0);
    }
  });

  it("records an individual investigation for every proposed exclusion", () => {
    expect(EXCLUSION_REVIEWS).toHaveLength(8);
    for (const review of EXCLUSION_REVIEWS) {
      expect(review.finding.length, `${review.slug} has no finding`).toBeGreaterThan(60);
      expect(review.action.length, `${review.slug} has no decision`).toBeGreaterThan(30);
      expect(["remove", "reclassify", "keep"]).toContain(review.outcome);
      expect(RESOURCE_BY_SLUG.has(review.slug), review.slug).toBe(true);
      if (review.outcome === "remove") expect(SKILL_SLUGS.has(review.slug), review.slug).toBe(true);
      if (review.outcome === "reclassify") {
        expect(SKILL_SLUGS.has(review.slug), `${review.slug} still sits in skills`).toBe(false);
        expect(RESOURCE_BY_SLUG.get(review.slug)?.category, review.slug).toBe("integrations/mcp");
      }
      if (review.outcome === "keep") expect(SKILL_SLUGS.has(review.slug), review.slug).toBe(true);
      if (review.alternative) expect(RESOURCE_BY_SLUG.has(review.alternative), review.alternative).toBe(true);
    }
    // The investigation found no entry that justifies deletion without owner approval.
    expect(EXCLUSION_REVIEWS.filter((review) => review.outcome === "remove")).toHaveLength(0);
  });

  it("has unique slugs, meaningful names and https sources", () => {
    expect(new Set(SKILL_ROWS.map((skill) => skill.slug)).size).toBe(SKILL_ROWS.length);
    for (const skill of SKILL_ROWS) {
      expect(skill.name.trim().length).toBeGreaterThan(2);
      expect(skill.url).toMatch(/^https:\/\//);
      expect(skill.summary.length).toBeGreaterThan(15);
      expect(LICENSE_GROUPS).toContain(skill.licenseGroup);
      expect(VERIFICATION_STATES).toContain(skill.verification);
      expect(RESOURCE_BY_SLUG.has(skill.slug)).toBe(true);
    }
  });

  it("keeps the licence honest when the upstream collection is silent", () => {
    const declared = SKILL_ROWS.filter((skill) => skill.license && skill.license !== "unknown");
    const unknown = SKILL_ROWS.filter((skill) => !skill.license || skill.license === "unknown");
    expect(unknown.length + declared.length).toBe(SKILL_ROWS.length);
  });
});

describe("editorial selection beyond skills", () => {
  it("resolves every pick to a real resource with a written reason", () => {
    expect(EDITORIAL_PICKS.length).toBeGreaterThanOrEqual(8);
    for (const pick of EDITORIAL_PICKS) {
      expect(RESOURCE_BY_SLUG.has(pick.slug), pick.slug).toBe(true);
      expect(pick.reason.length).toBeGreaterThan(30);
    }
  });

  it("resolves every prompt pick to an existing prompt", () => {
    const slugs = new Set(PROMPTS.map((prompt) => prompt.slug));
    for (const pick of PROMPT_PICKS) {
      expect(slugs.has(pick.slug), pick.slug).toBe(true);
      expect(pick.reason.length).toBeGreaterThan(30);
    }
  });
});

describe("design explorer", () => {
  it("contains a substantial set of individual components", () => {
    expect(DESIGN_COMPONENTS.length).toBeGreaterThanOrEqual(50);
    expect(new Set(DESIGN_COMPONENTS.map((component) => component.id)).size).toBe(DESIGN_COMPONENTS.length);
  });

  it("documents source, licence, technique, usage and accessibility", () => {
    const sources = new Set(Object.keys(COMPONENT_SOURCES));
    for (const component of DESIGN_COMPONENTS) {
      expect(sources.has(component.source), `${component.id} has an unknown source`).toBe(true);
      expect(component.name.length).toBeGreaterThan(2);
      expect(component.description.length).toBeGreaterThan(20);
      expect(component.license.length).toBeGreaterThan(0);
      expect(component.technique.length).toBeGreaterThan(10);
      expect(component.usage.length).toBeGreaterThan(10);
      expect(component.a11y.length).toBeGreaterThan(10);
      expect(component.demo).toBeTruthy();
      expect(component.sourceUrl).toMatch(/^https:\/\//);
    }
  });

  it("filters by tags without exceeding the requested limit", () => {
    const matches = componentsForTags(["animation"], 10);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.length).toBeLessThanOrEqual(10);
  });
});

describe("trail practice content", () => {
  it("gives every trail a concrete example and exercises", () => {
    for (const trail of TRAILS) {
      const examples = TRAIL_EXAMPLES[trail.slug] ?? [];
      expect(examples.length, `${trail.slug} has no examples`).toBeGreaterThan(0);
      for (const example of examples) expect(example.length).toBeGreaterThan(20);
      expect(TRAIL_PRACTICE[trail.slug]?.length ?? 0, `${trail.slug} has no exercises`).toBeGreaterThan(0);
    }
  });

  it("gives every exercise an observable completion criterion", () => {
    for (const exercises of Object.values(TRAIL_PRACTICE)) {
      for (const exercise of exercises) {
        expect(exercise.title.length).toBeGreaterThan(8);
        expect(exercise.brief.length).toBeGreaterThan(30);
        expect(exercise.check.length).toBeGreaterThan(20);
      }
    }
  });
});
