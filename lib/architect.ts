import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { PLAN_CONTENT } from "@/lib/architect-content";

/**
 * Deterministic project architect.
 *
 * The plan is written in `lib/architect-content.ts` and resolved here against
 * the real catalogue. A technology that does not exist in the catalogue is
 * dropped and reported as missing — nothing is invented to fill a gap.
 */

export type Lang = "pt" | "en";
export type Copy = { pt: string; en: string };

export type ProjectKind =
  | "antivirus"
  | "website"
  | "desktop"
  | "mobile"
  | "game"
  | "saas"
  | "os"
  | "video-editor"
  | "ai-assistant"
  | "productivity";

export type Experience = "beginner" | "intermediate" | "expert";

export type ArchitectInput = {
  idea: string;
  os?: string[];
  budget?: "free" | "mixed";
  experience?: Experience;
  features?: string[];
};

export type TechGroup = {
  role: Copy;
  options: string[];
  why: Copy;
};

export type Layer = {
  layer: Copy;
  choice: Copy;
  note: Copy;
};

export type PlanContent = {
  kind: ProjectKind;
  title: Copy;
  summary: Copy;
  difficulty: { score: 1 | 2 | 3 | 4 | 5; label: Copy };
  knowledge: Copy[];
  os: Copy;
  tech: TechGroup[];
  tools: TechGroup[];
  architecture: Layer[];
  alternatives: { for: Copy; options: string[]; note: Copy }[];
  learning: { label: Copy; href: string }[];
  steps: { title: Copy; detail: Copy; tasks: Copy[] }[];
  security: Copy[];
  validation: Copy[];
  next: Copy[];
  questions: Copy[];
  caveat?: Copy;
};

export type TechPick = {
  role: string;
  name: string;
  slug: string;
  url: string;
  pricing: string;
  license: string;
  why: string;
  /** Kept from the catalogue row so the card can name its layer honestly. */
  category: string;
  tags: string[];
};

export type ArchitectPlan = {
  kind: ProjectKind;
  title: string;
  summary: string;
  difficulty: { score: number; label: string };
  knowledge: string[];
  os: string;
  technologies: TechPick[];
  architecture: { layer: string; choice: string; note: string }[];
  tools: TechPick[];
  alternatives: { role: string; options: string[]; note: string }[];
  learning: { label: string; href: string }[];
  steps: { title: string; detail: string; tasks: string[] }[];
  security: string[];
  validation: string[];
  next: string[];
  caveat?: string;
  questions: string[];
  assumptions: string[];
  missing: string[];
  /** Compact text used when no AI provider is configured. */
  answer: string;
  /** Compact block given to the model so its prose follows the same plan. */
  brief: string;
};

const KIND_KEYWORDS: { kind: ProjectKind; words: string[] }[] = [
  {
    kind: "antivirus",
    words: [
      "antivírus", "antivirus", "antimalware", "malware", "vírus", "virus", "scanner de ficheiros",
      "file scanner", "endpoint protection", "proteção em tempo real", "real-time protection",
    ],
  },
  {
    kind: "os",
    words: ["sistema operativo", "operating system", "kernel", "bootloader", "nigoros", "distro", "linux from scratch"],
  },
  {
    kind: "video-editor",
    words: ["editor de vídeo", "video editor", "editar vídeo", "edit video", "timeline", "montagem de vídeo", "video editing"],
  },
  {
    kind: "ai-assistant",
    words: ["assistente de ia", "ai assistant", "chatbot", "agente de ia", "ai agent", "llm", "modelo local", "local model", "rag"],
  },
  {
    kind: "game",
    words: ["jogo", "jogos", "game", "games", "plataformas 2d", "roguelike", "fps", "pixel art", "unity", "godot"],
  },
  {
    kind: "mobile",
    words: ["aplicação mobile", "mobile app", "telemóvel", "telemovel", "android", "ios", "app store", "play store"],
  },
  {
    kind: "saas",
    words: ["saas", "subscrição", "subscription", "multi-tenant", "multitenant", "faturação", "billing", "produto por subscrição"],
  },
  {
    kind: "desktop",
    words: ["aplicação desktop", "desktop app", "programa para windows", "windows app", "aplicação nativa", "native app", "electron", "tauri"],
  },
  {
    kind: "productivity",
    words: ["produtividade", "productivity", "gestor de tarefas", "task manager", "notas", "notes", "calendário", "calendar", "wiki pessoal"],
  },
  {
    kind: "website",
    words: ["website", "site", "sítio", "landing page", "portfolio", "portefólio", "blog", "loja online", "e-commerce", "web app", "frontend"],
  },
];

