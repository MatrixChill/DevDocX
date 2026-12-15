/**
 * Typed parameters for the interactive demonstrations.
 *
 * A control exists only when a rule in `designlab.css` actually reads the
 * variable it writes. The palette is the exception: every demo that uses
 * `var(--accent)` inherits it, and demos that do not are not offered a colour
 * control they would ignore.
 *
 * The same values produce the CSS snippet, the saved preset and the generated
 * prompt, so the three never disagree.
 */
import type { ComponentDemo } from "@/lib/components";
import { DEMO_PALETTE_BY_ID, DEMO_PALETTES, type DemoPaletteId } from "@/lib/library";

export type DemoLabValues = {
  palette: DemoPaletteId;
  speed: number;
  glow: number;
  blur: number;
  scale: number;
};

export type DemoLabControl = "palette" | "speed" | "glow" | "blur" | "scale";

export const DEFAULT_LAB_VALUES: DemoLabValues = {
  palette: "matrix",
  speed: 1,
  glow: 1,
  blur: 12,
  scale: 1,
};

export const LAB_RANGES = {
  speed: { min: 0.25, max: 3, step: 0.25, unit: "×" },
  glow: { min: 0.2, max: 1.6, step: 0.1, unit: "" },
  blur: { min: 0, max: 30, step: 1, unit: " px" },
  scale: { min: 0.6, max: 1.6, step: 0.05, unit: "×" },
} as const;

/** Demos whose animation-duration is multiplied by `--ddx-speed`. */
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
];

/** Demos whose blur radius reads `--ddx-blur`. */
const BLUR_DEMOS: readonly ComponentDemo[] = ["glass", "refraction"];

/** Demos with a central object that reads `--ddx-scale`. */
const SCALE_DEMOS: readonly ComponentDemo[] = ["orb", "tilt", "magnetic", "dock"];

/**
 * CSS-animated demos where a global pause is honest. Canvas loops, stateful
 * controls and comparison sliders are excluded: a pause button that does not
 * pause them would be a lie.
 */
export const TIME_BASED_DEMOS: readonly ComponentDemo[] = [
  "aurora",
  "beams",
  "grid",
  "marquee",
  "orb",
  "particles",
  "border",
  "orbit",
  "shimmer",
  "liquid-metal",
  "kinetic",
];

export function labControls(kind: ComponentDemo): DemoLabControl[] {
  const controls: DemoLabControl[] = ["palette"];
  if (SPEED_DEMOS.includes(kind)) controls.push("speed");
  if (GLOW_DEMOS.includes(kind)) controls.push("glow");
  if (BLUR_DEMOS.includes(kind)) controls.push("blur");
  if (SCALE_DEMOS.includes(kind)) controls.push("scale");
  return controls;
}

export function supportsTransport(kind: ComponentDemo) {
  return TIME_BASED_DEMOS.includes(kind);
}

function clamp(value: number, range: { min: number; max: number }, fallback: number) {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(range.max, Math.max(range.min, value));
}

/** Keeps a stored or hand-edited preset valid, and removes unsupported fields. */
export function clampLab(kind: ComponentDemo, input: Partial<DemoLabValues>): DemoLabValues {
  const controls = labControls(kind);
  const palette = DEMO_PALETTE_BY_ID.has(input.palette as DemoPaletteId)
    ? (input.palette as DemoPaletteId)
    : DEFAULT_LAB_VALUES.palette;
  return {
    palette,
    speed: controls.includes("speed") ? clamp(input.speed ?? 1, LAB_RANGES.speed, 1) : 1,
    glow: controls.includes("glow") ? clamp(input.glow ?? 1, LAB_RANGES.glow, 1) : 1,
    blur: controls.includes("blur") ? clamp(input.blur ?? 12, LAB_RANGES.blur, 12) : 12,
    scale: controls.includes("scale") ? clamp(input.scale ?? 1, LAB_RANGES.scale, 1) : 1,
  };
}

export function paletteFor(id: DemoPaletteId) {
  return DEMO_PALETTE_BY_ID.get(id) ?? DEMO_PALETTES[0];
}

/** React style object with the same custom properties the snippet exports. */
export function labStyle(kind: ComponentDemo, values: DemoLabValues): Record<string, string> {
  const palette = paletteFor(values.palette);
  const controls = labControls(kind);
  const style: Record<string, string> = {
    "--accent": palette.accent,
    "--accent-ink": palette.ink,
  };
  if (controls.includes("speed")) style["--ddx-speed"] = String(values.speed);
  if (controls.includes("glow")) style["--ddx-glow"] = String(values.glow);
  if (controls.includes("blur")) style["--ddx-blur"] = String(values.blur);
  if (controls.includes("scale")) style["--ddx-scale"] = String(values.scale);
  return style;
}

