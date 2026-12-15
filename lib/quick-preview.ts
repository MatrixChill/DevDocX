/**
 * Data for the gallery's Quick Preview.
 *
 * Everything here is derived from the catalogue and is serialisable, so the
 * panel can open without another request and without shipping the catalogue to
 * the browser. Related entries are real rows with a stated relation; nothing is
 * generated as filler.
 */
import { RESOURCE_BY_SLUG, alternativesFor, relatedFor } from "@/lib/catalog";
import { brandForResource, type Brand } from "@/lib/brand";
import { previewFor, type PreviewSpec } from "@/lib/preview";
import { CATEGORY_BY_SLUG } from "@/lib/taxonomy";
import { summaryFor } from "@/lib/localized";
import type { Resource } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

export type QuickPreviewBrand = {
  key: string;
  src: string;
  tone: Brand["tone"];
  title?: string;
};

export type QuickPreviewData = {
  slug: string;
  name: string;
  summary: string;
  categoryName: string;
  category: string;
  url: string;
  docs?: string;
  repo?: string;
  pricing: string;
  license: string;
  licenseGroup: string;
  platforms: string[];
  tags: string[];
  install?: { label: string; command: string }[];
  useClass?: string;
  verifiedAt: string;
  verification: string;
  brand: QuickPreviewBrand | null;
  spec: PreviewSpec;
  related: {
    slug: string;
    name: string;
    categoryName: string;
    brand: QuickPreviewBrand | null;
    reason: string;
  }[];
};

function compactBrand(brand: Brand | null): QuickPreviewBrand | null {
  return brand ? { key: brand.key, src: brand.src, tone: brand.tone, title: brand.title } : null;
}

export function quickPreviewFor(resource: Resource, locale: Locale): QuickPreviewData {
  const category = CATEGORY_BY_SLUG.get(resource.category);
  const sameCategory = alternativesFor(resource.slug, 3).map((item) => ({
    item,
    reason: locale === "en" ? "Same category" : "Mesma categoria",
  }));
  const shared = relatedFor(resource.slug, 3).map((item) => ({
    item,
    reason: locale === "en" ? "Shared techniques" : "Técnicas em comum",
  }));
  const seen = new Set<string>([resource.slug]);
  const related = [...sameCategory, ...shared]
    .filter(({ item }) => {
      if (seen.has(item.slug)) return false;
      seen.add(item.slug);
      return true;
    })
    .slice(0, 4)
    .map(({ item, reason }) => ({
      slug: item.slug,
      name: item.name,
      categoryName: CATEGORY_BY_SLUG.get(item.category)?.name ?? item.category,
      brand: compactBrand(brandForResource(item)),
      reason,
    }));

  return {
    slug: resource.slug,
    name: resource.name,
    summary: summaryFor(resource, locale),
    categoryName: category?.name ?? resource.category,
    category: resource.category,
    url: resource.url,
    docs: resource.docs,
    repo: resource.repo,
    pricing: resource.pricing,
    license: resource.license,
    licenseGroup: resource.licenseGroup,
    platforms: resource.platforms,
    tags: resource.tags.slice(0, 6),
    install: resource.install?.slice(0, 1),
    useClass: resource.useClass,
    verifiedAt: resource.verifiedAt,
    verification: resource.verification,
    brand: compactBrand(brandForResource(resource)),
    spec: previewFor(resource, locale),
    related,
  };
}

/** Used by the quick preview to render a related entry without another lookup. */
export function relatedPreview(slug: string): Resource | undefined {
  return RESOURCE_BY_SLUG.get(slug);
}
