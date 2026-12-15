"use client";

import { useEffect, useRef } from "react";
import type { SignatureValues } from "@/lib/signature-lab";
import { mixHex, rgba, startCanvasStage } from "@/lib/stage-loop";

type Common = {
  values: SignatureValues;
  colors: [string, string, string];
  playing: boolean;
  label: string;
};

function useValues(values: SignatureValues) {
  const ref = useRef(values);
  useEffect(() => {
    ref.current = values;
  }, [values]);
  return ref;
}

type VoronoiPoint = { x: number; y: number };

/** Keeps the half-plane closer to `seed` than to `other`, like a Voronoi cell. */
function clipCell(polygon: VoronoiPoint[], seed: VoronoiPoint, other: VoronoiPoint) {
  const nx = other.x - seed.x;
  const ny = other.y - seed.y;
  const mx = (seed.x + other.x) / 2;
  const my = (seed.y + other.y) / 2;
  const inside = (point: VoronoiPoint) => (point.x - mx) * nx + (point.y - my) * ny <= 0;
  const result: VoronoiPoint[] = [];

  for (let index = 0; index < polygon.length; index += 1) {
    const current = polygon[index]!;
    const next = polygon[(index + 1) % polygon.length]!;
    const currentInside = inside(current);
    const nextInside = inside(next);
    if (currentInside) result.push(current);
    if (currentInside !== nextInside) {
      const denominator = (next.x - current.x) * nx + (next.y - current.y) * ny;
      if (Math.abs(denominator) > 0.0001) {
        const t = ((mx - current.x) * nx + (my - current.y) * ny) / denominator;
        result.push({ x: current.x + (next.x - current.x) * t, y: current.y + (next.y - current.y) * t });
      }
    }
  }
  return result;
}

/**
 * A live gravity field: one heavy body, three orbiting wells and the pointer.
 * Bodies keep their velocity, so the trails are the actual path, not a blur.
 */
