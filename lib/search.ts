import { RESOURCES } from "@/lib/catalog";
import { isBeginnerQuestion } from "@/lib/beginner";
import { PROMOTED_SLUGS } from "@/lib/skill-curation";
import type { LicenseGroup, Platform, PricingModel, Resource, SortKey } from "@/lib/types";

export type Query = {
  q: string;
  group?: string;
  category?: string;
  pricing: string[];
  license: string[];
  platform: string[];
  tag: string[];
  feature: string[];
  compat: string[];
  sort: SortKey;
  page: number;
  perPage: number;
};

export const EMPTY_QUERY: Query = {
  q: "",
  pricing: [],
  license: [],
  platform: [],
  tag: [],
  feature: [],
  compat: [],
  sort: "relevance",
  page: 1,
  perPage: 24,
};

export function normaliseText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Intent synonyms so "grátis", "free", "sem custo" and "open source" behave. */
const SYNONYMS: Record<string, string[]> = {
  gratis: ["free", "gratuito", "freemium", "open"],
  gratuito: ["free", "gratuito", "open"],
  free: ["free", "gratuito", "open"],
  opensource: ["open-source", "open", "mit", "apache"],
  "open-source": ["open", "source", "license"],
  ia: ["ai", "inteligencia", "artificial", "modelo"],
  ai: ["ai", "inteligencia", "modelo"],
  agente: ["agent", "agentes", "cli"],
  ide: ["ide", "editor"],
  editor: ["editor", "ide"],
  vidro: ["glass", "glassmorphism", "liquid-glass"],
  glass: ["glass", "glassmorphism", "liquid-glass"],
  terminal: ["terminal", "cli", "shell"],
  base: ["database", "dados", "sql"],
  dados: ["data", "database", "dados"],
  design: ["design", "ui", "visual"],
  icones: ["icons", "icones"],
  fonte: ["font", "fonts", "tipografia"],
  fontes: ["fonts", "tipografia"],
  cor: ["color", "cores", "palette"],
  cores: ["colors", "palette", "paleta"],
  gratisemcusto: ["free"],
  hospedagem: ["hosting", "deploy", "cloud"],
  alojamento: ["hosting", "deploy"],
  testar: ["testing", "testes"],
  testes: ["testing", "testes"],
  seguranca: ["security", "privacy", "privacidade"],
  ciberseguranca: ["security", "cybersecurity", "seguranca"],
  privacidade: ["privacy", "privacidade"],
  pentest: ["pentesting", "security", "ethical-hacking"],
  phishing: ["phishing", "social-engineering", "email"],
  forense: ["forensics", "forense", "incident"],
  malware: ["malware", "analysis", "yara"],
  antivirus: ["malware", "yara", "detection", "clamav"],
  ctf: ["ctf", "labs", "challenges"],
  laboratorio: ["labs", "ctf", "practice"],
  osint: ["osint", "research", "investigation"],
  criptografia: ["cryptography", "crypto", "encryption"],
  redes: ["network", "networking", "wireshark"],
  inversa: ["reverse-engineering", "ghidra", "binary"],
  binario: ["reverse-engineering", "ghidra", "binary"],
  "engenharia-inversa": ["reverse-engineering", "ghidra", "binary"],
  animacao: ["animation", "motion", "creative", "code"],
  motion: ["animation", "motion", "creative"],
  efeitos: ["effects", "shader", "particles", "3d"],
  api: ["api", "endpoint", "rest", "graphql"],
  apis: ["api", "apis", "endpoint", "rest", "graphql"],
  codex: ["codex", "agent", "ai"],
  claude: ["claude", "agent", "ai"],
  estudante: ["student", "estudantes", "education"],
};

function expandToken(token: string): string[] {
  const direct = SYNONYMS[token];
  if (direct) return [token, ...direct];
  return [token];
}

/**
 * Words that carry no search signal. "Quero criar um antivírus para Windows"
 * must search for antivirus and Windows, not for the sentence.
 */
const STOPWORDS = new Set([
  "a", "o", "as", "os", "um", "uma", "uns", "umas", "de", "do", "da", "dos", "das",
  "para", "por", "com", "sem", "e", "ou", "que", "quero", "queria", "gostaria", "preciso",
  "criar", "fazer", "construir", "montar", "ter", "usar", "utilizar", "meu", "minha",
  "the", "an", "to", "for", "with", "and", "or", "of", "in", "on", "i", "want", "need",
  "build", "make", "create", "my", "me", "is", "are", "it", "this", "that", "how", "what",
]);

