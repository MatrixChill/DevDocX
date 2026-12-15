"use client";

import { Command, Search } from "lucide-react";
import { useI18n } from "@/lib/i18n";

function openPalette(query = "") {
  window.dispatchEvent(new CustomEvent("ddx:open-palette", { detail: { query } }));
}

/**
 * The field is a doorway, not a second search engine: focusing it expands the
 * universal palette, where results, preview and keyboard handling live once.
 */
export function HomeSearch() {
  const { t } = useI18n();
  const examples = [t("home.example1"), t("home.example2"), t("home.example3")];
  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => openPalette()}
        className="glass-panel group flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 text-left transition hover:border-accent/40"
      >
        <Search size={18} className="shrink-0 text-accent" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="hidden text-[calc(14.5px*var(--ts))] text-fg-muted sm:block">{t("home.searchLabel")}</span>
          <span className="block truncate text-[calc(14px*var(--ts))] text-fg-muted sm:hidden">
            {t("home.searchLabelShort")}
          </span>
          <span className="mt-0.5 block truncate font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
            {t("home.searchHint")}
          </span>
        </span>
        <kbd className="hidden items-center gap-1 rounded-md border border-line px-2 py-1 font-mono text-[calc(11px*var(--ts))] text-fg-faint sm:flex">
          <Command size={9} /> K
        </kbd>
      </button>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
          {t("home.try")}
        </span>
        {examples.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => openPalette(example)}
            className="rounded-full border border-line bg-surface/40 px-2.5 py-1 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
