"use client";

import Link from "next/link";
import clsx from "clsx";
import { Check, RotateCcw } from "lucide-react";
import { resetTrail, toggleStep, useTrailProgress } from "@/lib/progress";

export type TrailStepView = {
  title: string;
  body: string;
  resources: { slug: string; name: string }[];
};

type StepLabels = {
  progress: string;
  reset: string;
  done: string;
  pending: string;
  open: string;
};

/**
 * Trail steps backed by the catalogue's only progress store (lib/progress.ts).
 * No second storage key, no server call: this is the same data /tutorials uses.
 */
export function SecurityTrailProgress({
  slug,
  steps,
  labels,
}: {
  slug: string;
  steps: TrailStepView[];
  labels: StepLabels;
}) {
  const { progress } = useTrailProgress();
  const done = progress[slug] ?? [];
  const percent = Math.round((done.filter((index) => index < steps.length).length / Math.max(1, steps.length)) * 100);

  return (
    <div className="sec-step-wrap">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="sec-mini__label" aria-live="polite">
          {done.filter((index) => index < steps.length).length}/{steps.length} · {percent}% {labels.progress}
        </p>
        <button
          type="button"
          className="sec-btn"
          onClick={() => resetTrail(slug)}
          disabled={done.length === 0}
        >
          <RotateCcw size={13} aria-hidden="true" /> {labels.reset}
        </button>
      </div>
      <div
        className="sec-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={labels.progress}
      >
        <div className="sec-progress__bar" style={{ width: `${percent}%` }} />
      </div>
      <ol className="mt-3 grid gap-2">
        {steps.map((step, index) => {
          const isDone = done.includes(index);
          return (
            <li key={step.title} className={clsx("sec-step", isDone && "is-done")}>
              <button
                type="button"
                className="sec-step__btn"
                aria-pressed={isDone}
                onClick={() => toggleStep(slug, index)}
              >
                <span className="sec-step__mark" aria-hidden="true">
                  {isDone ? <Check size={12} /> : String(index + 1).padStart(2, "0")}
                </span>
                <span className="sec-step__title">{step.title}</span>
                <span className="sr-only">{isDone ? labels.done : labels.pending}</span>
              </button>
              <p className="sec-step__body">{step.body}</p>
              <p className="sec-step__links">
                {step.resources.map((resource, resourceIndex) => (
                  <span key={resource.slug} className="contents">
                    {resourceIndex > 0 && <span aria-hidden="true"> · </span>}
                    <Link href={`/resources/${resource.slug}`} className="sec-step__link">
                      {resource.name}
                    </Link>
                  </span>
                ))}
              </p>
            </li>
          );
        })}
      </ol>
      <p className="sec-note">{labels.open}</p>
    </div>
  );
}

/**
 * A "continue where you left off" card. It renders nothing on the server and
 * nothing for a first-time visitor, so the hub's HTML stays deterministic.
 */
export function SecurityTrailResume({
  trails,
  labels,
}: {
  trails: { slug: string; title: string; steps: number }[];
  labels: { title: string; body: string; cta: string };
}) {
  const { progress } = useTrailProgress();
  let candidate: { slug: string; title: string; done: number; total: number } | null = null;
  for (const trail of trails) {
    const done = (progress[trail.slug] ?? []).filter((index) => index < trail.steps).length;
    if (done === 0 || done >= trail.steps) continue;
    if (!candidate || done > candidate.done) {
      candidate = { slug: trail.slug, title: trail.title, done, total: trail.steps };
    }
  }
  if (!candidate) return null;
  return (
    <div className="sec-resume" aria-live="polite">
      <div>
        <p className="sec-kicker">{labels.title}</p>
        <p className="sec-resume__title">{candidate.title}</p>
        <p className="sec-note">
          {candidate.done}/{candidate.total} · {labels.body}
        </p>
      </div>
      <a className="sec-btn sec-btn--primary" href={`#trail-${candidate.slug}`}>
        {labels.cta}
      </a>
    </div>
  );
}
