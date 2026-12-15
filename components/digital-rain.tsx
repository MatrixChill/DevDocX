"use client";

import { useEffect, useRef } from "react";
import { useReducedEffects } from "@/lib/effects";
import { usePreferences } from "@/lib/preferences";

const CODE = "{}[]()<>=+-*/;:#$&|!?01_\\";
const HEX = "0123456789ABCDEF";
const KANA = "アイウエオカキクケコサシスセソタチツテトナニヌネノ";

type Plane = {
  font: number;
  alpha: number;
  speed: number;
  depth: number;
  mutate: number;
  glyphs: string;
  drops: number[];
  speeds: number[];
  shades: number[];
  chars: string[];
};

type Mote = { x: number; y: number; vx: number; vy: number; r: number };

/**
 * Matrix rain with real depth and a cursor field.
 *
 * Three planes (far, mid, near) differ in glyph size, opacity, speed and glyph
 * set. Streams bend around a smoothed pointer field with depth-dependent
 * strength; glyphs mutate faster close to the pointer, and the near plane
 * carries the strongest parallax. Luminous motes have inertia, are repelled by
 * the pointer and are blown outward by a click. The canvas fades itself with
 * `destination-out`, so it works over ink and paper without a black rectangle.
 */
export function DigitalRain({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reduced, ready } = useReducedEffects();
  const { preferences } = usePreferences();
  const quality = preferences.quality;
  const focus = preferences.focus;

  useEffect(() => {
    if (!ready || reduced || focus) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const planes: Plane[] = [
      {
        font: 10,
        alpha: 0.14,
        speed: 0.55,
        depth: 0.28,
        mutate: 0.025,
        glyphs: HEX,
        drops: [],
        speeds: [],
        shades: [],
        chars: [],
      },
      {
        font: 14,
        alpha: 0.29,
        speed: 0.9,
        depth: 0.62,
        mutate: 0.05,
        glyphs: CODE,
        drops: [],
        speeds: [],
        shades: [],
        chars: [],
      },
      {
        font: 19,
        alpha: 0.5,
        speed: 1.34,
        depth: 1,
        mutate: 0.085,
        glyphs: KANA + CODE,
        drops: [],
        speeds: [],
        shades: [],
        chars: [],
      },
    ];

    const motes: Mote[] = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0,
      vy: 0.00015 + Math.random() * 0.00045,
      r: 0.5 + Math.random() * 1.45,
    }));

    let width = 0;
    let height = 0;
    let cssWidth = 0;
    let last = 0;
    let raf = 0;
    let visible = true;
    const pointer = { x: -999, y: -999, active: false };
    const field = { x: -999, y: -999, vx: 0, vy: 0 };
    let burst = 0;
    let burstX = 0;
    let burstY = 0;

    function resize() {
      const parent = canvas!.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      cssWidth = rect.width;
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(1.25, window.devicePixelRatio || 1);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (const plane of planes) {
        const columns = Math.ceil(width / plane.font);
        plane.drops = Array.from({ length: columns }, () => Math.random() * (height / plane.font));
        plane.speeds = Array.from({ length: columns }, () => 0.3 + Math.random() * 1.05);
        plane.shades = Array.from({ length: columns }, () => 0.45 + Math.random() * 0.75);
        plane.chars = Array.from(
          { length: columns },
          () => plane.glyphs[Math.floor(Math.random() * plane.glyphs.length)] ?? "0",
        );
      }
      context!.clearRect(0, 0, width, height);
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (now - last < 33) return;
      last = now;

      // The fade is transparent, not painted black: the same canvas can sit
      // over the ink theme and the paper theme without a dark rectangle.
      context!.globalCompositeOperation = "destination-out";
      context!.fillStyle = "rgba(0, 0, 0, 0.09)";
      context!.fillRect(0, 0, width, height);
      context!.globalCompositeOperation = "source-over";

      // Smooth the pointer field with inertia so the rain bends after the
      // cursor has passed, not as a rigid magnet.
      if (pointer.active) {
        if (field.x < -100) {
          field.x = pointer.x;
          field.y = pointer.y;
        } else {
          const nextX = field.x + (pointer.x - field.x) * 0.16;
          const nextY = field.y + (pointer.y - field.y) * 0.16;
          field.vx = nextX - field.x;
          field.vy = nextY - field.y;
          field.x = nextX;
          field.y = nextY;
        }
      } else if (field.x > -100) {
        field.x += 2.5;
        field.y -= 1;
        if (field.x > width + 180) field.x = -999;
      }

      const t = now / 1000;
      for (let layer = 0; layer < planes.length; layer += 1) {
        const plane = planes[layer];
        if (!plane) continue;
        context!.font = `${plane.font}px var(--font-code), monospace`;
        context!.globalCompositeOperation = "source-over";

        for (let i = 0; i < plane.drops.length; i += 1) {
          const x = i * plane.font + 1;
          let y = (plane.drops[i] ?? 0) * plane.font;
          const shade = plane.shades[i] ?? 0.8;

          let dx = 0;
          let dy = 0;
          let distance = 999;
          let proximity = 0;
          if (field.x > -100) {
            dx = x + plane.font / 2 - field.x;
            dy = y - field.y;
            distance = Math.hypot(dx, dy);
            proximity = Math.max(0, 1 - distance / 145);
          }

          // Depth-weighted bend plus a small vortex. The far plane moves a
          // little; the near plane swings more, which is the depth cue.
          const bend = proximity * (10 + plane.depth * 16);
          const swirl = proximity * Math.sin(t * 1.4 + i * 0.27) * plane.depth * 7;
          const offsetX = dx > 0 ? bend : -bend;
          const offsetY = dy * 0.012 * proximity + swirl * 0.16;
          const sway = Math.sin(t * 0.45 + i * 0.45 + layer) * plane.depth * 1.6;

          const mutation = plane.mutate + proximity * 0.32 + plane.depth * 0.01;
          if (Math.random() < mutation) {
            plane.chars[i] =
              plane.glyphs[Math.floor(Math.random() * plane.glyphs.length)] ?? "0";
          }

          const glyph = plane.chars[i] ?? "0";
          const head = Math.random() > 0.965 - proximity * 0.02;
          const alpha = plane.alpha * shade * (1 + proximity * 0.38);
          context!.fillStyle = head
            ? `rgba(214, 255, 226, ${Math.min(0.95, alpha * 1.6).toFixed(3)})`
            : `rgba(0, 255, 65, ${alpha.toFixed(3)})`;
          context!.fillText(glyph, x + offsetX + sway, y + offsetY);

          if (head && plane.depth > 0.7 && proximity > 0.2) {
            context!.fillStyle = `rgba(180, 255, 210, ${(proximity * 0.22).toFixed(3)})`;
            context!.fillRect(x + offsetX + 1, y + offsetY - plane.font * 0.45, plane.font * 0.6, 1);
          }

          const speed = (plane.speeds[i] ?? 0.6) * plane.speed;
          plane.drops[i] =
            y > height && Math.random() > 0.985 ? 0 : (plane.drops[i] ?? 0) + speed * 0.55;
        }
      }

      // The pointer light is deliberately soft: it should reveal the field,
      // not become a second focal point competing with the headline.
      if (field.x > -100) {
        const speed = Math.min(1, Math.hypot(field.vx, field.vy) / 12);
        const radius = 104 + speed * 30;
        const glow = context!.createRadialGradient(field.x, field.y, 0, field.x, field.y, radius);
        glow.addColorStop(0, `rgba(118,255,158,${(0.08 + speed * 0.035).toFixed(3)})`);
        glow.addColorStop(0.4, "rgba(0,255,65,0.035)");
        glow.addColorStop(1, "rgba(0,255,65,0)");
        context!.fillStyle = glow;
        context!.fillRect(field.x - radius, field.y - radius, radius * 2, radius * 2);
      }

      if (burst > 0) {
        context!.beginPath();
        context!.arc(burstX, burstY, (1 - burst) * 140 + 8, 0, Math.PI * 2);
        context!.strokeStyle = `rgba(0,255,65,${(burst * 0.32).toFixed(3)})`;
        context!.lineWidth = 1.2;
        context!.stroke();
        burst = Math.max(0, burst - 0.035);
      }

      for (const mote of motes) {
        const px = mote.x * width;
        const py = mote.y * height;
        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 96 && distance > 0.01) {
            const force = ((96 - distance) / 96) * 0.00055;
            mote.vx += (dx / distance) * force;
            mote.vy += (dy / distance) * force;
          }
        }
        if (burst > 0.1) {
          const dx = px - burstX;
          const dy = py - burstY;
          const distance = Math.max(0.2, Math.hypot(dx, dy));
          mote.vx += (dx / distance) * 0.00045 * burst;
          mote.vy += (dy / distance) * 0.00045 * burst;
        }
        mote.vx *= 0.97;
        mote.vy = mote.vy * 0.97 + 0.000005;
        mote.x += mote.vx;
        mote.y += mote.vy;
        if (mote.y > 1.05) {
          mote.y = -0.05;
          mote.x = Math.random();
        }
        if (mote.x < -0.05) mote.x = 1.05;
        if (mote.x > 1.05) mote.x = -0.05;
        if (mote.y < -0.1) mote.y = 1.02;

        context!.beginPath();
        context!.arc(mote.x * width, mote.y * height, mote.r * 2.2, 0, Math.PI * 2);
        context!.fillStyle = "rgba(0,255,65,0.055)";
        context!.fill();
        context!.beginPath();
        context!.arc(mote.x * width, mote.y * height, mote.r, 0, Math.PI * 2);
        context!.fillStyle = "rgba(180,255,205,0.22)";
        context!.fill();
      }
    }

    function onPointer(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    function onDown(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      burstX = event.clientX - rect.left;
      burstY = event.clientY - rect.top;
      burst = 1;
    }

    resize();
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(canvas);
    const onResize = () => {
      if (Math.abs((canvas.parentElement?.getBoundingClientRect().width ?? cssWidth) - cssWidth) > 2) {
        resize();
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [ready, reduced, focus, quality]);

  if (!ready || reduced || focus) return null;

  return (
    <div className={className} aria-hidden="true">
      <canvas ref={canvasRef} className="digital-rain" />
    </div>
  );
}
