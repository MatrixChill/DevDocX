/**
 * Build My Vision: a deterministic composer over the real catalogue.
 *
 * No model is called. The same brief always yields the same plan, and every
 * item in it is a slug that exists in DevDocX (stack roles, recipe, effects,
 * prompts, skills, trails). When nothing matches a requirement, the plan says
 * so in `gaps` instead of inventing a tool.
 */

import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { DESIGN_RECIPES, RECIPE_BY_ID, recipeSpec } from "@/lib/recipes";
import { EFFECT_BY_ID, EFFECT_ENTRIES, type EffectEntry } from "@/lib/effect-atlas";
import { PROMPTS, fillPrompt } from "@/lib/prompts";
import { TRAILS, trailsFor } from "@/lib/trails";
import { STYLE_BY_ID } from "@/lib/styles";
import { STYLE_COPY_EN } from "@/lib/style-copy-en";
import { EFFECT_COPY } from "@/lib/effect-atlas-en";
import { recipeFor, recipeSpecFor } from "@/lib/recipes-en";
import { promptFor, trailFor } from "@/lib/editorial";
import { detectKind, planProject, type ArchitectPlan, type ProjectKind } from "@/lib/architect";
import { buildStack, type Stack, type StackInput, type StackRole } from "@/lib/stack-builder";
import type { Locale } from "@/lib/i18n";
import type { Resource } from "@/lib/types";
import type { Prompt } from "@/lib/prompts";
import type { Trail } from "@/lib/trails";

export type VisionGoal = "prototype" | "launch" | "scale";
export type VisionAgent = "claude-code" | "codex";

export type VisionInput = StackInput & {
  idea: string;
  audience: string;
  goal: VisionGoal;
  platform: "web" | "mobile" | "both";
};

export type VisionStep = {
  title: string;
  detail: string;
  /** What proves the step is done. Never "looks good". */
  proof: string;
};

export type VisionPlan = {
  title: string;
  summary: string;
  input: VisionInput;
  /** The deterministic architect plan, reused by this page when it matches. */
  architect: ArchitectPlan | null;
  /** A project type the description points to, different from the chosen one. */
  suggestion: { project: string; kind: ProjectKind } | null;
  stack: Stack;
  recipeId: string | null;
  styleId: string | null;
  effectIds: string[];
  promptSlugs: string[];
  skillSlugs: string[];
  trailSlugs: string[];
  steps: VisionStep[];
  constraints: string[];
  gaps: string[];
};

/** Each architect kind maps to the closest View Builder project type. */
export const KIND_PROJECT: Record<ProjectKind, string> = {
  antivirus: "desktop",
  website: "web",
  desktop: "desktop",
  mobile: "mobile",
  game: "game",
  saas: "web",
  os: "desktop",
  "video-editor": "desktop",
  "ai-assistant": "ai",
  productivity: "web",
};

const PROJECT_KEYWORDS: Record<string, string[]> = {
  web: ["site", "website", "web app", "landing", "loja", "portfólio", "portfolio", "blog", "saas", "dashboard"],
  api: ["api", "backend", "servidor", "microserviço", "microsserviço", "endpoint"],
  mobile: ["mobile", "app", "ios", "android", "telemóvel", "telefone"],
  desktop: ["desktop", "electron", "tauri", "nativo"],
  ai: ["ia", "ai", "agente", "agent", "llm", "modelo", "chat"],
  game: ["jogo", "game", "godot", "unity", "pixel"],
  design: ["design", "sistema", "design system", "tokens", "componentes"],
};

const STYLE_KEYWORDS: [string, string][] = [
  ["liquid glass", "liquid-glass"],
  ["vidro", "liquid-glass"],
  ["glassmorphism", "liquid-glass"],
  ["matrix", "terminal-ui"],
  ["terminal", "terminal-ui"],
  ["oryx", "terminal-ui"],
  ["editorial", "editorial"],
  ["revista", "editorial"],
  ["3d", "spatial"],
  ["espacial", "spatial"],
  ["aurora", "aurora"],
  ["minimal", "minimal"],
];

const EFFECT_KEYWORDS: [string, string][] = [
  ["glass", "liquid-glass"],
  ["vidro", "liquid-glass"],
  ["refra", "refraction"],
  ["partícula", "particles"],
  ["particula", "particles"],
  ["matrix", "matrix-rain"],
  ["chuva", "matrix-rain"],
  ["shader", "shaders"],
  ["webgl", "shaders"],
  ["3d", "depth-3d"],
  ["orb", "orbs"],
  ["texto", "text-animations"],
  ["typing", "text-animations"],
  ["transi", "transitions"],
  ["magnet", "magnetic"],
  ["fundo", "interactive-backgrounds"],
  ["cartão", "glass-cards"],
  ["carta", "glass-cards"],
  ["nav", "liquid-navigation"],
  ["dock", "liquid-navigation"],
  ["micro", "microinteractions"],
  ["aurora", "aurora"],
  ["cursor", "pointer-follow"],
];