export function GravityField({ values, colors, playing, label }: Common) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const valuesRef = useValues(values);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    type Body = { x: number; y: number; vx: number; vy: number; prevX: number; prevY: number; tone: number };
    let bodies: Body[] = [];
    let lastKey = "";

    const stage = startCanvasStage(canvas, {
      playing,
      maxDpr: 1.5,
      getValues: () => valuesRef.current,
      draw: (context, state, current) => {
        const { width, height, pointer, time, dt } = state;
        const [primary, secondary, background] = colors;
        const count = Math.max(
          140,
          Math.min(state.maxParticles, Math.round(Number(current.density ?? 360) * state.particleScale)),
        );
        const key = `${count}|${Math.round(width)}x${Math.round(height)}`;
        if (key !== lastKey) {
          bodies = Array.from({ length: count }, (_, index) => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.7,
            vy: (Math.random() - 0.5) * 0.7,
            prevX: Math.random() * width,
            prevY: Math.random() * height,
            tone: index % 7 === 0 ? 1 : 0,
          }));
          lastKey = key;
        }

        const force = Number(current.gravity ?? 1);
        const speed = Number(current.speed ?? 0.8);
        const trail = Math.max(0.04, Math.min(0.5, Number(current.trails ?? 0.16)));
        const step = Math.min(2.2, (dt / 16.667 || 1) * speed);
        const cx = width / 2;
        const cy = height / 2;
        const wells = [
          { x: cx, y: cy, mass: 48 * force, spin: 0 },
          { x: cx + Math.cos(time * 0.31) * width * 0.26, y: cy + Math.sin(time * 0.31) * height * 0.24, mass: 14 * force, spin: 1 },
          { x: cx + Math.cos(time * 0.31 + 2.1) * width * 0.29, y: cy + Math.sin(time * 0.31 + 2.1) * height * 0.26, mass: 14 * force, spin: 2 },
          { x: cx + Math.cos(time * 0.31 + 4.2) * width * 0.23, y: cy + Math.sin(time * 0.31 + 4.2) * height * 0.29, mass: 14 * force, spin: 2 },
        ];
        if (pointer.active) wells.push({ x: pointer.x, y: pointer.y, mass: 22 * force, spin: 1 });

        context.globalCompositeOperation = "source-over";
        context.fillStyle = rgba(background, trail);
        context.fillRect(0, 0, width, height);

        context.globalCompositeOperation = "lighter";
        for (const body of bodies) {
          for (const well of wells) {
            const dx = well.x - body.x;
            const dy = well.y - body.y;
            const distance = Math.max(18, Math.hypot(dx, dy));
            const pull = (well.mass * 120) / (distance * distance);
            body.vx += (dx / distance) * pull * 0.016 * step;
            body.vy += (dy / distance) * pull * 0.016 * step;
            if (well.spin > 0) {
              body.vx += (-dy / distance) * pull * 0.006 * step;
              body.vy += (dx / distance) * pull * 0.006 * step;
            }
          }
          body.vx *= 0.999;
          body.vy *= 0.999;
          body.prevX = body.x;
          body.prevY = body.y;
          body.x += body.vx * step;
          body.y += body.vy * step;

          const wrapped =
            body.x < -40 || body.x > width + 40 || body.y < -40 || body.y > height + 40;
          if (body.x < -40) body.x = width + 40;
          if (body.x > width + 40) body.x = -40;
          if (body.y < -40) body.y = height + 40;
          if (body.y > height + 40) body.y = -40;
          if (wrapped) {
            body.prevX = body.x;
            body.prevY = body.y;
          }

          const velocity = Math.hypot(body.vx, body.vy);
          const tone = body.tone ? secondary : primary;
          const alpha = 0.22 + Math.min(0.7, velocity * 0.26);
          // A short segment keeps the path continuous; the translucent fill
          // above fades it into a trail instead of a dotted souvenir.
          context.strokeStyle = rgba(tone, alpha * 0.85);
          context.lineWidth = 0.7 + Math.min(1.8, velocity * 0.3);
          context.beginPath();
          context.moveTo(body.prevX, body.prevY);
          context.lineTo(body.x, body.y);
          context.stroke();
          context.fillStyle = rgba(tone, alpha);
          context.beginPath();
          context.arc(body.x, body.y, 0.7 + Math.min(2.4, velocity * 0.42), 0, Math.PI * 2);
          context.fill();
        }

        // The wells themselves are visible as soft light, not as labels.
        for (const well of wells.slice(0, 4)) {
          const glow = context.createRadialGradient(well.x, well.y, 0, well.x, well.y, 52);
          glow.addColorStop(0, rgba(primary, 0.2));
          glow.addColorStop(0.45, rgba(secondary, 0.06));
          glow.addColorStop(1, rgba(background, 0));
          context.fillStyle = glow;
          context.fillRect(well.x - 60, well.y - 60, 120, 120);
        }
        context.globalCompositeOperation = "source-over";
      },
    });

    return () => stage.destroy();
  }, [colors, playing, valuesRef]);

  return (
    <>
      <canvas ref={canvasRef} className="signature-canvas" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </>
  );
}

/**
 * Interpolated Voronoi stained glass. Cells are rebuilt every frame from a few
 * moving seeds; the grout is the second-nearest distance, so no image or
 * texture is involved. The pointer acts as a light source.
 */
