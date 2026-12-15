"use client";

import { useEffect, useRef } from "react";
import type { SignatureValues } from "@/lib/signature-lab";
import { rgba, startCanvasStage } from "@/lib/stage-loop";

type Target = { x: number; y: number };
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  seed: number;
  size: number;
};

function targetsForText(text: string, width: number, height: number): Target[] {
  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.round(width));
  off.height = Math.max(1, Math.round(height));
  const brush = off.getContext("2d");
  if (!brush) return [];
  const safe = (text || "DEVDOCX").slice(0, 12);
  const maxWidth = width * 0.82;
  let size = Math.min(height * 0.56, maxWidth / Math.max(1, safe.length * 0.6));
  brush.fillStyle = "#fff";
  brush.font = `900 ${size}px ui-sans-serif, system-ui, sans-serif`;
  const measured = brush.measureText(safe).width;
  if (measured > maxWidth) {
    size *= maxWidth / measured;
    brush.font = `900 ${size}px ui-sans-serif, system-ui, sans-serif`;
  }
  brush.textAlign = "center";
  brush.textBaseline = "middle";
  brush.fillText(safe, off.width / 2, off.height / 2);
  const data = brush.getImageData(0, 0, off.width, off.height).data;
  const gap = Math.max(3, Math.round(size / 34));
  const points: Target[] = [];
  for (let y = 0; y < off.height; y += gap) {
    for (let x = 0; x < off.width; x += gap) {
      if ((data[(y * off.width + x) * 4 + 3] ?? 0) > 140) points.push({ x, y });
    }
  }
  return points;
}

function targetsForShape(form: string, width: number, height: number): Target[] {
  const points: Target[] = [];
  const radius = Math.min(width, height) * 0.33;
  const cx = width / 2;
  const cy = height / 2;
  if (form === "circle") {
    for (let i = 0; i < 520; i += 1) {
      const angle = (i / 520) * Math.PI * 2;
      const band = i % 9 === 0 ? 0.56 : 1;
      points.push({ x: cx + Math.cos(angle) * radius * band, y: cy + Math.sin(angle) * radius * band });
    }
    return points;
  }
  if (form === "star") {
    for (let i = 0; i < 420; i += 1) {
      const angle = (i / 420) * Math.PI * 2;
      const petals = 5;
      const r = radius * (0.45 + 0.4 * Math.abs(Math.cos((petals * angle) / 2)));
      points.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r });
      if (i % 4 === 0) {
        const inner = radius * 0.22;
        points.push({ x: cx + Math.cos(angle) * inner, y: cy + Math.sin(angle) * inner });
      }
    }
    return points;
  }
  for (let line = 0; line < 11; line += 1) {
    const y = cy - radius + (line / 10) * radius * 2;
    for (let i = 0; i < 40; i += 1) {
      const x = cx - radius + (i / 39) * radius * 2;
      const wave = Math.sin((x / width) * Math.PI * 6 + line * 0.8) * radius * 0.2;
      points.push({ x, y: y + wave });
    }
  }
  return points;
}

