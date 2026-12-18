/**
 * Local reference-image analysis.
 *
 * Everything here is a pure function over pixels sampled in the browser. No
 * image is uploaded and no network request is made. The output is explicitly
 * an estimate: a raster image does not reveal which framework, library or
 * typeface produced it, so the analyser only reports measured colour and
 * luminance data plus suggestions from the real DevDocX catalogue.
 */

import { componentsForTags, type DesignComponent } from "@/lib/components";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { MATERIALS } from "@/lib/materials";
import { VISUAL_STYLES } from "@/lib/styles";
import { TYPEFACES } from "@/lib/typefaces";

export type Bilingual = { pt: string; en: string };

export type Rgba = { r: number; g: number; b: number; a: number };

export type PaletteColor = {
  hex: string;
  share: number;
  luminance: number;
};

export type ImageMetrics = {
  averageLuminance: number;
  averageSaturation: number;
  contrast: number;
  colorfulness: number;
  warmth: number;
  darkRatio: number;
  lightRatio: number;
  /** Optional spatial signals, measured only when a pixel grid with dimensions is supplied. */
  edgeDensity?: number;
  hueSpread?: number;
  aspect?: number;
};

export type StyleEstimate = {
  styleId: string;
  styleName: string;
  confidence: number;
  reasons: Bilingual[];
};

export type TypefaceSuggestion = {
  id: string;
  name: string;
  category: string;
  reason: Bilingual;
};

export type MaterialSuggestion = {
  id: string;
  name: string;
  reason: Bilingual;
};

export type EffectSuggestion = {
  id: string;
  name: string;
  reason: Bilingual;
};

export type ReferenceAnalysis = {
  palette: PaletteColor[];
  metrics: ImageMetrics;
  style: StyleEstimate;
  typefaces: TypefaceSuggestion[];
  materials: MaterialSuggestion[];
  effects: EffectSuggestion[];
  components: DesignComponent[];
  implementation: Bilingual[];
  disclaimer: Bilingual;
};

export const REFERENCE_DISCLAIMER: Bilingual = {
  pt: "Processamento 100% local no browser. A paleta e as métricas são medidas nos píxeis; o estilo, as fontes, os materiais, os efeitos e os componentes são estimativas a partir dessas medidas. Uma imagem não revela que tecnologia, biblioteca ou fonte foi usada.",
  en: "100% local processing in the browser. The palette and metrics are measured from pixels; the style, fonts, materials, effects and components are estimates from those measurements. An image does not reveal which technology, library or font was used.",
};

function clamp(value: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, value));
}