export function VoronoiGlass({ values, colors, playing, label }: Common) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const valuesRef = useValues(values);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const stage = startCanvasStage(canvas, {
      playing,
      maxDpr: 1.35,
      getValues: () => valuesRef.current,
      draw: (context, state, current) => {
        const { width, height, pointer, time } = state;
        const [primary, secondary, background] = colors;
        const cells = Math.round(Math.max(14, Math.min(54, Number(current.cells ?? 30))));
        const speed = Number(current.speed ?? 0.5);
        const light = Number(current.light ?? 1.1);
        const warp = Number(current.warp ?? 0.6) * (pointer.active ? 1 : 0.35);
        const t = time * speed;
        const px = pointer.active ? pointer.x : width * 0.42;
        const py = pointer.active ? pointer.y : height * 0.38;

        const seeds = Array.from({ length: cells }, (_, index) => {
          const angle = index * 2.39996 + t * 0.22;
          const radius = Math.sqrt((index + 0.5) / cells);
          return {
            x: width * (0.5 + Math.cos(angle) * radius * 0.86) + Math.sin(t * 0.7 + index) * 18 * warp,
            y: height * (0.5 + Math.sin(angle * 1.13) * radius * 0.84) + Math.cos(t * 0.6 + index * 0.7) * 14 * warp,
            tone: index,
            shift: Math.sin(t * 0.8 + index * 1.7) * 0.5 + 0.5,
          };
        });

        context.globalCompositeOperation = "source-over";
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);

        // True Voronoi polygons, clipped against every other seed. Smooth
        // edges and a continuous lead line replace the pixel grid, which at a
        // readable step looked like a low-resolution screen.
        for (let index = 0; index < seeds.length; index += 1) {
          const seed = seeds[index]!;
          let polygon: VoronoiPoint[] = [
            { x: -80, y: -80 },
            { x: width + 80, y: -80 },
            { x: width + 80, y: height + 80 },
            { x: -80, y: height + 80 },
          ];
          for (let otherIndex = 0; otherIndex < seeds.length; otherIndex += 1) {
            if (otherIndex === index) continue;
            polygon = clipCell(polygon, seed, seeds[otherIndex]!);
            if (polygon.length < 3) break;
          }
          if (polygon.length < 3) continue;

          const towardLight = Math.max(
            0,
            1 - Math.hypot(seed.x - px, seed.y - py) / (Math.max(width, height) * 0.8),
          );
          const tone = mixHex(primary, secondary, (seed.tone / cells) * 0.8 + seed.shift * 0.2);
          const gradient = context.createLinearGradient(seed.x - 120, seed.y - 120, seed.x + 120, seed.y + 120);
          gradient.addColorStop(0, rgba(mixHex(tone, "#ffffff", 0.12), 0.72 + seed.shift * 0.12 + towardLight * 0.2 * light));
          gradient.addColorStop(0.55, rgba(tone, 0.88 + seed.shift * 0.1));
          gradient.addColorStop(1, rgba(mixHex(tone, background, 0.55), 0.94 + seed.shift * 0.06));

          context.beginPath();
          context.moveTo(polygon[0]!.x, polygon[0]!.y);
          for (let vertex = 1; vertex < polygon.length; vertex += 1) {
            context.lineTo(polygon[vertex]!.x, polygon[vertex]!.y);
          }
          context.closePath();
          context.fillStyle = gradient;
          context.fill();

          context.strokeStyle = rgba(background, 0.96);
          context.lineWidth = 3;
          context.stroke();
          context.strokeStyle = rgba("#ffffff", 0.05 + towardLight * 0.22 * light);
          context.lineWidth = 0.9;
          context.stroke();
        }

        context.globalCompositeOperation = "screen";
        for (let beam = 0; beam < 3; beam += 1) {
          const drift = Math.sin(t * 0.24 + beam * 1.9) * width * 0.12;
          const beams = context.createLinearGradient(
            width * (0.18 + beam * 0.28) + drift,
            0,
            width * (0.34 + beam * 0.28) + drift,
            height,
          );
          beams.addColorStop(0, rgba("#ffffff", 0));
          beams.addColorStop(0.48, rgba(mixHex(primary, "#ffffff", 0.4), 0.06 * light));
          beams.addColorStop(1, rgba("#ffffff", 0));
          context.fillStyle = beams;
          context.fillRect(0, 0, width, height);
        }
        context.globalCompositeOperation = "source-over";

        const glow = context.createRadialGradient(px, py, 0, px, py, Math.max(width, height) * 0.55);
        glow.addColorStop(0, rgba("#ffffff", 0.16 * light));
        glow.addColorStop(0.35, rgba(primary, 0.06));
        glow.addColorStop(1, rgba(background, 0));
        context.globalCompositeOperation = "screen";
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);
        context.globalCompositeOperation = "source-over";

        const vignette = context.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * 0.8);
        vignette.addColorStop(0, rgba(background, 0));
        vignette.addColorStop(1, rgba(background, 0.5));
        context.fillStyle = vignette;
        context.fillRect(0, 0, width, height);
      },
    });

    return () => stage.destroy();
  }, [colors, playing, valuesRef]);

  return (
    <>
      <canvas ref={canvasRef} className="signature-canvas" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </>
  );
}

/**
 * Layered silk: several translucent bands share one wave, with a bright edge
 * that follows the pointer. The dust is drawn from the same time signal.
 */
