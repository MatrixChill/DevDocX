"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useSaved, toggleSaved, type SavedRef } from "@/lib/saved";
import { useI18n } from "@/lib/i18n";

export function SavedButton({
  itemRef,
  name,
  compact = false,
  className = "",
}: {
  itemRef: SavedRef;
  name: string;
  compact?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const { items } = useSaved();
  const saved = items.some((entry) => entry.ref === itemRef);
  const Icon = saved ? BookmarkCheck : Bookmark;

  return (
    <button
      type="button"
      className={`library-save ${saved ? "is-saved" : ""} ${compact ? "is-compact" : ""} ${className}`.trim()}
      aria-pressed={saved}
      aria-label={`${saved ? t("saved.remove") : t("saved.save")}: ${name}`}
      title={saved ? t("saved.saved") : t("saved.save")}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleSaved(itemRef);
      }}
    >
      <Icon size={compact ? 15 : 16} strokeWidth={1.8} />
      {!compact && <span>{saved ? t("saved.saved") : t("saved.save")}</span>}
    </button>
  );
}
