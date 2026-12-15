"use client";

import { useEffect, useRef } from "react";
import { usePreferences } from "@/lib/preferences";

export type OrbState = "idle" | "listening" | "thinking" | "done" | "offline";

const LABELS: Record<OrbState, string> = {
  idle: "disponível",
  listening: "a ouvir",
  thinking: "a consultar o catálogo",
  done: "resposta concluída",
  offline: "pesquisa local",
};

const SPEED: Record<OrbState, number> = {
  idle: 0.12,
  listening: 0.3,
  thinking: 0.85,
  done: 0.45,
  offline: 0.04,
};

/**
 * Dot-matrix orb whose animation is driven by the assistant's real state.
 * It never spins while nothing is happening beyond a slow idle drift, and it
 * always prints the state as text, so colour is not the only signal.
 */
export function MatrixOrb({ state, size = 76 }: { state: OrbState; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<OrbState>(state);
  const { preferences } = usePreferences();
  const quiet = preferences.quality === "off";

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const dots: { x: number; y: number; z: number }[] = [];
    const count = 240;
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * 2.399963;
      dots.push({ x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius });
    }

    let raf = 0;
    let angle = 0;
    let last = 0;
    let visible = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    function draw() {
      const ctx = context!;
      const center = size / 2;
      const scale = size * 0.36;
      ctx.clearRect(0, 0, size, size);

      const glow = ctx.createRadialGradient(center, center, 2, center, center, size * 0.5);
      glow.addColorStop(0, "rgba(0,255,65,0.16)");
      glow.addColorStop(1, "rgba(0,255,65,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      const s = stateRef.current;
      const pulse = 0.75 + 0.25 * Math.sin(angle * 3);
      for (const dot of dots) {
        const x = dot.x * Math.cos(angle) - dot.z * Math.sin(angle);
        const z = dot.x * Math.sin(angle) + dot.z * Math.cos(angle);
        const perspective = 0.78 + z * 0.22;
        const px = center + x * scale * perspective;
        const py = center + dot.y * scale * perspective;
        const depth = (z + 1) / 2;
        const alpha = s === "offline" ? 0.25 + depth * 0.3 : (0.22 + depth * 0.62) * (s === "thinking" ? pulse : 1);
        ctx.beginPath();
        ctx.arc(px, py, 0.55 + depth * 0.85, 0, Math.PI * 2);
        ctx.fillStyle =
          s === "offline"
            ? `rgba(200,170,90,${alpha.toFixed(3)})`
            : s === "done"
              ? `rgba(190,255,210,${alpha.toFixed(3)})`
              : `rgba(0,255,65,${alpha.toFixed(3)})`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(center, center, scale * 1.16, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,255,65,0.16)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (now - last < 42) return;
      last = now;
      angle += SPEED[stateRef.current];
      draw();
    }

    draw();
    if (!quiet) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [size, quiet]);

  return (
    <div className="matrix-orb" data-state={state} style={{ width: size }}>
      <canvas ref={canvasRef} className="matrix-orb__canvas" width={size} height={size} style={{ width: size, height: size }} aria-hidden="true" />
      <p className="matrix-orb__label">{LABELS[state]}</p>
    </div>
  );
}
