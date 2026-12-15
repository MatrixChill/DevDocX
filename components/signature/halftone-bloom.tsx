"use client";

import { useEffect, useRef } from "react";
import type { SignatureValues } from "@/lib/signature-lab";
import { rgba, startCanvasStage } from "@/lib/stage-loop";

/**
 * A print-inspired halftone field.
 *
 * There is no bitmap: every dot is a sample of a continuous field made from a
 * travelling wave, a soft bloom and two interfering sines. Dot radius encodes
 * the value, the two inks alternate above a threshold, and a one-pixel
 * misregistration gives the plate-print look without an image texture.
 */
export function HalftoneBloom({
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

    const stage = startCanvasStage(canvas, {
      playing,
      maxDpr: 1.5,
      getValues: () => valuesRef.current,
      draw: (context, state, current) => {
        const { width, height, pointer, time } = state;
        const [primary, secondary, background] = colors;
        // A weaker profile draws fewer, larger dots instead of dropping frames.
        const cell = Math.max(7, Math.min(30, Number(current.scale ?? 16) / Math.max(0.6, state.particleScale)));
        const speed = Number(current.speed ?? 0.8);
        const bloom = Number(current.bloom ?? 1.35);
        const contrast = Number(current.contrast ?? 1.1);
        const cols = Math.ceil(width / cell) + 1;
        const rows = Math.ceil(height / cell) + 1;
        const t = time * speed;
        const px = pointer.active ? (pointer.x / width - 0.5) * 0.8 : 0;
        const py = pointer.active ? (pointer.y / height - 0.5) * 0.8 : 0;

        context.globalCompositeOperation = "source-over";
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);

        const light = context.createRadialGradient(
          width * (0.5 + px * 0.5),
          height * (0.42 + py * 0.5),
          0,
          width * (0.5 + px * 0.5),
          height * (0.42 + py * 0.5),
          Math.max(width, height) * 0.62,
        );
        light.addColorStop(0, rgba(primary, 0.1));
        light.addColorStop(1, rgba(background, 0));
        context.fillStyle = light;
        context.fillRect(0, 0, width, height);

        for (let row = 0; row < rows; row += 1) {
          for (let col = 0; col < cols; col += 1) {
            const x = col * cell + cell / 2;
            const y = row * cell + cell / 2;
            const nx = (x / width - 0.5) * 2 - px;
            const ny = (y / height - 0.5) * 2 - py;
            const radius = Math.hypot(nx, ny);
            const angle = Math.atan2(ny, nx);

            const wave = Math.sin(radius * 5.2 * bloom - t * 2.1 + angle * 1.4);
            const lattice = Math.sin(nx * 7.3 + t * 0.6) * Math.sin(ny * 6.1 - t * 0.45);
            const bloomShape = Math.exp(-radius * radius * 2.4) * Math.cos(radius * 8 - t * 1.4);
            const raw = 0.5 + 0.5 * (wave * 0.42 + lattice * 0.18 + bloomShape * 0.55);
            const value = Math.min(1, Math.max(0, (raw - 0.5) * contrast + 0.5));
            const dot = cell * 0.54 * Math.sqrt(value);
            if (dot < 0.35) continue;

            const secondPlate = value > 0.62;
            const tone = secondPlate ? secondary : primary;
            context.fillStyle = rgba(tone, 0.5 + value * 0.42);
            context.beginPath();
            context.arc(x, y, dot, 0, Math.PI * 2);
            context.fill();

            // Misregistration: the second plate is offset by a fraction of a
            // millimetre, the way two ink passes never align perfectly.
            if (secondPlate) {
              context.fillStyle = rgba(primary, 0.16);
              context.beginPath();
              context.arc(x + 0.9, y - 0.6, dot * 0.82, 0, Math.PI * 2);
              context.fill();
            }
          }
        }

        context.globalCompositeOperation = "source-over";
        const edge = context.createLinearGradient(0, 0, 0, height);
        edge.addColorStop(0, rgba(background, 0.28));
        edge.addColorStop(0.35, rgba(background, 0));
        edge.addColorStop(1, rgba(background, 0.52));
        context.fillStyle = edge;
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
