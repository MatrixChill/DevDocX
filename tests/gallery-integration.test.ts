import { describe, expect, it } from "vitest";
import {
  galleryItemCss,
  galleryItemHref,
  galleryItemPrompt,
  galleryRecipeFromItem,
  relatedGalleryItems,
  relatedPlatforms,
  referenceRecipe,
  resolveGalleryRef,
  searchGalleryItems,
} from "@/lib/gallery-integration";
import { GALLERY_ITEM_BY_ID, PLATFORM_GALLERIES, type GalleryConfig } from "@/lib/platform-galleries";
import { defaultRecipe } from "@/lib/mixer";

const config: GalleryConfig = {
  accent: "#336699",
  speed: 1.4,
  density: 3,
  label: "shadcn/ui · dialog-focus",
};

describe("gallery universal integration", () => {
  it("searches real gallery items and returns deep links", () => {
    const hits = searchGalleryItems("dialog focus", "pt", 4);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]?.gallery.slug).toBe("shadcn-ui");
    expect(hits[0]?.item.experience).toBe("dialog-focus");
    expect(galleryItemHref(hits[0]!)).toBe("/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
    expect(searchGalleryItems("", "pt")).toEqual([]);
    expect(searchGalleryItems("zzzzzznaoexiste", "pt")).toEqual([]);
    expect(searchGalleryItems("quero um site de padaria artesanal", "pt", 4)).toEqual([]);
    const enHits = searchGalleryItems("orbit camera", "en", 4);
    expect(enHits.length).toBeGreaterThan(0);
  });

  it("resolves every saved gallery ref and excludes the current item from related lists", () => {
    for (const [id, hit] of GALLERY_ITEM_BY_ID) {
      const resolved = resolveGalleryRef(`gallery:${id}`);
      expect(resolved?.item.id, id).toBe(hit.item.id);
      expect(resolved?.gallery.slug, id).toBe(hit.gallery.slug);
    }
    expect(resolveGalleryRef("gallery:missing")).toBeUndefined();
    expect(resolveGalleryRef("library:effect-liquid-glass")).toBeUndefined();
    for (const gallery of PLATFORM_GALLERIES) {
      const item = gallery.items[0]!;
      const related = relatedGalleryItems(item, gallery, 3);
      expect(related.length, gallery.slug).toBeGreaterThan(0);
      expect(related.every((hit) => hit.gallery.slug === gallery.slug && hit.item.id !== item.id)).toBe(true);
      expect(new Set(related.map((hit) => hit.item.id)).size).toBe(related.length);
      const platforms = relatedPlatforms(gallery, 3);
      expect(platforms).toHaveLength(3);
      expect(platforms.every((entry) => entry.slug !== gallery.slug)).toBe(true);
    }
  });

  it("exports prompts and CSS that follow the chosen controls", () => {
    const hit = GALLERY_ITEM_BY_ID.get("shadcn-ui-x-dialog-focus")!;
    const slow = galleryItemCss(hit.item, { ...config, speed: 0.7 });
    const fast = galleryItemCss(hit.item, config);
    expect(slow).toContain("--accent: #336699");
    expect(slow).toContain("--motion-duration: 600ms");
    expect(fast).toContain("--motion-duration: 300ms");
    expect(fast).toContain("--density: 3");
    expect(fast).not.toBe(slow);

    const promptPt = galleryItemPrompt(hit.gallery, hit.item, config, "pt");
    const promptEn = galleryItemPrompt(hit.gallery, hit.item, config, "en");
    expect(promptPt).toContain("Brief de implementação");
    expect(promptPt).toContain("shadcn-ui?item=shadcn-ui-x-dialog-focus");
    expect(promptPt).toContain('"accent": "#336699"');
    expect(promptPt).toContain(hit.gallery.license);
    expect(promptEn).toContain("Implementation brief");
    expect(promptEn).toContain("Licence");
    expect(promptEn).toContain("Related demonstrations");
    expect(promptPt).not.toBe(promptEn);
  });

  it("turns every gallery experience into a distinct editable Mixer recipe", () => {
    const shapes = new Set<string>();
    const base = defaultRecipe("pt");
    for (const gallery of PLATFORM_GALLERIES) {
      for (const item of gallery.items.filter((entry) => entry.kind === "experience")) {
        const recipe = galleryRecipeFromItem(gallery, item, { ...config, density: 2, speed: 1.2 }, "pt");
        expect(recipe.version, item.id).toBe(base.version);
        expect(recipe.headline, item.id).toBe(item.title.pt);
        expect(recipe.orb.on, item.id).toBe(true);
        expect(recipe.orb.size, item.id).toBe(60);
        expect(recipe.particles.on, item.id).toBe(true);
        shapes.add(`${recipe.name}|${recipe.scenario}|${recipe.background}|${recipe.palette}|${recipe.type.family}`);
      }
    }
    expect(shapes.size).toBe(60);
  });

  it("gives the reference recipe locale copy and a stable version", () => {
    const analysis = {
      style: { styleId: "liquid-glass", styleName: "Liquid Glass", confidence: 0.6, reasons: [] },
      palette: [{ hex: "#67e8f9", share: 0.5, luminance: 0.6 }],
      metrics: {
        averageLuminance: 0.5,
        averageSaturation: 0.3,
        contrast: 0.5,
        colorfulness: 0.3,
        warmth: 0,
        darkRatio: 0,
        lightRatio: 0.2,
      },
    } as never;
    const pt = referenceRecipe(analysis, "pt");
    const en = referenceRecipe(analysis, "en");
    expect(pt.version).toBe(defaultRecipe("pt").version);
    expect(pt.name).toContain("Referência");
    expect(en.name).toContain("Reference");
    expect(pt.headline).toContain("Liquid Glass");
    expect(en.sub).toContain("Editable starting point");
    expect(pt.background).toBe("mesh");
    expect(pt.glass.blur).toBe(28);
  });
});
