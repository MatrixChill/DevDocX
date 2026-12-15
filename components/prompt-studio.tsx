"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, Save, Trash2, Wand2 } from "lucide-react";
import { PROMPTS, PROMPT_CATEGORIES, fillPrompt } from "@/lib/prompts";
import { usePreHydrationTextArea, usePreHydrationValue } from "@/components/hydration";
import { useI18n } from "@/lib/i18n";
import { PROMPT_CATEGORY_LABELS_EN, promptFor } from "@/lib/editorial";

const SKILLS = [
  "Impeccable (direção e crítica visual)",
  "Apple Design Principles (clareza e contenção)",
  "Liquid Glass Web (vidro óptico)",
  "Playwright (validação no browser)",
  "WCAG 2.2 AA (acessibilidade)",
  "Security Review (superfície e permissões)",
];

const SKILLS_EN = [
  "Impeccable (visual direction and critique)",
  "Apple Design Principles (clarity and restraint)",
  "Liquid Glass Web (optical glass)",
  "Playwright (browser validation)",
  "WCAG 2.2 AA (accessibility)",
  "Security Review (surface and permissions)",
];

type Draft = { id: string; name: string; text: string; savedAt: string };
const DRAFT_KEY = "ddx-prompt-drafts";
const DRAFT_EVENT = "ddx-prompt-drafts-change";
const EMPTY_DRAFTS: Draft[] = [];
let draftCache: Draft[] | null = null;

function readDrafts(): Draft[] {
  if (draftCache) return draftCache;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    const parsed = raw ? (JSON.parse(raw) as Draft[]) : [];
    draftCache = Array.isArray(parsed)
      ? parsed.filter((draft): draft is Draft => Boolean(draft && typeof draft.text === "string"))
      : EMPTY_DRAFTS;
  } catch {
    draftCache = EMPTY_DRAFTS;
  }
  return draftCache;
}

function writeDrafts(next: Draft[]) {
  draftCache = next;
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
  } catch {
    /* session only */
  }
  window.dispatchEvent(new Event(DRAFT_EVENT));
}

