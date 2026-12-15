/**
 * One index for the resources that are not library items.
 *
 * APIs, SDKs and services used to live only on their own pages, so the command
 * palette and the saved library could not name them. Every row here keeps its
 * own id and points at its own detail page; nothing is duplicated.
 */

import { APIS, API_CATEGORY_LABEL } from "@/lib/data/apis";
import { SDKS, SDK_LANGUAGE_LABEL } from "@/lib/data/sdks";
import { SERVICES, SERVICE_CATEGORY_LABEL } from "@/lib/data/services";
import { COMMUNITIES, COMMUNITY_AREA_LABEL } from "@/lib/data/communities";
import { IDEAS } from "@/lib/data/ideas";
import { ECOSYSTEM_ENTRIES } from "@/lib/ecosystem-036";
import { normaliseText } from "@/lib/search";

export type UniversalKind =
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

export type UniversalEntry = {
  ref:
    | `api:${string}`
    | `sdk:${string}`
    | `service:${string}`
    | `community:${string}`
    | `idea:${string}`
    | `feed:${string}`
    | `package:${string}`
    | `repo:${string}`
    | `challenge:${string}`
    | `career:${string}`
    | `doc:${string}`;
  kind: UniversalKind;
  id: string;
  name: string;
  source: string;
  descriptionPt: string;
  descriptionEn: string;
  href: string;
  metaPt: string;
  metaEn: string;
  search: string;
  /** Facts that the row itself documents, used to answer constraints honestly. */
  facts?: {
    /** `no`, `yes`, `limited` or `unknown`, exactly as the API dataset records it. */
    card?: string;
    pricing?: string;
  };
};

/**
 * A person writes "clima", the dataset stores "weather". Without these terms the
 * right row can be absent from the index even though the API exists. Kept short
 * and explicit; this is not a general thesaurus.
 */
const API_TOPIC_TERMS: Record<string, string> = {
  weather: "clima weather meteorologia forecast previsao previsão",
  maps: "mapa mapas maps geolocalizacao geocoding",
  payments: "pagamentos payments faturacao billing",
  auth: "autenticacao auth login sessao session",
  email: "email correio smtp",
  images: "imagem imagens images geracao generation",
  video: "video videos filmes filme",
  audio: "audio voz voice som sound",
  llm: "llm modelo modelos model language language-model",
  translation: "traducao translation idiomas languages",
  finance: "financas finance cambio exchange acoes stocks",
  science: "ciencia science papers investigacao research",
  "public-data": "dados publicos public data datasets",
};

const API_ENTRIES: UniversalEntry[] = APIS.map((api) => ({
  ref: `api:${api.id}`,
  kind: "api",
  id: api.id,
  name: api.name,
  source: "API Hub",
  descriptionPt: api.summaryPt,
  descriptionEn: api.summaryEn,
  href: `/apis/${api.id}`,
  metaPt: `${API_CATEGORY_LABEL[api.category].pt} · ${api.pricing}`,
  metaEn: `${API_CATEGORY_LABEL[api.category].en} · ${api.pricing}`,
  facts: { card: api.cardRequired, pricing: api.pricing },
  search: normaliseText(
    `${api.name} ${api.id} ${api.summaryPt} ${api.summaryEn} ${api.category} ${API_CATEGORY_LABEL[api.category].pt} ${API_CATEGORY_LABEL[api.category].en} ${API_TOPIC_TERMS[api.category] ?? ""} ${api.sdk.join(" ")}`,
  ),
}));

const SDK_ENTRIES: UniversalEntry[] = SDKS.map((sdk) => ({
  ref: `sdk:${sdk.id}`,
  kind: "sdk",
  id: sdk.id,
  name: sdk.name,
  source: sdk.vendor,
  descriptionPt: sdk.summaryPt,
  descriptionEn: sdk.summaryEn,
  href: `/sdks#${sdk.id}`,
  metaPt: `${sdk.official ? "oficial" : "comunidade"} · ${sdk.languages.map((language) => SDK_LANGUAGE_LABEL[language]).join(", ")}`,
  metaEn: `${sdk.official ? "official" : "community"} · ${sdk.languages.map((language) => SDK_LANGUAGE_LABEL[language]).join(", ")}`,
  search: normaliseText(
    `${sdk.name} ${sdk.id} ${sdk.vendor} ${sdk.summaryPt} ${sdk.summaryEn} ${sdk.languages.join(" ")} ${sdk.packageName ?? ""}`,
  ),
}));

const SERVICE_ENTRIES: UniversalEntry[] = SERVICES.map((service) => ({
  ref: `service:${service.id}`,
  kind: "service",
  id: service.id,
  name: service.name,
  source: SERVICE_CATEGORY_LABEL[service.category].pt,
  descriptionPt: service.summaryPt,
  descriptionEn: service.summaryEn,
  href: `/services#${service.id}`,
  metaPt: SERVICE_CATEGORY_LABEL[service.category].pt,
  metaEn: SERVICE_CATEGORY_LABEL[service.category].en,
  search: normaliseText(
    `${service.name} ${service.id} ${service.summaryPt} ${service.summaryEn} ${SERVICE_CATEGORY_LABEL[service.category].pt} ${SERVICE_CATEGORY_LABEL[service.category].en}`,
  ),
}));

