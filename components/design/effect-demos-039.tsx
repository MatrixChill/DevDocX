"use client";

import { useEffect, useRef } from "react";

/**
 * 0.39 demonstrations.
 *
 * Both are original Canvas 2D studies, not upstream copies. They share the
 * lifecycle rules of the 0.38 demos: one canvas, pause off-screen, one static
 * frame for reduced motion and no external image or font.
 */

function accentOf(element: Element) {
  const value = getComputedStyle(element).getPropertyValue("--accent").trim();
  return value || "#9ae66e";
}

function speedOf(element: Element) {
  const value = Number.parseFloat(getComputedStyle(element).getPropertyValue("--ddx-speed"));
  return Number.isFinite(value) && value > 0 ? value : 1;
}

function glowOf(element: Element) {
  const value = Number.parseFloat(getComputedStyle(element).getPropertyValue("--ddx-glow"));
  return Number.isFinite(value) && value > 0 ? value : 1;
}

function rgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) return [154, 230, 110];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/* ---------------------------------------------------------------- ferrofluid */

type FerroNode = { angle: number; radius: number; size: number; phase: number; speed: number };

export function FerrofluidDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false, easedX: 0, easedY: 0 };
    const layer = document.createElement("canvas");
    const layerContext = layer.getContext("2d");
    let nodes: FerroNode[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let time = 0;
    let accent = accentOf(canvas);

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      layer.width = canvas.width;
      layer.height = canvas.height;
      layerContext?.setTransform(dpr, 0, 0, dpr, 0, 0);
      accent = accentOf(canvas);
      pointer.easedX = width / 2;
      pointer.easedY = height / 2;
      nodes = Array.from({ length: 18 }, (_, index) => ({
        angle: (index / 18) * Math.PI * 2,
        radius: 26 + (index % 5) * 8,
        size: 54 + (index % 4) * 11,
        phase: index * 0.71,
        speed: 0.22 + (index % 3) * 0.07,
      }));
    };

    const paint = (animate: boolean) => {
      if (!layerContext) return;
      const speed = reduced ? 0 : speedOf(canvas);
      const glow = glowOf(canvas);
      const [r, g, b] = rgb(accent);
      const cx = pointer.easedX;
      const cy = pointer.easedY;
      time += animate ? 0.016 * speed : 0;

      const backdrop = context.createRadialGradient(cx, cy * 0.82, 0, cx, cy, Math.max(width, height) * 0.72);
      backdrop.addColorStop(0, `rgba(${Math.round(r * 0.10)},${Math.round(g * 0.16)},${Math.round(b * 0.14)},0.7)`);
      backdrop.addColorStop(0.42, "rgba(4,12,9,0.94)");
      backdrop.addColorStop(1, "#020504");
      context.fillStyle = backdrop;
      context.fillRect(0, 0, width, height);

      layerContext.clearRect(0, 0, width, height);

      const centred: { x: number; y: number; radius: number }[] = [];
      for (const node of nodes) {
        const angle = node.angle + time * node.speed;
        const breathe = 1 + Math.sin(time * 1.2 + node.phase) * 0.1;
        const x = cx + Math.cos(angle) * node.radius * 1.55 + Math.sin(time * 0.7 + node.phase) * 8;
        const y = cy + Math.sin(angle) * node.radius * 0.72 + Math.cos(time * 0.9 + node.phase) * 6;
        const radius = node.size * breathe;
        centred.push({ x, y, radius });

        const body = layerContext.createRadialGradient(x - radius * 0.22, y - radius * 0.26, 1, x, y, radius);
        body.addColorStop(0, "#07100d");
        body.addColorStop(0.72, "#020504");
        body.addColorStop(1, "#000000");
        layerContext.fillStyle = body;
        layerContext.beginPath();
        layerContext.arc(x, y, radius, 0, Math.PI * 2);
        layerContext.fill();
      }

      // Spikes belong to the silhouette. They breathe even without a pointer,
      // so the liquid reads as magnetic rather than as a static cloud.
      for (let index = 0; index < 7; index += 1) {
        const angle = (index / 7) * Math.PI * 2 + time * 0.18;
        const reach = 26 + Math.sin(time * 2.1 + index * 1.7) * 20;
        const base = 104;
        const tip = 156 + reach;
        const spread = 0.06 + (index % 3) * 0.015;
        const points: [number, number][] = [
          [cx + Math.cos(angle - spread) * base, cy + Math.sin(angle - spread) * base * 0.68],
          [cx + Math.cos(angle) * tip, cy + Math.sin(angle) * tip * 0.68],
          [cx + Math.cos(angle + spread) * base, cy + Math.sin(angle + spread) * base * 0.68],
        ];
        layerContext.fillStyle = "#010303";
        layerContext.beginPath();
        layerContext.moveTo(points[0]![0], points[0]![1]);
        layerContext.lineTo(points[1]![0], points[1]![1]);
        layerContext.lineTo(points[2]![0], points[2]![1]);
        layerContext.closePath();
        layerContext.fill();
      }

      // A single sheen clipped to the black silhouette avoids painting outside it.
      layerContext.globalCompositeOperation = "source-atop";
      const sheen = layerContext.createLinearGradient(cx - width * 0.32, cy - height * 0.4, cx + width * 0.3, cy + height * 0.46);
      sheen.addColorStop(0, `rgba(${r},${g},${b},${0.09 * glow})`);
      sheen.addColorStop(0.16, "rgba(8,30,23,0.035)");
      sheen.addColorStop(0.42, "rgba(0,0,0,0)");
      sheen.addColorStop(0.82, "rgba(0,0,0,0)");
      sheen.addColorStop(1, `rgba(${Math.round(r * 0.3)},${Math.round(g * 0.4)},${Math.round(b * 0.45)},${0.08 * glow})`);
      layerContext.fillStyle = sheen;
      layerContext.fillRect(0, 0, width, height);

      layerContext.globalCompositeOperation = "lighter";
      for (const node of centred.slice(0, 5)) {
        const spec = layerContext.createRadialGradient(
          node.x - node.radius * 0.32,
          node.y - node.radius * 0.42,
          0,
          node.x - node.radius * 0.32,
          node.y - node.radius * 0.42,
          node.radius * 0.14,
        );
        spec.addColorStop(0, `rgba(235,255,241,${0.5 * glow})`);
        spec.addColorStop(1, "rgba(235,255,241,0)");
        layerContext.fillStyle = spec;
        layerContext.beginPath();
        layerContext.arc(node.x - node.radius * 0.32, node.y - node.radius * 0.42, node.radius * 0.14, 0, Math.PI * 2);
        layerContext.fill();
      }
      layerContext.globalCompositeOperation = "source-over";

      // One soft edge around the union of body and spikes. Applying the blur to
      // each shape would light the seams inside the liquid.
      context.shadowColor = `rgba(${r},${g},${b},${0.32 * glow})`;
      context.shadowBlur = 18;
      context.drawImage(layer, 0, 0, width, height);
      context.shadowBlur = 0;
      context.shadowColor = "transparent";

      const halo = context.createRadialGradient(cx - 40, cy - 70, 8, cx, cy, Math.max(width, height) * 0.38);
      halo.addColorStop(0, `rgba(${r},${g},${b},${0.08 * glow})`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = halo;
      context.fillRect(0, 0, width, height);
    };

    const tick = () => {
      const targetX = pointer.active ? pointer.x : width / 2;
      const targetY = pointer.active ? pointer.y : height / 2;
      pointer.easedX += (targetX - pointer.easedX) * 0.055;
      pointer.easedY += (targetY - pointer.easedY) * 0.055;
      paint(true);
      frame = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const leave = () => {
      pointer.active = false;
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduced) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && !document.hidden && !reduced) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
      }
    });

    build();
    paint(false);
    observer.observe(canvas);
    if (!reduced) frame = requestAnimationFrame(tick);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);
    const resize = new ResizeObserver(() => {
      build();
      paint(false);
    });
    resize.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-ferrofluid">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="ddx-demo-label">ferrofluid · 18 metaballs</span>
      <span className="sr-only">
        A dark magnetic liquid with a green sheen forms spikes that move with the pointer.
      </span>
    </div>
  );
}

