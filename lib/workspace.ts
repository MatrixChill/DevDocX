/**
 * Local workspace: projects made of typed items, stored in this browser only.
 *
 * There is no account and no server: the state lives in `localStorage` under a
 * versioned key, and every exported file is produced from that state. Imports
 * are validated before replacing anything.
 */

export type WorkspaceItemKind =
  | "tool"
  | "library"
  | "skill"
  | "prompt"
  | "extension"
  | "recipe"
  | "effect"
  | "experience"
  | "tutorial"
  | "reference"
  | "stack"
  | "note"
  | "task";

export type WorkspaceItem = {
  id: string;
  kind: WorkspaceItemKind;
  title: string;
  /** Catalogue slug when the item came from DevDocX. */
  slug?: string;
  url?: string;
  note?: string;
  done?: boolean;
};

export type WorkspaceProject = {
  id: string;
  name: string;
  summary: string;
  items: WorkspaceItem[];
  createdAt: string;
  updatedAt: string;
};

export type WorkspaceState = {
  version: 1;
  projects: WorkspaceProject[];
};

export const WORKSPACE_STORAGE_KEY = "ddx-workspace-v1";

export const WORKSPACE_KINDS: { id: WorkspaceItemKind; label: string; hint: string }[] = [
  { id: "tool", label: "Ferramenta", hint: "Do catálogo ou escrita à mão" },
  { id: "library", label: "Biblioteca", hint: "Dependência que vais instalar" },
  { id: "skill", label: "Skill", hint: "Instruções para o agente" },
  { id: "prompt", label: "Prompt", hint: "Instrução reutilizável" },
  { id: "extension", label: "Extensão", hint: "IDE, browser ou plugin" },
  { id: "recipe", label: "Receita", hint: "Combinação de design" },
  { id: "effect", label: "Efeito", hint: "Do Effect Atlas" },
  { id: "experience", label: "Experiência", hint: "Demonstração de uma plataforma de design" },
  { id: "tutorial", label: "Tutorial", hint: "Passo a passo a seguir" },
  { id: "reference", label: "Referência", hint: "Documentação ou exemplo" },
  { id: "stack", label: "Stack", hint: "Ambiente completo" },
  { id: "note", label: "Nota", hint: "Decisão ou observação" },
  { id: "task", label: "Tarefa", hint: "Com estado feito/por fazer" },
];

export function emptyWorkspace(): WorkspaceState {
  return { version: 1, projects: [] };
}

function now(): string {
  return new Date().toISOString();
}