export function detectKind(idea: string): ProjectKind | null {
  const text = idea.toLowerCase();
  // Count of matched keywords wins; a tie goes to the earlier, more specific
  // kind. A long generic phrase must not beat a named project.
  let best: { kind: ProjectKind; count: number } | null = null;
  for (const entry of KIND_KEYWORDS) {
    const count = entry.words.filter((word) => text.includes(word)).length;
    if (count > 0 && (!best || count > best.count)) best = { kind: entry.kind, count };
  }
  return best?.kind ?? null;
}

const NAME_INDEX = new Map<string, (typeof RESOURCES)[number]>();
for (const resource of RESOURCES) {
  const key = resource.name.toLowerCase();
  if (!NAME_INDEX.has(key)) NAME_INDEX.set(key, resource);
}

function resolveOne(candidates: string[]) {
  for (const candidate of candidates) {
    const direct = RESOURCE_BY_SLUG.get(candidate) ?? NAME_INDEX.get(candidate.toLowerCase());
    if (direct) return direct;
  }
  return null;
}

/** Free means free or a real free plan. Paid picks are removed, never relabelled. */
function isAffordable(pricing: string): boolean {
  return pricing === "free" || pricing === "freemium" || pricing === "student" || pricing === "trial";
}

function resolveGroups(
  groups: TechGroup[],
  lang: Lang,
  budget: "free" | "mixed",
  missing: string[],
): TechPick[] {
  const picks: TechPick[] = [];
  for (const group of groups) {
    const resource = resolveOne(group.options);
    if (!resource) {
      missing.push(group.options[0] ?? group.role[lang]);
      continue;
    }
    if (budget === "free" && !isAffordable(resource.pricing)) {
      missing.push(`${resource.name} (${lang === "en" ? "not free" : "não gratuito"})`);
      continue;
    }
    picks.push({
      role: group.role[lang],
      name: resource.name,
      slug: resource.slug,
      url: resource.url,
      pricing: resource.pricing,
      license: resource.license,
      why: group.why[lang],
      category: resource.category,
      tags: resource.tags,
    });
  }
  return picks;
}

function questionList(content: PlanContent, input: ArchitectInput, lang: Lang): string[] {
  const list: string[] = [];
  if (!input.os?.length) list.push(content.os[lang]);
  if (!input.budget) {
    list.push(
      lang === "en"
        ? "Do you need everything free, or can a paid licence be justified?"
        : "Precisas de tudo gratuito ou uma licença paga pode justificar-se?",
    );
  }
  return [...list, ...content.questions.map((item) => item[lang])];
}