export function SilkRibbon({ values, colors, playing, label }: Common) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const valuesRef = useValues(values);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const stage = startCanvasStage(canvas, {
      playing,
      maxDpr: 1.6,
      getValues: () => valuesRef.current,
      draw: (context, state, current) => {
        const { width, height, pointer, time } = state;
        const [primary, secondary, background] = colors;
        const speed = Number(current.speed ?? 0.6);
        const amplitude = Number(current.amplitude ?? 0.32);
        const layers = Math.round(Math.max(2, Math.min(7, Number(current.layers ?? 5))));
        const glow = Number(current.glow ?? 1);
        const t = time * speed;
        const px = pointer.active ? pointer.x / width - 0.5 : 0;
        const py = pointer.active ? pointer.y / height - 0.5 : 0;

        context.globalCompositeOperation = "source-over";
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);

        const aura = context.createRadialGradient(
          width * (0.5 + px * 0.35),
          height * (0.5 + py * 0.25),
          0,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.8,
        );
        aura.addColorStop(0, rgba(primary, 0.2));
        aura.addColorStop(0.45, rgba(secondary, 0.08));
        aura.addColorStop(1, rgba(background, 0));
        context.fillStyle = aura;
        context.fillRect(0, 0, width, height);

        for (let layer = 0; layer < layers; layer += 1) {
          const depth = layer / Math.max(1, layers - 1);
          const y = height * (0.28 + depth * 0.44) + py * height * (0.08 + depth * 0.06);
          const amp = height * amplitude * (0.5 + depth * 0.65);
          const phase = t * (0.75 + depth * 0.25) + layer * 0.8;
          const gradient = context.createLinearGradient(0, y - amp, width, y + amp);
          gradient.addColorStop(0, rgba(primary, 0.08 + depth * 0.1));
          gradient.addColorStop(0.42, rgba(mixHex(primary, secondary, depth), 0.4 + depth * 0.18));
          gradient.addColorStop(0.68, rgba(secondary, 0.28 + depth * 0.2));
          gradient.addColorStop(1, rgba(background, 0.02));
          context.fillStyle = gradient;
          context.beginPath();
          context.moveTo(-10, y);
          for (let x = -10; x <= width + 10; x += 12) {
            const nx = x / width;
            const wave =
              Math.sin(nx * 5.4 + phase) * amp * 0.46 +
              Math.sin(nx * 11.2 - phase * 0.8 + px * 3) * amp * 0.19 +
              Math.cos(nx * 2.6 + phase * 0.4) * amp * 0.22;
            context.lineTo(x, y + wave);
          }
          for (let x = width + 10; x >= -10; x -= 12) {
            const nx = x / width;
            const wave =
              Math.sin(nx * 5.4 + phase + 0.55) * amp * 0.46 +
              Math.sin(nx * 11.2 - phase * 0.8 + px * 3) * amp * 0.19 +
              Math.cos(nx * 2.6 + phase * 0.4) * amp * 0.22;
            context.lineTo(x, y + wave + amp * (0.1 + depth * 0.1));
          }
          context.closePath();
          context.fill();

          if (layer % 2 === 0) {
            context.strokeStyle = rgba(mixHex(secondary, "#ffffff", 0.35), 0.18 + depth * 0.15 * glow);
            context.lineWidth = 0.8 + depth * 0.8;
            context.beginPath();
            for (let x = 0; x <= width; x += 12) {
              const nx = x / width;
              const wave =
                Math.sin(nx * 5.4 + phase) * amp * 0.46 +
                Math.sin(nx * 11.2 - phase * 0.8 + px * 3) * amp * 0.19 +
                Math.cos(nx * 2.6 + phase * 0.4) * amp * 0.22;
              const yy = y + wave - amp * (0.04 + depth * 0.05);
              if (x === 0) context.moveTo(x, yy);
              else context.lineTo(x, yy);
            }
            context.stroke();
          }
        }

        // Dust: positions come from the same phase, so it drifts with the silk.
        context.globalCompositeOperation = "lighter";
        for (let index = 0; index < 90; index += 1) {
          const seed = index * 0.61803398875;
          const x = ((seed * width + t * 6 * (0.3 + (index % 5) * 0.14)) % (width + 40)) - 20;
          const y =
            height * (0.18 + ((seed * 7.31) % 0.72)) +
            Math.sin(t * 0.8 + index) * 12 +
            py * height * 0.1;
          const alpha = 0.12 + 0.3 * ((Math.sin(t * 1.4 + index * 2.1) + 1) / 2);
          context.fillStyle = rgba(index % 3 ? secondary : primary, alpha * glow);
          context.beginPath();
          context.arc(x, y, 0.6 + (index % 3) * 0.45, 0, Math.PI * 2);
          context.fill();
        }
        context.globalCompositeOperation = "source-over";
      },
    });

    return () => stage.destroy();
  }, [colors, playing, valuesRef]);

  return (
    <>
      <canvas ref={canvasRef} className="signature-canvas" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </>
  );
}