const PROJECT_EFFECTS: Record<string, string[]> = {
  web: ["liquid-glass", "transitions", "pointer-follow"],
  api: ["microinteractions", "transitions", "aurora"],
  mobile: ["liquid-glass", "microinteractions", "transitions"],
  desktop: ["liquid-navigation", "microinteractions", "glass-cards"],
  ai: ["text-animations", "microinteractions", "aurora"],
  game: ["particles", "orbs", "shaders"],
  design: ["liquid-glass", "glass-cards", "liquid-navigation"],
};

const PROJECT_RECIPE: Record<string, string> = {
  web: "product-landing",
  api: "dense-dashboard",
  mobile: "saas-home",
  desktop: "spatial-experience",
  ai: "saas-home",
  game: "spatial-experience",
  design: "catalog-navigation",
};

const PROJECT_PROMPT_CATEGORY: Record<string, string> = {
  web: "frontend",
  api: "frontend",
  mobile: "frontend",
  desktop: "frontend",
  ai: "ai",
  game: "frontend",
  design: "design",
};

const PROJECT_SKILL_TAG: Record<string, string> = {
  web: "frontend",
  api: "backend",
  mobile: "mobile",
  desktop: "frontend",
  ai: "agents",
  game: "design",
  design: "design",
};

function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function matchedIds(text: string, table: [string, string][]): string[] {
  const haystack = normalise(text);
  const found = table.filter(([needle]) => haystack.includes(normalise(needle))).map(([, id]) => id);
  return [...new Set(found)];
}

export function inferProject(idea: string): string {
  const haystack = normalise(idea);
  const scored = Object.entries(PROJECT_KEYWORDS)
    .map(([project, words]) => [project, words.filter((word) => haystack.includes(normalise(word))).length] as const)
    .sort((a, b) => b[1] - a[1]);
  return scored[0] && scored[0][1] > 0 ? scored[0][0] : "web";
}

export function inferStyle(idea: string, fallback: string): string {
  if (fallback && fallback !== "none" && STYLE_BY_ID.has(fallback)) return fallback;
  const [first] = matchedIds(idea, STYLE_KEYWORDS);
  return first && STYLE_BY_ID.has(first) ? first : "minimal";
}

function pickEffects(idea: string, project: string): EffectEntry[] {
  const fromIdea = matchedIds(idea, EFFECT_KEYWORDS)
    .map((id) => EFFECT_BY_ID.get(id))
    .filter((entry): entry is EffectEntry => Boolean(entry));
  const base = (PROJECT_EFFECTS[project] ?? PROJECT_EFFECTS.web!)
    .map((id) => EFFECT_BY_ID.get(id))
    .filter((entry): entry is EffectEntry => Boolean(entry));
  const merged = [...fromIdea, ...base].filter(
    (entry, index, list) => list.findIndex((item) => item.id === entry.id) === index,
  );
  return merged.slice(0, 3);
}

function pickPrompts(project: string, level: string, agent: VisionAgent): Prompt[] {
  const category = PROJECT_PROMPT_CATEGORY[project] ?? "frontend";
  const order = { iniciante: 0, intermédio: 1, avançado: 2 } as const;
  const ceiling = level === "beginner" ? 1 : level === "advanced" ? 2 : 2;
  const ranked = PROMPTS.filter((prompt) => prompt.compat.includes(agent))
    .map((prompt) => ({
      prompt,
      score:
        (prompt.category === category ? 4 : 0) +
        (order[prompt.level] <= ceiling ? 2 : 0) +
        (prompt.compat.includes("any") ? 0 : 1),
    }))
    .sort((a, b) => b.score - a.score || a.prompt.slug.localeCompare(b.prompt.slug));
  return ranked.slice(0, 2).map((entry) => entry.prompt);
}

function pickSkills(project: string): Resource[] {
  const tag = PROJECT_SKILL_TAG[project] ?? "frontend";
  const skills = RESOURCES.filter((resource) => resource.category === "integrations/skills");
  const scored = skills
    .map((skill) => ({
      skill,
      score: skill.tags.includes(tag) ? 2 : skill.tags.includes("skills") ? 1 : 0,
    }))
    .sort((a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name));
  return scored.slice(0, 4).map((entry) => entry.skill);
}

