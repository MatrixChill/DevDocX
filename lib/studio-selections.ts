"use client";

/**
 * Last complete configuration of every studio item, keyed by the same ref the
 * Saved store uses. A saved font, icon, material, texture or animation is
 * therefore more than an id: the Creative Board can include the exact values.
 */
export type StudioSelection = Record<string, string | number | boolean>;

export const STUDIO_SELECTIONS_KEY = "ddx-studio-selections-v1";
const LIMIT = 120;

function readAll(): Record<string, StudioSelection> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STUDIO_SELECTIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { version?: number; selections?: Record<string, StudioSelection> };
    if (parsed.version !== 1 || !parsed.selections) return {};
    return parsed.selections;
  } catch {
    return {};
  }
}

function writeAll(selections: Record<string, StudioSelection>) {
  try {
    localStorage.setItem(STUDIO_SELECTIONS_KEY, JSON.stringify({ version: 1, selections }));
  } catch {
    /* private mode */
  }
}

export function saveStudioSelection(ref: string, values: StudioSelection) {
  if (typeof window === "undefined") return;
  const clean: StudioSelection = {};
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === "string") clean[key] = value.slice(0, 600);
    else if (typeof value === "number" && Number.isFinite(value)) clean[key] = value;
    else if (typeof value === "boolean") clean[key] = value;
  }
  const all = readAll();
  all[ref] = clean;
  const entries = Object.entries(all).slice(-LIMIT);
  writeAll(Object.fromEntries(entries));
}

export function readStudioSelection(ref: string): StudioSelection | null {
  return readAll()[ref] ?? null;
}

export function readStudioSelections(): Record<string, StudioSelection> {
  return readAll();
}
