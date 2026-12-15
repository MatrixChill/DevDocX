"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { useI18n, type Locale } from "@/lib/i18n";

const OPTIONS: { id: Locale; label: string }[] = [
  { id: "pt", label: "PT" },
  { id: "en", label: "EN" },
];

export function LocaleToggle({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useI18n();
  const router = useRouter();

  return (
    <div
      className={`locale-toggle ${compact ? "is-compact" : ""}`}
      role="group"
      aria-label={t("settings.language")}
    >
      {OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          lang={option.id}
          aria-pressed={locale === option.id}
          className={locale === option.id ? "is-active" : ""}
          onClick={() => {
            setLocale(option.id);
            startTransition(() => router.refresh());
          }}
          title={option.id === "pt" ? t("settings.portuguese") : t("settings.english")}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