function pickTrails(project: string): Trail[] {
  const direct = trailsFor(project).slice(0, 2);
  if (direct.length >= 2) return direct;
  const fill = TRAILS.filter((trail) => !direct.some((item) => item.slug === trail.slug)).slice(0, 2 - direct.length);
  return [...direct, ...fill];
}

/** Architect roles become the same Stack shape the page and exports already use. */
function stackFromArchitect(plan: ArchitectPlan, locale: Locale): Stack {
  const roles: (StackRole & { items: Resource[] })[] = [];
  const missing = [...plan.missing];
  for (const tech of plan.technologies) {
    const resource = RESOURCE_BY_SLUG.get(tech.slug);
    if (!resource) {
      missing.push(tech.slug);
      continue;
    }
    roles.push({
      role: tech.role,
      roleEn: tech.role,
      why: tech.why,
      whyEn: tech.why,
      slugs: [tech.slug],
      items: [resource],
    });
  }
  return {
    roles,
    notes: [plan.os, plan.caveat].filter((note): note is string => Boolean(note)),
    missing,
  };
}

/** Each architect phase already carries concrete tasks: the first one is the proof. */
function stepsFromArchitect(plan: ArchitectPlan): VisionStep[] {
  return plan.steps.map((step) => ({
    // Architect steps already carry "1. "; the plan renderer numbers the list
    // again, so the prefix is removed once to avoid "1. 1.".
    title: step.title.replace(/^\s*\d+[.)]\s*/, ""),
    detail: step.detail,
    proof: step.tasks[0] ?? plan.validation[0] ?? step.detail,
  }));
}

function architectExperience(experience: string): "beginner" | "intermediate" | "expert" {
  if (experience === "beginner") return "beginner";
  if (experience === "advanced") return "expert";
  return "intermediate";
}

function buildSteps(input: VisionInput, stack: Stack, effects: EffectEntry[], locale: Locale): VisionStep[] {
  const en = locale === "en";
  const styleName = (id: string) =>
    (en ? STYLE_COPY_EN[id]?.tagline && STYLE_BY_ID.get(id)?.name : STYLE_BY_ID.get(id)?.name) ?? STYLE_BY_ID.get(id)?.name ?? id;
  const steps: VisionStep[] = [
    {
      title: en ? "Pin the scope in one sentence" : "Fixar o âmbito numa frase",
      detail: en
        ? `Write what ${input.audience || "the first person who will use it"} can do at the end, and what stays out of this version.`
        : `Escreve o que ${input.audience || "a primeira pessoa que vai usar"} consegue fazer no fim, e o que fica de fora desta versão.`,
      proof: en
        ? "One written sentence and an explicit list of what is excluded."
        : "Uma frase escrita e uma lista explícita do que não entra.",
    },
    {
      title: en ? "Prepare the environment" : "Preparar o ambiente",
      detail: stack.roles
        .slice(0, 3)
        .map((role) => `${role.role}: ${role.items[0]?.name ?? "—"}`)
        .join(" · "),
      proof: en
        ? "The project starts locally with each tool's official command."
        : "O projeto arranca localmente com o comando oficial de cada ferramenta.",
    },
    {
      title: en ? "Visual foundation and tokens" : "Fundação visual e tokens",
      detail:
        input.style && input.style !== "none"
          ? en
            ? `Apply the ${styleName(input.style)} style as tokens (colour, space, typography) before designing screens.`
            : `Aplica o estilo ${styleName(input.style)} em tokens (cor, espaço, tipografia) antes de desenhar ecrãs.`
          : en
            ? "Define colour, space and typography as tokens before designing screens."
            : "Define cor, espaço e tipografia em tokens antes de desenhar ecrãs.",
      proof: en
        ? "One sample screen uses only tokens; changing a token changes the screen."
        : "Um ecrã de exemplo usa apenas tokens; mudar um token muda o ecrã.",
    },
    {
      title: en ? "First usable view" : "Primeira vista utilizável",
      detail: en
        ? "Build the main path end to end with real data or an explicit fixture."
        : "Constrói o caminho principal de ponta a ponta com dados reais ou um fixture explícito.",
      proof: en
        ? "The main path works in a browser, with no dead ends."
        : "O caminho principal funciona num browser, sem passos em falso.",
    },
    {
      title: en ? "Effects with a declared cost" : "Efeitos com custo declarado",
      detail: effects.length
        ? en
          ? `Start with ${effects[0]!.name} and only then add the others: ${effects.slice(1).map((effect) => effect.name).join(", ") || "none"}.`
          : `Começa por ${effects[0]!.name} e só depois acrescenta os outros: ${effects.slice(1).map((effect) => effect.name).join(", ") || "nenhum"}.`
        : en
          ? "No effect is needed in this version; keep the interface static."
          : "Nenhum efeito necessário nesta versão; mantém a interface estática.",
      proof: en
        ? "Each effect measured with reduced motion and on a phone, not only on the laptop."
        : "Cada efeito medido com movimento reduzido e num telemóvel, não só no portátil.",
    },
    {
      title: en ? "Accessibility and keyboard" : "Acessibilidade e teclado",
      detail: en
        ? "Walk the main path with the keyboard only, with a screen reader and with verified contrast."
        : "Percorre o caminho principal só com teclado, com leitor de ecrã e com contraste verificado.",
      proof: en
        ? "Zero critical violations in an audit and focus always visible."
        : "Zero violações críticas numa auditoria e o foco sempre visível.",
    },
    {
      title: en ? "Measured performance" : "Desempenho medido",
      detail: en
        ? "Measure LCP and INP on simulated mobile with 4× CPU and slow network before optimising."
        : "Mede LCP e INP em mobile simulado com CPU 4× e rede lenta antes de otimizar.",
      proof: en
        ? "Before/after numbers recorded; no optimisation without a measurement."
        : "Números antes/depois registados; nenhuma otimização sem medição.",
    },
    {
      title: en
        ? input.goal === "prototype"
          ? "Close the prototype"
          : input.goal === "launch"
            ? "Prepare the launch"
            : "Prepare for scale"
        : input.goal === "prototype"
          ? "Fechar o protótipo"
          : input.goal === "launch"
            ? "Preparar o lançamento"
            : "Preparar para escala",
      detail:
        input.goal === "prototype"
          ? en
            ? "Freeze the scope, write down the known limitations and decide the next step based on what you learned."
            : "Congela o âmbito, escreve as limitações conhecidas e decide o próximo passo com base no que foi aprendido."
          : input.goal === "launch"
            ? en
              ? "Domain, analytics without personal data, legal copy, error states and a rollback plan."
              : "Domínio, analytics sem dados pessoais, cópia legal, estados de erro e um plano de reversão."
            : en
              ? "Observability, performance budgets, data migrations and dependency review."
              : "Observabilidade, orçamentos de desempenho, migrações de dados e revisão de dependências.",
      proof:
        input.goal === "prototype"
          ? en
            ? "A list of limitations you signed off on, with no unfulfilled promises."
            : "Uma lista de limitações assinada por ti, sem promessas por cumprir."
          : en
            ? "A launch checklist with every item verified, not assumed."
            : "Um checklist de lançamento com cada item verificado, não assumido.",
    },
  ];
  return steps;
}