/** The CSS a person can paste into their own project. */
export function labCss(kind: ComponentDemo, values: DemoLabValues): string {
  const palette = paletteFor(values.palette);
  const controls = labControls(kind);
  const lines = [`--accent: ${palette.accent};`, `--accent-ink: ${palette.ink};`];
  if (controls.includes("speed")) lines.push(`--ddx-speed: ${values.speed};`);
  if (controls.includes("glow")) lines.push(`--ddx-glow: ${values.glow};`);
  if (controls.includes("blur")) lines.push(`--ddx-blur: ${values.blur};`);
  if (controls.includes("scale")) lines.push(`--ddx-scale: ${values.scale};`);
  return `.demo {\n  ${lines.join("\n  ")}\n}`;
}

export function labSummary(kind: ComponentDemo, values: DemoLabValues, locale: "pt" | "en") {
  const palette = paletteFor(values.palette);
  const controls = labControls(kind);
  const parts: string[] = [locale === "pt" ? `paleta ${palette.pt}` : `${palette.en} palette`];
  if (controls.includes("speed")) parts.push(`${locale === "pt" ? "velocidade" : "speed"} ${values.speed}×`);
  if (controls.includes("glow")) parts.push(`${locale === "pt" ? "intensidade" : "intensity"} ${Math.round(values.glow * 100)}%`);
  if (controls.includes("blur")) parts.push(`blur ${values.blur}px`);
  if (controls.includes("scale")) parts.push(`${locale === "pt" ? "escala" : "scale"} ${values.scale}×`);
  return parts.join(" · ");
}

const DEMO_IMPLEMENTATION: Record<string, { pt: string; en: string }> = {
  text: {
    pt: "Tipografia com entrada em stagger: cada letra ou palavra anima com um atraso calculado, e o texto completo existe no DOM como nome acessível.",
    en: "Staggered typography: each letter or word animates with a computed delay, and the full text exists in the DOM as the accessible name.",
  },
  background: {
    pt: "Fundo decorativo em camadas, desenhado com gradientes, SVG ou um único contexto canvas/WebGL. Não transporta informação.",
    en: "A layered decorative background drawn with gradients, SVG or a single canvas/WebGL context. It carries no information.",
  },
  glass: {
    pt: "Uma superfície translúcida sobre conteúdo real: blur, saturação, aro com gradiente e um reflexo posicionado por variáveis CSS.",
    en: "A translucent surface over real content: blur, saturation, a gradient rim and a reflection positioned by CSS variables.",
  },
  orb: {
    pt: "Um orbe líquido: uma forma circular com blobs animados, gradientes que seguem a paleta e um brilho que acompanha o cursor. Não é vidro: não leva blur de fundo, cartões translúcidos nem aro de vidro.",
    en: "A liquid orb: a circular form with animated blobs, gradients that follow the palette and a highlight that tracks the pointer. It is not glass: no backdrop blur, no translucent cards and no glass rim.",
  },
  motion: {
    pt: "Movimento curto e reversível, com duração entre 120 e 480 ms, sem bloquear a leitura nem a interação.",
    en: "Short, reversible motion between 120 and 480 ms that never blocks reading or interaction.",
  },
};

function implementationFor(kind: ComponentDemo) {
  if (["typing", "reveal", "shimmer"].includes(kind)) return DEMO_IMPLEMENTATION.text!;
  if (["shader", "rain", "particles", "aurora", "beams", "spotlight", "grid", "noise"].includes(kind)) {
    return DEMO_IMPLEMENTATION.background!;
  }
  if (kind === "orb") return DEMO_IMPLEMENTATION.orb!;
  if (["glass", "refraction", "border"].includes(kind)) return DEMO_IMPLEMENTATION.glass!;
  return DEMO_IMPLEMENTATION.motion!;
}

/**
 * A prompt built from the current configuration. It names only parameters the
 * demo actually supports, and never claims a package that the demo uses.
 */
