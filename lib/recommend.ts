/**
 * Local recommendation engine: BM25 over the catalogue plus explicit intent
 * and profile rules. No external service, no embeddings, no hidden ranking.
 *
 * Why not reuse the UI search: that search requires every token to match and
 * ranks by exact fields, which is right for filters and wrong for a sentence.
 * BM25 rewards documents that cover the meaningful terms without requiring all
 * of them, and the rules below add the things the text cannot express — price,
 * operating system, intent and editorial weight.
 */

import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { securityLayer } from "@/lib/security-role";
import { SKILL_REVIEWS } from "@/lib/skill-curation";
import { normaliseText } from "@/lib/search";
import { categoryName } from "@/lib/taxonomy";
import { isBeginnerQuestion } from "@/lib/beginner";
import { understandQuestion } from "@/lib/ai/understand";
import { correctTypos } from "@/lib/ai/typos";
import type { Resource, UseClass } from "@/lib/types";

const STOPWORDS = new Set([
  "a", "à", "às", "ao", "aos", "as", "o", "os", "um", "uma", "uns", "umas",
  "de", "da", "das", "do", "dos", "dum", "duma", "em", "na", "nas", "no", "nos",
  "e", "ou", "que", "qual", "quais", "quando", "onde", "como", "porque", "porquê",
  "para", "pra", "por", "com", "sem", "sobre", "entre", "até", "mais", "menos",
  "meu", "minha", "meus", "minhas", "teu", "tua", "seu", "sua", "isto", "isso",
  "é", "são", "ser", "está", "estão", "estou", "estar", "foi", "era", "ter",
  "tenho", "tens", "tem", "quero", "queres", "quer", "preciso", "precisa",
  "posso", "podes", "pode", "devo", "deve", "recomendas", "recomenda", "recomendar",
  "ajuda", "ajudar", "fazer", "faço", "faz", "usar", "uso", "usando", "algo",
  "algum", "alguma", "coisa", "the", "and", "for", "with", "what", "how", "why",
  "should", "can", "you", "best", "top", "good", "tools", "tool",
]);

function stem(token: string): string {
  return token.length > 4 && token.endsWith("s") ? token.slice(0, -1) : token;
}

/**
 * Portuguese and English inflections of the same idea must land on one token,
 * otherwise "testar" never finds "testes" and "de graça" never finds a free
 * plan. Conservative on purpose: only forms seen in the catalogue and in real
 * questions, never a general-purpose stemmer that merges unrelated words.
 */
const CANONICAL: Record<string, string> = {
  testar: "teste",
  testes: "teste",
  testing: "teste",
  test: "teste",
  tests: "teste",
  debugger: "debug",
  depurar: "debug",
  graca: "gratis",
  gratuito: "gratis",
  gratuita: "gratis",
  gratuitas: "gratis",
  free: "gratis",
  aprender: "aprender",
  aprendizagem: "aprender",
  learning: "aprender",
  learn: "aprender",
  curso: "aprender",
  programacao: "programar",
  programming: "programar",
  interface: "interface",
  interfaces: "interface",

  animacao: "animacao",
  animacoes: "animacao",
  animation: "animacao",
  animations: "animacao",
  database: "database",
  databases: "database",
  sql: "database",
  "c#": "csharp",
  windows: "win",
  macos: "mac",
  deploy: "deploy",
  hosting: "hosting",
  alojamento: "hosting",
  antivirus: "malware",
  antimalware: "malware",
  laboratorio: "lab",
  laboratorios: "lab",
  practica: "lab",
  reversa: "reverse",
  inversa: "reverse",
  binario: "reverse",
  binarios: "reverse",
  motion: "animacao",
  efeitos: "efeito",
  efeito: "efeito",
};

function canonical(token: string): string {
  return CANONICAL[token] ?? token;
}

export function recommendTokens(question: string): string[] {
  return normaliseText(question)
    .split(" ")
    .filter((token) => token.length > 1 && !/^\d+$/.test(token) && !STOPWORDS.has(token))
    .map((token) => canonical(stem(token)))
    .slice(0, 18);
}

const K1 = 1.2;
const B = 0.75;

type Doc = { tf: Map<string, number>; length: number };

