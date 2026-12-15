"use client";

import { useSyncExternalStore } from "react";

/**
 * Optional guided tutorial over the real interface.
 *
 * Every step points at a real route and, when it exists, a real element. When
 * the element is missing (different route, hidden panel, engine not started)
 * the tour shows the same explanation in a centred card instead of waiting for
 * a target that will never appear.
 *
 * Progress is local only, like every other personal store in DevDocX.
 */

export type TourStep = {
  id: string;
  href: string;
  /** Optional real element. Steps without one are valid. */
  target?: string;
  /** Route-level anchor used when the selector is not on the page. */
  title: { pt: string; en: string };
  why: { pt: string; en: string };
  task: { pt: string; en: string };
  verify: { pt: string; en: string };
};

export const TOUR_STEPS: TourStep[] = [
  {
    id: "intent",
    href: "/",
    target: '[data-tour="intents"]',
    title: { pt: "Escolhe o que queres criar", en: "Choose what you want to create" },
    why: {
      pt: "A homepage começa pela tua intenção, não por uma lista de ferramentas. Assim não precisas de saber o nome de nada para começar.",
      en: "The home page starts from your intent, not from a tool list. You do not need to know any product name to begin.",
    },
    task: {
      pt: "Lê os nove caminhos e escolhe o mais próximo do que queres fazer. Podes mudar depois.",
      en: "Read the nine paths and pick the one closest to what you want to do. You can change it later.",
    },
    verify: {
      pt: "Abriste uma página que fala do teu objetivo, não de uma categoria técnica.",
      en: "You opened a page that talks about your goal, not a technical category.",
    },
  },
  {
    id: "search",
    href: "/",
    target: '[data-tour="search"]',
    title: { pt: "Usa a pesquisa global", en: "Use global search" },
    why: {
      pt: "A pesquisa entende linguagem normal e procura no catálogo inteiro, sem inventar resultados.",
      en: "Search understands plain language and looks through the whole catalogue without inventing results.",
    },
    task: {
      pt: "Carrega em Ctrl K (⌘K no Mac) e escreve o que queres fazer, por exemplo «abrir um ficheiro Excel».",
      en: "Press Ctrl K (⌘K on a Mac) and type what you want to do, for example “open an Excel file”.",
    },
    verify: {
      pt: "Vês resultados com nome, preço e licença. Se não houver, a pesquisa diz que não encontrou.",
      en: "You see results with name, price and licence. If there are none, search says so.",
    },
  },
  {
    id: "category",
    href: "/explore",
    target: '[data-tour="catalog-filters"]',
    title: { pt: "Explora uma categoria", en: "Explore a category" },
    why: {
      pt: "Os filtros mostram o que existe antes de escolheres. Preço e licença são campos diferentes e ambos importam.",
      en: "Filters show what exists before you choose. Price and licence are different fields and both matter.",
    },
    task: {
      pt: "Abre o catálogo e filtra por preço gratuito e pelo teu sistema operativo.",
      en: "Open the catalogue and filter by free price and by your operating system.",
    },
    verify: {
      pt: "Todos os cartões visíveis cumprem os filtros escolhidos.",
      en: "Every visible card meets the filters you chose.",
    },
  },
  {
    id: "demo",
    href: "/effects",
    title: { pt: "Experimenta uma demonstração", en: "Try a demonstration" },
    why: {
      pt: "Ver o efeito a correr evita escolher pelo nome ou por uma imagem que pode não corresponder.",
      en: "Seeing the effect run avoids choosing by name or by an image that may not match.",
    },
    task: {
      pt: "Abre o Effect Atlas e ativa uma demonstração. Se o modo gráfico estiver em Essencial, aparece um poster e a explicação do que falta.",
      en: "Open the Effect Atlas and start a demonstration. In Essential mode you get a poster and an explanation of what is off.",
    },
    verify: {
      pt: "A demonstração corre ou dizes porquê não corre, sem ecrã vazio.",
      en: "The demonstration runs, or you can say why it does not, with no blank screen.",
    },
  },
  {
    id: "personalise",
    href: "/lab",
    title: { pt: "Personaliza um efeito", en: "Customise an effect" },
    why: {
      pt: "Os parâmetros mostram o custo real de cada escolha: mais blur custa desempenho, mais contraste custa legibilidade.",
      en: "Parameters show the real cost of each choice: more blur costs performance, more contrast costs readability.",
    },
    task: {
      pt: "Muda um parâmetro e observa o resultado. Repõe os valores iniciais antes de sair.",
      en: "Change one parameter and watch the result. Reset the values before you leave.",
    },
    verify: {
      pt: "Consegues explicar o que mudou e o que aconteceria num telemóvel mais lento.",
      en: "You can explain what changed and what would happen on a slower phone.",
    },
  },
  {
    id: "save",
    href: "/explore",
    title: { pt: "Guarda um recurso", en: "Save a resource" },
    why: {
      pt: "Guardar evita repetir a pesquisa. Os favoritos ficam neste browser, sem conta.",
      en: "Saving avoids repeating the search. Favourites stay in this browser, with no account.",
    },
    task: {
      pt: "No cartão de um recurso, carrega no marcador. Abre Favoritos para confirmar.",
      en: "On a resource card, press the bookmark. Open Favourites to confirm.",
    },
    verify: {
      pt: "O recurso aparece em Favoritos e continua lá depois de recarregares a página.",
      en: "The resource appears in Favourites and is still there after you reload the page.",
    },
  },
  {
    id: "collection",
    href: "/collections",
    title: { pt: "Cria uma coleção", en: "Create a collection" },
    why: {
      pt: "Uma coleção agrupa o que pertence ao mesmo projeto, em vez de uma lista sem contexto.",
      en: "A collection groups what belongs to the same project, instead of a list without context.",
    },
    task: {
      pt: "Cria uma coleção com um nome concreto e junta dois recursos que usarias juntos.",
      en: "Create a collection with a concrete name and add two resources you would use together.",
    },
    verify: {
      pt: "A coleção abre com os dois recursos e um link para cada ficha.",
      en: "The collection opens with both resources and a link to each record.",
    },
  },
  {
    id: "assistant",
    href: "/assistant",
    target: '[data-tour="assistant-composer"]',
    title: { pt: "Pede ajuda ao assistente", en: "Ask the assistant for help" },
    why: {
      pt: "O assistente transforma um objetivo em requisitos, tecnologias e passos. Funciona sem fornecedor de IA, em modo de pesquisa.",
      en: "The assistant turns a goal into requirements, technologies and steps. It works without an AI provider, in search mode.",
    },
    task: {
      pt: "Descreve um projeto teu, por exemplo «quero criar um antivírus defensivo».",
      en: "Describe one of your projects, for example “I want to build a defensive antivirus”.",
    },
    verify: {
      pt: "A resposta diz o que o projeto envolve, a dificuldade e o que falta saber.",
      en: "The answer says what the project involves, its difficulty and what is still unknown.",
    },
  },
  {
    id: "project",
    href: "/build",
    title: { pt: "Começa um projeto", en: "Start a project" },
    why: {
      pt: "O percurso reúne ideia, tecnologias e tarefas num só plano que fica guardado neste browser.",
      en: "The path brings idea, technologies and tasks into one plan that stays in this browser.",
    },
    task: {
      pt: "Abre «Criar projeto», descreve a ideia e confirma o plano antes de criar tarefas.",
      en: "Open “Build project”, describe the idea and confirm the plan before creating tasks.",
    },
    verify: {
      pt: "O projeto aparece no Workspace com as tarefas que confirmaste.",
      en: "The project appears in the Workspace with the tasks you confirmed.",
    },
  },
];

