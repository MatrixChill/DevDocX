"use client";

import { useRef } from "react";
import clsx from "clsx";
import { useReducedEffects } from "@/lib/effects";

/**
 * The DevDocX orb: a layered optical sphere rather than an orbit diagram.
 *
 * Structure (back to front): ambient aura, contact shadow, glass shell with a
 * conic body, a lit core and caustic highlight, three orbital rings, a faint
 * data grid and three signal points. CSS only — no canvas, no WebGL — and the
 * pointer only nudges the camera, so it stays cheap and never captures input.
 */
export function GlassOrb({ className, caption }: { className?: string; caption?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const { reduced } = useReducedEffects();

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const node = stage.current;
    if (!node || reduced) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.setProperty("--orb-tilt-x", `${(-y * 7).toFixed(2)}deg`);
    node.style.setProperty("--orb-tilt-y", `${(x * 9).toFixed(2)}deg`);
  }

  function onPointerLeave() {
    const node = stage.current;
    if (!node) return;
    node.style.setProperty("--orb-tilt-x", "0deg");
    node.style.setProperty("--orb-tilt-y", "0deg");
  }

  return (
    <div className={clsx("relative", className)}>
      <div
        ref={stage}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="orb-stage"
        aria-hidden="true"
      >
        <span className="orb-aura" />
        <span className="orb-shadow" />
        <div className="orb-shell">
          <span className="orb-core" />
          <span className="orb-caustic" />
          <span className="orb-ring orb-ring--a" />
          <span className="orb-ring orb-ring--b" />
          <span className="orb-ring orb-ring--c" />
          <span className="orb-grid" />
          <span className="orb-spark orb-spark--a" />
          <span className="orb-spark orb-spark--b" />
          <span className="orb-spark orb-spark--c" />
        </div>
      </div>
      {caption && <p className="orb-caption">{caption}</p>}
    </div>
  );
}
