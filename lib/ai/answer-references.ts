/**
 * Deterministic reference handling for assistant answers.
 *
 * The model is allowed to write slugs in parentheses, but typographic hyphens,
 * duplicate rows and slugs that were never retrieved must not leak into the
 * interface. Counters are derived from the cards actually shown, not from the
 * raw lookup list.
 */
import type { PublicResource } from "@/lib/public";

const TYPOGRAPHIC_HYPHEN = /[\u2010-\u2015\u2212]/g;

export function normalizeReferenceSlug(value: string): string {
  return value
    .trim()
    .replace(TYPOGRAPHIC_HYPHEN, "-")
    .replace(/[\s_]+/g, "-")
    .replace(/^[("'`]+|[)"'`.,;:]+$/g, "")
    .toLowerCase();
}

function nameKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s*\(.*\)$/, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type ReferenceBundle = {
  resources?: PublicResource[];
  universal?: unknown[];
};

export type ReferenceMessage = {
  sources?: PublicResource[];
  recommendations?: ReferenceBundle;
  architect?: { technologies: { slug: string }[]; tools: { slug: string }[] } | null;
};

export function architectExcludedSlugs(message: Pick<ReferenceMessage, "architect">): Set<string> {
  return new Set(
    [...(message.architect?.technologies ?? []), ...(message.architect?.tools ?? [])].map((item) =>
      normalizeReferenceSlug(item.slug),
    ),
  );
}

/** Recommendation cards that are actually rendered for this message. */
export function visibleRecommendations<T extends { slug: string; name: string }>(
  bundle: { resources?: T[] } | undefined,
  exclude: Set<string> | string[] = [],
): T[] {
  const excluded = exclude instanceof Set ? exclude : new Set(exclude.map(normalizeReferenceSlug));
  const seenSlugs = new Set<string>();
  const seenNames = new Set<string>();
  const rows: T[] = [];
  for (const item of bundle?.resources ?? []) {
    const slug = normalizeReferenceSlug(item.slug);
    const key = nameKey(item.name);
    if (excluded.has(slug) || seenSlugs.has(slug) || (key && seenNames.has(key))) continue;
    seenSlugs.add(slug);
    if (key) seenNames.add(key);
    rows.push(item);
  }
  return rows;
}

/**
 * All resource cards shown under one answer: recommendation cards first, then
 * cited sources that were not already shown as a recommendation. Names are
 * deduplicated because the same product can appear under two URLs.
 */
export function presentedResources(message: ReferenceMessage): {
  recommendations: PublicResource[];
  sources: PublicResource[];
  references: PublicResource[];
} {
  const recommendations = visibleRecommendations(message.recommendations, architectExcludedSlugs(message));
  const seenSlugs = new Set(recommendations.map((item) => normalizeReferenceSlug(item.slug)));
  const seenNames = new Set(recommendations.map((item) => nameKey(item.name)).filter(Boolean));
  const sources: PublicResource[] = [];
  for (const source of message.sources ?? []) {
    const slug = normalizeReferenceSlug(source.slug);
    const key = nameKey(source.name);
    if (seenSlugs.has(slug) || (key && seenNames.has(key))) continue;
    seenSlugs.add(slug);
    if (key) seenNames.add(key);
    sources.push(source);
  }
  return { recommendations, sources, references: [...recommendations, ...sources] };
}

/** Index used by the answer renderer; both ASCII and typographic spellings resolve. */
export function buildReferenceIndex(resources: PublicResource[]): Map<string, PublicResource> {
  const index = new Map<string, PublicResource>();
  for (const resource of resources) {
    const slug = normalizeReferenceSlug(resource.slug);
    index.set(slug, resource);
    index.set(slug.replace(/-/g, ""), resource);
  }
  return index;
}

export function resolveReference(
  token: string,
  index: Map<string, PublicResource>,
): PublicResource | undefined {
  const slug = normalizeReferenceSlug(token);
  return index.get(slug) ?? index.get(slug.replace(/-/g, ""));
}

/** True when a parenthesised token looks like an identifier, not prose. */
export function looksLikeIdentifier(token: string): boolean {
  return /[-_/\d]/.test(token) || /^[a-z]{1,4}$/.test(token);
}

function plain(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const ABSENCE_CLAIM =
  /(?:não\s+(?:existe|está|consta|encontrei|há)[^.\n]{0,100}catálogo|not\s+(?:in|found\s+in|listed\s+in)[^.\n]{0,100}catal(?:ogue|og)|does\s+not\s+exist[^.\n]{0,100}catal(?:ogue|og)|isn't\s+in\s+the\s+catal(?:ogue|og))/i;

/**
 * When a generated answer claims something is absent from the whole catalogue
 * even though it was retrieved for this question, add a short deterministic
 * note backed by the retrieved row. This does not invent content: it repeats
 * the catalogue record the answer already received.
 */
export function absenceCorrection(
  answer: string,
  question: string,
  resources: PublicResource[],
  locale: "pt" | "en",
): string {
  if (!ABSENCE_CLAIM.test(answer)) return "";
  const q = plain(question);
  if (!q) return "";
  const mentioned = resources.filter((resource) => {
    const name = plain(resource.name);
    const slug = plain(resource.slug.replace(/-/g, " "));
    if (name && q.includes(name)) return true;
    if (slug && q.includes(slug)) return true;
    if (/\bvs code\b/.test(q) && name === "visual studio code") return true;
    return false;
  });
  if (mentioned.length === 0) return "";
  const names = [...new Set(mentioned.slice(0, 3).map((item) => item.name))];
  return locale === "en"
    ? `\n\nCatalogue check: ${names.join(", ")} ${names.length === 1 ? "is" : "are"} present in the resources retrieved for this question.`
    : `\n\nVerificação no catálogo: ${names.join(", ")} ${names.length === 1 ? "está disponível" : "estão disponíveis"} nos recursos recuperados para esta pergunta.`;
}
