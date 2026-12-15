/**
 * Universal retrieval for the assistant and the discovery engine.
 *
 * The catalogue rows answer most questions, but APIs, SDKs, services,
 * communities and project ideas live in their own datasets. This module ranks
 * them for a natural-language question and writes the block the model receives.
 * It never invents a row: every line comes from the index and carries its real
 * href, so an answer can link to the page that exists.
 *
 * Ranking avoids the failure the 0.39 evaluation exposed: a token that appears
 * in half the dataset ("python", "api", "gratuito") must not outrank the actual
 * topic ("clima"). A candidate has to match at least one distinctive topic
 * token; language and kind then refine the order, never replace the subject.
 */
import { UNIVERSAL_ENTRIES, type UniversalEntry } from "@/lib/universal-index";
import { normaliseText } from "@/lib/search";
import { questionTokens } from "@/lib/ai/retrieval";
import { understandQuestion } from "@/lib/ai/understand";
import { correctTypos } from "@/lib/ai/typos";

/** Words that never identify a resource on their own. */
const GENERIC = new Set([
  "api", "apis", "sdk", "sdks", "servico", "servicos", "service", "services",
  "comunidade", "comunidades", "community", "idea", "ideias", "projeto", "projetos",
  "app", "aplicacao", "aplicacoes", "site", "website", "gratis", "gratuito",
  "quero", "criar", "encontrar", "preciso", "usar", "next", "js", "react",
  "ferramenta", "ferramentas", "tool", "tools", "recurso", "recursos",
  "melhor", "melhores", "popular", "populares", "bom", "boa",
  "construir", "tenho", "plano", "organizado", "tutorial", "tutoriais",
  "stack", "cada", "num", "numa", "pelo", "pela", "quem", "onde",
  "primeiro", "primeira", "diferenca", "diferenca", "como",
]);

/** Function words that are not a subject, even when they are rare in the index. */
const FUNCTION_WORDS = new Set([
  "contra", "sobre", "entre", "durante", "porque", "quando", "onde",
  "mais", "menos", "muito", "pouco", "tambem", "depois", "antes",
  "sempre", "nunca", "pode", "podem", "devo", "deve", "ajuda", "ajudar",
  "recomenda", "recomendas", "recomendam",
]);

type Doc = { name: Set<string>; all: Map<string, number> };

type Index = { docs: Map<string, Doc>; df: Map<string, number> };

let cachedIndex: Index | null = null;

function buildIndex(): Index {
  if (cachedIndex) return cachedIndex;
  const docs = new Map<string, Doc>();
  const df = new Map<string, number>();
  for (const entry of UNIVERSAL_ENTRIES) {
    const name = new Set(normaliseText(entry.name).split(" ").filter(Boolean));
    const all = new Map<string, number>();
    for (const token of entry.search.split(" ")) {
      if (token.length < 2) continue;
      all.set(token, (all.get(token) ?? 0) + 1);
    }
    docs.set(entry.ref, { name, all });
    for (const token of all.keys()) df.set(token, (df.get(token) ?? 0) + 1);
  }
  cachedIndex = { docs, df };
  return cachedIndex;
}

export type UniversalMatch = {
  entry: UniversalEntry;
  score: number;
  /** The distinctive question terms this row actually covers. */
  matched: string[];
};

const KIND_INTENT: { pattern: RegExp; kinds: UniversalEntry["kind"][] }[] = [
  { pattern: /\bapis?\b|\bendpoint\b/, kinds: ["api"] },
  { pattern: /\bsdks?\b/, kinds: ["sdk"] },
  { pattern: /\bservi[cç]os?\b|\bservices?\b|\bhosting\b|\bdeploy\b/, kinds: ["service"] },
  { pattern: /\bcomunidades?\b|\bcommunities\b|\bforum\b|\bdiscord\b/, kinds: ["community"] },
  { pattern: /\bideias?\b|\bideas?\b|\bprojetos?\b|\bprojects?\b/, kinds: ["idea"] },
  { pattern: /\bpacotes?\b|\bpackages?\b|\bbibliotecas?\b|\blibraries\b/, kinds: ["package"] },
  { pattern: /\breposit[oó]rios?\b|\brepos?\b|\bopen source\b/, kinds: ["repo"] },
  { pattern: /\bdocumenta[cç][aã]o\b|\bdocs?\b|\bdocumentation\b/, kinds: ["doc"] },
];

/**
 * Rank universal entries. Returns the distinctive terms each row matched, so a
 * card can say why it appears instead of showing an unexplained list.
 */