const COMMUNITY_ENTRIES: UniversalEntry[] = COMMUNITIES.map((community) => ({
  ref: `community:${community.id}`,
  kind: "community",
  id: community.id,
  name: community.name,
  source: community.platform,
  descriptionPt: community.purposePt,
  descriptionEn: community.purposeEn,
  href: `/communities#${community.id}`,
  metaPt: `${COMMUNITY_AREA_LABEL[community.area].pt} · ${community.language}`,
  metaEn: `${COMMUNITY_AREA_LABEL[community.area].en} · ${community.language}`,
  search: normaliseText(
    `${community.name} ${community.id} ${community.audiencePt} ${community.audienceEn} ${community.purposePt} ${community.purposeEn} ${COMMUNITY_AREA_LABEL[community.area].pt} ${COMMUNITY_AREA_LABEL[community.area].en} ${community.language} ${community.platform}`,
  ),
}));

// Ideas already own a page with a plan; the ref points at that page, not at a
// duplicate row inside the ideas gallery.
const IDEA_ENTRIES: UniversalEntry[] = IDEAS.map((idea) => ({
  ref: `idea:${idea.slug}`,
  kind: "idea",
  id: idea.slug,
  name: idea.titlePt,
  source: "Ideias de projeto",
  descriptionPt: idea.summaryPt,
  descriptionEn: idea.summaryEn,
  href: `/ideas/${idea.slug}`,
  metaPt: `${idea.difficulty} · ${idea.preview}`,
  metaEn: `${idea.difficulty} · ${idea.preview}`,
  search: normaliseText(
    `${idea.titlePt} ${idea.titleEn} ${idea.slug} ${idea.summaryPt} ${idea.summaryEn} ${idea.difficulty} ${idea.apis.join(" ")} ${idea.services.join(" ")} ${idea.communities.join(" ")}`,
  ),
}));

export const UNIVERSAL_ENTRIES: UniversalEntry[] = [
  ...API_ENTRIES,
  ...SDK_ENTRIES,
  ...SERVICE_ENTRIES,
  ...COMMUNITY_ENTRIES,
  ...IDEA_ENTRIES,
  ...ECOSYSTEM_ENTRIES.map((entry) => ({
    ...entry,
    search: normaliseText(
      `${entry.name} ${entry.source} ${entry.descriptionPt} ${entry.descriptionEn} ${entry.metaPt} ${entry.metaEn} ${entry.ref}`,
    ),
  })),
];

const BY_REF = new Map(UNIVERSAL_ENTRIES.map((entry) => [entry.ref, entry]));

export function universalRef(entry: UniversalEntry): UniversalEntry["ref"] {
  return entry.ref;
}

export function getUniversal(ref: string): UniversalEntry | undefined {
  return BY_REF.get(ref as UniversalEntry["ref"]);
}

export function universalForRefs(refs: string[]): UniversalEntry[] {
  return refs.map((ref) => getUniversal(ref)).filter((entry): entry is UniversalEntry => Boolean(entry));
}

/** Every token must match, so "stripe api" reaches Stripe and not every API. */
export function searchUniversal(query: string, limit = 6): UniversalEntry[] {
  const tokens = normaliseText(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return [];
  return UNIVERSAL_ENTRIES.map((entry) => {
    if (!tokens.every((token) => entry.search.includes(token))) return { entry, score: 0 };
    const name = normaliseText(entry.name);
    const score = tokens.reduce((total, token) => total + (name.startsWith(token) ? 6 : name.includes(token) ? 4 : 1), 0);
    return { entry, score };
  })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
    .slice(0, limit)
    .map((row) => row.entry);
}

export const UNIVERSAL_STATS = {
  apis: API_ENTRIES.length,
  sdks: SDK_ENTRIES.length,
  services: SERVICE_ENTRIES.length,
  communities: COMMUNITY_ENTRIES.length,
  ideas: IDEA_ENTRIES.length,
  feed: ECOSYSTEM_ENTRIES.filter((entry) => entry.kind === "feed").length,
  packages: ECOSYSTEM_ENTRIES.filter((entry) => entry.kind === "package").length,
  repos: ECOSYSTEM_ENTRIES.filter((entry) => entry.kind === "repo").length,
  challenges: ECOSYSTEM_ENTRIES.filter((entry) => entry.kind === "challenge").length,
  career: ECOSYSTEM_ENTRIES.filter((entry) => entry.kind === "career").length,
  docs: ECOSYSTEM_ENTRIES.filter((entry) => entry.kind === "doc").length,
  total: UNIVERSAL_ENTRIES.length,
};
