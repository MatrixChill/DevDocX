"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CornerDownLeft, Search, Sparkles } from "lucide-react";
import { setLevel } from "@/lib/profile";
import { useI18n } from "@/lib/i18n";

const COPY = {
  pt: {
    label: "Pesquisar recursos, estilos ou objetivos",
    placeholder: "O que queres fazer ou encontrar?",
    submitLabel: "Explorar resultados",
    submit: "Explorar",
    tryLabel: "Tenta",
    prompts: ["começar a programar", "ferramentas gratuitas", "liquid glass", "IA para programar", "extensões vs code"],
    startTitle: "Estou a começar",
    startBody: "Trilha guiada, 45 minutos",
    proTitle: "Já programo",
    proBody: "Catálogo denso, sem introdução",
  },
  en: {
    label: "Search resources, styles or goals",
    placeholder: "What do you want to do or find?",
    submitLabel: "Explore results",
    submit: "Explore",
    tryLabel: "Try",
    prompts: ["start programming", "free tools", "liquid glass", "AI for coding", "vs code extensions"],
    startTitle: "I am starting",
    startBody: "Guided trail, 45 minutes",
    proTitle: "I already code",
    proBody: "Dense catalogue, no introduction",
  },
} as const;

export function HeroConsole() {
  const router = useRouter();
  const { locale } = useI18n();
  const copy = useMemo(() => COPY[locale], [locale]);
  const [q, setQ] = useState("");

  return (
    <div className="w-full">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const value = q.trim();
          router.push(value ? `/explore?q=${encodeURIComponent(value)}` : "/explore");
        }}
        className="glass-panel group relative flex items-center gap-2 rounded-2xl p-2 pl-3.5 transition focus-within:border-accent/40"
      >
        <Search size={16} className="shrink-0 text-fg-faint" aria-hidden="true" />
        <label htmlFor="hero-search" className="sr-only">
          {copy.label}
        </label>
        <input
          id="hero-search"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder={copy.placeholder}
          className="h-10 min-w-0 flex-1 bg-transparent text-[calc(14px*var(--ts))] outline-none placeholder:text-fg-faint"
          autoComplete="off"
        />
        <kbd className="hidden items-center gap-1 rounded-md border border-line px-1.5 py-1 font-mono text-[calc(12px*var(--ts))] text-fg-faint sm:flex">
          <CornerDownLeft size={9} /> enter
        </kbd>
        <button
          type="submit"
          aria-label={copy.submitLabel}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-accent text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105 sm:w-auto sm:px-3.5"
        >
          <span className="hidden sm:inline">{copy.submit}</span> <ArrowRight size={13} />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{copy.tryLabel}</span>
        {copy.prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => router.push(`/explore?q=${encodeURIComponent(prompt)}`)}
            className="rounded-full border border-line bg-surface/40 px-2.5 py-1 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
        <Link
          href="/tutorials/primeira-semana"
          onClick={() => setLevel("guided")}
          className="group relative flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/50 p-3.5 transition hover:border-accent/40 hover:bg-surface"
        >
          <span>
            <span className="block text-[calc(12.5px*var(--ts))] font-medium">{copy.startTitle}</span>
            <span className="mt-0.5 block text-[calc(12px*var(--ts))] text-fg-faint">{copy.startBody}</span>
          </span>
          <ArrowRight size={15} className="text-fg-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
        </Link>
        <Link
          href="/explore?view=compact"
          onClick={() => setLevel("direct")}
          className="group relative flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/50 p-3.5 transition hover:border-accent/40 hover:bg-surface"
        >
          <span>
            <span className="block text-[calc(12.5px*var(--ts))] font-medium">{copy.proTitle}</span>
            <span className="mt-0.5 block text-[calc(12px*var(--ts))] text-fg-faint">{copy.proBody}</span>
          </span>
          <Sparkles size={15} className="text-fg-faint transition group-hover:text-accent" />
        </Link>
      </div>
    </div>
  );
}
