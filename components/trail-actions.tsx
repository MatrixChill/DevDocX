"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, FolderPlus, Sparkles, Waypoints, Wand2 } from "lucide-react";
import {
  addItem,
  createProject,
  readWorkspace,
  writeWorkspace,
  type WorkspaceItemKind,
} from "@/lib/workspace";

type TrailResource = {
  slug: string;
  name: string;
  url: string;
  category: string;
};

function itemKind(category: string): WorkspaceItemKind {
  if (category === "integrations/skills") return "skill";
  if (category === "integrations/extensions") return "extension";
  if (category.startsWith("libraries")) return "library";
  return "tool";
}

/**
 * Turns a trail from something you read into something you execute: the whole
 * path and its tools can be moved into the local Workspace, and the plan can be
 * generated in Build My Vision with the trail's outcome as the idea.
 */
export function TrailActions({
  slug,
  title,
  outcome,
  resources,
}: {
  slug: string;
  title: string;
  outcome: string;
  resources: TrailResource[];
}) {
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const save = () => {
    try {
      let state = createProject(readWorkspace(), {
        name: title,
        summary: `Trilha guiada: ${outcome}`,
      });
      const projectId = state.projects[state.projects.length - 1]?.id;
      if (!projectId) throw new Error("no project");
      state = addItem(state, projectId, {
        kind: "tutorial",
        title,
        slug,
        note: outcome,
      });
      for (const resource of resources) {
        state = addItem(state, projectId, {
          kind: itemKind(resource.category),
          title: resource.name,
          slug: resource.slug,
          url: resource.url,
        });
      }
      writeWorkspace(state);
      setError(false);
      setSaved(projectId);
    } catch {
      setError(true);
    }
  };

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={save}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-3 text-[calc(12px*var(--ts))] font-medium text-accent transition hover:bg-accent/15"
      >
        {saved ? <Check size={12} /> : <FolderPlus size={12} />}
        {saved ? "Trilha guardada" : "Guardar trilha no Workspace"}
      </button>
      <Link
        href={`/vision?idea=${encodeURIComponent(`${outcome} (trilha: ${title})`)}`}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
      >
        <Wand2 size={12} /> Criar plano no Build My Vision
      </Link>
      <Link
        href={`/assistant?q=${encodeURIComponent(`Estou a seguir a trilha “${title}”. Explica o primeiro passo e o erro mais comum.`)}`}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
      >
        <Sparkles size={12} /> Perguntar ao assistente
      </Link>
      <Link
        href="/nexus"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
      >
        <Waypoints size={12} /> Ver ligações no Nexus
      </Link>
      {saved && (
        <Link href="/workspace" className="text-[calc(12px*var(--ts))] text-accent underline underline-offset-2">
          Abrir o Workspace
        </Link>
      )}
      {error && (
        <span className="text-[calc(12px*var(--ts))] text-warn">
          Não foi possível guardar: o armazenamento deste browser está indisponível.
        </span>
      )}
    </div>
  );
}
