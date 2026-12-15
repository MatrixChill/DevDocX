"use client";

import { useSyncExternalStore } from "react";

/** Completed steps per trail, stored locally. No account, no server call. */
export type TrailProgress = Record<string, number[]>;

const KEY = "ddx-trail-progress";
const EVENT = "ddx-trail-progress-change";
const EMPTY: TrailProgress = {};

let cache: TrailProgress | null = null;

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function read(): TrailProgress {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    if (!parsed || typeof parsed !== "object") {
      cache = EMPTY;
      return cache;
    }
    const clean: TrailProgress = {};
    for (const [slug, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(value)) clean[slug] = value.filter((n): n is number => Number.isInteger(n) && n >= 0);
    }
    cache = clean;
    return cache;
  } catch {
    cache = EMPTY;
    return cache;
  }
}

const getServerSnapshot = () => EMPTY;

function write(next: TrailProgress) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* session only */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function toggleStep(trail: string, index: number) {
  const current = read();
  const done = current[trail] ?? [];
  const next = done.includes(index) ? done.filter((n) => n !== index) : [...done, index].sort((a, b) => a - b);
  write({ ...current, [trail]: next });
}

export function resetTrail(trail: string) {
  const current = read();
  const next = { ...current };
  delete next[trail];
  write(next);
}

export function useTrailProgress(): { progress: TrailProgress; ready: boolean } {
  const progress = useSyncExternalStore(subscribe, read, getServerSnapshot);
  return { progress, ready: true };
}

export function completedCount(progress: TrailProgress, trail: string): number {
  return (progress[trail] ?? []).length;
}

/** First trail with progress but not finished, for the "continue" card. */
export function resumeCandidate(
  progress: TrailProgress,
  trails: { slug: string; steps: unknown[] }[],
): { slug: string; done: number; total: number } | null {
  let best: { slug: string; done: number; total: number } | null = null;
  for (const trail of trails) {
    const done = completedCount(progress, trail.slug);
    if (done === 0 || done >= trail.steps.length) continue;
    if (!best || done > best.done) best = { slug: trail.slug, done, total: trail.steps.length };
  }
  return best;
}
