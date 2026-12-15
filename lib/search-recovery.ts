/**
 * Progressive search recovery.
 *
 * When the exact query returns nothing, this module builds an honest set of
 * next steps from data that already exists: near matches in the catalogue,
 * related categories, curated trails, effects, prompts, goals, styles and the
 * universal library. It never invents a resource and never presents a loose
 * match as an exact result.
 */
import { RESOURCES } from "@/lib/catalog";
import { CATEGORIES } from "@/lib/taxonomy";
import { TRAILS, type Trail } from "@/lib/trails";
import { EFFECT_ENTRIES, type EffectEntry } from "@/lib/effect-atlas";
import { searchEffects } from "@/lib/effect-intents";
import { PROMPTS, type Prompt } from "@/lib/prompts";
import { VISUAL_STYLES, type VisualStyle } from "@/lib/styles";
import {
  LIBRARY_ITEMS,
  libraryHref,
  nameFor as libraryName,
  searchLibrary,
  type LibraryItem,
} from "@/lib/library";
import { goalsForQuery, type Goal } from "@/lib/goals";
import { normaliseText } from "@/lib/search";
import type { Resource } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

export type RecoveryItem = {
  href: string;
  label: string;
  hint: string;
  kind: "resource" | "library" | "category" | "trail" | "effect" | "prompt" | "goal" | "style" | "query";
};

export type RecoveryGroup = {
  id: string;
  title: { pt: string; en: string };
  note: { pt: string; en: string };
  items: RecoveryItem[];
};

export type SearchRecovery = {
  /** True when not even a near match exists in the catalogue. */
  honest: boolean;
  corrected: string | null;
  correctedCount: number;
  groups: RecoveryGroup[];
  reformulations: { pt: string; en: string }[];
};

type Concept = {
  id: string;
  pattern: RegExp;
  categories: string[];
  tags: string[];
  label: { pt: string; en: string };
  reformulation: { pt: string; en: string };
  trails?: string[];
};

/**
 * Concept bridges are editorial mappings from a natural phrase to vocabulary
 * that already exists in the catalogue. Each tag/category is real; the scoring
 * below still requires a matching row.
 */