function titleFromIdea(input: VisionInput, locale: Locale): string {
  const idea = input.idea.trim();
  if (!idea) return locale === "en" ? "New project" : "Novo projeto";
  const short = idea.split(/[.!?\n]/)[0]!.trim();
  return short.length > 72 ? `${short.slice(0, 69).trimEnd()}…` : short;
}

export function buildVision(input: VisionInput, locale: Locale = "pt"): VisionPlan {
  const requested = PROJECT_KEYWORDS[input.project] ? input.project : inferProject(input.idea);
  // The architect owns the technology decision. The old generic stack inserted
  // SvelteKit, Astro and PostgreSQL for an antivirus brief; that path is only
  // kept for a description the architect cannot classify.
  const architect = planProject(
    {
      idea: input.idea,
      os: [input.os],
      budget: input.budget === "zero" ? "free" : "mixed",
      experience: architectExperience(input.experience),
    },
    locale,
  );
  const project = architect ? KIND_PROJECT[architect.kind] : requested;
  const suggestion =
    architect && KIND_PROJECT[architect.kind] !== requested ? { project: KIND_PROJECT[architect.kind], kind: architect.kind } : null;
  const stack = architect ? stackFromArchitect(architect, locale) : buildStack({ ...input, project });

  // Only a product with a screen gets default effects, prompts and skills. An
  // antivirus engine does not become a landing page because the form defaulted
  // to "web".
  const designerFacing = !architect || ["website", "saas", "productivity", "desktop", "mobile"].includes(architect.kind);
  const agentProject = architect?.kind === "ai-assistant" ? "ai" : project;

  const styleId = inferStyle(input.idea, input.style);
  const effects = designerFacing ? pickEffects(input.idea, project) : matchedIds(input.idea, EFFECT_KEYWORDS).map((id) => EFFECT_BY_ID.get(id)).filter((entry): entry is EffectEntry => Boolean(entry)).slice(0, 3);
  const prompts = designerFacing ? pickPrompts(agentProject, input.experience, "claude-code") : architect?.kind === "ai-assistant" ? pickPrompts("ai", input.experience, "claude-code") : [];
  const skills = designerFacing ? pickSkills(project) : [];
  const trails = pickTrails(project);
  const recipeId = designerFacing
    ? PROJECT_RECIPE[project] && RECIPE_BY_ID.has(PROJECT_RECIPE[project]!)
      ? PROJECT_RECIPE[project]!
      : DESIGN_RECIPES[0]!.id
    : null;

  const en = locale === "en";
  const gaps: string[] = [];
  if (architect) {
    for (const item of architect.missing) {
      if (stack.missing.includes(item)) continue;
      gaps.push(en ? `Not in the catalogue, so not proposed: ${item}.` : `Sem correspondência no catálogo, por isso não proposto: ${item}.`);
    }
  }
  if (stack.missing.length > 0) {
    gaps.push(
      en
        ? `No catalogue resource for: ${stack.missing.join(", ")}.`
        : `Sem recurso no catálogo para: ${stack.missing.join(", ")}.`,
    );
  }
  if (effects.length < 3) {
    gaps.push(
      en
        ? "Fewer than three effects fit the brief; the page does not invent families."
        : "Menos de três efeitos adequados ao brief; a página não inventa famílias.",
    );
  }
  if (skills.length === 0) {
    gaps.push(
      en
        ? "No verified skill matches this type of project."
        : "Nenhuma skill verificada corresponde a este tipo de projeto.",
    );
  }
  if (prompts.length === 0) {
    gaps.push(en ? "No prompt is compatible with the chosen agent." : "Nenhum prompt compatível com o agente escolhido.");
  }

  const constraints = [
    en
      ? "No telemetry, no external services and no keys in client code."
      : "Sem telemetria, sem serviços externos e sem chaves no código do cliente.",
    en
      ? "Licence and price for each tool come from its catalogue record, not from an estimate."
      : "Licença e preço de cada ferramenta vêm da ficha do catálogo, não de uma estimativa.",
    input.budget === "zero"
      ? en
        ? "Zero budget: only free or open-source tools enter; freemium is marked with its limits."
        : "Orçamento zero: só entram ferramentas gratuitas ou open source; freemium fica marcado com limites."
      : en
        ? "Freemium allowed, with the free-plan limits stated."
        : "Freemium permitido, com os limites do plano gratuito declarados.",
    input.platform === "mobile"
      ? en
        ? "Touch targets ≥44 px and layouts from 360 px upwards."
        : "Alvos de toque ≥44 px e layouts de 360 px para cima."
      : input.platform === "both"
        ? en
          ? "The same main path must work at 360 px and on desktop."
          : "O mesmo caminho principal tem de funcionar em 360 px e em desktop."
        : en
          ? "Desktop first, but without breaking at 360 px."
          : "Desktop primeiro, mas sem quebrar em 360 px.",
    styleId === "liquid-glass"
      ? en
        ? "Glass only over real content, with contrast measured against the worst case of the background."
        : "Vidro só sobre conteúdo real e com contraste medido no pior caso do fundo."
      : en
        ? `Style ${STYLE_BY_ID.get(styleId)?.name ?? styleId} applied through tokens, with the limitations on its record.`
        : `Estilo ${STYLE_BY_ID.get(styleId)?.name ?? styleId} aplicado por tokens, com as limitações da ficha.`,
  ];

  const recipe = recipeId ? RECIPE_BY_ID.get(recipeId) : undefined;
  const localizedRecipe = recipe ? recipeFor(recipe, locale) : null;

  return {
    title: titleFromIdea(input, locale),
    summary:
      architect?.summary ??
      localizedRecipe?.intent ??
      (en
        ? "Plan derived from the catalogue: stack, style, effects, prompts and steps with proof."
        : "Plano derivado do catálogo: stack, estilo, efeitos, prompts e passos com prova."),
    input: { ...input, project },
    architect,
    suggestion,
    stack,
    recipeId: recipe ? recipe.id : null,
    styleId,
    effectIds: effects.map((effect) => effect.id),
    promptSlugs: prompts.map((prompt) => prompt.slug),
    skillSlugs: skills.map((skill) => skill.slug),
    trailSlugs: trails.map((trail) => trail.slug),
    steps: architect ? stepsFromArchitect(architect) : buildSteps(input, stack, effects, locale),
    constraints,
    gaps,
  };
}

