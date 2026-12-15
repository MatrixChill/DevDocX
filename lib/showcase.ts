import { LIBRARY_BY_ID, descriptionFor, nameFor, type LibraryItem } from "@/lib/library";

/**
 * The eight real demonstrations on the home page, resolved on the server.
 *
 * The client used to import `@/lib/library` for these eight cards, which put the
 * whole library dataset in the home bundle (one 313 KB chunk). The cards now
 * arrive as plain strings.
 */

export const SHOWCASE_IDS = [
  "effect-liquid-glass",
  "effect-orbs",
  "effect-particles",
  "effect-aurora",
  "effect-refraction",
  "effect-text-animations",
  "effect-depth-3d",
  "effect-transitions",
] as const;

export type ShowcaseCard = {
  id: string;
  demo: LibraryItem["demo"];
  href: string;
  namePt: string;
  nameEn: string;
  descriptionPt: string;
  descriptionEn: string;
};

export function showcaseCards(): ShowcaseCard[] {
  const cards: ShowcaseCard[] = [];
  for (const id of SHOWCASE_IDS) {
    const item = LIBRARY_BY_ID.get(id);
    if (!item) continue;
    cards.push({
      id: item.id,
      demo: item.demo,
      href: item.href,
      namePt: nameFor(item, "pt"),
      nameEn: nameFor(item, "en"),
      descriptionPt: descriptionFor(item, "pt").text,
      descriptionEn: descriptionFor(item, "en").text,
    });
  }
  return cards;
}
