"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

/**
 * The path the product is designed around:
 * idea → plan → effects → recipes → catalogue → skills → prompt → workspace → build.
 *
 * It is a plain server-rendered nav so it costs no client JavaScript and every
 * page states where it sits in the workflow. The current step is marked with
 * `aria-current`, never with colour alone.
 */
export type JourneyStep =
  | "vision"
  | "effects"
  | "recipes"
  | "explore"
  | "skills"
  | "studio"
  | "workspace"
  | "start";

const STEPS = [
  { id: "vision", index: "01", href: "/vision", pt: "Ideia", en: "Idea" },
  { id: "effects", index: "02", href: "/effects", pt: "Efeitos", en: "Effects" },
  { id: "recipes", index: "03", href: "/design/recipes", pt: "Receitas", en: "Recipes" },
  { id: "explore", index: "04", href: "/explore", pt: "Catálogo", en: "Catalogue" },
  { id: "skills", index: "05", href: "/skills", pt: "Skills", en: "Skills" },
  { id: "studio", index: "06", href: "/prompts/studio", pt: "Prompt", en: "Prompt" },
  { id: "workspace", index: "07", href: "/workspace", pt: "Workspace", en: "Workspace" },
  { id: "start", index: "08", href: "/start", pt: "Construir", en: "Build" },
] as const;

export function Journey({ current }: { current: JourneyStep }) {
  const { locale } = useI18n();
  const position = STEPS.findIndex((step) => step.id === current) + 1;
  const count = String(STEPS.length).padStart(2, "0");

  return (
    <nav
      aria-label={locale === "en" ? "DevDocX journey" : "Percurso do DevDocX"}
      className="mt-5 overflow-hidden rounded-xl border border-line bg-surface/40"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-line px-3 py-2">
        <p className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.16em] text-fg-faint">
          {locale === "en" ? "Idea → development" : "Ideia → desenvolvimento"}
        </p>
        <p className="font-mono text-[calc(11px*var(--ts))] text-fg-faint">
          {position > 0
            ? locale === "en"
              ? `step ${STEPS[position - 1]?.index} of ${count}`
              : `passo ${STEPS[position - 1]?.index} de ${count}`
            : locale === "en"
              ? "outside the journey"
              : "fora do percurso"}
        </p>
      </div>
      <ol className="flex flex-wrap gap-1 px-2 py-2">
        {STEPS.map((step) => {
          const here = step.id === current;
          return (
            <li key={step.id}>
              <Link
                href={step.href}
                aria-current={here ? "step" : undefined}
                className={`group inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 transition ${
                  here
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-transparent text-fg-muted hover:border-line hover:bg-surface-2 hover:text-fg"
                }`}
              >
                <span className={`font-mono text-[calc(11px*var(--ts))] ${here ? "text-accent" : "text-fg-faint"}`}>
                  {step.index}
                </span>
                <span className="text-[calc(12px*var(--ts))] font-medium">{step[locale]}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