export function labPrompt({
  kind,
  name,
  values,
  locale,
  sourceUrl,
}: {
  kind: ComponentDemo;
  name: string;
  values: DemoLabValues;
  locale: "pt" | "en";
  sourceUrl?: string;
}) {
  const palette = paletteFor(values.palette);
  const controls = labControls(kind);
  const implementation = implementationFor(kind);
  const summary = labSummary(kind, values, locale);
  const css = labCss(kind, values);
  const parameterLines = [
    `- ${locale === "pt" ? "Paleta" : "Palette"}: ${locale === "pt" ? palette.pt : palette.en} (${palette.accent})`,
    controls.includes("speed") ? `- ${locale === "pt" ? "Velocidade" : "Speed"}: ${values.speed}×` : "",
    controls.includes("glow") ? `- ${locale === "pt" ? "Intensidade" : "Intensity"}: ${Math.round(values.glow * 100)}%` : "",
    controls.includes("blur") ? `- Blur: ${values.blur}px` : "",
    controls.includes("scale") ? `- ${locale === "pt" ? "Escala" : "Scale"}: ${values.scale}×` : "",
  ].filter(Boolean);

  if (locale === "pt") {
    return [
      `Implementa uma demonstração inspirada em ${name} com a configuração abaixo.`,
      ``,
      `Configuração: ${summary}.`,
      ``,
      `Parâmetros suportados:`,
      ...parameterLines,
      ``,
      `CSS de partida:`,
      "```css",
      css,
      "```",
      ``,
      `Implementação: ${implementation.pt}`,
      ``,
      `Requisitos:`,
      `- Usa apenas as variáveis acima; não inventes controlos que a demonstração não lê.`,
      `- Respeita prefers-reduced-motion: sem movimento, o resultado tem de continuar legível.`,
      `- Mantém contraste AA para texto sobre a paleta ${palette.pt} (${palette.accent}).`,
      `- Sem dependências externas para a técnica base; se adicionares uma, justifica e fixa a versão.`,
      sourceUrl ? `- Fonte de referência: ${sourceUrl}` : "",
      ``,
      `Critérios de aceitação:`,
      `- A demonstração corre a 60 fps numa máquina de gama média ou reduz a qualidade de forma explícita.`,
      `- Pausa fora do ecrã e quando a aba está oculta.`,
      `- O texto e a interação continuam acessíveis por teclado.`,
      `- Indica os ficheiros alterados e como testar localmente.`,
    ]
      .filter((line) => line !== "")
      .join("\n");
  }

  return [
    `Implement a demo inspired by ${name} with the configuration below.`,
    ``,
    `Configuration: ${summary}.`,
    ``,
    `Supported parameters:`,
    ...parameterLines,
    ``,
    `Starting CSS:`,
    "```css",
    css,
    "```",
    ``,
    `Implementation: ${implementation.en}`,
    ``,
    `Requirements:`,
    `- Use only the variables above; do not invent controls the demo does not read.`,
    `- Respect prefers-reduced-motion: with no motion, the result must remain readable.`,
    `- Keep AA contrast for text over the ${palette.en} palette (${palette.accent}).`,
    `- No external dependency for the base technique; if you add one, justify it and pin the version.`,
    sourceUrl ? `- Reference source: ${sourceUrl}` : "",
    ``,
    `Acceptance criteria:`,
    `- The demo runs at 60 fps on a mid-range machine or degrades quality explicitly.`,
    `- It pauses off-screen and when the tab is hidden.`,
    `- Text and interaction remain keyboard accessible.`,
    `- List the changed files and how to test locally.`,
  ]
    .filter((line) => line !== "")
    .join("\n");
}

/* --------------------------------------------------------------- presets */

export const PRESETS_KEY = "ddx-demo-presets-v1";

export type DemoPreset = {
  id: string;
  itemId: string;
  demo: ComponentDemo;
  name: string;
  values: DemoLabValues;
  createdAt: string;
};

type PresetFile = { version: 1; presets: DemoPreset[] };

const EMPTY_PRESETS: PresetFile = { version: 1, presets: [] };

function isPreset(value: unknown): value is DemoPreset {
  if (!value || typeof value !== "object") return false;
  const preset = value as Partial<DemoPreset>;
  return (
    typeof preset.id === "string" &&
    typeof preset.itemId === "string" &&
    typeof preset.demo === "string" &&
    typeof preset.name === "string" &&
    Boolean(preset.values) &&
    typeof preset.values?.palette === "string"
  );
}

export function readPresets(): DemoPreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<PresetFile>;
    if (parsed.version !== 1 || !Array.isArray(parsed.presets)) return [];
    return parsed.presets.filter(isPreset).slice(0, 60);
  } catch {
    return EMPTY_PRESETS.presets;
  }
}

function writePresets(presets: DemoPreset[]) {
  try {
    localStorage.setItem(PRESETS_KEY, JSON.stringify({ version: 1, presets: presets.slice(0, 60) }));
    window.dispatchEvent(new Event("ddx-presets-change"));
  } catch {
    /* private mode: the preset is not persisted, and the UI says so */
  }
}

export function savePreset(input: {
  itemId: string;
  demo: ComponentDemo;
  name: string;
  values: DemoLabValues;
}): DemoPreset[] {
  const preset: DemoPreset = {
    id: `preset-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    itemId: input.itemId,
    demo: input.demo,
    name: input.name.slice(0, 80) || "Preset",
    values: clampLab(input.demo, input.values),
    createdAt: new Date().toISOString(),
  };
  const next = [preset, ...readPresets()].slice(0, 60);
  writePresets(next);
  return next;
}

export function deletePreset(id: string): DemoPreset[] {
  const next = readPresets().filter((preset) => preset.id !== id);
  writePresets(next);
  return next;
}

export function presetsFor(presets: DemoPreset[], itemId: string) {
  return presets.filter((preset) => preset.itemId === itemId);
}

export function duplicatePreset(preset: DemoPreset, name: string): DemoPreset[] {
  return savePreset({
    itemId: preset.itemId,
    demo: preset.demo,
    name,
    values: { ...preset.values },
  });
}

export function paletteName(id: DemoPaletteId, locale: "pt" | "en") {
  const palette = paletteFor(id);
  return locale === "en" ? palette.en : palette.pt;
}
