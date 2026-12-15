"use client";

import Link from "next/link";
import { ArrowRight, Check, RotateCcw, Sparkles } from "lucide-react";
import clsx from "clsx";
import { PricingBadge, LicenseBadge } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { toggleStep, useTrailProgress, resetTrail } from "@/lib/progress";
import { Gloss } from "@/components/gloss";

export type WalkthroughResource = {
  slug: string;
  name: string;
  pricing: string;
  license: string;
  licenseGroup: string;
  why: string;
};

export type WalkthroughStep = {
  title: string;
  body: string;
  example?: string;
  resources: WalkthroughResource[];
};

/**
 * Interactive trail body: per-step completion, progress persisted locally,
 * resume anchor and a plain-language explainer link per step.
 */
export function TrailWalkthrough({
  slug,
  title,
  steps,
}: {
  slug: string;
  title: string;
  steps: WalkthroughStep[];
}) {
  const { locale } = useI18n();
  const { progress } = useTrailProgress();
  const done = progress[slug] ?? [];
  const doneCount = steps.filter((_, index) => done.includes(index)).length;
  const percent = Math.round((doneCount / steps.length) * 100);
  const nextIndex = steps.findIndex((_, index) => !done.includes(index));
  const finished = doneCount === steps.length;

  return (
    <div>
      <div className="sticky top-14 z-20 -mx-1 mb-6 mt-7 rounded-xl border border-line bg-surface/85 px-3 py-2.5 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="h-1.5 min-w-[80px] flex-1 overflow-hidden rounded-full bg-surface-2">
              <span
                className="block h-full rounded-full bg-accent transition-[width] duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="shrink-0 font-mono text-[calc(12px*var(--ts))] tabular-nums text-fg-muted">
              {doneCount}/{steps.length}
            </span>
          </div>
          {finished ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.12em] text-ok">
              <Check size={11} /> trilha concluída
            </span>
          ) : (
            <a
              href={`#passo-${nextIndex + 1}`}
              className="inline-flex h-7 items-center gap-1.5 rounded-md bg-accent/12 px-2.5 text-[calc(12px*var(--ts))] font-medium text-accent transition hover:bg-accent/20"
            >
              {doneCount === 0 ? "Começar" : "Continuar"} no passo {nextIndex + 1}
              <ArrowRight size={11} />
            </a>
          )}
          {doneCount > 0 && (
            <button
              type="button"
              onClick={() => resetTrail(slug)}
              className="inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-faint transition hover:text-fg"
            >
              <RotateCcw size={10} /> reiniciar
            </button>
          )}
        </div>
      </div>

      <ol className="space-y-4">
        {steps.map((step, index) => {
          const isDone = done.includes(index);
          return (
            <li
              key={step.title}
              id={`passo-${index + 1}`}
              data-done={isDone ? "true" : "false"}
              data-next={!isDone && index === nextIndex ? "true" : "false"}
              className={clsx(
                "trail-step relative scroll-mt-28 rounded-2xl border p-4 transition sm:p-5",
                isDone ? "border-ok/30 bg-surface/30" : "border-line bg-surface/40",
              )}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggleStep(slug, index)}
                  aria-pressed={isDone}
                  aria-label={`Marcar passo ${String(index + 1).padStart(2, "0")} como ${isDone ? "não concluído" : "concluído"}`}
                  className={clsx(
                    "trail-check mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[calc(12px*var(--ts))] transition",
                    isDone
                      ? "border-ok bg-ok/15 text-ok"
                      : "border-line-strong text-accent hover:border-accent hover:bg-accent/10",
                  )}
                >
                  {isDone ? <Check size={13} /> : String(index + 1).padStart(2, "0")}
                </button>
                <div className="min-w-0 flex-1">
                  <h2 className={clsx("text-[calc(15px*var(--ts))] font-semibold leading-snug", isDone && "text-fg-muted")}>
                    {step.title}
                  </h2>
                  <p className="mt-1.5 max-w-[70ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{step.body}</p>

                  {step.example && (
                    <div className="mt-2.5 rounded-lg border border-line bg-surface-2/70 px-3 py-2">
                      <p className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                        Exemplo concreto
                      </p>
                      <code className="mt-1 block font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                        {step.example}
                      </code>
                    </div>
                  )}

                  <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {step.resources.map((resource) => (
                      <li key={resource.slug}>
                        <Link
                          href={`/resources/${resource.slug}`}
                          className="group flex items-start gap-2 rounded-xl border border-line bg-surface px-2.5 py-2 transition hover:border-accent/40"
                        >
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[calc(12px*var(--ts))] font-medium">{resource.name}</span>
                            {resource.why && (
                              <span className="mt-0.5 block text-[calc(12px*var(--ts))] leading-snug text-fg-faint">{resource.why}</span>
                            )}
                            <span className="mt-1 flex flex-wrap items-center gap-1">
                              <PricingBadge pricing={resource.pricing as never} locale={locale} />
                              <LicenseBadge group={resource.licenseGroup as never} license={resource.license} locale={locale} />
                            </span>
                          </span>
                          <ArrowRight size={12} className="mt-0.5 shrink-0 text-fg-faint group-hover:text-accent" />
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[calc(12px*var(--ts))] text-fg-faint">
                    <Link
                      href={`/assistant?q=${encodeURIComponent(
                        `Explica-me como se tivesse começado hoje o passo "${step.title}" da trilha ${title}. Dá um exemplo concreto e diz o que pode correr mal.`,
                      )}`}
                      className="inline-flex items-center gap-1 text-accent/90 transition hover:text-accent"
                    >
                      <Sparkles size={10} /> Explicar de forma mais simples
                    </Link>
                    <span>
                      Dúvida sobre <Gloss term="cli">CLI</Gloss>, <Gloss term="repo">repositório</Gloss> ou{" "}
                      <Gloss term="framework">framework</Gloss>? Passa o rato.
                    </span>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {finished && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ok/30 bg-ok/5 p-4">
          <p className="text-[calc(12.5px*var(--ts))] text-fg-muted">
            Trilha concluída. O progresso está guardado neste browser — podes voltar e refazer qualquer passo.
          </p>
          <Link
            href="/tutorials"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-[calc(12px*var(--ts))] transition hover:border-accent/50"
          >
            Escolher outra trilha <ArrowRight size={11} />
          </Link>
        </div>
      )}
    </div>
  );
}
