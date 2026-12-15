"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Plus, Trash2, TriangleAlert } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui";
import { useI18n } from "@/lib/i18n";

const COPY = {
  pt: {
    workspace: "Workspace local",
    empty:
      "Ainda não guardaste receitas. O workspace guarda só o identificador neste browser — nada é enviado.",
    saved: (count: number) =>
      `${count} ${count === 1 ? "receita guardada" : "receitas guardadas"} neste browser.`,
    copyAll: "Copiar tudo",
    clear: "Limpar",
    remove: (title: string) => `Remover ${title} do workspace`,
    effects: "Efeitos",
    style: "Ver o estilo base",
    copyRecipe: "Copiar receita",
    savedLabel: "Guardada",
    saveLabel: "Guardar",
  },
  en: {
    workspace: "Local workspace",
    empty:
      "You have not saved any recipes yet. The workspace stores only the identifier in this browser — nothing is sent.",
    saved: (count: number) => `${count} saved ${count === 1 ? "recipe" : "recipes"} in this browser.`,
    copyAll: "Copy all",
    clear: "Clear",
    remove: (title: string) => `Remove ${title} from the workspace`,
    effects: "Effects",
    style: "View the base style",
    copyRecipe: "Copy recipe",
    savedLabel: "Saved",
    saveLabel: "Save",
  },
} as const;

export type RecipeView = {
  id: string;
  title: string;
  intent: string;
  summary: string;
  styleId: string;
  styleName: string;
  components: { id: string; name: string; source: string }[];
  effects: { id: string; name: string }[];
  motion: { token: string; duration: string; use: string }[];
  rules: string[];
  avoid: string;
  spec: string;
};

/* ------------------------------------------------------------------ store */

const KEY = "ddx-design-workspace";
const EVENT = "ddx-design-workspace-change";
const EMPTY = "[]";

let cached: string | null = null;

function subscribe(callback: () => void) {
  const onStorage = () => {
    cached = null;
    callback();
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): string {
  if (cached !== null) return cached;
  try {
    cached = localStorage.getItem(KEY) ?? EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

/** The server never guesses what is saved; the client hydrates into the list. */
function getServerSnapshot(): string {
  return EMPTY;
}

function readIds(raw: string): string[] {
  try {
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id): id is string => typeof id === "string"))];
  } catch {
    return [];
  }
}

function writeIds(ids: string[]) {
  const raw = JSON.stringify(ids);
  cached = raw;
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    // Private mode or a full quota: the workspace stays in memory for this page.
  }
  window.dispatchEvent(new Event(EVENT));
}

/* ------------------------------------------------------------------- board */

export function RecipeBoard({ recipes }: { recipes: RecipeView[] }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const known = useMemo(() => new Set(recipes.map((recipe) => recipe.id)), [recipes]);
  const saved = useMemo(() => readIds(raw).filter((id) => known.has(id)), [raw, known]);
  const savedSet = useMemo(() => new Set(saved), [saved]);

  const toggle = useCallback(
    (id: string) => {
      const current = readIds(getSnapshot());
      writeIds(savedSet.has(id) ? current.filter((item) => item !== id) : [...current, id]);
    },
    [savedSet],
  );

  const clear = useCallback(() => writeIds([]), []);
  const savedRecipes = recipes.filter((recipe) => savedSet.has(recipe.id));
  const allSpecs = savedRecipes.map((recipe) => recipe.spec).join("\n\n---\n\n");

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="workspace-heading"
        className="rounded-xl border border-line bg-surface p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="workspace-heading" className="kicker">
              {copy.workspace}
            </h2>
            <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
              {saved.length === 0 ? copy.empty : copy.saved(saved.length)}
            </p>
          </div>
          {saved.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton value={allSpecs} label={copy.copyAll} />
              <button
                type="button"
                onClick={clear}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-danger/40 hover:text-danger"
              >
                <Trash2 size={11} /> {copy.clear}
              </button>
            </div>
          )}
        </div>

        {savedRecipes.length > 0 && (
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {savedRecipes.map((recipe) => (
              <li
                key={recipe.id}
                className="flex items-center gap-2 rounded-lg border border-line bg-surface-2/60 px-2.5 py-2"
              >
                <Check size={12} className="shrink-0 text-accent" aria-hidden="true" />
                <a
                  href={`#${recipe.id}`}
                  className="min-w-0 flex-1 truncate text-[calc(12px*var(--ts))] hover:text-accent"
                >
                  {recipe.title}
                </a>
                <button
                  type="button"
                  onClick={() => toggle(recipe.id)}
                  aria-label={copy.remove(recipe.title)}
                  className="inline-grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line text-fg-faint transition hover:border-danger/40 hover:text-danger"
                >
                  <Trash2 size={10} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {recipes.map((recipe) => {
          const isSaved = savedSet.has(recipe.id);
          return (
            <article
              key={recipe.id}
              id={recipe.id}
              className="scroll-mt-24 rounded-xl border border-line bg-surface p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-[calc(15px*var(--ts))] font-semibold leading-snug">{recipe.title}</h3>
                  <p className="mt-0.5 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                    {recipe.intent}
                  </p>
                </div>
                <Badge tone="outline">{recipe.styleName}</Badge>
              </div>

              <p className="mt-2.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{recipe.summary}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {recipe.components.map((component) => (
                  <Link
                    key={component.id}
                    href={`/design/components/${component.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
                  >
                    {component.name}
                    <span className="text-fg-faint">{component.source}</span>
                  </Link>
                ))}
              </div>

              {recipe.effects.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                    {copy.effects}
                  </span>
                  {recipe.effects.map((effect) => (
                    <Link
                      key={effect.id}
                      href={`/effects/${effect.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-accent/25 bg-accent/[0.06] px-2 py-0.5 text-[calc(12px*var(--ts))] text-accent hover:bg-accent/10"
                    >
                      {effect.name}
                    </Link>
                  ))}
                </div>
              )}

              <dl className="mt-3 space-y-1 border-t border-line pt-2.5">
                {recipe.motion.map((item) => (
                  <div key={item.token} className="flex gap-2 text-[calc(12px*var(--ts))]">
                    <dt className="shrink-0 font-mono text-accent">{item.token}</dt>
                    <dd className="min-w-0 text-fg-muted">
                      {item.duration} — {item.use}
                    </dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-2.5 space-y-1">
                {recipe.rules.map((rule) => (
                  <li key={rule} className="flex gap-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                    <Check size={11} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-2.5 flex gap-1.5 rounded-lg border border-warn/20 bg-warn/[0.05] px-2.5 py-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                <TriangleAlert size={11} className="mt-0.5 shrink-0 text-warn" aria-hidden="true" />
                <span>{recipe.avoid}</span>
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
                <a
                  href={`/design/${recipe.styleId}`}
                  className="inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent"
                >
                  {copy.style} <ArrowUpRight size={11} />
                </a>
                <div className="flex items-center gap-2">
                  <CopyButton value={recipe.spec} label={copy.copyRecipe} />
                  <button
                    type="button"
                    onClick={() => toggle(recipe.id)}
                    aria-pressed={isSaved}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[calc(12px*var(--ts))] transition ${
                      isSaved
                        ? "border-accent/45 bg-accent/10 text-accent"
                        : "border-line text-fg-muted hover:border-accent/40 hover:text-fg"
                    }`}
                  >
                    {isSaved ? <Check size={11} /> : <Plus size={11} />}
                    {isSaved ? copy.savedLabel : copy.saveLabel}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