/* -------------------------------------------------------------- exports */

export function visionMarkdown(plan: VisionPlan, locale: Locale = "pt"): string {
  const en = locale === "en";
  const recipe = plan.recipeId ? RECIPE_BY_ID.get(plan.recipeId) : null;
  const localizedRecipe = recipe ? recipeFor(recipe, locale) : null;
  const effects = plan.effectIds.map((id) => EFFECT_BY_ID.get(id)).filter(Boolean) as EffectEntry[];
  const prompts = plan.promptSlugs
    .map((slug) => PROMPTS.find((prompt) => prompt.slug === slug))
    .filter((prompt): prompt is Prompt => Boolean(prompt))
    .map((prompt) => promptFor(prompt, locale));
  const skills = plan.skillSlugs.map((slug) => RESOURCE_BY_SLUG.get(slug)).filter((skill): skill is Resource => Boolean(skill));
  const trails = plan.trailSlugs
    .map((slug) => TRAILS.find((trail) => trail.slug === slug))
    .filter((trail): trail is Trail => Boolean(trail))
    .map((trail) => trailFor(trail, locale));
  const style = plan.styleId ? STYLE_BY_ID.get(plan.styleId) : undefined;
  const styleCopy = en && style ? STYLE_COPY_EN[style.id] : undefined;

  const lines: string[] = [
    `# ${plan.title}`,
    "",
    plan.input.idea.trim() || (en ? "_No written description._" : "_Sem descrição escrita._"),
    "",
    `- **${en ? "Audience" : "Público"}:** ${plan.input.audience || (en ? "not stated" : "não indicado")}`,
    `- **${en ? "Type" : "Tipo"}:** ${plan.input.project}`,
    `- **${en ? "Goal" : "Objetivo"}:** ${plan.input.goal}`,
    `- **${en ? "Platform" : "Plataforma"}:** ${plan.input.platform}`,
    `- **${en ? "Budget" : "Orçamento"}:** ${plan.input.budget}`,
    `- **${en ? "System" : "Sistema"}:** ${plan.input.os}`,
    `- **${en ? "Experience" : "Experiência"}:** ${plan.input.experience}`,
    "",
    `## ${en ? "Stack" : "Stack"}`,
    "",
  ];

  for (const role of plan.stack.roles) {
    lines.push(`### ${role.role}`, "", role.why, "");
    for (const item of role.items.slice(0, 3)) {
      lines.push(`- [${item.name}](${item.url}) — ${item.pricing}, ${item.license}`);
    }
    lines.push("");
  }

  lines.push(`## ${en ? "Visual direction" : "Direção visual"}`, "");
  if (style) {
    lines.push(`**${style.name}** — ${styleCopy?.tagline ?? style.tagline}`, "", ...(styleCopy?.traits ?? style.traits).map((trait) => `- ${trait}`), "");
    lines.push(en ? "Limitations:" : "Limitações:", "", ...(styleCopy?.caveats ?? style.caveats).map((caveat) => `- ${caveat}`), "");
  }
  if (localizedRecipe) {
    lines.push(
      `${en ? "Recipe" : "Receita"}: **${localizedRecipe.title}** (${localizedRecipe.intent})`,
      "",
      localizedRecipe.summary,
      "",
      en ? "Rules:" : "Regras:",
      "",
      ...localizedRecipe.rules.map((rule) => `- ${rule}`),
      "",
      `${en ? "Avoid" : "Evitar"}: ${localizedRecipe.avoid}`,
      "",
    );
  }

  lines.push(`## ${en ? "Effects" : "Efeitos"}`, "");
  for (const effect of effects) {
    const copy = en ? EFFECT_COPY[effect.id] : undefined;
    lines.push(
      `- **${copy?.name ?? effect.name}** (${effect.tier}, ${en ? "difficulty" : "dificuldade"} ${effect.difficulty}) — ${copy?.technique ?? effect.technique}`,
    );
  }
  lines.push("");

  if (plan.architect) {
    lines.push(`## ${en ? "Architecture" : "Arquitetura"}`, "");
    for (const layer of plan.architect.architecture) {
      lines.push(`- **${layer.layer}** → ${layer.choice}. ${layer.note}`);
    }
    lines.push("");
  }

  lines.push(`## ${en ? "Steps with proof" : "Passos com prova"}`, "");
  plan.steps.forEach((step, index) => {
    lines.push(`${index + 1}. **${step.title}** — ${step.detail}`, `   - ${en ? "Proof" : "Prova"}: ${step.proof}`);
  });
  lines.push("");

  if (plan.architect) {
    lines.push(`## ${en ? "Security care" : "Cuidados de segurança"}`, "");
    for (const item of plan.architect.security) lines.push(`- ${item}`);
    lines.push("", `## ${en ? "How to validate" : "Como validar"}`, "");
    for (const item of plan.architect.validation) lines.push(`- ${item}`);
    lines.push("");
  }

  if (prompts.length) {
    lines.push(`## ${en ? "Prompts for the agent" : "Prompts para o agente"}`, "");
    for (const prompt of prompts) lines.push(`- [${prompt.title}](/prompts/${prompt.slug}) — ${prompt.goal}`);
    lines.push("");
  }

  if (skills.length) {
    lines.push(`## ${en ? "Verified skills" : "Skills verificadas"}`, "");
    for (const skill of skills) {
      lines.push(
        `- [${skill.name}](${skill.url}) — ${en ? skill.summaryEn : skill.summary} (${en ? "licence" : "licença"}: ${skill.license}; ${en ? "read SKILL.md before enabling" : "verifica o SKILL.md antes de ativar"})`,
      );
    }
    lines.push("");
  }

  if (trails.length) {
    lines.push(`## ${en ? "Trails" : "Trilhas"}`, "");
    for (const trail of trails) lines.push(`- [${trail.title}](/trails/${trail.slug}) — ${trail.summary}`);
    lines.push("");
  }

  lines.push(`## ${en ? "Constraints" : "Restrições"}`, "", ...plan.constraints.map((item) => `- ${item}`), "");
  if (plan.gaps.length) lines.push(`## ${en ? "Declared gaps" : "Lacunas declaradas"}`, "", ...plan.gaps.map((item) => `- ${item}`), "");
  lines.push(
    "",
    "---",
    "",
    en
      ? "_Generated locally by DevDocX from the catalogue. No model calls._"
      : "_Gerado localmente pelo DevDocX a partir do catálogo. Sem chamadas a modelos._",
  );
  return lines.join("\n");
}

