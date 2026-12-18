import { developmentRows } from "@/lib/data/development";
import { aiRows } from "@/lib/data/ai";
import { aiExpansionRows } from "@/lib/data/ai-expansion";
import { designRows } from "@/lib/data/design";
import { integrationRows } from "@/lib/data/integrations";
import { toolRows } from "@/lib/data/tools";
import { qualityRows } from "@/lib/data/quality";
import { libRows } from "@/lib/data/libs";
import { skillRows } from "@/lib/data/skills";
import { curatedSkillRows } from "@/lib/data/skills-curated";
import { extraRows } from "@/lib/data/extras";
import { securityRows } from "@/lib/data/security";
import { knowledgeRows } from "@/lib/data/knowledge";
import { researchRows } from "@/lib/data/research";
import { designExtraRows } from "@/lib/data/design-extra";
import { expansionRows } from "@/lib/data/expansion";
import { nativeDesktopRows } from "@/lib/data/native-desktop";
import { skills028Rows } from "@/lib/data/skills-028";
import { mcp028Rows } from "@/lib/data/mcp-028";
import { design028Rows } from "@/lib/data/design-028";
import {
  CATALOG_UPDATED_AT,
  licenseGroupOf,
  parsePlatforms,
  type Row,
} from "@/lib/data/rows";
import { CATEGORIES, CATEGORY_BY_SLUG } from "@/lib/taxonomy";
import { derivedCons, derivedPros, normalisePlatforms, stylesOf, techOf, featuresOf } from "@/lib/facets";
import type { PricingModel, Resource } from "@/lib/types";
import verificationReport from "@/lib/data/verification.json";
import { RESOURCE_SUMMARY_EN } from "@/lib/data/summaries-en";

const ALL_ROWS: Row[] = [
  ...developmentRows,
  ...aiRows,
  ...aiExpansionRows,
  ...designRows,
  ...integrationRows,
  ...toolRows,
  ...libRows,
  ...qualityRows,
  ...skillRows,
  ...curatedSkillRows,
  ...extraRows,
  ...designExtraRows,
  ...expansionRows,
  ...nativeDesktopRows,
  ...skills028Rows,
  ...mcp028Rows,
  ...design028Rows,
  ...securityRows,
  ...knowledgeRows,
  ...researchRows,
];

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+\+/g, "-plus")
    .replace(/#/g, "-sharp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

/** Canonical form used for duplicate detection: host + path, no protocol/www/slash. */
export function canonicalUrl(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    const path = u.pathname.replace(/\/+$/, "").toLowerCase();
    const query = u.search;
    return `${host}${path}${query}`;
  } catch {
    return url.trim().toLowerCase();
  }
}

type VerificationRecord = {
  status?: "ok" | "redirect" | "missing" | "error";
  checkedAt?: string;
  httpStatus?: number;
  finalUrl?: string;
};

const verification = verificationReport as Record<string, VerificationRecord>;

function buildCatalog(rows: Row[], updatedAt: string): Resource[] {
  const usedSlugs = new Set<string>();
  const usedUrls = new Map<string, string>();
  const resources: Resource[] = [];

  for (const row of rows) {
    const [name, url, category, summary, pricing, license, platforms, tags = "", extra = {}] = row;

    if (!CATEGORY_BY_SLUG.has(category)) {
      throw new Error(`[catalog] Unknown category "${category}" for ${name}`);
    }
    const canonical = canonicalUrl(url);
    const dupOf = usedUrls.get(canonical);
    if (dupOf) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[catalog] Duplicate URL skipped: ${name} (already ${dupOf})`);
      }
      continue;
    }
    usedUrls.set(canonical, name);

    let slug = slugify(name);
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${slugify(category.split("/")[1] ?? "item")}`;
    }
    let n = 2;
    while (usedSlugs.has(slug)) {
      slug = `${slug}-${n++}`;
    }
    usedSlugs.add(slug);

    const tagList = Array.from(
      new Set(
        tags
          .split(/\s+/)
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      ),
    );
    const platformList = normalisePlatforms(parsePlatforms(platforms));
    const compatibility = (extra.compat ?? []).map((c) => c.toLowerCase());
    const record = verification[slug];
    let state: Resource["verification"] = "discovered";
    let checkedAt = extra.needsReview ? "—" : updatedAt;
    if (record) {
      checkedAt = record.checkedAt ?? updatedAt;
      if (record.status === "ok" || record.status === "redirect") state = "link-verified";
      else if (record.status === "missing") state = "needs-review";
      else state = "needs-review";
    }
    if (extra.needsReview) state = "needs-review";

    const base = {
      licenseGroup: licenseGroupOf(license),
      pricing: pricing as PricingModel,
      platforms: platformList,
      tags: tagList,
      compatibility,
      install: extra.install?.map(([label, command]) => ({ label, command })),
    };

    const resource: Resource = {
      id: slug,
      slug,
      name,
      url,
      category,
      summary,
      summaryEn: RESOURCE_SUMMARY_EN[slug] ?? summary,
      notes: extra.notes,
      pricing: pricing as PricingModel,
      license,
      licenseGroup: base.licenseGroup,
      platforms: platformList,
      tags: tagList,
      compatibility,
      repo: extra.repo,
      docs: extra.docs,
      install: base.install,
      pros: extra.pros?.length ? extra.pros : derivedPros(base as never, "pt"),
      cons: extra.cons?.length ? extra.cons : derivedCons(base as never, "pt"),
      prosEn: derivedPros(base as never, "en"),
      consEn: derivedCons(base as never, "en"),
      freeTierNotes: extra.free,
      maintenance: extra.maint ?? "unknown",
      verifiedAt: checkedAt,
      verification: state,
      sources: extra.src ?? ["Curadoria DevDocX"],
      aliases: extra.alias,
      featured: extra.feat,
      difficulty: extra.difficulty,
      purpose: extra.purpose,
      purposeEn: extra.purposeEn,
      prerequisites: extra.prereq,
      prerequisitesEn: extra.prereqEn,
      useClass: extra.useClass,
      context: extra.context,
      contextEn: extra.contextEn,
    };
    resources.push(resource);
  }

  return resources;
}

