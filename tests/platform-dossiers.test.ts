import { describe, expect, it } from "vitest";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { COMPONENT_SOURCES, DESIGN_COMPONENTS } from "@/lib/components";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";
import { PLATFORM_DOSSIERS, PLATFORM_DOSSIER_SLUGS, platformDossierFor } from "@/lib/platform-dossiers";

const DESIGN_SLUGS = [
  "react-bits",
  "aceternity-ui",
  "magic-ui",
  "rare-ui",
  "21st-dev",
  "codrops",
  "gsap",
  "three-js",
  "motion-primitives",
  "uiverse",
  "spline",
  "rive",
  "shadertoy",
  "shadcn-ui",
  "motion",
  "figma",
  "framer",
  "penpot",
  "blender",
  "babylon-js",
  "tailwind-plus",
  "hyperui",
];

const AI_SLUGS = [
  "openrouter",
  "hugging-face",
  "ollama",
  "lm-studio",
  "promptfoo",
  "gambiarraapi",
  "owasp-genai-security-project",
  "prompt-engineering-guide",
  "gambiarra-llm-club",
  "gambiarra-arena",
  "llama-cpp",
  "jan",
  "gpt4all",
  "open-webui",
  "groq",
  "gemini",
  "ragas",
  "deepeval",
];

