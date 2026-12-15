"use client";

import { useEffect, useRef } from "react";
import type { SignatureValues } from "@/lib/signature-lab";
import { rgba, startCanvasStage } from "@/lib/stage-loop";

type Star = {
  /** Position in camera space: x/y around the axis, z in front of the lens. */
  x: number;
  y: number;
  z: number;
  seed: number;
  size: number;
};

/**
 * Particles with real depth, drawn by perspective projection.
 *
 * The camera never moves; the field travels towards it and wraps. Each star has
 * a z coordinate, so size, opacity and parallax all come from the same
 * projection instead of a fake blur. Pointer movement shifts the camera axis,
 * which changes the perspective of near and far stars differently.
 */
export function DepthField({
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
    let stars: Star[] = [];
    let lastKey = "";

    const spawn = (index: number): Star => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      // Stagger the initial z so the field is already populated on the first
      // frame instead of starting as a single expanding shell.
      z: 0.08 + Math.random() * 0.92,
      seed: (index * 0.61803398875) % 1,
      size: 0.5 + Math.random() * 1.6,
    });

    const stage = startCanvasStage(canvas, {
      playing,
      maxDpr: 1.6,
      getValues: () => valuesRef.current,
      draw: (context, state, current) => {
        const { width, height, pointer, dt } = state;
        const count = Math.max(
          240,
          Math.min(state.maxParticles, Math.round(Number(current.density ?? 1400) * state.particleScale)),
        );
        const key = `${count}|${Math.round(width)}x${Math.round(height)}`;
        if (key !== lastKey) {
          stars = Array.from({ length: count }, (_, index) => spawn(index));
          lastKey = key;
        }

        const [primary, secondary, background] = colors;
        const speed = Number(current.speed ?? 0.85);
        const spread = Number(current.depth ?? 1.25);
        const glow = Number(current.glow ?? 0.9);
        const step = Math.min(2.4, Math.max(0.35, dt / 16.667 || 1));
        const cx = width / 2 + (pointer.active ? (pointer.x / width - 0.5) * width * 0.16 : 0);
        const cy = height / 2 + (pointer.active ? (pointer.y / height - 0.5) * height * 0.16 : 0);
        const lens = Math.min(width, height) * 0.72;

        context.globalCompositeOperation = "source-over";
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);

        const haze = context.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.72);
        haze.addColorStop(0, rgba(secondary, 0.16));
        haze.addColorStop(0.42, rgba(primary, 0.05));
        haze.addColorStop(1, rgba(background, 0));
        context.fillStyle = haze;
        context.fillRect(0, 0, width, height);

        context.globalCompositeOperation = "lighter";
        for (const star of stars) {
          star.z -= 0.00055 * speed * step * 16.667;
          if (star.z <= 0.05) {
            Object.assign(star, spawn(Math.floor(star.seed * 1000)));
            star.z = 1;
          }
          const perspective = 1 / star.z;
          const px = cx + star.x * spread * perspective * lens * 0.26;
          const py = cy + star.y * spread * perspective * lens * 0.26;
          if (px < -40 || px > width + 40 || py < -40 || py > height + 40) continue;

          const near = 1 - star.z;
          const radius = Math.max(0.4, star.size * glow * perspective * 0.55);
          const tone = star.seed > 0.68 ? secondary : primary;
          context.fillStyle = rgba(tone, 0.18 + near * 0.72);
          context.beginPath();
          context.arc(px, py, radius, 0, Math.PI * 2);
          context.fill();

          // Near stars get a short trail along the direction of travel. It is
          // the same projection, not a separate motion-blur pass.
          if (near > 0.72 && radius > 1.4) {
            context.strokeStyle = rgba(tone, (near - 0.72) * 0.7);
            context.lineWidth = Math.max(0.6, radius * 0.55);
            context.beginPath();
            context.moveTo(px, py);
            const trail = 1 / (star.z + 0.035);
            context.lineTo(
              cx + star.x * spread * trail * lens * 0.26,
              cy + star.y * spread * trail * lens * 0.26,
            );
            context.stroke();
          }
        }
        context.globalCompositeOperation = "source-over";

        const vignette = context.createRadialGradient(cx, cy, lens * 0.32, cx, cy, lens * 1.1);
        vignette.addColorStop(0, rgba(background, 0));
        vignette.addColorStop(1, rgba(background, 0.78));
        context.fillStyle = vignette;
        context.fillRect(0, 0, width, height);
      },
    });

    return () => stage.destroy();
  }, [colors, playing]);

  return (
    <>
      <canvas ref={canvasRef} className="signature-canvas" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </>
  );
}
