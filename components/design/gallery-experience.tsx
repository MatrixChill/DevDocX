"use client";

import type { CSSProperties } from "react";
import type { ExperienceEngine, ExperienceSpec } from "@/lib/platform-experiences";
import { MOTION_ENGINE_MAP } from "@/components/design/experience-engines-motion";
import { UI_ENGINE_MAP } from "@/components/design/experience-engines-ui";
import type { EngineComponent, GalleryEngineConfig } from "@/components/design/experience-types";

const ENGINES: Record<string, EngineComponent> = {
  ...UI_ENGINE_MAP,
  ...MOTION_ENGINE_MAP,
};

/** Pick dark or light ink for the chosen accent, so text on accent stays legible in every theme. */
function accentInk(hex: string): string {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return "var(--accent-ink)";
  const raw = match[1]!.length === 3 ? match[1]!.split("").map((char) => char + char).join("") : match[1]!;
  const channel = (offset: number): number => {
    const value = parseInt(raw.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  const contrast = (a: number, b: number): number => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return contrast(luminance, 0.006) >= contrast(luminance, 0.94) ? "#03140a" : "#f2fff5";
}

/**
 * Live demo for one platform-specific experience. Each engine is a distinct
 * interactive mechanism; the gallery controls change the real output, not only
 * the wrapper colour.
 */
export function GalleryExperienceDemo({
  engine,
  config,
  params,
  en,
  label,
}: {
  engine: string;
  config: GalleryEngineConfig;
  params?: ExperienceSpec["params"];
  en?: boolean;
  label?: string;
}) {
  const style = {
    "--accent": config.accent,
    "--accent-ink": accentInk(config.accent),
    "--gallery-speed": `${config.speed}`,
    "--gallery-density": `${config.density}`,
  } as CSSProperties;
  const Engine = ENGINES[engine as ExperienceEngine];
  const duration = `${Math.round(420 / Math.max(0.1, config.speed))}ms`;

  return (
    <div className="ddx-demo ddx-demo-center" style={style} data-experience-engine={engine}>
      {Engine ? <Engine cfg={config} params={params} en={Boolean(en)} duration={duration} /> : null}
      <span className="ddx-demo-label">
        {label ?? config.label} · {config.speed}×
      </span>
    </div>
  );
}

export const GALLERY_ENGINE_IDS = Object.keys(ENGINES);