export type TourStatus = "new" | "active" | "paused" | "done" | "dismissed";

export type TourState = {
  version: 1;
  status: TourStatus;
  step: number;
  seen: string[];
  updatedAt: string;
};

const KEY = "ddx-tour-v1";
const EVENT = "ddx-tour-change";
export const TOUR_OPEN_EVENT = "ddx-tour-open";

let cache: string | null = null;

export const EMPTY_TOUR: TourState = {
  version: 1,
  status: "new",
  step: 0,
  seen: [],
  updatedAt: "",
};

export function parseTour(raw: string): TourState {
  if (!raw.startsWith("{")) return EMPTY_TOUR;
  try {
    const value = JSON.parse(raw) as Partial<TourState>;
    const status =
      value.status === "active" || value.status === "paused" || value.status === "done" || value.status === "dismissed"
        ? value.status
        : "new";
    const step = Number.isInteger(value.step) ? Math.min(Math.max(0, value.step as number), TOUR_STEPS.length - 1) : 0;
    return {
      version: 1,
      status,
      step,
      seen: Array.isArray(value.seen)
        ? value.seen.filter((id): id is string => TOUR_STEPS.some((item) => item.id === id))
        : [],
      updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : "",
    };
  } catch {
    return EMPTY_TOUR;
  }
}