const CONCEPTS: Concept[] = [
  {
    id: "glass-orb",
    // Whole words only: "zorblaxtron" contains "orb", and a substring match
    // would turn an unknown word into a confident glass/orb suggestion.
    pattern: /bolas? de vidro|glass orb|\borbes?\b|\borbs?\b|\besferas?\b|\bbolhas?\b|liquid glass/,
    categories: ["design/effects", "design/components"],
    tags: ["liquid-glass", "glassmorphism", "orbs", "orb", "3d", "shaders", "particles", "refraction"],
    label: { pt: "Vidro, orbes e refração", en: "Glass, orbs and refraction" },
    reformulation: { pt: "liquid glass com orbes em three.js", en: "liquid glass orbs with three.js" },
    trails: ["liquid-glass-e-3d"],
  },
  {
    id: "futuristic",
    pattern: /futurist|cyberpunk|hologr|interface do futuro|sci-fi|matrix/,
    categories: ["design/effects", "design/inspiration"],
    tags: ["futurism", "cyberpunk", "holographic", "spatial", "3d", "shaders", "motion"],
    label: { pt: "Interfaces futuristas", en: "Futuristic interfaces" },
    reformulation: { pt: "interface futurista com shaders e movimento", en: "futuristic interface with shaders and motion" },
    trails: ["liquid-glass-e-3d"],
  },
  {
    id: "website",
    pattern: /website|site|landing|p[aá]gina|portfolio|portf[oó]lio/,
    categories: ["development/frameworks", "design/inspiration", "design/frontend"],
    tags: ["react", "nextjs", "astro", "tailwind", "css", "portfolio", "landing"],
    label: { pt: "Websites e portfolios", en: "Websites and portfolios" },
    reformulation: { pt: "website com next.js e tailwind", en: "website with next.js and tailwind" },
    trails: ["frontend-primeiro-site", "publicar-projetos"],
  },
  {
    id: "hacking",
    pattern: /hacking|pentest|cibersegur|cybersecurity|seguran[cç]a|ctf|red team|blue team/,
    categories: ["security/ethical-hacking", "security/ctf-labs", "security/blue-team", "knowledge/security"],
    tags: ["security", "labs", "ctf", "defensive", "privacy", "linux", "networking"],
    label: { pt: "Cibersegurança e laboratórios", en: "Cybersecurity and labs" },
    reformulation: { pt: "aprender cibersegurança com laboratórios autorizados", en: "learn cybersecurity with authorised labs" },
    trails: ["seguranca-essencial"],
  },
  {
    id: "video",
    pattern: /v[ií]deo|video|motion|anima[cç][aã]o|editar|edi[cç][aã]o|after effects/,
    categories: ["tools/media", "design/animation"],
    tags: ["video", "editing", "motion", "animation", "ffmpeg", "lottie"],
    label: { pt: "Vídeo e motion graphics", en: "Video and motion graphics" },
    reformulation: { pt: "editar vídeo com motion graphics", en: "edit video with motion graphics" },
  },
  {
    id: "game",
    pattern: /jogo|game|game dev|gamedev|unity|godot|pixel art/,
    categories: ["development/gamedev"],
    tags: ["game", "unity", "godot", "pixel-art", "assets", "physics"],
    label: { pt: "Desenvolvimento de jogos", en: "Game development" },
    reformulation: { pt: "criar um jogo 2d com godot", en: "build a 2d game with godot" },
  },
  {
    id: "ai",
    pattern: /intelig[eê]ncia artificial|\bai\b|agente|agent|prompt|llm|modelo local/,
    categories: ["ai/agents", "ai/prompts", "integrations/mcp", "integrations/skills"],
    tags: ["ai", "agent", "prompt", "mcp", "skills", "llm"],
    label: { pt: "IA, agentes e prompts", en: "AI, agents and prompts" },
    reformulation: { pt: "agente de código com mcp e contexto", en: "coding agent with mcp and context" },
    trails: ["ia-no-editor", "claude-code-e-codex", "mcp-em-pratica"],
  },
  {
    id: "automate",
    pattern: /automat|workflow|script|zapier|n8n|integra[cç][aã]o/,
    categories: ["tools/productivity", "development/devops", "development/cli"],
    tags: ["automation", "workflow", "api", "cli", "self-hosted"],
    label: { pt: "Automação e integrações", en: "Automation and integrations" },
    reformulation: { pt: "automatizar tarefas com n8n e api", en: "automate tasks with n8n and an api" },
  },
  {
    id: "learning",
    pattern: /aprender|learn|curso|course|estudar|study|iniciante|beginner/,
    categories: ["tools/education", "knowledge", "quality/docs"],
    tags: ["learning", "course", "beginner", "education", "documentation"],
    label: { pt: "Aprender e praticar", en: "Learn and practise" },
    reformulation: { pt: "aprender programação com projetos práticos", en: "learn programming with practical projects" },
    trails: ["primeira-semana", "web-html-css-js"],
  },
];

const STOPWORDS = new Set([
  "a", "as", "ao", "aos", "com", "como", "da", "das", "de", "do", "dos", "e", "em", "entre", "era", "essa", "esse", "esta", "este", "eu", "foi", "ha", "isso", "isto", "ja", "mais", "mas", "me", "mesmo", "meu", "minha", "muito", "na", "nas", "no", "nos", "o", "os", "ou", "para", "pela", "pelo", "por", "qual", "que", "quero", "se", "sem", "ser", "seu", "sua", "tem", "um", "uma", "voce", "queria", "criar", "aprender", "usar", "fazer", "the", "and", "for", "with", "want", "build", "learn", "use", "make", "how", "what", "that", "this", "from", "into", "about",
]);

function tokenize(value: string): string[] {
  return normaliseText(value)
    .split(" ")
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}

function haystack(resource: Resource): string {
  return normaliseText(
    `${resource.name} ${resource.summary} ${resource.category} ${resource.tags.join(" ")} ${(resource.aliases ?? []).join(" ")} ${resource.purpose ?? ""}`,
  );
}

function conceptScore(resource: Resource, concept: Concept): number {
  let score = 0;
  for (const category of concept.categories) {
    if (resource.category === category) score += 4;
    else if (resource.category.startsWith(`${category}/`)) score += 2;
  }
  for (const tag of concept.tags) if (resource.tags.includes(tag)) score += 2;
  return score;
}

function libraryScore(item: LibraryItem, concept: Concept): number {
  const tags = item.tags.map((tag) => normaliseText(tag));
  let score = 0;
  for (const tag of concept.tags) if (tags.includes(normaliseText(tag))) score += 2;
  if (concept.pattern.test(normaliseText(item.name))) score += 2;
  return score;
}

