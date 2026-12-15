/**
 * Interactive parameters for the Design Explorer demonstrations.
 *
 * A control is only offered when the demo's CSS reads the corresponding
 * variable, so moving a slider always changes something you can see. The
 * values are also the only state the "receita" exports: the snippet below is
 * exactly the CSS the stage applies, not a suggestion.
 */

import type { ComponentDemo } from "@/lib/components";

export type DemoParamValues = { speed: number; glow: number };

export const DEFAULT_PARAMS: DemoParamValues = { speed: 1, glow: 1 };

export const SPEED_RANGE = { min: 0.25, max: 3, step: 0.25 } as const;
export const GLOW_RANGE = { min: 0.2, max: 1.6, step: 0.1 } as const;

/** Demos whose animation-duration is multiplied by `--ddx-speed` in designlab.css. */
const SPEED_DEMOS: readonly ComponentDemo[] = [
  "aurora",
  "beams",
  "marquee",
  "particles",
  "border",
  "orb",
  "grid",
  "liquid-metal",
  "kinetic",
  "flow-field",
  "glass-cube",
  "moire",
  "halftone",
  "caustics",
  "isometric",
  "morph",
  "prism",
  "fluid-ink",
  "magnetic-field",
  "type-particles",
  "ferrofluid",
  "volumetric-light",
];

/** Demos with a decorative light layer whose opacity follows `--ddx-glow`. */
const GLOW_DEMOS: readonly ComponentDemo[] = [
  "aurora",
  "beams",
  "spotlight",
  "noise",
  "glass",
  "refraction",
  "orb",
  "liquid-metal",
  "glass-cube",
  "gooey",
  "halftone",
  "caustics",
  "ripple",
  "morph",
  "prism",
  "ferrofluid",
  "volumetric-light",
];

export function demoParams(kind: ComponentDemo) {
  return {
    speed: SPEED_DEMOS.includes(kind),
    glow: GLOW_DEMOS.includes(kind),
  };
}

function clamp(value: number, range: { min: number; max: number }, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(range.max, Math.max(range.min, value));
}

/** Keeps an exported recipe valid even if a stored or hand-edited value is out of range. */
export function clampParams(kind: ComponentDemo, input: Partial<DemoParamValues>): DemoParamValues {
  const enabled = demoParams(kind);
  return {
    speed: enabled.speed ? clamp(input.speed ?? 1, SPEED_RANGE, 1) : 1,
    glow: enabled.glow ? clamp(input.glow ?? 1, GLOW_RANGE, 1) : 1,
  };
}

/** The CSS the stage applies. Empty when the demo exposes no parameter. */
export function paramCss(kind: ComponentDemo, values: DemoParamValues): string {
  const enabled = demoParams(kind);
  const lines: string[] = [];
  if (enabled.speed) lines.push(`--ddx-speed: ${values.speed};`);
  if (enabled.glow) lines.push(`--ddx-glow: ${values.glow};`);
  if (lines.length === 0) return "";
  return `.ddx-stage {\n  ${lines.join("\n  ")}\n}`;
}

/** Plain-language reading of the current values, used in the exported recipe. */
export function paramSummary(kind: ComponentDemo, values: DemoParamValues): string {
  const enabled = demoParams(kind);
  const parts: string[] = [];
  if (enabled.speed) parts.push(`velocidade ${values.speed}×`);
  if (enabled.glow) parts.push(`intensidade ${Math.round(values.glow * 100)}%`);
  return parts.join(" · ");
}