function addField(doc: Doc, value: string | undefined, weight: number) {
  if (!value) return;
  for (const raw of normaliseText(value).split(" ")) {
    if (raw.length < 2 || STOPWORDS.has(raw)) continue;
    const token = canonical(stem(raw));
    doc.tf.set(token, (doc.tf.get(token) ?? 0) + weight);
    doc.length += weight;
  }
}

type Index = {
  docs: Map<string, Doc>;
  df: Map<string, number>;
  averageLength: number;
};

let cachedIndex: Index | null = null;

function index(): Index {
  if (cachedIndex) return cachedIndex;
  const docs = new Map<string, Doc>();
  const df = new Map<string, number>();
  let totalLength = 0;

  for (const resource of RESOURCES) {
    const doc: Doc = { tf: new Map(), length: 0 };
    addField(doc, resource.name, 3);
    addField(doc, resource.aliases?.join(" "), 3);
    addField(doc, resource.tags.join(" "), 2);
    addField(doc, resource.category.replace(/\//g, " "), 1.2);
    addField(doc, categoryName(resource.category), 1.2);
    addField(doc, resource.summary, 1);
    addField(doc, resource.compatibility.join(" "), 1);
    addField(doc, resource.platforms.join(" "), 1);
    addField(doc, resource.pros.join(" "), 0.4);
    addField(doc, resource.licenseGroup === "open" ? "open source open-source" : "proprietario", 0.8);
    addField(doc, resource.pricing === "free" ? "gratis gratuito" : resource.pricing === "freemium" ? "freemium plano gratuito" : resource.pricing, 0.8);
    docs.set(resource.slug, doc);
    totalLength += doc.length;
    for (const token of doc.tf.keys()) df.set(token, (df.get(token) ?? 0) + 1);
  }

  cachedIndex = { docs, df, averageLength: totalLength / Math.max(1, docs.size) };
  return cachedIndex;
}

function bm25(tokens: string[]): Map<string, number> {
  const { docs, df, averageLength } = index();
  const scores = new Map<string, number>();
  const total = docs.size;

  for (const [slug, doc] of docs) {
    let score = 0;
    for (const token of tokens) {
      const tf = doc.tf.get(token);
      if (!tf) continue;
      const frequency = df.get(token) ?? 0;
      const idf = Math.log(1 + (total - frequency + 0.5) / (frequency + 0.5));
      score += (idf * (tf * (K1 + 1))) / (tf + K1 * (1 - B + (B * doc.length) / Math.max(1, averageLength)));
    }
    if (score > 0) scores.set(slug, score);
  }
  return scores;
}

export type RecommendOptions = {
  freeOnly?: boolean;
  /** `windows`, `mac` or `linux`; `web` never excludes a resource. */
  os?: string;
  limit?: number;
  /** Categories to prefer, used by the assistant when the question is broad. */
  preferCategories?: string[];
  /** Never offer a threat-analysis or research-only reference as a first tool. */
  beginner?: boolean;
  /** Explicit editorial exclusions, e.g. threat-analysis for the assistant. */
  excludeUseClasses?: UseClass[];
};

export type Recommendation = {
  resource: Resource;
  score: number;
  reasons: string[];
};

type Intent = {
  id: string;
  pattern: RegExp;
  boost: (resource: Resource) => number;
  reason: string;
};

const INTENTS: Intent[] = [
  {
    id: "free",
    pattern: /gratis|gratuito|gratuitas|sem custo|sem pagar|orcamento zero|barato/,
    boost: (resource) =>
      resource.pricing === "free" ? 2.4 : resource.pricing === "freemium" ? 1 : resource.pricing === "paid" ? -6 : -1.5,
    reason: "Sem custo obrigatório",
  },
  {
    id: "open-source",
    pattern: /open source|open-source|codigo aberto|licenca aberta/,
    boost: (resource) => (resource.licenseGroup === "open" ? 2.2 : -2),
    reason: "Open source",
  },
  {
    id: "learn",
    pattern: /iniciante|comecar|comeco|aprender|primeiro|zero|curso|estudar/,
    boost: (resource) =>
      resource.tags.some((tag) => /learn|course|education|beginner/.test(tag)) ||
      /learning/.test(resource.category)
        ? 2.2
        : 0,
    reason: "Feito para aprender",
  },
  {
    id: "design",
    pattern: /design|interface|visual|css|animacao|animacoes|vidro|liquid glass|tipografia/,
    boost: (resource) => (resource.category.startsWith("design") ? 1.8 : 0),
    reason: "Categoria de design",
  },
  {
    id: "ai",
    pattern: /\bia\b|\bai\b|agente|agentes|llm|modelo|claude|codex|cursor|copilot|prompt/,
    boost: (resource) =>
      resource.category.startsWith("ai/") || resource.tags.some((tag) => /ai|agent|llm/.test(tag)) ? 1.6 : 0,
    reason: "Ferramenta de IA",
  },
  {
    id: "testing",
    pattern: /teste|testes|testar|depurar|debug|qa|qualidade/,
    boost: (resource) =>
      resource.category === "development/testing"
        ? 4.5
        : resource.tags.some((tag) => /test|debug|quality|lint/.test(tag))
          ? 1.4
          : 0,
    reason: "Ajuda a testar ou depurar",
  },
  {
    id: "database",
    pattern: /base de dados|bases de dados|banco de dados|sql|postgres|database/,
    boost: (resource) => (resource.category === "development/databases" ? 2 : 0),
    reason: "Base de dados",
  },
  {
    id: "deploy",
    pattern: /publicar|deploy|alojar|alojamento|hosting|producao/,
    boost: (resource) => (resource.category === "development/cloud" ? 2 : 0),
    reason: "Publicação e alojamento",
  },
  {
    id: "editor",
    pattern: /editor|ide|vscode|vs code/,
    boost: (resource) => (resource.category === "development/ide" ? 3.5 : 0),
    reason: "Editor ou IDE",
  },
  {
    id: "terminal",
    pattern: /terminal|cli|linha de comandos/,
    boost: (resource) => (resource.category === "development/terminal" ? 1.8 : 0),
    reason: "Ferramenta de terminal",
  },
  {
    id: "cross-browser",
    pattern: /varios browsers|multi.*browser|cross.browser|end.to.end|\be2e\b/,
    boost: (resource) =>
      resource.category === "development/testing"
        ? 4.5
        : resource.tags.some((tag) => /e2e|browser|playwright|cypress/.test(tag))
          ? 2
          : 0,
    reason: "Testa em browsers reais",
  },
  {
    id: "3d",
    pattern: /\b3d\b|three\.?js|webgl|shader|realidade aumentada/,
    boost: (resource) =>
      resource.tags.some((tag) => /3d|three|webgl|shader|canvas/.test(tag)) ? 2.4 : 0,
    reason: "Trabalha com 3D ou WebGL",
  },
  {
    id: "lightweight",
    pattern: /leve|leveza|portatil fraco|poucos recursos|maquina antiga|computador modesto/,
    boost: (resource) =>
      resource.tags.some((tag) => /light|lightweight|minimal|fast|performance|native/.test(tag)) ? 1.8 : 0,
    reason: "Pensada para máquinas modestas",
  },
  {
    id: "mcp",
    pattern: /\bmcp\b|servidor mcp/,
    boost: (resource) => (resource.category === "integrations/mcp" ? 2.4 : 0),
    reason: "Servidor MCP",
  },
  {
    id: "skills",
    pattern: /\bskills?\b/,
    boost: (resource) => (resource.category === "integrations/skills" ? 2.4 : 0),
    reason: "Skill de agente",
  },
  {
    id: "security",
    pattern: /ciberseguranca|cybersecurity|seguranca|security|hacking|pentest|vulnerabilidade|ameaca|threat/,
    boost: (resource) => (resource.category.startsWith("security/") ? 2.2 : 0),
    reason: "Recurso de segurança",
  },
  {
    id: "defensive",
    pattern: /antivirus|malware|dete[cç][aã]o|detect|defender|proteger|blue team|soc|resposta a incidentes|incident response|yara/,
    boost: (resource) =>
      resource.category === "security/malware-analysis" ||
      resource.category === "security/blue-team"
        ? 2.6
        : resource.category === "security/forensics"
          ? 1.2
          : 0,
    reason: "Trabalho defensivo",
  },
  {
    id: "api-security",
    pattern:
      /(proteger|seguranca|security|autentica|vulnerab|authoriz).*\bapis?\b|\bapis?\b.*(seguranca|security|proteger|autentica|vulnerab)|endpoint.*(auth|segur)|graphql.*security/,
    boost: (resource) =>
      resource.category === "security/api-security"
        ? 5
        : resource.category === "security/web-security"
          ? 2
          : resource.category.startsWith("ai/") || resource.category.startsWith("integrations/")
            ? -8
            : 0,
    reason: "Segurança de APIs",
  },
  {
    id: "labs",
    pattern: /laborat[oó]rios?|\blabs?\b|\bctf\b|praticar|practice/,
    boost: (resource) => (resource.category === "security/ctf-labs" ? 3.2 : 0),
    reason: "Prática em ambiente controlado",
  },
  {
    id: "creative",
    pattern: /animacao|animacoes|animation|motion|creative coding|efeitos|effects|particulas|shader|tipografia cinetica/, 
    boost: (resource) =>
      resource.category === "design/animation" ||
      resource.category === "design/effects" ||
      resource.category === "design/frontend"
        ? 2
        : 0,
    reason: "Criação visual com código",
  },
  {
    id: "coding-agent",
    pattern: /claude code|codex|cursor|copilot|agente de c[oó]digo|coding agent/,
    boost: (resource) => (resource.category === "ai/agents" ? 2.6 : 0),
    reason: "Agente de programação",
  },
];

/**
 * The row that should represent a requested area when the question names the
 * area but not the tool. Editorial, not a popularity claim: each slug is an
 * existing, featured entry of that category. Without this, a request for
 * "primeiros passos" picked C# and Codeberg only because they sort first.
 */
const AREA_PICK: Record<string, string> = {
  "development/ide": "visual-studio-code",
  "development/languages": "python",
  "development/git": "github",
  "development/frameworks": "next-js",
  "development/desktop": "tauri",
  "development/mobile": "react-native",
  "development/databases": "postgresql",
  "development/cloud": "vercel",
  "development/devops": "docker",
  "development/gamedev": "godot",
  "design/frontend": "react",
  "design/effects": "liquid-glass-studio",
  "design/components": "aceternity-ui",
  "design/animation": "framer-motion",
  "design/typography": "modern-font-stacks",
  "design/icons": "lucide-icons",
  "quality/performance": "lighthouse",
  "tools/conversion": "ffmpeg",
  "ai/providers": "openrouter",
  "ai/local": "ollama",
  "ai/agents": "claude-code",
  "ai/prompts": "prompt-engineering-guide",
  "integrations/skills": "skills-comunidade",
  "integrations/mcp": "github-mcp-server",
  "security/web-security": "owasp-asvs",
  "quality/accessibility": "axe-core",
};

const OS_PLATFORM: Record<string, string> = { windows: "win", mac: "mac", macos: "mac", linux: "linux" };

function osReason(os: string | undefined, resource: Resource): string | null {
  if (!os) return null;
  const platform = OS_PLATFORM[os.toLowerCase()];
  if (!platform || !resource.platforms.includes(platform as Resource["platforms"][number])) return null;
  return platform === "win" ? "Corre em Windows" : platform === "mac" ? "Corre em macOS" : "Corre em Linux";
}

/**
 * Rank the catalogue for a sentence. Deterministic: the same question and
 * profile always produce the same list. Returns [] when no meaningful token
 * matches, so the assistant can say it does not know instead of inventing.
 */
export function recommendForQuestion(question: string, options: RecommendOptions = {}): Recommendation[] {
  const negated: string[] = [];
  let prepared = correctTypos(normaliseText(question)).replace(/\b(?:sem|nao)\s+([a-z0-9+#.]+)/g, (_match, term: string) => {
    negated.push(canonical(stem(term)));
    return " ";
  });
  // Multi-word concepts are one idea, not two independent tokens. Without
  // this, "Base UI" answers "base de dados" because both contain "base".
  prepared = prepared
    .replace(/\bbase de dados\b|\bbanco de dados\b/g, "database")
    .replace(/\bopen source\b|\bcodigo aberto\b/g, "open-source")
    .replace(/\binteligencia artificial\b/g, "ia");

  const tokens = recommendTokens(prepared);
  if (tokens.length === 0) return [];
  const limit = options.limit ?? 8;
  const beginner = options.beginner ?? isBeginnerQuestion(question);
  const normalised = prepared;
  const intents = INTENTS.filter((intent) => intent.pattern.test(normalised));
  const skillIntent = /\bskills?\b|agentes?|agents?/.test(normalised);
  // "Design skills" asks for a reviewed design skill, not for the skills
  // marketplace and not for a paid coding agent. The text alone does not say
  // that; the editorial rows and their tags do.
  const designSkillIntent =
    /\bskills?\b/.test(normalised) && /\bdesign\b|\bfrontend\b|\bui\b|\bvisual\b|\binterface\b/.test(normalised);
  const DESIGN_SKILL_SLUGS = new Set([
    "impeccable",
    "impeccable-skill",
    "frontend-design-anthropic",
    "ui-skills-comunidade",
    "platform-design-skills-comunidade",
  ]);
  // Protecting a machine is not the same job as building an antivirus. A
  // protection question must not be answered with terminal emulators or
  // search utilities that only matched the word "Windows".
  const malwareIntent = /antiv[ií]rus|malware|\bv[ií]rus\b|\byara\b|defender|amea[cç]a/.test(normalised);
  const buildIntent = /\bcriar\b|\bconstruir\b|\bdesenvolver\b|\bimplementar\b|\bfazer um\b|\bbuild\b|\bcreate\b|\bdevelop\b/.test(
    normalised,
  );
  // "Protect my API" is API security, not endpoint protection. Only a
  // malware sentence gets the malware answer.
  const protectionOnly = malwareIntent && !buildIntent;
  // Building a scanner is a layered job: a language, an engine, a rule set, a
  // store and an interface. Rows outside those layers (skills that "scan" an
  // app store, generic utilities) are a different request and are not offered.
  const securityBuild = malwareIntent && buildIntent;
  const SECURITY_BUILD_CATEGORIES = new Set([
    "development/languages",
    "development/desktop",
    "development/databases",
    "security/blue-team",
    "security/malware-analysis",
    "security/reverse-engineering",
  ]);
  // A scanner brief names the product, not its parts. The catalogue rows for an
  // engine and a rule set describe malware and detection, so those two known
  // layers join the query. They are not added for other security questions.
  const scoringTokens = securityBuild ? Array.from(new Set([...tokens, "malware", "detection"])) : tokens;
  const scores = bm25(scoringTokens);
  const { df, docs } = index();

  // "An open-source alternative to X": the useful answer is in X's category,
  // not another product of the same brand. Only applies when asked.
  const wantsAlternative = /alternativa|substituto|instead of|em vez de/.test(normalised);
  const anchorCategories = new Set<string>();
  const anchorSlugs = new Set<string>();
  if (wantsAlternative) {
    for (const resource of RESOURCES) {
      const name = normaliseText(resource.name);
      // Only a resource whose full name is the term anchors the relation:
      // "Open WebUI" must not turn "open source" into a product category.
      if (tokens.includes(name)) {
        anchorCategories.add(resource.category);
        anchorSlugs.add(resource.slug);
      }
    }
  }
  const idf = (token: string) => {
    const frequency = df.get(token) ?? 0;
    return Math.log(1 + (docs.size - frequency + 0.5) / (frequency + 0.5));
  };

  const ranked: Recommendation[] = [];
  for (const [slug, base] of scores) {
    const resource = RESOURCE_BY_SLUG.get(slug);
    if (!resource) continue;
    if (resource.useClass && options.excludeUseClasses?.includes(resource.useClass)) continue;
    // A reference kept to understand an attack is not a learning tool. It stays
    // in the catalogue and on its own page, never in a beginner recommendation.
    if (beginner && resource.useClass === "threat-analysis") continue;
    if (protectionOnly) {
      // A protection answer starts with detection and scanning. Offensive or
      // dual-use tooling (exploit kits, proxy tools, debuggers) is a different
      // job and must not appear as a first recommendation.
      const defensiveRow =
        resource.useClass !== "dual-use" &&
        (resource.category === "security/blue-team" ||
          resource.tags.some((tag) => /malware|antivirus|detection|scan|yara|virus|defender/.test(tag)));
      if (!defensiveRow) continue;
    }
    if (securityBuild && !SECURITY_BUILD_CATEGORIES.has(resource.category)) continue;
    // A scanner needs an engine and a rule set to exist at all. The weight says
    // which layer the row belongs to; it does not reorder rows inside a layer.
    const buildLayer = securityBuild ? securityLayer(resource) : null;
    const buildLayerBoost = buildLayer === "engine" ? 2.6 : buildLayer === "rules" ? 2.4 : buildLayer === "language" ? 0.8 : buildLayer === "intel" ? 0.6 : 0;

    let score = base;
    const reasons: string[] = [];

    // A resource named after a term the question uses is more likely to be the
    // subject, not a mention. Weight the bonus by how rare the term is.
    const normalisedName = normaliseText(resource.name);
    const nameTokens = new Set(normalisedName.split(" ").map((token) => canonical(stem(token))));
    const firstWord = canonical(stem(normalisedName.split(" ")[0] ?? ""));
    for (const token of tokens) {
      if (!nameTokens.has(token)) continue;
      // A term that opens the resource's name is its subject, not a mention in
      // a compatibility list. Without this, a common term like "codex" loses to
      // long summaries that repeat it.
      score += (token === firstWord ? 6 : 2) + idf(token);
    }

    // Answer the whole question, not one famous word from it. A resource that
    // matches 1 of 4 terms should not outrank one that matches 3, even when the
    // single term is in its name.
    const doc = docs.get(slug);
    const coverage = tokens.filter((token) => doc?.tf.has(token)).length / tokens.length;
    score *= 0.55 + 0.45 * coverage;

    if (negated.length > 0) {
      const haystack = normaliseText(
        `${resource.name} ${resource.summary} ${resource.tags.join(" ")} ${resource.category}`,
      );
      if (negated.some((term) => term.length > 2 && haystack.includes(term))) score -= 8;
    }

    for (const intent of intents) {
      const boost = intent.boost(resource);
      if (boost === 0) continue;
      score += boost;
      if (boost > 0 && reasons.length < 2) reasons.push(intent.reason);
    }

    if (buildLayerBoost > 0) {
      score += buildLayerBoost;
      if (reasons.length < 2) {
        reasons.push(buildLayer === "engine" ? "Camada: motor de análise" : buildLayer === "rules" ? "Camada: regras de deteção" : buildLayer === "intel" ? "Camada: inteligência externa" : "Camada: linguagem de implementação");
      }
    }

    if (designSkillIntent) {
      const isSkill = resource.category === "integrations/skills";
      const designTags = resource.tags.some((tag) => ["design", "frontend", "ui", "review"].includes(tag));
      if (DESIGN_SKILL_SLUGS.has(resource.slug)) score += 6;
      if (isSkill && designTags) score += 4;
      if (isSkill && !designTags) score -= 4;
      if (resource.category === "ai/agents") score -= 3;
    }

    if (wantsAlternative && anchorCategories.size > 0) {
      const sameCategory = anchorCategories.has(resource.category);
      const isTheBrand =
        anchorSlugs.has(resource.slug) ||
        tokens.some((token) => token.length > 3 && normalisedName.split(" ").includes(token));
      if (isTheBrand) {
        // "An alternative to Figma" is not answered with Figma.
        score -= 20;
      } else if (!sameCategory) {
        // The answer belongs to the same job to be done; a course is not an
        // alternative to a design tool merely because both are open source.
        continue;
      } else if (resource.licenseGroup === "open") {
        score += 5;
        if (reasons.length < 2) reasons.push("Alternativa open source na mesma categoria");
      }
    }

    if (intents.some((intent) => intent.id === "3d")) {
      const has3d = resource.tags.some((tag) => /3d|three|webgl|shader|canvas/.test(tag));
      if (!has3d && resource.category !== "design/effects") score -= 6;
    }

    if (options.freeOnly) {
      if (!["free", "freemium", "student"].includes(resource.pricing)) continue;
      if (resource.pricing === "free") {
        score += 1;
        reasons.unshift("Gratuito");
      } else if (resource.pricing === "freemium") {
        reasons.unshift("Tem plano gratuito");
      }
    }

    const os = osReason(options.os, resource);
    if (os) {
      score += 1;
      if (!reasons.includes(os)) reasons.push(os);
    }

    if (options.preferCategories?.some((category) => resource.category.startsWith(category))) {
      score += 1;
    }

    const review =
      skillIntent && resource.category === "integrations/skills" ? SKILL_REVIEWS[resource.slug] : undefined;
    if (review?.verdict === "promoted") score += 2.4;
    if (review?.editorial) score += 0.8;
    if (review?.official) score += 0.5;
    if (resource.featured) score += 0.6;
    if (resource.maintenance === "active") score += 0.3;
    if (resource.verification === "link-verified" || resource.verification === "published") score += 0.2;

    if (score < 0.8) continue;

    if (reasons.length === 0) {
      const matchedName = normalised.length > 0 && normaliseText(resource.name).includes(tokens[0] ?? "");
      reasons.push(matchedName ? "Nome corresponde à pesquisa" : "Descrição corresponde à pesquisa");
    }
    if (resource.maintenance === "active" && reasons.length < 3) reasons.push("Manutenção ativa");

    ranked.push({ resource, score, reasons: reasons.slice(0, 3) });
  }

  const understanding = understandQuestion(question);

  // A named language is a hard filter for rows that declare a language. A
  // question about a Python SDK must not fall back to a .NET SDK because both
  // contain "SDK". Rows with no language tag (an editor, a database) stay.
  const LANGUAGE_TAGS = new Set([
    "python", "javascript", "typescript", "csharp", "java", "rust", "go",
    "php", "ruby", "swift", "kotlin", "cpp", "dart",
  ]);
  const LANGUAGE_BY_TECH: Record<string, string> = {
    python: "python",
    "c-sharp": "csharp",
    typescript: "typescript",
    javascript: "javascript",
    rust: "rust",
    go: "go",
    swift: "swift",
    kotlin: "kotlin",
    java: "java",
    php: "php",
    ruby: "ruby",
    flutter: "dart",
  };
  const requestedLanguages = new Set(
    understanding.technologies
      .map((technology) => LANGUAGE_BY_TECH[technology.slug])
      .filter(Boolean) as string[],
  );

  const sorted = ranked
    .filter((item) => {
      if (requestedLanguages.size === 0) return true;
      const declared = item.resource.tags
        .map((tag) => normaliseText(tag))
        .filter((tag) => LANGUAGE_TAGS.has(tag));
      return declared.length === 0 || declared.some((tag) => requestedLanguages.has(tag));
    })
    .sort(
      (a, b) => b.score - a.score || a.resource.name.localeCompare(b.resource.name),
    );

  // Named technologies and explicit jobs are anchors, not keywords. A question
  // that says "Codex" must include the Codex row even when a family of review
  // skills repeats the word "code" more often. A question about a first website
  // must include a framework and a frontend reference, not a font stack that
  // happens to contain "stack". Anchors stay in front of the lexical tail.
  const anchors: Recommendation[] = [];
  const anchored = new Set<string>();
  const anchorAllowed = (resource: Resource | undefined): resource is Resource => {
    if (!resource || anchored.has(resource.slug)) return false;
    if (resource.useClass && options.excludeUseClasses?.includes(resource.useClass)) return false;
    if (beginner && resource.useClass === "threat-analysis") return false;
    if (options.freeOnly && !["free", "freemium", "student"].includes(resource.pricing))
      return false;
    return true;
  };

  for (const technology of understanding.technologies) {
    const resource = RESOURCE_BY_SLUG.get(technology.slug);
    if (!anchorAllowed(resource)) continue;
    anchored.add(resource.slug);
    anchors.push({
      resource,
      score: 100 - anchors.length * 0.1,
      reasons: [`Tecnologia mencionada: ${technology.label}`, "Ficha verificada no catálogo"],
    });
  }

  // One row per requested area: the highest-ranked editorial choice, preferring
  // a free option when the question asks for one. Two rows per area would let a
  // single broad word ("design") fill the whole answer.
  const conceptAnchors = understanding.concepts.slice(0, 3);
  for (const concept of conceptAnchors) {
    // A design-skills answer starts with a reviewed design skill, not with a
    // paid coding agent or the general skills marketplace.
    if (designSkillIntent && concept.category === "ai/agents") continue;
    const pickSlug =
      designSkillIntent && concept.category === "integrations/skills"
        ? "impeccable"
        : AREA_PICK[concept.category];
    const preferred = RESOURCE_BY_SLUG.get(pickSlug ?? "");
    if (preferred && anchorAllowed(preferred)) {
      anchored.add(preferred.slug);
      anchors.push({
        resource: preferred,
        score: 90 - anchors.length * 0.1,
        reasons: [`Área do pedido: ${concept.label}`, "Escolha editorial da área"],
      });
      continue;
    }
    const candidates = RESOURCES.filter(
      (resource) =>
        resource.category === concept.category &&
        anchorAllowed(resource) &&
        resource.useClass !== "threat-analysis",
    ).sort((a, b) => {
      const freeA = a.pricing === "free" ? 0 : a.pricing === "freemium" ? 1 : 2;
      const freeB = b.pricing === "free" ? 0 : b.pricing === "freemium" ? 1 : 2;
      if (options.freeOnly || understanding.constraints.includes("free")) {
        if (freeA !== freeB) return freeA - freeB;
      }
      return (
        Number(b.featured ?? false) - Number(a.featured ?? false) ||
        freeA - freeB ||
        a.name.localeCompare(b.name)
      );
    });
    const candidate = candidates[0];
    if (!candidate) continue;
    anchored.add(candidate.slug);
    anchors.push({
      resource: candidate,
      score: 90 - anchors.length * 0.1,
      reasons: [`Área do pedido: ${concept.label}`, "Escolha editorial da área"],
    });
  }

  // A protection question has two clear first answers. Anchor them so a long
  // tail of analysis utilities cannot push the scanner out of the list.
  if (protectionOnly) {
    const shield = ["clamav", "yara", "virustotal"]
      .map((slug) => RESOURCE_BY_SLUG.get(slug))
      .filter(
        (resource): resource is Resource =>
          resource !== undefined &&
          !(resource.useClass && options.excludeUseClasses?.includes(resource.useClass)) &&
          (!beginner || resource.useClass !== "threat-analysis") &&
          (!options.freeOnly || ["free", "freemium", "student"].includes(resource.pricing)),
      )
      .map((resource) => ({
        resource,
        score: 96,
        reasons: ["Proteção defensiva", "Ferramenta de deteção"],
      }));
    anchors.unshift(...shield);
    for (const anchor of shield) anchored.add(anchor.resource.slug);
  }

  // Diversity: a family of near-duplicate entries (Claude Code subagents,
  // plugins, hooks…) must not fill the whole answer. Two per family, then the
  // remaining slots go to the next best resources. Anchors count towards the
  // same cap, otherwise a named product plus its two relatives would fill three
  // slots before the diversity pass even starts.
  const familyCount = new Map<string, number>();
  const family = (item: Recommendation) =>
    normaliseText(item.resource.name).split(" ")[0] ?? item.resource.slug;
  const keptAnchors: Recommendation[] = [];
  for (const anchor of anchors) {
    const key = family(anchor);
    const count = familyCount.get(key) ?? 0;
    if (count >= 2) continue;
    familyCount.set(key, count + 1);
    keptAnchors.push(anchor);
  }
  const diverse: Recommendation[] = [];
  const overflow: Recommendation[] = [];
  for (const item of sorted) {
    const key = family(item);
    const count = familyCount.get(key) ?? 0;
    if (count < 2) {
      familyCount.set(key, count + 1);
      diverse.push(item);
    } else {
      overflow.push(item);
    }
  }

  const remaining = [...diverse, ...overflow].filter((item) => !anchored.has(item.resource.slug));
  // Two catalogue rows can share one product name ("Impeccable" and
  // "Impeccable (skill)"). One answer must not list the same tool twice.
  const seenNames = new Set<string>();
  const unique: Recommendation[] = [];
  for (const item of [...keptAnchors, ...remaining]) {
    const key = normaliseText(item.resource.name).replace(/\s*\([^)]*\)\s*$/, "");
    if (seenNames.has(key)) continue;
    seenNames.add(key);
    unique.push(item);
  }
  return unique.slice(0, limit);
}

/**
 * Price as a fact, never as a guess. `unknown` is returned as unknown: a
 * question that says "sem cartão" must not receive an unknown price presented
 * as confirmed free.
 */
export type PriceStatus = "free" | "free-plan" | "trial" | "paid" | "usage" | "student" | "unknown";

export function priceStatus(resource: Resource): PriceStatus {
  switch (resource.pricing) {
    case "free":
      return "free";
    case "freemium":
      return "free-plan";
    case "trial":
      return "trial";
    case "paid":
      return "paid";
    case "usage":
      return "usage";
    case "student":
      return "student";
    default:
      return "unknown";
  }
}

/** Why a recommendation exists, in one sentence, for cards and evaluations. */
export function recommendationSummary(recommendation: Recommendation): string {
  const details = recommendation.reasons.join(" · ");
  return details ? `${recommendation.resource.name}: ${details}` : recommendation.resource.name;
}
