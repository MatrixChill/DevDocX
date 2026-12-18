import {
  GALLERY_ITEM_BY_ID,
  PLATFORM_GALLERIES,
  type GalleryConfig,
  type GalleryItem,
  type PlatformGallery,
} from "@/lib/platform-galleries";
import { defaultRecipe, MIXER_PALETTES, type MixerPaletteId, type MixerRecipe } from "@/lib/mixer";
import { hexToRgb, type ReferenceAnalysis } from "@/lib/reference-image";

export type GalleryLocale = "pt" | "en";

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export type GallerySearchHit = {
  gallery: PlatformGallery;
  item: GalleryItem;
  score: number;
};

/** Search real gallery components and experiences for palette, assistant and boards. */
const GALLERY_STOPWORDS = new Set([
  "a", "o", "as", "os", "ao", "aos", "de", "da", "do", "das", "dos", "em", "no", "na", "nos", "nas", "num", "numa",
  "e", "ou", "um", "uma", "uns", "umas", "que", "com", "sem", "por", "para", "como", "faco", "mostra", "mostrar",
  "quero", "queria", "preciso", "podes", "pode", "ver", "me", "sobre", "algum", "alguma", "galeria", "experiencia",
  "the", "an", "and", "or", "of", "to", "for", "with", "in", "on", "at", "is", "are", "be", "i", "my",
  "want", "need", "show", "me", "from", "can", "could", "would", "please", "give", "find", "see", "looking",
  "experience", "demo", "demonstration", "gallery", "platform", "component", "something", "like", "about", "that", "this",
  "how", "what", "where", "which", "use", "using", "do", "does",
]);

export function searchGalleryItems(query: string, locale: GalleryLocale, limit = 5): GallerySearchHit[] {
  const raw = fold(query)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 2);
  const meaningful = raw.filter((token) => !GALLERY_STOPWORDS.has(token));
  const tokens = meaningful.length > 0 ? meaningful : raw;
  if (tokens.length === 0) return [];
  const needed = tokens.length >= 3 ? Math.ceil(tokens.length * 0.6) : tokens.length;
  const hits: GallerySearchHit[] = [];
  for (const gallery of PLATFORM_GALLERIES) {
    for (const item of gallery.items) {
      const haystack = fold(
        [
          gallery.name,
          gallery.slug,
          gallery.tagline.pt,
          gallery.tagline.en,
          item.title.pt,
          item.title.en,
          item.summary.pt,
          item.summary.en,
          item.category,
          item.kind === "experience" ? "experiencia experience demo" : "componente component",
        ].join(" "),
      );
      let score = 0;
      let matched = 0;
      for (const token of tokens) {
        if (!haystack.includes(token)) continue;
        matched += 1;
        score += fold(item.title.pt).includes(token) || fold(item.title.en).includes(token) ? 6 : 2;
        if (fold(gallery.name).includes(token)) score += 2;
      }
      if (matched === 0) continue;
      // Require near-complete coverage so a long natural-language query with one
      // generic match never hides the palette's recovery paths.
      if (matched < needed) continue;
      if (score > 0) hits.push({ gallery, item, score });
    }
  }
  return hits
    .sort((a, b) => b.score - a.score || a.gallery.name.localeCompare(b.gallery.name))
    .slice(0, limit);
}

export function galleryItemHref(hit: { gallery: PlatformGallery; item: GalleryItem }): string {
  return `/design/platforms/${hit.gallery.slug}?item=${encodeURIComponent(hit.item.id)}`;
}

/** Related demonstrations in the same platform, preferring the same category. */
export function relatedGalleryItems(item: GalleryItem, gallery: PlatformGallery, limit = 3): { gallery: PlatformGallery; item: GalleryItem }[] {
  const others = gallery.items.filter((entry) => entry.id !== item.id);
  const ranked = [...others].sort((a, b) => {
    const sameA = a.category === item.category ? 0 : 1;
    const sameB = b.category === item.category ? 0 : 1;
    if (sameA !== sameB) return sameA - sameB;
    const expA = a.kind === "experience" ? 0 : 1;
    const expB = b.kind === "experience" ? 0 : 1;
    return expA - expB;
  });
  return ranked.slice(0, limit).map((entry) => ({ gallery, item: entry }));
}

/** Other platforms with a related tagline or category, for discovery at the end of a gallery. */
export function relatedPlatforms(gallery: PlatformGallery, limit = 3): PlatformGallery[] {
  const words = new Set(fold(`${gallery.tagline.pt} ${gallery.tagline.en}`).split(/[^a-z0-9]+/).filter((word) => word.length > 4));
  return PLATFORM_GALLERIES.filter((entry) => entry.slug !== gallery.slug)
    .map((entry) => {
      const other = new Set(fold(`${entry.tagline.pt} ${entry.tagline.en}`).split(/[^a-z0-9]+/).filter((word) => word.length > 4));
      const shared = Array.from(words).filter((word) => other.has(word)).length;
      return { entry, score: shared };
    })
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
    .slice(0, limit)
    .map((row) => row.entry);
}

