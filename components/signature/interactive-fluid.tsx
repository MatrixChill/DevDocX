"use client";

import { useEffect, useRef } from "react";
import type { SignatureValues } from "@/lib/signature-lab";
import { rgba, startCanvasStage } from "@/lib/stage-loop";

type Ink = {
  x: number;
  y: number;
  px: number;
  py: number;
  life: number;
  tone: number;
};

export function InteractiveFluid({
  values,
  colors,
  playing,
  label,
}: {
  values: SignatureValues;
  colors: [string, string, string];
  playing: boolean;
  label: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let buffer: HTMLCanvasElement | null = null;
    let brush: CanvasRenderingContext2D | null = null;
    let inks: Ink[] = [];
    let width = 0;
    let height = 0;
    let time = 0;
    let pointerSeeded = false;

    const spawn = (nearPointer: boolean, pointerX: number, pointerY: number): Ink => {
      const x = nearPointer ? pointerX + (Math.random() - 0.5) * 60 : Math.random() * width;
      const y = nearPointer ? pointerY + (Math.random() - 0.5) * 60 : Math.random() * height;
      return { x, y, px: x, py: y, life: 80 + Math.random() * 260, tone: Math.floor(Math.random() * 3) };
    };

    const effectiveDensity = (state: { particleScale: number; maxParticles: number }) =>
      Math.max(220, Math.min(state.maxParticles, Math.round(Number(valuesRef.current.density ?? 1500) * state.particleScale)));

    const rebuild = (
      nextWidth: number,
      nextHeight: number,
      pointerX: number,
      pointerY: number,
      budget: { particleScale: number; maxParticles: number },
    ) => {
      width = nextWidth;
      height = nextHeight;
      buffer = document.createElement("canvas");
      buffer.width = Math.max(1, Math.round(width));
      buffer.height = Math.max(1, Math.round(height));
      brush = buffer.getContext("2d");
      if (!brush) return;
      brush.fillStyle = colors[2];
      brush.fillRect(0, 0, width, height);
      const count = effectiveDensity(budget);
      inks = Array.from({ length: count }, () => spawn(false, pointerX, pointerY));
      pointerSeeded = false;
    };

    const stage = startCanvasStage(canvas, {
      playing,
      maxDpr: 1.7,
      getValues: () => valuesRef.current,
      draw: (context, state, current) => {
        if (!buffer || !brush || Math.abs(state.width - width) > 0.5 || Math.abs(state.height - height) > 0.5) {
          rebuild(state.width, state.height, state.pointer.x, state.pointer.y, state);
          if (!buffer || !brush) return;
        }

        const speed = Number(current.speed ?? 1);
        const intensity = Number(current.intensity ?? 1);
        const dissipation = Number(current.dissipation ?? 0.045);
        const density = effectiveDensity(state);
        const swirl = Number(current.swirl ?? 2.4);
        const dt = Math.min(2.2, Math.max(0.35, state.dt / 16.667 || 1));

        while (inks.length < density) inks.push(spawn(false, state.pointer.x, state.pointer.y));
        if (inks.length > density) inks.length = density;

        brush.globalCompositeOperation = "source-over";
        brush.fillStyle = rgba(colors[2], dissipation * (state.dt ? 1 : 0));
        brush.fillRect(0, 0, width, height);

        brush.globalCompositeOperation = "lighter";
        brush.lineCap = "round";
        time += 0.016 * speed * dt;

        if (state.pointer.active && !pointerSeeded) {
          pointerSeeded = true;
          for (let i = 0; i < Math.min(90, inks.length); i += 1) {
            const ink = inks[i]!;
            Object.assign(ink, spawn(true, state.pointer.x, state.pointer.y));
          }
        } else if (!state.pointer.active) {
          pointerSeeded = false;
        }

        for (const ink of inks) {
          const nx = ink.x / Math.max(width, 1);
          const ny = ink.y / Math.max(height, 1);
          let angle =
            Math.sin(nx * 9.0 + time * 0.7) * 1.9 +
            Math.cos(ny * 7.5 - time * 0.5) * 1.9 +
            Math.sin((nx + ny) * 6.0 + time * 0.3) * swirl * 0.6;

          if (state.pointer.active) {
            const dx = ink.x - state.pointer.x;
            const dy = ink.y - state.pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 230 && distance > 0.5) {
              const pull = (230 - distance) / 230;
              angle += pull * swirl * 1.4;
              ink.x += (-dy / distance) * pull * 1.8 * dt;
              ink.y += (dx / distance) * pull * 1.8 * dt;
              if (distance < 26) {
                ink.life -= 6;
              }
            }
          }

          ink.px = ink.x;
          ink.py = ink.y;
          ink.x += Math.cos(angle) * 0.7 * speed * dt;
          ink.y += Math.sin(angle) * 0.7 * speed * dt;
          ink.life -= 1;

          if (ink.x < -8 || ink.x > width + 8 || ink.y < -8 || ink.y > height + 8 || ink.life <= 0) {
            Object.assign(ink, spawn(false, state.pointer.x, state.pointer.y));
            continue;
          }

          const tone = ink.tone === 0 ? colors[0] : ink.tone === 1 ? colors[1] : colors[0];
          const alpha = (0.012 + 0.035 * intensity) * Math.min(1, ink.life / 60);
          brush.strokeStyle = rgba(tone, alpha);
          brush.lineWidth = 0.55 + intensity * 1.3;
          brush.beginPath();
          brush.moveTo(ink.px, ink.py);
          brush.lineTo(ink.x, ink.y);
          brush.stroke();

          if (ink.tone === 0) {
            brush.strokeStyle = rgba(colors[0], alpha * 0.28);
            brush.lineWidth = 4 + intensity * 5;
            brush.beginPath();
            brush.moveTo(ink.px, ink.py);
            brush.lineTo(ink.x, ink.y);
            brush.stroke();
          }
        }

        brush.globalCompositeOperation = "source-over";
        context.globalCompositeOperation = "source-over";
        context.drawImage(buffer, 0, 0, width, height);

        const vignette = context.createRadialGradient(width * 0.5, height * 0.45, Math.min(width, height) * 0.15, width * 0.5, height * 0.45, Math.max(width, height) * 0.72);
        vignette.addColorStop(0, "rgba(0,0,0,0)");
        vignette.addColorStop(1, "rgba(0,0,0,0.62)");
        context.fillStyle = vignette;
        context.fillRect(0, 0, width, height);

        context.fillStyle = "rgba(255,255,255,0.5)";
        context.font = "600 10px ui-monospace, monospace";
        context.fillText(`curl noise · ${inks.length} · ${dissipation.toFixed(3)}`, 14, height - 14);
      },
    });

    return () => stage.destroy();
  }, [colors, playing]);

  return (
    <>
      <canvas ref={canvasRef} className="signature-canvas signature-canvas--soft" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </>
  );
}
