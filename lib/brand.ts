/**
 * Brand marks for the public open-source edition.
 *
 * Third-party logo files (public/brands) are not redistributed in this edition.
 * Every resource is identified by a text monogram; the official site link on
 * each record is the source for the product mark.
 */
export type BrandTone = "color" | "dark" | "light";

export type Brand = {
  title: string;
  source: "logos" | "devicon" | "simple-icons" | "vendor";
  tone: BrandTone;
  key: string;
  src: string;
  sourceName: string;
  license: string;
  licenseUrl: string;
};

export type BrandCoverage = {
  total: number;
  branded: number;
  fallback: number;
  officialColour: number;
  inverted: number;
  colourTone: number;
  darkTone: number;
  lightTone: number;
  logos: number;
  devicon: number;
  simpleIcons: number;
  vendor: number;
  marks: number;
  fetchedAt: string;
  missing: { name: string; category: string }[];
  reviewedNoMark: number;
  unresolved: number;
};

/**
 * Entries that are techniques, guides or concepts, not products with a brand.
 * This list is kept so the coverage page can separate reviewed no-mark entries
 * from unresolved product marks.
 */
const REVIEWED_NO_MARK = new Set([
  "View Transition API",
  "AGENTS.md",
  "Prompt Engineering Guide",
  "Anthropic Prompt Library",
  "Awesome ChatGPT Prompts",
  "Awesome Copilot",
  "The Book of Shaders",
  "Refactoring UI",
  "Practical Typography",
  "Linux Journey",
  "Modern Font Stacks",
  "Type Scale",
  "Fontpair",
  "CSS Gradient",
  "SVG Backgrounds",
  "Hero Patterns",
  "Neumorphism.io",
  "Get Waves",
  "OKLCH Color Picker",
  "Fullscreen Clip Effect",
]);

export type BrandAuditStatus = "official" | "no-mark" | "unresolved";

export function brandForName(_name: string | undefined | null): Brand | null {
  return null;
}

export function brandForResource(_resource: { name: string; aliases?: string[] }): Brand | null {
  return null;
}

export function brandAuditStatus(resource: { name: string; aliases?: string[] }): BrandAuditStatus {
  return REVIEWED_NO_MARK.has(resource.name) ? "no-mark" : "unresolved";
}

/** Honest coverage report used by /brands, /library/coverage and tests. */
export function brandCoverage(
  resources: { name: string; category: string; aliases?: string[] }[],
): BrandCoverage {
  let reviewedNoMark = 0;
  let unresolved = 0;
  const missing: { name: string; category: string }[] = [];

  for (const resource of resources) {
    missing.push({ name: resource.name, category: resource.category });
    if (REVIEWED_NO_MARK.has(resource.name)) reviewedNoMark += 1;
    else unresolved += 1;
  }

  return {
    total: resources.length,
    branded: 0,
    fallback: resources.length,
    officialColour: 0,
    inverted: 0,
    colourTone: 0,
    darkTone: 0,
    lightTone: 0,
    logos: 0,
    devicon: 0,
    simpleIcons: 0,
    vendor: 0,
    marks: 0,
    fetchedAt: "public edition — monograms only",
    missing,
    reviewedNoMark,
    unresolved,
  };
}

/** Stable id used by tests and the coverage page. */
export const BRAND_REGISTRY_SIZE = 0;

export function brandToneLabel(tone: BrandTone): string {
  return tone === "color" ? "Cor oficial" : tone === "dark" ? "Monocromático escuro" : "Monocromático claro";
}
