/**
 * Retrieval for the assistant.
 *
 * Ranking lives in `lib/recommend.ts` (BM25 + intent + profile). This module
 * keeps the question-specific behaviour: tokenisation for the prompt, category
 * hints for questions the text alone does not cover, and a safe fallback so the
 * model never receives an empty catalogue.
 */

import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { normaliseText } from "@/lib/search";
import { recommendForQuestion } from "@/lib/recommend";
import { isBeginnerQuestion } from "@/lib/beginner";
import type { Resource } from "@/lib/types";

const STOPWORDS = new Set([
  "a", "à", "às", "ao", "aos", "as", "o", "os", "um", "uma", "uns", "umas",
  "de", "da", "das", "do", "dos", "dum", "duma", "em", "na", "nas", "no", "nos",
  "num", "numa", "nums", "numas", "pelo", "pela", "pelos", "pelas", "cada",
  "tambem", "também", "tudo", "todos", "todas", "parte", "coisa", "coisas",
  "e", "ou", "que", "qual", "quais", "quando", "onde", "como", "porque", "porquê",
  "para", "pra", "por", "com", "sem", "sobre", "entre", "até", "mais", "menos",
  "meu", "minha", "meus", "minhas", "teu", "tua", "seu", "sua",
  "é", "são", "ser", "está", "estão", "estou", "estar", "foi", "era",
  "tenho", "tens", "tem", "ter", "quero", "queres", "quer", "preciso", "precisa",
  "posso", "podes", "pode", "devo", "deve", "recomendas", "recomenda", "recomendar",
  "ajuda", "ajudar", "fazer", "faço", "faz", "usar", "uso", "usando",
  "primeiro", "depois", "melhor", "boas", "boa", "bom", "novo", "nova",
  "the", "and", "for", "with", "what", "how", "why", "should", "can", "you",
]);

