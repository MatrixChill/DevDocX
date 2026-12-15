"use client";

import { useEffect, useRef } from "react";
import { usePreferences } from "@/lib/preferences";

/**
 * A single soft spotlight that trails the pointer across the whole app.
 *
 * It never replaces the cursor, never sits above content (pointer-events:none)
 * and is skipped entirely for touch, reduced motion, focus mode and the
 * reduced/off quality tiers. One element, one rAF loop, no React re-renders.
 */
export function PointerGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const { preferences, ready } = usePreferences();
  const enabled =
    ready && !preferences.focus && (preferences.quality === "full" || preferences.quality === "balanced");

  useEffect(() => {
    if (!enabled) return;
    const node = ref.current;
    if (!node) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.3 };
    const current = { ...target };
    let raf = 0;
    let running = false;

    function tick() {
      current.x += (target.x - current.x) * 0.12;
      current.y += (target.y - current.y) * 0.12;
      node!.style.transform = `translate3d(${current.x.toFixed(1)}px, ${current.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.4) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    }

    function onMove(event: PointerEvent) {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    }

    // A single expanding ring on press: local feedback, no particle system.
    let pulseTimer = 0;
    function onDown(event: PointerEvent) {
      if (event.button !== 0) return;
      node!.dataset.pulse = "off";
      void node!.offsetWidth;
      node!.dataset.pulse = "on";
      window.clearTimeout(pulseTimer);
      pulseTimer = window.setTimeout(() => {
        node!.dataset.pulse = "off";
      }, 560);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.clearTimeout(pulseTimer);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={ref} className="pointer-glow" aria-hidden="true" />;
}
