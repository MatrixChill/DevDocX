"use client";

import { useTrailProgress } from "@/lib/progress";

/** Thin per-card progress bar; renders nothing until there is progress. */
export function TrailCardProgress({ slug, total }: { slug: string; total: number }) {
  const { progress } = useTrailProgress();
  const done = (progress[slug] ?? []).length;
  if (done === 0) return null;
  return (
    <span className="mt-3 flex items-center gap-2">
      <span className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
        <span className="block h-full rounded-full bg-accent" style={{ width: `${(done / total) * 100}%` }} />
      </span>
      <span className="font-mono text-[calc(11.5px*var(--ts))] tabular-nums text-accent">
        {done}/{total}
      </span>
    </span>
  );
}
