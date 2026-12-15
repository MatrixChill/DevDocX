"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, FolderPlus } from "lucide-react";
import {
  addItem,
  createProject,
  readWorkspace,
  writeWorkspace,
  type WorkspaceItem,
} from "@/lib/workspace";
import { useI18n } from "@/lib/i18n";

export type VisionFile = {
  id: string;
  label: string;
  filename: string;
  content: string;
};

export type VisionProjectSeed = {
  name: string;
  summary: string;
  items: Omit<WorkspaceItem, "id">[];
};

const COPY = {
  pt: {
    export: "Exportar",
    copy: "Copiar",
    copied: "Copiado",
    failed: "Falhou",
    download: "Descarregar",
    saved: "Guardado",
    save: "Guardar no Workspace",
    created: "Projeto criado neste browser.",
    open: "Abrir o Workspace",
  },
  en: {
    export: "Export",
    copy: "Copy",
    copied: "Copied",
    failed: "Failed",
    download: "Download",
    saved: "Saved",
    save: "Save to Workspace",
    created: "Project created in this browser.",
    open: "Open Workspace",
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

export function VisionExport({ files, project }: { files: VisionFile[]; project: VisionProjectSeed }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const [active, setActive] = useState(files[0]?.id ?? "");
  const [copied, setCopied] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const current = files.find((file) => file.id === active) ?? files[0];

  if (!current) return null;

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopied(current.id);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied("error");
    }
  };

  const save = () => {
    let state = createProject(readWorkspace(), { name: project.name, summary: project.summary });
    const projectId = state.projects[state.projects.length - 1]?.id;
    if (projectId) {
      for (const item of project.items) state = addItem(state, projectId, item);
    }
    writeWorkspace(state);
    setSaved(true);
  };

  const kindOfFile = current.id === "json" ? "application/json" : "text/markdown";

  return (
    <section aria-labelledby="vision-export">
      <h2 id="vision-export" className="kicker mb-2">
        {copy.export}
      </h2>
      <div className="rounded-lg border border-line bg-surface">
        <div className="flex flex-wrap gap-1 border-b border-line p-2">
          {files.map((file) => (
            <button
              key={file.id}
              type="button"
              onClick={() => setActive(file.id)}
              aria-pressed={file.id === active}
              className={`rounded-md px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                file.id === active ? "bg-accent/12 text-accent" : "text-fg-muted hover:text-fg"
              }`}
            >
              {file.label}
            </button>
          ))}
          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
            >
              {copied === current.id ? <Check size={11} className="text-accent" /> : <Copy size={11} />}
              {copied === current.id ? copy.copied : copied === "error" ? copy.failed : copy.copy}
            </button>
            <button
              type="button"
              onClick={() => download(current.filename, current.content, kindOfFile)}
              className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
            >
              <Download size={11} /> {copy.download}
            </button>
            <button
              type="button"
              onClick={save}
              className="inline-flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent/10 px-2 py-1 text-[calc(12px*var(--ts))] font-medium text-accent hover:bg-accent/15"
            >
              <FolderPlus size={11} /> {saved ? copy.saved : copy.save}
            </button>
          </div>
        </div>
        <pre className="max-h-[420px] overflow-auto p-4 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
          <code>{current.content}</code>
        </pre>
      </div>
      {saved && (
        <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-muted">
          {copy.created}{" "}
          <Link href="/workspace" className="text-accent underline underline-offset-2">
            {copy.open}
          </Link>
          .
        </p>
      )}
    </section>
  );
}
