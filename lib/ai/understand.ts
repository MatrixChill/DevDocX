/**
 * Read a request before ranking it.
 *
 * The retrieval engine used to tokenise a sentence and hope that BM25 found the
 * subject. It did not: "quero construir o meu primeiro site" matched a font
 * stack because the word "stack" was in its name, and "Codex" never reached the
 * Codex CLI row. This module extracts the three things a question states
 * explicitly — named technologies, the job to be done, and hard constraints —
 * so the ranking can anchor them instead of relying on term frequency.
 *
 * Everything here is deterministic and local. A technology is only recognised
 * when its name is written, never inferred from a vague word.
 */

import { normaliseText } from "@/lib/search";
import { isBeginnerQuestion } from "@/lib/beginner";
import { correctTypos } from "@/lib/ai/typos";

export type Constraint = "free" | "no-card" | "open-source" | "offline" | "beginner";

export type Technology = {
  /** Published catalogue slug. */
  slug: string;
  /** The name the person wrote, for the reason shown on a card. */
  label: string;
};

export type Understanding = {
  technologies: Technology[];
  /** Category prefixes the request asks about, e.g. `development/ide`. */
  concepts: { category: string; label: string }[];
  constraints: Constraint[];
  beginner: boolean;
};

/**
 * Named products with a published catalogue row. Longer names first so
 * "Next.js" is not also counted as React through a shared word, and a product
 * is never anchored by a generic word such as "code" or "studio".
 */
