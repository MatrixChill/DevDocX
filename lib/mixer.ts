/**
 * Creative Mixer — a small, complete recipe editor.
 *
 * A recipe is plain data: six palettes, four realistic scenarios, and the
 * parameters that actually change what the stage draws. Everything exported
 * (prompt, CSS tokens, JSON) is generated from the same recipe, so the file a
 * visitor copies keeps exactly the values they chose.
 */

export type MixerScenario = "landing" | "portfolio" | "dashboard" | "ai";
export type MixerPaletteId = "nebula" | "aurora" | "signal" | "paper" | "matrix" | "cobalt";
export type MixerBackground = "gradient" | "aurora" | "mesh" | "none";
export type MixerMotion = "full" | "reduced" | "off";
export type MixerTypeFamily = "display" | "sans" | "mono";
export type MixerTexture = "none" | "grain" | "scan" | "halftone";
export type MixerKinetic = "still" | "rise" | "shimmer";

export type MixerRecipe = {
  version: 1;
  name: string;
  scenario: MixerScenario;
  palette: MixerPaletteId;
  headline: string;
  sub: string;
  background: MixerBackground;
  orb: { on: boolean; size: number; tone: "accent" | "cool" | "warm"; glow: number };
  aura: { on: boolean; intensity: number };
  particles: { on: boolean; density: number };
  glass: { blur: number; tint: number; border: number; radius: number };
  type: { family: MixerTypeFamily; scale: number; tracking: number };
  /** Surface material laid over the whole stage, with its own opacity. */
  texture: { type: MixerTexture; amount: number };
  /** How the headline enters and moves. Never runs with reduced motion. */
  kinetic: MixerKinetic;
  motion: MixerMotion;
};

export type MixerPalette = {
  id: MixerPaletteId;
  name: { pt: string; en: string };
  background: string;
  surface: string;
  accent: string;
  accentAlt: string;
  text: string;
  muted: string;
  line: string;
};

export const MIXER_PALETTES: MixerPalette[] = [
  {
    id: "nebula",
    name: { pt: "Nebulosa", en: "Nebula" },
    background: "#05070c",
    surface: "#0d1220",
    accent: "#7cf5c4",
    accentAlt: "#5967ff",
    text: "#eef2ff",
    muted: "#9aa6c4",
    line: "rgba(255,255,255,0.12)",
  },
  {
    id: "aurora",
    name: { pt: "Aurora", en: "Aurora" },
    background: "#070b10",
    surface: "#101a22",
    accent: "#5ef0d8",
    accentAlt: "#b36bff",
    text: "#f0fffb",
    muted: "#93b3b0",
    line: "rgba(255,255,255,0.14)",
  },
  {
    id: "signal",
    name: { pt: "Sinal", en: "Signal" },
    background: "#0a0908",
    surface: "#1a1712",
    accent: "#ffb457",
    accentAlt: "#ff5f7e",
    text: "#fff6ea",
    muted: "#bda894",
    line: "rgba(255,225,190,0.16)",
  },
  {
    id: "paper",
    name: { pt: "Papel", en: "Paper" },
    background: "#f6f4ee",
    surface: "#ffffff",
    accent: "#0f7c5f",
    accentAlt: "#2743d6",
    text: "#131413",
    muted: "#5a605c",
    line: "rgba(15,20,18,0.14)",
  },
  {
    id: "matrix",
    name: { pt: "Matrix", en: "Matrix" },
    background: "#030705",
    surface: "#07130c",
    accent: "#25f27a",
    accentAlt: "#b8ff59",
    text: "#e6ffee",
    muted: "#7fae92",
    line: "rgba(37,242,122,0.2)",
  },
  {
    // Cobalt and copper: a colder editorial palette, still legible on a dark
    // stage. The accent keeps a contrast ratio above 7:1 against its surface.
    id: "cobalt",
    name: { pt: "Cobalto", en: "Cobalt" },
    background: "#050811",
    surface: "#0b1424",
    accent: "#6ea8ff",
    accentAlt: "#ff8e6b",
    text: "#eef4ff",
    muted: "#93a4c4",
    line: "rgba(150,190,255,0.16)",
  },
];

export const MIXER_PALETTE_BY_ID = new Map(MIXER_PALETTES.map((palette) => [palette.id, palette]));

export const SCENARIO_LABELS: Record<MixerScenario, { pt: string; en: string }> = {
  landing: { pt: "Landing page", en: "Landing page" },
  portfolio: { pt: "Portfólio", en: "Portfolio" },
  dashboard: { pt: "Dashboard", en: "Dashboard" },
  ai: { pt: "Interface de IA", en: "AI interface" },
};

