/**
 * One search understanding for every surface.
 *
 * The Command Palette used to run four independent requests, so `/explore` and
 * the palette could disagree about the same sentence. This module reads the
 * same intent parser as `/explore`, searches the API Hub when the sentence asks
 * for callable APIs, and labels direct matches separately from alternatives.
 * It never pads a query with a component whose only link is a shared word.
 */
import { API_CATEGORY_LABEL } from "@/lib/data/apis";
import { categoryLabel } from "@/lib/taxonomy";
import { readApiQuestion, searchApis } from "@/lib/api-search";
import { libraryHref, nameFor as libraryName, searchLibrary } from "@/lib/library";
import { parseQuery } from "@/lib/query";
import { recoverSearch } from "@/lib/search-recovery";
import { discoverContent } from "@/lib/discover";
import { searchResources } from "@/lib/search";
import { searchUniversal } from "@/lib/universal-index";
import { NAV_AREAS, NAV_SEARCH_ALIASES, navAreaText, navItemText } from "@/lib/navigation";
import { normaliseText } from "@/lib/search";
import { galleryItemHref, searchGalleryItems } from "@/lib/gallery-integration";
import type { Locale } from "@/lib/i18n";

import { keyFor, type PaletteGroup, type PaletteResult } from "@/lib/palette-contract";

export { dedupePaletteGroups } from "@/lib/palette-contract";
export type { PaletteGroup, PaletteResult, PaletteRow } from "@/lib/palette-contract";

export function buildPalette(input: string, locale: Locale, limit = 6): PaletteResult {
  const query = input.trim();
  const en = locale === "en";
  const intent = readApiQuestion(query);
  const groups: PaletteGroup[] = [];
  const seen = new Set<string>();
  let exactCount = 0;

  const add = (group: PaletteGroup) => {
    const rows = group.rows.filter((row) => {
      const key = keyFor(row.href);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (rows.length > 0) groups.push({ ...group, rows });
  };

  // A request for a callable API is answered by the API Hub, which records the
  // price and the card requirement. Catalogue cards and API testing tools are
  // not substitutes, even when the words "card" or "API" appear in their names.
  if (intent.wantsApi) {
    const apis = searchApis(query, limit);
    const rows = apis.map((api) => ({
      href: `/apis/${api.id}`,
      label: api.name,
      hint: `${API_CATEGORY_LABEL[api.category][locale]} · ${api.pricing}${api.cardRequired === "no" ? (en ? " · no card" : " · sem cartão") : ""}`,
      kind: "api",
      exact: true,
    }));
    exactCount += rows.length;
    add({
      label: en ? "APIs that meet the stated conditions" : "APIs que cumprem as condições indicadas",
      note: en
        ? "Price and card requirement come from the API Hub record, not from a guess."
        : "O preço e a exigência de cartão vêm da ficha do API Hub, não de uma suposição.",
      rows,
    });
  }

  // Destinations are answers too. "Sistemas operativos" must reach /systems,
  // not only catalogue rows whose English titles happen to contain "systems".
  if (!intent.wantsApi) {
    const spoken = normaliseText(query);
    const destinations = NAV_AREAS.flatMap((area) => {
      const areaText = navAreaText(area, locale);
      const entries = [
        { href: area.href, label: areaText.label, hint: areaText.description },
        ...area.items.map((item) => {
          const itemText = navItemText(item, locale);
          return { href: item.href, label: itemText.label, hint: itemText.hint };
        }),
      ];
      return entries.filter((entry) => {
        const label = normaliseText(entry.label);
        const aliases = NAV_SEARCH_ALIASES[entry.href] ?? [];
        return label === spoken || aliases.some((alias) => normaliseText(alias) === spoken);
      });
    });
    if (destinations.length > 0) {
      const rows = destinations.slice(0, 3).map((entry) => ({
        href: entry.href,
        label: entry.label,
        hint: entry.hint,
        kind: "page",
        exact: true,
      }));
      exactCount += rows.length;
      add({ label: en ? "Pages" : "Páginas", rows });
    }
  }

  // A goal such as "quero efeitos quando mudo de página" is answered by the
  // effect intents, trails and prompts, not only by rows whose title shares a
  // word. This is the same discovery the palette had before the unified index;
  // rows already added above are filtered by href.
  if (!intent.wantsApi) {
    for (const group of discoverContent(query, 3, locale)) {
      // These rows answer a goal, but they are not a direct name match: they
      // must not suppress recovery when the sentence is about something else.
      const rows = group.rows
        .filter((row) => ["effect", "trail", "prompt"].includes(row.kind))
        .map((row) => ({ ...row, exact: false }));
      if (rows.length > 0) add({ label: group.label, rows });
    }
  }

  const resources = intent.wantsApi ? [] : searchResources(parseQuery({ q: query })).items.slice(0, limit);
  if (resources.length > 0) {
    const rows = resources.map((resource) => ({
      href: `/resources/${resource.slug}`,
      label: resource.name,
      hint: `${resource.pricing} · ${categoryLabel(resource.category, locale)}`,
      kind: "resource",
      exact: true,
    }));
    exactCount += rows.length;
    add({ label: en ? "Catalogue matches" : "Correspondências no catálogo", rows });
  }

  const library = intent.wantsApi ? [] : searchLibrary(query).slice(0, limit);
  if (library.length > 0) {
    const rows = library.map((item) => ({
      href: libraryHref(item, locale),
      label: libraryName(item, locale),
      hint: item.sourceName,
      kind: "library",
      exact: true,
    }));
    exactCount += rows.length;
    add({ label: en ? "Library matches" : "Correspondências na biblioteca", rows });
  }

  const galleryHits = intent.wantsApi ? [] : searchGalleryItems(query, locale, limit);
  if (galleryHits.length > 0) {
    const rows = galleryHits.map((hit) => ({
      href: galleryItemHref(hit),
      label: locale === "en" ? hit.item.title.en : hit.item.title.pt,
      hint: `${hit.gallery.name} · ${hit.item.kind === "experience" ? (en ? "experience" : "experiência") : en ? "component" : "componente"}`,
      kind: "library",
      exact: true,
    }));
    exactCount += rows.length;
    add({ label: en ? "Platform galleries" : "Galerias por plataforma", rows });
  }

  if (!intent.wantsApi) {
    const universal = searchUniversal(query, limit);
    add({
      label: en ? "Other entries that share the words" : "Outras entradas com as mesmas palavras",
      note: en
        ? "Related records, not the same catalogue entry."
        : "Fichas relacionadas, não a mesma entrada do catálogo.",
      rows: universal.map((entry) => ({
        href: entry.href,
        label: entry.name,
        hint: `${entry.source} · ${en ? entry.metaEn : entry.metaPt}`,
        kind: entry.kind,
        exact: false,
      })),
    });
  }

  // Recovery is a set of labelled next steps, never a result. It is only read
  // when nothing direct exists, and an unknown word stays unknown.
  if (exactCount === 0 && query.length > 1) {
    const recovery = recoverSearch(query, locale);
    if (!recovery.honest) {
      for (const group of recovery.groups.slice(0, 3)) {
        add({
          label: group.title[locale],
          note: en
            ? "suggested path, not an exact match."
            : "caminho sugerido, não uma correspondência exata.",
          rows: group.items.slice(0, 4).map((item) => ({
            href: item.href,
            label: item.label,
            hint: item.hint,
            kind: item.kind,
            exact: false,
          })),
        });
      }
    }
  }

  return {
    query,
    intent,
    resources,
    groups,
    exactCount,
    empty: exactCount === 0 && groups.length === 0,
  };
}
