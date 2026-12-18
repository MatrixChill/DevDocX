"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, FolderPlus } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { AI_SAVED_PROJECT_NAME } from "@/lib/ai-demos";
import {
  addItem,
  commitWorkspace,
  createProject,
  readWorkspace,
  type WorkspaceItemKind,
} from "@/lib/workspace";

/**
 * Saves a resource, prompt, evaluation plan or checklist into the local
 * Workspace. Everything stays in this browser; nothing is uploaded.
 */
export function SaveToWorkspaceButton({
  title,
  slug,
  kind = "note",
  note,
  url,
  projectName,
  projectSummary,
  compact = false,
}: {
  title: string;
  slug: string;
  kind?: WorkspaceItemKind;
  note?: string;
  url?: string;
  projectName?: string;
  projectSummary?: string;
  compact?: boolean;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(false);

  const save = () => {
    try {
      let state = readWorkspace();
      const name = projectName ?? AI_SAVED_PROJECT_NAME;
      let project = state.projects.find((entry) => entry.name === name);
      if (!project) {
        state = createProject(state, {
          name,
          summary:
            projectSummary ??
            (en
              ? "AI experiments, prompts, evaluations and defences stored only in this browser."
              : "Experiências de IA, prompts, avaliações e defesas guardadas apenas neste browser."),
        });
        project = state.projects[state.projects.length - 1];
      }
      if (!project) throw new Error("project");
      if (!project.items.some((item) => item.slug === slug)) {
        state = addItem(state, project.id, { kind, title, slug, note, url });
      }
      commitWorkspace(state);
      setError(false);
      setSaved(true);
    } catch {
      setError(true);
    }
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={save}
        className={
          compact
            ? "inline-flex h-7 items-center gap-1.5 rounded-md border border-accent/40 bg-accent/10 px-2.5 text-[calc(11.5px*var(--ts))] font-medium text-accent transition hover:bg-accent/15"
            : "inline-flex h-8 items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-3 text-[calc(12px*var(--ts))] font-medium text-accent transition hover:bg-accent/15"
        }
      >
        {saved ? <Check size={12} aria-hidden="true" /> : <FolderPlus size={12} aria-hidden="true" />}
        {saved ? (en ? "Saved to Workspace" : "Guardado no Workspace") : (en ? "Save to Workspace" : "Guardar no Workspace")}
      </button>
      {saved && (
        <Link href="/workspace" className="text-[calc(11.5px*var(--ts))] text-accent underline underline-offset-2">
          {en ? "Open Workspace" : "Abrir Workspace"}
        </Link>
      )}
      {error && (
        <span role="status" className="text-[calc(11.5px*var(--ts))] text-warn">
          {en ? "Could not save: browser storage is unavailable." : "Não foi possível guardar: o armazenamento deste browser está indisponível."}
        </span>
      )}
    </span>
  );
}
