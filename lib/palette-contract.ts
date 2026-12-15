/**
 * Light contract and pure helpers for the Command Palette.
 *
 * The Shell and the palette UI import these types and `dedupePaletteGroups`
 * without pulling the search engine (catalogue, library, prompts, effects,
 * goals and universal index) into every page's client bundle. The server route
 * still runs the full engine from `lib/palette-search.ts`.
 */
import type { readApiQuestion } from "@/lib/api-search";
import type { PublicResource } from "@/lib/public";

export type PaletteRow = {
  href: string;
  label: string;
  hint: string;
  kind: string;
  /** True for a direct catalogue/API/library match, false for a suggestion. */
  exact: boolean;
};

export type PaletteGroup = {
  label: string;
  note?: string;
  rows: PaletteRow[];
};

export type PaletteResult = {
  query: string;
  intent: ReturnType<typeof readApiQuestion>;
  resources: PublicResource[];
  groups: PaletteGroup[];
  exactCount: number;
  /** True when neither an exact match nor a labelled alternative exists. */
  empty: boolean;
};

export function keyFor(href: string): string {
  return href.replace(/\/+$/, "").toLowerCase();
}

/**
 * Remove repeated destinations across groups, keeping the first occurrence.
 * The local page group and the server palette group can both contain /systems.
 */
export function dedupePaletteGroups<T extends { rows: { href: string }[] }>(groups: T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const group of groups) {
    const rows = group.rows.filter((row) => {
      const key = keyFor(row.href);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (rows.length > 0) unique.push({ ...group, rows } as T);
  }
  return unique;
}
