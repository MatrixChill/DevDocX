"use client";

import clsx from "clsx";
import { useProfile, setLevel } from "@/lib/profile";
import { useI18n } from "@/lib/i18n";

export function ModeToggle({ alwaysVisible = false }: { alwaysVisible?: boolean }) {
  const { profile, ready } = useProfile();
  const { t } = useI18n();
  const level = profile?.level ?? "guided";

  if (!ready) {
    return (
      <span
        className={clsx(!alwaysVisible && "hidden sm:block", "h-7 w-[112px] rounded-full border border-line")}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      role="group"
      aria-label={t("mode.density")}
      className={clsx(
        "items-center rounded-full border border-line bg-surface/50 p-0.5",
        alwaysVisible ? "flex" : "hidden sm:flex",
      )}
    >
      {(["guided", "direct"] as const).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => setLevel(value)}
          aria-pressed={level === value}
          title={value === "guided" ? t("mode.guidedHint") : t("mode.directHint")}
          className={clsx(
            "rounded-full px-2.5 py-1 text-[calc(12px*var(--ts))] font-medium transition",
            level === value ? "bg-accent text-accent-ink" : "text-fg-faint hover:text-fg",
          )}
        >
          {value === "guided" ? t("mode.guided") : t("mode.direct")}
        </button>
      ))}
    </div>
  );
}
