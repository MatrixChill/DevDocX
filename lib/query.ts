import type { Query } from "@/lib/search";
import type { SortKey } from "@/lib/types";
import type { ViewMode } from "@/components/resource-item";

export type RawSearchParams = Record<string, string | string[] | undefined>;

function asList(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : value.split(",");
}

function safeSort(value: string | undefined): SortKey {
  return value === "name" || value === "verified" || value === "added" ? value : "relevance";
}

export function parseQuery(params: RawSearchParams): Query {
  const page = Number.parseInt(String(params.page ?? "1"), 10);
  return {
    q: typeof params.q === "string" ? params.q.slice(0, 120) : "",
    group: typeof params.group === "string" ? params.group.slice(0, 40) : undefined,
    category: typeof params.category === "string" ? params.category.slice(0, 80) : undefined,
    pricing: asList(params.pricing).slice(0, 10),
    license: asList(params.license).slice(0, 10),
    platform: asList(params.platform).slice(0, 10),
    tag: asList(params.tag).slice(0, 20),
    feature: asList(params.feature).slice(0, 10),
    compat: asList(params.compat).slice(0, 10),
    sort: safeSort(typeof params.sort === "string" ? params.sort : undefined),
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 500) : 1,
    perPage: 24,
  };
}

export function parseView(params: RawSearchParams): ViewMode {
  if (params.view === "list" || params.view === "compact" || params.view === "cards") return params.view;
  // The catalogue opens as a visual gallery; the dense list stays one click away.
  return "gallery";
}

/** Build a query string, dropping empty values. */
export function buildSearchString(base: RawSearchParams, patch: Record<string, string | string[] | null | undefined>): string {
  const out = new URLSearchParams();
  const entries = Object.entries({ ...base, ...patch });
  for (const [key, value] of entries) {
    if (value === null || value === undefined || value === "") continue;
    if (Array.isArray(value)) {
      if (value.length > 0) out.set(key, value.join(","));
    } else if (key === "page" && value === "1") {
      continue;
    } else {
      out.set(key, value);
    }
  }
  const s = out.toString();
  return s ? `?${s}` : "";
}

export function toggleInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function activeFilterCount(query: Query): number {
  return (
    query.pricing.length +
    query.license.length +
    query.platform.length +
    query.tag.length +
    query.feature.length +
    query.compat.length +
    (query.q ? 1 : 0)
  );
}