export function newId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${random}`;
}

export function createProject(
  state: WorkspaceState,
  input: { name: string; summary?: string; id?: string },
): WorkspaceState {
  const name = input.name.trim();
  if (!name) return state;
  const project: WorkspaceProject = {
    id: input.id ?? newId("p"),
    name,
    summary: input.summary?.trim() ?? "",
    items: [],
    createdAt: now(),
    updatedAt: now(),
  };
  return { ...state, projects: [...state.projects, project] };
}

export function updateProject(
  state: WorkspaceState,
  projectId: string,
  changes: Partial<Pick<WorkspaceProject, "name" | "summary">>,
): WorkspaceState {
  return {
    ...state,
    projects: state.projects.map((project) =>
      project.id === projectId
        ? {
            ...project,
            name: changes.name?.trim() || project.name,
            summary: changes.summary ?? project.summary,
            updatedAt: now(),
          }
        : project,
    ),
  };
}

export function removeProject(state: WorkspaceState, projectId: string): WorkspaceState {
  return { ...state, projects: state.projects.filter((project) => project.id !== projectId) };
}

export function addItem(
  state: WorkspaceState,
  projectId: string,
  item: Omit<WorkspaceItem, "id"> & { id?: string },
): WorkspaceState {
  const title = item.title.trim();
  if (!title) return state;
  return {
    ...state,
    projects: state.projects.map((project) =>
      project.id === projectId
        ? {
            ...project,
            items: [
              ...project.items,
              {
                ...item,
                title,
                id: item.id ?? newId("i"),
                done: item.kind === "task" ? Boolean(item.done) : undefined,
              },
            ],
            updatedAt: now(),
          }
        : project,
    ),
  };
}

export function removeItem(state: WorkspaceState, projectId: string, itemId: string): WorkspaceState {
  return {
    ...state,
    projects: state.projects.map((project) =>
      project.id === projectId
        ? { ...project, items: project.items.filter((item) => item.id !== itemId), updatedAt: now() }
        : project,
    ),
  };
}

/** Moves an item one position up (-1) or down (1) inside its project. */
export function moveItem(
  state: WorkspaceState,
  projectId: string,
  itemId: string,
  direction: -1 | 1,
): WorkspaceState {
  return {
    ...state,
    projects: state.projects.map((project) => {
      if (project.id !== projectId) return project;
      const index = project.items.findIndex((item) => item.id === itemId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= project.items.length) return project;
      const items = [...project.items];
      [items[index], items[target]] = [items[target]!, items[index]!];
      return { ...project, items, updatedAt: now() };
    }),
  };
}

export function toggleTask(state: WorkspaceState, projectId: string, itemId: string): WorkspaceState {
  return {
    ...state,
    projects: state.projects.map((project) =>
      project.id === projectId
        ? {
            ...project,
            items: project.items.map((item) =>
              item.id === itemId && item.kind === "task" ? { ...item, done: !item.done } : item,
            ),
            updatedAt: now(),
          }
        : project,
    ),
  };
}

export function setItemNote(
  state: WorkspaceState,
  projectId: string,
  itemId: string,
  note: string,
): WorkspaceState {
  return {
    ...state,
    projects: state.projects.map((project) =>
      project.id === projectId
        ? {
            ...project,
            items: project.items.map((item) => (item.id === itemId ? { ...item, note } : item)),
            updatedAt: now(),
          }
        : project,
    ),
  };
}

export function workspaceStats(state: WorkspaceState) {
  const items = state.projects.flatMap((project) => project.items);
  const tasks = items.filter((item) => item.kind === "task");
  return {
    projects: state.projects.length,
    items: items.length,
    tasks: tasks.length,
    done: tasks.filter((task) => task.done).length,
  };
}

export function workspaceMarkdown(state: WorkspaceState): string {
  if (state.projects.length === 0) return "# Workspace DevDocX\n\n_Sem projetos ainda._\n";
  const lines = ["# Workspace DevDocX", "", `_${state.projects.length} projeto(s), exportado localmente._`];
  for (const project of state.projects) {
    lines.push("", `## ${project.name}`, "");
    if (project.summary) lines.push(project.summary, "");
    const grouped = new Map<WorkspaceItemKind, WorkspaceItem[]>();
    for (const item of project.items) {
      grouped.set(item.kind, [...(grouped.get(item.kind) ?? []), item]);
    }
    for (const kind of WORKSPACE_KINDS) {
      const items = grouped.get(kind.id);
      if (!items?.length) continue;
      lines.push(`### ${kind.label}`);
      for (const item of items) {
        const state = item.kind === "task" ? (item.done ? " (feito)" : " (por fazer)") : "";
        const link = item.url ? ` — ${item.url}` : item.slug ? ` — \`${item.slug}\`` : "";
        lines.push(`- ${item.title}${state}${link}`);
        if (item.note) lines.push(`  - ${item.note}`);
      }
      lines.push("");
    }
  }
  return lines.join("\n");
}

export function workspaceJson(state: WorkspaceState): string {
  return JSON.stringify({ ...state, exportedAt: now() }, null, 2);
}

const SAFE_URL = /^https?:\/\//i;
const SAFE_SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/;

/**
 * An imported item is data from a file, so it is rebuilt field by field.
 * `javascript:` URLs, unknown kinds, absurd lengths and non-catalogue slugs are
 * dropped rather than rendered as a link or written to local storage.
 */