export const BACKGROUND_LABELS: Record<MixerBackground, { pt: string; en: string }> = {
  gradient: { pt: "Gradiente", en: "Gradient" },
  aurora: { pt: "Aurora", en: "Aurora" },
  mesh: { pt: "Malha", en: "Mesh" },
  none: { pt: "Liso", en: "Flat" },
};

export const TYPE_LABELS: Record<MixerTypeFamily, { pt: string; en: string }> = {
  display: { pt: "Display", en: "Display" },
  sans: { pt: "Sem serifa", en: "Sans" },
  mono: { pt: "Monoespaçada", en: "Mono" },
};

export const TEXTURE_LABELS: Record<MixerTexture, { pt: string; en: string }> = {
  none: { pt: "Liso", en: "Smooth" },
  grain: { pt: "Grão", en: "Grain" },
  scan: { pt: "Linhas de varrimento", en: "Scan lines" },
  halftone: { pt: "Meio-tom", en: "Halftone" },
};

export const KINETIC_LABELS: Record<MixerKinetic, { pt: string; en: string }> = {
  still: { pt: "Parado", en: "Still" },
  rise: { pt: "Entrada", en: "Rise" },
  shimmer: { pt: "Brilho", en: "Shimmer" },
};

export const MOTION_LABELS: Record<MixerMotion, { pt: string; en: string }> = {
  full: { pt: "Completo", en: "Full" },
  reduced: { pt: "Suave", en: "Soft" },
  off: { pt: "Parado", en: "Still" },
};

export function defaultRecipe(locale: "pt" | "en" = "pt"): MixerRecipe {
  return {
    version: 1,
    name: locale === "en" ? "Nebula landing" : "Nebulosa landing",
    scenario: "landing",
    palette: "nebula",
    headline: locale === "en" ? "Build with light, not noise." : "Constrói com luz, não com ruído.",
    sub:
      locale === "en"
        ? "A landing page with an orb, glass and type that follows the pointer."
        : "Uma landing page com orbe, vidro e tipografia que responde ao rato.",
    background: "aurora",
    orb: { on: true, size: 62, tone: "accent", glow: 70 },
    aura: { on: true, intensity: 55 },
    particles: { on: true, density: 40 },
    glass: { blur: 24, tint: 18, border: 40, radius: 22 },
    type: { family: "display", scale: 100, tracking: -3 },
    texture: { type: "grain", amount: 32 },
    kinetic: "rise",
    motion: "full",
  };
}

export const MIXER_PRESETS: { id: string; name: { pt: string; en: string }; recipe: MixerRecipe }[] = [
  {
    id: "nebula",
    name: { pt: "Nebulosa", en: "Nebula" },
    recipe: defaultRecipe(),
  },
  {
    id: "aurora-portfolio",
    name: { pt: "Portfólio aurora", en: "Aurora portfolio" },
    recipe: {
      ...defaultRecipe(),
      name: "Aurora portfolio",
      scenario: "portfolio",
      palette: "aurora",
      headline: "Trabalho que respira.",
      sub: "Portfólio editorial com vidro, aurora e grão fino.",
      background: "mesh",
      orb: { on: false, size: 48, tone: "cool", glow: 50 },
      aura: { on: true, intensity: 70 },
      particles: { on: false, density: 24 },
      glass: { blur: 18, tint: 24, border: 24, radius: 12 },
      type: { family: "display", scale: 112, tracking: -4 },
      texture: { type: "grain", amount: 20 },
      kinetic: "rise",
    },
  },
  {
    id: "signal-dashboard",
    name: { pt: "Dashboard sinal", en: "Signal dashboard" },
    recipe: {
      ...defaultRecipe(),
      name: "Signal dashboard",
      scenario: "dashboard",
      palette: "signal",
      headline: "Receita, latência e margem.",
      sub: "Um painel denso com números grandes e cartões de vidro.",
      background: "gradient",
      orb: { on: true, size: 34, tone: "warm", glow: 45 },
      aura: { on: false, intensity: 30 },
      particles: { on: false, density: 20 },
      glass: { blur: 12, tint: 30, border: 30, radius: 16 },
      type: { family: "mono", scale: 92, tracking: 0 },
      texture: { type: "scan", amount: 26 },
      kinetic: "still",
      motion: "reduced",
    },
  },
  {
    id: "cobalt-editorial",
    name: { pt: "Editorial cobalto", en: "Cobalt editorial" },
    recipe: {
      ...defaultRecipe(),
      name: "Cobalt editorial",
      scenario: "portfolio",
      palette: "cobalt",
      headline: "Tipo grande. Silêncio à volta.",
      sub: "Portfólio editorial com azul cobalto, cobre e vidro discreto.",
      background: "mesh",
      orb: { on: false, size: 40, tone: "cool", glow: 40 },
      aura: { on: true, intensity: 46 },
      particles: { on: false, density: 18 },
      glass: { blur: 20, tint: 16, border: 28, radius: 10 },
      type: { family: "display", scale: 118, tracking: -4 },
      texture: { type: "halftone", amount: 16 },
      kinetic: "rise",
      motion: "reduced",
    },
  },
  {
    id: "matrix-ai",
    name: { pt: "IA Matrix", en: "Matrix AI" },
    recipe: {
      ...defaultRecipe(),
      name: "Matrix AI",
      scenario: "ai",
      palette: "matrix",
      headline: "Agente pronto a responder.",
      sub: "Interface de IA com stream, orbe de estado e partículas de fundo.",
      background: "mesh",
      orb: { on: true, size: 70, tone: "accent", glow: 80 },
      aura: { on: true, intensity: 62 },
      particles: { on: true, density: 64 },
      glass: { blur: 28, tint: 14, border: 46, radius: 26 },
      type: { family: "sans", scale: 104, tracking: -2 },
      texture: { type: "scan", amount: 34 },
      kinetic: "shimmer",
    },
  },
  {
    id: "grain-cinema",
    name: { pt: "Cinema de grão", en: "Grain cinema" },
    recipe: {
      ...defaultRecipe(),
      name: "Grain cinema",
      scenario: "portfolio",
      palette: "signal",
      headline: "Luz quente, grão fino.",
      sub: "Um portfólio de cinema com grão de película e entrada de título.",
      background: "gradient",
      orb: { on: false, size: 44, tone: "warm", glow: 52 },
      aura: { on: true, intensity: 64 },
      particles: { on: false, density: 16 },
      glass: { blur: 14, tint: 22, border: 34, radius: 8 },
      type: { family: "display", scale: 116, tracking: -3 },
      texture: { type: "grain", amount: 46 },
      kinetic: "rise",
      motion: "reduced",
    },
  },
];

