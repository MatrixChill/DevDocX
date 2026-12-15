"use client";

import { useState } from "react";
import { FolderPlus, Check } from "lucide-react";
import {
  addToCollection,
  createCollection,
  resourceRef,
  useSaved,
} from "@/lib/saved";
import type { Locale } from "@/lib/i18n";

/**
 * Saves a goal's curated resource set into one local Creative Board.
 * Re-running it only adds what is missing; it never duplicates a ref.
 */
export function SaveGoalButton({
  name,
  slugs,
  locale,
}: {
  name: string;
  slugs: string[];
  locale: Locale;
}) {
  const { collections } = useSaved();
  const [done, setDone] = useState(false);

  function save() {
    const existing = collections.find((collection) => collection.name === name);
    const id = existing?.id ?? createCollection(name).collections.at(-1)?.id;
    if (!id) return;
    for (const slug of slugs) addToCollection(id, resourceRef(slug));
    setDone(true);
  }

  return (
    <button
      type="button"
      onClick={save}
      disabled={slugs.length === 0}
      className="inline-flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent/10 px-3 py-1.5 text-[calc(12px*var(--ts))] font-medium text-accent transition hover:bg-accent/20 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {done ? <Check size={13} /> : <FolderPlus size={13} />}
      {done
        ? locale === "en"
          ? "Saved to a board"
          : "Guardado num board"
        : locale === "en"
          ? "Save to a Creative Board"
          : "Guardar num Creative Board"}
    </button>
  );
}
