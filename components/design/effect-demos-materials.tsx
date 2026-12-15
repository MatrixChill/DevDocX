"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/**
 * Material and texture demonstrations.
 *
 * Each one is a DevDocX recreation of a technique, not a copy of an upstream
 * component: gooey filtering, moiré interference, halftone dots, caustics,
 * click ripples, an isometric scene, a perspective wave grid, a morphing
 * surface, prism dispersion and an ASCII renderer. Motion stops under
 * `prefers-reduced-motion`; canvases pause when the tab is hidden.
 */

function accentOf(element: Element) {
  const value = getComputedStyle(element).getPropertyValue("--accent").trim();
  return value || "#9ae66e";
}

function rgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) return [154, 230, 110];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/* ------------------------------------------------------------------- gooey */

export function GooeyDemo() {
  const filterId = useId().replace(/:/g, "");
  const [point, setPoint] = useState({ x: 0, y: 0 });

  return (
    <div
      className="ddx-demo ddx-demo-gooey"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPoint({
          x: Math.max(-14, Math.min(14, (event.clientX - (rect.left + rect.width / 2)) * 0.12)),
          y: Math.max(-10, Math.min(10, (event.clientY - (rect.top + rect.height / 2)) * 0.12)),
        });
      }}
      onPointerLeave={() => setPoint({ x: 0, y: 0 })}
    >
      <svg width="0" height="0" aria-hidden="true" className="ddx-filter-defs">
        <filter id={filterId}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
          />
        </filter>
      </svg>
      <div className="ddx-goo" style={{ filter: `url(#${filterId})`, transform: `translate(${point.x}px, ${point.y}px)` }} aria-hidden="true">
        <span className="ddx-goo__blob a" />
        <span className="ddx-goo__blob b" />
        <span className="ddx-goo__blob c" />
        <span className="ddx-goo__blob d" />
      </div>
      <span className="ddx-demo-label">gooey · feGaussianBlur + alpha</span>
      <span className="sr-only">Four blobs merged by an SVG gooey filter; they drift with the pointer.</span>
    </div>
  );
}

/* ------------------------------------------------------------------- moiré */

export function MoireDemo() {
  return (
    <div className="ddx-demo ddx-demo-moire">
      <span className="ddx-moire__layer a" aria-hidden="true" />
      <span className="ddx-moire__layer b" aria-hidden="true" />
      <span className="ddx-moire__core" aria-hidden="true" />
      <span className="ddx-demo-label">moiré · duas grelhas em rotação</span>
      <span className="sr-only">Two line grids rotating in opposite directions produce an interference pattern.</span>
    </div>
  );
}

/* ----------------------------------------------------------------- halftone */

export function HalftoneDemo() {
  return (
    <div className="ddx-demo ddx-demo-halftone">
      <span className="ddx-halftone__shape" aria-hidden="true" />
      <span className="ddx-halftone__dots" aria-hidden="true" />
      <span className="ddx-demo-label">halftone · máscara de pontos</span>
      <span className="sr-only">A dot matrix mask over a gradient shape, like a printed halftone.</span>
    </div>
  );
}

/* ----------------------------------------------------------------- caustics */

export function CausticsDemo() {
  return (
    <div className="ddx-demo ddx-demo-caustics">
      <span className="ddx-caustics__pool" aria-hidden="true" />
      <span className="ddx-caustics__beam a" aria-hidden="true" />
      <span className="ddx-caustics__beam b" aria-hidden="true" />
      <span className="ddx-caustics__beam c" aria-hidden="true" />
      <span className="ddx-demo-label">caustics · blend + gradientes em movimento</span>
      <span className="sr-only">Light patterns projected through moving water, drawn with gradients and blending.</span>
    </div>
  );
}

/* ------------------------------------------------------------------- ripple */

/* ------------------------------------------------------------------- depth */

/**
 * Three layers at different distances follow the pointer at different speeds.
 * It shows depth with parallax, not the card tilt used by the glass-cards
 * entry: the earlier duplicate made two different effects look identical.
 */
