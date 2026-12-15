"use client";

import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { usePrefersReducedMotion } from "@/lib/effects";
import { usePreferences } from "@/lib/preferences";

/**
 * A permanent but quiet Matrix field for the rest of the product.
 *
 * The home hero owns the real rain. Every other route gets a CSS-only signal:
 * a few data columns, a scanline and route-specific glyph fragments. There is
 * no canvas, no requestAnimationFrame and no per-frame JavaScript; the layers
 * are transform/paint only and collapse completely under focus, reduced motion
 * or a reduced/off quality tier.
 */
export function MatrixAmbience() {
  const pathname = usePathname();
  const motionReduced = usePrefersReducedMotion();
  const { preferences, ready } = usePreferences();
  const root = pathname.split("/").filter(Boolean)[0] ?? "";
  const enabled =
    ready &&
    !motionReduced &&
    !preferences.focus &&
    preferences.quality !== "reduced" &&
    preferences.quality !== "off";

  if (!enabled || root === "") return null;

  const mode = [
    "effects",
    "design",
    "lab",
    "video",
    "nexus",
    "assistant",
  ].includes(root)
    ? "signal"
    : ["library", "explore", "prompts", "tutorials", "glossary"].includes(root)
      ? "archive"
      : "utility";

  const fragments =
    mode === "signal"
      ? ["0x1F :: 1011", "RENDER / 24fps", "Z −2.4 → +1.6"]
      : mode === "archive"
        ? ["[] 0110 // INDEX", "193 OBJECTS", "A–Z / 0101"]
        : ["SYSTEM // LOCAL", "0x00 1010", "SIGNAL OK"];

  return (
    <div className="matrix-ambience" data-mode={mode} aria-hidden="true">
      <span className="matrix-ambience__wash" />
      <span className="matrix-ambience__scan" />
      <span className="matrix-ambience__columns">
        {Array.from({ length: 8 }, (_, index) => (
          <i
            key={index}
            style={
              {
                "--column": index,
                "--delay": `${index * -1.9}s`,
                "--duration": `${12 + (index % 4) * 3.5}s`,
              } as CSSProperties
            }
          />
        ))}
      </span>
      <span className="matrix-ambience__fragments">
        {fragments.map((fragment, index) => (
          <b key={fragment} style={{ "--fragment": index } as CSSProperties}>
            {fragment}
          </b>
        ))}
      </span>
    </div>
  );
}
