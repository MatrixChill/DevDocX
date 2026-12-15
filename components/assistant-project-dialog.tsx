"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ListChecks, X } from "lucide-react";
import clsx from "clsx";
import type { Locale } from "@/lib/i18n";
import type { AssistantDraft, DraftItem, DraftOrigin } from "@/lib/assistant-project";

/**
 * Review step between an assistant answer and the workspace.
 *
 * Nothing is written until the visitor confirms. Every item can be turned off,
 * the project name can be edited, and the reasons for a skipped duplicate are
 * shown instead of being hidden.
 */
export function AssistantProjectDialog({
  draft,
  locale,
  onClose,
  onConfirm,
}: {
  draft: AssistantDraft;
  locale: Locale;
  onClose: () => void;
  onConfirm: (input: { name: string; summary: string; items: DraftItem[] }) => void;
}) {
  const en = locale === "en";
  const panelRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState(draft.name);
  const [chosen, setChosen] = useState<string[]>(() => draft.items.filter((item) => item.selected).map((item) => item.key));

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const root = panelRef.current;
      if (!root) return;
      const focusable = [...root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])',
      )].filter((node) => node.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const originLabels: Record<DraftOrigin, { pt: string; en: string }> = {
    technology: { pt: "Tecnologias", en: "Technologies" },
    tool: { pt: "Ferramentas", en: "Tools" },
    task: { pt: "Tarefas", en: "Tasks" },
    resource: { pt: "Referências do catálogo", en: "Catalogue references" },
  };

  function toggle(key: string) {
    setChosen((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));
  }

  const selected = draft.items.filter((item) => chosen.includes(item.key));
  const groups = (Object.keys(originLabels) as DraftOrigin[])
    .map((origin) => ({ origin, items: draft.items.filter((item) => item.origin === origin) }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="fixed inset-0 z-100 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label={en ? "Close" : "Fechar"}
        onClick={onClose}
        className="absolute inset-0 bg-bg-deep/75 backdrop-blur-md"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="assistant-project-title"
        tabIndex={-1}
        className="glass-panel anim-in relative z-10 max-h-[92dvh] w-full max-w-[760px] overflow-y-auto rounded-t-[24px] p-5 outline-none sm:rounded-[24px] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="kicker">{en ? "Before creating" : "Antes de criar"}</p>
            <h2 id="assistant-project-title" className="t-page mt-1.5">
              {en ? "Review the project" : "Rever o projeto"}
            </h2>
            <p className="t-small mt-1.5 max-w-[56ch]">
              {en
                ? "These are the items the answer produced. Turn off what you do not want; nothing is saved until you confirm."
                : "Estes são os itens que a resposta produziu. Desliga o que não queres; nada é guardado até confirmares."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={en ? "Cancel" : "Cancelar"}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-fg-faint transition hover:text-fg"
          >
            <X size={16} />
          </button>
        </div>

        <label className="mt-5 block">
          <span className="kicker">{en ? "Project name" : "Nome do projeto"}</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={120}
            className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface-2 px-3 text-[calc(13px*var(--ts))] outline-none focus:border-accent/50"
          />
        </label>

        <p className="mt-2 line-clamp-2 text-[calc(12px*var(--ts))] text-fg-muted">{draft.summary}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setChosen(draft.items.map((item) => item.key))}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
          >
            <ListChecks size={12} /> {en ? "Select all" : "Selecionar tudo"}
          </button>
          <button
            type="button"
            onClick={() => setChosen([])}
            className="inline-flex h-8 items-center rounded-full border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
          >
            {en ? "Select none" : "Limpar seleção"}
          </button>
          <span aria-live="polite" className="text-[calc(12px*var(--ts))] text-fg-faint">
            {selected.length} {en ? "of" : "de"} {draft.items.length} {en ? "selected" : "selecionados"}
          </span>
        </div>

        {draft.items.length === 0 && (
          <p className="mt-4 rounded-lg border border-line bg-surface/60 px-3 py-2.5 text-[calc(12.5px*var(--ts))] text-fg-muted">
            {en
              ? "There is nothing new to write: every item from this answer is already in the workspace."
              : "Não h\u00e1 nada novo para escrever: todos os itens desta resposta já estão no workspace."}
          </p>
        )}

        <div className="mt-3 space-y-4">
          {groups.map((group) => (
            <section key={group.origin}>
              <h3 className="kicker">{en ? originLabels[group.origin].en : originLabels[group.origin].pt}</h3>
              <ul className="mt-1.5 space-y-1">
                {group.items.map((item) => {
                  const active = chosen.includes(item.key);
                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        onClick={() => toggle(item.key)}
                        aria-pressed={active}
                        className={clsx(
                          "flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left transition",
                          active ? "border-accent/40 bg-accent/[0.06]" : "border-line bg-surface/50 hover:border-line-strong",
                        )}
                      >
                        <span
                          className={clsx(
                            "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                            active ? "border-accent bg-accent text-accent-ink" : "border-fg-faint/60 bg-surface-2 text-transparent",
                          )}
                        >
                          <Check size={10} strokeWidth={3} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[calc(13px*var(--ts))] text-fg">{item.title}</span>
                          {item.note && <span className="mt-0.5 block line-clamp-2 text-[calc(11.5px*var(--ts))] text-fg-faint">{item.note}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        {draft.skipped.length > 0 && (
          <p className="mt-4 text-[calc(12px*var(--ts))] text-fg-faint">
            {en
              ? `${draft.skipped.length} item(s) left out because the workspace already has them: ${draft.skipped.map((entry) => entry.title).join(", ")}.`
              : `${draft.skipped.length} item(ns) deixados de fora porque o workspace já os tem: ${draft.skipped.map((entry) => entry.title).join(", ")}.`}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-line pt-4">
          <button type="button" onClick={onClose} className="px-2 text-[calc(13px*var(--ts))] text-fg-faint hover:text-fg">
            {en ? "Cancel" : "Cancelar"}
          </button>
          <button
            type="button"
            disabled={selected.length === 0 || name.trim().length === 0}
            onClick={() => onConfirm({ name: name.trim(), summary: draft.summary, items: selected })}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-[calc(14px*var(--ts))] font-semibold text-accent-ink transition enabled:hover:brightness-105 disabled:opacity-40"
          >
            {en ? "Create project" : "Criar projeto"} <Check size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