export function DepthDemo() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  return (
    <div
      className="ddx-demo ddx-demo-depth"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setOffset({
          x: (event.clientX - rect.left) / rect.width - 0.5,
          y: (event.clientY - rect.top) / rect.height - 0.5,
        });
      }}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
    >
      <span className="ddx-depth__grid" aria-hidden="true" />
      <span
        className="ddx-depth__layer back"
        aria-hidden="true"
        style={{ transform: `translate3d(${offset.x * -14}px, ${offset.y * -10}px, 0)` }}
      />
      <span
        className="ddx-depth__layer mid"
        aria-hidden="true"
        style={{ transform: `translate3d(${offset.x * -30}px, ${offset.y * -20}px, 0)` }}
      />
      <span
        className="ddx-depth__layer front"
        aria-hidden="true"
        style={{ transform: `translate3d(${offset.x * -52}px, ${offset.y * -34}px, 0)` }}
      />
      <span className="ddx-demo-label">profundidade · camadas em parallax</span>
      <span className="sr-only">Three layers move at different speeds with the pointer, which shows depth.</span>
    </div>
  );
}

type Ripple = { id: number; x: number; y: number };

export function RippleDemo() {
  const { locale } = useI18n();
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const counter = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending) window.clearTimeout(timer);
    };
  }, []);

  return (
    <div
      className="ddx-demo ddx-demo-ripple"
      onPointerDown={(event) => {
        // The card is wrapped in a Link: testing the ripple must not navigate.
        event.preventDefault();
        event.stopPropagation();
        const rect = event.currentTarget.getBoundingClientRect();
        const id = (counter.current += 1);
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        setRipples((current) => [...current.slice(-5), { id, x, y }]);
        const timer = window.setTimeout(() => {
          setRipples((current) => current.filter((ripple) => ripple.id !== id));
        }, 1400);
        timers.current.push(timer);
      }}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      {ripples.map((ripple) => (
        <span key={ripple.id} className="ddx-ripple__ring" style={{ left: `${ripple.x}%`, top: `${ripple.y}%` }} aria-hidden="true" />
      ))}
      <span className="ddx-ripple__surface" aria-hidden="true" />
      <span className="ddx-ripple__hint">{locale === "en" ? "click to see the effect" : "clica para ver o efeito"}</span>
      <span className="ddx-demo-label">ripple · anéis a partir do ponteiro</span>
      <span className="sr-only">Each click emits concentric rings from the pointer position.</span>
    </div>
  );
}

/* --------------------------------------------------------------- isometric */

export function IsometricDemo() {
  return (
    <div className="ddx-demo ddx-demo-iso">
      <div className="ddx-iso" aria-hidden="true">
        <span className="ddx-iso__floor" />
        <span className="ddx-iso__block a" />
        <span className="ddx-iso__block b" />
        <span className="ddx-iso__block c" />
        <span className="ddx-iso__scan" />
      </div>
      <span className="ddx-demo-label">isometric · grelha axonométrica</span>
      <span className="sr-only">An isometric grid with three extruded blocks and a moving scan line.</span>
    </div>
  );
}

/* --------------------------------------------------------------- wave grid */

export function WaveGridDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0.5, y: 0.5, active: false };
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
    };

    const paint = (animate: boolean) => {
      context.clearRect(0, 0, width, height);
      const [r, g, b] = rgb(accent);
      const columns = 30;
      const rows = 16;
      const horizon = height * 0.32;

      for (let row = rows - 1; row >= 0; row -= 1) {
        const depth = (row + 1) / rows;
        const y = horizon + Math.pow(depth, 1.7) * (height - horizon) * 0.88;
        const spread = Math.pow(depth, 1.5);
        const wave = Math.sin(depth * 7 - time * 0.045) * 10 * depth;
        const boost = pointer.active
          ? Math.max(0, 1 - Math.abs(pointer.y - depth)) * 14
          : 0;

        for (let column = 0; column <= columns; column += 1) {
          const t = column / columns - 0.5;
          const x = width / 2 + t * width * spread * 0.96;
          const size = 0.7 + depth * 2.4;
          const alpha = 0.12 + depth * 0.5;
          context.fillStyle = `rgba(${r},${g},${b},${alpha})`;
          context.beginPath();
          context.arc(x, y + wave + boost, size, 0, Math.PI * 2);
          context.fill();
        }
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
      pointer.x = (event.clientX - rect.left) / rect.width;
      pointer.y = (event.clientY - rect.top) / rect.height;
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
    <div className="ddx-demo ddx-demo-wave-grid">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="sr-only">A perspective dot grid whose rows rise into a wave, with the pointer lifting the nearest row.</span>
    </div>
  );
}

