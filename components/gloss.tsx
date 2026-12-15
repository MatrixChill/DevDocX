"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { lookup } from "@/lib/glossary";

/**
 * Inline glossary term. A button with a small popover, so it works with
 * keyboard and screen readers, and never hides the text behind hover only.
 */
export function Gloss({ term, children }: { term: string; children?: React.ReactNode }) {
  const entry = lookup(term);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onClick);
    };
  }, [open]);

  if (!entry) return <>{children ?? term}</>;

  return (
    <span ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={`${entry.term}: ${entry.short}`}
        className="cursor-help border-b border-dotted border-fg-faint/70 text-inherit transition hover:border-accent hover:text-fg"
      >
        {children ?? entry.term}
      </button>
      {open && (
        <span
          role="dialog"
          aria-label={entry.term}
          className="ddx-glass absolute bottom-full left-1/2 z-50 mb-2 w-[min(320px,80vw)] -translate-x-1/2 rounded-xl p-3 text-left shadow-2xl"
        >
          <span className="flex items-start justify-between gap-2">
            <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-accent">{entry.term}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar definição"
              className="text-fg-faint hover:text-fg"
            >
              <X size={11} />
            </button>
          </span>
          <span className="mt-1 block text-[calc(12px*var(--ts))] font-medium text-fg">{entry.short}</span>
          <span className="mt-1 block text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{entry.long}</span>
          {entry.example && (
            <span className="mt-2 block rounded bg-surface-2 px-2 py-1 font-mono text-[calc(12px*var(--ts))] text-fg-faint">
              {entry.example}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
