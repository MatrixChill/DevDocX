"use client";

import { Bookmark } from "lucide-react";
import { useCallback } from "react";
import clsx from "clsx";
import { readSaved, resourceRef, setResourceFavorites, toggleSaved, useSaved } from "@/lib/saved";

/** Catalogue favourites are a projection of the universal saved store. */
export function readFavorites(): string[] {
  return readResourceRefs();
}

function readResourceRefs() {
  return readSaved()
    .items.filter((entry) => entry.ref.startsWith("resource:"))
    .map((entry) => entry.ref.slice("resource:".length));
}

export function writeFavorites(list: string[]) {
  setResourceFavorites(list);
}

export function useFavorites() {
  const { items } = useSaved();
  const favorites = items
    .filter((entry) => entry.ref.startsWith("resource:"))
    .map((entry) => entry.ref.slice("resource:".length));

  const toggle = useCallback((slug: string) => {
    toggleSaved(resourceRef(slug));
  }, []);

  return { favorites, ready: true, toggle };
}

export function FavoriteButton({ slug, name, compact = false }: { slug: string; name: string; compact?: boolean }) {
  const { favorites, toggle } = useFavorites();
  const active = favorites.includes(slug);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle(slug);
      }}
      aria-pressed={active}
      aria-label={active ? `Remover ${name} dos favoritos` : `Guardar ${name} nos favoritos`}
      title={active ? "Remover dos favoritos" : "Guardar nos favoritos"}
      className={clsx(
        "inline-flex items-center justify-center rounded-md border transition",
        compact ? "h-7 w-7" : "h-8 w-8",
        active ? "border-accent/40 bg-accent/10 text-accent" : "border-line text-fg-faint hover:border-line-strong hover:text-fg",
      )}
    >
      <Bookmark size={compact ? 13 : 14} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
