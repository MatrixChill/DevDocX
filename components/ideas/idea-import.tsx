"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addItem, createProject, WORKSPACE_STORAGE_KEY, type WorkspaceState } from "@/lib/workspace";
import type { ProjectIdea } from "@/lib/data/ideas";

/**
 * Creates a real local workspace project from an idea: the steps become tasks,
 * the APIs and services become references, and the prompt becomes a note.
 * Nothing leaves the browser; there is no account and no server call.
 */
export function IdeaImport({ idea, locale }: { idea: ProjectIdea; locale: "pt" | "en" }) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
  const en = locale === "en";

  function load(): WorkspaceState {
    try {
      const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
      if (!raw) return { version: 1, projects: [] };
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (parsed?.version !== 1 || !Array.isArray(parsed.projects)) return { version: 1, projects: [] };
      return parsed;
    } catch {
      return { version: 1, projects: [] };
    }
  }

  function run() {
    try {
      let state = load();
      state = createProject(state, {
        name: en ? idea.titleEn : idea.titlePt,
        summary: en ? idea.summaryEn : idea.summaryPt,
      });
      const project = state.projects[state.projects.length - 1]!;
      for (const [index, step] of (en ? idea.stepsEn : idea.stepsPt).entries()) {
        state = addItem(state, project.id, { kind: "task", title: `${String(index + 1).padStart(2, "0")} · ${step}` });
      }
      for (const apiId of idea.apis) {
        state = addItem(state, project.id, { kind: "reference", title: `API · ${apiId}`, url: `/apis/${apiId}`, slug: `api:${apiId}` });
      }
      for (const serviceId of idea.services) {
        state = addItem(state, project.id, { kind: "tool", title: `Serviço · ${serviceId}`, url: `/services`, slug: `service:${serviceId}` });
      }
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
      setStatus("done");
      router.push("/workspace");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-line bg-surface p-4">
      <p className="text-[12.5px] text-fg-muted">
        {en
          ? "This creates a local project with the steps as tasks and the APIs as references. It stays in this browser."
          : "Isto cria um projeto local com os passos como tarefas e as APIs como referências. Fica neste browser."}
      </p>
      <button type="button" onClick={run} className="library-cta mt-3 inline-flex min-h-10 items-center">
        {en ? "Create in Workspace" : "Criar no Workspace"}
      </button>
      {status === "done" && <p className="mt-2 text-[12px] text-accent">{en ? "Project created." : "Projeto criado."}</p>}
      {status === "error" && (
        <p className="mt-2 text-[12px] text-danger">
          {en ? "The browser refused local storage. Nothing was saved." : "O browser recusou o armazenamento local. Nada foi guardado."}
        </p>
      )}
    </div>
  );
}