export function planProject(input: ArchitectInput, lang: Lang = "pt"): ArchitectPlan | null {
  const kind = detectKind(input.idea);
  if (!kind) return null;
  const content = PLAN_CONTENT[kind];
  const missing: string[] = [];
  const assumptions: string[] = [];
  const budget = input.budget ?? "mixed";

  if (!input.os?.length) {
    assumptions.push(
      lang === "en"
        ? "No operating system was stated, so the plan starts from the one the project kind usually targets. Confirm it before installing anything."
        : "Não foi indicado sistema operativo, por isso o plano parte do que este tipo de projeto costuma usar. Confirma antes de instalar.",
    );
  }
  if (!input.budget) {
    assumptions.push(
      lang === "en"
        ? "No budget was stated: free and open-source options come first, and paid options stay labelled as paid."
        : "Não foi indicado orçamento: as opções gratuitas e open source vêm primeiro, e as pagas continuam marcadas como pagas.",
    );
  }

  const technologies = resolveGroups(content.tech, lang, budget, missing);
  const tools = resolveGroups(content.tools, lang, budget, missing);

  if (technologies.length === 0) return null;

  const os = input.os?.length
    ? input.os.join(", ")
    : lang === "en"
      ? "Confirm before starting"
      : "Confirmar antes de começar";

  const steps = content.steps.map((step) => ({
    title: step.title[lang],
    detail: step.detail[lang],
    tasks: step.tasks.map((task) => task[lang]),
  }));

  const plan: Omit<ArchitectPlan, "answer" | "brief"> = {
    kind,
    title: content.title[lang],
    summary: content.summary[lang],
    difficulty: { score: content.difficulty.score, label: content.difficulty.label[lang] },
    knowledge: content.knowledge.map((item) => item[lang]),
    os,
    technologies,
    architecture: content.architecture.map((layer) => ({
      layer: layer.layer[lang],
      choice: layer.choice[lang],
      note: layer.note[lang],
    })),
    tools,
    alternatives: content.alternatives.map((alternative) => ({
      role: alternative.for[lang],
      options: alternative.options,
      note: alternative.note[lang],
    })),
    learning: content.learning.map((item) => ({ label: item.label[lang], href: item.href })),
    steps,
    security: content.security.map((item) => item[lang]),
    validation: content.validation.map((item) => item[lang]),
    next: content.next.map((item) => item[lang]),
    caveat: content.caveat?.[lang],
    questions: questionList(content, input, lang),
    assumptions,
    missing,
  };

  return { ...plan, answer: buildAnswer(plan, lang), brief: buildBrief(plan, lang) };
}

function lines(title: string, items: string[]): string {
  if (!items.length) return "";
  return `${title}\n${items.map((item) => `- ${item}`).join("\n")}\n\n`;
}

function buildAnswer(plan: Omit<ArchitectPlan, "answer" | "brief">, lang: Lang): string {
  const en = lang === "en";
  const tech = plan.technologies.map((item) => `${item.name} — ${item.role}: ${item.why}`);
  const arch = plan.architecture.map((layer) => `${layer.layer} → ${layer.choice}. ${layer.note}`);
  const steps = plan.steps.map((step, index) => `${index + 1}. ${step.title}: ${step.detail}`);
  return [
    en ? `# ${plan.title}` : `# ${plan.title}`,
    plan.summary,
    en ? `Difficulty: ${plan.difficulty.score}/5 (${plan.difficulty.label}).` : `Dificuldade: ${plan.difficulty.score}/5 (${plan.difficulty.label}).`,
    "",
    lines(en ? "What you need to know" : "O que precisas de saber", plan.knowledge),
    lines(en ? "Technologies and why" : "Tecnologias e porquê", tech),
    lines(en ? "Architecture" : "Arquitetura", arch),
    lines(en ? "Plan" : "Plano", steps),
    lines(en ? "Security care" : "Cuidados de segurança", plan.security),
    lines(en ? "How to validate" : "Como validar", plan.validation),
    lines(en ? "Still open" : "Ainda em aberto", plan.questions),
    plan.caveat ?? "",
  ]
    .filter(Boolean)
    .join("\n");
}

function buildBrief(plan: Omit<ArchitectPlan, "answer" | "brief">, lang: Lang): string {
  const en = lang === "en";
  const lines = [
    en ? "DETERMINISTIC PLAN (already resolved against the catalogue; do not replace it):" : "PLANO DETERMINÍSTICO (já resolvido no catálogo; não o substituas):",
    `${plan.title} — ${plan.summary}`,
    `${en ? "Difficulty" : "Dificuldade"}: ${plan.difficulty.score}/5 ${plan.difficulty.label}`,
    `${en ? "Technologies" : "Tecnologias"}: ${plan.technologies.map((item) => `${item.name} (${item.slug})`).join(", ")}`,
    `${en ? "Architecture" : "Arquitetura"}: ${plan.architecture.map((layer) => `${layer.layer} → ${layer.choice}`).join("; ")}`,
    `${en ? "Steps" : "Passos"}: ${plan.steps.map((step) => step.title).join(" → ")}`,
    plan.caveat ? `${en ? "Caveat" : "Ressalva"}: ${plan.caveat}` : "",
    en
      ? "Explain this plan, keep every technology listed, and say plainly what still needs a decision."
      : "Explica este plano, mantém todas as tecnologias listadas e diz com clareza o que ainda precisa de decisão.",
  ];
  return lines.filter(Boolean).join("\n");
}

export { PLAN_CONTENT };
