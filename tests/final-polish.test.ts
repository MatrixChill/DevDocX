import { describe, expect, it } from "vitest";
import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { CAPTURE_STATS, CAPTURES, captureFor } from "@/lib/preview-captures";
import { LIBRARY_ITEMS, subcategoryFor, subcategoryLabel } from "@/lib/library";
import { categoryName } from "@/lib/taxonomy";

describe("final polish consistency", () => {
  it("keeps one canonical Bitwarden record with the download documentation", () => {
    const matches = RESOURCES.filter((resource) => resource.name.toLowerCase().startsWith("bitwarden"));
    expect(matches.map((resource) => resource.slug)).toEqual(["bitwarden"]);
    const bitwarden = RESOURCE_BY_SLUG.get("bitwarden")!;
    expect(bitwarden.docs).toBe("https://bitwarden.com/download/");
    expect(bitwarden.purpose).toContain("palavras-passe");
    expect(bitwarden.aliases).toContain("Bitwarden (app)");
    expect(RESOURCE_BY_SLUG.has("bitwarden-app")).toBe(false);
  });

  it("ships no third-party captures and reports zero stored files", () => {
    expect(CAPTURES).toEqual([]);
    expect(CAPTURE_STATS.total).toBe(0);
    expect(CAPTURE_STATS.valid).toBe(0);
    expect(CAPTURE_STATS.storedFiles).toBe(0);
    for (const item of LIBRARY_ITEMS.slice(0, 20)) {
      expect(captureFor(item.sourceUrl), item.name).toBeNull();
    }
  });

  it("renders category slugs as readable names in both languages", () => {
    expect(categoryName("development/frameworks", "pt")).toBe("Frameworks");
    expect(categoryName("development/frameworks", "en")).toBe("Frameworks");
    expect(categoryName("tools/education", "pt")).not.toBe(categoryName("tools/education", "en"));
    expect(subcategoryLabel("website-gallery", "pt")).toBe("Galerias de websites");
    expect(subcategoryLabel("website-gallery", "en")).toBe("Website galleries");
    expect(subcategoryLabel("ai-interface", "pt")).toBe("Interface de IA");
    const sample = LIBRARY_ITEMS.find((item) => item.subcategory === "website-gallery")!;
    expect(subcategoryFor(sample, "pt")).not.toMatch(/-/);
    expect(subcategoryFor(sample, "en")).not.toMatch(/-/);
  });
});
