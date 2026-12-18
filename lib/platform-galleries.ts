import {
  COMPONENT_CATEGORIES,
  COMPONENT_SOURCES,
  componentsBySource,
  type ComponentCategory,
  type ComponentSource,
} from "@/lib/components";
import { COMPONENT_DESC_EN } from "@/lib/components-en";
import { COMPONENT_DETAIL_EN } from "@/lib/component-detail-en";
import {
  PLATFORM_CONFIG,
  PLATFORM_SOURCE_ORDER,
  type PlatformBilingual,
} from "@/lib/platform-meta";
import {
  experiencesForSource,
  type ExperienceControl,
  type ExperienceEngine,
} from "@/lib/platform-experiences";

export type Bilingual = PlatformBilingual;

export type GalleryCategoryId = ComponentCategory | "interaction" | "theme";

export type GalleryCategory = {
  id: GalleryCategoryId;
  label: Bilingual;
  description: Bilingual;
};

export type GalleryConfig = {
  accent: string;
  speed: number;
  density: number;
  label: string;
};

export type GalleryItem = {
  id: string;
  title: Bilingual;
  summary: Bilingual;
  category: GalleryCategoryId;
  kind: "component" | "experience";
  componentId?: string;
  experience?: ExperienceEngine;
  params?: { value?: number; items?: string[]; label?: string };
  config?: GalleryConfig;
  implementation: Bilingual;
  controls: ExperienceControl[];
};

export type PlatformGallery = {
  slug: string;
  name: string;
  source: ComponentSource;
  sourceUrl: string;
  license: string;
  accent: string;
  tagline: Bilingual;
  categories: GalleryCategory[];
  items: GalleryItem[];
};

const CATEGORY_COPY: Record<GalleryCategoryId, Bilingual> = {
  backgrounds: { pt: "Fundos", en: "Backgrounds" },
  text: { pt: "Texto", en: "Text" },
  cards: { pt: "Cartões", en: "Cards" },
  navigation: { pt: "Navegação", en: "Navigation" },
  motion: { pt: "Movimento", en: "Motion" },
  cursor: { pt: "Cursor", en: "Cursor" },
  layout: { pt: "Layout", en: "Layout" },
  input: { pt: "Entrada", en: "Input" },
  feedback: { pt: "Feedback", en: "Feedback" },
  interaction: { pt: "Interação", en: "Interaction" },
  theme: { pt: "Tema", en: "Theme" },
};

const CATEGORY_DESC: Record<GalleryCategoryId, Bilingual> = {
  backgrounds: { pt: "Superfícies e fundos que não competem com o conteúdo.", en: "Surfaces and backgrounds that do not compete with content." },
  text: { pt: "Tratamento tipográfico e efeitos de leitura.", en: "Typographic treatment and reading effects." },
  cards: { pt: "Blocos de conteúdo com hierarquia própria.", en: "Content blocks with their own hierarchy." },
  navigation: { pt: "Formas de orientar e mover o utilizador.", en: "Ways to orient and move the user." },
  motion: { pt: "Movimento com propósito: entrada, ênfase e transição.", en: "Purposeful motion: entry, emphasis and transition." },
  cursor: { pt: "Resposta ao ponteiro sem esconder o cursor nativo.", en: "Pointer response without hiding the native cursor." },
  layout: { pt: "Estrutura, grelhas e adaptação a tamanhos.", en: "Structure, grids and adaptation to sizes." },
  input: { pt: "Controlos de entrada com validação e foco visível.", en: "Input controls with validation and visible focus." },
  feedback: { pt: "Estados do sistema: progresso, alerta e confirmação.", en: "System states: progress, alert and confirmation." },
  interaction: { pt: "Gestos, eventos e resposta direta ao utilizador.", en: "Gestures, events and direct user response." },
  theme: { pt: "Tokens, modos de cor e consistência visual.", en: "Tokens, colour modes and visual consistency." },
};

function buildGallery(source: ComponentSource): PlatformGallery {
  const meta = PLATFORM_CONFIG[source];
  const sourceMeta = COMPONENT_SOURCES[source];
  const components = componentsBySource(source);
  const items: GalleryItem[] = components.map((component) => {
    const detailEn = COMPONENT_DETAIL_EN[component.id];
    return {
      id: component.id,
      title: { pt: component.name, en: component.name },
      summary: {
        pt: component.description,
        en: COMPONENT_DESC_EN[component.id] ?? component.description,
      },
      category: component.category,
      kind: "component",
      componentId: component.id,
      implementation: {
        pt: `${component.technique} Dependência: ${component.dependency}. ${component.usage}`,
        en: detailEn
          ? `${detailEn.technique} Dependency: ${component.dependency}. ${detailEn.usage}`
          : `${component.technique} Dependency: ${component.dependency}.`,
      },
      controls: ["accent"],
    };
  });

  for (const spec of experiencesForSource(source)) {
    items.push({
      id: spec.id,
      title: spec.title,
      summary: spec.summary,
      category: spec.category,
      kind: "experience",
      experience: spec.engine,
      params: spec.params,
      config: {
        accent: meta.accent,
        speed: meta.speed,
        density: meta.density,
        label: `${meta.label} · ${spec.engine}`,
      },
      implementation: spec.implementation,
      controls: spec.controls,
    });
  }

  const categoryIds = Array.from(new Set(items.map((item) => item.category)));
  const order: GalleryCategoryId[] = [
    "motion",
    "interaction",
    "layout",
    "cards",
    "text",
    "backgrounds",
    "navigation",
    "input",
    "feedback",
    "cursor",
    "theme",
  ];
  const categories: GalleryCategory[] = order
    .filter((id) => categoryIds.includes(id))
    .map((id) => ({ id, label: CATEGORY_COPY[id], description: CATEGORY_DESC[id] }));

  return {
    slug: meta.slug,
    name: sourceMeta.name,
    source,
    sourceUrl: sourceMeta.url,
    license: sourceMeta.license,
    accent: meta.accent,
    tagline: meta.tagline,
    categories,
    items,
  };
}

export const PLATFORM_GALLERIES: PlatformGallery[] = PLATFORM_SOURCE_ORDER.map(buildGallery);

export const PLATFORM_GALLERY_BY_SLUG = new Map(PLATFORM_GALLERIES.map((gallery) => [gallery.slug, gallery]));

export const GALLERY_ITEM_BY_ID = new Map<string, { gallery: PlatformGallery; item: GalleryItem }>(
  PLATFORM_GALLERIES.flatMap((gallery) => gallery.items.map((item) => [item.id, { gallery, item }] as const)),
);

export function galleryForSource(source: ComponentSource): PlatformGallery | undefined {
  return PLATFORM_GALLERIES.find((gallery) => gallery.source === source);
}

export function galleryItemByComponentId(componentId: string): { gallery: PlatformGallery; item: GalleryItem } | undefined {
  return PLATFORM_GALLERIES.flatMap((gallery) =>
    gallery.items
      .filter((item) => item.componentId === componentId)
      .map((item) => ({ gallery, item })),
  )[0];
}

export function galleryItemsByCategory(gallery: PlatformGallery): { category: GalleryCategory; items: GalleryItem[] }[] {
  return gallery.categories.map((category) => ({
    category,
    items: gallery.items.filter((item) => item.category === category.id),
  }));
}

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategoryId, Bilingual> = CATEGORY_COPY;

export const COMPONENT_CATEGORY_IDS = COMPONENT_CATEGORIES.map((category) => category.id);
