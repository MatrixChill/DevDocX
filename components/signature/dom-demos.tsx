"use client";

import { useRef } from "react";
import type { SignatureValues } from "@/lib/signature-lab";

type Common = {
  values: SignatureValues;
  colors: [string, string, string];
  playing: boolean;
  label: string;
};

type PointerVars = {
  "--sig-rx"?: string;
  "--sig-ry"?: string;
  "--sig-mx"?: string;
  "--sig-my"?: string;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function useTilt(ref: React.RefObject<HTMLDivElement | null>, strength: number) {
  return {
    onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const nx = clamp((event.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
      const ny = clamp((event.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
      const vars = node.style as CSSStyleDeclaration & PointerVars;
      vars.setProperty("--sig-rx", `${(0.5 - ny) * strength}deg`);
      vars.setProperty("--sig-ry", `${(nx - 0.5) * strength}deg`);
      vars.setProperty("--sig-mx", `${nx * 100}%`);
      vars.setProperty("--sig-my", `${ny * 100}%`);
    },
    onPointerLeave() {
      const node = ref.current;
      if (!node) return;
      const vars = node.style as CSSStyleDeclaration & PointerVars;
      vars.setProperty("--sig-rx", "0deg");
      vars.setProperty("--sig-ry", "0deg");
      vars.setProperty("--sig-mx", "50%");
      vars.setProperty("--sig-my", "40%");
    },
  };
}

/**
 * A holographic collectible card. Every layer moves at a different depth while
 * a conic foil, scanlines and a moving glare sit above the artwork. It is DOM
 * and CSS on purpose: typography stays selectable and the card is cheap.
 */
export function HologramCard({ values, colors, playing, label }: Common) {
  const ref = useRef<HTMLDivElement>(null);
  const tilt = useTilt(ref, Number(values.tilt ?? 16));
  const title = String(values.title ?? "NOCTURNE").slice(0, 18) || "NOCTURNE";
  const foil = Number(values.foil ?? 1);
  const scan = Number(values.scan ?? 0.55);

  return (
    <>
      <div
        ref={ref}
        className={`sig-holo${playing ? " is-playing" : ""}`}
        style={
          {
            "--sig-a": colors[0],
            "--sig-b": colors[1],
            "--sig-bg": colors[2],
            "--sig-foil": foil,
            "--sig-scan": scan,
          } as React.CSSProperties
        }
        {...tilt}
        aria-hidden="true"
      >
        <div className="sig-holo__card">
          <span className="sig-holo__foil" />
          <span className="sig-holo__lines" />
          <span className="sig-holo__glare" />
          <span className="sig-holo__chip" />
          <span className="sig-holo__orbit sig-holo__orbit--a" />
          <span className="sig-holo__orbit sig-holo__orbit--b" />
          <div className="sig-holo__copy">
            <p className="sig-holo__kicker">SIGNATURE / 01</p>
            <p className="sig-holo__name">{title}</p>
            <p className="sig-holo__meta">Holographic foil · limited</p>
          </div>
          <span className="sig-holo__serial">DX–{String(title.length).padStart(2, "0")}</span>
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </>
  );
}

/**
 * Extruded 3D lettering built from stacked copies, not a texture. The pointer
 * turns the whole block and the letters drift at slightly different speeds.
 */
export function Kinetic3D({ values, colors, playing, label }: Common) {
  const ref = useRef<HTMLDivElement>(null);
  const tilt = useTilt(ref, Number(values.tilt ?? 22));
  const text = String(values.title ?? "DEV").slice(0, 8).toUpperCase() || "DEV";
  const depth = Number(values.depth ?? 5);
  const letters = [...text];

  return (
    <>
      <div
        ref={ref}
        className={`sig-k3d${playing ? " is-playing" : ""}`}
        style={
          {
            "--sig-a": colors[0],
            "--sig-b": colors[1],
            "--sig-bg": colors[2],
            "--sig-depth": Math.round(depth),
            "--sig-speed": Number(values.speed ?? 0.8),
          } as React.CSSProperties
        }
        {...tilt}
        aria-hidden="true"
      >
        <div className="sig-k3d__scene">
          <div className="sig-k3d__word">
            {letters.map((letter, index) => (
              <span
                className="sig-k3d__letter"
                key={`${letter}-${index}`}
                style={{ "--sig-letter": index } as React.CSSProperties}
              >
                <span className="sig-k3d__face">{letter === " " ? "\u00a0" : letter}</span>
                {Array.from({ length: 5 }, (_, layer) => (
                  <span
                    className="sig-k3d__slice"
                    key={layer}
                    style={{ "--sig-slice": layer + 1 } as React.CSSProperties}
                  >
                    {letter === " " ? "\u00a0" : letter}
                  </span>
                ))}
              </span>
            ))}
          </div>
          <span className="sig-k3d__shadow" />
          <span className="sig-k3d__line" />
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </>
  );
}

const GEOMETRY = {
  hex: ["M120 26 L198 70 L198 170 L120 214 L42 170 L42 70 Z", "M120 62 L166 88 L166 152 L120 178 L74 152 L74 88 Z"],
  orbit: ["M120 34 C176 34 212 72 212 120 C212 168 176 206 120 206 C64 206 28 168 28 120 C28 72 64 34 120 34 Z", "M74 120 C74 88 96 64 120 64 C144 64 166 88 166 120 C166 152 144 176 120 176 C96 176 74 152 74 120 Z"],
  bolt: ["M132 28 L58 126 L108 126 L92 212 L174 104 L122 104 Z", "M122 74 L98 112 L124 112 L112 162 L146 116 L120 116 Z"],
} as const;

/**
 * A logo reveal: the mark draws itself, the shards settle and a slow light
 * sweeps the gradient. Geometry is a parameter, so this is a real mark builder
 * rather than one fixed ornament.
 */
export function LogoReveal({ values, colors, playing, label }: Common) {
  const ref = useRef<HTMLDivElement>(null);
  const geometry = String(values.geometry ?? "hex") as keyof typeof GEOMETRY;
  const paths = GEOMETRY[geometry] ?? GEOMETRY.hex;
  const marks = String(values.title ?? "DX").slice(0, 3).toUpperCase() || "DX";
  const glow = Number(values.glow ?? 1.1);
  const speed = Number(values.speed ?? 0.8);
  const tilt = useTilt(ref, 10);

  return (
    <>
      <div
        ref={ref}
        className={`sig-logo${playing ? " is-playing" : ""}`}
        style={
          {
            "--sig-a": colors[0],
            "--sig-b": colors[1],
            "--sig-bg": colors[2],
            "--sig-glow": glow,
            "--sig-speed": `${Math.max(0.4, 2.4 - speed)}s`,
          } as React.CSSProperties
        }
        {...tilt}
        aria-hidden="true"
      >
        <div className="sig-logo__scene">
          <svg viewBox="0 0 240 240" className="sig-logo__svg" role="presentation">
            <defs>
              <linearGradient id="sig-logo-stroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={colors[0]} />
                <stop offset="55%" stopColor={colors[1]} />
                <stop offset="100%" stopColor={colors[0]} />
              </linearGradient>
              <radialGradient id="sig-logo-fill" cx="50%" cy="40%" r="62%">
                <stop offset="0%" stopColor={colors[0]} stopOpacity="0.28" />
                <stop offset="100%" stopColor={colors[2]} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="120" cy="120" r="104" fill="url(#sig-logo-fill)" />
            {paths.map((path, index) => (
              <path
                key={path}
                d={path}
                fill="none"
                stroke="url(#sig-logo-stroke)"
                strokeWidth={index === 0 ? 2.2 : 1.1}
                strokeLinecap="round"
                className="sig-logo__path"
                style={{ "--sig-path": index } as React.CSSProperties}
              />
            ))}
            <circle cx="120" cy="120" r="3" fill={colors[0]} className="sig-logo__core" />
          </svg>
          <span className="sig-logo__mark">{marks}</span>
          {Array.from({ length: 14 }, (_, index) => (
            <span
              key={index}
              className="sig-logo__shard"
              style={
                {
                  "--sig-shard": index,
                  "--sig-angle": `${index * 25.7}deg`,
                  "--sig-radius": `${78 + (index % 4) * 18}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </>
  );
}
