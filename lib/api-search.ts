/**
 * Free APIs, not API tools.
 *
 * The catalogue search answers "which tool do I use"; this module answers
 * "which API can I call". It reads the same constraint parser as the UI and
 * ranks only API Hub rows, which record price and whether the vendor asks for
 * a card. A row that does not document the card requirement is not offered to
 * a "no card" question.
 */
import { APIS, API_CATEGORY_LABEL, type ApiEntry } from "@/lib/data/apis";
import { normaliseText, parseIntent } from "@/lib/search";

/** Words that describe the dataset or the condition, never the subject. */
const GENERIC = new Set([
  "api", "apis", "endpoint", "endpoints", "sdk", "sdks",
  "gratis", "gratuito", "gratuita", "gratuitas", "gratuitos",
  "free", "barato", "barata", "plano", "aberto", "open", "dados", "data",
]);

/** A subject word that names an API category, not a literal token. */
const TERM_CATEGORY: Record<string, string> = {
  clima: "weather",
  tempo: "weather",
  weather: "weather",
  previsao: "weather",
  forecast: "weather",
  filme: "film",
  filmes: "film",
  movie: "film",
  movies: "film",
  cinema: "film",
  musica: "music",
  music: "music",
  cambio: "finance",
  moeda: "finance",
  moedas: "finance",
  crypto: "finance",
  criptomoeda: "finance",
  pais: "public-data",
  paises: "public-data",
  country: "public-data",
  jogo: "games",
  jogos: "games",
  game: "games",
  traducao: "translation",
  translation: "translation",
  noticia: "news",
  noticias: "news",
  news: "news",
  mapa: "maps",
  mapas: "maps",
  map: "maps",
  geocoding: "maps",
  ciencia: "science",
  science: "science",
  email: "email",
  seguranca: "security",
  security: "security",
};

export type ApiIntent = {
  /** True when the sentence asks for an API, not only an API tool. */
  wantsApi: boolean;
  terms: string[];
  /** A real no-cost route is required. */
  free: boolean;
  /** The vendor must document that no card is required. */
  noCard: boolean;
};

export function readApiQuestion(question: string): ApiIntent {
  const intent = parseIntent(question);
  const spoken = normaliseText(question);
  const terms = intent.terms
    .map((term) => TERM_CATEGORY[term] ?? term)
    .filter((term) => !GENERIC.has(term));
  return {
    wantsApi: /\bapis?\b/.test(spoken),
    terms: Array.from(new Set(terms)),
    free: intent.constraints.includes("free"),
    noCard: intent.constraints.includes("no-card"),
  };
}

function haystack(api: ApiEntry): string {
  const label = API_CATEGORY_LABEL[api.category];
  return normaliseText(
    `${api.name} ${api.summaryPt} ${api.summaryEn} ${api.sdk.join(" ")} ${api.category} ${label.pt} ${label.en}`,
  );
}

function priceRank(api: ApiEntry): number {
  if (api.pricing === "free") return 0;
  if (api.pricing === "freemium") return 1;
  if (api.pricing === "unknown") return 2;
  return 3;
}

/**
 * Rows that meet the stated conditions, best subject match first. An unknown
 * card requirement never passes a "no card" request: the catalogue cannot
 * prove it, so it does not claim it.
 */
export function searchApis(question: string, limit = 6): ApiEntry[] {
  const intent = readApiQuestion(question);
  return APIS.filter((api) => {
    if (intent.noCard && api.cardRequired !== "no") return false;
    if (intent.free) {
      if (api.pricing === "paid") return false;
      if (api.pricing === "freemium" && api.freeTier === "no") return false;
    }
    return true;
  })
    .map((api) => {
      const hay = haystack(api);
      const hits = intent.terms.filter((term) => hay.includes(term)).length;
      return { api, hits };
    })
    .filter((row) => intent.terms.length === 0 || row.hits > 0)
    .sort(
      (a, b) =>
        b.hits - a.hits ||
        // A verified playground endpoint is a real, callable answer; put those
        // first instead of leading with an alphabetical coincidence.
        Number(b.api.playground) - Number(a.api.playground) ||
        priceRank(a.api) - priceRank(b.api) ||
        Number(b.api.auth === "none") - Number(a.api.auth === "none") ||
        a.api.name.localeCompare(b.api.name),
    )
    .slice(0, limit)
    .map((row) => row.api);
}
