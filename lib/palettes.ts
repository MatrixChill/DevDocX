/**
 * Color & Gradient Studio — original palettes, applied to real interfaces.
 *
 * Every palette is a set of tokens for light and dark themes. The studio edits
 * the tokens, not a picture, so the contrast table, the exported CSS and the
 * generated prompt read the same values. No third-party brand palette is
 * claimed or copied.
 */

export type PaletteMode = "light" | "dark";

export type PaletteTokens = {
  bg: string;
  surface: string;
  surface2: string;
  text: string;
  muted: string;
  accent: string;
  accentInk: string;
  second: string;
  line: string;
};

export type Palette = {
  id: string;
  name: string;
  tags: string[];
  notePt: string;
  noteEn: string;
  light: PaletteTokens;
  dark: PaletteTokens;
  /** Curated links to real typefaces, components and a visual style. */
  typePair: [string, string];
  components: string[];
  style: string;
};

export const PALETTES: Palette[] = [
  {
    id: "matrix-terminal",
    name: "Matrix Terminal",
    tags: ["terminal", "verde", "identidade", "escuro"],
    notePt:
      "O par da casa: verde fósforo sobre preto esverdeado. O acento é claro o suficiente para texto pequeno, mas não substitui o branco em parágrafos.",
    noteEn:
      "The house pair: phosphor green on green-black. The accent is light enough for small text, but it does not replace white in paragraphs.",
    light: {
      bg: "#f1f5ef",
      surface: "#ffffff",
      surface2: "#e8eee4",
      text: "#0d1a11",
      muted: "#4d6154",
      accent: "#146b35",
      accentInk: "#ffffff",
      second: "#0f6280",
      line: "#d3ded0",
    },
    dark: {
      bg: "#07110b",
      surface: "#0d1a12",
      surface2: "#12241a",
      text: "#e6f6ea",
      muted: "#a3b8a8",
      accent: "#3dff86",
      accentInk: "#04140a",
      second: "#7ad7ff",
      line: "#1c2e23",
    },
    typePair: ["jetbrains-mono", "inter"],
    components: ["typing-animation", "matrix-orb", "search-field"],
    style: "terminal-ui",
  },
  {
    id: "cobalt-glass",
    name: "Cobalt Glass",
    tags: ["azul", "vidro", "produto", "dados"],
    notePt:
      "Azul profundo com um segundo ciano. Funciona em painéis de dados e superfícies translúcidas; o acento carrega ações, não decoração.",
    noteEn:
      "Deep blue with a cyan second. It works in data panels and translucent surfaces; the accent carries actions, not decoration.",
    light: {
      bg: "#f2f6fc",
      surface: "#ffffff",
      surface2: "#e7eefa",
      text: "#08182b",
      muted: "#4f647c",
      accent: "#0b5fbf",
      accentInk: "#ffffff",
      second: "#0b7285",
      line: "#d6e2f1",
    },
    dark: {
      bg: "#050b16",
      surface: "#0b1626",
      surface2: "#102036",
      text: "#e8f1ff",
      muted: "#93a7c3",
      accent: "#4da3ff",
      accentInk: "#03101f",
      second: "#8ef0ff",
      line: "#172a40",
    },
    typePair: ["space-grotesk", "inter"],
    components: ["magic-card", "border-beam", "validated-form"],
    style: "liquid-glass",
  },
  {
    id: "editorial-copper",
    name: "Editorial Copper",
    tags: ["editorial", "quente", "papel", "serifado"],
    notePt:
      "Papel quente, tinta escura e cobre nos acentos. É uma paleta de leitura: o segundo verde dá contraste sem competir com o cobre.",
    noteEn:
      "Warm paper, dark ink and copper accents. It is a reading palette: the green second gives contrast without competing with copper.",
    light: {
      bg: "#f7f1e6",
      surface: "#fffaf1",
      surface2: "#efe5d5",
      text: "#241a12",
      muted: "#665341",
      accent: "#9a4c1b",
      accentInk: "#fff7ec",
      second: "#1c6758",
      line: "#e4d5bf",
    },
    dark: {
      bg: "#17110c",
      surface: "#221a13",
      surface2: "#2b2118",
      text: "#f6ead8",
      muted: "#c0a98f",
      accent: "#e08a4b",
      accentInk: "#241307",
      second: "#6fd0b8",
      line: "#3a2c20",
    },
    typePair: ["fraunces", "newsreader"],
    components: ["text-reveal", "carousel", "accordion"],
    style: "editorial",
  },
  {
    id: "liquid-chrome",
    name: "Liquid Chrome",
    tags: ["metal", "neutro", "minimal", "produto"],
    notePt:
      "Cinzentos frios com um azul de apoio. A ausência de cor forte é a decisão: o material e a tipografia conduzem a hierarquia.",
    noteEn:
      "Cool greys with a supporting blue. The lack of a strong colour is the decision: material and type carry the hierarchy.",
    light: {
      bg: "#f5f7fa",
      surface: "#ffffff",
      surface2: "#eaeef4",
      text: "#0f151d",
      muted: "#56616e",
      accent: "#27496f",
      accentInk: "#ffffff",
      second: "#0f6f8a",
      line: "#dce3ec",
    },
    dark: {
      bg: "#07090c",
      surface: "#10141a",
      surface2: "#171d25",
      text: "#eef3fa",
      muted: "#a2acbc",
      accent: "#c9d6e8",
      accentInk: "#0a0e14",
      second: "#7fb4ff",
      line: "#242c38",
    },
    typePair: ["dm-sans", "roboto-flex"],
    components: ["liquid-button", "3d-card", "dock"],
    style: "liquid-glass",
  },
  {
    id: "solar-bloom",
    name: "Solar Bloom",
    tags: ["quente", "vivo", "social", "campanha"],
    notePt:
      "Rosa quente com um segundo âmbar. Serve campanhas e interfaces sociais; os dois acentos nunca aparecem ao mesmo tempo na mesma ação.",
    noteEn:
      "Warm pink with an amber second. It suits campaigns and social interfaces; both accents never appear on the same action.",
    light: {
      bg: "#fff6f2",
      surface: "#ffffff",
      surface2: "#ffe9e0",
      text: "#2a1218",
      muted: "#79505c",
      accent: "#b3164f",
      accentInk: "#ffffff",
      second: "#9a5a00",
      line: "#f0d8d1",
    },
    dark: {
      bg: "#160a10",
      surface: "#221018",
      surface2: "#2c1620",
      text: "#ffeef4",
      muted: "#d3a6b8",
      accent: "#ff6fa5",
      accentInk: "#2a0714",
      second: "#ffc46b",
      line: "#3a1c28",
    },
    typePair: ["instrument-serif", "dm-sans"],
    components: ["aurora-text", "shimmer-button", "magic-card"],
    style: "aurora",
  },
  {
    id: "moss-clay",
    name: "Moss & Clay",
    tags: ["terra", "calmo", "sustentável", "artesanal"],
    notePt:
      "Verde musgo sobre papel e terracota como segunda cor. Uma paleta calma que ainda tem um acento quente para ações.",
    noteEn:
      "Moss green on paper and terracotta as a second. A calm palette that still has a warm accent for actions.",
    light: {
      bg: "#f2f2e8",
      surface: "#fbfbf3",
      surface2: "#e7e8da",
      text: "#1e241a",
      muted: "#586251",
      accent: "#456a24",
      accentInk: "#f7fbe9",
      second: "#9c4f2b",
      line: "#dcdfcd",
    },
    dark: {
      bg: "#0f140d",
      surface: "#182015",
      surface2: "#1f2a1c",
      text: "#eef3e4",
      muted: "#a9b59c",
      accent: "#a9d36f",
      accentInk: "#101a08",
      second: "#e59a6e",
      line: "#2b3527",
    },
    typePair: ["fraunces", "inter"],
    components: ["noise", "compare", "timeline"],
    style: "editorial",
  },
  {
    id: "ultraviolet",
    name: "Ultraviolet",
    tags: ["violeta", "criativo", "ia", "noturno"],
    notePt:
      "Violeta profundo com magenta. Brilha em interfaces de IA e experimentos criativos; em ambos os temas o texto mantém contraste AA.",
    noteEn:
      "Deep violet with magenta. It shines in AI interfaces and creative experiments; in both themes the text keeps AA contrast.",
    light: {
      bg: "#f8f4ff",
      surface: "#ffffff",
      surface2: "#eee4fe",
      text: "#1b1030",
      muted: "#5d4b79",
      accent: "#6d28d9",
      accentInk: "#ffffff",
      second: "#a8146f",
      line: "#e2d7f4",
    },
    dark: {
      bg: "#0b0714",
      surface: "#150d22",
      surface2: "#1d1230",
      text: "#f4ecff",
      muted: "#b6a3cf",
      accent: "#b07cff",
      accentInk: "#170826",
      second: "#ff7ad9",
      line: "#251733",
    },
    typePair: ["space-grotesk", "newsreader"],
    components: ["chat-composer", "ai-prompt-box", "streaming-response"],
    style: "aurora",
  },
  {
    id: "paper-mono",
    name: "Paper Mono",
    tags: ["neutro", "minimal", "documentação", "impresso"],
    notePt:
      "Quase sem cor: preto, papel e cinzentos. O acento é a própria tinta. Útil quando o conteúdo é a única hierarquia.",
    noteEn:
      "Almost no colour: black, paper and greys. The accent is the ink itself. Useful when content is the only hierarchy.",
    light: {
      bg: "#f6f6f4",
      surface: "#ffffff",
      surface2: "#ecece8",
      text: "#111111",
      muted: "#57574f",
      accent: "#1f1f1d",
      accentInk: "#ffffff",
      second: "#5f5f57",
      line: "#dededa",
    },
    dark: {
      bg: "#0c0c0b",
      surface: "#151513",
      surface2: "#1d1d1a",
      text: "#f2f2ee",
      muted: "#a8a8a0",
      accent: "#e8e8e0",
      accentInk: "#0c0c0b",
      second: "#9a9a90",
      line: "#262623",
    },
    typePair: ["newsreader", "jetbrains-mono"],
    components: ["command", "tabs", "data-table"],
    style: "minimal",
  },
];