/** Apply a preset with its recipe name in the active interface language. */
export function presetRecipe(preset: (typeof MIXER_PRESETS)[number], locale: "pt" | "en"): MixerRecipe {
  return { ...preset.recipe, name: preset.name[locale] };
}

/** Smallest possible reading of "does this number make sense". */
export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(max, Math.max(min, Math.round(numeric)));
}

export function isPaletteId(value: string): value is MixerPaletteId {
  return MIXER_PALETTE_BY_ID.has(value as MixerPaletteId);
}

/** Colours and geometry that the stage and the exports share. */
export function mixerTokens(recipe: MixerRecipe): Record<string, string> {
  const palette = MIXER_PALETTE_BY_ID.get(recipe.palette) ?? MIXER_PALETTES[0]!;
  // Real font stacks, never app-only custom properties: exported CSS must work
  // in a standalone file where --font-* variables are not defined.
  const family =
    recipe.type.family === "mono"
      ? "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
      : recipe.type.family === "sans"
        ? "'Inter Tight', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
        : "'Space Grotesk', 'Inter Tight', ui-sans-serif, system-ui, sans-serif";
  return {
    "--mx-bg": palette.background,
    "--mx-surface": palette.surface,
    "--mx-accent": palette.accent,
    "--mx-accent-alt": palette.accentAlt,
    "--mx-text": palette.text,
    "--mx-muted": palette.muted,
    "--mx-line": palette.line,
    "--mx-orb-size": `${recipe.orb.size}%`,
    "--mx-orb-glow": `${recipe.orb.glow}%`,
    "--mx-aura": String(recipe.aura.intensity / 100),
    "--mx-particles": String(recipe.particles.density / 100),
    "--mx-glass-blur": `${recipe.glass.blur}px`,
    "--mx-glass-tint": String(recipe.glass.tint / 100),
    "--mx-glass-border": String(recipe.glass.border / 100),
    "--mx-radius": `${recipe.glass.radius}px`,
    "--mx-type-scale": String(recipe.type.scale / 100),
    "--mx-tracking": `${recipe.type.tracking / 100}em`,
    "--mx-type-family": family,
    "--mx-texture": String(recipe.texture.amount / 100),
  };
}

const slug = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "mixer-recipe";

export function mixerFilename(recipe: MixerRecipe, extension: string): string {
  return `devdocx-mixer-${slug(recipe.name)}.${extension}`;
}

