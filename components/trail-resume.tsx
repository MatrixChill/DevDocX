"use client";

import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { TRAILS } from "@/lib/trails";
import { resumeCandidate, useTrailProgress } from "@/lib/progress";
import { useI18n } from "@/lib/i18n";
import { trailFor } from "@/lib/editorial";

/** "Continue where you left off" — only rendered when there is progress. */
export function TrailResume() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { progress } = useTrailProgress();
  const candidate = resumeCandidate(
    progress,
    TRAILS.map((trail) => ({ slug: trail.slug, steps: trail.steps })),
  );
  if (!candidate) return null;
  const base = TRAILS.find((item) => item.slug === candidate.slug);
  if (!base) return null;
  const trail = trailFor(base, locale);

  return (
    <Link
      href={`/tutorials/${trail.slug}#passo-${candidate.done + 1}`}
      className="group flex items-center gap-3 rounded-2xl border border-accent/25 bg-accent/[0.06] p-4 transition hover:border-accent/50"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/30 text-accent">
        <BookOpen size={14} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-accent">{en ? "continue" : "continuar"}</span>
        <span className="mt-0.5 block truncate text-[calc(13px*var(--ts))] font-medium">{trail.title}</span>
        <span className="mt-0.5 block text-[calc(12px*var(--ts))] text-fg-muted">
          {en
            ? `${candidate.done} of ${candidate.total} steps · about ${Math.max(1, Math.round((trail.minutes * (candidate.total - candidate.done)) / candidate.total))} min left`
            : `${candidate.done} de ${candidate.total} passos · faltam cerca de ${Math.max(1, Math.round((trail.minutes * (candidate.total - candidate.done)) / candidate.total))} min`}
        </span>
      </span>
      <ArrowRight size={14} className="shrink-0 text-fg-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
    </Link>
  );
}