export function galleryItemCss(item: GalleryItem, config: GalleryConfig): string {
  const duration = Math.round(420 / Math.max(0.1, config.speed));
  return [
    `/* ${item.title.en} · ${config.label || item.id} */`,
    ":root {",
    `  --accent: ${config.accent};`,
    `  --motion-duration: ${duration}ms;`,
    `  --density: ${config.density};`,
    "}",
    "",
    item.kind === "experience"
      ? "/* Change the accent, duration and density tokens; the demo reads them directly. */"
      : "/* Apply the accent token to the component root; the catalogue demo follows the same steps below. */",
  ].join("\n");
}

export function galleryItemPrompt(
  gallery: PlatformGallery,
  item: GalleryItem,
  config: GalleryConfig,
  locale: GalleryLocale,
): string {
  const en = locale === "en";
  const lines = [
    `# ${en ? "Implementation brief" : "Brief de implementação"}: ${item.title.en} — ${gallery.name}`,
    "",
    `${en ? "Official source" : "Fonte oficial"}: ${gallery.sourceUrl}`,
    `${en ? "Licence" : "Licença"}: ${gallery.license}`,
    `${en ? "Live demo" : "Demonstração"}: ${galleryItemHref({ gallery, item })}`,
    "",
    `## ${en ? "Chosen values" : "Valores escolhidos"}`,
    "",
    "```json",
    JSON.stringify(
      {
        item: item.id,
        kind: item.kind,
        platform: gallery.name,
        accent: config.accent,
        speed: config.speed,
        density: config.density,
      },
      null,
      2,
    ),
    "```",
    "",
    `## ${en ? "Summary" : "Resumo"}`,
    "",
    en ? item.summary.en : item.summary.pt,
    "",
    `## ${en ? "How to implement" : "Como implementar"}`,
    "",
    en ? item.implementation.en : item.implementation.pt,
    "",
    `## ${en ? "Related demonstrations" : "Demonstrações relacionadas"}`,
    "",
    ...relatedGalleryItems(item, gallery).flatMap((hit) => [
      `- ${en ? hit.item.title.en : hit.item.title.pt} — ${galleryItemHref(hit)}`,
    ]),
    "",
    `## ${en ? "Requirements" : "Requisitos"}`,
    "",
    en ? "- Keep the keyboard path and visible focus on every control." : "- Mantém o percurso de teclado e o foco visível em todos os controlos.",
    en ? "- Respect prefers-reduced-motion with a complete static state." : "- Respeita prefers-reduced-motion com um estado estático completo.",
    en ? "- Verify the source licence and the installed version before adding a dependency." : "- Confirma a licença da fonte e a versão instalada antes de adicionar uma dependência.",
    en ? "- Do not copy proprietary assets; recreate the technique with project tokens." : "- Não copies assets proprietários; recria a técnica com os tokens do projeto.",
    "",
  ];
  return lines.join("\n");
}

function nearestPalette(colours: string[]): MixerPaletteId {
  const rgb = colours
    .map((colour) => hexToRgb(colour))
    .filter((value): value is { r: number; g: number; b: number } => Boolean(value));
  const hex = (value: string) => hexToRgb(value);
  let best: { id: MixerPaletteId; score: number } = { id: "nebula", score: Number.POSITIVE_INFINITY };
  for (const palette of MIXER_PALETTES) {
    const paletteColours = [palette.accent, palette.accentAlt, palette.background]
      .map((value) => hex(value))
      .filter((value): value is { r: number; g: number; b: number } => Boolean(value));
    let score = 0;
    for (const colour of rgb) {
      let nearest = Number.POSITIVE_INFINITY;
      for (const candidate of paletteColours) {
        nearest = Math.min(nearest, Math.abs(colour.r - candidate.r) + Math.abs(colour.g - candidate.g) + Math.abs(colour.b - candidate.b));
      }
      score += nearest;
    }
    if (score < best.score) best = { id: palette.id, score };
  }
  return best.id;
}