function toHex(value: number): string {
  return Math.round(clamp(value, 0, 255)).toString(16).padStart(2, "0");
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = match[1]!;
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

/** WCAG relative luminance for an sRGB channel triplet in 0–255. */
export function relativeLuminance(r: number, g: number, b: number): number {
  const channel = (value: number) => {
    const srgb = value / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return 1;
  const la = relativeLuminance(a.r, a.g, a.b);
  const lb = relativeLuminance(b.r, b.g, b.b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Pick a readable ink colour for a background using WCAG contrast. */
export function readableInk(backgroundHex: string): "#0b120d" | "#f5fbf6" {
  const dark = contrastRatio(backgroundHex, "#0b120d");
  const light = contrastRatio(backgroundHex, "#f5fbf6");
  return light >= dark ? "#f5fbf6" : "#0b120d";
}

/** Sample a bounded grid from RGBA image data so analysis stays fast. */
export function sampleImageData(
  data: Uint8ClampedArray | number[],
  width: number,
  height: number,
  maxSamples = 4000,
): Rgba[] {
  if (width <= 0 || height <= 0) return [];
  const total = width * height;
  const step = Math.max(1, Math.floor(total / Math.max(1, maxSamples)));
  const pixels: Rgba[] = [];
  for (let index = 0; index < total; index += step) {
    const offset = index * 4;
    if (offset + 3 >= data.length) break;
    pixels.push({
      r: data[offset] ?? 0,
      g: data[offset + 1] ?? 0,
      b: data[offset + 2] ?? 0,
      a: data[offset + 3] ?? 255,
    });
  }
  return pixels;
}

/**
 * Sample a uniform pixel grid, keeping rows and columns intact for edge,
 * hue-spread and aspect measurements. Used by the browser analyser.
 */
export function sampleImageGrid(
  data: ArrayLike<number>,
  width: number,
  height: number,
  maxSamples = 2400,
): { pixels: Rgba[]; width: number; height: number } {
  if (width <= 0 || height <= 0) return { pixels: [], width: 0, height: 0 };
  const step = Math.max(1, Math.floor(Math.sqrt((width * height) / Math.max(1, maxSamples))));
  const gridWidth = Math.max(1, Math.floor(width / step));
  const gridHeight = Math.max(1, Math.floor(height / step));
  const pixels: Rgba[] = [];
  for (let gy = 0; gy < gridHeight; gy += 1) {
    for (let gx = 0; gx < gridWidth; gx += 1) {
      const offset = ((gy * step) * width + gx * step) * 4;
      if (offset + 3 >= data.length) {
        pixels.push({ r: 0, g: 0, b: 0, a: 0 });
        continue;
      }
      pixels.push({
        r: data[offset] ?? 0,
        g: data[offset + 1] ?? 0,
        b: data[offset + 2] ?? 0,
        a: data[offset + 3] ?? 255,
      });
    }
  }
  return { pixels, width: gridWidth, height: gridHeight };
}

/** Spatial signals from a row-major pixel grid. All values are 0–1 ratios. */
export function computeSpatialMetrics(pixels: Rgba[], width: number, height: number): { edgeDensity: number; hueSpread: number; aspect: number } | null {
  if (width < 2 || height < 2 || pixels.length < width * height) return null;
  const luminance = new Float32Array(width * height);
  const hueBuckets = new Set<number>();
  let saturated = 0;
  for (let index = 0; index < width * height; index += 1) {
    const pixel = pixels[index]!;
    const lum = relativeLuminance(pixel.r, pixel.g, pixel.b);
    luminance[index] = lum;
    const max = Math.max(pixel.r, pixel.g, pixel.b) / 255;
    const min = Math.min(pixel.r, pixel.g, pixel.b) / 255;
    const delta = max - min;
    if (max > 0.18 && delta / Math.max(0.001, max) > 0.3) {
      saturated += 1;
      let hue = 0;
      const r = pixel.r / 255;
      const g = pixel.g / 255;
      const b = pixel.b / 255;
      if (delta > 0) {
        if (max === r) hue = ((g - b) / delta) % 6;
        else if (max === g) hue = (b - r) / delta + 2;
        else hue = (r - g) / delta + 4;
        hue = ((hue * 60) + 360) % 360;
      }
      hueBuckets.add(Math.min(5, Math.floor(hue / 60)));
    }
  }
  let edgeSum = 0;
  let edgeCount = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      if (x + 1 < width) {
        edgeSum += Math.abs(luminance[index]! - luminance[index + 1]!);
        edgeCount += 1;
      }
      if (y + 1 < height) {
        edgeSum += Math.abs(luminance[index]! - luminance[index + width]!);
        edgeCount += 1;
      }
    }
  }
  return {
    edgeDensity: Number((edgeSum / Math.max(1, edgeCount)).toFixed(4)),
    hueSpread: saturated === 0 ? 0 : Number((hueBuckets.size / 6).toFixed(3)),
    aspect: Number((width / Math.max(1, height)).toFixed(3)),
  };
}

/**
 * Quantise opaque pixels into coarse buckets, merge them and return the most
 * frequent colours with their share of the sampled pixels.
 */
export function extractPalette(pixels: Rgba[], maxColors = 6): PaletteColor[] {
  const opaque = pixels.filter((pixel) => pixel.a >= 128);
  if (opaque.length === 0) return [];
  const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
  for (const pixel of opaque) {
    const key = `${pixel.r >> 5}-${pixel.g >> 5}-${pixel.b >> 5}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.r += pixel.r;
      bucket.g += pixel.g;
      bucket.b += pixel.b;
      bucket.count += 1;
    } else {
      buckets.set(key, { r: pixel.r, g: pixel.g, b: pixel.b, count: 1 });
    }
  }
  const merged = Array.from(buckets.values())
    .map((bucket) => ({
      r: bucket.r / bucket.count,
      g: bucket.g / bucket.count,
      b: bucket.b / bucket.count,
      count: bucket.count,
    }))
    .sort((a, b) => b.count - a.count);

  const chosen: typeof merged = [];
  for (const candidate of merged) {
    const tooClose = chosen.some((existing) => {
      const distance =
        Math.abs(existing.r - candidate.r) +
        Math.abs(existing.g - candidate.g) +
        Math.abs(existing.b - candidate.b);
      return distance < 42;
    });
    if (!tooClose) chosen.push(candidate);
    if (chosen.length >= maxColors) break;
  }

  return chosen
    .map((color) => ({
      hex: rgbToHex(color.r, color.g, color.b),
      share: Number((color.count / opaque.length).toFixed(3)),
      luminance: Number(relativeLuminance(color.r, color.g, color.b).toFixed(3)),
    }))
    .sort((a, b) => b.share - a.share);
}

export function computeMetrics(pixels: Rgba[]): ImageMetrics {
  const opaque = pixels.filter((pixel) => pixel.a >= 128);
  if (opaque.length === 0) {
    return {
      averageLuminance: 0,
      averageSaturation: 0,
      contrast: 0,
      colorfulness: 0,
      warmth: 0,
      darkRatio: 0,
      lightRatio: 0,
    };
  }
  let luminanceSum = 0;
  let saturationSum = 0;
  let warmthSum = 0;
  let dark = 0;
  let light = 0;
  let minLuminance = 1;
  let maxLuminance = 0;
  for (const pixel of opaque) {
    const max = Math.max(pixel.r, pixel.g, pixel.b);
    const min = Math.min(pixel.r, pixel.g, pixel.b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    const luminance = relativeLuminance(pixel.r, pixel.g, pixel.b);
    luminanceSum += luminance;
    saturationSum += saturation;
    warmthSum += (pixel.r - pixel.b) / 255;
    if (luminance < 0.22) dark += 1;
    if (luminance > 0.72) light += 1;
    minLuminance = Math.min(minLuminance, luminance);
    maxLuminance = Math.max(maxLuminance, luminance);
  }
  const count = opaque.length;
  const averageSaturation = saturationSum / count;
  return {
    averageLuminance: Number((luminanceSum / count).toFixed(3)),
    averageSaturation: Number(averageSaturation.toFixed(3)),
    contrast: Number((maxLuminance - minLuminance).toFixed(3)),
    colorfulness: Number(clamp(averageSaturation * 0.7 + (maxLuminance - minLuminance) * 0.3).toFixed(3)),
    warmth: Number((warmthSum / count).toFixed(3)),
    darkRatio: Number((dark / count).toFixed(3)),
    lightRatio: Number((light / count).toFixed(3)),
  };
}

function legacyStyleEstimate(metrics: ImageMetrics): StyleEstimate {
  const reasons: Bilingual[] = [];
  let styleId = "minimal";
  let confidence = 0.45;

  if (metrics.darkRatio > 0.5 && metrics.averageSaturation >= 0.42) {
    styleId = "cyberpunk";
    confidence = 0.68;
    reasons.push({
      pt: "Fundo predominantemente escuro com cor saturada.",
      en: "Predominantly dark background with saturated colour.",
    });
  } else if (metrics.darkRatio > 0.5 && metrics.averageSaturation < 0.22) {
    styleId = "terminal-ui";
    confidence = 0.62;
    reasons.push({
      pt: "Fundo escuro e baixa saturação, próximo de uma interface de terminal.",
      en: "Dark background and low saturation, close to a terminal interface.",
    });
  } else if (metrics.lightRatio > 0.5 && metrics.averageSaturation < 0.2) {
    styleId = "minimal";
    confidence = 0.66;
    reasons.push({
      pt: "Muita área clara e pouca saturação.",
      en: "Large light area with little saturation.",
    });
  } else if (metrics.lightRatio > 0.45 && metrics.averageSaturation < 0.45) {
    styleId = "editorial";
    confidence = 0.58;
    reasons.push({
      pt: "Superfície clara com cor contida, compatível com composição editorial.",
      en: "Light surface with restrained colour, compatible with editorial composition.",
    });
  } else if (metrics.averageSaturation > 0.55 && metrics.contrast > 0.55) {
    styleId = "aurora";
    confidence = 0.6;
    reasons.push({
      pt: "Cor muito saturada com grande variação de luminância.",
      en: "Highly saturated colour with a wide luminance range.",
    });
  } else if (metrics.averageSaturation > 0.38 && metrics.darkRatio > 0.3) {
    styleId = "futurism";
    confidence = 0.55;
    reasons.push({
      pt: "Mistura de escuro e cor viva, comum em interfaces futuristas.",
      en: "Mix of dark areas and vivid colour, common in futuristic interfaces.",
    });
  } else if (metrics.contrast < 0.35 && metrics.averageSaturation < 0.3) {
    styleId = "neumorphism";
    confidence = 0.5;
    reasons.push({
      pt: "Baixo contraste e cor suave, com pouca separação entre superfícies.",
      en: "Low contrast and soft colour, with little separation between surfaces.",
    });
  } else if (metrics.warmth > 0.08 && metrics.lightRatio > 0.35) {
    styleId = "claymorphism";
    confidence = 0.48;
    reasons.push({
      pt: "Tonalidade quente e área clara, compatível com superfícies suaves.",
      en: "Warm tone and light area, compatible with soft surfaces.",
    });
  } else if (metrics.contrast > 0.6) {
    styleId = "material";
    confidence = 0.52;
    reasons.push({
      pt: "Contraste alto entre claro e escuro, com camadas bem separadas.",
      en: "High contrast between light and dark, with clearly separated layers.",
    });
  } else {
    reasons.push({
      pt: "Métricas equilibradas; o estilo mais próximo é minimalista.",
      en: "Balanced metrics; the closest style is minimal.",
    });
  }

  const style = VISUAL_STYLES.find((entry) => entry.id === styleId) ?? VISUAL_STYLES[0]!;
  return { styleId: style.id, styleName: style.name, confidence, reasons };
}

function styleEstimate(id: string, confidence: number, pt: string, en: string): StyleEstimate {
  const style = VISUAL_STYLES.find((entry) => entry.id === id) ?? VISUAL_STYLES[0]!;
  return { styleId: style.id, styleName: style.name, confidence, reasons: [{ pt, en }] };
}

/**
 * Multi-signal estimate. Measured ratios come first; spatial signals are used
 * only when the caller provides a real grid, so the result never claims to
 * read a layout from a single average colour.
 */
export function classifyVisualStyle(metrics: ImageMetrics): StyleEstimate {
  const dark = metrics.darkRatio;
  const light = metrics.lightRatio;
  const sat = metrics.averageSaturation;
  const contrast = metrics.contrast;
  const edge = metrics.edgeDensity;
  const spread = metrics.hueSpread;
  const aspect = metrics.aspect;
  const hasGrid = edge !== undefined && spread !== undefined;

  if (aspect !== undefined && aspect < 0.82 && light > 0.22 && sat < 0.5) {
    return styleEstimate("apple", 0.6, "Formato vertical com superfícies claras e cor contida, próximo de uma interface mobile polida.", "Portrait shape with light surfaces and restrained colour, close to a polished mobile interface.");
  }
  if (hasGrid && dark > 0.42 && sat >= 0.14 && edge < 0.018) {
    return styleEstimate("spatial", 0.57, "Fundo escuro com uma área iluminada de transição suave e poucos limites, compatível com uma cena 3D.", "Dark background with a softly shaded illuminated area and few hard boundaries, compatible with a 3D scene.");
  }
  if (dark > 0.5 && sat >= 0.36) {
    return styleEstimate("cyberpunk", 0.7, "Fundo predominantemente escuro com cor saturada em várias zonas de matiz.", "Predominantly dark background with saturated colour across several hue zones.");
  }
  if (dark > 0.18 && light > 0.16 && sat > 0.24 && contrast > 0.45 && (spread ?? 0) >= 0.3) {
    return styleEstimate("brutalism", 0.64, "Blocos escuros e claros com cor forte e contraste alto, uma composição dura e direta.", "Dark and light blocks with strong colour and high contrast, a hard direct composition.");
  }
  if (dark > 0.5 && sat < 0.22) {
    return styleEstimate("terminal-ui", 0.62, "Fundo escuro e baixa saturação, próximo de uma interface de terminal.", "Dark background and low saturation, close to a terminal interface.");
  }
  if (light > 0.5 && sat < 0.2) {
    return styleEstimate("minimal", 0.66, "Muita área clara, pouca saturação e contraste controlado.", "Large light area, little saturation and controlled contrast.");
  }
  if (hasGrid && spread >= 0.34 && sat >= 0.1 && sat <= 0.45 && dark < 0.58) {
    return styleEstimate("liquid-glass", 0.6, "Gradiente suave com várias zonas de matiz e contraste médio, compatível com superfícies de vidro.", "Soft gradient with several hue zones and medium contrast, compatible with glass surfaces.");
  }
  if (light > 0.42 && sat < 0.45) {
    return styleEstimate("editorial", 0.58, "Superfície clara com cor contida, compatível com composição editorial ou portfólio.", "Light surface with restrained colour, compatible with editorial composition or a portfolio.");
  }
  if (sat > 0.55 && contrast > 0.55) {
    return styleEstimate("aurora", 0.6, "Cor muito saturada com grande variação de luminância.", "Highly saturated colour with a wide luminance range.");
  }
  if (hasGrid && dark > 0.42 && edge > 0.018 && sat >= 0.14) {
    return styleEstimate("bento", 0.56, "Fundo escuro com muitos limites entre painéis e cor de destaque, próximo de um dashboard em grelha.", "Dark background with many panel boundaries and accent colour, close to a grid dashboard.");
  }
  if (hasGrid && dark > 0.42 && sat >= 0.14 && edge <= 0.018) {
    return styleEstimate("spatial", 0.55, "Fundo escuro com uma área iluminada de transição suave, compatível com uma peça 3D.", "Dark background with a softly shaded illuminated area, compatible with a 3D piece.");
  }
  if (sat > 0.38 && dark > 0.3) {
    return styleEstimate("futurism", 0.55, "Mistura de escuro e cor viva, comum em interfaces futuristas.", "Mix of dark areas and vivid colour, common in futuristic interfaces.");
  }
  if (contrast < 0.35 && sat < 0.3) {
    return styleEstimate("neumorphism", 0.5, "Baixo contraste e cor suave, com pouca separação entre superfícies.", "Low contrast and soft colour, with little separation between surfaces.");
  }
  if (metrics.warmth > 0.08 && light > 0.35) {
    return styleEstimate("claymorphism", 0.48, "Tonalidade quente e área clara, compatível com superfícies suaves.", "Warm tone and light area, compatible with soft surfaces.");
  }
  if (contrast > 0.6) {
    return styleEstimate("material", 0.52, "Contraste alto entre claro e escuro, com camadas bem separadas.", "High contrast between light and dark, with clearly separated layers.");
  }
  return styleEstimate("minimal", 0.45, "Métricas equilibradas; o estilo mais próximo é minimalista.", "Balanced metrics; the closest style is minimal.");
}

// Kept as a compatibility fallback for callers that only have aggregate metrics.
export function classifyVisualStyleAggregate(metrics: ImageMetrics): StyleEstimate {
  return legacyStyleEstimate(metrics);
}

const TYPEFACE_BY_STYLE: Record<string, string[]> = {
  "terminal-ui": ["jetbrains-mono", "space-grotesk", "inter"],
  cyberpunk: ["oxanium", "orbitron", "jetbrains-mono"],
  futurism: ["space-grotesk", "oxanium", "dm-sans"],
  aurora: ["space-grotesk", "dm-sans", "inter"],
  editorial: ["fraunces", "newsreader", "instrument-serif"],
  minimal: ["inter", "dm-sans", "roboto-flex"],
  material: ["inter", "roboto-flex", "dm-sans"],
  neumorphism: ["dm-sans", "inter", "fraunces"],
  claymorphism: ["dm-sans", "fraunces", "inter"],
  brutalism: ["bungee", "space-grotesk", "jetbrains-mono"],
  "liquid-glass": ["inter", "space-grotesk", "dm-sans"],
  apple: ["inter", "dm-sans", "space-grotesk"],
  glassmorphism: ["inter", "dm-sans", "space-grotesk"],
  bento: ["inter", "space-grotesk", "dm-sans"],
  matrix: ["jetbrains-mono", "oxanium", "inter"],
};

export function suggestTypefaces(styleId: string): TypefaceSuggestion[] {
  const ids = TYPEFACE_BY_STYLE[styleId] ?? ["inter", "dm-sans", "fraunces"];
  return ids
    .map((id) => TYPEFACES.find((typeface) => typeface.id === id))
    .filter((typeface): typeface is (typeof TYPEFACES)[number] => Boolean(typeface))
    .map((typeface) => ({
      id: typeface.id,
      name: typeface.name,
      category: typeface.category,
      reason: {
        pt: `Sugestão para o estilo estimado (${styleId}); a imagem não identifica a fonte real.`,
        en: `Suggestion for the estimated style (${styleId}); the image does not identify the real font.`,
      },
    }));
}

const MATERIAL_BY_STYLE: Record<string, string[]> = {
  "liquid-glass": ["liquid-glass", "clear-glass", "frosted-glass"],
  apple: ["clear-glass", "frosted-glass", "ceramic"],
  glassmorphism: ["frosted-glass", "clear-glass", "ceramic"],
  cyberpunk: ["holographic", "polished-metal", "liquid-metal"],
  spatial: ["polished-metal", "brushed-metal", "crystal"],
  futurism: ["polished-metal", "holographic", "ceramic"],
  aurora: ["holographic", "frosted-glass", "ceramic"],
  "terminal-ui": ["plastic", "brushed-metal", "ceramic"],
  editorial: ["marble", "ceramic", "fabric"],
  minimal: ["ceramic", "plastic", "frosted-glass"],
  material: ["polished-metal", "ceramic", "brushed-metal"],
  neumorphism: ["plastic", "ceramic", "fabric"],
  claymorphism: ["ceramic", "fabric", "plastic"],
  brutalism: ["plastic", "brushed-metal", "ceramic"],
  bento: ["ceramic", "frosted-glass", "plastic"],
  matrix: ["plastic", "brushed-metal", "holographic"],
};

export function suggestMaterials(styleId: string, metrics: ImageMetrics): MaterialSuggestion[] {
  let ids = MATERIAL_BY_STYLE[styleId] ?? ["ceramic", "frosted-glass", "brushed-metal"];
  if (metrics.warmth > 0.12) ids = ["copper", "gold", "wood"];
  if (metrics.darkRatio > 0.6 && metrics.averageSaturation > 0.5) ids = ["holographic", "liquid-metal", "polished-metal"];
  return ids
    .map((id) => MATERIALS.find((material) => material.id === id))
    .filter((material): material is (typeof MATERIALS)[number] => Boolean(material))
    .map((material) => ({
      id: material.id,
      name: material.en,
      reason: {
        pt: `Material candidato para o estilo estimado (${styleId}); não é uma leitura da imagem.`,
        en: `Candidate material for the estimated style (${styleId}); it is not a reading of the image.`,
      },
    }));
}

const STYLE_EFFECT_IDS: Record<string, string[]> = {
  "liquid-glass": ["liquid-glass", "glass-cards", "refraction"],
  apple: ["liquid-navigation", "glass-cards", "microinteractions"],
  glassmorphism: ["liquid-glass", "glass-cube", "gooey"],
  cyberpunk: ["rgb-glitch", "particles", "holographic-card"],
  brutalism: ["kinetic-type", "microinteractions", "halftone"],
  futurism: ["particle-sphere", "holographic-card", "depth-3d"],
  spatial: ["depth-3d", "isometric", "torus-knot"],
  "terminal-ui": ["ascii", "matrix-rain", "rgb-glitch"],
  matrix: ["matrix-rain", "ascii", "particle-text"],
  editorial: ["text-animations", "kinetic-type", "halftone"],
  minimal: ["microinteractions", "ripple", "transitions"],
  material: ["microinteractions", "transitions", "glass-cards"],
  neumorphism: ["microinteractions", "gooey", "transitions"],
  claymorphism: ["gooey", "microinteractions", "morph"],
  bento: ["interactive-backgrounds", "microinteractions", "glass-cards"],
  aurora: ["aurora", "interactive-backgrounds", "shaders"],
};

export function suggestEffects(styleId: string): EffectSuggestion[] {
  const mapped = (STYLE_EFFECT_IDS[styleId] ?? [])
    .map((id) => EFFECT_ENTRIES.find((effect) => effect.id === id))
    .filter((effect): effect is (typeof EFFECT_ENTRIES)[number] => Boolean(effect));
  const byStyle = EFFECT_ENTRIES.filter((effect) => effect.styleId === styleId);
  const pool = mapped.length >= 3 ? mapped : [...mapped, ...byStyle].slice(0, 3);
  const finalPool = pool.length > 0 ? pool : EFFECT_ENTRIES.slice(0, 3);
  return finalPool.slice(0, 3).map((effect) => ({
    id: effect.id,
    name: effect.name,
    reason: {
      pt: `Efeito da biblioteca com demonstração própria, alinhado com o estilo estimado (${styleId}).`,
      en: `Library effect with its own demo, aligned with the estimated style (${styleId}).`,
    },
  }));
}

const STYLE_TAGS: Record<string, string[]> = {
  "liquid-glass": ["glass", "border", "shimmer", "button", "liquid", "blur"],
  apple: ["dock", "glass", "blur", "input", "carousel", "feedback"],
  glassmorphism: ["glass", "border", "card", "blur"],
  cyberpunk: ["glow", "text", "background", "terminal", "trail", "particles"],
  brutalism: ["text", "layout", "headline", "button", "counter"],
  futurism: ["3d", "spatial", "glow", "particles", "webgl"],
  spatial: ["3d", "three", "orbit", "globe", "webgl", "physics"],
  aurora: ["aurora", "gradient", "background", "text"],
  "terminal-ui": ["terminal", "text", "chat", "ai", "streaming", "keyboard"],
  editorial: ["text", "headline", "typography", "scroll", "image", "reveal"],
  minimal: ["layout", "input", "feedback", "form", "tabs", "accordion", "search"],
  material: ["card", "layout", "button", "data", "table"],
  neumorphism: ["card", "button", "feedback"],
  claymorphism: ["card", "button", "blob", "orb"],
  bento: ["grid", "layout", "card", "stats", "data", "table", "progress"],
  matrix: ["matrix", "background", "text", "terminal", "canvas", "particles"],
};

export function suggestComponents(styleId: string, metrics: ImageMetrics): DesignComponent[] {
  const tags = [...(STYLE_TAGS[styleId] ?? ["layout", "card", "text"])];
  if (metrics.darkRatio > 0.5) tags.push("background", "glow");
  if (metrics.averageSaturation > 0.45) tags.push("gradient", "animation");
  if (metrics.lightRatio > 0.5) tags.push("minimal", "form");
  const found = componentsForTags(tags, 6);
  if (found.length >= 4) return found;
  const fallback = componentsForTags(["card", "layout", "text", "input", "feedback"], 6);
  return Array.from(new Map([...found, ...fallback].map((component) => [component.id, component])).values()).slice(0, 6);
}

export function suggestImplementation(styleId: string, palette: PaletteColor[], metrics: ImageMetrics): Bilingual[] {
  const style = VISUAL_STYLES.find((entry) => entry.id === styleId) ?? VISUAL_STYLES[0]!;
  const background = palette[0]?.hex ?? "#0d120e";
  const ink = readableInk(background);
  const accent = palette.find((color) => contrastRatio(color.hex, background) >= 3)?.hex ?? palette[1]?.hex ?? "#3dff86";
  const suggestions: Bilingual[] = [
    {
      pt: `Começa por tokens CSS: --bg: ${background}; --ink: ${ink}; --accent: ${accent}. Confirma o contraste de texto (mínimo 4.5:1).`,
      en: `Start with CSS tokens: --bg: ${background}; --ink: ${ink}; --accent: ${accent}. Check text contrast (minimum 4.5:1).`,
    },
    {
      pt: `Técnica base do estilo ${style.name}: ${style.techniques[0] ?? "composição com camadas e tipografia consistente"}.`,
      en: `Base technique for the ${style.name} style: ${style.techniques[0] ?? "layered composition and consistent typography"}.`,
    },
    {
      pt: `Luminância média medida ${metrics.averageLuminance}; saturação média ${metrics.averageSaturation}. Ajusta a paleta ao tema claro/escuro do projeto em vez de copiar os píxeis.`,
      en: `Measured average luminance ${metrics.averageLuminance}; average saturation ${metrics.averageSaturation}. Adapt the palette to the project's light/dark theme instead of copying pixels.`,
    },
    {
      pt: "Implementa primeiro a estrutura semântica e o foco de teclado; depois adiciona movimento com prefers-reduced-motion e um fallback estático.",
      en: "Implement semantic structure and keyboard focus first; then add motion with prefers-reduced-motion and a static fallback.",
    },
    {
      pt: "Usa os componentes sugeridos como ponto de partida e confirma a licença de cada fonte antes de integrar.",
      en: "Use the suggested components as a starting point and confirm each source's licence before integrating.",
    },
  ];
  return suggestions;
}

export function analyzeReference(pixels: Rgba[], dimensions?: { width: number; height: number }): ReferenceAnalysis {
  const palette = extractPalette(pixels);
  const metrics = computeMetrics(pixels);
  const spatial = dimensions ? computeSpatialMetrics(pixels, dimensions.width, dimensions.height) : null;
  if (spatial) {
    metrics.edgeDensity = spatial.edgeDensity;
    metrics.hueSpread = spatial.hueSpread;
    metrics.aspect = spatial.aspect;
  }
  const style = classifyVisualStyle(metrics);
  return {
    palette,
    metrics,
    style,
    typefaces: suggestTypefaces(style.styleId),
    materials: suggestMaterials(style.styleId, metrics),
    effects: suggestEffects(style.styleId),
    components: suggestComponents(style.styleId, metrics),
    implementation: suggestImplementation(style.styleId, palette, metrics),
    disclaimer: REFERENCE_DISCLAIMER,
  };
}

export function paletteToCss(palette: PaletteColor[]): string {
  return palette
    .map((color, index) => `  --ref-${index + 1}: ${color.hex}; /* ${Math.round(color.share * 100)}% */`)
    .join("\n");
}