export function buildMixerTokensCss(recipe: MixerRecipe): string {
  const tokens = mixerTokens(recipe);
  const lines = [
    `/* DevDocX Creative Mixer — ${recipe.name}`,
    `   Scenario: ${recipe.scenario} · Palette: ${recipe.palette} · Motion: ${recipe.motion}`,
    "   Values are the ones chosen in the mixer; none are rounded. */",
    ":root {",
  ];
  for (const [key, value] of Object.entries(tokens)) {
    lines.push(`  ${key}: ${value};`);
  }
  lines.push("}", "");
  lines.push(`/* Suggested surface: border-radius ${recipe.glass.radius}px, blur ${recipe.glass.blur}px. */`);
  lines.push(
    `/* Material overlay: ${recipe.texture.type} at ${recipe.texture.amount}% opacity, placed over the stage with pointer-events: none. */`,
  );
  lines.push(`/* Headline motion: ${recipe.kinetic}; stop it under prefers-reduced-motion. */`);
  return lines.join("\n");
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * A complete, self-contained recipe: one HTML file with the stage, the tokens
 * and the material. No script, no external font, no image request. The visitor
 * can open it offline and see the composition they built, then move the CSS
 * into a real project.
 */
/** Same deterministic dot field as the stage: a recipe always exports the same picture. */
function htmlParticles(density: number): string {
  const count = Math.max(0, Math.min(56, Math.round(density * 0.56)));
  return Array.from({ length: count }, (_, index) => {
    const x = ((index * 37) % 97) + 1.5;
    const y = ((index * 61) % 93) + 2;
    const size = 1 + ((index * 7) % 3);
    const delay = ((index * 13) % 40) / 10;
    return `<i style="left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:${delay}s"></i>`;
  }).join("");
}

/** The four stage layouts, copied from the live component with the same copy. */
function htmlStageContent(recipe: MixerRecipe, en: boolean): string {
  const headline = `<h1>${escapeHtml(recipe.headline)}</h1>`;
  const sub = `<p class="sub">${escapeHtml(recipe.sub)}</p>`;
  const kicker = `<p class="kicker">${escapeHtml(SCENARIO_LABELS[recipe.scenario][en ? "en" : "pt"])} · DevDocX</p>`;

  if (recipe.scenario === "portfolio") {
    return `<div class="portfolio">
          <header>${kicker}${headline}${sub}</header>
          <div class="works">
            ${([
              [en ? "Identity" : "Identidade", "Brand"],
              [en ? "Editorial" : "Editorial", "Web"],
              [en ? "Motion" : "Movimento", "3D"],
            ] as [string, string][])
              .map(
                ([name, tag]) =>
                  `<article><div class="frame" aria-hidden="true"></div><p>${escapeHtml(name)}</p><span>${tag}</span></article>`,
              )
              .join("")}
          </div>
        </div>`;
  }

  if (recipe.scenario === "dashboard") {
    const metrics: [string, string, string][] = [
      [en ? "Revenue" : "Receita", "€128k", "+12%"],
      [en ? "Latency" : "Latência", "38 ms", "−8%"],
      [en ? "Margin" : "Margem", "61%", "+3%"],
    ];
    return `<div class="dash">
          <header>${headline}${sub}</header>
          <div class="metrics">
            ${metrics
              .map(
                ([label, value, delta]) =>
                  `<div><span>${escapeHtml(label)}</span><strong>${value}</strong><em>${delta}</em></div>`,
              )
              .join("")}
          </div>
          <div class="dash-body">
            <div class="chart" aria-hidden="true">${[40, 62, 48, 75, 58, 88, 70, 96]
              .map((height) => `<i style="height:${height}%"></i>`)
              .join("")}</div>
            <ul>${(en
              ? ["Deploy finished in 42 s", "Cache hit ratio 94%", "New key created"]
              : ["Deploy terminou em 42 s", "Cache acertou 94%", "Nova chave criada"]
            )
              .map((event) => `<li>${escapeHtml(event)}</li>`)
              .join("")}</ul>
          </div>
        </div>`;
  }

  if (recipe.scenario === "ai") {
    return `<div class="ai">
          <header><i aria-hidden="true"></i>${en ? "Agent online" : "Agente online"}</header>
          <div class="thread">
            <p class="bubble user">${en ? "Build a landing for my studio" : "Constrói uma landing para o meu estúdio"}</p>
            <p class="bubble">${escapeHtml(recipe.headline)} ${escapeHtml(recipe.sub)}</p>
          </div>
          <div class="composer">${en ? "Ask or drop a file…" : "Pergunta ou larga um ficheiro…"}</div>
        </div>`;
  }

  return `<div class="landing">
          <div class="copy">
            ${kicker}${headline}${sub}
            <div class="actions">
              <span class="button">${en ? "Start free" : "Começar grátis"} →</span>
              <span class="button ghost">${en ? "See the demo" : "Ver a demo"}</span>
            </div>
            <p class="proof"><span class="avatars" aria-hidden="true"><i></i><i></i><i></i></span>${en ? "Used by 1 240 teams this week" : "Usado por 1 240 equipas esta semana"}</p>
          </div>
          <div class="glass">
            <div><span>${en ? "Latency" : "Latência"}</span><strong>42 ms</strong></div>
            <div class="spark" aria-hidden="true">${[28, 44, 36, 58, 50, 72, 64, 88]
              .map((height) => `<i style="height:${height}%"></i>`)
              .join("")}</div>
            <div class="muted"><span>${en ? "Uptime" : "Disponibilidade"}</span><strong>99.98%</strong></div>
          </div>
        </div>`;
}

export function buildMixerHtml(recipe: MixerRecipe, locale: "pt" | "en" = "pt"): string {
  const en = locale === "en";
  const tokens = mixerTokens(recipe);
  // The app tokens point at next/font variables that do not exist in a
  // standalone file, so the recipe names a real system stack instead.
  const family =
    recipe.type.family === "mono"
      ? "ui-monospace, SFMono-Regular, Menlo, monospace"
      : "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
  const tokenLines = Object.entries({ ...tokens, "--mx-type-family": family })
    .map(([key, value]) => `      ${key}: ${value};`)
    .join("\n");
  const texture = recipe.texture.type;
  const textureCss =
    texture === "grain"
      ? `background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23g)'/%3E%3C/svg%3E"); background-size: 140px 140px; mix-blend-mode: soft-light;`
      : texture === "scan"
        ? `background-image: repeating-linear-gradient(0deg, color-mix(in srgb, var(--mx-text) 26%, transparent) 0 1px, transparent 1px 4px);`
        : texture === "halftone"
          ? `background-image: radial-gradient(circle, color-mix(in srgb, var(--mx-text) 30%, transparent) 0 1px, transparent 1.2px 5px); background-size: 5px 5px;`
          : "display: none;";
  const kineticCss =
    recipe.kinetic === "rise"
      ? `animation: mx-rise 760ms cubic-bezier(0.22, 1, 0.36, 1) both;`
      : recipe.kinetic === "shimmer"
        ? `background-image: linear-gradient(100deg, var(--mx-text) 15%, var(--mx-accent) 45%, var(--mx-text) 75%); background-size: 220% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: mx-shimmer 7s linear infinite;`
        : "";
  return `<!doctype html>
<html lang="${en ? "en" : "pt"}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(recipe.name)} — DevDocX Creative Mixer</title>
    <style>
      :root {
${tokenLines}
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        background: var(--mx-bg);
        color: var(--mx-text);
        font-family: var(--mx-type-family), ui-sans-serif, system-ui, sans-serif;
        letter-spacing: var(--mx-tracking);
      }
      .stage {
        position: relative;
        isolation: isolate;
        width: min(920px, 100%);
        aspect-ratio: 16 / 10;
        min-height: 300px;
        overflow: hidden;
        border: 1px solid var(--mx-line);
        border-radius: 18px;
        /* A browser without color-mix() keeps the solid base instead of the
           whole background declaration becoming invalid. */
        background: var(--mx-bg);
        background:
          radial-gradient(60% 70% at 20% 15%, color-mix(in srgb, var(--mx-accent) 42%, transparent), transparent 70%),
          radial-gradient(65% 60% at 80% 25%, color-mix(in srgb, var(--mx-accent-alt) 36%, transparent), transparent 72%),
          var(--mx-bg);
      }
      .aura {
        position: absolute;
        inset: auto -20% -35% 35%;
        aspect-ratio: 1;
        border-radius: 50%;
        background: radial-gradient(circle, var(--mx-accent-alt), transparent 68%);
        background: radial-gradient(circle, color-mix(in srgb, var(--mx-accent-alt) 55%, transparent), transparent 68%);
        opacity: calc(var(--mx-aura) * 0.9);
        filter: blur(28px);
        ${recipe.aura.on ? "" : "display: none;"}
      }
      .orb {
        position: absolute;
        right: 6%;
        top: calc(50% - (var(--mx-orb-size) / 4));
        width: var(--mx-orb-size);
        aspect-ratio: 1;
        border-radius: 50%;
        background: radial-gradient(circle at 34% 28%, #ffffff 0 12%, transparent 42%), radial-gradient(circle, var(--mx-accent), var(--mx-bg) 78%);
        background:
          radial-gradient(circle at 34% 28%, color-mix(in srgb, #ffffff 55%, transparent), transparent 42%),
          radial-gradient(circle at 62% 72%, color-mix(in srgb, var(--mx-accent) 78%, transparent), transparent 62%),
          radial-gradient(circle, color-mix(in srgb, var(--mx-accent) 65%, transparent), color-mix(in srgb, var(--mx-bg) 92%, transparent) 78%);
        box-shadow: 0 0 calc(var(--mx-orb-glow) * 1.1) color-mix(in srgb, var(--mx-accent) 45%, transparent);
        ${recipe.orb.on ? "" : "display: none;"}
      }
      .texture {
        position: absolute;
        inset: 0;
        pointer-events: none;
        opacity: var(--mx-texture);
        ${textureCss}
      }
      .note {
        width: min(920px, 100%);
        margin: 10px auto 0;
        color: var(--mx-muted);
        font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
        font-size: 11px;
        line-height: 1.5;
        text-align: center;
      }
      .content {
        position: relative;
        z-index: 2;
        display: grid;
        gap: 14px;
        align-content: center;
        height: 100%;
        padding: clamp(18px, 4vw, 44px);
      }
      .kicker {
        margin: 0;
        color: var(--mx-accent);
        font-family: ui-monospace, monospace;
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      h1 {
        margin: 0;
        max-width: 22ch;
        font-size: calc(clamp(24px, 5.4vw, 52px) * var(--mx-type-scale));
        line-height: 1.04;
        text-wrap: balance;
        ${kineticCss}
      }
      .sub {
        margin: 0;
        max-width: 46ch;
        color: var(--mx-muted);
        font-size: clamp(12px, 1.6vw, 15px);
        line-height: 1.55;
        letter-spacing: 0;
      }
      .glass {
        max-width: 320px;
        border-radius: var(--mx-radius);
        border: 1px solid var(--mx-line);
        border: 1px solid color-mix(in srgb, #ffffff calc(var(--mx-glass-border) * 30%), transparent);
        background: var(--mx-surface);
        background: color-mix(in srgb, var(--mx-surface) calc(50% + var(--mx-glass-tint) * 40%), transparent);
        backdrop-filter: blur(var(--mx-glass-blur)) saturate(150%);
        padding: 14px;
        font-size: 12px;
        letter-spacing: 0;
      }
      .glass div { display: flex; justify-content: space-between; gap: 10px; color: var(--mx-muted); }
      .glass strong { color: var(--mx-text); font-family: ui-monospace, monospace; }
      .glass > div + div { margin-top: 8px; }
      .glass .spark { display: flex; align-items: flex-end; gap: 3px; height: 44px; margin: 10px 0; }
      .glass .spark i { flex: 1; border-radius: 2px; background: linear-gradient(180deg, var(--mx-accent), transparent); }
      .landing { display: grid; gap: 16px; align-content: center; }
      .copy > * + * { margin-top: 10px; }
      .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
      .button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        border-radius: 999px;
        background: var(--mx-accent);
        color: var(--mx-bg);
        font-size: 12px;
        font-weight: 600;
      }
      .button.ghost { background: transparent; color: var(--mx-text); border: 1px solid var(--mx-line); }
      .proof { display: flex; align-items: center; gap: 8px; margin-top: 14px; color: var(--mx-muted); font-size: 11px; }
      .avatars { display: flex; }
      .avatars i { width: 16px; height: 16px; margin-left: -5px; border: 1px solid var(--mx-bg); border-radius: 50%; background: var(--mx-accent-alt); }
      .avatars i:first-child { margin-left: 0; background: var(--mx-accent); }
      .avatars i:nth-child(2) { background: var(--mx-text); }
      .portfolio header > * + * { margin-top: 8px; }
      .works { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 18px; }
      .works article { padding: 8px; border: 1px solid var(--mx-line); border-radius: 12px; background: var(--mx-surface); background: color-mix(in srgb, var(--mx-surface) 82%, transparent); }
      .works .frame { aspect-ratio: 4 / 3; border-radius: 8px; background: radial-gradient(circle at 30% 25%, var(--mx-accent), transparent 70%), var(--mx-bg); }
      .works p { margin: 7px 0 0; font-size: 12px; }
      .works span { color: var(--mx-muted); font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; }
      .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
      .metrics div { padding: 10px; border: 1px solid var(--mx-line); border-radius: 10px; background: var(--mx-surface); }
      .metrics span { display: block; color: var(--mx-muted); font-size: 10px; }
      .metrics strong { display: block; margin-top: 2px; font-size: 18px; }
      .metrics em { color: var(--mx-accent); font-size: 10px; font-style: normal; }
      .dash-body { display: grid; grid-template-columns: 1.4fr 1fr; gap: 10px; margin-top: 10px; }
      .chart { display: flex; align-items: flex-end; gap: 4px; height: 90px; padding: 8px; border: 1px solid var(--mx-line); border-radius: 10px; }
      .chart i { flex: 1; border-radius: 2px; background: linear-gradient(180deg, var(--mx-accent), transparent); }
      .dash-body ul { display: grid; gap: 6px; align-content: center; margin: 0; padding: 0; list-style: none; color: var(--mx-muted); font-size: 10.5px; }
      .dash-body li::before { content: "•"; margin-right: 6px; color: var(--mx-accent); }
      .ai header { display: flex; align-items: center; gap: 6px; color: var(--mx-muted); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; }
      .ai header i { width: 6px; height: 6px; border-radius: 50%; background: var(--mx-accent); box-shadow: 0 0 10px var(--mx-accent); }
      .thread { display: grid; gap: 8px; max-width: 520px; margin-top: 12px; }
      .bubble { max-width: 90%; margin: 0; padding: 10px 12px; border: 1px solid var(--mx-line); border-radius: 12px; background: var(--mx-surface); font-size: 12px; line-height: 1.5; }
      .bubble.user { justify-self: end; border-color: var(--mx-accent); background: var(--mx-surface); background: color-mix(in srgb, var(--mx-accent) 18%, transparent); }
      .composer { display: flex; justify-content: space-between; max-width: 520px; margin-top: 12px; padding: 10px 12px; border: 1px solid var(--mx-line); border-radius: 10px; background: var(--mx-surface); color: var(--mx-muted); font-size: 11px; }
      .particles { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
      .particles i { position: absolute; border-radius: 50%; background: var(--mx-text); opacity: calc(var(--mx-particles) * 0.5); animation: mx-twinkle 6s ease-in-out infinite; }
      @keyframes mx-rise { from { opacity: 0; transform: translate3d(0, 12px, 0); } to { opacity: 1; transform: none; } }
      @keyframes mx-shimmer { from { background-position: 120% 0; } to { background-position: -120% 0; } }
      @keyframes mx-twinkle { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
      @media (min-width: 640px) {
        .landing { grid-template-columns: 1.3fr 0.9fr; }
      }
      @media (max-width: 520px) {
        .stage { aspect-ratio: auto; min-height: 430px; }
        .works { grid-template-columns: 1fr 1fr; }
        .metrics { grid-template-columns: 1fr 1fr; }
        .works article:last-child:nth-child(odd),
        .metrics div:last-child:nth-child(odd) { grid-column: span 2; }
        .dash-body { grid-template-columns: 1fr; }
      }
      @media (prefers-reduced-motion: reduce) {
        h1 { animation: none; }
        .particles i { animation: none; }
      }
    </style>
  </head>
  <body>
    <main class="stage">
      <div class="aura" aria-hidden="true"></div>
      <div class="orb" aria-hidden="true"></div>
      ${recipe.particles.on ? `<div class="particles" aria-hidden="true">${htmlParticles(recipe.particles.density)}</div>` : ""}
      <div class="texture" aria-hidden="true"></div>
      <div class="content">${htmlStageContent(recipe, en)}</div>
    </main>
    <footer class="note">${en ? "Type uses a system font stack; the DevDocX interface font is not included in this file. The sample copy and figures (teams, latency, uptime) are placeholders, not measurements." : "A tipografia usa uma pilha de fontes do sistema; a fonte da interface do DevDocX não está incluída neste ficheiro. O texto e os números de exemplo (equipas, latência, disponibilidade) são marcadores, não medições."}</footer>
  </body>
</html>
`;
}

export function buildMixerJson(recipe: MixerRecipe): string {
  return `${JSON.stringify(
    {
      format: "devdocx-creative-mixer",
      version: 1,
      recipe,
      tokens: mixerTokens(recipe),
    },
    null,
    2,
  )}\n`;
}

const SCENARIO_DIRECTION: Record<MixerScenario, { pt: string; en: string }> = {
  landing: {
    pt: "Uma landing page com hero, cartão de vidro, uma prova social e um botão principal.",
    en: "A landing page with a hero, one glass card, one social proof line and a primary button.",
  },
  portfolio: {
    pt: "Um portfólio editorial: título grande, texto curto e uma grelha de três trabalhos.",
    en: "An editorial portfolio: large title, short text and a grid of three works.",
  },
  dashboard: {
    pt: "Um dashboard com três métricas, um gráfico de barras e uma lista de eventos.",
    en: "A dashboard with three metrics, one bar chart and a list of events.",
  },
  ai: {
    pt: "Uma interface de IA com histórico de mensagens, resposta em stream e campo de escrita.",
    en: "An AI interface with a message history, a streaming answer and a composer.",
  },
};

export function buildMixerPrompt(recipe: MixerRecipe, locale: "pt" | "en"): string {
  const en = locale === "en";
  const palette = MIXER_PALETTE_BY_ID.get(recipe.palette) ?? MIXER_PALETTES[0]!;
  const tokens = mixerTokens(recipe);
  const lines = [
    en ? `# Brief: ${recipe.name}` : `# Brief: ${recipe.name}`,
    "",
    en
      ? "Build the interface described here. These values come from a real DevDocX mixer session; use them exactly and do not round a number or rename a colour."
      : "Constrói a interface descrita aqui. Estes valores vêm de uma sessão real do mixer do DevDocX; usa-os exatamente e não arredondes um número nem renomeies uma cor.",
    "",
    `## ${en ? "Scenario" : "Cenário"}`,
    "",
    `- **${SCENARIO_LABELS[recipe.scenario][locale]}** — ${SCENARIO_DIRECTION[recipe.scenario][locale]}`,
    "",
    `## ${en ? "Copy" : "Texto"}`,
    "",
    `- ${en ? "Headline" : "Título"}: “${recipe.headline}”`,
    `- ${en ? "Support" : "Apoio"}: “${recipe.sub}”`,
    "",
    `## ${en ? "Palette" : "Paleta"}`,
    "",
    `- ${en ? "Name" : "Nome"}: ${palette.name[locale]}`,
    `- ${en ? "Background" : "Fundo"}: ${palette.background}`,
    `- ${en ? "Surface" : "Superfície"}: ${palette.surface}`,
    `- ${en ? "Accent" : "Destaque"}: ${palette.accent}`,
    `- ${en ? "Second accent" : "Segundo destaque"}: ${palette.accentAlt}`,
    `- ${en ? "Text" : "Texto"}: ${palette.text}`,
    `- ${en ? "Muted text" : "Texto secundário"}: ${palette.muted}`,
    `- ${en ? "Hairline" : "Linha"}: ${palette.line}`,
    "",
    `## ${en ? "Material" : "Material"}`,
    "",
    `- ${en ? "Background" : "Fundo"}: ${BACKGROUND_LABELS[recipe.background][locale]}`,
    `- ${en ? "Glass blur" : "Desfoque do vidro"}: ${recipe.glass.blur}px`,
    `- ${en ? "Glass tint" : "Tinta do vidro"}: ${recipe.glass.tint}%`,
    `- ${en ? "Glass border" : "Borda do vidro"}: ${recipe.glass.border}%`,
    `- ${en ? "Corner radius" : "Raio dos cantos"}: ${recipe.glass.radius}px`,
    `- ${en ? "Orb" : "Orbe"}: ${recipe.orb.on ? `${recipe.orb.size}% · ${recipe.orb.tone} · ${en ? "glow" : "brilho"} ${recipe.orb.glow}%` : en ? "off" : "desligado"}`,
    `- ${en ? "Aura" : "Aura"}: ${recipe.aura.on ? `${recipe.aura.intensity}%` : en ? "off" : "desligada"}`,
    `- ${en ? "Particles" : "Partículas"}: ${recipe.particles.on ? `${recipe.particles.density}%` : en ? "off" : "desligadas"}`,
    `- ${en ? "Texture" : "Textura"}: ${TEXTURE_LABELS[recipe.texture.type][locale]} · ${recipe.texture.amount}% ${en ? "opacity" : "de opacidade"}`,
    "",
    `## ${en ? "Typography" : "Tipografia"}`,
    "",
    `- ${en ? "Family" : "Família"}: ${TYPE_LABELS[recipe.type.family][locale]}`,
    `- ${en ? "Scale" : "Escala"}: ${recipe.type.scale}%`,
    `- ${en ? "Tracking" : "Espaçamento"}: ${recipe.type.tracking / 100}em`,
    `- ${en ? "Headline motion" : "Movimento do título"}: ${KINETIC_LABELS[recipe.kinetic][locale]}`,
    "",
    `## ${en ? "Motion" : "Movimento"}`,
    "",
    `- ${MOTION_LABELS[recipe.motion][locale]}`,
    en
      ? "- Respect `prefers-reduced-motion`; with reduced motion the orb and particles stay still and the layout keeps its composition."
      : "- Respeita `prefers-reduced-motion`; com movimento reduzido o orbe e as partículas ficam parados e a composição mantém-se.",
    "",
    `## ${en ? "Tokens" : "Tokens"}`,
    "",
    "```css",
    ":root {",
    ...Object.entries(tokens).map(([key, value]) => `  ${key}: ${value};`),
    "}",
    "```",
    "",
    `## ${en ? "Rules" : "Regras"}`,
    "",
    en
      ? "- Use one glass surface on top of real content, never over an empty background."
      : "- Usa uma superfície de vidro sobre conteúdo real, nunca sobre um fundo vazio.",
    en
      ? "- Keep the headline readable: the glass must not sit between the eye and the text without contrast."
      : "- Mantém o título legível: o vidro não pode ficar entre o olho e o texto sem contraste.",
    en
      ? "- Cap the particle count and pause the animation when the section leaves the viewport."
      : "- Limita o número de partículas e pausa a animação quando a secção sai do ecrã.",
    en
      ? "- Do not add a second accent colour, a second font family or an extra gradient that is not listed here."
      : "- Não acrescentes uma segunda cor de destaque, uma segunda família tipográfica nem um gradiente que não esteja aqui.",
    en
      ? "- The texture is one overlay over the whole stage, never a second background. Keep it below 0.5 opacity over text."
      : "- A textura é uma só camada sobre o palco inteiro, nunca um segundo fundo. Mantém-na abaixo de 0,5 de opacidade sobre texto.",
    "",
  ];
  return lines.join("\n");
}
