import type { ArchitectPlan } from "@/lib/architect";
import {
  addItem,
  commitWorkspace,
  createProject,
  readWorkspace,
  type WorkspaceItem,
} from "@/lib/workspace";

/**
 * Turns a reviewed plan into Workspace items. Nothing is created until the
 * person confirms: this module is only called from an explicit button.
 */
export function addPlanToWorkspace(
  plan: ArchitectPlan,
  options: { name?: string; tasks?: string[]; note?: string } = {},
): string | null {
  const name = (options.name ?? plan.title).trim().slice(0, 200) || plan.title;
  let state = createProject(readWorkspace(), {
    name,
    summary: plan.summary.slice(0, 600),
  });
  const projectId = state.projects[state.projects.length - 1]?.id;
  if (!projectId) return null;

  const add = (item: Omit<WorkspaceItem, "id">) => {
    if (!item.title.trim()) return;
    state = addItem(state, projectId, item);
  };

  for (const tech of plan.technologies) {
    add({
      kind: "tool",
      title: tech.name,
      slug: tech.slug,
      url: tech.url,
      note: `${tech.role} — ${tech.why}`.slice(0, 2000),
    });
  }
  for (const step of plan.steps) {
    for (const task of step.tasks) {
      add({ kind: "task", title: `${step.title}: ${task}`.slice(0, 200), done: false });
    }
  }
  for (const extra of options.tasks ?? []) {
    add({ kind: "task", title: extra.slice(0, 200), done: false });
  }
  for (const item of plan.learning.slice(0, 4)) {
    add({ kind: "tutorial", title: item.label, url: item.href.startsWith("http") ? item.href : undefined, note: item.href });
  }
  if (plan.architecture.length > 0) {
    add({
      kind: "note",
      title: "Arquitetura",
      note: plan.architecture.map((layer) => `${layer.layer} → ${layer.choice}: ${layer.note}`).join("\n").slice(0, 2000),
    });
  }
  if (options.note) add({ kind: "note", title: "Escolhas do projeto", note: options.note.slice(0, 2000) });

  commitWorkspace(state);
  return projectId;
}

/** Markdown that a person can save, paste into a repository or give to an agent. */
export function planMarkdown(plan: ArchitectPlan, input: { name?: string; design?: string; os?: string[] } = {}): string {
  const lines: string[] = [
    `# ${input.name || plan.title}`,
    "",
    plan.summary,
    "",
    `Dificuldade: ${plan.difficulty.score}/5 — ${plan.difficulty.label}`,
    `Sistemas: ${(input.os?.length ? input.os.join(", ") : plan.os)}`,
    input.design ? `Referência de design: ${input.design}` : "",
    "",
    "## Tecnologias",
    ...plan.technologies.map((tech) => `- ${tech.name} — ${tech.role}: ${tech.why}${tech.url ? ` (${tech.url})` : ""}`),
    "",
    "## Arquitetura",
    ...plan.architecture.map((layer) => `- ${layer.layer} → ${layer.choice}. ${layer.note}`),
    "",
    "## Plano",
    ...plan.steps.flatMap((step, index) => [
      `${index + 1}. ${step.title} — ${step.detail}`,
      ...step.tasks.map((task) => `   - [ ] ${task}`),
    ]),
    "",
    "## Cuidados",
    ...plan.security.map((item) => `- ${item}`),
    "",
    "## Validação",
    ...plan.validation.map((item) => `- ${item}`),
  ];
  if (plan.caveat) lines.push("", "## Ressalva", plan.caveat);
  if (plan.missing.length > 0) lines.push("", "## Sem correspondência no catálogo", ...plan.missing.map((item) => `- ${item}`));
  lines.push("", "_Plano gerado localmente pelo DevDocX. Não executa comandos nem instala software._");
  return lines.filter((line) => line !== undefined).join("\n");
}

export type BlueprintDraft = {
  version: 1;
  step: number;
  idea: string;
  name: string;
  os: string[];
  budget: "free" | "mixed";
  experience: "beginner" | "intermediate" | "expert";
  design: string;
  features: string[];
  selected: string[];
};

export const EMPTY_DRAFT: BlueprintDraft = {
  version: 1,
  step: 0,
  idea: "",
  name: "",
  os: [],
  budget: "mixed",
  experience: "beginner",
  design: "",
  features: [],
  selected: [],
};

const DRAFT_KEY = "ddx-blueprint-v1";

export function readDraft(): BlueprintDraft {
  if (typeof window === "undefined") return EMPTY_DRAFT;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return EMPTY_DRAFT;
    const value = JSON.parse(raw) as Partial<BlueprintDraft>;
    return {
      version: 1,
      step: Number.isInteger(value.step) ? Math.min(Math.max(0, value.step as number), 4) : 0,
      idea: typeof value.idea === "string" ? value.idea.slice(0, 600) : "",
      name: typeof value.name === "string" ? value.name.slice(0, 200) : "",
      os: Array.isArray(value.os) ? value.os.filter((item): item is string => typeof item === "string").slice(0, 4) : [],
      budget: value.budget === "free" ? "free" : "mixed",
      experience:
        value.experience === "intermediate" || value.experience === "expert" ? value.experience : "beginner",
      design: typeof value.design === "string" ? value.design.slice(0, 80) : "",
      features: Array.isArray(value.features)
        ? value.features.filter((item): item is string => typeof item === "string").slice(0, 12)
        : [],
      selected: Array.isArray(value.selected)
        ? value.selected.filter((item): item is string => typeof item === "string").slice(0, 40)
        : [],
    };
  } catch {
    return EMPTY_DRAFT;
  }
}

export function writeDraft(draft: BlueprintDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* storage blocked: the page keeps the in-memory draft */
  }
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