/* -------------------------------------------------------------------- morph */

export function MorphDemo() {
  return (
    <div className="ddx-demo ddx-demo-morph">
      <span className="ddx-morph__blob" aria-hidden="true" />
      <span className="ddx-morph__ring" aria-hidden="true" />
      <span className="ddx-morph__core" aria-hidden="true" />
      <span className="ddx-demo-label">morph · border-radius animado</span>
      <span className="sr-only">An organic surface whose border radius cycles between four shapes.</span>
    </div>
  );
}

/* -------------------------------------------------------------------- prism */

export function PrismDemo() {
  return (
    <div className="ddx-demo ddx-demo-prism">
      <span className="ddx-prism__beam" aria-hidden="true" />
      <span className="ddx-prism__glass" aria-hidden="true" />
      <span className="ddx-prism__spectrum" aria-hidden="true" />
      <span className="ddx-demo-label">prism · dispersão cromática</span>
      <span className="sr-only">White light entering a glass prism and leaving as a spectrum.</span>
    </div>
  );
}

/* -------------------------------------------------------------------- ascii */

export function AsciiDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const source = document.createElement("canvas");
    const sourceContext = source.getContext("2d", { willReadFrequently: true });
    if (!sourceContext) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let time = 0;
    let accent = accentOf(canvas);
    let cells: { x: number; y: number; value: number }[] = [];
    const glyphs = [" ", ".", ":", "-", "=", "+", "*", "#", "%", "@"];

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      accent = accentOf(canvas);

      const cell = 9;
      const cols = Math.max(8, Math.floor(width / cell));
      const rows = Math.max(6, Math.floor(height / cell));
      source.width = cols;
      source.height = rows;
      sourceContext.clearRect(0, 0, cols, rows);
      sourceContext.fillStyle = "#fff";
      sourceContext.textAlign = "center";
      sourceContext.textBaseline = "middle";
      const size = Math.min(rows * 0.82, cols * 0.22);
      sourceContext.font = `700 ${size}px ui-sans-serif, system-ui, sans-serif`;
      sourceContext.fillText("DEVDOCX", cols / 2, rows / 2);

      const data = sourceContext.getImageData(0, 0, cols, rows).data;
      cells = [];
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const alpha = data[(row * cols + col) * 4 + 3] ?? 0;
          if (alpha < 24) continue;
          cells.push({ x: col * cell + cell / 2, y: row * cell + cell / 2, value: alpha / 255 });
        }
      }
    };

    const paint = (animate: boolean) => {
      context.clearRect(0, 0, width, height);
      const [r, g, b] = rgb(accent);
      context.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
      context.textAlign = "center";
      context.textBaseline = "middle";
      const scan = animate ? ((time * 0.01) % 1.4) - 0.2 : 0.5;

      for (const cell of cells) {
        const distance = Math.abs(cell.y / Math.max(1, height) - scan);
        const glow = Math.max(0, 1 - distance * 2.6);
        const level = glyphs[Math.min(glyphs.length - 1, Math.round((cell.value * 0.6 + glow * 0.4) * (glyphs.length - 1)))] ?? "#";
        context.fillStyle = `rgba(${r},${g},${b},${0.2 + cell.value * 0.55 + glow * 0.35})`;
        context.fillText(level, cell.x, cell.y);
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

    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduced) frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", visibility);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-ascii">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="sr-only">The word DEVDOCX rendered as ASCII characters, with a moving scan highlight.</span>
    </div>
  );
}