function libraryHint(item: LibraryItem, locale: Locale): string {
  return item.kind === "effect"
    ? locale === "pt"
      ? "Efeito com demonstração local"
      : "Effect with a local demo"
    : locale === "pt"
      ? "Componente com demonstração local"
      : "Component with a local demo";
}

function libraryItem(item: LibraryItem, locale: Locale): RecoveryItem {
  return {
    href: libraryHref(item, locale),
    label: libraryName(item, locale),
    hint: libraryHint(item, locale),
    kind: "library",
  };
}

/**
 * Levenshtein distance bounded by `max`, so a long query cannot scan the whole
 * vocabulary without a cheap early exit.
 */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const previous = new Array<number>(b.length + 1);
  const current = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) previous[j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    current[0] = i;
    let rowMin = current[0] ?? 0;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        (previous[j] ?? 0) + 1,
        (current[j - 1] ?? 0) + 1,
        (previous[j - 1] ?? 0) + cost,
      );
      rowMin = Math.min(rowMin, current[j] ?? 0);
    }
    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j += 1) previous[j] = current[j] ?? 0;
  }
  return previous[b.length] ?? max + 1;
}

let vocabulary: string[] | null = null;

function getVocabulary(): string[] {
  if (vocabulary) return vocabulary;
  const words = new Set<string>();
  const add = (value: string) => {
    for (const token of tokenize(value)) {
      if (token.length >= 4 && token.length <= 24) words.add(token);
    }
  };
  for (const resource of RESOURCES) {
    add(resource.name);
    add((resource.aliases ?? []).join(" "));
    add(resource.tags.join(" "));
  }
  for (const category of CATEGORIES) add(`${category.name} ${category.blurb}`);
  for (const trail of TRAILS) add(`${trail.title} ${trail.interests.join(" ")}`);
  vocabulary = [...words];
  return vocabulary;
}

export function correctQuery(input: string): string | null {
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;
  const known = new Set(getVocabulary());
  const vocab = getVocabulary();
  let changed = false;
  const corrected = tokens.map((original) => {
    const token = normaliseText(original);
    if (token.length < 4 || known.has(token)) return original;
    const max = token.length >= 8 ? 2 : 1;
    let best: string | null = null;
    let bestDistance = max + 1;
    for (const candidate of vocab) {
      const d = distance(token, candidate, max);
      if (d < bestDistance || (d === bestDistance && best && candidate.length > best.length)) {
        best = candidate;
        bestDistance = d;
      }
    }
    if (best && bestDistance <= max) {
      changed = true;
      return best;
    }
    return original;
  });
  return changed ? corrected.join(" ") : null;
}

