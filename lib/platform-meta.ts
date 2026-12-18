import type { ComponentSource } from "@/lib/components";

export type PlatformBilingual = { pt: string; en: string };

export type PlatformMeta = {
  source: ComponentSource;
  slug: string;
  tagline: PlatformBilingual;
  accent: string;
  speed: number;
  density: number;
  label: string;
};

/**
 * Shared metadata for every design platform. Galleries, experiences and
 * integrations read from here so accents and slugs cannot drift apart.
 */
export const PLATFORM_CONFIG: Record<ComponentSource, PlatformMeta> = {
  "magic-ui": { source: "magic-ui", slug: "magic-ui", tagline: { pt: "Componentes React com brilho, movimento e acabamento de produto.", en: "React components with glow, motion and product finish." }, accent: "#e879f9", speed: 1, density: 2, label: "magic" },
  "react-bits": { source: "react-bits", slug: "react-bits", tagline: { pt: "Efeitos visuais em React, de texto a canvas e WebGL.", en: "Visual effects in React, from text to canvas and WebGL." }, accent: "#a3e635", speed: 1.1, density: 2, label: "bits" },
  aceternity: { source: "aceternity", slug: "aceternity-ui", tagline: { pt: "Blocos de marketing e efeitos para páginas de produto.", en: "Marketing blocks and effects for product pages." }, accent: "#22d3ee", speed: 1, density: 2, label: "acme" },
  "rare-ui": { source: "rare-ui", slug: "rare-ui", tagline: { pt: "Componentes raros com foco em detalhe e identidade.", en: "Rare components focused on detail and identity." }, accent: "#f59e0b", speed: 0.9, density: 2, label: "rare" },
  codrops: { source: "codrops", slug: "codrops", tagline: { pt: "Demos experimentais de interação e movimento para a web.", en: "Experimental interaction and motion demos for the web." }, accent: "#fb7185", speed: 1.2, density: 3, label: "codrops" },
  shadcn: { source: "shadcn", slug: "shadcn-ui", tagline: { pt: "Componentes acessíveis que vivem no teu código, não numa dependência fechada.", en: "Accessible components that live in your code, not in a closed dependency." }, accent: "#a1a1aa", speed: 1, density: 2, label: "shadcn" },
  motion: { source: "motion", slug: "motion", tagline: { pt: "Molas, gestos e transições para interfaces React.", en: "Springs, gestures and transitions for React interfaces." }, accent: "#c084fc", speed: 1.15, density: 2, label: "motion" },
  figma: { source: "figma", slug: "figma", tagline: { pt: "Referência de frames, variáveis e sistemas de design.", en: "Reference for frames, variables and design systems." }, accent: "#f24e1e", speed: 0.9, density: 2, label: "figma" },
  framer: { source: "framer", slug: "framer", tagline: { pt: "Layout responsivo e animação ligada a scroll.", en: "Responsive layout and scroll-linked animation." }, accent: "#3b82f6", speed: 1, density: 2, label: "framer" },
  penpot: { source: "penpot", slug: "penpot", tagline: { pt: "Design open source com grelhas, tokens e colaboração.", en: "Open-source design with grids, tokens and collaboration." }, accent: "#31efb8", speed: 0.95, density: 2, label: "penpot" },
  blender: { source: "blender", slug: "blender", tagline: { pt: "Referência de viewport 3D, modificadores e materiais.", en: "Reference for 3D viewport, modifiers and materials." }, accent: "#f97316", speed: 1, density: 2, label: "blender" },
  spline: { source: "spline", slug: "spline", tagline: { pt: "Cenas 3D interativas e eventos no browser.", en: "Interactive 3D scenes and events in the browser." }, accent: "#ec4899", speed: 1.1, density: 2, label: "spline" },
  rive: { source: "rive", slug: "rive", tagline: { pt: "Máquinas de estados e animação interativa em tempo real.", en: "State machines and real-time interactive animation." }, accent: "#38bdf8", speed: 1.05, density: 2, label: "rive" },
  gsap: { source: "gsap", slug: "gsap", tagline: { pt: "Linhas de tempo e scroll triggers para animação precisa.", en: "Timelines and scroll triggers for precise animation." }, accent: "#88ce02", speed: 1.2, density: 2, label: "gsap" },
  three: { source: "three", slug: "three-js", tagline: { pt: "Materiais, luzes e cenas 3D com WebGL.", en: "Materials, lights and 3D scenes with WebGL." }, accent: "#4cc9f0", speed: 1, density: 2, label: "three" },
  babylon: { source: "babylon", slug: "babylon-js", tagline: { pt: "Motor 3D completo com física e ciclos de render.", en: "Full 3D engine with physics and render loops." }, accent: "#fbbf24", speed: 1, density: 2, label: "babylon" },
  uiverse: { source: "uiverse", slug: "uiverse", tagline: { pt: "Componentes CSS e Tailwind da comunidade, prontos a adaptar.", en: "Community CSS and Tailwind components, ready to adapt." }, accent: "#a78bfa", speed: 1, density: 2, label: "uiverse" },
  "21st": { source: "21st", slug: "21st-dev", tagline: { pt: "Componentes de produto e marketing da comunidade 21st.dev.", en: "Product and marketing components from the 21st.dev community." }, accent: "#818cf8", speed: 1, density: 2, label: "21st" },
  "tailwind-plus": { source: "tailwind-plus", slug: "tailwind-plus", tagline: { pt: "Blocos de UI pagos da Tailwind Labs, com licença própria.", en: "Paid UI blocks from Tailwind Labs, with their own licence." }, accent: "#0ea5e9", speed: 1, density: 2, label: "plus" },
  hyperui: { source: "hyperui", slug: "hyperui", tagline: { pt: "Componentes Tailwind gratuitos para marketing e aplicações.", en: "Free Tailwind components for marketing and applications." }, accent: "#10b981", speed: 1, density: 2, label: "hyperui" },
};

export const PLATFORM_SOURCE_ORDER: ComponentSource[] = [
  "shadcn",
  "motion",
  "figma",
  "framer",
  "penpot",
  "blender",
  "spline",
  "rive",
  "gsap",
  "three",
  "babylon",
  "uiverse",
  "21st",
  "codrops",
  "tailwind-plus",
  "hyperui",
  "magic-ui",
  "react-bits",
  "aceternity",
  "rare-ui",
];

export const PLATFORM_SLUG_BY_SOURCE: Record<ComponentSource, string> = Object.fromEntries(
  PLATFORM_SOURCE_ORDER.map((source) => [source, PLATFORM_CONFIG[source].slug]),
) as Record<ComponentSource, string>;
