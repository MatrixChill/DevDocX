"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/effects";
import { usePreferences } from "@/lib/preferences";

const GLYPHS = "01<>{}[]/\\#$&*+=ABCDEF";
const STEP = 34;

/**
 * A short Matrix decode. The server and the first client render show the real
 * word, so the heading never depends on JavaScript to be readable. The scramble
 * only starts after preferences are known and stops under reduced motion,
 * focus mode or a reduced/off quality tier.
 */
export function MatrixDecode({ text, className }: { text: string; className?: string }) {
  const [display, setDisplay] = useState(text);
  const motionReduced = usePrefersReducedMotion();
  const { preferences, ready } = usePreferences();
  const animated = ready && !motionReduced && !preferences.focus && preferences.quality !== "reduced" && preferences.quality !== "off";

  useEffect(() => {
    if (!animated) return;

    let frame = 0;
    let tick = 0;
    let last = 0;
    const start = performance.now();

    const run = (now: number) => {
      if (now - last >= STEP) {
        last = now;
        tick += 1;
        const solved = Math.floor((now - start) / 54);
        setDisplay(
          Array.from(text)
            .map((character, index) => {
              if (character === " " || index < solved) return character;
              // Every other glyph flips; this reads as decoding, not noise.
              return GLYPHS[(index * 7 + tick * 5) % GLYPHS.length] ?? "0";
            })
            .join(""),
        );
      }
      if (now - start < 620) {
        frame = requestAnimationFrame(run);
      } else {
        setDisplay(text);
      }
    };

    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [animated, text]);

  return (
    <span className={className} data-matrix-decode={animated ? "on" : "off"}>
      <span aria-hidden="true">{animated ? display : text}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