function nearMatches(query: string, limit = 6): Resource[] {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  return RESOURCES.map((resource) => {
    const text = haystack(resource);
    let score = 0;
    for (const token of tokens) if (text.includes(token)) score += 1;
    return { resource, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.resource.name.localeCompare(b.resource.name))
    .slice(0, limit)
    .map((entry) => entry.resource);
}

function categoryMatches(query: string, concepts: Concept[], limit = 4) {
  const tokens = tokenize(query);
  const scored = CATEGORIES.map((category) => {
    const text = normaliseText(`${category.name} ${category.blurb} ${category.group}`);
    let score = 0;
    for (const token of tokens) if (text.includes(token)) score += 1;
    for (const concept of concepts) {
      for (const prefix of concept.categories) {
        if (category.slug === prefix) score += 3;
        else if (category.slug.startsWith(`${prefix}/`)) score += 1;
      }
    }
    return { category, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.category.name.localeCompare(b.category.name))
    .slice(0, limit);
  return scored.map((entry) => entry.category);
}

function trailMatches(query: string, concepts: Concept[], limit = 3): Trail[] {
  const tokens = tokenize(query);
  const curated = new Set(concepts.flatMap((concept) => concept.trails ?? []));
  return TRAILS.map((trail) => {
    const text = normaliseText(`${trail.title} ${trail.summary} ${trail.interests.join(" ")} ${trail.kicker}`);
    let score = 0;
    for (const token of tokens) if (text.includes(token)) score += 1;
    if (curated.has(trail.slug)) score += 3;
    return { trail, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.trail);
}

function promptMatches(query: string, limit = 3): Prompt[] {
  const tokens = tokenize(query);
  return PROMPTS.map((prompt) => {
    const text = normaliseText(
      `${prompt.title} ${prompt.summary} ${prompt.goal} ${prompt.when} ${prompt.skills.map((skill) => skill.name).join(" ")}`,
    );
    let score = 0;
    for (const token of tokens) if (text.includes(token)) score += 1;
    return { prompt, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.prompt.title.localeCompare(b.prompt.title))
    .slice(0, limit)
    .map((entry) => entry.prompt);
}

function styleMatches(query: string, concepts: Concept[], limit = 4): VisualStyle[] {
  const tokens = tokenize(query);
  return VISUAL_STYLES.map((style) => {
    const text = normaliseText(`${style.name} ${style.tagline} ${style.description} ${style.keywords.join(" ")} ${style.traits.join(" ")}`);
    let score = 0;
    for (const token of tokens) if (text.includes(token)) score += 1;
    for (const concept of concepts) {
      if (concept.tags.some((tag) => style.keywords.includes(tag))) score += 1;
    }
    return { style, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.style.name.localeCompare(b.style.name))
    .slice(0, limit)
    .map((entry) => entry.style);
}

function effectMatches(query: string, concepts: Concept[], limit = 4): EffectEntry[] {
  const found = new Map<string, EffectEntry>();
  for (const effect of searchEffects(query, limit)) found.set(effect.id, effect);
  for (const concept of concepts) {
    for (const effect of EFFECT_ENTRIES) {
      if (concept.tags.some((tag) => effect.tags.includes(tag))) found.set(effect.id, effect);
    }
  }
  return [...found.values()].slice(0, limit);
}

export function recoverSearch(input: string, locale: Locale): SearchRecovery {
  const query = input.trim();
  const cleaned = tokenize(query).join(" ");
  const concepts = CONCEPTS.filter((concept) => concept.pattern.test(normaliseText(query)));
  const corrected = correctQuery(query);
  const correctedCount = corrected
    ? RESOURCES.filter((resource) => haystack(resource).includes(normaliseText(corrected))).length
    : 0;

  const groups: RecoveryGroup[] = [];
  const seen = new Set<string>();

  // 1. Concept bridge: real rows whose category/tag vocabulary matches.
  for (const concept of concepts) {
    const resources = RESOURCES.map((resource) => ({ resource, score: conceptScore(resource, concept) }))
      .filter((entry) => entry.score >= 2)
      .sort((a, b) => b.score - a.score || a.resource.name.localeCompare(b.resource.name))
      .slice(0, 5)
      .map((entry) => entry.resource)
      .filter((resource) => !seen.has(resource.slug));
    const library = LIBRARY_ITEMS.map((item) => ({ item, score: libraryScore(item, concept) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((entry) => entry.item)
      .filter((item) => !seen.has(item.id));
    for (const resource of resources) seen.add(resource.slug);
    for (const item of library) seen.add(item.id);
    const items: RecoveryItem[] = [
      ...resources.map((resource) => ({
        href: `/resources/${resource.slug}`,
        label: resource.name,
        hint: resource.summary,
        kind: "resource" as const,
      })),
      ...library.map((item) => libraryItem(item, locale)),
    ];
    if (items.length) {
      groups.push({
        id: `concept-${concept.id}`,
        title: concept.label,
        note: {
          pt: "Recursos do catálogo e da biblioteca que partilham esta técnica ou finalidade.",
          en: "Catalogue and library entries that share this technique or purpose.",
        },
        items: items.slice(0, 6),
      });
    }
  }

  // 2. Lexical near matches. Partial overlap is labelled as such, never as exact.
  const near = nearMatches(cleaned).filter((resource) => !seen.has(resource.slug));
  for (const resource of near) seen.add(resource.slug);
  if (near.length) {
    groups.push({
      id: "near",
      title: { pt: "Correspondências parciais", en: "Partial matches" },
      note: {
        pt: "Partilham algumas palavras com a pesquisa, mas não são uma correspondência exata.",
        en: "They share some words with the query, but they are not an exact match.",
      },
      items: near.map((resource) => ({
        href: `/resources/${resource.slug}`,
        label: resource.name,
        hint: resource.summary,
        kind: "resource" as const,
      })),
    });
  }

  // 3. Library search, if the concept bridge did not already surface it.
  const libraryMatches = searchLibrary(cleaned || query)
    .filter((item) => !seen.has(item.id))
    .slice(0, 4);
  for (const item of libraryMatches) seen.add(item.id);
  if (libraryMatches.length) {
    groups.push({
      id: "library",
      title: { pt: "Na biblioteca universal", en: "In the universal library" },
      note: {
        pt: "Demonstrações locais e recursos visuais que podes abrir sem sair do DevDocX.",
        en: "Local demos and visual resources you can open without leaving DevDocX.",
      },
      items: libraryMatches.map((item) => libraryItem(item, locale)),
    });
  }

  const categories = categoryMatches(cleaned, concepts);
  if (categories.length) {
    groups.push({
      id: "categories",
      title: { pt: "Categorias relacionadas", en: "Related categories" },
      note: {
        pt: "Amplia a pesquisa por uma área em vez de tentar adivinhar a ferramenta certa.",
        en: "Broaden the search by area instead of trying to guess the right tool.",
      },
      items: categories.map((category) => ({
        href: `/explore?category=${encodeURIComponent(category.slug)}`,
        label: category.name,
        hint: category.blurb,
        kind: "category" as const,
      })),
    });
  }

  const trails = trailMatches(cleaned, concepts);
  if (trails.length) {
    groups.push({
      id: "trails",
      title: { pt: "Percursos de aprendizagem", en: "Learning trails" },
      note: {
        pt: "Sequências curadas com recursos que existem no catálogo.",
        en: "Curated sequences using resources that exist in the catalogue.",
      },
      items: trails.map((trail) => ({
        href: `/tutorials/${trail.slug}`,
        label: trail.title,
        hint: trail.summary,
        kind: "trail" as const,
      })),
    });
  }

  const goals = goalsForQuery(query);
  if (goals.length) {
    groups.push({
      id: "goals",
      title: { pt: "Começa pelo objetivo", en: "Start from the outcome" },
      note: {
        pt: "Uma seleção organizada para aquilo que queres construir, não uma lista de nomes.",
        en: "An organised selection for what you want to build, not a list of names.",
      },
      items: goals.map((goal) => ({
        href: `/goals/${goal.id}`,
        label: goal.title[locale],
        hint: goal.summary[locale],
        kind: "goal" as const,
      })),
    });
  }

  const styles = styleMatches(cleaned, concepts);
  if (styles.length) {
    groups.push({
      id: "styles",
      title: { pt: "Estilos visuais", en: "Visual styles" },
      note: {
        pt: "Linguagens visuais com paleta, tipografia, efeitos e referências reais.",
        en: "Visual languages with palette, typography, effects and real references.",
      },
      items: styles.map((style) => ({
        href: `/design/${style.id}`,
        label: style.name,
        hint: style.tagline,
        kind: "style" as const,
      })),
    });
  }

  const effects = effectMatches(cleaned, concepts);
  if (effects.length) {
    groups.push({
      id: "effects",
      title: { pt: "Efeitos para experimentar", en: "Effects to try" },
      note: {
        pt: "Demonstrações locais com controlos, custo gráfico e alternativas estáticas.",
        en: "Local demos with controls, graphics cost and static alternatives.",
      },
      items: effects.map((effect) => ({
        href: `/effects/${effect.id}`,
        label: effect.name,
        hint: effect.summary,
        kind: "effect" as const,
      })),
    });
  }

  const prompts = promptMatches(cleaned);
  if (prompts.length) {
    groups.push({
      id: "prompts",
      title: { pt: "Prompts para adaptar", en: "Prompts to adapt" },
      note: {
        pt: "Instruções verificáveis com variáveis, ferramentas compatíveis e critérios de aceitação.",
        en: "Verifiable instructions with variables, compatible tools and acceptance criteria.",
      },
      items: prompts.map((prompt) => ({
        href: `/prompts/${prompt.slug}`,
        label: prompt.title,
        hint: prompt.summary,
        kind: "prompt" as const,
      })),
    });
  }

  const reformulations = concepts.map((concept) => concept.reformulation);
  if (goals.length && reformulations.length < 3) {
    reformulations.push({
      pt: `começar por ${goals[0]?.title.pt.toLowerCase()}`,
      en: `start with ${goals[0]?.title.en.toLowerCase()}`,
    });
  }

  const hasContent = groups.some((group) => group.id !== "categories" && group.items.length > 0);
  return {
    honest: !hasContent,
    corrected,
    correctedCount,
    groups,
    reformulations: reformulations.slice(0, 4),
  };
}

/** Small helper for the assistant link, kept here so every surface uses the same route. */
export function assistantHref(query: string): string {
  return `/assistant?q=${encodeURIComponent(query)}`;
}
