/**
 * Shared lifecycle for the Canvas 2D demonstrations.
 *
 * Every stage gets the same rules: capped DPR, a single rAF loop, a redraw on
 * resize, a stop when the element leaves the viewport or the tab is hidden, one
 * static frame for reduced motion, and pointer coordinates measured against the
 * element. Components only write drawing code.
 */

import type { SignatureValues } from "@/lib/signature-lab";
import { readRenderBudget } from "@/lib/graphics-quality";

export type StagePointer = { x: number; y: number; active: boolean };
export type StageState = {
  time: number;
  dt: number;
  width: number;
  height: number;
  dpr: number;
  pointer: StagePointer;
  reduced: boolean;
  visible: boolean;
  /** Effective particle multiplier from the render profile (0.4–1). */
  particleScale: number;
  /** Absolute particle ceiling for this profile. */
  maxParticles: number;
};

type StartOptions = {
  draw: (context: CanvasRenderingContext2D, state: StageState, values: SignatureValues) => void;
  getValues: () => SignatureValues;
  playing: boolean;
  maxDpr?: number;
};

function prefersReduced() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function qualityMode() {
  if (typeof document === "undefined") return "full";
  return document.documentElement.dataset.quality ?? "full";
}

export function startCanvasStage(canvas: HTMLCanvasElement, options: StartOptions) {
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return { destroy() {}, redraw() {} };

  const reduced = prefersReduced();
  const quality = qualityMode();
  const animate = options.playing && !reduced && quality !== "off";
  const budget = readRenderBudget();
  const maxDpr = options.maxDpr ?? (quality === "reduced" ? 1 : budget.maxDpr);
  // A software or low-profile machine draws fewer particles instead of dropping
  // frames; the ceiling comes from the same central budget as WebGL.
  const particleScale = quality === "reduced" ? Math.min(0.6, budget.particleScale) : budget.particleScale;
  const pointer: StagePointer = { x: -999, y: -999, active: false };
  let width = 1;
  let height = 1;
  let dpr = 1;
  let frame = 0;
  let time = 0;
  let last = performance.now();
  let lastPaint = 0;
  let visible = true;
  let destroyed = false;
  let slowFrames = 0;
  let fastFrames = 0;
  let fpsCap = budget.maxFps;
  let paintedFrames = 0;
  let paintedStart = performance.now();

  const state = (): StageState => ({
    time,
    dt: 0,
    width,
    height,
    dpr,
    pointer,
    reduced,
    visible,
    particleScale,
    maxParticles: budget.maxParticles,
  });

  const paint = (dt: number) => {
    const current = state();
    current.dt = dt;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Demonstrations draw their own background: a persistent fluid buffer and a
    // clean particle field need different treatments, so the shared loop does
    // not clear behind them.
    options.draw(context, current, options.getValues());
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    paint(0);
  };

  const tick = (now: number) => {
    if (destroyed) return;
    const dt = Math.min(48, now - last);
    last = now;
    const run = animate && visible && !document.hidden;
    if (run && now - lastPaint >= 1000 / Math.max(15, fpsCap)) {
      lastPaint = now;
      time += dt / 1000;
      paint(dt);
      paintedFrames += 1;
      if (now - paintedStart >= 1_000) {
        canvas.dataset.stageFps = String(Math.round((paintedFrames * 1000) / (now - paintedStart)));
        paintedFrames = 0;
        paintedStart = now;
      }
      if (dt > 26) slowFrames += 1;
      else if (dt < 19) fastFrames += 1;
      if (slowFrames + fastFrames >= 60) {
        if (slowFrames > fastFrames * 2 && fpsCap > 24) {
          fpsCap = Math.max(24, fpsCap - 8);
          canvas.dataset.renderCadence = String(fpsCap);
        } else if (fastFrames > slowFrames * 3 && fpsCap < budget.maxFps) {
          fpsCap = Math.min(budget.maxFps, fpsCap + 5);
          canvas.dataset.renderCadence = String(fpsCap);
        }
        slowFrames = 0;
        fastFrames = 0;
      }
    }
    frame = requestAnimationFrame(tick);
  };

  const onPointerMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
    if (!animate) paint(0);
  };
  const onPointerLeave = () => {
    pointer.active = false;
    if (!animate) paint(0);
  };

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("pointerleave", onPointerLeave);
  if (animate) {
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (!visible) {
        cancelAnimationFrame(frame);
      } else {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);
    frame = requestAnimationFrame(tick);
    return {
      destroy() {
        destroyed = true;
        cancelAnimationFrame(frame);
        io.disconnect();
        observer.disconnect();
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerleave", onPointerLeave);
      },
      redraw: () => paint(0),
    };
  }

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    },
    redraw: () => paint(0),
  };
}

/** #rrggbb or rgb()/rgba() to an rgb triplet, with a safe fallback. */
export function hexRgb(hex: string): [number, number, number] {
  const value = hex.trim();
  const rgb = value.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (rgb) {
    return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  }
  const clean = value.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  const parsed = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(parsed)) return [154, 230, 110];
  return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255];
}

export function rgba(hex: string, alpha: number) {
  const [red, green, blue] = hexRgb(hex);
  return `rgba(${red},${green},${blue},${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

export function mixHex(a: string, b: string, amount: number) {
  const [r1, g1, b1] = hexRgb(a);
  const [r2, g2, b2] = hexRgb(b);
  const mix = (x: number, y: number) => Math.round(x + (y - x) * Math.max(0, Math.min(1, amount)));
  return `rgb(${mix(r1, r2)},${mix(g1, g2)},${mix(b1, b2)})`;
}
