"use client";

import { useEffect, useMemo, useRef } from "react";
import type { SignatureValues } from "@/lib/signature-lab";

function linesOf(text: string) {
  const clean = (text || "MOVIMENTO").slice(0, 22);
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [clean];
  const middle = Math.ceil(words.length / 2);
  return [words.slice(0, middle).join(" "), words.slice(middle).join(" ")];
}

export function KineticType({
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
  const stageRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);
  const text = String(values.text ?? "MOVIMENTO");
  const lines = useMemo(() => linesOf(text), [text]);
  const weight = String(values.weight ?? "900");

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glyphs = Array.from(stage.querySelectorAll<HTMLElement>(".kinetic__glyph"));
    const lines = Array.from(stage.querySelectorAll<HTMLElement>(".kinetic__line"));
    const pointer = { x: 0, y: 0, active: false };
    let frame = 0;
    let time = 0;
    let last = performance.now();
    const springs = glyphs.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));

    const reset = () => {
      for (const glyph of glyphs) {
        glyph.style.transform = "translate3d(0,0,0)";
        glyph.style.opacity = "1";
      }
      for (const line of lines) {
        line.style.clipPath = "inset(0 0 0 0)";
        line.style.transform = "none";
      }
    };

    if (reduced || !playing) {
      reset();
      return;
    }

    const tick = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.4, (now - last) / 16.667 || 1));
      last = now;
      time += 0.016 * Number(valuesRef.current.speed ?? 1) * dt;
      const mode = String(valuesRef.current.mode ?? "depth");
      const intensity = Number(valuesRef.current.intensity ?? 1);

      if (mode === "mask") {
        lines.forEach((line, lineIndex) => {
          const phase = (Math.sin(time * 0.8 - lineIndex * 0.9) + 1) / 2;
          const from = lineIndex === 0 ? "0" : "100";
          const to = lineIndex === 0 ? "100" : "0";
          const value = from === "0" ? 100 - phase * 100 : phase * 100;
          line.style.clipPath = `inset(0 ${value}% 0 0)`;
          line.style.transform = `translate3d(0, ${Math.sin(time * 0.7 + lineIndex) * 3 * intensity}px, 0)`;
        });
        glyphs.forEach((glyph) => {
          glyph.style.transform = "translate3d(0,0,0)";
        });
      } else if (mode === "wave") {
        lines.forEach((line) => {
          line.style.clipPath = "inset(0 0 0 0)";
          line.style.transform = "none";
        });
        glyphs.forEach((glyph, index) => {
          const wave = Math.sin(time * 2.2 + index * 0.55);
          const lift = Math.cos(time * 1.7 + index * 0.38);
          glyph.style.transform = `translate3d(0, ${wave * 16 * intensity}px, ${lift * 26 * intensity}px) rotateX(${wave * 16 * intensity}deg) rotateZ(${lift * 5 * intensity}deg)`;
        });
      } else if (mode === "elastic") {
        lines.forEach((line) => {
          line.style.clipPath = "inset(0 0 0 0)";
          line.style.transform = "none";
        });
        const stageRect = stage.getBoundingClientRect();
        glyphs.forEach((glyph, index) => {
          const spring = springs[index]!;
          const rect = glyph.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2 - stageRect.left;
          const centerY = rect.top + rect.height / 2 - stageRect.top;
          let targetX = 0;
          let targetY = 0;
          if (pointer.active) {
            const dx = centerX - pointer.x;
            const dy = centerY - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 230 && distance > 1) {
              const pull = (230 - distance) / 230;
              targetX = (dx / distance) * pull * 26 * intensity;
              targetY = (dy / distance) * pull * 20 * intensity;
            }
          }
          spring.vx = (spring.vx + (targetX - spring.x) * 0.16 * dt) * Math.pow(0.8, dt);
          spring.vy = (spring.vy + (targetY - spring.y) * 0.16 * dt) * Math.pow(0.8, dt);
          spring.x += spring.vx * dt;
          spring.y += spring.vy * dt;
          const scale = 1 + Math.min(0.16, Math.hypot(spring.vx, spring.vy) * 0.006);
          glyph.style.transform = `translate3d(${spring.x}px, ${spring.y}px, 0) scale(${scale})`;
        });
      } else {
        lines.forEach((line) => {
          line.style.clipPath = "inset(0 0 0 0)";
          line.style.transform = "none";
        });
        const px = pointer.active ? (pointer.x / Math.max(1, stage.clientWidth) - 0.5) * 2 : Math.sin(time * 0.4) * 0.35;
        const py = pointer.active ? (pointer.y / Math.max(1, stage.clientHeight) - 0.5) * 2 : Math.cos(time * 0.33) * 0.25;
        glyphs.forEach((glyph, index) => {
          const depth = index % 2 === 0 ? 1 : -0.6;
          glyph.style.transform = `translate3d(${px * 10 * intensity}px, ${Math.sin(time * 1.1 + index * 0.4) * 5 * intensity}px, ${depth * 22 * intensity + px * 12}px) rotateY(${px * 22 * intensity}deg) rotateX(${-py * 16 * intensity}deg)`;
        });
      }

      frame = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const leave = () => {
      pointer.active = false;
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    stage.addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
      reset();
    };
  }, [playing]);

  const length = Math.max(4, text.length);
  const size = Math.max(4.4, Math.min(13, 96 / length));

  return (
    <div
      ref={stageRef}
      className="kinetic"
      data-mode={values.mode}
      style={{
        ["--kinetic-a" as string]: colors[0],
        ["--kinetic-b" as string]: colors[1],
        ["--kinetic-bg" as string]: colors[2],
        ["--kinetic-size" as string]: `${size}vw`,
      }}
    >
      <div className="kinetic__aura" aria-hidden="true" />
      <div className="kinetic__grid" aria-hidden="true" />
      <div className="kinetic__text" role="img" aria-label={text || label} style={{ fontWeight: Number(weight) }}>
        {lines.map((line, lineIndex) => (
          <div
            key={`${line}-${lineIndex}`}
            ref={(node) => {
              lineRefs.current[lineIndex] = node;
            }}
            className="kinetic__line"
            aria-hidden="true"
          >
            {Array.from(line).map((character, characterIndex) => (
              <span key={`${character}-${characterIndex}`} className="kinetic__letter">
                <span className="kinetic__glyph" data-letter={character}>
                  {character === " " ? "\u00a0" : character}
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="kinetic__caption" aria-hidden="true">
        <span>{String(values.mode ?? "depth")}</span>
        <span>{text.length} chars</span>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
