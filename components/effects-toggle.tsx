"use client";

import { Gauge, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { applyGraphicsMode, graphicsModeLabel, setGraphicsMode, type GraphicsMode } from "@/lib/adaptive";
import { useGraphicsPlan } from "@/lib/use-graphics-plan";
import { useI18n } from "@/lib/i18n";

/**
 * Quick graphics switch in the header.
 *
 * It cycles the same six modes the settings page shows, so the header, the
 * active budget and `data-quality` always come from one store. The old version
 * cycled the display preference alone, which left "Sem efeitos" behind after
 * leaving Essential mode — the indicator and the real budget disagreed.
 */
const ORDER: GraphicsMode[] = ["auto", "high", "balanced", "economy", "essential"];

export function EffectsToggle({ compact = false }: { compact?: boolean }) {
  const { mode, ready } = useGraphicsPlan();
  const { locale } = useI18n();

  // Apply the stored mode before the first stage paints.
  useEffect(() => {
    applyGraphicsMode();
  }, []);

  if (!ready) return null;

  const current = graphicsModeLabel(mode, locale);
  const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length] ?? "balanced";
  const nextLabel = graphicsModeLabel(next, locale);

  return (
    <button
      type="button"
      onClick={() => setGraphicsMode(next)}
      aria-label={
        locale === "en"
          ? `Graphics: ${current}. Switch to ${nextLabel}`
          : `Gráficos: ${current}. Mudar para ${nextLabel}`
      }
      title={
        locale === "en" ? `${current} — click for ${nextLabel}` : `${current} — clica para ${nextLabel}`
      }
      className={
        compact
          ? "inline-flex h-7 items-center gap-1.5 rounded-md border border-line px-2 text-[calc(12px*var(--ts))] text-fg-muted transition hover:text-fg"
          : "inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-2 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
      }
    >
      {mode === "auto" || mode === "high" || mode === "ultra" ? <Sparkles size={compact ? 11 : 13} /> : <Gauge size={compact ? 11 : 13} />}
      <span className={compact ? "sr-only" : "hidden md:inline"}>{current}</span>
    </button>
  );
}
