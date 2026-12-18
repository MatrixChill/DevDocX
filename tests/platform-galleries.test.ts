import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COMPONENT_SOURCES, DESIGN_COMPONENTS, type ComponentSource } from "@/lib/components";
import { PLATFORM_DOSSIER_SLUGS } from "@/lib/platform-dossiers";
import { PLATFORM_EXPERIENCES } from "@/lib/platform-experiences";
import {
  GALLERY_CATEGORY_LABELS,
  PLATFORM_GALLERIES,
  PLATFORM_GALLERY_BY_SLUG,
  galleryForSource,
  galleryItemsByCategory,
} from "@/lib/platform-galleries";

const ALL_SOURCES = Object.keys(COMPONENT_SOURCES) as ComponentSource[];

describe("platform galleries", () => {
  it("gives every design source its own gallery with a unique slug", () => {
    expect(PLATFORM_GALLERIES.length).toBe(ALL_SOURCES.length);
    expect(new Set(PLATFORM_GALLERIES.map((gallery) => gallery.slug)).size).toBe(PLATFORM_GALLERIES.length);
    for (const source of ALL_SOURCES) {
      const gallery = galleryForSource(source);
      expect(gallery, source).toBeDefined();
      expect(gallery!.source).toBe(source);
      expect(PLATFORM_GALLERY_BY_SLUG.get(gallery!.slug)).toBe(gallery);
    }
  });

  it("organises every gallery by non-empty categories with unique items", () => {
    for (const gallery of PLATFORM_GALLERIES) {
      expect(gallery.items.length, gallery.slug).toBeGreaterThanOrEqual(5);
      expect(new Set(gallery.items.map((item) => item.id)).size, gallery.slug).toBe(gallery.items.length);
      expect(gallery.categories.length, gallery.slug).toBeGreaterThanOrEqual(2);
      const grouped = galleryItemsByCategory(gallery);
      for (const group of grouped) {
        expect(group.items.length, `${gallery.slug}:${group.category.id}`).toBeGreaterThan(0);
        expect(GALLERY_CATEGORY_LABELS[group.category.id], group.category.id).toBeDefined();
        expect(group.category.label.pt.length, group.category.id).toBeGreaterThan(2);
        expect(group.category.label.en.length, group.category.id).toBeGreaterThan(2);
      }
      for (const item of gallery.items) {
        expect(
          gallery.categories.some((category) => category.id === item.category),
          `${gallery.slug}:${item.id}`,
        ).toBe(true);
        expect(item.title.pt.length, item.id).toBeGreaterThan(2);
        expect(item.title.en.length, item.id).toBeGreaterThan(2);
        expect(item.summary.pt.length, item.id).toBeGreaterThan(10);
        expect(item.summary.en.length, item.id).toBeGreaterThan(10);
        expect(item.implementation.pt.length, item.id).toBeGreaterThan(30);
        expect(item.implementation.en.length, item.id).toBeGreaterThan(30);
        expect(item.controls.length, item.id).toBeGreaterThan(0);
      }
    }
  });

  it("includes real components and three unique experiences per platform", () => {
    const seenComponents = new Set<string>();
    const seenEngines = new Set<string>();
    const seenExperienceIds = new Set<string>();
    const seenTitles = new Set<string>();
    let totalComponents = 0;
    let totalExperiments = 0;
    for (const gallery of PLATFORM_GALLERIES) {
      const components = gallery.items.filter((item) => item.kind === "component");
      const experiments = gallery.items.filter((item) => item.kind === "experience");
      expect(components.length, gallery.slug).toBeGreaterThanOrEqual(2);
      expect(experiments.length, gallery.slug).toBe(3);
      for (const item of components) {
        const component = DESIGN_COMPONENTS.find((entry) => entry.id === item.componentId);
        expect(component, `${gallery.slug}:${item.id}`).toBeDefined();
        expect(component!.source, item.id).toBe(gallery.source);
        expect(seenComponents.has(component!.id), component!.id).toBe(false);
        seenComponents.add(component!.id);
        totalComponents += 1;
      }
      for (const item of experiments) {
        expect(item.experience, item.id).toBeDefined();
        expect(seenEngines.has(item.experience!), item.experience).toBe(false);
        seenEngines.add(item.experience!);
        expect(seenExperienceIds.has(item.id), item.id).toBe(false);
        seenExperienceIds.add(item.id);
        expect(seenTitles.has(item.title.pt), item.id).toBe(false);
        seenTitles.add(item.title.pt);
        expect(item.config, item.id).toBeDefined();
        expect(item.config!.accent, item.id).toMatch(/^#[0-9a-f]{6}$/i);
        expect(item.config!.speed, item.id).toBeGreaterThan(0);
        expect(item.config!.density, item.id).toBeGreaterThan(0);
        expect(item.controls.length, item.id).toBeGreaterThan(0);
        for (const control of item.controls) {
          expect(["accent", "speed", "density"]).toContain(control);
        }
        expect(item.title.en.length, item.id).toBeGreaterThan(2);
        expect(item.implementation.pt.length, item.id).toBeGreaterThan(40);
        expect(item.implementation.en.length, item.id).toBeGreaterThan(40);
        totalExperiments += 1;
      }
    }
    expect(totalComponents).toBe(DESIGN_COMPONENTS.length);
    expect(totalExperiments).toBe(PLATFORM_GALLERIES.length * 3);
    expect(totalExperiments).toBe(PLATFORM_EXPERIENCES.length);
    expect(seenEngines.size).toBe(PLATFORM_EXPERIENCES.length);
    expect(totalComponents + totalExperiments).toBe(168);
  });

  it("maps every declared experience to its own engine implementation", () => {
    const uiSource = readFileSync(join(process.cwd(), "components/design/experience-engines-ui.tsx"), "utf8");
    const motionSource = readFileSync(join(process.cwd(), "components/design/experience-engines-motion.tsx"), "utf8");
    const combined = `${uiSource}\n${motionSource}`;
    for (const spec of PLATFORM_EXPERIENCES) {
      const escaped = spec.engine.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const matches = combined.match(new RegExp(`["']${escaped}["']\\s*:`, "g")) ?? [];
      expect(matches.length, `${spec.source}:${spec.engine}`).toBe(1);
      expect(spec.controls.length, spec.id).toBeGreaterThan(0);
      expect(spec.title.pt.length, spec.id).toBeGreaterThan(2);
      expect(spec.summary.en.length, spec.id).toBeGreaterThan(30);
      expect(spec.controls.length, `${spec.id} cannot be empty`).toBeLessThanOrEqual(3);
    }
    expect(PLATFORM_EXPERIENCES.filter((spec) => spec.controls.includes("speed")).length).toBeGreaterThan(0);
    expect(PLATFORM_EXPERIENCES.filter((spec) => !spec.controls.includes("speed")).length).toBeGreaterThan(0);
  });

  it("links every gallery to a real platform dossier", () => {
    for (const gallery of PLATFORM_GALLERIES) {
      expect(PLATFORM_DOSSIER_SLUGS, gallery.slug).toContain(gallery.slug);
    }
  });
});