const TECHNOLOGIES: { pattern: RegExp; slug: string; label: string }[] = [
  { pattern: /\bnext\.?js\b|\bnextjs\b/, slug: "next-js", label: "Next.js" },
  { pattern: /\bnuxt\b/, slug: "nuxt", label: "Nuxt" },
  { pattern: /\bsvelte(?:kit)?\b/, slug: "sveltekit", label: "SvelteKit" },
  { pattern: /\bastro\b/, slug: "astro", label: "Astro" },
  { pattern: /\bremix\b/, slug: "remix", label: "Remix" },
  { pattern: /\breact native\b|\bexpo\b/, slug: "react-native", label: "React Native" },
  { pattern: /\breact\b/, slug: "react", label: "React" },
  { pattern: /\bvue\b/, slug: "vue", label: "Vue" },
  { pattern: /\bangular\b/, slug: "angular", label: "Angular" },
  { pattern: /\bsolid(?:js)?\b/, slug: "solid-js", label: "Solid" },
  { pattern: /\btailwind\b/, slug: "tailwind-css", label: "Tailwind CSS" },
  { pattern: /\bthree\.?js\b|\bthreejs\b/, slug: "three-js", label: "Three.js" },
  { pattern: /\breact three fiber\b|\br3f\b/, slug: "react-three-fiber", label: "React Three Fiber" },
  { pattern: /\bdrei\b/, slug: "drei", label: "Drei" },
  { pattern: /\bgsap\b/, slug: "gsap", label: "GSAP" },
  { pattern: /\bframer motion\b|\bmotion one\b/, slug: "framer-motion", label: "Motion" },
  { pattern: /\brive\b/, slug: "rive", label: "Rive" },
  { pattern: /\bshader ?gradient\b/, slug: "shadergradient", label: "ShaderGradient" },
  { pattern: /\bpaper shaders?\b/, slug: "paper-shaders", label: "Paper Shaders" },
  { pattern: /\baceternity\b/, slug: "aceternity-ui", label: "Aceternity UI" },
  { pattern: /\breact bits\b/, slug: "react-bits", label: "React Bits" },
  { pattern: /\bmotion primitives\b/, slug: "motion-primitives", label: "Motion Primitives" },
  { pattern: /\bliquid glass\b|\bliquidglass\b|\bglassmorph/, slug: "liquid-glass-studio", label: "Liquid Glass" },
  { pattern: /\bfigma\b/, slug: "figma", label: "Figma" },
  { pattern: /\bpenpot\b/, slug: "penpot", label: "Penpot" },
  { pattern: /\bblender\b/, slug: "blender", label: "Blender" },
  { pattern: /\bgodot\b/, slug: "godot", label: "Godot" },
  { pattern: /\bunity\b/, slug: "unity", label: "Unity" },
  { pattern: /\bunreal\b/, slug: "unreal-engine", label: "Unreal Engine" },
  { pattern: /\bffmpeg\b/, slug: "ffmpeg", label: "FFmpeg" },
  { pattern: /\bremotion\b/, slug: "remotion", label: "Remotion" },
  { pattern: /\bpython\b/, slug: "python", label: "Python" },
  { pattern: /(^|\s)c#(?=\s|$)|\bcsharp\b|\bc sharp\b/, slug: "c-sharp", label: "C#" },
  { pattern: /\btypescript\b/, slug: "typescript", label: "TypeScript" },
  { pattern: /\bjavascript\b|\bnode\.?js\b/, slug: "javascript", label: "JavaScript" },
  { pattern: /\brust\b/, slug: "rust", label: "Rust" },
  { pattern: /\bgo(?:lang)?\b/, slug: "go", label: "Go" },
  { pattern: /\bswift\b/, slug: "swift", label: "Swift" },
  { pattern: /\bkotlin\b/, slug: "kotlin", label: "Kotlin" },
  { pattern: /\bjava\b/, slug: "java", label: "Java" },
  { pattern: /\bphp\b/, slug: "php", label: "PHP" },
  { pattern: /\bruby\b/, slug: "ruby", label: "Ruby" },
  { pattern: /\bflutter\b/, slug: "flutter", label: "Flutter" },
  { pattern: /\belectron\b/, slug: "electron", label: "Electron" },
  { pattern: /\btauri\b/, slug: "tauri", label: "Tauri" },
  { pattern: /\bsupabase\b/, slug: "supabase", label: "Supabase" },
  { pattern: /\bfirebase\b/, slug: "firebase", label: "Firebase" },
  { pattern: /\bpostgres(?:ql)?\b/, slug: "postgresql", label: "PostgreSQL" },
  { pattern: /\bsqlite\b/, slug: "sqlite", label: "SQLite" },
  { pattern: /\bmongodb\b|\bmongo\b/, slug: "mongodb", label: "MongoDB" },
  { pattern: /\bprisma\b/, slug: "prisma", label: "Prisma" },
  { pattern: /\bdocker\b/, slug: "docker", label: "Docker" },
  { pattern: /\bkubernetes\b|\bk8s\b/, slug: "kubernetes", label: "Kubernetes" },
  { pattern: /\bvercel\b/, slug: "vercel", label: "Vercel" },
  { pattern: /\bnetlify\b/, slug: "netlify", label: "Netlify" },
  { pattern: /\bcloudflare\b/, slug: "cloudflare", label: "Cloudflare" },
  { pattern: /\bstripe\b/, slug: "stripe", label: "Stripe" },
  { pattern: /\bclaude code\b|\bclaude-code\b/, slug: "claude-code", label: "Claude Code" },
  { pattern: /\bclaude\b/, slug: "claude", label: "Claude" },
  { pattern: /\bcodex\b/, slug: "codex-cli", label: "Codex CLI" },
  { pattern: /\bcursor\b/, slug: "cursor", label: "Cursor" },
  { pattern: /\bcopilot\b/, slug: "github-copilot", label: "GitHub Copilot" },
  { pattern: /\bgroq\b/, slug: "groq", label: "Groq" },
  { pattern: /\bopenai\b/, slug: "openai-api", label: "OpenAI API" },
  { pattern: /\bollama\b/, slug: "ollama", label: "Ollama" },
  { pattern: /\blm studio\b/, slug: "lm-studio", label: "LM Studio" },
  { pattern: /\bvs ?code\b|\bvisual studio code\b|\bvscode\b/, slug: "visual-studio-code", label: "VS Code" },
  { pattern: /\bneovim\b|\bnvim\b/, slug: "neovim", label: "Neovim" },
  { pattern: /\bgithub\b/, slug: "github", label: "GitHub" },
  { pattern: /\bgitlab\b/, slug: "gitlab", label: "GitLab" },
  { pattern: /\bvitest\b/, slug: "vitest", label: "Vitest" },
  { pattern: /\bplaywright\b/, slug: "playwright", label: "Playwright" },
  { pattern: /\bcypress\b/, slug: "cypress", label: "Cypress" },
  { pattern: /\bjest\b/, slug: "jest", label: "Jest" },
  { pattern: /\baxe(?:-core)?\b/, slug: "axe-core", label: "axe-core" },
];

/**
 * A job to be done, mapped to the catalogue areas that answer it. These are
 * building blocks, not a fixed answer: the ranking still decides which row in
 * the area is best for the question.
 */
const CONCEPTS: { pattern: RegExp; categories: string[]; label: string }[] = [
  {
    pattern:
      /\bprimeiro (?:site|website)\b|\bcriar (?:um |o meu )?(?:site|website)\b|\bconstruir (?:um |o meu )?(?:site|website)\b|\bmy first (?:site|website)\b|\bbuild (?:a |my first )?(?:site|website)\b/,
    categories: ["development/frameworks", "design/frontend"],
    label: "Primeiro site",
  },
  {
    pattern:
      /\bcome[cç]ar a programar\b|\baprender a programar\b|\bstart (?:to )?cod(?:e|ing)\b|\blearn (?:to )?cod(?:e|ing)\b|\bprimeiros? passos?\b|\bfrom scratch\b/,
    categories: ["development/ide", "development/languages", "development/git"],
    label: "Primeiros passos",
  },
  {
    pattern:
      /(?:^|\s)(?:um|uma|meu|minha|this|my|a|the)\s+(?:site|website|p[aá]gina)(?:\s|$)/,
    categories: ["development/frameworks", "design/frontend"],
    label: "Site",
  },
  {
    pattern:
      /\blcp\b|\bcls\b|\btbt\b|\bdesempenho\b|\bperformance\b|\blighthouse\b|\bpage ?speed\b|\bslow\b|\bload time\b|\bcarregar\b/,
    categories: ["quality/performance"],
    label: "Desempenho",
  },
  {
    pattern: /\bffmpeg\b|\btranscod|\bconverter v[ií]deo\b|\bvideo conversion\b|\bhandbrake\b/,
    categories: ["tools/conversion"],
    label: "Conversão de vídeo",
  },
  {
    pattern: /\bdesktop\b|\baplica[cç][aã]o nativa\b|\bnative app\b/,
    categories: ["development/desktop", "development/frameworks"],
    label: "Aplicação desktop",
  },
  {
    pattern: /\bjogo\b|\bgame\b|\bgamedev\b|\bgame dev\b/,
    categories: ["development/gamedev"],
    label: "Jogos",
  },
  {
    pattern: /\bmobile\b|\bandroid\b|\bios\b|\btelem[oó]vel\b/,
    categories: ["development/mobile"],
    label: "Aplicação móvel",
  },
  {
    pattern: /\bbase de dados\b|\bbanco de dados\b|\bdatabase\b|\bsql\b/,
    categories: ["development/databases"],
    label: "Base de dados",
  },
  {
    pattern: /\bpublicar\b|\bdeploy\b|\bhosting\b|\balojar\b|\balojamento\b/,
    categories: ["development/cloud", "development/devops"],
    label: "Publicação",
  },
  {
    pattern: /\banima[cç][aã]o\b|\banimations?\b|\bmotion\b|\bcreative coding\b/,
    categories: ["design/animation"],
    label: "Animação",
  },
  {
    pattern: /\befeitos?\b|\beffects?\b|\bshaders?\b|\bpart[ií]culas?\b/,
    categories: ["design/effects"],
    label: "Efeitos visuais",
  },
  {
    pattern: /\bliquid glass\b|\bglassmorph|\bvidro\b/,
    categories: ["design/effects", "design/components"],
    label: "Liquid Glass",
  },
  {
    pattern: /\btipografia\b|\bfontes?\b|\bfonts?\b|\btypeface\b/,
    categories: ["design/typography"],
    label: "Tipografia",
  },
  {
    pattern: /\b[ií]cones?\b|\bicons?\b/,
    categories: ["design/icons"],
    label: "Ícones",
  },
  {
    pattern: /\bcomponentes?\b|\bcomponents?\b|\bdesign system\b/,
    categories: ["design/components", "design/design-systems"],
    label: "Componentes",
  },
  {
    pattern: /\bpainel\b|\bdashboard\b|\badmin\b/,
    categories: ["design/frontend", "development/frameworks"],
    label: "Painel",
  },
  {
    pattern:
      /\bintelig[eê]ncia artificial\b|\bia\b|\bai\b|\bllm\b|\bmodelo de linguagem\b|\blanguage models?\b|\bai models?\b|\bmodel provider\b|\bprovedor de ia\b/,
    categories: ["ai/providers", "ai/local", "ai/agents"],
    label: "IA",
  },
  {
    pattern: /\bagentes?\b|\bagents?\b|\bskills?\b/,
    categories: ["integrations/skills", "ai/agents"],
    label: "Agentes e skills",
  },
  {
    pattern:
      /\bideia\b|\bprojeto organizado\b|\bworkspace\b|\bplano\b|\btransformar?\b.*\bprojeto\b|\bfrom idea to (?:project|plan)\b/,
    categories: ["development/frameworks", "development/databases"],
    label: "Projeto",
  },
  {
    pattern: /\bmcps?\b/,
    categories: ["integrations/mcp"],
    label: "MCP",
  },
  {
    pattern: /\bprompts?\b/,
    categories: ["ai/prompts"],
    label: "Prompts",
  },
  {
    pattern: /\bseguran[cç]a\b|\bsecurity\b|\bauditoria\b|\baudit\b/,
    categories: ["quality/accessibility", "security/web-security"],
    label: "Qualidade e segurança",
  },
];

const CONSTRAINT_PATTERNS: { id: Constraint; pattern: RegExp }[] = [
  { id: "free", pattern: /\bgratis\b|\bgratuit[oa]s?\b|\bsem (?:gastar|pagar|custo|dinheiro)\b|\bfree\b|\bzero budget\b|\bor[cç]amento zero\b/ },
  { id: "no-card", pattern: /\bsem cart[aã]o\b|\bwithout a credit card\b|\bno credit card\b|\bsem cart[aã]o de cr[eé]dito\b/ },
  { id: "open-source", pattern: /\bopen[- ]source\b|\bc[oó]digo aberto\b/ },
  { id: "offline", pattern: /\boffline\b|\bsem internet\b|\bwithout internet\b|\bsem enviar dados\b|\bno data leaves\b/ },
];

export function understandQuestion(question: string): Understanding {
  const text = correctTypos(normaliseText(question));
  const technologies: Technology[] = [];
  const seen = new Set<string>();
  for (const technology of TECHNOLOGIES) {
    if (!technology.pattern.test(text) || seen.has(technology.slug)) continue;
    seen.add(technology.slug);
    technologies.push({ slug: technology.slug, label: technology.label });
  }
  // "Claude Code" already names the product; a separate generic Claude row
  // would answer a different question.
  const filtered = technologies.filter(
    (technology) =>
      !(technology.slug === "claude" && seen.has("claude-code")) &&
      !(technology.slug === "javascript" && seen.has("typescript")),
  );
  // Order by where the person wrote the name, so the subject of the sentence
  // comes before the context it mentions later.
  const position = (technology: Technology) => {
    const index = text.indexOf(normaliseText(technology.label));
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };
  filtered.sort((a, b) => position(a) - position(b));
  technologies.length = 0;
  technologies.push(...filtered);

  const concepts: Understanding["concepts"] = [];
  const seenCategories = new Set<string>();
  for (const concept of CONCEPTS) {
    if (!concept.pattern.test(text)) continue;
    for (const category of concept.categories) {
      if (seenCategories.has(category)) continue;
      seenCategories.add(category);
      concepts.push({ category, label: concept.label });
    }
  }

  const constraints = CONSTRAINT_PATTERNS.filter((entry) => entry.pattern.test(text)).map(
    (entry) => entry.id,
  );
  // Offline changes which AI row answers the request: a hosted provider is the
  // wrong first step, a local runtime is the right one. The constraint is
  // explicit, so it may reorder the concept anchors.
  if (constraints.includes("offline")) {
    const local = concepts.filter((concept) => concept.category === "ai/local");
    if (local.length > 0) {
      const rest = concepts.filter((concept) => concept.category !== "ai/local");
      concepts.length = 0;
      concepts.push(...local, ...rest);
    }
  }
  const beginner = isBeginnerQuestion(question) || constraints.includes("beginner");

  return { technologies, concepts, constraints, beginner };
}

/** True when the question names a product, not only a generic area. */
export function namesTechnology(question: string): boolean {
  return understandQuestion(question).technologies.length > 0;
}