/** Turn a gallery item and its chosen configuration into an editable Creative Mixer recipe. */
export function galleryRecipeFromItem(
  gallery: PlatformGallery,
  item: GalleryItem,
  config: GalleryConfig,
  locale: GalleryLocale,
): MixerRecipe {
  const en = locale === "en";
  const base = defaultRecipe(locale);
  const scenario =
    item.category === "layout" ? "dashboard" : item.category === "cards" ? "landing" : item.category === "text" ? "portfolio" : "landing";
  const kinetic = config.speed >= 1.25 ? "shimmer" : config.speed <= 0.85 ? "still" : "rise";
  return {
    ...base,
    name: `${gallery.name} · ${en ? item.title.en : item.title.pt}`.slice(0, 60),
    scenario,
    palette: nearestPalette([config.accent, gallery.accent]),
    headline: en ? item.title.en : item.title.pt,
    sub: (en ? item.summary.en : item.summary.pt).slice(0, 140),
    background: item.category === "backgrounds" ? "mesh" : item.category === "theme" ? "gradient" : "aurora",
    orb: { on: item.kind === "experience", size: 44 + config.density * 8, tone: "accent", glow: 45 + config.density * 12 },
    aura: { on: true, intensity: 35 + config.density * 12 },
    particles: { on: config.speed >= 1.1, density: 18 + config.density * 12 },
    glass: {
      blur: 10 + config.density * 5,
      tint: 12 + config.density * 4,
      border: 30 + config.density * 10,
      radius: Math.min(40, 8 + config.density * 5),
    },
    type: {
      family: gallery.source === "figma" || gallery.source === "penpot" ? "sans" : item.category === "text" ? "display" : base.type.family,
      scale: 92 + config.density * 6,
      tracking: config.speed > 1.1 ? -1 : -2,
    },
    texture: { type: item.kind === "experience" ? "grain" : "none", amount: 14 + config.density * 6 },
    kinetic,
    motion: config.speed >= 0.95 ? "full" : "reduced",
  };
}

/** Turn a local reference-image analysis into a starting point that stays editable in the Mixer. */
export function referenceRecipe(analysis: ReferenceAnalysis, locale: GalleryLocale): MixerRecipe {
  const en = locale === "en";
  const base = defaultRecipe(locale);
  const styleId = analysis.style.styleId;
  const glassy = styleId === "liquid-glass" || styleId === "glassmorphism";
  const brutal = styleId === "brutalism";
  const minimal = styleId === "minimal" || styleId === "editorial";
  const terminal = styleId === "terminal-ui" || styleId === "matrix" || styleId === "cyberpunk";
  const scenario =
    styleId === "terminal-ui" || styleId === "cyberpunk" || styleId === "futurism" || styleId === "matrix" || styleId === "bento"
      ? "dashboard"
      : minimal
        ? "portfolio"
        : "landing";
  const background = brutal || minimal ? "none" : glassy ? "mesh" : styleId === "aurora" ? "aurora" : "gradient";
  return {
    ...base,
    name: `${en ? "Reference" : "Referência"} · ${analysis.style.styleName}`.slice(0, 60),
    scenario,
    palette: nearestPalette(analysis.palette.map((colour) => colour.hex)),
    headline: en ? `Inspired by ${analysis.style.styleName}` : `Inspirado em ${analysis.style.styleName}`,
    sub: en
      ? "Editable starting point from the measured palette and estimated style. Adjust every value."
      : "Ponto de partida editável a partir da paleta medida e do estilo estimado. Ajusta cada valor.",
    background,
    orb: { on: !brutal && !minimal, size: glassy ? 56 : 64, tone: "accent", glow: glassy ? 60 : 45 },
    aura: { on: !minimal && !brutal, intensity: glassy ? 65 : 42 },
    particles: { on: terminal || styleId === "futurism", density: terminal ? 46 : 24 },
    glass: {
      blur: glassy ? 28 : brutal ? 0 : 12,
      tint: glassy ? 28 : brutal ? 4 : 12,
      border: brutal ? 90 : glassy ? 55 : 28,
      radius: glassy ? 26 : brutal ? 2 : minimal ? 8 : 14,
    },
    type: {
      family: terminal ? "mono" : minimal ? "display" : "sans",
      scale: glassy ? 106 : 100,
      tracking: brutal ? -1 : glassy ? -2 : -1,
    },
    texture: {
      type: brutal ? "halftone" : terminal ? "scan" : styleId === "editorial" || minimal ? "none" : "grain",
      amount: brutal ? 30 : styleId === "editorial" || minimal ? 0 : 20,
    },
    kinetic: brutal ? "still" : glassy ? "shimmer" : "rise",
    motion: "full",
  };
}

/** Resolve a saved gallery ref back to its gallery and item. */
export function resolveGalleryRef(ref: string): { gallery: PlatformGallery; item: GalleryItem } | undefined {
  if (!ref.startsWith("gallery:")) return undefined;
  return GALLERY_ITEM_BY_ID.get(ref.slice("gallery:".length));
}
