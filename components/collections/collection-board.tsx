"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { buildBoardPrompt, buildBoardSpec, type BoardInput } from "@/lib/creative-board";

/**
 * Turns a curated collection into a Creative Board specification or a complete
 * implementation prompt. It uses the same builder as saved boards in
 * /favorites and never creates a second storage layer: the collection is the
 * source, the downloaded file is the output.
 */
export function CollectionBoard({ board, locale }: { board: BoardInput; locale: "pt" | "en" }) {
  const [tab, setTab] = useState<"spec" | "prompt">("prompt");
  const [copied, setCopied] = useState(false);
  const text = useMemo(
    () => (tab === "spec" ? buildBoardSpec(board, locale) : buildBoardPrompt(board, locale)),
    [board, locale, tab],
  );

  const copy = {
    pt: {
      open: "Transformar esta coleção num board",
      spec: "Especificação",
      prompt: "Prompt completo",
      copy: "Copiar",
      copied: "Copiado",
      download: "Descarregar .md",
      note: "Gera um plano a partir das escolhas acima, com critérios de aceitação e testes. Não guarda dados nem chama modelos.",
    },
    en: {
      open: "Turn this collection into a board",
      spec: "Specification",
      prompt: "Full prompt",
      copy: "Copy",
      copied: "Copied",
      download: "Download .md",
      note: "Builds a plan from the picks above, with acceptance criteria and tests. It stores nothing and calls no model.",
    },
  }[locale];

  const filename = `creative-board-${board.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.md`;

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <details className="mt-3 rounded-lg border border-line bg-surface/40">
      <summary className="cursor-pointer px-3 py-2 text-[calc(12px*var(--ts))] font-medium text-fg-muted hover:text-fg">
        {copy.open}
      </summary>
      <div className="border-t border-line p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["prompt", "spec"] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-pressed={tab === id}
              className={`rounded-md px-2 py-1 text-[calc(12px*var(--ts))] transition ${
                tab === id ? "bg-accent/12 text-accent" : "text-fg-muted hover:text-fg"
              }`}
            >
              {id === "prompt" ? copy.prompt : copy.spec}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={copyText}
              className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
            >
              {copied ? <Check size={11} className="text-accent" /> : <Copy size={11} />}
              {copied ? copy.copied : copy.copy}
            </button>
            <button
              type="button"
              onClick={download}
              className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
            >
              <Download size={11} /> {copy.download}
            </button>
          </div>
        </div>
        <pre className="mt-2 max-h-[280px] overflow-auto rounded-md bg-bg p-3 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
          <code>{text}</code>
        </pre>
        <p className="mt-2 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">{copy.note}</p>
      </div>
    </details>
  );
}
