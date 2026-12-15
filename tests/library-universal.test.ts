import { describe, expect, it } from "vitest";
import {
  DEMO_PALETTES,
  LIBRARY_BY_ID,
  LIBRARY_DUPLICATE_IDS,
  LIBRARY_ITEMS,
  LIBRARY_WORLDS,
  LIBRARY_WORLD_BY_ID,
  itemsForWorld,
  paletteForItem,
  promptForLibraryItem,
  relatedLibrary,
  searchLibrary,
} from "@/lib/library";

describe("universal library inventory", () => {
  it("keeps stable, unique, locale-independent ids", () => {
    expect(new Set(LIBRARY_ITEMS.map((item) => item.id)).size).toBe(LIBRARY_ITEMS.length);
    expect(LIBRARY_BY_ID.size).toBe(LIBRARY_ITEMS.length);
    for (const item of LIBRARY_ITEMS) {
      expect(item.id).toMatch(/^(component|effect|video|inspiration|asset)-[a-z0-9-]+$/);
      expect(item.href).toMatch(/^\/(library\/item|design\/components|effects|ui-lab)(\/|$)/);
      expect(item.sourceUrl).toMatch(/^https:\/\//);
      expect(item.sourceName.length).toBeGreaterThan(1);
      expect(item.descriptionPt.length).toBeGreaterThan(20);
      expect(item.license.length).toBeGreaterThan(1);
    }
  });

  it("separates libraries from individual interactive resources", () => {
    const components = LIBRARY_ITEMS.filter((item) => item.kind === "component");
    const effects = LIBRARY_ITEMS.filter((item) => item.kind === "effect");
    const external = LIBRARY_ITEMS.filter((item) => item.preview === "external");
    expect(components.length).toBeGreaterThanOrEqual(60);
    expect(effects.length).toBeGreaterThanOrEqual(16);
    expect(external.length).toBeGreaterThanOrEqual(30);
    expect(components.every((item) => item.sourceName !== item.name)).toBe(true);
    // Internal components are runnable here; external component entries are
    // documentation records and must never pretend to carry a local demo.
    expect(components.filter((item) => item.preview === "interactive").every((item) => item.demo)).toBe(true);
    expect(components.filter((item) => item.preview === "external").every((item) => !item.demo)).toBe(true);
  });

  it("gives every entry an English editorial description", () => {
    const missing = LIBRARY_ITEMS.filter((item) => !item.descriptionEn || item.descriptionEn.length < 20);
    expect(missing.map((item) => item.id)).toEqual([]);
    expect(LIBRARY_ITEMS.every((item) => item.translated)).toBe(true);
  });

  it("organises every entry into a world without duplicating records", () => {
    expect(new Set(LIBRARY_WORLDS.map((world) => world.id)).size).toBe(LIBRARY_WORLDS.length);
    for (const world of LIBRARY_WORLDS) {
      if (world.gateway) continue;
      expect(itemsForWorld(world).length).toBeGreaterThan(0);
    }
    expect(itemsForWorld(LIBRARY_WORLD_BY_ID.get("effects")!).length).toBeGreaterThan(10);
    expect(itemsForWorld(LIBRARY_WORLD_BY_ID.get("orbits")!).length).toBeGreaterThan(5);
    expect(LIBRARY_DUPLICATE_IDS).toEqual([]);
  });

  it("gives every demonstration a palette that can differ from Matrix Green", () => {
    const palettes = new Set(LIBRARY_ITEMS.map((item) => paletteForItem(item.id)));
    expect(palettes.size).toBeGreaterThan(3);
    expect(DEMO_PALETTES.every((palette) => /^#[0-9a-f]{6}$/i.test(palette.accent))).toBe(true);
  });

  it("never calls an external source an interactive demo", () => {
    for (const item of LIBRARY_ITEMS) {
      if (item.preview === "interactive") expect(item.demo).toBeTruthy();
      if (item.preview === "external") expect(item.demo).toBeUndefined();
    }
  });

  it("resolves related records without self-links", () => {
    const item = LIBRARY_ITEMS[0]!;
    const related = relatedLibrary(item, 4);
    expect(related.length).toBeLessThanOrEqual(4);
    expect(related.some((entry) => entry.id === item.id)).toBe(false);
  });
});

describe("bilingual discovery", () => {
  const queries = [
    "quero efeitos para criar vídeos",
    "quero animar letras",
    "quero criar um logótipo animado",
    "quero fazer uma intro Matrix",
    "quero um orb bonito em 3D",
    "quero transições para vídeos verticais",
    "quero bibliotecas de design parecidas com Rare UI",
    "quero referências para um site moderno",
    "quero efeitos Liquid Glass",
    "quero partículas que acompanhem o rato",
    "quero criar vídeos através de código",
    "quero encontrar modelos 3D gratuitos",
    "quero efeitos para mudar de página",
    "quero inspiração para uma aplicação mobile",
    "I want cinematic video transitions",
    "I want interactive 3D effects",
    "I want animated typography",
    "I want free UI component libraries",
  ];

  for (const query of queries) {
    it(`finds something for: ${query}`, () => {
      const results = searchLibrary(query);
      expect(results.length).toBeGreaterThan(0);
    });
  }

  it("does not return the whole library for a precise query", () => {
    const results = searchLibrary("liquid glass");
    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThan(LIBRARY_ITEMS.length);
    expect(results[0]?.name.toLowerCase()).toContain("glass");
  });

  it("handles Portuguese accents and English synonyms", () => {
    expect(searchLibrary("particulas").length).toBeGreaterThan(0);
    expect(searchLibrary("transitions").length).toBeGreaterThan(0);
    expect(searchLibrary("tipografia").length).toBeGreaterThan(0);
  });
});

describe("generated prompts", () => {
  it("preserves source, licence and acceptance checks in both languages", () => {
    const item = LIBRARY_BY_ID.get("effect-liquid-glass")!;
    const pt = promptForLibraryItem({ item, locale: "pt" });
    const en = promptForLibraryItem({ item, locale: "en" });
    expect(pt).toContain(item.sourceUrl);
    expect(en).toContain(item.sourceUrl);
    expect(pt).toContain("Critérios de aceitação");
    expect(en).toContain("Acceptance criteria");
    expect(pt).toContain("prefers-reduced-motion");
    expect(en).toContain("prefers-reduced-motion");
    expect(pt).not.toContain("undefined");
    expect(en).not.toContain("undefined");
    expect(en).toContain(item.descriptionEn!);
    expect(en).not.toContain("Original Portuguese notes");
  });

  it("keeps a documented fallback for an editorial description that is still untranslated", () => {
    const untranslated = { ...LIBRARY_BY_ID.get("effect-liquid-glass")!, descriptionEn: undefined, translated: false };
    const en = promptForLibraryItem({ item: untranslated, locale: "en" });
    expect(en).toContain("Original Portuguese notes");
    expect(en).toContain("only available in Portuguese");
  });

  it("does not wrap an English editorial description in a Portuguese note", () => {
    const external = LIBRARY_BY_ID.get("video-remotion")!;
    const en = promptForLibraryItem({ item: external, locale: "en" });
    expect(en).toContain(external.descriptionEn!);
    expect(en).not.toContain("Original Portuguese notes");
  });
});
