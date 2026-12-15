import type { Difficulty, Platform, PricingModel, Resource, UseClass, VerificationState } from "@/lib/types";

/**
 * Compact authoring row for catalog seeds.
 *
 * [name, url, category, summary, pricing, license, platforms, tags, extra]
 *
 * Deliberately terse so the dataset stays reviewable in diffs: one resource per
 * line. Everything else (slug, id, license group, platforms, facets) is derived
 * in `lib/catalog.ts`.
 */
export type Row = [
  name: string,
  url: string,
  category: string,
  summary: string,
  pricing: PricingModel,
  license: string,
  platforms: string,
  tags?: string,
  extra?: RowExtra,
];

export type RowExtra = {
  repo?: string;
  docs?: string;
  /** [label, command] pairs. Only official, confirmed commands. */
  install?: [string, string][];
  /** Ecosystems the resource plugs into, e.g. claude-code, vscode. */
  compat?: string[];
  /** Editorial pros; omitted for entries we have not reviewed in depth. */
  pros?: string[];
  cons?: string[];
  /** What the free tier actually gives you, when it is limited. */
  free?: string;
  maint?: "active" | "steady" | "dormant" | "unknown";
  src?: string[];
  alias?: string[];
  feat?: boolean;
  notes?: string;
  /** Discovered but not curated in depth: the UI must say so. */
  needsReview?: boolean;
  difficulty?: Difficulty;
  purpose?: string;
  purposeEn?: string;
  prereq?: string;
  prereqEn?: string;
  useClass?: UseClass;
  context?: string;
  contextEn?: string;
};

const OPEN_LICENSES = new Set([
  "mit",
  "apache-2.0",
  "gpl-2.0",
  "gpl-3.0",
  "lgpl-3.0",
  "agpl-3.0",
  "mpl-2.0",
  "bsd-2-clause",
  "bsd-3-clause",
  "isc",
  "unlicense",
  "cc0-1.0",
  "cc-by-4.0",
  "cc-by-sa-4.0",
  "epl-2.0",
  "zlib",
  "wtfpl",
  "0bsd",
  "psf-2.0",
  "ofl-1.1",
  "hpnd",
  "gpl-2.0-or-later",
]);

export function licenseGroupOf(license: string): Resource["licenseGroup"] {
  const key = license.trim().toLowerCase();
  if (!key || key === "unknown") return "unknown";
  if (key === "proprietary") return "proprietary";
  if (key === "source-available") return "source-available";
  if (OPEN_LICENSES.has(key)) return "open";
  return "unknown";
}

const PLATFORM_ALIASES: Record<string, Platform> = {
  win: "win",
  windows: "win",
  mac: "mac",
  macos: "mac",
  osx: "mac",
  linux: "linux",
  web: "web",
  android: "android",
  ios: "ios",
  docker: "docker",
  cli: "cli",
};

export function parsePlatforms(input: string): Platform[] {
  return input
    .split(/[\s,]+/)
    .map((p) => PLATFORM_ALIASES[p.toLowerCase().trim()])
    .filter((p): p is Platform => Boolean(p));
}

export const CATALOG_UPDATED_AT = "2026-12-03";

/** Default verification state for curated, link-checked entries. */
export const DEFAULT_STATE: VerificationState = "link-verified";