/**
 * A constraint is a condition on the result, not a request for a component.
 * "No credit card" must never become a search for Card components.
 */
const CONSTRAINTS: { phrase: string; id: "no-card" | "free" }[] = [
  { phrase: "sem cartao de credito", id: "no-card" },
  { phrase: "no credit card required", id: "no-card" },
  { phrase: "no credit card", id: "no-card" },
  { phrase: "sem cartao", id: "no-card" },
  { phrase: "no card", id: "no-card" },
  { phrase: "sem pagar", id: "free" },
  { phrase: "sem custos", id: "free" },
];

const EXTRA_SYNONYMS: Record<string, string[]> = {
  liquid: ["liquid", "glass", "glassmorphism", "liquid-glass"],
  glassmorphism: ["glass", "glassmorphism", "liquid-glass"],
  jogo: ["game", "godot", "unity", "engine"],
  website: ["website", "site", "web", "frontend", "landing"],
  site: ["site", "website", "web", "frontend"],
  skills: ["skill", "skills", "agent", "claude"],
};

function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, index) => index);
  for (let column = 1; column <= b.length; column += 1) {
    let previous = rows[0]!;
    rows[0] = column;
    for (let row = 1; row <= a.length; row += 1) {
      const saved = rows[row]!;
      rows[row] = Math.min(rows[row]! + 1, rows[row - 1]! + 1, previous + (a[row - 1] === b[column - 1] ? 0 : 1));
      previous = saved;
    }
  }
  return rows[a.length]!;
}

/** A typo becomes the closest real term; an unknown word stays unknown. */
function correctToken(token: string): string {
  if (token.length < 4) return token;
  if (SYNONYMS[token] || EXTRA_SYNONYMS[token] || VOCAB.includes(token)) return token;
  // Short words carry too little signal: at five letters, "clima" is one edit
  // away from "clion", and correcting a valid word is worse than missing a
  // typo. Only longer tokens get the wider tolerance.
  const tolerance = token.length <= 5 ? 1 : 2;
  let best = token;
  let bestDistance = tolerance + 1;
  for (const word of VOCAB) {
    if (Math.abs(word.length - token.length) > tolerance) continue;
    const distance = editDistance(token, word);
    if (distance < bestDistance) {
      best = word;
      bestDistance = distance;
    }
  }
  return bestDistance <= tolerance ? best : token;
}

export type SearchIntent = {
  /** The sentence without stopwords and without constraints. */
  text: string;
  terms: string[];
  constraints: ("no-card" | "free")[];
  /** True when a typo was corrected, so the UI can say what it searched for. */
  corrected: boolean;
};

export function parseIntent(input: string): SearchIntent {
  let text = ` ${normaliseText(input)} `;
  const constraints: ("no-card" | "free")[] = [];
  for (const constraint of CONSTRAINTS) {
    const needle = ` ${constraint.phrase} `;
    if (text.includes(needle)) {
      text = text.replaceAll(needle, " ");
      if (!constraints.includes(constraint.id)) constraints.push(constraint.id);
    }
  }
  const raw = text.split(" ").filter(Boolean).filter((token) => !STOPWORDS.has(token));
  const terms: string[] = [];
  let corrected = false;
  for (const token of raw) {
    const fixed = correctToken(token);
    if (fixed !== token) corrected = true;
    if (!terms.includes(fixed)) terms.push(fixed);
  }
  if (raw.some((token) => ["free", "gratis", "gratuito", "gratuita", "gratuitos", "gratuitas"].includes(token)) && !constraints.includes("free")) {
    constraints.push("free");
  }
  if (constraints.includes("free") && !terms.includes("free")) terms.push("free");
  return { text: terms.join(" "), terms, constraints, corrected };
}

type SearchDoc = {
  resource: Resource;
  name: string;
  summary: string;
  tags: string;
  category: string;
  compat: string;
  extra: string;
};

