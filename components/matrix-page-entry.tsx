"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { usePrefersReducedMotion } from "@/lib/effects";
import { usePreferences } from "@/lib/preferences";

type EntryVariant = "iris" | "aperture" | "prism" | "glyph" | "reel" | "scan";

const SECTIONS: Record<string, { code: string; glyphs: string; variant: EntryVariant }> = {
  "": { code: "ROOT // SIGNAL", glyphs: "01001 DX 11010", variant: "iris" },
  library: { code: "LIBRARY // OBJECTS", glyphs: "[] {} <> 0110", variant: "aperture" },
  explore: { code: "EXPLORE // CATALOG", glyphs: "87 0110 []", variant: "aperture" },
  effects: { code: "ATLAS // RENDER", glyphs: "0x1F :: 1011", variant: "prism" },
  design: { code: "DESIGN // SYSTEM", glyphs: "/// 42px 0011", variant: "prism" },
  tutorials: { code: "TRAILS // LEARNING", glyphs: "01 >> 10", variant: "scan" },
  prompts: { code: "PROMPTS // LOCAL", glyphs: "{} 0110", variant: "glyph" },
  glossary: { code: "GLOSSARY // INDEX", glyphs: "A-Z 0101", variant: "scan" },
  lab: { code: "LAB // PARAMETERS", glyphs: "0x2A 1100", variant: "prism" },
  packs: { code: "PACKS // READY", glyphs: "[] 1010", variant: "aperture" },
  skills: { code: "SKILLS // CURATED", glyphs: "<> 0101", variant: "glyph" },
  compare: { code: "COMPARE // SIDE", glyphs: "A/B 1001", variant: "aperture" },
  video: { code: "MOTION // WEBM", glyphs: "24fps 00:12 01", variant: "reel" },
  favorites: { code: "BOARD // SAVED", glyphs: "[] * 1010", variant: "aperture" },
  assistant: { code: "AI // RETRIEVAL", glyphs: "›› 0110 ?? 01", variant: "glyph" },
  settings: { code: "SYSTEM // LOCAL", glyphs: "0x00 1010", variant: "glyph" },
  vision: { code: "VISION // PLAN", glyphs: "→ 01 10 11", variant: "scan" },
  workspace: { code: "WORKSPACE // LOCAL", glyphs: "{} 0101", variant: "scan" },
};

function sectionFor(pathname: string) {
  const root = pathname.split("/").filter(Boolean)[0] ?? "";
  return (
    SECTIONS[root] ?? {
      code: `${root.toUpperCase()} // PAGE`,
      glyphs: "0101 DX 1010",
      variant: "scan" as const,
    }
  );
}

/**
 * A decorative, page-specific entry beat. It never delays navigation and is
 * removed from the DOM for reduced motion, focus mode or reduced effects.
 *
 * The variant changes the geometry of the entry, not just its label:
 * library/explore open as slats, effects/design/lab split like a prism,
 * prompts/assistant build from glyph columns, and video runs horizontal reels.
 */
export function MatrixPageEntry() {
  const pathname = usePathname();
  const motionReduced = usePrefersReducedMotion();
  const { preferences, ready } = usePreferences();
  const [finished, setFinished] = useState<string | null>(null);
  // Never cover the first paint. The entry is a transition between client
  // navigations; mounting it after hydration on a cold load hid the LCP
  // heading for more than a second under CPU throttling.
  const initialPath = useRef(pathname);
  const [armed, setArmed] = useState(false);
  const enabled =
    armed &&
    ready &&
    !motionReduced &&
    !preferences.focus &&
    preferences.quality !== "reduced" &&
    preferences.quality !== "off";

  // The entry is a short beat, not a permanent fixed layer above every page.
  // Keeping it mounted would leave a full-viewport blend layer costing compositing.
  useEffect(() => {
    if (!enabled) return;
    const timer = window.setTimeout(() => setFinished(pathname), 1150);
    return () => window.clearTimeout(timer);
  }, [enabled, pathname]);

  useEffect(() => {
    if (pathname !== initialPath.current) setArmed(true);
  }, [pathname]);

  if (!enabled || finished === pathname) return null;

  const section = sectionFor(pathname);

  return (
    <div
      key={pathname}
      className="matrix-entry"
      data-section={pathname.split("/").filter(Boolean)[0] ?? "root"}
      data-variant={section.variant}
      aria-hidden="true"
    >
      <span className="matrix-entry__scan" />
      <span className="matrix-entry__label">{section.code}</span>
      <span className="matrix-entry__glyphs">{section.glyphs}</span>
      <span className="matrix-entry__columns">
        {Array.from({ length: 10 }, (_, column) => (
          <i
            key={column}
            style={
              {
                "--col": column,
                "--entry-delay": `${column * 48}ms`,
              } as CSSProperties
            }
          />
        ))}
      </span>
      <span className="matrix-entry__bands">
        {[0, 1, 2].map((band) => (
          <i key={band} style={{ "--band": band } as CSSProperties} />
        ))}
      </span>
      <span className="matrix-entry__prism" />
    </div>
  );
}