function readRaw(): string {
  if (cache !== null) return cache;
  try {
    cache = localStorage.getItem(KEY) ?? "";
  } catch {
    cache = "";
  }
  return cache;
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getServerSnapshot(): string {
  return "ssr";
}

function write(next: TourState) {
  cache = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, cache);
  } catch {
    /* private mode: this session only */
  }
  window.dispatchEvent(new Event(EVENT));
}

function patch(changes: Partial<TourState>) {
  const current = parseTour(readRaw());
  write({ ...current, ...changes, version: 1, updatedAt: new Date().toISOString() });
}

export function startTour(step = 0) {
  const current = parseTour(readRaw());
  patch({
    status: "active",
    step: Math.min(Math.max(0, step), TOUR_STEPS.length - 1),
    seen: current.seen,
  });
}

/** Opens the tour from a button, even when it is already running. */
export function openTour(mode: "welcome" | "restart" | "resume" = "resume") {
  window.dispatchEvent(new CustomEvent(TOUR_OPEN_EVENT, { detail: mode }));
}

export function setTourStep(step: number) {
  patch({ status: "active", step: Math.min(Math.max(0, step), TOUR_STEPS.length - 1) });
}

export function markStepSeen(id: string) {
  const current = parseTour(readRaw());
  if (current.seen.includes(id)) return;
  patch({ seen: [...current.seen, id] });
}

/**
 * Advances from the stored step, not from the rendered one. Two quick presses
 * on "Next" used to read the same closure and lose a step, and the final press
 * could complete the tour with eight of nine steps marked as seen.
 */
export function advanceTour(): { step: number; href: string; done: boolean } | null {
  const current = parseTour(readRaw());
  if (current.status !== "active") return null;
  const step = TOUR_STEPS[current.step];
  if (!step) return null;
  const seen = current.seen.includes(step.id) ? current.seen : [...current.seen, step.id];
  if (current.step >= TOUR_STEPS.length - 1) {
    patch({ status: "done", step: 0, seen });
    return { step: current.step, href: step.href, done: true };
  }
  const next = current.step + 1;
  patch({ status: "active", step: next, seen });
  return { step: next, href: TOUR_STEPS[next]?.href ?? step.href, done: false };
}

export function pauseTour() {
  patch({ status: "paused" });
}

export function completeTour() {
  patch({ status: "done", step: 0 });
}

export function dismissWelcome() {
  patch({ status: "dismissed" });
}

export function resetTour() {
  write({ ...EMPTY_TOUR, status: "active", updatedAt: new Date().toISOString() });
}

/** Stops the tour and marks it as not started, without erasing what was seen. */
export function leaveTour() {
  patch({ status: "dismissed" });
}

export function useTour(): { state: TourState; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, readRaw, getServerSnapshot);
  return { state: raw === "ssr" ? EMPTY_TOUR : parseTour(raw), ready: raw !== "ssr" };
}

export function tourProgress(state: TourState): number {
  return Math.round((state.seen.length / TOUR_STEPS.length) * 100);
}