export function universalPicksDetailed(question: string, limit = 5): UniversalMatch[] {
  // A sentence ends with a full stop: "React." must be the term "react", not
  // a token that only matches a literal dot in the index.
  const tokens = Array.from(
    new Set(questionTokens(correctTypos(question)).map((token) => token.replace(/\.+$/, ""))),
  ).filter((token) => token.length >= 3 && !FUNCTION_WORDS.has(token));
  if (tokens.length === 0) return [];

  const { docs, df } = buildIndex();
  const total = docs.size;
  const idf = (token: string) => Math.log(1 + total / ((df.get(token) ?? 0) + 0.5));
  // A term seen in most rows describes the dataset, not the request.
  const distinctive = new Set(
    tokens.filter(
      (token) => !GENERIC.has(token) && (df.get(token) ?? 0) <= Math.max(6, total * 0.08),
    ),
  );
  const understanding = understandQuestion(question);
  const requestedKinds = new Set(
    KIND_INTENT.filter((entry) => entry.pattern.test(normaliseText(question))).flatMap(
      (entry) => entry.kinds,
    ),
  );
  const wantsFree = understanding.constraints.includes("free");
  const wantsNoCard = understanding.constraints.includes("no-card");

  const scored: UniversalMatch[] = [];
  for (const entry of UNIVERSAL_ENTRIES) {
    const doc = docs.get(entry.ref);
    if (!doc) continue;
    let score = 0;
    const matched: string[] = [];
    for (const token of tokens) {
      const generic = GENERIC.has(token);
      const inName = doc.name.has(token);
      const inSearch = doc.all.has(token);
      if (!inName && !inSearch) continue;
      // A topic written in the description still answers the request; a lower
      // weight than the name is right, but not so low that a project titled
      // "Weather Dashboard" beats the weather API itself.
      let weight = inName ? 6 : 3.2;
      if (generic) weight *= 0.2;
      // A term the whole dataset shares distinguishes nothing; it still adds a
      // small amount so a language request can order equally relevant rows.
      score += weight * idf(token);
      if (!generic && distinctive.has(token)) {
        score += 2.5 * idf(token);
        matched.push(token);
      }
    }

    // The subject must be present. A row that only matches "python" or "api"
    // is not an answer to "weather API and a Python SDK".
    if (distinctive.size > 0 && matched.length === 0) continue;

    // An explicit kind is a requirement, not a preference: "weather API" must
    // rank the API above a dashboard project that shares the word "dashboard".
    if (requestedKinds.has(entry.kind)) score += 8;

    if (wantsFree || wantsNoCard) {
      const pricing = entry.facts?.pricing;
      if (pricing === "free") score += 2.5;
      else if (pricing === "freemium") score += 0.8;
      else if (pricing === "paid") score -= 5;
      if (wantsNoCard && entry.facts?.card) {
        if (entry.facts.card === "no") score += 3;
        else if (entry.facts.card === "unknown") score -= 1.5;
        else if (entry.facts.card === "yes") score -= 6;
      }
    }

    if (score <= 0) continue;
    scored.push({ entry, score, matched: matched.slice(0, 3) });
  }

  // A constraint-only question ("free APIs without a credit card") has no
  // distinctive topic token: every API row shares the words "API" and "free".
  // Returning nothing made the assistant say the catalogue had no such APIs,
  // although the API Hub records the card field. Fall back to the documented
  // rows that satisfy the constraint, and keep the order deterministic.
  if (scored.length === 0 && requestedKinds.has("api") && (wantsNoCard || wantsFree)) {
    const fallback = UNIVERSAL_ENTRIES.filter(
      (entry) =>
        entry.kind === "api" &&
        (!wantsNoCard || entry.facts?.card === "no") &&
        (!wantsFree || entry.facts?.pricing === "free" || entry.facts?.pricing === "freemium"),
    ).sort((a, b) => {
      const price = (entry: UniversalEntry) => (entry.facts?.pricing === "free" ? 0 : 1);
      return price(a) - price(b) || a.name.localeCompare(b.name);
    });
    return fallback.slice(0, limit).map((entry) => ({ entry, score: 0, matched: [] }));
  }

  const sorted = scored.sort(
    (a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name),
  );

  // Diversity: four SDKs from one vendor must not fill the answer when the
  // question asked for a mix of API, SDK and documentation.
  const perKind = new Map<string, number>();
  const diverse: UniversalMatch[] = [];
  const overflow: UniversalMatch[] = [];
  for (const row of sorted) {
    const count = perKind.get(row.entry.kind) ?? 0;
    if (count < 2) {
      perKind.set(row.entry.kind, count + 1);
      diverse.push(row);
    } else {
      overflow.push(row);
    }
  }
  return [...diverse, ...overflow].slice(0, limit);
}

/** Backwards-compatible list used by the prompt and the chat route. */
export function universalPicks(question: string, limit = 5): UniversalEntry[] {
  return universalPicksDetailed(question, limit).map((match) => match.entry);
}

const KIND_LABEL = {
  api: { pt: "API", en: "API" },
  sdk: { pt: "SDK", en: "SDK" },
  service: { pt: "Serviço", en: "Service" },
  community: { pt: "Comunidade", en: "Community" },
  idea: { pt: "Ideia de projeto", en: "Project idea" },
  feed: { pt: "Novidade", en: "Update" },
  package: { pt: "Pacote", en: "Package" },
  repo: { pt: "Open source", en: "Open source" },
  challenge: { pt: "Desafio", en: "Challenge" },
  career: { pt: "Carreira", en: "Career" },
  doc: { pt: "Documentação", en: "Documentation" },
} as const;

/** The prompt block: label, href, meta and one original sentence per entry. */
export function universalPromptBlock(
  entries: UniversalEntry[],
  locale: "pt" | "en",
): string {
  if (entries.length === 0) return "";
  const en = locale === "en";
  return entries
    .map((entry, index) => {
      const description = en ? entry.descriptionEn : entry.descriptionPt;
      const meta = en ? entry.metaEn : entry.metaPt;
      const facts = entry.facts
        ? en
          ? `\n   documented: card ${entry.facts.card ?? "unknown"} · price ${entry.facts.pricing ?? "unknown"}`
          : `\n   documentado: cartão ${entry.facts.card ?? "desconhecido"} · preço ${entry.facts.pricing ?? "desconhecido"}`
        : "";
      return `${index + 1}. [${KIND_LABEL[entry.kind][locale]}] ${entry.name} — ${entry.href}\n   ${meta}\n   ${description}${facts}`;
    })
    .join("\n");
}