describe("platform dossiers", () => {
  it("covers the twenty-two design platforms and eighteen AI platforms", () => {
    expect(PLATFORM_DOSSIER_SLUGS).toHaveLength(40);
    for (const slug of [...DESIGN_SLUGS, ...AI_SLUGS]) {
      expect(platformDossierFor(slug), slug).toBeDefined();
    }
  });

  it("points only at real catalogue resources, effects and components", () => {
    for (const [slug, dossier] of Object.entries(PLATFORM_DOSSIERS)) {
      expect(dossier.slug, slug).toBe(slug);
      expect(RESOURCE_BY_SLUG.has(slug), slug).toBe(true);
      expect(dossier.alternatives.length, slug).toBeGreaterThanOrEqual(2);
      for (const alternative of dossier.alternatives) {
        expect(alternative, slug).not.toBe(slug);
        expect(RESOURCE_BY_SLUG.has(alternative), `${slug} -> ${alternative}`).toBe(true);
      }
      if (dossier.demoEffectId) {
        expect(EFFECT_BY_ID.has(dossier.demoEffectId), `${slug}: ${dossier.demoEffectId}`).toBe(true);
      }
      for (const id of dossier.gallery.effectIds ?? []) {
        expect(EFFECT_BY_ID.has(id), `${slug}: ${id}`).toBe(true);
      }
      for (const resourceSlug of dossier.gallery.resourceSlugs ?? []) {
        expect(RESOURCE_BY_SLUG.has(resourceSlug), `${slug}: ${resourceSlug}`).toBe(true);
      }
      if (dossier.gallery.componentSource) {
        expect(COMPONENT_SOURCES[dossier.gallery.componentSource], slug).toBeDefined();
        expect(
          DESIGN_COMPONENTS.some((component) => component.source === dossier.gallery.componentSource),
          slug,
        ).toBe(true);
      }
      const gallerySize =
        (dossier.gallery.componentSource ? 1 : 0) +
        (dossier.gallery.effectIds?.length ?? 0) +
        (dossier.gallery.resourceSlugs?.length ?? 0);
      expect(gallerySize, slug).toBeGreaterThan(0);
    }
  });

  it("gives every dossier complete bilingual editorial copy", () => {
    for (const [slug, dossier] of Object.entries(PLATFORM_DOSSIERS)) {
      expect(dossier.role.pt.length, slug).toBeGreaterThan(40);
      expect(dossier.role.en.length, slug).toBeGreaterThan(40);
      expect(dossier.whenUse.pt.length, slug).toBeGreaterThan(40);
      expect(dossier.whenUse.en.length, slug).toBeGreaterThan(40);
      expect(dossier.standsOut.length, slug).toBeGreaterThanOrEqual(2);
      expect(dossier.whenOther.length, slug).toBeGreaterThanOrEqual(1);
      expect(dossier.projects.length, slug).toBeGreaterThanOrEqual(2);
      expect(dossier.assistantPrompt.pt.length, slug).toBeGreaterThan(30);
      expect(dossier.assistantPrompt.en.length, slug).toBeGreaterThan(30);
      for (const item of dossier.standsOut) {
        expect(item.pt.length, slug).toBeGreaterThan(20);
        expect(item.en.length, slug).toBeGreaterThan(20);
      }
      for (const item of dossier.whenOther) {
        expect(item.text.pt.length, slug).toBeGreaterThan(20);
        expect(item.text.en.length, slug).toBeGreaterThan(20);
        if (item.slug) expect(RESOURCE_BY_SLUG.has(item.slug), `${slug}: ${item.slug}`).toBe(true);
      }
      for (const project of dossier.projects) {
        expect(project.pt.length, slug).toBeGreaterThan(20);
        expect(project.en.length, slug).toBeGreaterThan(20);
      }
    }
  });

  it("gives every design platform an authentic local demo and resource gallery", () => {
    for (const slug of DESIGN_SLUGS) {
      const dossier = PLATFORM_DOSSIERS[slug]!;
      expect(dossier.demoEffectId, slug).toBeDefined();
      const hasComponents = Boolean(dossier.gallery.componentSource);
      const hasEffects = (dossier.gallery.effectIds?.length ?? 0) >= 3;
      expect(hasComponents || hasEffects, slug).toBe(true);
      expect(dossier.gallery.effectIds?.length ?? 0, slug).toBeGreaterThanOrEqual(3);
    }
  });

  it("gives every AI platform a related resource gallery", () => {
    for (const slug of AI_SLUGS) {
      const dossier = PLATFORM_DOSSIERS[slug]!;
      expect(dossier.gallery.resourceSlugs?.length ?? 0, slug).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps every dossier individualised instead of repeating editorial copy", () => {
    const norm = (value: string) =>
      value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9 ]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    const words = (value: string) => new Set(norm(value).split(" ").filter((word) => word.length > 3));
    const jaccard = (a: Set<string>, b: Set<string>) => {
      let shared = 0;
      for (const word of a) if (b.has(word)) shared += 1;
      return shared / Math.max(1, new Set([...a, ...b]).size);
    };
    const seen = new Map<string, string>();
    const dossiers = Object.values(PLATFORM_DOSSIERS);
    for (const dossier of dossiers) {
      const slug = dossier.slug;
      expect(dossier.role.pt.length, slug).toBeGreaterThanOrEqual(70);
      expect(dossier.role.en.length, slug).toBeGreaterThanOrEqual(70);
      expect(dossier.standsOut.length, slug).toBeGreaterThanOrEqual(3);
      expect(dossier.whenOther.length, slug).toBeGreaterThanOrEqual(2);
      for (const item of dossier.standsOut) {
        expect(item.pt.length, slug).toBeGreaterThanOrEqual(24);
        expect(item.en.length, slug).toBeGreaterThanOrEqual(24);
        for (const [locale, text] of [["pt", item.pt], ["en", item.en]] as const) {
          const signature = `${locale}:${norm(text)}`;
          expect(seen.get(signature), `${slug} standsOut ${locale} duplicates ${seen.get(signature)}`).toBeUndefined();
          seen.set(signature, slug);
        }
      }
      for (const project of dossier.projects) {
        expect(project.pt.length, slug).toBeGreaterThanOrEqual(28);
        expect(project.en.length, slug).toBeGreaterThanOrEqual(28);
        for (const [locale, text] of [["pt", project.pt], ["en", project.en]] as const) {
          const signature = `${locale}:${norm(text)}`;
          expect(seen.get(signature), `${slug} project ${locale} duplicates ${seen.get(signature)}`).toBeUndefined();
          seen.set(signature, slug);
        }
      }
      for (const other of dossier.whenOther) {
        expect(other.text.pt.length, slug).toBeGreaterThanOrEqual(28);
        expect(other.text.en.length, slug).toBeGreaterThanOrEqual(28);
        for (const [locale, text] of [["pt", other.text.pt], ["en", other.text.en]] as const) {
          const signature = `${locale}:${norm(text)}`;
          expect(seen.get(signature), `${slug} whenOther ${locale} duplicates ${seen.get(signature)}`).toBeUndefined();
          seen.set(signature, slug);
        }
      }
      for (const [label, text] of [
        ["role.pt", dossier.role.pt],
        ["role.en", dossier.role.en],
        ["whenUse.pt", dossier.whenUse.pt],
        ["whenUse.en", dossier.whenUse.en],
        ["prompt.pt", dossier.assistantPrompt.pt],
        ["prompt.en", dossier.assistantPrompt.en],
      ] as const) {
        expect(text.length, `${slug}.${label}`).toBeGreaterThan(40);
        const signature = norm(text);
        expect(seen.get(signature), `${slug} ${label} duplicates ${seen.get(signature)}`).toBeUndefined();
        seen.set(signature, slug);
      }
    }
    for (let i = 0; i < dossiers.length; i += 1) {
      for (let j = i + 1; j < dossiers.length; j += 1) {
        const a = dossiers[i]!;
        const b = dossiers[j]!;
        for (const [label, left, right] of [
          ["role.pt", a.role.pt, b.role.pt],
          ["role.en", a.role.en, b.role.en],
          ["whenUse.pt", a.whenUse.pt, b.whenUse.pt],
          ["whenUse.en", a.whenUse.en, b.whenUse.en],
        ] as const) {
          const score = jaccard(words(left), words(right));
          expect(score, `${a.slug}/${b.slug} ${label} similarity`).toBeLessThan(0.6);
        }
      }
    }
  });
});