export function visionJson(plan: VisionPlan): string {
  return JSON.stringify(
    {
      version: 1,
      generatedAt: new Date().toISOString(),
      deterministic: true,
      plan: {
        ...plan,
        stack: {
          ...plan.stack,
          roles: plan.stack.roles.map((role) => ({
            ...role,
            items: role.items.map((item) => ({ slug: item.slug, name: item.name, url: item.url, pricing: item.pricing, license: item.license })),
          })),
        },
      },
      catalog: {
        effects: plan.effectIds,
        prompts: plan.promptSlugs,
        skills: plan.skillSlugs,
        trails: plan.trailSlugs,
        recipe: plan.recipeId,
        style: plan.styleId,
      },
    },
    null,
    2,
  );
}

export function visionAgentPrompt(plan: VisionPlan, agent: VisionAgent, locale: Locale = "pt"): string {
  const en = locale === "en";
  const recipe = plan.recipeId ? RECIPE_BY_ID.get(plan.recipeId) : null;
  const localizedRecipe = recipe ? recipeFor(recipe, locale) : null;
  const effects = plan.effectIds.map((id) => EFFECT_BY_ID.get(id)).filter(Boolean) as EffectEntry[];
  const skills = plan.skillSlugs.map((slug) => RESOURCE_BY_SLUG.get(slug)).filter((skill): skill is Resource => Boolean(skill));
  const stackNames = plan.stack.roles.map((role) => `${role.role}: ${role.items.map((item) => item.name).join(" / ")}`);

  const header =
    agent === "claude-code"
      ? "Trabalha neste repositório como engenheiro responsável. Usa as ferramentas disponíveis, mede antes de afirmar ganhos e pára para me perguntar apenas quando faltar informação que não consigas obter do código."
      : "Work in this repository as the responsible engineer. Use the available tools, measure before claiming gains, and stop to ask only when information is missing that you cannot obtain from the code.";

  if (!en) {
    return [
      header,
      "",
      `## Objetivo`,
      plan.input.idea.trim() || plan.title,
      "",
      `Público: ${plan.input.audience || "não indicado"}. Objetivo: ${plan.input.goal}. Plataforma: ${plan.input.platform}.`,
      "",
      "## Stack decidida",
      ...stackNames.map((line) => `- ${line}`),
      "",
      "## Direção visual",
      `Estilo: ${plan.styleId ?? "nenhum"}.${localizedRecipe ? ` Receita: ${localizedRecipe.title} — ${localizedRecipe.summary}` : ""}`,
      ...(localizedRecipe ? localizedRecipe.rules.map((rule) => `- ${rule}`) : []),
      "",
      "## Efeitos permitidos",
      ...(effects.length
        ? effects.map((effect) => `- ${effect.name}: ${effect.technique}`)
        : ["- Nenhum; mantém a interface estática."]),
      "",
      "## Arquitetura",
      ...(plan.architect ? plan.architect.architecture.map((layer) => `- ${layer.layer} → ${layer.choice}: ${layer.note}`) : ["- Sem camadas definidas."]),
      "",
      "## Passos",
      ...plan.steps.map((step, index) => `${index + 1}. ${step.title}: ${step.detail} (prova: ${step.proof})`),
      "",
      ...(plan.architect
        ? [
            "## Segurança e validação",
            ...plan.architect.security.map((item) => `- ${item}`),
            ...plan.architect.validation.map((item) => `- Validação: ${item}`),
            "",
          ]
        : []),
      "## Restrições",
      ...plan.constraints.map((item) => `- ${item}`),
      "",
      "## Skills a consultar",
      ...(skills.length
        ? skills.map((skill) => `- ${skill.name} — ${skill.url} (revê instruções e permissões antes de executar)`)
        : ["- Nenhuma."]),
      "",
      "## Definição de concluído",
      "- O caminho principal funciona em execução, não apenas compila.",
      "- Nenhum teste enfraquecido, nenhuma asserção removida para passar.",
      "- Diz claramente o que foi verificado e o que não foi.",
    ].join("\n");
  }

  return [
    "Work in this repository as the responsible engineer. Use the available tools, measure before claiming gains, and stop to ask only when information is missing that you cannot obtain from the code.",
    "",
    "## Goal",
    plan.input.idea.trim() || plan.title,
    "",
    `Audience: ${plan.input.audience || "not stated"}. Goal: ${plan.input.goal}. Platform: ${plan.input.platform}.`,
    "",
    "## Decided stack",
    ...stackNames.map((line) => `- ${line}`),
    "",
    "## Visual direction",
    `Style: ${plan.styleId ?? "none"}.${localizedRecipe ? ` Recipe: ${localizedRecipe.title} — ${localizedRecipe.summary}` : ""}`,
    ...(localizedRecipe ? localizedRecipe.rules.map((rule) => `- ${rule}`) : []),
    "",
    "## Allowed effects",
    ...(effects.length
      ? effects.map((effect) => `- ${EFFECT_COPY[effect.id]?.name ?? effect.name}: ${EFFECT_COPY[effect.id]?.technique ?? effect.technique}`)
      : ["- None; keep the interface static."]),
    "",
    "## Architecture",
    ...(plan.architect ? plan.architect.architecture.map((layer) => `- ${layer.layer} → ${layer.choice}: ${layer.note}`) : ["- No layers defined."]),
    "",
    "## Steps",
    ...plan.steps.map((step, index) => `${index + 1}. ${step.title}: ${step.detail} (proof: ${step.proof})`),
    "",
    ...(plan.architect
      ? [
          "## Security and validation",
          ...plan.architect.security.map((item) => `- ${item}`),
          ...plan.architect.validation.map((item) => `- Validation: ${item}`),
          "",
        ]
      : []),
    "## Constraints",
    ...plan.constraints.map((item) => `- ${item}`),
    "",
    "## Skills to consult",
    ...(skills.length
      ? skills.map((skill) => `- ${skill.name} — ${skill.url} (review instructions and permissions before running)`)
      : ["- None."]),
    "",
    "## Definition of done",
    "- The main path works at runtime, not merely compiles.",
    "- No weakened tests, no assertions removed to make them pass.",
    "- State clearly what was verified and what was not.",
  ].join("\n");
}

