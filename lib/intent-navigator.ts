/**
 * Navigation by intent.
 *
 * A visitor should not need to know tool names. Each sentence maps to a real
 * goal page that assembles resources, trails, effects, styles and prompts from
 * existing verified modules. Nothing here invents a destination.
 */
import { GOAL_BY_ID, goalsForQuery } from "@/lib/goals";

export type IntentEntry = {
  id: string;
  phrase: { pt: string; en: string };
  goalId: string;
  /** What the visitor will find on the goal page. */
  outcome: { pt: string; en: string };
};

export const INTENT_ENTRIES: IntentEntry[] = [
  {
    id: "site-impressionante",
    phrase: { pt: "Quero criar um site impressionante.", en: "I want to build an impressive website." },
    goalId: "site-impressionante",
    outcome: {
      pt: "Efeitos com demonstração real, bibliotecas, estilos visuais e um percurso de arranque.",
      en: "Effects with real demos, libraries, visual styles and a starter trail.",
    },
  },
  {
    id: "melhorar-design",
    phrase: { pt: "Quero melhorar o design do meu projeto.", en: "I want to improve my project's design." },
    goalId: "melhorar-design",
    outcome: {
      pt: "Estúdios de tipografia e cor, componentes reutilizáveis e regras de hierarquia.",
      en: "Type and colour studios, reusable components and hierarchy rules.",
    },
  },
  {
    id: "esfera-3d",
    phrase: { pt: "Quero adicionar uma esfera 3D interativa.", en: "I want to add an interactive 3D sphere." },
    goalId: "esfera-3d",
    outcome: {
      pt: "Esfera de partículas, orbs, shaders e laboratório 3D com parâmetros reais.",
      en: "Particle sphere, orbs, shaders and a 3D lab with real parameters.",
    },
  },
  {
    id: "vidro-liquido",
    phrase: { pt: "Quero animações semelhantes a vidro líquido.", en: "I want animations that look like liquid glass." },
    goalId: "liquid-glass",
    outcome: {
      pt: "Material nativo vs aproximação web, refração, custo de GPU e alternativas acessíveis.",
      en: "Native material vs web approximation, refraction, GPU cost and accessible alternatives.",
    },
  },
  {
    id: "ia-local",
    phrase: { pt: "Quero uma IA que funcione no meu computador.", en: "I want AI that runs on my computer." },
    goalId: "ia-local",
    outcome: {
      pt: "Ollama, LM Studio e alternativas, com estimador de RAM/VRAM antes de descarregar.",
      en: "Ollama, LM Studio and alternatives, with a RAM/VRAM estimator before downloading.",
    },
  },
  {
    id: "aprender-programar",
    phrase: { pt: "Quero aprender a programar do zero.", en: "I want to learn programming from scratch." },
    goalId: "learn-programming",
    outcome: {
      pt: "Trilhas ordenadas, fundamentos de HTML, CSS e JavaScript e prática com projeto.",
      en: "Ordered trails, HTML, CSS and JavaScript basics and practice with a project.",
    },
  },
  {
    id: "apis-gratuitas",
    phrase: { pt: "Quero descobrir APIs gratuitas.", en: "I want to discover free APIs." },
    goalId: "apis-gratuitas",
    outcome: {
      pt: "API Hub com acesso, chave, cartão e limites declarados, mais o radar local de IA.",
      en: "API Hub with declared access, key, card and limits, plus the local AI radar.",
    },
  },
  {
    id: "meu-assistente",
    phrase: { pt: "Quero criar o meu próprio assistente.", en: "I want to build my own assistant." },
    goalId: "meu-assistente",
    outcome: {
      pt: "Prompt de sistema, agentes, skills, MCPs e ligação a modelos locais ou APIs.",
      en: "System prompt, agents, skills, MCPs and connection to local models or APIs.",
    },
  },
  {
    id: "app-desktop",
    phrase: { pt: "Quero desenvolver uma aplicação desktop.", en: "I want to build a desktop application." },
    goalId: "desktop-app",
    outcome: {
      pt: "Electron, Tauri, Flutter e .NET, com empacotamento, atualizações e assinatura.",
      en: "Electron, Tauri, Flutter and .NET, with packaging, updates and signing.",
    },
  },
  {
    id: "desempenho-site",
    phrase: { pt: "Quero melhorar o desempenho do meu site.", en: "I want to improve my website's performance." },
    goalId: "desempenho-site",
    outcome: {
      pt: "Medição, Core Web Vitals, custo de GPU dos efeitos e verificação em mobile.",
      en: "Measurement, Core Web Vitals, effect GPU cost and mobile verification.",
    },
  },
];

export const INTENT_BY_ID = new Map(INTENT_ENTRIES.map((entry) => [entry.id, entry]));

/** Only intents whose goal page exists are returned. */
export function validIntentEntries(): IntentEntry[] {
  return INTENT_ENTRIES.filter((entry) => GOAL_BY_ID.has(entry.goalId));
}

/** Match a free sentence to existing intent entries through the goal matcher. */
export function intentsForQuery(query: string, limit = 3): IntentEntry[] {
  const goals = goalsForQuery(query, limit + 2);
  const matched: IntentEntry[] = [];
  for (const goal of goals) {
    const entry = INTENT_ENTRIES.find((candidate) => candidate.goalId === goal.id);
    if (entry && !matched.includes(entry)) matched.push(entry);
  }
  return matched.slice(0, limit);
}
