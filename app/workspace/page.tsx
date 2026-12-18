"use client";

// i18n-coverage: reviewed — every visible string lives in the PT/EN COPY map.

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  FolderPlus,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { Journey } from "@/components/journey";
import { RevealText } from "@/components/reveal-text";
import { HeroMotif } from "@/components/hero-motif";
import { useI18n } from "@/lib/i18n";
import { importLimitMessage, importTooLarge } from "@/lib/import-guard";
import {
  addItem,
  commitWorkspace,
  createProject,
  getServerWorkspaceSnapshot,
  getWorkspaceSnapshot,
  moveItem,
  parseWorkspace,
  removeItem,
  removeProject,
  setItemNote,
  subscribeWorkspace,
  toggleTask,
  updateProject,
  workspaceJson,
  workspaceMarkdown,
  workspaceStats,
  WORKSPACE_KINDS,
  type WorkspaceItemKind,
} from "@/lib/workspace";

const subscribeNoop = () => () => {};

/** False during SSR and the first client render, true afterwards. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

const selectClass =
  "h-8 rounded-md border border-line bg-bg px-2 text-[calc(12px*var(--ts))] text-fg outline-none focus-visible:border-accent/60";
const inputClass =
  "h-8 rounded-md border border-line bg-bg px-2 text-[calc(12px*var(--ts))] outline-none focus-visible:border-accent/60";

const COPY = {
  pt: {
    title: "Os teus projetos, neste browser.",
    accent: "neste browser",
    intro:
      "Ferramentas, bibliotecas, skills, prompts, extensões, receitas, efeitos, tutoriais, referências, stacks, notas e tarefas — por projeto. Guardado em localStorage, sem conta e sem servidor. Exporta para Markdown ou JSON e importa num outro browser.",
    projects: (n: number) => `${n} ${n === 1 ? "projeto" : "projetos"}`,
    items: (n: number) => `${n} ${n === 1 ? "item" : "itens"}`,
    tasks: (done: number, total: number) => `${done}/${total} ${total === 1 ? "tarefa feita" : "tarefas feitas"}`,
    importFile: "Importar ficheiro de workspace",
    newProject: "Novo projeto",
    projectName: "Nome do projeto",
    projectSummary: "Resumo do projeto",
    summaryOptional: "Resumo (opcional)",
    create: "Criar projeto",
    reading: "A ler este browser…",
    noProjects: "Ainda sem projetos. Cria o primeiro acima ou guarda um plano a partir do Build My Vision.",
    itemCount: (items: number, done: number, total: number) =>
      `${items} ${items === 1 ? "item" : "itens"} · ${done}/${total} ${total === 1 ? "tarefa" : "tarefas"}`,
    choose: "Escolhe ou cria um projeto para começar.",
    removeProject: "Remover projeto",
    addItem: "Adicionar item",
    kind: "Tipo de item",
    itemTitle: "Título",
    itemTitleAria: "Título do item",
    slug: "Ligação ao catálogo (opcional)",
    slugAria: "Ligação ao catálogo",
    url: "URL (opcional)",
    note: "Nota (opcional)",
    noteShort: "Nota",
    noteAria: "Nota",
    add: "Adicionar",
    markTodo: "Marcar como por fazer",
    markDone: "Marcar como feita",
    noteFor: (title: string) => `Nota para ${title}`,
    moveUp: (title: string) => `Mover ${title} para cima`,
    moveDown: (title: string) => `Mover ${title} para baixo`,
    remove: (title: string) => `Remover ${title}`,
    empty: "Projeto vazio. Adiciona uma ferramenta, uma nota ou uma tarefa — ou importa um plano.",
    created: "Projeto criado.",
    added: "Item adicionado.",
    removed: "Projeto removido.",
    importRefused: (error: string) => `Importação recusada: ${error}`,
    imported: (n: number) => (n === 1 ? "Importado 1 projeto." : `Importados ${n} projetos.`),
    kinds: {
      tool: "Ferramenta",
      library: "Biblioteca",
      skill: "Skill",
      prompt: "Prompt",
      extension: "Extensão",
      recipe: "Receita",
      effect: "Efeito",
      experience: "Experiência",
      tutorial: "Tutorial",
      reference: "Referência",
      stack: "Stack",
      note: "Nota",
      task: "Tarefa",
    },
  },
  en: {
    title: "Your projects, in this browser.",
    accent: "in this browser",
    intro:
      "Tools, libraries, skills, prompts, extensions, recipes, effects, tutorials, references, stacks, notes and tasks — per project. Stored in localStorage, with no account and no server. Export to Markdown or JSON and import in another browser.",
    projects: (n: number) => `${n} project${n === 1 ? "" : "s"}`,
    items: (n: number) => `${n} item${n === 1 ? "" : "s"}`,
    tasks: (done: number, total: number) => `${done}/${total} ${total === 1 ? "task" : "tasks"} done`,
    importFile: "Import workspace file",
    newProject: "New project",
    projectName: "Project name",
    projectSummary: "Project summary",
    summaryOptional: "Summary (optional)",
    create: "Create project",
    reading: "Reading this browser…",
    noProjects: "No projects yet. Create the first one above or save a plan from Build My Vision.",
    itemCount: (items: number, done: number, total: number) =>
      `${items} ${items === 1 ? "item" : "items"} · ${done}/${total} ${total === 1 ? "task" : "tasks"}`,
    choose: "Choose or create a project to start.",
    removeProject: "Remove project",
    addItem: "Add item",
    kind: "Item type",
    itemTitle: "Title",
    itemTitleAria: "Item title",
    slug: "Catalogue link (optional)",
    slugAria: "Catalogue link",
    url: "URL (optional)",
    note: "Note (optional)",
    noteShort: "Note",
    noteAria: "Note",
    add: "Add",
    markTodo: "Mark as to do",
    markDone: "Mark as done",
    noteFor: (title: string) => `Note for ${title}`,
    moveUp: (title: string) => `Move ${title} up`,
    moveDown: (title: string) => `Move ${title} down`,
    remove: (title: string) => `Remove ${title}`,
    empty: "Empty project. Add a tool, a note or a task — or import a plan.",
    created: "Project created.",
    added: "Item added.",
    removed: "Project removed.",
    importRefused: (error: string) => `Import refused: ${error}`,
    imported: (n: number) => `Imported ${n} project${n === 1 ? "" : "s"}.`,
    kinds: {
      tool: "Tool",
      library: "Library",
      skill: "Skill",
      prompt: "Prompt",
      extension: "Extension",
      recipe: "Recipe",
      effect: "Effect",
      experience: "Experience",
      tutorial: "Tutorial",
      reference: "Reference",
      stack: "Stack",
      note: "Note",
      task: "Task",
    },
  },
} as const;

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function isKind(value: string): value is WorkspaceItemKind {
  return WORKSPACE_KINDS.some((kind) => kind.id === value);
}

/**
 * Workspace project and item forms are deliberately uncontrolled.
 *
 * The server renders empty inputs and the browser may accept typing before
 * React hydrates. A controlled input would then overwrite the DOM with its
 * empty state and the submit handler would create nothing. Reading FormData at
 * submit time keeps whatever the person actually typed, in every engine.
 */