function subscribeDrafts(callback: () => void) {
  window.addEventListener(DRAFT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DRAFT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/**
 * Prompt Studio: composes a prompt from a template and project facts.
 * Entirely local. The "generate" step is deterministic string assembly — it is
 * not an AI model and the UI says so.
 */
export function PromptStudio() {
  const { locale } = useI18n();
  const en = locale === "en";
  const skillOptions = en ? SKILLS_EN : SKILLS;
  const prompts = useMemo(() => PROMPTS.map((item) => promptFor(item, locale)), [locale]);
  const [slug, setSlug] = useState(PROMPTS[0]?.slug ?? "");
  const [project, setProject] = useState(en ? "my project" : "o meu projeto");
  const [stack, setStack] = useState(en ? "Next.js, React and TypeScript" : "Next.js, React e TypeScript");
  const [objective, setObjective] = useState(en ? "improve the interface without rebuilding it" : "melhorar a interface sem a reconstruir");
  const [constraints, setConstraints] = useState(en ? "no new paid dependencies; keep the existing routes" : "sem novas dependências pagas; manter as rotas existentes");
  const [requirements, setRequirements] = useState("");
  const [references, setReferences] = useState("Linear, Raycast, Apple HIG");
  const [detail, setDetail] = useState<"breve" | "detalhado">("detalhado");
  const [skills, setSkills] = useState<string[]>([skillOptions[0] ?? "", skillOptions[2] ?? ""]);
  const [edited, setEdited] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const drafts = useSyncExternalStore(subscribeDrafts, readDrafts, () => EMPTY_DRAFTS);

  const prompt = prompts.find((item) => item.slug === slug) ?? prompts[0];
  const requirementsRef = usePreHydrationTextArea(requirements, (value) => {
    setRequirements(value);
    setEdited(null);
  });

  const generated = useMemo(() => {
    if (!prompt) return "";
    const base = fillPrompt(prompt.template, {
      projeto: project,
      stack,
      objetivo: objective,
      restricoes: constraints,
    });
    const extras: string[] = [];
    if (requirements.trim()) {
      extras.push(`${en ? "## Additional requirements" : "## Requisitos adicionais"}\n${requirements.trim()}`);
    }
    if (skills.length > 0) {
      extras.push(`${en ? "## Skills and principles to apply" : "## Skills e princípios a aplicar"}\n${skills.map((skill) => `- ${skill}`).join("\n")}`);
    }
    if (references.trim()) {
      extras.push(`${en ? "## Design references" : "## Referências de design"}\n${references.trim()}`);
    }
    if (detail === "breve") {
      extras.push(
        en
          ? "## Response format\nAnswer with a plan of at most 6 steps, the essential diff and the test results. No long introductions."
          : "## Formato da resposta\nResponde com um plano de no máximo 6 passos, o diff essencial e o resultado dos testes. Sem introduções longas.",
      );
    } else {
      extras.push(
        en
          ? "## Response format\nBefore changing code, present a short plan. Then implement in steps, run the checks and finish with a problem → fix → proof table."
          : "## Formato da resposta\nAntes de alterar código, apresenta um plano curto. Depois implementa por passos, corre as verificações e termina com uma tabela problema → correção → prova.",
      );
    }
    return [base, ...extras].join("\n\n");
  }, [prompt, project, stack, objective, constraints, requirements, skills, references, detail, en]);

  const text = edited ?? generated;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* textarea remains selectable */
    }
  }

  function download() {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `prompt-${prompt?.slug ?? "studio"}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function saveDraft() {
    const next: Draft[] = [
      { id: crypto.randomUUID(), name: `${prompt?.title ?? "Prompt"} · ${project}`, text, savedAt: new Date().toISOString() },
      ...drafts,
    ].slice(0, 12);
    writeDrafts(next);
  }

  function removeDraft(id: string) {
    writeDrafts(drafts.filter((draft) => draft.id !== id));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr] lg:items-start">
      <div className="space-y-3">
        <div className="rounded-xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">1 · {en ? "Goal" : "Objetivo"}</p>
          <select
            aria-label={en ? "Prompt template" : "Template de prompt"}
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setEdited(null);
            }}
            className="mt-1.5 h-9 w-full rounded-md border border-line bg-surface px-2 text-[calc(12px*var(--ts))] outline-none focus:border-accent/50"
          >
            {prompts.map((item) => {
              const category = PROMPT_CATEGORIES.find((entry) => entry.id === item.category);
              return (
                <option key={item.slug} value={item.slug}>
                  {en ? PROMPT_CATEGORY_LABELS_EN[item.category] ?? category?.label : category?.label} — {item.title}
                </option>
              );
            })}
          </select>

          <div className="mt-3 space-y-2">
            <Field label={en ? "Project" : "Projeto"} value={project} onChange={setProject} />
            <Field label="Stack" value={stack} onChange={setStack} />
            <Field label={en ? "Goal" : "Objetivo"} value={objective} onChange={setObjective} />
            <Field label={en ? "Constraints" : "Restrições"} value={constraints} onChange={setConstraints} />
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">2 · {en ? "Requirements" : "Requisitos"}</p>
          <textarea
            ref={requirementsRef}
            aria-label={en ? "Additional requirements" : "Requisitos adicionais"}
            onChange={(event) => {
              setRequirements(event.target.value);
              setEdited(null);
            }}
            rows={3}
            placeholder={en ? "Features, limits, what not to touch…" : "Funcionalidades, limites, o que não tocar…"}
            className="mt-1.5 w-full resize-y rounded-md border border-line bg-surface p-2 text-[calc(12px*var(--ts))] leading-relaxed outline-none placeholder:text-fg-faint focus:border-accent/50"
          />
          <Field label={en ? "Visual references" : "Referências visuais"} value={references} onChange={setReferences} />
          <label className="mt-2 block">
            <span className="mb-1 block text-[calc(12px*var(--ts))] font-medium text-fg-muted">{en ? "Level of detail" : "Nível de detalhe"}</span>
            <select
              value={detail}
              onChange={(event) => {
                setDetail(event.target.value === "breve" ? "breve" : "detalhado");
                setEdited(null);
              }}
              className="h-8 w-full rounded-md border border-line bg-surface px-2 text-[calc(12px*var(--ts))] outline-none focus:border-accent/50"
            >
              <option value="detalhado">{en ? "Detailed" : "Detalhado"}</option>
              <option value="breve">{en ? "Brief" : "Breve"}</option>
            </select>
          </label>
        </div>

        <div className="rounded-xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">3 · Skills</p>
          <div className="mt-1.5 space-y-1.5">
            {skillOptions.map((skill) => {
              const active = skills.includes(skill);
              return (
                <label key={skill} className="flex cursor-pointer items-start gap-2 text-[calc(12px*var(--ts))] text-fg-muted">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => {
                      setSkills((current) => (active ? current.filter((item) => item !== skill) : [...current, skill]));
                      setEdited(null);
                    }}
                    className="mt-0.5 h-3 w-3 accent-[var(--accent)]"
                  />
                  {skill}
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="min-w-0 rounded-xl border border-line bg-surface/50">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
          <p className="inline-flex items-center gap-1.5 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
            <Wand2 size={11} className="text-accent" /> {en ? "local composition · no AI" : "composição local · sem IA"}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-7 items-center gap-1.5 rounded-md bg-accent px-2.5 text-[calc(12px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
            >
              {copied ? <Check size={11} /> : <Copy size={11} />} {copied ? (en ? "copied" : "copiado") : (en ? "copy" : "copiar")}
            </button>
            <button
              type="button"
              onClick={download}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:text-fg"
            >
              <Download size={11} /> .md
            </button>
            <button
              type="button"
              onClick={saveDraft}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:text-fg"
            >
              <Save size={11} /> {en ? "save" : "guardar"}
            </button>
          </div>
        </div>
        <textarea
          aria-label={en ? "Composed prompt" : "Prompt composto"}
          value={text}
          onChange={(event) => setEdited(event.target.value)}
          spellCheck={false}
          className="block min-h-[560px] w-full resize-y bg-transparent p-3 font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted outline-none"
        />
      </div>

      {drafts.length > 0 && (
        <div className="rounded-xl border border-line bg-surface/40 p-3 lg:col-span-2">
          <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{en ? "Drafts in this browser" : "Rascunhos neste browser"}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {drafts.map((draft) => (
              <li key={draft.id} className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1">
                <button
                  type="button"
                  onClick={() => {
                    setEdited(draft.text);
                  }}
                  className="max-w-[240px] truncate text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
                  title={draft.name}
                >
                  {draft.name}
                </button>
                <button
                  type="button"
                  onClick={() => removeDraft(draft.id)}
                  aria-label={`${en ? "Delete draft" : "Apagar rascunho"} ${draft.name}`}
                  className="text-fg-faint hover:text-danger"
                >
                  <Trash2 size={10} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const ref = usePreHydrationValue<HTMLInputElement>(value, onChange);
  return (
    <label className="block">
      <span className="mb-1 block text-[calc(12px*var(--ts))] font-medium text-fg-muted">{label}</span>
      <input
        ref={ref}
        defaultValue={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-full rounded-md border border-line bg-surface px-2 text-[calc(12px*var(--ts))] outline-none focus:border-accent/50"
      />
    </label>
  );
}