const CATEGORY_HINTS: { pattern: RegExp; category: string }[] = [
  { pattern: /\bskills?\b|\bagentes?\b|\bagents?\b/i, category: "integrations/skills" },
  { pattern: /antiv[ií]rus|malware|yara|dete[cç][aã]o de (amea|malware)|malware detection/i, category: "security/malware-analysis" },
  { pattern: /seguran[cç]a de api|api security|endpoint security|graphql security/i, category: "security/api-security" },
  { pattern: /\bapis?\b|endpoint|\brest\b|graphql/i, category: "development/api" },
  { pattern: /base de dados|banco de dados|database|postgres|sqlite|supabase|mysql|mongodb/i, category: "development/databases" },
  { pattern: /hospedar|hosting|publicar|deploy|vercel|netlify|cloud|servidor/i, category: "development/cloud" },
  { pattern: /mobile|\bios\b|android|react native|expo|flutter/i, category: "development/mobile" },
  { pattern: /jogo|game|godot|unity|pixel art/i, category: "development/gamedev" },
  { pattern: /tipografia|typeface|fontes?|fonts?|pairing/i, category: "design/typography" },
  { pattern: /contraste|contrast|cores?|colors?|paleta|palette/i, category: "design/colors" },
  { pattern: /open source|contribui|pull request|\bgit\b|github/i, category: "development/git" },
  { pattern: /javascript|typescript|\bjs\b|\bts\b|node\.?js/i, category: "development/languages" },
  { pattern: /aplica[cç][oõ]es? web|seguran[cç]a web|web security|owasp/i, category: "security/web-security" },
  { pattern: /laborat[oó]rios?|\blabs?\b|\bctf\b/i, category: "security/ctf-labs" },
  { pattern: /anima[cç][aã]o|animation|motion|creative coding/i, category: "design/animation" },
  { pattern: /efeitos?|effects|shader|part[ií]culas?/i, category: "design/effects" },
  { pattern: /\bmcps?\b/i, category: "integrations/mcp" },
  { pattern: /\bplugins?\b/i, category: "integrations/plugins" },
  { pattern: /\bextens(ão|ões|ao|oes|ion|ions)\b/i, category: "integrations/extensions" },
  { pattern: /liquid\s?glass|vidro|glassmorph|refra[cç][aã]o/i, category: "design/effects" },
  { pattern: /\bpython\b|\bc#\b|\bcsharp\b|\.net\b/i, category: "development/languages" },
  { pattern: /\bprompts?\b/i, category: "ai/prompts" },
  { pattern: /\bclaude\b|\bcodex\b|agente de c[oó]digo/i, category: "ai/agents" },
  { pattern: /pentest|hacking|ethical\s*hack|red\s*team|blue\s*team/i, category: "security/ethical-hacking" },
  { pattern: /phishing|engenharia\s*social|social\s*engineer/i, category: "security/social-engineering" },
  { pattern: /forense|forensic|resposta\s*a\s*incidentes/i, category: "security/forensics" },
  { pattern: /malware|an[aá]lise\s*de\s*v[ií]rus/i, category: "security/malware-analysis" },
  { pattern: /engenharia\s*inversa|reverse\s*engineer|bin[aá]rio/i, category: "security/reverse-engineering" },
  { pattern: /\bosint\b|investiga[cç][aã]o\s*de\s*fontes/i, category: "security/osint" },
  { pattern: /devsecops|sast|seguran[cç]a\s*no\s*pipeline/i, category: "security/devsecops" },
  { pattern: /\bctf\b|laborat[oó]rio\s*de\s*seguran[cç]a/i, category: "security/ctf-labs" },
  { pattern: /criptografia|cryptograph|hashing|tls/i, category: "security/cryptography" },
  { pattern: /privacidade|privacy|anonimato/i, category: "security/privacy" },
  { pattern: /redes|network|wireshark|tr[aá]fego/i, category: "security/network-security" },
  { pattern: /\bsaas\b|subscri[cç][aã]o|multi-?tenant|fatura[cç][aã]o|billing/i, category: "development/cloud" },
  { pattern: /\bsaas\b|subscri[cç][aã]o|multi-?tenant|fatura[cç][aã]o|billing/i, category: "development/frameworks" },
];

/** Meaningful tokens of a question, in order, without stopwords or noise. */
export function questionTokens(question: string): string[] {
  return normaliseText(question)
    .split(" ")
    .filter((token) => token.length > 1 && !/^\d+$/.test(token) && !STOPWORDS.has(token))
    .slice(0, 16);
}

export function retrieveForQuestion(
  question: string,
  {
    freeOnly = false,
    os,
    limit = 8,
    level,
  }: { freeOnly?: boolean; os?: string; limit?: number; level?: "guided" | "direct" } = {},
): Resource[] {
  // "Free" means usable without paying: a temporary trial and a paid-per-use
  // plan are not free. Freemium and student plans have a real no-cost route.
  const freePricing = new Set(["free", "freemium", "student"]);
  const allowed = (resource: Resource) =>
    (!freeOnly || freePricing.has(resource.pricing)) && resource.useClass !== "threat-analysis";
  const picked: Resource[] = [];
  const seen = new Set<string>();
  const add = (resource: Resource | undefined) => {
    if (!resource || seen.has(resource.slug) || !allowed(resource) || picked.length >= limit) return;
    seen.add(resource.slug);
    picked.push(resource);
  };
  const beginner = level === "guided" || isBeginnerQuestion(question);

  for (const recommendation of recommendForQuestion(question, {
    freeOnly,
    os,
    limit,
    beginner,
    // Threat-analysis references stay in the catalogue, never in an answer that
    // reads like a practical recommendation.
    excludeUseClasses: ["threat-analysis", "research-case"],
  })) {
    add(recommendation.resource);
  }

  // A question can name a category ("skills", "API", "fonts") that the lexical
  // score covers thinly. If the budget is full, a hint replaces the weakest tail
  // entry instead of being dropped; otherwise the hint would only work for
  // questions that already retrieved fewer than eight rows.
  const hintedCategories = new Set<string>();
  for (const hint of CATEGORY_HINTS) {
    if (!hint.pattern.test(question)) continue;
    if (!hintedCategories.has(hint.category)) {
      hintedCategories.add(hint.category);
      const candidates = RESOURCES.filter((r) => r.category === hint.category && allowed(r)).sort(
        (a, b) =>
          Number(b.featured ?? false) - Number(a.featured ?? false) ||
          a.name.localeCompare(b.name),
      );
      for (const candidate of candidates) {
        if (seen.has(candidate.slug)) break;
        if (picked.length < limit) {
          add(candidate);
          continue;
        }
        if (picked.some((resource) => resource.category === hint.category)) continue;
        const replaceAt = picked.length - 1;
        if (replaceAt < 0) break;
        picked[replaceAt] = candidate;
        seen.add(candidate.slug);
        break;
      }
    }
  }

  // A security question must not be answered only with, say, model providers
  // because the word "API" matched their names. Anchor the answer in at least
  // one recommended security resource, then keep the original order.
  const securityQuestion = /seguran[cç]a|security|ciberseguran[cç]a|cybersecurity|hacking|owasp|proteger|vulnerab|autentica/i.test(question);
  if (securityQuestion && !picked.some((resource) => resource.category.startsWith("security/"))) {
    const anchors = ["owasp-asvs", "portswigger-web-security-academy", "owasp-cheat-sheet-series", "tryhackme"]
      .map((slug) => RESOURCE_BY_SLUG.get(slug))
      .filter((resource): resource is Resource => resource !== undefined && allowed(resource));
    const merged = [...anchors, ...picked.filter((resource) => !anchors.some((anchor) => anchor.slug === resource.slug))];
    return merged.slice(0, limit);
  }

  // A SaaS request is a product-architecture question, not a security one. If
  // lexical ranking drifted into unrelated tools, anchor the answer in the
  // database, framework and payment rows the question actually needs.
  const saasQuestion = /\bsaas\b|subscri[cç][aã]o|multi-?tenant|fatura[cç][aã]o|billing/i.test(question);
  if (
    saasQuestion &&
    !picked.some((resource) =>
      ["development/cloud", "development/frameworks", "development/databases"].includes(resource.category),
    )
  ) {
    const anchors = ["supabase", "next-js", "stripe", "postgresql"]
      .map((slug) => RESOURCE_BY_SLUG.get(slug))
      .filter((resource): resource is Resource => resource !== undefined && allowed(resource));
    if (anchors.length > 0) {
      return [...anchors, ...picked.filter((resource) => !anchors.some((anchor) => anchor.slug === resource.slug))].slice(0, limit);
    }
  }

  if (picked.length === 0) {
    const fallback = securityQuestion
      ? ["owasp-asvs", "portswigger-web-security-academy", "tryhackme", "semgrep-cli", "ghidra"]
      : [];
    fallback.forEach((slug) => add(RESOURCE_BY_SLUG.get(slug)));
    RESOURCES.filter((r) => r.featured && allowed(r)).slice(0, 6).forEach(add);
  }

  return picked;
}

/** The catalogue rows behind a list of slugs, in order, skips unknown. */
export function resourcesForSlugs(slugs: string[]): Resource[] {
  return slugs
    .map((slug) => RESOURCE_BY_SLUG.get(slug))
    .filter((resource): resource is Resource => Boolean(resource));
}
