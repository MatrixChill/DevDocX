import type { Resource } from "@/lib/types";

/** Serializable subset of a resource for client bundles and JSON APIs. */
export type PublicResource = {
  slug: string;
  name: string;
  summary: string;
  summaryEn: string;
  category: string;
  pricing: string;
  license: string;
  licenseGroup: string;
  platforms: string[];
  tags: string[];
  url: string;
  repo?: string;
  verification: string;
};

export function toPublic(r: Resource): PublicResource {
  return {
    slug: r.slug,
    name: r.name,
    summary: r.summary,
    summaryEn: r.summaryEn,
    category: r.category,
    pricing: r.pricing,
    license: r.license,
    licenseGroup: r.licenseGroup,
    platforms: r.platforms,
    tags: r.tags,
    url: r.url,
    repo: r.repo,
    verification: r.verification,
  };
}
