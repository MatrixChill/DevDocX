"use client";

import { useEffect, useRef } from "react";

/**
 * Three additional demonstrations, each using a different technique:
 * a pointer-aware constellation, a flow field with colour separation, and a
 * CSS 3D optical cube. They share the reduced-motion and visibility rules of
 * the original demos.
 */

function accentOf(element: Element) {
  const value = getComputedStyle(element).getPropertyValue("--accent").trim();
  return value || "#9ae66e";
}

function speedOf(element: Element) {
  const value = Number.parseFloat(getComputedStyle(element).getPropertyValue("--ddx-speed"));
  return Number.isFinite(value) && value > 0 ? value : 1;
}

function rgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) return [154, 230, 110];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/* ---------------------------------------------------------- constellation */

type Node = { x: number; y: number; vx: number; vy: number };

export function ConstellationDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false };
    let nodes: Node[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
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
      const count = Math.max(28, Math.min(96, Math.round((width * height) / 7200)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
      }));
    };

    const paint = (animate: boolean) => {
      context.clearRect(0, 0, width, height);
      const [r, g, b] = rgb(accent);

      const wave = context.createRadialGradient(width * 0.5, height * 0.5, 0, width * 0.5, height * 0.5, width * 0.6);
      wave.addColorStop(0, `rgba(${r},${g},${b},0.10)`);
      wave.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = wave;
      context.fillRect(0, 0, width, height);

      for (const node of nodes) {
        if (animate) {
          if (pointer.active) {
            const dx = node.x - pointer.x;
            const dy = node.y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 150 && distance > 0.1) {
              const force = ((150 - distance) / 150) * 0.045;
              node.vx += (dx / distance) * force;
              node.vy += (dy / distance) * force;
            }
          }
          node.vx *= 0.992;
          node.vy *= 0.992;
          node.x += node.vx;
          node.y += node.vy;
          if (node.x < -10) node.x = width + 10;
          if (node.x > width + 10) node.x = -10;
          if (node.y < -10) node.y = height + 10;
          if (node.y > height + 10) node.y = -10;
        }
      }

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i]!;
        for (let j = i + 1; j < nodes.length; j += 1) {
          const c = nodes[j]!;
          const distance = Math.hypot(a.x - c.x, a.y - c.y);
          if (distance > 128) continue;
          context.strokeStyle = `rgba(${r},${g},${b},${(1 - distance / 128) * 0.34})`;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(c.x, c.y);
          context.stroke();
        }
      }

      context.globalCompositeOperation = "lighter";
      for (const node of nodes) {
        context.fillStyle = `rgba(${r},${g},${b},0.9)`;
        context.beginPath();
        context.arc(node.x, node.y, 1.6, 0, Math.PI * 2);
        context.fill();
      }
      context.globalCompositeOperation = "source-over";
    };

    const tick = () => {
      paint(true);
      frame = requestAnimationFrame(tick);
    };

    build();
    paint(!reduced);
    const observer = new ResizeObserver(() => {
      build();
      paint(!reduced);
    });
    observer.observe(canvas);
    if (!reduced) frame = requestAnimationFrame(tick);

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

    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-constellation">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="sr-only">A constellation of points connected by proximity to the pointer.</span>
    </div>
  );
}

/* -------------------------------------------------------------- flow field */

type FlowParticle = { x: number; y: number; px: number; py: number; life: number };

export function FlowFieldDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false };
    let particles: FlowParticle[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let time = 0;
    let accent = accentOf(canvas);

    const spawn = (): FlowParticle => {
      const x = Math.random() * width;
      const y = Math.random() * height;
      return { x, y, px: x, py: y, life: 40 + Math.random() * 160 };
    };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      accent = accentOf(canvas);
      const count = Math.max(180, Math.min(640, Math.round((width * height) / 1600)));
      particles = Array.from({ length: count }, spawn);
    };

    const paint = (animate: boolean) => {
      context.clearRect(0, 0, width, height);
      const [r, g, b] = rgb(accent);
      const speed = speedOf(canvas);

      for (const particle of particles) {
        let angle =
          Math.sin(particle.x * 0.0055 + time * 0.012) * 1.7 +
          Math.cos(particle.y * 0.0075 - time * 0.009) * 1.7;

        if (pointer.active) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 130 && distance > 0.1) angle += ((130 - distance) / 130) * 2.4;
        }

        if (animate) {
          particle.px = particle.x;
          particle.py = particle.y;
          particle.x += Math.cos(angle) * 1.25 * speed;
          particle.y += Math.sin(angle) * 1.25 * speed;
          particle.life -= 1;
        }

        if (particle.x < 0 || particle.x > width || particle.y < 0 || particle.y > height || particle.life <= 0) {
          Object.assign(particle, spawn());
          continue;
        }

        const mix = (particle.life % 60) / 60;
        const red = Math.round(r + (110 - r) * mix * 0.45);
        const green = Math.round(g + (210 - g) * (1 - mix) * 0.35);
        const blue = Math.round(b + (255 - b) * mix * 0.5);
        context.strokeStyle = `rgba(${red},${green},${blue},${animate ? 0.32 : 0.5})`;
        context.lineWidth = 0.9;
        context.beginPath();
        context.moveTo(particle.px, particle.py);
        context.lineTo(particle.x, particle.y);
        context.stroke();
      }

      if (animate) time += 1;
    };

    const tick = () => {
      paint(true);
      frame = requestAnimationFrame(tick);
    };

    build();
    paint(!reduced);
    const observer = new ResizeObserver(() => {
      build();
      paint(!reduced);
    });
    observer.observe(canvas);
    if (!reduced) frame = requestAnimationFrame(tick);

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

    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-flow">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="sr-only">Particles following a flowing vector field; the pointer bends the current.</span>
    </div>
  );
}

/* ------------------------------------------------------------- glass cube */

export function GlassCubeDemo() {
  return (
    <div className="ddx-demo ddx-demo-cube">
      <div className="ddx-cube" aria-hidden="true">
        <span className="ddx-cube__halo" />
        <div className="ddx-cube__body">
          {(["front", "back", "right", "left", "top", "bottom"] as const).map((face) => (
            <span key={face} className={`ddx-cube__face ddx-cube__face--${face}`} />
          ))}
        </div>
        <span className="ddx-cube__core" />
      </div>
      <span className="sr-only">A translucent optical cube with six refractive faces, rotating slowly.</span>
    </div>
  );
}