export function ParticleMorph({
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
    let particles: Particle[] = [];
    let targets: Target[] = [];
    let lastKey = "";

    const effectiveCount = (state: { particleScale: number; maxParticles: number }) => {
      const requested = Math.round(Number(valuesRef.current.count ?? 1800));
      return Math.max(240, Math.min(state.maxParticles, Math.round(requested * state.particleScale)));
    };

    const rebuild = (width: number, height: number, budget: { particleScale: number; maxParticles: number }) => {
      const current = valuesRef.current;
      const form = String(current.form ?? "text");
      const count = effectiveCount(budget);
      const key = `${form}|${String(current.text ?? "")}|${count}|${Math.round(width)}x${Math.round(height)}`;
      const list = form === "text"
        ? targetsForText(String(current.text ?? "DEVDOCX"), width, height)
        : targetsForShape(form, width, height);
      if (list.length === 0) return;
      lastKey = key;
      targets = list;
      const next: Particle[] = [];
      for (let i = 0; i < count; i += 1) {
        const target = list[i % list.length]!;
        const previous = particles[i];
        const jitter = Math.min(width, height) * 0.012;
        next.push({
          x: previous?.x ?? width / 2 + (Math.random() - 0.5) * width * 0.7,
          y: previous?.y ?? height / 2 + (Math.random() - 0.5) * height * 0.7,
          vx: previous?.vx ?? 0,
          vy: previous?.vy ?? 0,
          tx: target.x + (Math.random() - 0.5) * jitter,
          ty: target.y + (Math.random() - 0.5) * jitter,
          seed: previous?.seed ?? Math.random(),
          size: previous?.size ?? 0.8 + Math.random() * 1.5,
        });
      }
      particles = next;
    };

    const stage = startCanvasStage(canvas, {
      playing,
      maxDpr: 1.6,
      getValues: () => valuesRef.current,
      draw: (context, state, current) => {
        const { width, height, pointer } = state;
        const key = `${String(current.form)}|${String(current.text)}|${effectiveCount(state)}|${Math.round(width)}x${Math.round(height)}`;
        if (key !== lastKey) rebuild(width, height, state);
        if (!particles.length) return;

        const [primary, secondary, background] = colors;
        const speed = Number(current.speed ?? 1);
        const force = String(current.force ?? "repel");
        const dt = Math.min(2.4, Math.max(0.4, state.dt / 16.667 || 1));

        context.globalCompositeOperation = "source-over";
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);
        const halo = context.createRadialGradient(width * 0.5, height * 0.38, 0, width * 0.5, height * 0.38, Math.max(width, height) * 0.7);
        halo.addColorStop(0, rgba(secondary, 0.18));
        halo.addColorStop(0.45, rgba(primary, 0.06));
        halo.addColorStop(1, rgba(background, 0));
        context.fillStyle = halo;
        context.fillRect(0, 0, width, height);

        const radius = Math.max(72, Math.min(150, Math.min(width, height) * 0.22));
        context.globalCompositeOperation = "lighter";
        for (const particle of particles) {
          const dx = particle.tx - particle.x;
          const dy = particle.ty - particle.y;
          const stiffness = 0.028 * speed;
          particle.vx = (particle.vx + dx * stiffness * dt) * Math.pow(0.9, dt);
          particle.vy = (particle.vy + dy * stiffness * dt) * Math.pow(0.9, dt);

          if (pointer.active) {
            const px = particle.x - pointer.x;
            const py = particle.y - pointer.y;
            const distance = Math.hypot(px, py);
            if (distance < radius && distance > 0.5) {
              const falloff = (radius - distance) / radius;
              if (force === "attract") {
                particle.vx -= (px / distance) * falloff * 2.4 * dt;
                particle.vy -= (py / distance) * falloff * 2.4 * dt;
              } else if (force === "orbit") {
                particle.vx += (-py / distance) * falloff * 3.2 * dt - (px / distance) * falloff * 0.5;
                particle.vy += (px / distance) * falloff * 3.2 * dt - (py / distance) * falloff * 0.5;
              } else {
                particle.vx += (px / distance) * falloff * 4.2 * dt;
                particle.vy += (py / distance) * falloff * 4.2 * dt;
              }
            }
          }

          particle.x += particle.vx * dt;
          particle.y += particle.vy * dt;
          if (particle.x < -40) particle.x = width + 40;
          if (particle.x > width + 40) particle.x = -40;
          if (particle.y < -40) particle.y = height + 40;
          if (particle.y > height + 40) particle.y = -40;

          const depth = 0.45 + 0.55 * Math.sin(particle.seed * 12.9898);
          const tone = particle.seed > 0.72 ? secondary : primary;
          context.fillStyle = rgba(tone, 0.4 + depth * 0.55);
          context.fillRect(particle.x - particle.size / 2, particle.y - particle.size / 2, particle.size, particle.size);
          if (particle.size > 1.8) {
            context.fillStyle = rgba(tone, 0.05);
            context.beginPath();
            context.arc(particle.x, particle.y, particle.size * 3.2, 0, Math.PI * 2);
            context.fill();
          }
        }
        context.globalCompositeOperation = "source-over";

        const floor = context.createLinearGradient(0, height * 0.7, 0, height);
        floor.addColorStop(0, rgba(background, 0));
        floor.addColorStop(1, rgba(background, 0.72));
        context.fillStyle = floor;
        context.fillRect(0, height * 0.7, width, height * 0.3);

        context.fillStyle = rgba(secondary, 0.55);
        context.font = "600 10px ui-monospace, monospace";
        context.fillText(`${particles.length} · ${force.toUpperCase()}`, 14, height - 14);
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
