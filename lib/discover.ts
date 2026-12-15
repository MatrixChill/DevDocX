/**
 * Cross-content discovery for the command palette.
 *
 * The palette must answer "quero efeitos quando mudo de página" with effects,
 * trails and prompts — not only resources whose name contains the words. This
 * module searches content that exists; it never synthesises an entry.
 */

import { PROMPTS } from "@/lib/prompts";
import { TRAILS } from "@/lib/trails";
import { normaliseText } from "@/lib/search";
import { searchEffects } from "@/lib/effect-intents";
import { searchUniversal } from "@/lib/universal-index";

export type DiscoverKind =
  | "effect"
  | "trail"
  | "prompt"
  | "api"
  | "sdk"
  | "service"
  | "community"
  | "idea"
  | "feed"
  | "package"
  | "repo"
  | "challenge"
  | "career"
  | "doc";

export type DiscoverItem = {
  kind: DiscoverKind;
  href: string;
  label: string;
  hint: string;
};

export type DiscoverGroup = {
  label: string;
  rows: DiscoverItem[];
};

const FILLER = new Set([
  "quero", "como", "onde", "que", "para", "uma", "um", "com", "sem", "de", "do", "da", "no", "na",
  "os", "as", "e", "ou", "me", "o", "a", "ao", "por", "em", "quando", "depois", "antes", "sobre",
  "bonito", "bonitos", "bonita", "fixe", "incrivel", "impressionante", "impressionantes", "melhor",
  "tipo", "coisa", "coisas", "muito", "mais", "meu", "minha",
]);

function tokens(query: string): string[] {
  return normaliseText(query)
    .split(" ")
    .map((token) => token.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((token) => token.length >= 2 && !FILLER.has(token));
}

function rank<T>(
  items: T[],
  queryTokens: string[],
  title: (item: T) => string,
  body: (item: T) => string,
): { item: T; score: number }[] {
  return items
    .map((item) => {
      const titleText = normaliseText(title(item));
      const bodyText = normaliseText(body(item));
      let score = 0;
      for (const token of queryTokens) {
        if (titleText.includes(token)) score += 3;
        else if (bodyText.includes(token)) score += 1;
      }
      return { item, score };
    })
    .filter((entry) => entry.score >= 3)
    .sort((a, b) => b.score - a.score);
}

/** Groups of real content that answer a natural-language query. */
export function discoverContent(
  query: string,
  limit = 4,
  locale: "pt" | "en" = "pt",
): DiscoverGroup[] {
  const queryTokens = tokens(query);
  if (queryTokens.length === 0) return [];
  const en = locale === "en";

  const groups: DiscoverGroup[] = [];

  const effects = searchEffects(query, limit);
  if (effects.length > 0) {
    groups.push({
      label: en ? "Effects to try" : "Efeitos para ver",
      rows: effects.map((effect) => ({
        kind: "effect",
        href: `/effects/${effect.id}`,
        label: effect.name,
        hint: en ? "real demo" : `${effect.family} · demonstração real`,
      })),
    });
  }

  // APIs, SDKs and services answer by name and open their own detail page.
  const universal = searchUniversal(query, limit);
  const UNIVERSAL_LABELS = {
    api: { pt: "APIs", en: "APIs" },
    sdk: { pt: "SDKs", en: "SDKs" },
    service: { pt: "Serviços", en: "Services" },
    community: { pt: "Comunidades", en: "Communities" },
    idea: { pt: "Ideias de projeto", en: "Project ideas" },
    feed: { pt: "Novidades", en: "Updates" },
    package: { pt: "Pacotes", en: "Packages" },
    repo: { pt: "Open source", en: "Open source" },
    challenge: { pt: "Desafios", en: "Challenges" },
    career: { pt: "Carreira", en: "Career" },
    doc: { pt: "Documentação", en: "Documentation" },
  } as const;
  for (const kind of Object.keys(UNIVERSAL_LABELS) as (keyof typeof UNIVERSAL_LABELS)[]) {
    const rows = universal
      .filter((entry) => entry.kind === kind)
      .map((entry) => ({
        kind,
        href: entry.href,
        label: entry.name,
        hint: `${entry.source} · ${en ? entry.metaEn : entry.metaPt}`,
      }));
    if (rows.length > 0) groups.push({ label: UNIVERSAL_LABELS[kind][locale], rows });
  }

  const trails = rank(
    TRAILS,
    queryTokens,
    (trail) => `${trail.title} ${trail.kicker} ${trail.interests.join(" ")}`,
    (trail) => `${trail.summary} ${trail.outcome} ${trail.level}`,
  ).slice(0, limit);
  if (trails.length > 0) {
    groups.push({
      label: en ? "Trails" : "Percursos",
      rows: trails.map(({ item }) => ({
        kind: "trail",
        href: `/tutorials/${item.slug}`,
        label: item.title,
        hint: en ? `${item.steps.length} steps · ${item.minutes} min` : `${item.steps.length} passos · ${item.minutes} min`,
      })),
    });
  }

  const prompts = rank(
    PROMPTS,
    queryTokens,
    (prompt) => `${prompt.title} ${prompt.category}`,
    (prompt) => `${prompt.summary} ${prompt.goal} ${prompt.when}`,
  ).slice(0, limit);
  if (prompts.length > 0) {
    groups.push({
      label: "Prompts",
      rows: prompts.map(({ item }) => ({
        kind: "prompt",
        href: `/prompts/${item.slug}`,
        label: item.title,
        hint: en ? "prompt with variables" : "prompt com variáveis",
      })),
    });
  }

  return groups;
}