export const PALETTE_BY_ID = new Map(PALETTES.map((palette) => [palette.id, palette]));

export const TOKEN_ORDER: (keyof PaletteTokens)[] = [
  "bg",
  "surface",
  "surface2",
  "line",
  "text",
  "muted",
  "accent",
  "accentInk",
  "second",
];

export const TOKEN_LABELS: Record<keyof PaletteTokens, { pt: string; en: string }> = {
  bg: { pt: "Fundo", en: "Background" },
  surface: { pt: "Superfície", en: "Surface" },
  surface2: { pt: "Superfície 2", en: "Surface 2" },
  line: { pt: "Linha", en: "Line" },
  text: { pt: "Texto", en: "Text" },
  muted: { pt: "Texto suave", en: "Muted text" },
  accent: { pt: "Acento", en: "Accent" },
  accentInk: { pt: "Tinta do acento", en: "Accent ink" },
  second: { pt: "Secundária", en: "Second" },
};

/* ------------------------------------------------------- colour maths */

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const value =
    clean.length === 3
      ? clean
          .split("")
          .map((part) => part + part)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const number = Number.parseInt(value, 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}

function channel(value: number) {
  const normalized = value / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string) {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

export function toRgbString(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
}

export function toHslString(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((value) => value / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;
  if (max !== min) {
    const delta = max - min;
    saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    if (max === r) hue = (g - b) / delta + (g < b ? 6 : 0);
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue /= 6;
  }
  return `hsl(${Math.round(hue * 360)} ${Math.round(saturation * 100)}% ${Math.round(lightness * 100)}%)`;
}

/** sRGB → OKLab → OKLCH, with the standard matrix constants. */
export function toOklchString(hex: string) {
  const [r, g, b] = hexToRgb(hex).map(channel) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.sqrt(a * a + bb * bb);
  let hue = (Math.atan2(bb, a) * 180) / Math.PI;
  if (hue < 0) hue += 360;
  return `oklch(${(lightness * 100).toFixed(1)}% ${chroma.toFixed(3)} ${hue.toFixed(1)})`;
}

export function formatColor(hex: string, format: "hex" | "rgb" | "hsl" | "oklch") {
  if (format === "rgb") return toRgbString(hex);
  if (format === "hsl") return toHslString(hex);
  if (format === "oklch") return toOklchString(hex);
  return hex.toUpperCase();
}

/* --------------------------------------------------------- gradients */

export type GradientType = "linear" | "radial" | "conic";

export type GradientStop = { color: string; position: number };

export type GradientSpec = {
  type: GradientType;
  angle: number;
  stops: GradientStop[];
};

export function buildGradientCss(spec: GradientSpec) {
  const stops = [...spec.stops]
    .sort((a, b) => a.position - b.position)
    .map((stop) => `${stop.color} ${Math.round(stop.position)}%`)
    .join(", ");
  if (spec.type === "linear") return `linear-gradient(${Math.round(spec.angle)}deg, ${stops})`;
  if (spec.type === "conic") return `conic-gradient(from ${Math.round(spec.angle)}deg at 50% 50%, ${stops})`;
  return `radial-gradient(ellipse at 50% 42%, ${stops})`;
}

export const GRADIENT_PRESETS: { id: string; name: string; spec: GradientSpec }[] = [
  {
    id: "matrix-sweep",
    name: "Matrix Sweep",
    spec: {
      type: "linear",
      angle: 135,
      stops: [
        { color: "#07110b", position: 0 },
        { color: "#146b35", position: 58 },
        { color: "#3dff86", position: 100 },
      ],
    },
  },
  {
    id: "cobalt-halo",
    name: "Cobalt Halo",
    spec: {
      type: "radial",
      angle: 0,
      stops: [
        { color: "#4da3ff", position: 0 },
        { color: "#0b1626", position: 64 },
        { color: "#050b16", position: 100 },
      ],
    },
  },
  {
    id: "copper-fan",
    name: "Copper Fan",
    spec: {
      type: "conic",
      angle: 210,
      stops: [
        { color: "#e08a4b", position: 0 },
        { color: "#221a13", position: 48 },
        { color: "#6fd0b8", position: 100 },
      ],
    },
  },
  {
    id: "solar-radial",
    name: "Solar Radial",
    spec: {
      type: "radial",
      angle: 0,
      stops: [
        { color: "#ffc46b", position: 0 },
        { color: "#ff6fa5", position: 46 },
        { color: "#160a10", position: 100 },
      ],
    },
  },
  {
    id: "violet-cone",
    name: "Violet Cone",
    spec: {
      type: "conic",
      angle: 40,
      stops: [
        { color: "#b07cff", position: 20 },
        { color: "#ff7ad9", position: 55 },
        { color: "#0b0714", position: 100 },
      ],
    },
  },
  {
    id: "chrome-fade",
    name: "Chrome Fade",
    spec: {
      type: "linear",
      angle: 180,
      stops: [
        { color: "#eef3fa", position: 0 },
        { color: "#7fb4ff", position: 52 },
        { color: "#07090c", position: 100 },
      ],
    },
  },
];

/* --------------------------------------------------------- export */

export function buildPaletteCss(
  tokens: PaletteTokens,
  spec: GradientSpec,
  mode: PaletteMode,
) {
  const variables = TOKEN_ORDER.map((key) => `  --color-${key}: ${tokens[key]};`).join("\n");
  return `/* DevDocX palette — ${mode} theme */
:root[data-theme="${mode}"] {
${variables}
  --gradient: ${buildGradientCss(spec)};
}

.gradient-surface {
  background: ${buildGradientCss(spec)};
}`;
}

export function pairContrast(tokens: PaletteTokens) {
  return [
    { key: "text", a: tokens.text, b: tokens.bg },
    { key: "muted", a: tokens.muted, b: tokens.bg },
    { key: "text-surface", a: tokens.text, b: tokens.surface },
    { key: "accent", a: tokens.accent, b: tokens.bg },
    { key: "accentInk", a: tokens.accentInk, b: tokens.accent },
  ] as const;
}

export function buildPalettePrompt(
  paletteName: string,
  tokens: PaletteTokens,
  spec: GradientSpec,
  mode: PaletteMode,
  locale: "pt" | "en",
) {
  const values = TOKEN_ORDER.map((key) => `- --color-${key}: ${tokens[key]}`).join("\n");
  const ratioLines = pairContrast(tokens)
    .map((pair) => `- ${pair.key}: ${contrastRatio(pair.a, pair.b).toFixed(2)}:1`)
    .join("\n");
  if (locale === "en") {
    return [
      `Apply the “${paletteName}” palette (${mode} theme) to an existing interface.`,
      "",
      "Tokens:",
      values,
      "",
      `Gradient: ${buildGradientCss(spec)}`,
      "",
      "Measured contrast (WCAG 2.x):",
      ratioLines,
      "",
      "Rules:",
      "- Use the accent for one primary action per view; do not tint every surface.",
      "- Keep body text on --color-bg or --color-surface; never set body text over the gradient without a measured overlay.",
      "- Keep the second colour for data, labels or a secondary action, not a second primary button.",
      "- Provide light and dark tokens; do not invert an image to fake the other theme.",
      "",
      "Deliver: CSS custom properties, a gradient utility and the component states (default, hover, focus-visible, disabled).",
      "Verify: every text/background pair passes AA (4.5:1) and focus rings remain visible on both themes.",
    ].join("\n");
  }
  return [
    `Aplica a paleta “${paletteName}” (tema ${mode === "dark" ? "escuro" : "claro"}) a uma interface que já existe.`,
    "",
    "Tokens:",
    values,
    "",
    `Gradiente: ${buildGradientCss(spec)}`,
    "",
    "Contraste medido (WCAG 2.x):",
    ratioLines,
    "",
    "Regras:",
    "- Usa o acento numa única ação principal por ecrã; não pintes todas as superfícies.",
    "- Mantém o texto sobre --color-bg ou --color-surface; nunca sobre o gradiente sem uma camada medida.",
    "- Reserva a cor secundária para dados, etiquetas ou uma ação secundária, não para um segundo botão principal.",
    "- Entrega tokens para tema claro e escuro; não invertas uma imagem para fingir o outro tema.",
    "",
    "Entrega: propriedades CSS, um utilitário de gradiente e os estados dos componentes (normal, hover, focus-visible, desativado).",
    "Verifica: todos os pares texto/fundo passam AA (4,5:1) e o anel de foco continua visível nos dois temas.",
  ].join("\n");
}

/* -------------------------------------------------- custom presets */

export const PALETTE_PRESETS_KEY = "ddx-palette-presets-v1";

export type SavedPalettePreset = {
  id: string;
  name: string;
  mode: PaletteMode;
  tokens: PaletteTokens;
  gradient: GradientSpec;
  createdAt: string;
};

function isTokenSet(value: unknown): value is PaletteTokens {
  if (!value || typeof value !== "object") return false;
  return TOKEN_ORDER.every((key) => typeof (value as PaletteTokens)[key] === "string");
}

export function readPalettePresets(): SavedPalettePreset[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(PALETTE_PRESETS_KEY) ?? "null") as {
      version?: number;
      presets?: SavedPalettePreset[];
    } | null;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.presets)) return [];
    return parsed.presets.filter(
      (preset) =>
        preset &&
        typeof preset.id === "string" &&
        typeof preset.name === "string" &&
        (preset.mode === "light" || preset.mode === "dark") &&
        isTokenSet(preset.tokens) &&
        preset.gradient &&
        typeof preset.gradient.angle === "number" &&
        Array.isArray(preset.gradient.stops),
    );
  } catch {
    return [];
  }
}

export function savePalettePreset(preset: SavedPalettePreset): SavedPalettePreset[] {
  const next = [preset, ...readPalettePresets().filter((entry) => entry.id !== preset.id)].slice(0, 40);
  try {
    localStorage.setItem(PALETTE_PRESETS_KEY, JSON.stringify({ version: 1, presets: next }));
  } catch {
    /* private mode: keep the in-memory answer */
  }
  return next;
}

export function deletePalettePreset(id: string): SavedPalettePreset[] {
  const next = readPalettePresets().filter((preset) => preset.id !== id);
  try {
    localStorage.setItem(PALETTE_PRESETS_KEY, JSON.stringify({ version: 1, presets: next }));
  } catch {
    /* private mode */
  }
  return next;
}
