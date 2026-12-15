import type { Locale } from "@/lib/i18n";
import type { Pack } from "@/lib/packs";
import type { TrailNotes } from "@/lib/trail-notes";
import type { TrailPractice } from "@/lib/trail-practice";
import { TRAIL_NOTES } from "@/lib/trail-notes";
import { TRAIL_EXAMPLES, TRAIL_PRACTICE } from "@/lib/trail-practice";
import {
  PACKS_EN,
  TRAIL_EXAMPLES_EN,
  TRAIL_NOTES_EN,
  TRAIL_PRACTICE_EN,
} from "@/lib/support-en";

/**
 * Supporting editorial follows the same rule as prompts and trails: the English
 * edition is local data, and a missing key is a build error instead of a
 * Portuguese paragraph presented as English.
 */
export function trailNotesFor(slug: string, locale: Locale): TrailNotes | undefined {
  if (locale === "pt") return TRAIL_NOTES[slug];
  const translated = TRAIL_NOTES_EN[slug];
  if (!translated) throw new Error(`Missing English trail notes: ${slug}`);
  return translated;
}

export function trailExamplesFor(slug: string, locale: Locale): string[] {
  if (locale === "pt") return TRAIL_EXAMPLES[slug] ?? [];
  const translated = TRAIL_EXAMPLES_EN[slug];
  if (!translated) throw new Error(`Missing English trail examples: ${slug}`);
  return translated;
}

export function trailPracticeFor(slug: string, locale: Locale): TrailPractice[] {
  if (locale === "pt") return TRAIL_PRACTICE[slug] ?? [];
  const translated = TRAIL_PRACTICE_EN[slug];
  if (!translated) throw new Error(`Missing English trail practice: ${slug}`);
  return translated;
}

export function packFor(pack: Pack, locale: Locale): Pack {
  if (locale === "pt") return pack;
  const translated = PACKS_EN[pack.slug];
  if (!translated) throw new Error(`Missing English pack: ${pack.slug}`);
  return {
    ...pack,
    name: translated.name,
    summary: translated.summary,
    audience: translated.audience,
    rationale: translated.rationale,
  };
}
