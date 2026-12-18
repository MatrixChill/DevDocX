"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/effects";
import { useI18n } from "@/lib/i18n";
import { usePreferences } from "@/lib/preferences";

const WORD = "DEV";

/**
 * A decorative particle word used in the spatial hero.
 *
 * Particles are sampled from real type, scattered on mount and pulled back by
 * a spring. The cursor repels them; a click blows them out and they reform.
 * Everything is drawn in one small canvas, paused off-screen, and removed under
 * reduced motion, focus mode or reduced/off quality. The word is decorative:
 * the hero title already carries the readable meaning.
 */
export function ParticleWord() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { locale } = useI18n();
  const motionReduced = usePrefersReducedMotion();
  const { preferences, ready } = usePreferences();
  const enabled =
    ready &&
    !motionReduced &&
    !preferences.focus &&
    (preferences.quality === "full" || preferences.quality === "balanced");

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Both canvases stay CPU-backed: the mask is read once and the main canvas
    // is blitted from a pixel buffer, so a GPU context only adds upload stalls.
    const ctx = canvas.getContext("2d", { alpha: true, willReadFrequently: true });
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let width = 0;
    let height = 0;
    let targets: Float32Array = new Float32Array();
    let positions: Float32Array = new Float32Array();
    let velocities: Float32Array = new Float32Array();
    let count = 0;
    let pixels: ImageData | null = null;
    let pixelWidth = 0;
    let pixelHeight = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    let pointerInside = false;
    const pointer = { x: -999, y: -999 };
    let burst = 0;

    // Sample the glyph from a small mask: a 640×280 readback costs a long
    // synchronous stall on first load, while 160×70 gives the same particle
    // count at a sixteenth of the pixels.
    const SAMPLE_W = 160;
    const SAMPLE_H = 70;

    function sample() {
      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = SAMPLE_W;
      sampleCanvas.height = SAMPLE_H;
      const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
      if (!sampleCtx) return;

      sampleCtx.clearRect(0, 0, SAMPLE_W, SAMPLE_H);
      sampleCtx.fillStyle = "#ffffff";
      sampleCtx.font = '900 53px "Arial Black", "Helvetica Neue", sans-serif';
      sampleCtx.textAlign = "center";
      sampleCtx.textBaseline = "middle";
      sampleCtx.fillText(WORD, SAMPLE_W / 2, 36);
      const pixels = sampleCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;
      const points: { x: number; y: number }[] = [];
      for (let y = 0; y < SAMPLE_H; y += 1) {
        for (let x = 0; x < SAMPLE_W; x += 1) {
          if ((pixels[(y * SAMPLE_W + x) * 4 + 3] ?? 0) < 145) continue;
          points.push({ x, y });
        }
      }
      for (let index = points.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(Math.random() * (index + 1));
        [points[index], points[swap]] = [points[swap]!, points[index]!];
      }

      const limit = Math.min(points.length, 460);
      count = limit;
      targets = new Float32Array(limit * 2);
      positions = new Float32Array(limit * 2);
      velocities = new Float32Array(limit * 2);
      const padding = 12;
      for (let index = 0; index < limit; index += 1) {
        const point = points[index]!;
        const tx = padding + (point.x / SAMPLE_W) * (width - padding * 2);
        const ty = 24 + (point.y / SAMPLE_H) * (height - 32);
        targets[index * 2] = tx;
        targets[index * 2 + 1] = ty;
        const angle = Math.random() * Math.PI * 2;
        const radius = 8 + Math.random() * 34;
        positions[index * 2] = tx + Math.cos(angle) * radius;
        positions[index * 2 + 1] = ty + Math.sin(angle) * radius;
        velocities[index * 2] = 0;
        velocities[index * 2 + 1] = 0;
      }
    }

    let measuredWidth = 0;
    let measuredHeight = 0;
    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const nextWidth = Math.max(1, rect.width);
      const nextHeight = Math.max(1, rect.height);
      if (nextWidth === measuredWidth && nextHeight === measuredHeight && count > 0) return;
      measuredWidth = nextWidth;
      measuredHeight = nextHeight;
      width = nextWidth;
      height = nextHeight;
      pixelWidth = Math.max(1, Math.round(width * dpr));
      pixelHeight = Math.max(1, Math.round(height * dpr));
      canvas!.width = pixelWidth;
      canvas!.height = pixelHeight;
      pixels = ctx!.createImageData(pixelWidth, pixelHeight);
      sample();
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || !pixels) return;
      if (now - last < 33) return;
      last = now;
      // Draw into one pixel buffer instead of issuing hundreds of fillStyle
      // and fillRect calls per frame. On software canvas those calls are the
      // dominant cost and stall the main thread during the first paint.
      const data = pixels.data;
      data.fill(0);
      const light = document.documentElement.dataset.theme === "paper";
      const normalR = light ? 6 : 0;
      const normalG = light ? 122 : 255;
      const normalB = light ? 51 : 65;
      const headR = light ? 4 : 214;
      const headG = light ? 105 : 255;
      const headB = light ? 55 : 226;
      const scaleX = pixelWidth / width;
      const scaleY = pixelHeight / height;

      for (let index = 0; index < count; index += 1) {
        const offset = index * 2;
        let x = positions[offset] ?? 0;
        let y = positions[offset + 1] ?? 0;
        let vx = velocities[offset] ?? 0;
        let vy = velocities[offset + 1] ?? 0;
        const tx = targets[offset] ?? width / 2;
        const ty = targets[offset + 1] ?? height / 2;

        // Spring to the glyph, then inertia. The damping is deliberately
        // stronger than the pointer force so the word always reforms.
        vx += (tx - x) * 0.026;
        vy += (ty - y) * 0.026;

        if (pointerInside) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 44 && distance > 0.01) {
            const force = ((44 - distance) / 44) * 1.35;
            vx += (dx / distance) * force;
            vy += (dy / distance) * force;
          }
        }

        if (burst > 0) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.max(12, Math.hypot(dx, dy));
          vx += (dx / distance) * burst * 1.8;
          vy += (dy / distance) * burst * 1.8;
        }

        vx *= 0.84;
        vy *= 0.84;
        x += vx;
        y += vy;
        if (x < -30) x = -30;
        if (x > width + 30) x = width + 30;
        if (y < -30) y = -30;
        if (y > height + 30) y = height + 30;
        positions[offset] = x;
        positions[offset + 1] = y;
        velocities[offset] = vx;
        velocities[offset + 1] = vy;

        const settled = Math.min(1, Math.max(0, 1 - Math.hypot(tx - x, ty - y) / 30));
        const head = settled > 0.96 && index % 6 === 0;
        const size = Math.max(1, Math.round((index % 7 === 0 ? 1.8 : 1.25) * dpr));
        const alpha = Math.round((0.42 + settled * 0.54) * 255);
        const left = Math.round(x * scaleX);
        const top = Math.round(y * scaleY);
        for (let oy = 0; oy < size; oy += 1) {
          const py = top + oy;
          if (py < 0 || py >= pixelHeight) continue;
          for (let ox = 0; ox < size; ox += 1) {
            const px = left + ox;
            if (px < 0 || px >= pixelWidth) continue;
            const at = (py * pixelWidth + px) * 4;
            data[at] = head ? headR : normalR;
            data[at + 1] = head ? headG : normalG;
            data[at + 2] = head ? headB : normalB;
            data[at + 3] = alpha;
          }
        }
      }

      ctx!.putImageData(pixels, 0, 0);
      burst *= 0.93;
      if (burst < 0.01) burst = 0;
    }

    function onPointer(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointerInside = true;
    }

    function onLeave() {
      pointerInside = false;
      pointer.x = -999;
      pointer.y = -999;
    }

    function onDown(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      burst = 1.4;
    }

    resize();
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
    });
    observer.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    canvas.addEventListener("pointermove", onPointer, { passive: true });
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown, { passive: true });
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="spatial-particle-word" aria-hidden="true">
      <span className="spatial-particle-word__label">
        <i /> {locale === "en" ? "particle type" : "tipo partícula"} <b>03</b>
      </span>
      <span className="spatial-particle-word__field">
        <span className="spatial-particle-word__ghost" aria-hidden="true">DEV</span>
        <canvas ref={canvasRef} />
      </span>
    </div>
  );
}