export const VISION_AGENTS: { id: VisionAgent; label: string }[] = [
  { id: "claude-code", label: "Claude Code" },
  { id: "codex", label: "Codex" },
];

export function visionRecipeSpec(plan: VisionPlan, locale: Locale = "pt"): string | null {
  const recipe = plan.recipeId ? RECIPE_BY_ID.get(plan.recipeId) : null;
  return recipe ? recipeSpecFor(recipe, locale) : null;
}

export function visionPromptPreview(plan: VisionPlan, locale: Locale = "pt"): string {
  const base = plan.promptSlugs
    .map((slug) => PROMPTS.find((item) => item.slug === slug))
    .find((item): item is Prompt => Boolean(item));
  if (!base) return "";
  const prompt = promptFor(base, locale);
  const values = Object.fromEntries(
    prompt.variables.map((variable) => [variable.key, variable.defaultValue ?? ""]),
  );
  return fillPrompt(prompt.template, values);
}

export const VISION_DEMO_INPUT: VisionInput = {
  idea: "Uma plataforma para arquivar e comparar ferramentas de design, com vidro líquido e uma navegação que respira.",
  audience: "Designers e developers que escolhem ferramentas todas as semanas",
  project: "web",
  budget: "zero",
  os: "windows",
  language: "typescript",
  experience: "beginner",
  style: "liquid-glass",
  goal: "prototype",
  platform: "both",
};

export const VISION_DEMO_INPUT_EN: VisionInput = {
  idea: "A platform to archive and compare design tools, with liquid glass and navigation that breathes.",
  audience: "Designers and developers who choose tools every week",
  project: "web",
  budget: "zero",
  os: "windows",
  language: "typescript",
  experience: "beginner",
  style: "liquid-glass",
  goal: "prototype",
  platform: "both",
};

export const VISION_COUNT = EFFECT_ENTRIES.length;