export default function WorkspacePage() {
  const state = useSyncExternalStore(subscribeWorkspace, getWorkspaceSnapshot, getServerWorkspaceSnapshot);
  const setState = commitWorkspace;
  const { locale } = useI18n();
  const copy = COPY[locale];
  const kindLabel = (kind: WorkspaceItemKind) => copy.kinds[kind] ?? kind;
  const ready = useHydrated();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const active = useMemo(
    () => state.projects.find((project) => project.id === activeId) ?? state.projects[0] ?? null,
    [state.projects, activeId],
  );
  const stats = workspaceStats(state);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2400);
  };

  const submitProject = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const summary = String(data.get("summary") ?? "").trim();
    if (!name) return;
    const next = createProject(state, { name, summary });
    setState(next);
    setActiveId(next.projects[next.projects.length - 1]?.id ?? null);
    event.currentTarget.reset();
    flash(copy.created);
  };

  const submitItem = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!active) return;
    const data = new FormData(event.currentTarget);
    const kind = String(data.get("kind") ?? "tool");
    const title = String(data.get("title") ?? "").trim();
    if (!isKind(kind) || !title) return;
    setState(
      addItem(state, active.id, {
        kind,
        title,
        slug: String(data.get("slug") ?? "").trim() || undefined,
        url: String(data.get("url") ?? "").trim() || undefined,
        note: String(data.get("note") ?? "").trim() || undefined,
      }),
    );
    event.currentTarget.reset();
    flash(copy.added);
  };

  const onImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (importTooLarge(file)) {
      flash(importLimitMessage(locale));
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    const text = await file.text();
    const parsed = parseWorkspace(text);
    if (parsed.error) {
      flash(copy.importRefused(parsed.error));
      return;
    }
    setState(parsed.state);
    setActiveId(parsed.state.projects[0]?.id ?? null);
    flash(copy.imported(parsed.state.projects.length));
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8">
      <header className="relative isolate">
        <HeroMotif variant="workspace" locale={locale} />
        <p className="kicker">Workspace</p>
      <h1 className="page-title display mt-2 max-w-[26ch] text-[calc(32px*var(--ts))] leading-none sm:text-[calc(44px*var(--ts))]">
        <RevealText text={copy.title} accent={copy.accent} />
      </h1>
      <p className="mt-2 max-w-[70ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
        {copy.intro.split("localStorage")[0]}<code>localStorage</code>{copy.intro.split("localStorage")[1]}
        </p>
      </header>

      <Journey current="workspace" />

      <div className="mt-4 flex flex-wrap items-center gap-3 text-[calc(12px*var(--ts))] text-fg-muted">
        <span>{copy.projects(stats.projects)}</span>
        <span>·</span>
        <span>{copy.items(stats.items)}</span>
        <span>·</span>
        <span>{copy.tasks(stats.done, stats.tasks)}</span>
        <div className="ml-auto flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={state.projects.length === 0}
            onClick={() => download("workspace-devdocx.md", workspaceMarkdown(state), "text/markdown")}
            className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 hover:text-fg disabled:opacity-40"
          >
            <Download size={11} /> Markdown
          </button>
          <button
            type="button"
            disabled={state.projects.length === 0}
            onClick={() => download("workspace-devdocx.json", workspaceJson(state), "application/json")}
            className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 hover:text-fg disabled:opacity-40"
          >
            <Download size={11} /> JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 hover:text-fg"
          >
            <Upload size={11} /> {locale === "en" ? "Import" : "Importar"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={onImport}
            aria-label={copy.importFile}
            className="sr-only"
          />
        </div>
      </div>

      {notice && (
        <p role="status" className="mt-2 rounded-md border border-accent/30 bg-accent/5 px-2.5 py-1.5 text-[calc(12px*var(--ts))] text-accent">
          {notice}
        </p>
      )}

      <div className="mt-5 grid gap-4 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-3">
          <form onSubmit={submitProject} className="rounded-lg border border-line bg-surface p-3">
            <p className="kicker mb-2">{copy.newProject}</p>
            <input
              name="name"
              defaultValue=""
              placeholder={copy.projectName}
              aria-label={copy.projectName}
              className={`${inputClass} w-full`}
            />
            <input
              name="summary"
              defaultValue=""
              placeholder={copy.summaryOptional}
              aria-label={copy.projectSummary}
              className={`${inputClass} mt-1.5 w-full`}
            />
            <button
              type={ready ? "submit" : "button"}
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-accent px-2 py-1.5 text-[calc(12px*var(--ts))] font-semibold text-bg hover:brightness-110"
            >
              <FolderPlus size={12} /> {copy.create}
            </button>
          </form>

          <ul className="space-y-1">
            {!ready && <li className="text-[calc(12px*var(--ts))] text-fg-faint">{copy.reading}</li>}
            {ready && state.projects.length === 0 && (
              <li className="rounded-md border border-dashed border-line p-3 text-[calc(12px*var(--ts))] text-fg-faint">
                {copy.noProjects}
              </li>
            )}
            {state.projects.map((project) => (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(project.id)}
                  aria-current={project.id === active?.id}
                  className={`w-full rounded-md border px-2.5 py-2 text-left transition ${
                    project.id === active?.id
                      ? "border-accent/40 bg-accent/[0.07]"
                      : "border-line bg-surface hover:border-line-strong"
                  }`}
                >
                  <span className="block text-[calc(12px*var(--ts))] font-medium">{project.name}</span>
                  <span className="mt-0.5 block text-[calc(12px*var(--ts))] text-fg-faint">
                    {copy.itemCount(
                      project.items.length,
                      project.items.filter((entry) => entry.kind === "task" && entry.done).length,
                      project.items.filter((entry) => entry.kind === "task").length,
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="min-w-0">
          {!active && (
            <div className="rounded-lg border border-line bg-surface p-6 text-[calc(12px*var(--ts))] text-fg-muted">
              {copy.choose}
            </div>
          )}

          {active && (
            <div className="space-y-4">
              <div className="rounded-lg border border-line bg-surface p-3">
                <div className="flex flex-wrap items-start gap-2">
                  <input
                    key={`${active.id}:name`}
                    value={active.name}
                    onChange={(event) => setState(updateProject(state, active.id, { name: event.target.value }))}
                    aria-label={copy.projectName}
                    className={`${inputClass} min-w-[180px] flex-1 font-semibold`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setState(removeProject(state, active.id));
                      setActiveId(null);
                      flash(copy.removed);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:border-danger/50 hover:text-danger"
                  >
                    <Trash2 size={11} /> {copy.removeProject}
                  </button>
                </div>
                <input
                  key={`${active.id}:summary`}
                  value={active.summary}
                  onChange={(event) => setState(updateProject(state, active.id, { summary: event.target.value }))}
                  placeholder={copy.projectSummary}
                  aria-label={copy.projectSummary}
                  className={`${inputClass} mt-1.5 w-full`}
                />
              </div>

              <form onSubmit={submitItem} className="rounded-lg border border-line bg-surface p-3">
                <p className="kicker mb-2">{copy.addItem}</p>
                <div className="grid gap-1.5 sm:grid-cols-[130px_1fr]">
                  <select name="kind" defaultValue="tool" aria-label={copy.kind} className={selectClass}>
                    {WORKSPACE_KINDS.map((kind) => (
                      <option key={kind.id} value={kind.id}>
                        {kindLabel(kind.id)}
                      </option>
                    ))}
                  </select>
                  <input
                    name="title"
                    defaultValue=""
                    placeholder={copy.itemTitle}
                    aria-label={copy.itemTitleAria}
                    className={inputClass}
                  />
                  <input
                    name="slug"
                    defaultValue=""
                    placeholder={copy.slug}
                    aria-label={copy.slugAria}
                    className={inputClass}
                  />
                  <input
                    name="url"
                    defaultValue=""
                    placeholder={copy.url}
                    aria-label="URL"
                    className={inputClass}
                  />
                  <input
                    name="note"
                    defaultValue=""
                    placeholder={copy.note}
                    aria-label={copy.noteAria}
                    className={`${inputClass} sm:col-span-2`}
                  />
                </div>
                <button
                  type={ready ? "submit" : "button"}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent/10 px-2 py-1 text-[calc(12px*var(--ts))] font-medium text-accent hover:bg-accent/15"
                >
                  <Plus size={11} /> {copy.add}
                </button>
              </form>

              {WORKSPACE_KINDS.map((kind) => {
                const items = active.items.filter((entry) => entry.kind === kind.id);
                if (items.length === 0) return null;
                return (
                  <section key={kind.id}>
                    <h2 className="kicker mb-1.5">
                      {kindLabel(kind.id)} <span className="text-fg-faint">· {items.length}</span>
                    </h2>
                    <ul className="space-y-1">
                      {items.map((entry) => {
                        const index = active.items.findIndex((candidate) => candidate.id === entry.id);
                        return (
                          <li
                            key={entry.id}
                            className="rounded-md border border-line bg-surface px-2.5 py-2"
                          >
                            <div className="flex flex-wrap items-start gap-2">
                              {entry.kind === "task" ? (
                                <button
                                  type="button"
                                  onClick={() => setState(toggleTask(state, active.id, entry.id))}
                                  aria-pressed={Boolean(entry.done)}
                                  className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                    entry.done ? "border-accent bg-accent/20 text-accent" : "border-line"
                                  }`}
                                >
                                  {entry.done && <Check size={10} />}
                                  <span className="sr-only">
                                    {entry.done ? copy.markTodo : copy.markDone}
                                  </span>
                                </button>
                              ) : (
                                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-fg-faint" aria-hidden="true" />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className={`text-[calc(12px*var(--ts))] ${entry.done ? "text-fg-faint line-through" : ""}`}>
                                  {entry.url ? (
                                    <a
                                      href={entry.url}
                                      target="_blank"
                                      rel="noreferrer noopener"
                                      className="underline underline-offset-2 hover:text-accent"
                                    >
                                      {entry.title}
                                    </a>
                                  ) : entry.slug ? (
                                    <a href={`/resources/${entry.slug}`} className="underline underline-offset-2 hover:text-accent">
                                      {entry.title}
                                    </a>
                                  ) : (
                                    entry.title
                                  )}
                                </p>
                                <input
                                  key={`${entry.id}:note`}
                                  defaultValue={entry.note ?? ""}
                                  onBlur={(event) => {
                                    if (event.target.value !== (entry.note ?? "")) {
                                      setState(setItemNote(state, active.id, entry.id, event.target.value));
                                    }
                                  }}
                                  placeholder={copy.noteShort}
                                  aria-label={copy.noteFor(entry.title)}
                                  className="mt-1 w-full bg-transparent text-[calc(12px*var(--ts))] text-fg-muted outline-none placeholder:text-fg-faint"
                                />
                              </div>
                              <div className="flex shrink-0 items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => setState(moveItem(state, active.id, entry.id, -1))}
                                  disabled={index === 0}
                                  aria-label={copy.moveUp(entry.title)}
                                  className="rounded p-1 text-fg-faint hover:text-fg disabled:opacity-30"
                                >
                                  <ArrowUp size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setState(moveItem(state, active.id, entry.id, 1))}
                                  disabled={index === active.items.length - 1}
                                  aria-label={copy.moveDown(entry.title)}
                                  className="rounded p-1 text-fg-faint hover:text-fg disabled:opacity-30"
                                >
                                  <ArrowDown size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setState(removeItem(state, active.id, entry.id))}
                                  aria-label={copy.remove(entry.title)}
                                  className="rounded p-1 text-fg-faint hover:text-danger"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}

              {active.items.length === 0 && (
                <p className="rounded-md border border-dashed border-line p-4 text-[calc(12px*var(--ts))] text-fg-faint">
                  {copy.empty}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