export const RESOURCES: Resource[] = buildCatalog(ALL_ROWS, CATALOG_UPDATED_AT);

export const RESOURCE_BY_SLUG = new Map(RESOURCES.map((r) => [r.slug, r]));

export const RESOURCES_BY_CATEGORY = (() => {
  const map = new Map<string, Resource[]>();
  for (const r of RESOURCES) {
    const list = map.get(r.category) ?? [];
    list.push(r);
    map.set(r.category, list);
  }
  for (const [, list] of map) list.sort((a, b) => a.name.localeCompare(b.name));
  return map;
})();

export const GROUP_COUNTS = (() => {
  const counts = new Map<string, number>();
  for (const c of CATEGORIES) {
    counts.set(c.group, (counts.get(c.group) ?? 0) + (RESOURCES_BY_CATEGORY.get(c.slug)?.length ?? 0));
  }
  return counts;
})();

export const TAG_COUNTS = (() => {
  const counts = new Map<string, number>();
  for (const r of RESOURCES) for (const t of r.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return counts;
})();

export const CATALOG_STATS = {
  rawRows: ALL_ROWS.length,
  duplicatesSkipped: ALL_ROWS.length - RESOURCES.length,
  total: RESOURCES.length,
  translated: RESOURCES.filter((r) => r.summaryEn).length,
  linkVerified: RESOURCES.filter((r) => r.verification === "link-verified").length,
  needsReview: RESOURCES.filter((r) => r.verification === "needs-review").length,
  discovered: RESOURCES.filter((r) => r.verification === "discovered").length,
  openSource: RESOURCES.filter((r) => r.licenseGroup === "open").length,
  freeToUse: RESOURCES.filter((r) => r.pricing === "free").length,
  categories: CATEGORIES.length,
  updatedAt: CATALOG_UPDATED_AT,
  installCommands: RESOURCES.reduce((n, r) => n + (r.install?.length ?? 0), 0),
};

/** Same-category alternatives, ranked by shared tags. */
export function alternativesFor(slug: string, limit = 4): Resource[] {
  const current = RESOURCE_BY_SLUG.get(slug);
  if (!current) return [];
  const score = (r: Resource) => {
    const shared = r.tags.filter((t) => current.tags.includes(t)).length;
    const sameCategory = r.category === current.category ? 3 : 0;
    return shared + sameCategory;
  };
  return RESOURCES.filter((r) => r.slug !== slug && r.category === current.category)
    .map((r) => ({ r, s: score(r) }))
    .sort((a, b) => b.s - a.s || a.r.name.localeCompare(b.r.name))
    .slice(0, limit)
    .map((x) => x.r);
}

/** Cross-category related resources: strongest tag overlap. */
export function relatedFor(slug: string, limit = 6): Resource[] {
  const current = RESOURCE_BY_SLUG.get(slug);
  if (!current) return [];
  const wanted = [...stylesOf(current.tags), ...techOf(current.tags), ...featuresOf(current.tags), ...current.compatibility];
  return RESOURCES.filter((r) => r.slug !== slug)
    .map((r) => {
      const pool = [...r.tags, ...r.compatibility];
      const overlap = wanted.filter((t) => pool.includes(t)).length;
      return { r, overlap };
    })
    .filter((x) => x.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || a.r.name.localeCompare(b.r.name))
    .slice(0, limit)
    .map((x) => x.r);
}

export function resourcesWithTag(tag: string): Resource[] {
  return RESOURCES.filter((r) => r.tags.includes(tag) || r.compatibility.includes(tag));
}

export function categoryCount(slug: string): number {
  return RESOURCES_BY_CATEGORY.get(slug)?.length ?? 0;
}

/** Resources with a copyable official install command, for the install index. */
export const INSTALLABLE = RESOURCES.filter((r) => r.install && r.install.length > 0);
