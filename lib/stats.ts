/**
 * One source of truth for every headline count.
 *
 * The numbers are derived from the datasets, never typed into a page. Icons are
 * reported separately because 45k symbols are not 45k tools.
 */
import { CATALOG_STATS, RESOURCES, RESOURCES_BY_CATEGORY } from "@/lib/catalog";
import { LIBRARY_ITEMS, LIBRARY_STATS } from "@/lib/library";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { VISUAL_STYLES } from "@/lib/styles";
import { PROMPTS } from "@/lib/prompts";
import { APIS } from "@/lib/data/apis";
import { SDKS } from "@/lib/data/sdks";
import { SERVICES } from "@/lib/data/services";
import { COMMUNITIES } from "@/lib/data/communities";
import { IDEAS } from "@/lib/data/ideas";
import { PACKAGES, REPOSITORIES, DOCUMENTATION, FEED_ITEMS, FEED_SOURCES, CHALLENGES, CAREER } from "@/lib/data/ecosystem-036";
import { TYPEFACES } from "@/lib/typefaces";
import { PALETTES } from "@/lib/palettes";
import { MATERIALS } from "@/lib/materials";
import { TEXTURES } from "@/lib/textures";
import { MOTION_PRESETS } from "@/lib/video-lab";
import { ICON_COUNT } from "@/lib/icons";
import { CAPTURE_STATS } from "@/lib/preview-captures";
import { BRANDS } from "@/lib/brand-data";
import { brandCoverage } from "@/lib/brand";

const SKILLS = RESOURCES_BY_CATEGORY.get("integrations/skills") ?? [];
const MCPS = RESOURCES_BY_CATEGORY.get("integrations/mcp") ?? [];

function normalUrl(value: string): string {
  try {
    const url = new URL(value);
    return `${url.hostname.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}`.toLowerCase();
  } catch {
    return value.toLowerCase();
  }
}

const catalogueUrls = new Set(RESOURCES.map((entry) => normalUrl(entry.url)));
const libraryUrls = new Set(LIBRARY_ITEMS.map((entry) => normalUrl(entry.sourceUrl)));
const sharedUrls = [...catalogueUrls].filter((url) => libraryUrls.has(url));

export const STATS = {
  catalogue: {
    unique: CATALOG_STATS.total,
    rawRows: CATALOG_STATS.rawRows,
    duplicatesSkipped: CATALOG_STATS.duplicatesSkipped,
    translated: CATALOG_STATS.translated,
    openSource: CATALOG_STATS.openSource,
    freeToUse: CATALOG_STATS.freeToUse,
  },
  library: {
    total: LIBRARY_STATS.total,
    interactive: LIBRARY_STATS.interactive,
    external: LIBRARY_STATS.external,
    components: LIBRARY_STATS.components,
    effects: LIBRARY_STATS.effects,
    video: LIBRARY_STATS.video,
    inspiration: LIBRARY_STATS.inspiration,
    assets3d: LIBRARY_STATS.assets3d,
  },
  effects: EFFECT_ENTRIES.length,
  styles: VISUAL_STYLES.length,
  skills: SKILLS.length,
  mcps: MCPS.length,
  prompts: PROMPTS.length,
  apis: APIS.length,
  sdks: SDKS.length,
  services: SERVICES.length,
  communities: COMMUNITIES.length,
  ideas: IDEAS.length,
  packages: PACKAGES.length,
  repositories: REPOSITORIES.length,
  documentation: DOCUMENTATION.length,
  feedItems: FEED_ITEMS.length,
  feedSources: FEED_SOURCES.length,
  challenges: CHALLENGES.length,
  career: CAREER.length,
  typefaces: TYPEFACES.length,
  palettes: PALETTES.length,
  materials: MATERIALS.length,
  textures: TEXTURES.length,
  motionPresets: MOTION_PRESETS.length,
  icons: ICON_COUNT,
  captures: CAPTURE_STATS,
  brands: (() => {
    const coverage = brandCoverage(RESOURCES);
    return {
      marks: Object.keys(BRANDS).length,
      associatedResources: coverage.branded,
      monogramResources: coverage.fallback,
      reviewedNoMark: coverage.reviewedNoMark,
      unresolved: coverage.unresolved,
      withoutAssociation: coverage.fallback,
    };
  })(),
  duplicatesAcrossDomains: sharedUrls.length,
  /** Tools a developer can use, excluding individual icons and library cards. */
  developerTools: APIS.length + SDKS.length + SERVICES.length + PACKAGES.length + PROMPTS.length + SKILLS.length + MCPS.length,
} as const;

export type Stats = typeof STATS;
