/**
 * Brand marks for catalogue resources.
 *
 * The registry is generated from the catalogue (scripts/fetch-brands.mjs) and
 * stores every mark locally. A resource either has a real, officially sourced
 * mark or an explicit monogram fallback — never a guessed logo. Colour marks
 * are never tinted; only a monochrome black/white mark is inverted once per
 * theme so it stays legible.
 */
import { EXTRA_BRANDS } from "@/lib/brand-extra";
import {
  BRAND_BY_NAME,
  BRANDS,
  BRAND_COUNT,
  BRAND_FETCHED_AT,
  BRAND_SOURCES,
  BRANDED_RESOURCES,
  type BrandRecord,
  type BrandTone,
} from "@/lib/brand-data";

export type Brand = Omit<BrandRecord, "source"> & {
  /** "vendor" means a hand-checked mark from the product's own repository. */
  source: BrandRecord["source"] | "vendor";
  key: string;
  src: string;
  sourceName: string;
  license: string;
  licenseUrl: string;
};

function normalise(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]/g, "");
}

const BY_NORMAL = new Map<string, string>();
for (const [name, key] of Object.entries(BRAND_BY_NAME)) {
  BY_NORMAL.set(normalise(name), key);
}

// Hand-checked marks whose source the generator cannot read (see
// `lib/brand-extra.ts`). They win over a generated key with the same name.
const EXTRA_BY_KEY = new Map(EXTRA_BRANDS.map((entry) => [entry.key, entry]));
const EXTRA_BY_NORMAL = new Map<string, string>();
for (const entry of EXTRA_BRANDS) {
  for (const name of [entry.title, ...entry.names]) {
    EXTRA_BY_NORMAL.set(normalise(name), entry.key);
  }
}

const CACHE = new Map<string, Brand | null>();

/** Resolve a catalogue display name to a locally stored mark, if one exists. */
export function brandForName(name: string | undefined | null): Brand | null {
  if (!name) return null;
  const cacheKey = normalise(name);
  if (CACHE.has(cacheKey)) return CACHE.get(cacheKey) ?? null;
  const extraKey = EXTRA_BY_NORMAL.get(cacheKey);
  const extra = extraKey ? EXTRA_BY_KEY.get(extraKey) : undefined;
  if (extra) {
    const brand: Brand = {
      title: extra.title,
      source: "vendor",
      tone: extra.tone,
      key: extra.key,
      src: `/brands/${extra.key}.svg`,
      sourceName: extra.sourceName,
      license: extra.license,
      licenseUrl: extra.licenseUrl,
    };
    CACHE.set(cacheKey, brand);
    return brand;
  }
  const key = BRAND_BY_NAME[name] ?? BY_NORMAL.get(cacheKey);
  if (!key) {
    CACHE.set(cacheKey, null);
    return null;
  }
  const record = BRANDS[key];
  if (!record) {
    CACHE.set(cacheKey, null);
    return null;
  }
  const source = BRAND_SOURCES[record.source];
  const brand: Brand = {
    ...record,
    key,
    src: `/brands/${key}.svg`,
    sourceName: source.name,
    license: source.license,
    licenseUrl: source.url,
  };
  CACHE.set(cacheKey, brand);
  return brand;
}

/** The resource name first, then its declared aliases. */
export function brandForResource(resource: {
  name: string;
  aliases?: string[];
}): Brand | null {
  return brandForName(resource.name) ?? brandForName(resource.aliases?.[0]) ?? null;
}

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
 * This is a reviewed list: a missing mark on a product is never called
 * "not applicable" just because an icon set does not contain it.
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

export function brandAuditStatus(resource: { name: string; aliases?: string[] }): BrandAuditStatus {
  if (brandForResource(resource)) return "official";
  return REVIEWED_NO_MARK.has(resource.name) ? "no-mark" : "unresolved";
}

/** Honest coverage report used by /brands and its tests. */
export function brandCoverage(
  resources: { name: string; category: string; aliases?: string[] }[],
): BrandCoverage {
  let branded = 0;
  let colourTone = 0;
  let darkTone = 0;
  let lightTone = 0;
  let logos = 0;
  let devicon = 0;
  let simpleIcons = 0;
  let vendor = 0;
  let reviewedNoMark = 0;
  let unresolved = 0;
  const missing: { name: string; category: string }[] = [];

  for (const resource of resources) {
    const brand = brandForResource(resource);
    if (!brand) {
      missing.push({ name: resource.name, category: resource.category });
      if (REVIEWED_NO_MARK.has(resource.name)) reviewedNoMark += 1;
      else unresolved += 1;
      continue;
    }
    branded += 1;
    if (brand.tone === "color") colourTone += 1;
    else if (brand.tone === "dark") darkTone += 1;
    else lightTone += 1;
    if (brand.source === "logos") logos += 1;
    else if (brand.source === "devicon") devicon += 1;
    else if (brand.source === "vendor") vendor += 1;
    else simpleIcons += 1;
  }

  return {
    total: resources.length,
    branded,
    fallback: resources.length - branded,
    officialColour: colourTone,
    inverted: darkTone + lightTone,
    colourTone,
    darkTone,
    lightTone,
    logos,
    devicon,
    simpleIcons,
    vendor,
    marks: BRAND_COUNT + EXTRA_BRANDS.length,
    fetchedAt: BRAND_FETCHED_AT,
    missing,
    reviewedNoMark,
    unresolved,
  };
}

/** Stable id used by tests and the coverage page. */
export const BRAND_REGISTRY_SIZE = BRANDED_RESOURCES;

export function brandToneLabel(tone: BrandTone): string {
  return tone === "color" ? "Cor oficial" : tone === "dark" ? "Monocromático escuro" : "Monocromático claro";
}
