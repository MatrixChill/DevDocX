"use client";

import { useRef } from "react";
import clsx from "clsx";
import { useReducedEffects } from "@/lib/effects";

// Six distinct seats around the core, alternating radius so chips never collide.
const NODES = [
  { label: "Código", angle: -90, radius: 0.92, tone: "a" },
  { label: "IA", angle: -30, radius: 0.78, tone: "b" },
  { label: "Design", angle: 30, radius: 0.95, tone: "c" },
  { label: "Dados", angle: 90, radius: 0.72, tone: "b" },
  { label: "Ferramentas", angle: 150, radius: 0.98, tone: "a" },
  { label: "Aprender", angle: 210, radius: 0.8, tone: "c" },
] as const;

/**
 * The DevDocX core: a translucent sphere, three orbital planes and the six
 * domains of the catalogue. Pure CSS 3D, no WebGL and no canvas, so it stays
 * cheap on modest hardware. Pointer movement shifts the camera slightly; with
 * reduced effects the whole scene is static and the orbits remain legible.
 */
export function OrbitCore({ className }: { className?: string }) {
  const scene = useRef<HTMLDivElement>(null);
  const { reduced } = useReducedEffects();

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const node = scene.current;
    if (!node || reduced) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.setProperty("--tilt-x", `${(-y * 10).toFixed(2)}deg`);
    node.style.setProperty("--tilt-y", `${(x * 12).toFixed(2)}deg`);
    node.style.setProperty("--shift-x", `${(x * 14).toFixed(1)}px`);
    node.style.setProperty("--shift-y", `${(y * 14).toFixed(1)}px`);
  }

  function onPointerLeave() {
    const node = scene.current;
    if (!node) return;
    node.style.setProperty("--tilt-x", "0deg");
    node.style.setProperty("--tilt-y", "0deg");
    node.style.setProperty("--shift-x", "0px");
    node.style.setProperty("--shift-y", "0px");
  }

  return (
    <div
      ref={scene}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={clsx("orbit-scene", className)}
      aria-hidden="true"
    >
      <div className="orbit-halo" />
      <div className="orbit-stage">
        <div className="orbit-ring orbit-ring--outer" />
        <div className="orbit-ring orbit-ring--mid" />
        <div className="orbit-ring orbit-ring--inner" />

        <div className="orbit-core">
          <span className="orbit-core__glow" />
          <span className="orbit-core__mark">X</span>
          <span className="orbit-core__shine" />
        </div>

        {NODES.map((node) => {
          const radians = (node.angle * Math.PI) / 180;
          const x = 50 + Math.cos(radians) * 42 * node.radius;
          const y = 50 + Math.sin(radians) * 42 * node.radius;
          return (
            <span
              key={node.label}
              className={`orbit-node orbit-node--${node.tone}`}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                animationDelay: `${(node.angle + 180) / 90}s`,
              }}
            >
              {node.label}
            </span>
          );
        })}
      </div>
      <span className="orbit-caption">seis domínios, um só catálogo</span>
    </div>
  );
}