function sanitiseItem(value: unknown): WorkspaceItem | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== "string" || typeof item.title !== "string") return null;
  if (typeof item.kind !== "string" || !WORKSPACE_KINDS.some((kind) => kind.id === item.kind)) return null;

  const clean: WorkspaceItem = {
    id: item.id.slice(0, 120),
    kind: item.kind as WorkspaceItemKind,
    title: item.title.slice(0, 200),
  };
  if (typeof item.slug === "string" && SAFE_SLUG.test(item.slug)) clean.slug = item.slug;
  if (typeof item.url === "string" && SAFE_URL.test(item.url)) clean.url = item.url.slice(0, 2000);
  if (typeof item.note === "string" && item.note.trim()) clean.note = item.note.slice(0, 2000);
  if (typeof item.done === "boolean") clean.done = item.done;
  return clean;
}

/** Rejects anything that is not a workspace file; never merges half a project. */
export function parseWorkspace(raw: string): { state: WorkspaceState; error?: string } {
  if (raw.length > 2_000_000) {
    return { state: emptyWorkspace(), error: "O ficheiro é demasiado grande para importar." };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { state: emptyWorkspace(), error: "O ficheiro não é JSON válido." };
  }
  if (!parsed || typeof parsed !== "object") {
    return { state: emptyWorkspace(), error: "O ficheiro não contém um workspace." };
  }
  const candidate = parsed as Record<string, unknown>;
  if (candidate.version !== 1 || !Array.isArray(candidate.projects)) {
    return { state: emptyWorkspace(), error: "Versão de workspace não suportada." };
  }
  const projects: WorkspaceProject[] = [];
  for (const entry of candidate.projects.slice(0, 100)) {
    if (!entry || typeof entry !== "object") continue;
    const project = entry as Record<string, unknown>;
    if (typeof project.id !== "string" || typeof project.name !== "string") continue;
    const items = Array.isArray(project.items)
      ? project.items.slice(0, 500).map(sanitiseItem).filter((item): item is WorkspaceItem => item !== null)
      : [];
    projects.push({
      id: project.id.slice(0, 120),
      name: project.name.slice(0, 200),
      summary: typeof project.summary === "string" ? project.summary : "",
      items,
      createdAt: typeof project.createdAt === "string" ? project.createdAt : now(),
      updatedAt: typeof project.updatedAt === "string" ? project.updatedAt : now(),
    });
  }
  if (projects.length === 0) return { state: emptyWorkspace(), error: "Nenhum projeto válido no ficheiro." };
  return { state: { version: 1, projects } };
}

export function readWorkspace(): WorkspaceState {
  if (typeof window === "undefined") return emptyWorkspace();
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return emptyWorkspace();
    return parseWorkspace(raw).state;
  } catch {
    return emptyWorkspace();
  }
}

export function writeWorkspace(state: WorkspaceState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: the UI keeps the in-memory state */
  }
}

/* ----------------------------------------------------- external store */

let snapshot: WorkspaceState | null = null;
const listeners = new Set<() => void>();
const SERVER_SNAPSHOT: WorkspaceState = { version: 1, projects: [] };

/** Stable snapshot for `useSyncExternalStore`; re-read only after a commit. */
export function getWorkspaceSnapshot(): WorkspaceState {
  if (snapshot === null) snapshot = readWorkspace();
  return snapshot;
}

export function getServerWorkspaceSnapshot(): WorkspaceState {
  return SERVER_SNAPSHOT;
}

export function subscribeWorkspace(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") return () => listeners.delete(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== WORKSPACE_STORAGE_KEY) return;
    snapshot = null;
    listeners.forEach((notify) => notify());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Applies a change, persists it and notifies every subscriber once. */
export function commitWorkspace(next: WorkspaceState): WorkspaceState {
  snapshot = next;
  writeWorkspace(next);
  listeners.forEach((notify) => notify());
  return next;
}