const DOCS: SearchDoc[] = RESOURCES.map((r) => ({
  resource: r,
  name: normaliseText(`${r.name} ${(r.aliases ?? []).join(" ")}`),
  summary: normaliseText(`${r.summary} ${r.notes ?? ""}`),
  tags: normaliseText(r.tags.join(" ")),
  category: normaliseText(r.category.replace(/\//g, " ")),
  compat: normaliseText(r.compatibility.join(" ")),
  extra: normaliseText(`${r.license} ${r.pricing} ${r.platforms.join(" ")} ${r.sources.join(" ")}`),
}));

/** Vocabulary for typo tolerance, built once from the real records. */
const VOCAB = (() => {
  const set = new Set<string>();
  for (const doc of DOCS) {
    for (const word of `${doc.name} ${doc.tags}`.split(" ")) {
      if (word.length >= 4) set.add(word);
    }
  }
  for (const key of [...Object.keys(SYNONYMS), ...Object.keys(EXTRA_SYNONYMS)]) {
    if (key.length >= 4) set.add(key);
    for (const value of [...(SYNONYMS[key] ?? []), ...(EXTRA_SYNONYMS[key] ?? [])]) {
      if (value.length >= 4) set.add(value);
    }
  }
  return [...set];
})();

/** A platform narrows a search; it does not define the topic. */
const PLATFORM_TERMS = new Set(["windows", "mac", "macos", "linux", "android", "ios", "web", "mobile", "desktop"]);

const DF_CACHE = new Map<string, number>();
const PROMOTED = new Set(PROMOTED_SLUGS);

/** How many records contain a term. A common word must weigh less than a rare one. */
function documentFrequency(token: string): number {
  const cached = DF_CACHE.get(token);
  if (cached !== undefined) return cached;
  const variants = [...expandToken(token), ...(EXTRA_SYNONYMS[token] ?? [])];
  let count = 0;
  for (const doc of DOCS) {
    const all = `${doc.name} ${doc.summary} ${doc.tags} ${doc.category} ${doc.compat} ${doc.extra}`;
    if (variants.some((variant) => all.includes(variant))) count += 1;
  }
  DF_CACHE.set(token, count);
  return count;
}

export function scoreResource(doc: SearchDoc, tokens: string[]): number {
  let score = 0;
  let matched = 0;
  for (const token of tokens) {
    const variants = [...expandToken(token), ...(EXTRA_SYNONYMS[token] ?? [])];
    const weight = PLATFORM_TERMS.has(token) ? 0.4 : 1;
    const idf = Math.max(0.35, Math.log(1 + DOCS.length / Math.max(1, documentFrequency(token))) / 4);
    let tokenScore = 0;
    for (const v of variants) {
      const isPrefix = v === token;
      const nameHit = doc.name.includes(v);
      const trackHit = doc.tags.includes(v);
      const catHit = doc.category.includes(v);
      const compatHit = doc.compat.includes(v);
      const summaryHit = doc.summary.includes(v);
      const extraHit = doc.extra.includes(v);
      if (nameHit) tokenScore = Math.max(tokenScore, nameHit && doc.name.startsWith(v) ? 14 : 10);
      if (trackHit) tokenScore = Math.max(tokenScore, 7);
      if (catHit) tokenScore = Math.max(tokenScore, 5);
      if (compatHit) tokenScore = Math.max(tokenScore, 4);
      if (summaryHit) tokenScore = Math.max(tokenScore, isPrefix ? 3 : 2);
      if (extraHit) tokenScore = Math.max(tokenScore, 1);
    }
    if (tokenScore === 0) continue;
    matched += 1;
    score += Math.round(tokenScore * weight * idf);
  }
  if (matched === 0) return 0;
  // A long sentence rarely matches every word. Require half of the terms, or
  // two real matches, so one distinctive word can lead without turning three
  // unrelated words into results.
  const coverage = matched / tokens.length;
  if (coverage < 0.5 && matched < 2) return 0;
  return score + matched * 2;
}

export function filterResources(resources: Resource[], query: Query): Resource[] {
  return resources.filter((r) => {
    if (query.category) {
      if (r.category !== query.category) return false;
    } else if (query.group) {
      if (!r.category.startsWith(`${query.group}/`)) return false;
    }
    if (query.pricing.length && !query.pricing.includes(r.pricing)) return false;
    if (query.license.length && !query.license.includes(r.licenseGroup)) return false;
    if (query.platform.length && !query.platform.some((p) => r.platforms.includes(p as Platform))) return false;
    if (query.tag.length && !query.tag.some((t) => r.tags.includes(t))) return false;
    if (query.feature.length && !query.feature.every((f) => r.tags.includes(f))) return false;
    if (query.compat.length && !query.compat.some((c) => r.compatibility.includes(c))) return false;
    return true;
  });
}

export function sortResources(resources: Resource[], sort: SortKey, scores?: Map<string, number>): Resource[] {
  const list = [...resources];
  switch (sort) {
    case "name":
      return list.sort((a, b) => a.name.localeCompare(b.name, "pt"));
    case "verified":
      return list.sort((a, b) => b.verifiedAt.localeCompare(a.verifiedAt) || a.name.localeCompare(b.name));
    case "added":
      return list.sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || a.name.localeCompare(b.name));
    case "relevance":
    default:
      if (scores) {
        return list.sort((a, b) => (scores.get(b.slug) ?? 0) - (scores.get(a.slug) ?? 0) || a.name.localeCompare(b.name, "pt"));
      }
      return list.sort(
        (a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || a.name.localeCompare(b.name, "pt"),
      );
  }
}

export type SearchResult = {
  items: Resource[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
  scores: Map<string, number>;
  /** How the sentence was read: terms, constraints and typo correction. */
  intent: SearchIntent;
};

export function searchResources(query: Query, source: Resource[] = RESOURCES): SearchResult {
  const intent = parseIntent(query.q);
  const tokens = intent.terms;
  let pool = source;
  const scores = new Map<string, number>();

  // A free constraint removes paid-only tools instead of merely labelling them.
  if (tokens.length > 0 && intent.constraints.includes("free")) {
    const affordable = new Set(["free", "freemium", "student", "trial"]);
    pool = pool.filter((r) => affordable.has(r.pricing));
  }

  if (tokens.length > 0) {
    const docBySlug = new Map(DOCS.map((d) => [d.resource.slug, d]));
    // "Skills para Claude Code" asks for skills, not for every page that
    // mentions design. The category is a stated intention, not a guess.
    const spoken = normaliseText(query.q);
    const wantsSkills = /\bskills?\b/.test(spoken) || /\bmcp\b/.test(spoken);
    const wantsDesignSkill = wantsSkills && /\bdesign\b/.test(spoken);
    const wantsApi = /\bapis?\b/.test(spoken);
    const wantsGame = /\b(jogo|jogos|game|games)\b/.test(spoken);
    pool = pool.filter((r) => {
      if (query.tag.length && !query.tag.some((t) => r.tags.includes(t))) return false;
      const doc = docBySlug.get(r.slug);
      if (!doc) return false;
      let s = scoreResource(doc, tokens);
      if (s > 0 && wantsSkills && r.category === "integrations/skills") {
        s += 40;
        if (PROMOTED.has(r.slug)) s += 30;
        if (wantsDesignSkill && r.tags.some((tag) => ["design", "frontend", "ui"].includes(tag))) s += 25;
        // A reviewed design skill answers "skills de design" better than a page
        // that merely repeats the word design in its title.
        if (wantsDesignSkill && PROMOTED.has(r.slug) && r.tags.includes("design")) s += 160;
        // A general skills marketplace is not a design skill. Keep it findable,
        // but below the reviewed rows that actually answer the question.
        if (wantsDesignSkill && !r.tags.some((tag) => ["design", "frontend", "ui"].includes(tag))) s *= 0.35;
      }
      if (s > 0 && wantsApi && r.category === "development/api") s += 25;
      if (s > 0 && wantsGame) {
        if (r.category === "development/gamedev") s += 25;
        if (r.tags.includes("engine")) s += 20;
      }
      if (s > 0) scores.set(r.slug, s);
      return s > 0;
    });
  }

  const filtered = filterResources(pool, query);

  // A beginner query must not surface a threat-analysis reference as a normal
  // result. It stays findable, but below educational and defensive entries.
  if (tokens.length > 0 && isBeginnerQuestion(query.q)) {
    for (const resource of filtered) {
      if (resource.useClass === "threat-analysis" && scores.has(resource.slug)) {
        scores.set(resource.slug, (scores.get(resource.slug) ?? 0) * 0.25);
      }
    }
  }

  const sorted = sortResources(filtered, query.sort, scores);
  const total = sorted.length;
  const perPage = Math.max(1, query.perPage);
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, query.page), pages);
  const items = sorted.slice((page - 1) * perPage, page * perPage);

  return { items, total, page, perPage, pages, scores, intent };
}

export function suggestionsFor(q: string, limit = 6): Resource[] {
  const tokens = parseIntent(q).terms;
  if (tokens.length === 0) return [];
  const scored: { r: Resource; s: number }[] = [];
  for (const doc of DOCS) {
    const s = scoreResource(doc, tokens);
    if (s > 0) scored.push({ r: doc.resource, s });
  }
  return scored
    .sort((a, b) => b.s - a.s || a.r.name.localeCompare(b.r.name))
    .slice(0, limit)
    .map((x) => x.r);
}

export const PRICING_VALUES: PricingModel[] = ["free", "freemium", "trial", "paid", "usage", "student", "unknown"];
export const LICENSE_VALUES: LicenseGroup[] = ["open", "source-available", "proprietary", "unknown"];
