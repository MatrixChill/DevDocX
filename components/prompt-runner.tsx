"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download, RotateCcw } from "lucide-react";
import { fillPrompt, type Prompt } from "@/lib/prompts";
import { useI18n } from "@/lib/i18n";

const COPY = {
  pt: {
    variables: "Variáveis",
    restore: "restaurar valores",
    privacy:
      "Tudo acontece neste browser. O DevDocX não envia o teu projeto nem os valores para nenhum servidor.",
    generated: "Prompt gerado · editável",
    copy: "copiar",
    copied: "copiado",
    editor: "Prompt editável",
  },
  en: {
    variables: "Variables",
    restore: "restore values",
    privacy:
      "Everything happens in this browser. DevDocX does not send your project or values to any server.",
    generated: "Generated prompt · editable",
    copy: "copy",
    copied: "copied",
    editor: "Editable prompt",
  },
} as const;

/**
 * Local prompt workbench: fill the variables, preview the exact text, edit it,
 * copy or export. No network request, no model call, no hidden tracking.
 */
export function PromptRunner({ prompt }: { prompt: Prompt }) {
  const { locale } = useI18n();
  const copyText = COPY[locale];
  const initial = useMemo(
    () =>
      Object.fromEntries(
        prompt.variables.map((variable) => [variable.key, variable.defaultValue ?? ""]),
      ) as Record<string, string>,
    [prompt.variables],
  );
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [edited, setEdited] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generated = fillPrompt(prompt.template, values);
  const text = edited ?? generated;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard may be blocked; the textarea remains selectable */
    }
  }

  function download() {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${prompt.slug}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr] lg:items-start">
      <div className="rounded-xl border border-line bg-surface/50 p-4">
        <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
          {copyText.variables} ({prompt.variables.length})
        </p>
        <div className="mt-2 space-y-2.5">
          {prompt.variables.map((variable) => (
            <label key={variable.key} className="block">
              <span className="mb-1 block text-[calc(12px*var(--ts))] font-medium text-fg-muted">{variable.label}</span>
              {variable.options ? (
                <select
                  value={values[variable.key] ?? ""}
                  onChange={(event) => {
                    setValues((current) => ({ ...current, [variable.key]: event.target.value }));
                    setEdited(null);
                  }}
                  className="h-8 w-full rounded-md border border-line bg-surface px-2 text-[calc(12px*var(--ts))] outline-none focus:border-accent/50"
                >
                  {variable.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={values[variable.key] ?? ""}
                  placeholder={variable.placeholder}
                  onChange={(event) => {
                    setValues((current) => ({ ...current, [variable.key]: event.target.value }));
                    setEdited(null);
                  }}
                  className="h-8 w-full rounded-md border border-line bg-surface px-2 text-[calc(12px*var(--ts))] outline-none focus:border-accent/50"
                />
              )}
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setValues(initial);
            setEdited(null);
          }}
          className="mt-3 inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-faint transition hover:text-fg"
        >
          <RotateCcw size={10} /> {copyText.restore}
        </button>
        <p className="mt-3 border-t border-line pt-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
          {copyText.privacy}
        </p>
      </div>

      <div className="min-w-0 rounded-xl border border-line bg-surface/50">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
          <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
            {copyText.generated}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-7 items-center gap-1.5 rounded-md bg-accent px-2.5 text-[calc(12px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
            >
              {copied ? <Check size={11} /> : <Copy size={11} />} {copied ? copyText.copied : copyText.copy}
            </button>
            <button
              type="button"
              onClick={download}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:text-fg"
            >
              <Download size={11} /> .md
            </button>
          </div>
        </div>
        <textarea
          aria-label={copyText.editor}
          value={text}
          onChange={(event) => setEdited(event.target.value)}
          spellCheck={false}
          className="block min-h-[420px] w-full resize-y bg-transparent p-3 font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted outline-none"
        />
      </div>
    </div>
  );
}