/* ----------------------------------------------------------- volumetric light */

type Dust = { x: number; y: number; size: number; drift: number; phase: number };

export function VolumetricLightDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0.35, y: 0.18, active: false };
    let dust: Dust[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let time = 0;
    let accent = accentOf(canvas);

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      accent = accentOf(canvas);
      dust = Array.from({ length: 120 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 0.5 + Math.random() * 1.7,
        drift: 0.08 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const paint = (animate: boolean) => {
      if (animate) time += 0.012 * speedOf(canvas);
      const glow = glowOf(canvas);
      const [r, g, b] = rgb(accent);
      const sourceX = pointer.x * width;
      const sourceY = pointer.y * height;

      const room = context.createRadialGradient(sourceX, sourceY, 0, width * 0.55, height * 0.65, Math.max(width, height) * 0.9);
      room.addColorStop(0, "rgba(18,42,32,0.9)");
      room.addColorStop(0.55, "#060f0b");
      room.addColorStop(1, "#020504");
      context.fillStyle = room;
      context.fillRect(0, 0, width, height);

      context.globalCompositeOperation = "lighter";
      const beams = 26;
      for (let index = 0; index < beams; index += 1) {
        const angle = 0.16 + (index / beams) * Math.PI * 0.68 + Math.sin(time * 0.35 + index) * 0.009;
        const spread = 0.025 + ((index * 7) % 10) / 310;
        const length = Math.max(width, height) * 1.2;
        const endX = sourceX + Math.cos(angle) * length;
        const endY = sourceY + Math.sin(angle) * length;
        const widthAtEnd = 26 + ((index * 13) % 42);
        const beam = context.createLinearGradient(sourceX, sourceY, endX, endY);
        beam.addColorStop(0, `rgba(238,255,241,${0.2 * glow})`);
        beam.addColorStop(0.18, `rgba(${r},${g},${b},${0.075 * glow})`);
        beam.addColorStop(1, "rgba(0,0,0,0)");
        context.fillStyle = beam;
        context.beginPath();
        context.moveTo(sourceX, sourceY);
        context.lineTo(endX + Math.cos(angle - spread) * widthAtEnd, endY + Math.sin(angle - spread) * widthAtEnd);
        context.lineTo(endX + Math.cos(angle + spread) * widthAtEnd, endY + Math.sin(angle + spread) * widthAtEnd);
        context.closePath();
        context.fill();
      }

      for (const mote of dust) {
        const x = (mote.x + time * 18 * mote.drift) % width;
        const y = (mote.y + Math.sin(time * 0.7 + mote.phase) * 12) % height;
        const distance = Math.hypot(x - sourceX, y - sourceY);
        const light = Math.max(0, 1 - distance / (Math.max(width, height) * 0.78));
        context.fillStyle = `rgba(240,255,244,${(0.035 + light * 0.32) * glow})`;
        context.beginPath();
        context.arc(x, y, mote.size * (0.6 + light), 0, Math.PI * 2);
        context.fill();
      }

      const core = context.createRadialGradient(sourceX, sourceY, 0, sourceX, sourceY, 76);
      core.addColorStop(0, `rgba(255,255,246,${0.92 * glow})`);
      core.addColorStop(0.16, `rgba(${r},${g},${b},${0.34 * glow})`);
      core.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = core;
      context.beginPath();
      context.arc(sourceX, sourceY, 76, 0, Math.PI * 2);
      context.fill();
      context.globalCompositeOperation = "source-over";
    };

    const tick = () => {
      paint(true);
      frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / Math.max(1, rect.width);
      pointer.y = (event.clientY - rect.top) / Math.max(1, rect.height);
      pointer.active = true;
    };
    const leave = () => {
      pointer.x = 0.35;
      pointer.y = 0.18;
      pointer.active = false;
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduced) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && !document.hidden && !reduced) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
      }
    });

    build();
    paint(false);
    observer.observe(canvas);
    if (!reduced) frame = requestAnimationFrame(tick);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);
    const resize = new ResizeObserver(() => {
      build();
      paint(false);
    });
    resize.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-volumetric">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="ddx-demo-label">volumetric light · beams + dust</span>
      <span className="sr-only">
        A warm light source casts volumetric beams through drifting dust; the pointer moves the source.
      </span>
    </div>
  );
}
