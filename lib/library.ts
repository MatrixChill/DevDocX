/**
 * Universal library index.
 *
 * The existing design components and Effect Atlas entries are the source of
 * truth for anything DevDocX has an interactive recreation of. External
 * resources are catalogued with their official URL, author, licence and a
 * preview mode; nothing here claims that an external resource may be copied.
 *
 * IDs are locale-independent. A saved item keeps the same id in PT and EN.
 */
import { DESIGN_COMPONENTS, COMPONENT_SOURCES, type ComponentDemo, type DesignComponent } from "@/lib/components";
import { EFFECT_ENTRIES, type EffectEntry } from "@/lib/effect-atlas";
import { COMPONENT_COPY_EN, EFFECT_COPY_EN } from "@/lib/library-copy-en";
import { EFFECT_COPY } from "@/lib/effect-atlas-en";
import { EXPANDED_LIBRARY } from "@/lib/library-expansion";
import { CATALOGUE_COMPONENTS } from "@/lib/library-catalogue";
import { CATALOGUE_MEDIA } from "@/lib/library-catalogue-media";
import { LIBRARY_028 } from "@/lib/library-expansion-028";
import { CREATIVE_038 } from "@/lib/library-creative-038";
import type { Locale } from "@/lib/i18n";

/** Purpose intents make the website galleries filterable by what someone is building. */
const SITE_PURPOSE_INTENTS: Record<string, string[]> = {
  "inspiration-awwwards": ["experimental website", "portfolio", "motion graphics", "3d"],
  "inspiration-cssda": ["experimental website", "animation", "motion graphics"],
  "inspiration-godly": ["experimental website", "portfolio", "art direction"],
  "inspiration-mobbin": ["mobile app", "dashboard", "ai interface"],
  "inspiration-refero": ["dashboard", "mobile app", "saas"],
  "inspiration-siteinspire": ["portfolio", "editorial design", "landing page"],
  "inspiration-lapa": ["landing page", "saas"],
  "inspiration-landbook": ["landing page", "saas", "e-commerce"],
  "inspiration-onepagelove": ["landing page", "portfolio", "one page"],
  "inspiration-minimal": ["editorial design", "portfolio", "typography"],
  "inspiration-behance": ["portfolio", "motion graphics", "illustration"],
  "inspiration-dribbble": ["portfolio", "dashboard", "mobile app"],
  "inspiration-designspiration": ["editorial design", "typography", "colour"],
  "inspiration-curated": ["landing page", "portfolio", "motion graphics"],
  "inspiration-footer": ["landing page", "editorial design"],
  "inspiration-saaslanding": ["landing page", "saas", "e-commerce"],
  "inspiration-landingfolio": ["landing page", "saas", "e-commerce"],
  "inspiration-pageflows": ["mobile app", "dashboard", "ai interface"],
};

export const LIBRARY_KINDS = ["component", "effect", "video", "inspiration", "asset3d"] as const;
export type LibraryKind = (typeof LIBRARY_KINDS)[number];

export const LIBRARY_AREAS = ["interface", "effects", "video", "3d", "development", "ai", "learning"] as const;

/** English display names for the entries whose Portuguese name is descriptive. */
const EFFECT_NAMES_EN: Record<string, string> = {
  "liquid-glass": "Liquid Glass",
  refraction: "Optical Refraction",
  particles: "Particles",
  "matrix-rain": "Matrix Digital Rain",
  "pointer-follow": "Pointer-following effects",
  shaders: "Shaders and WebGL",
  "depth-3d": "3D animation",
  orbs: "Orbs",
  "text-animations": "Text animation",
  transitions: "Transitions",
  magnetic: "Magnetic effects",
  "interactive-backgrounds": "Interactive backgrounds",
  "glass-cards": "3D cards",
  "liquid-navigation": "Animated navigation",
  aurora: "Aurora",
  microinteractions: "Microinteractions",
  "particle-text": "Particle Text",
  "liquid-metal": "Liquid Metal",
  "holographic-card": "Holographic Card",
  "particle-sphere": "Particle Sphere",
  "rgb-glitch": "RGB Glitch",
  "kinetic-type": "Kinetic Typography",
};

/** English names for the Effect Atlas families used as filters. */
export const EFFECT_FAMILY_EN: Record<string, string> = {
  "Vidro e refração": "Glass and refraction",
  Fundos: "Backgrounds",
  Interação: "Interaction",
  GPU: "GPU",
  Profundidade: "Depth",
  Tipografia: "Typography",
  Navegação: "Navigation",
  Superfícies: "Surfaces",
  Textura: "Texture",
  Materiais: "Materials",
};
export type LibraryArea = (typeof LIBRARY_AREAS)[number];

export type PreviewMode = "interactive" | "authorized" | "audiovisual" | "external";

export type LibraryItem = {
  id: string;
  kind: LibraryKind;
  area: LibraryArea;
  name: string;
  /** English display name when the Portuguese name is descriptive, not a brand. */
  nameEn?: string;
  source: string;
  sourceName: string;
  descriptionPt: string;
  descriptionEn?: string;
  translated: boolean;
  category: string;
  subcategory: string;
  tags: string[];
  intents: string[];
  technologies: string[];
  license: string;
  licenseNote?: string;
  pricing: "free" | "freemium" | "paid" | "unknown";
  preview: PreviewMode;
  /** Existing DevDocX demo, when this entry has an interactive recreation. */
  demo?: ComponentDemo;
  href: string;
  sourceUrl: string;
  docsUrl?: string;
  demoUrl?: string;
  author?: string;
  featured?: boolean;
  needsReview?: boolean;
  /** DevDocX has no authentic capture of this entry yet; the UI says so. */
  previewPending?: boolean;
  /** How the technique works, written by DevDocX from the official documentation. */
  techniquePt?: string;
  techniqueEn?: string;
  /** The result a person can expect, not a promise about the original product. */
  outcomePt?: string;
  outcomeEn?: string;
  difficulty?: "iniciante" | "intermédio" | "avançado";
  interactivity?: "passive" | "hover" | "pointer" | "scroll" | "drag" | "stateful";
};

type Extra = Omit<
  LibraryItem,
  "translated" | "tags" | "intents" | "technologies" | "preview" | "href" | "descriptionEn"
> & {
  tags?: string[];
  intents?: string[];
  technologies?: string[];
  preview?: PreviewMode;
  href?: string;
  descriptionEn?: string;
};

function extra(item: Extra): LibraryItem {
  return {
    ...item,
    descriptionEn: item.descriptionEn,
    translated: Boolean(item.descriptionEn),
    tags: item.tags ?? [],
    intents: item.intents ?? [],
    technologies: item.technologies ?? [],
    preview: item.preview ?? "external",
    href: item.href ?? `/library/item/${item.id}`,
  };
}

function fromComponent(component: DesignComponent): LibraryItem {
  const copy = COMPONENT_COPY_EN[component.id];
  return {
    id: `component-${component.id}`,
    kind: "component",
    area: "interface",
    name: component.name,
    source: component.source,
    sourceName: COMPONENT_SOURCES[component.source].name,
    descriptionPt: component.description,
    descriptionEn: copy?.description,
    translated: Boolean(copy),
    category: "interface-components",
    subcategory: component.category,
    tags: component.tags,
    intents: component.tags,
    technologies: [component.dependency, component.technique],
    license: component.license,
    licenseNote: component.licenseNote,
    pricing: "free",
    preview: "interactive",
    demo: component.demo,
    href: `/design/components/${component.id}`,
    sourceUrl: component.sourceUrl,
    author: COMPONENT_SOURCES[component.source].name,
    featured: ["split-text", "decrypted-text", "particle-text", "ripple-distortion", "shimmer-button", "fluid-orb"].includes(component.id),
  };
}

function fromEffect(effect: EffectEntry): LibraryItem {
  const copy = EFFECT_COPY_EN[effect.id];
  return {
    id: `effect-${effect.id}`,
    kind: "effect",
    area: "effects",
    name: effect.name,
    nameEn: EFFECT_NAMES_EN[effect.id],
    source: "devdocx",
    sourceName: "DevDocX",
    descriptionPt: effect.summary,
    descriptionEn: copy?.description,
    translated: Boolean(copy),
    category: "effects",
    subcategory: effect.family,
    tags: effect.tags,
    intents: effect.tags,
    // `tier` is the implementation requirement (css, canvas, webgl). The full
    // technique is editorial prose, so it belongs in its own bilingual field —
    // putting it here leaked Portuguese into the English requirements block.
    technologies: [effect.tier],
    techniquePt: effect.technique,
    techniqueEn: EFFECT_COPY[effect.id]?.technique,
    license: "MIT",
    licenseNote: "Demonstração original do DevDocX; as bibliotecas citadas mantêm as suas licenças.",
    pricing: "free",
    preview: "interactive",
    demo: effect.demo,
    href: `/effects/${effect.id}`,
    sourceUrl: "https://github.com/MatrixChill",
    author: "DevDocX",
    featured: ["liquid-glass", "particles", "text-animations", "transitions", "shaders"].includes(effect.id),
    needsReview: false,
  };
}

const EXTERNAL: LibraryItem[] = [
  extra({
    id: "video-remotion",
    kind: "video",
    area: "video",
    name: "Remotion",
    source: "remotion",
    sourceName: "Remotion",
    descriptionPt: "Vídeo programático em React, com composições, player e renderização por código.",
    descriptionEn: "Programmatic video in React, with compositions, a player and code-driven rendering.",
    category: "video-code",
    subcategory: "programmatic-video",
    tags: ["video", "react", "motion-graphics", "programmatic"],
    intents: ["create videos with code", "criar vídeos através de código", "animated captions", "legendas animadas"],
    technologies: ["React", "TypeScript", "ffmpeg"],
    license: "Remotion License",
    licenseNote: "Licença própria; confirma os limites para empresas e equipas antes de usar.",
    pricing: "freemium",
    sourceUrl: "https://www.remotion.dev/",
    docsUrl: "https://www.remotion.dev/docs/",
    demoUrl: "https://www.remotion.dev/docs/player/",
    author: "Remotion",
    featured: true,
  }),
  extra({
    id: "video-motion-canvas",
    kind: "video",
    area: "video",
    name: "Motion Canvas",
    source: "motion-canvas",
    sourceName: "Motion Canvas",
    descriptionPt: "Animações explicativas e motion graphics com uma timeline controlada por código TypeScript.",
    descriptionEn: "Explanatory animation and motion graphics with a TypeScript-controlled timeline.",
    category: "video-code",
    subcategory: "motion-graphics",
    tags: ["video", "typescript", "motion-graphics", "timeline"],
    intents: ["motion graphics", "explicar código", "create an intro"],
    technologies: ["TypeScript", "Canvas"],
    license: "MIT",
    pricing: "free",
    sourceUrl: "https://motioncanvas.io/",
    docsUrl: "https://motioncanvas.io/docs/",
    demoUrl: "https://motioncanvas.io/docs/",
    featured: true,
  }),
  extra({
    id: "video-ffmpeg",
    kind: "video",
    area: "video",
    name: "FFmpeg",
    source: "ffmpeg",
    sourceName: "FFmpeg",
    descriptionPt: "Linha de comandos para converter, cortar, compor e codificar vídeo e áudio.",
    descriptionEn: "Command-line toolkit to convert, trim, compose and encode video and audio.",
    category: "video-tools",
    subcategory: "encoding",
    tags: ["video", "cli", "encoding", "audio"],
    intents: ["convert video", "automatizar vídeo", "export webm"],
    technologies: ["C", "CLI"],
    license: "LGPL-2.1+ / GPL-2+ (build-dependent)",
    licenseNote: "A licença depende dos componentes ativados na build; verifica antes de redistribuir.",
    pricing: "free",
    sourceUrl: "https://ffmpeg.org/",
    docsUrl: "https://ffmpeg.org/documentation.html",
  }),
  extra({
    id: "video-blender",
    kind: "video",
    area: "3d",
    name: "Blender",
    source: "blender",
    sourceName: "Blender",
    descriptionPt: "Suite 3D completa para modelação, animação, renderização e composição.",
    descriptionEn: "Full 3D suite for modelling, animation, rendering and compositing.",
    category: "3d-tools",
    subcategory: "animation",
    tags: ["3d", "animation", "render", "video"],
    intents: ["3D animation", "animar um logótipo", "create a 3D scene"],
    technologies: ["Python", "Cycles", "EEVEE"],
    license: "GPL-2.0-or-later",
    pricing: "free",
    sourceUrl: "https://www.blender.org/",
    docsUrl: "https://docs.blender.org/",
    featured: true,
  }),
  extra({
    id: "video-davinci-resolve",
    kind: "video",
    area: "video",
    name: "DaVinci Resolve",
    source: "blackmagic",
    sourceName: "Blackmagic Design",
    descriptionPt: "Edição, correção de cor, VFX e pós-produção de áudio numa aplicação profissional.",
    descriptionEn: "Editing, colour correction, VFX and audio post-production in one professional application.",
    category: "video-tools",
    subcategory: "editing",
    tags: ["video", "editing", "colour", "vfx"],
    intents: ["edit a video", "cinematic transitions", "colour grading"],
    technologies: ["Desktop"],
    license: "Proprietary",
    pricing: "freemium",
    sourceUrl: "https://www.blackmagicdesign.com/products/davinciresolve",
    author: "Blackmagic Design",
  }),
  extra({
    id: "video-after-effects",
    kind: "video",
    area: "video",
    name: "Adobe After Effects",
    source: "adobe",
    sourceName: "Adobe",
    descriptionPt: "Composição e motion graphics para títulos, efeitos e animações de produto.",
    descriptionEn: "Compositing and motion graphics for titles, effects and product animation.",
    category: "video-tools",
    subcategory: "compositing",
    tags: ["video", "motion-graphics", "vfx", "titles"],
    intents: ["cinematic titles", "animar letras", "product animation"],
    technologies: ["Desktop"],
    license: "Proprietary",
    pricing: "paid",
    sourceUrl: "https://www.adobe.com/products/aftereffects.html",
    author: "Adobe",
  }),
  extra({
    id: "video-rive",
    kind: "video",
    area: "video",
    name: "Rive",
    source: "rive",
    sourceName: "Rive",
    descriptionPt: "Animações interativas com state machines, exportáveis para web, apps e jogos.",
    descriptionEn: "Interactive animation with state machines, exportable to web, apps and games.",
    category: "video-tools",
    subcategory: "interactive-animation",
    tags: ["animation", "state-machine", "interactive", "video"],
    intents: ["interactive logo", "animação de produto", "state machine"],
    technologies: ["Rive runtime", "WebGL"],
    license: "Proprietary editor; runtime licences vary",
    licenseNote: "O editor e os runtimes têm condições próprias; confirma a licença do runtime que vais distribuir.",
    pricing: "freemium",
    sourceUrl: "https://rive.app/",
    docsUrl: "https://rive.app/docs/",
  }),
  extra({
    id: "video-lottiefiles",
    kind: "video",
    area: "video",
    name: "LottieFiles",
    source: "lottiefiles",
    sourceName: "LottieFiles",
    descriptionPt: "Biblioteca e ferramentas para animações Lottie leves, com pré-visualização no browser.",
    descriptionEn: "Library and tools for lightweight Lottie animations, previewable in the browser.",
    category: "video-tools",
    subcategory: "lottie",
    tags: ["animation", "lottie", "json", "icons"],
    intents: ["lightweight animation", "animated icon", "microinteraction"],
    technologies: ["Lottie", "JSON"],
    license: "Proprietary platform; per-asset licences vary",
    pricing: "freemium",
    sourceUrl: "https://lottiefiles.com/",
  }),
  extra({
    id: "video-manim",
    kind: "video",
    area: "video",
    name: "Manim",
    source: "manim",
    sourceName: "Manim Community",
    descriptionPt: "Animações matemáticas programáticas, usadas para explicar algoritmos e conceitos.",
    descriptionEn: "Programmatic mathematical animation for explaining algorithms and concepts.",
    category: "video-code",
    subcategory: "explainer",
    tags: ["python", "math", "animation", "explainer"],
    intents: ["explain an algorithm", "mathematical animation", "technical video"],
    technologies: ["Python"],
    license: "MIT",
    pricing: "free",
    sourceUrl: "https://www.manim.community/",
    docsUrl: "https://docs.manim.community/",
  }),
  extra({
    id: "video-synfig",
    kind: "video",
    area: "video",
    name: "Synfig Studio",
    source: "synfig",
    sourceName: "Synfig",
    descriptionPt: "Animação 2D vetorial open source para personagens, títulos e motion graphics.",
    descriptionEn: "Open-source 2D vector animation for characters, titles and motion graphics.",
    category: "video-tools",
    subcategory: "2d-animation",
    tags: ["2d", "animation", "vector", "open-source"],
    intents: ["2D animation", "animated title", "vector motion"],
    technologies: ["Desktop"],
    license: "GPL-3.0",
    pricing: "free",
    sourceUrl: "https://www.synfig.org/",
  }),
  extra({
    id: "video-kdenlive",
    kind: "video",
    area: "video",
    name: "Kdenlive",
    source: "kdenlive",
    sourceName: "KDE",
    descriptionPt: "Editor de vídeo não linear open source, com timeline multipista e efeitos.",
    descriptionEn: "Open-source non-linear video editor with a multi-track timeline and effects.",
    category: "video-tools",
    subcategory: "editing",
    tags: ["video", "editing", "open-source", "timeline"],
    intents: ["edit video", "open source editor", "cut a clip"],
    technologies: ["Desktop"],
    license: "GPL-2.0-or-later",
    pricing: "free",
    sourceUrl: "https://kdenlive.org/",
  }),
  extra({
    id: "video-shotcut",
    kind: "video",
    area: "video",
    name: "Shotcut",
    source: "shotcut",
    sourceName: "Meltytech",
    descriptionPt: "Editor de vídeo simples e multiplataforma, sem assinatura.",
    descriptionEn: "Simple cross-platform video editor with no subscription.",
    category: "video-tools",
    subcategory: "editing",
    tags: ["video", "editing", "cross-platform"],
    intents: ["simple video editor", "cut a video", "free editor"],
    technologies: ["Desktop"],
    license: "GPL-3.0",
    pricing: "free",
    sourceUrl: "https://shotcut.org/",
  }),
  extra({
    id: "video-piskel",
    kind: "video",
    area: "video",
    name: "Piskel",
    source: "piskel",
    sourceName: "Piskel",
    descriptionPt: "Editor de pixel art e sprites animados, no browser ou como aplicação.",
    descriptionEn: "Pixel-art and animated-sprite editor, in the browser or as an app.",
    category: "video-tools",
    subcategory: "pixel-art",
    tags: ["pixel-art", "sprites", "animation", "browser"],
    intents: ["pixel art", "sprite animation", "game asset"],
    technologies: ["Canvas", "Web"],
    license: "Apache-2.0",
    pricing: "free",
    sourceUrl: "https://www.piskelapp.com/",
  }),

  ...[
    ["inspiration-saaslanding", "SaaS Landing Page", "https://saaslandingpage.com/", "Galeria de landing pages de produtos SaaS, organizada por indústria e estilo.", "A gallery of SaaS product landing pages, organised by industry and style.", ["landing-pages", "saas", "conversion"]],
    ["inspiration-landingfolio", "Landingfolio", "https://www.landingfolio.com/", "Landing pages e componentes reais, com filtros por indústria e secção.", "Real landing pages and components, filtered by industry and section.", ["landing-pages", "components", "sections"]],
    ["inspiration-pageflows", "Page Flows", "https://pageflows.com/", "Gravações de fluxos reais em aplicações web e mobile, úteis para desenhar interações.", "Recordings of real web and mobile product flows, useful for designing interactions.", ["mobile", "flows", "ux"]],
    ["inspiration-awwwards", "Awwwards", "https://www.awwwards.com/", "Curadoria de websites com foco em design, interação e experimentação.", "Curated websites focused on design, interaction and experimentation.", ["websites", "awards", "experimental"]],
    ["inspiration-cssda", "CSS Design Awards", "https://www.cssdesignawards.com/", "Galeria de sites premiados com ênfase em CSS, interface e movimento.", "Award gallery emphasising CSS, interface and motion.", ["css", "awards", "websites"]],
    ["inspiration-godly", "Godly", "https://godly.website/", "Referências de websites com direção de arte forte e interações invulgares.", "Website references with strong art direction and unusual interaction.", ["art-direction", "websites", "motion"]],
    ["inspiration-mobbin", "Mobbin", "https://mobbin.com/", "Padrões reais de aplicações mobile e web, organizados por fluxo.", "Real mobile and web app patterns, organised by flow.", ["mobile", "patterns", "ux"]],
    ["inspiration-refero", "Refero", "https://refero.design/", "Biblioteca de ecrãs de produtos digitais para investigação visual.", "Library of digital product screens for visual research.", ["screens", "saas", "mobile"]],
    ["inspiration-siteinspire", "SiteInspire", "https://www.siteinspire.com/", "Seleção de websites por estilo, tipo e indústria.", "A selection of websites by style, type and industry.", ["websites", "minimal", "editorial"]],
    ["inspiration-lapa", "Lapa Ninja", "https://www.lapa.ninja/", "Landing pages reais com filtros por indústria e estilo.", "Real landing pages filtered by industry and style.", ["landing-pages", "saas", "inspiration"]],
    ["inspiration-landbook", "Land-book", "https://www.land-book.com/", "Galeria de landing pages organizada por indústria e tipo de produto.", "Landing-page gallery organised by industry and product type.", ["landing-pages", "startup", "gallery"]],
    ["inspiration-onepagelove", "One Page Love", "https://onepagelove.com/", "Sites de uma página e templates, com curadoria de longa data.", "One-page sites and templates with long-running curation.", ["one-page", "templates", "websites"]],
    ["inspiration-minimal", "Minimal Gallery", "https://minimal.gallery/", "Referências de design minimalista, tipografia e composição.", "Minimalist design, typography and composition references.", ["minimal", "typography", "editorial"]],
    ["inspiration-behance", "Behance", "https://www.behance.net/", "Portfólios e projetos criativos de design, ilustração e motion.", "Creative portfolios and projects across design, illustration and motion.", ["portfolio", "design", "motion"]],
    ["inspiration-dribbble", "Dribbble", "https://dribbble.com/", "Trabalho visual de designers, útil para explorar detalhes e direções.", "Visual work from designers, useful for details and directions.", ["design", "ui", "illustration"]],
    ["inspiration-designspiration", "Designspiration", "https://www.designspiration.com/", "Mosaico de referências visuais por cor, tema e tipografia.", "Visual reference mosaic by colour, theme and typography.", ["colour", "typography", "reference"]],
    ["inspiration-curated", "Curated", "https://www.curated.design/", "Newsletter e galeria de design digital com curadoria semanal.", "Digital design newsletter and gallery with weekly curation.", ["newsletter", "websites", "design"]],
    ["inspiration-footer", "Footer", "https://www.footer.design/", "Galeria dedicada a footers, um detalhe raramente colecionado.", "A gallery dedicated to footers, a rarely collected detail.", ["footer", "layout", "detail"]],
  ].map(([id, name, sourceUrl, descriptionPt, descriptionEn, tags]) =>
    extra({
      id: String(id),
      kind: "inspiration",
      area: "interface",
      name: String(name),
      source: "inspiration",
      sourceName: String(name),
      descriptionPt: String(descriptionPt),
      descriptionEn: String(descriptionEn),
      category: "inspiration",
      subcategory: "website-gallery",
      tags: tags as string[],
      intents: [
        "design inspiration",
        "referências para um site",
        "modern website",
        ...(SITE_PURPOSE_INTENTS[String(id)] ?? []),
      ],
      technologies: ["Web"],
      license: "Proprietary platform; linked work belongs to its authors",
      licenseNote: "A plataforma e os sites ligados mantêm os direitos dos respetivos autores; isto é uma referência, não uma licença de reutilização.",
      pricing: "freemium",
      sourceUrl: String(sourceUrl),
    }),
  ),

  ...[
    ["asset-poly-haven", "Poly Haven", "https://polyhaven.com/", "HDRIs, texturas e modelos com licença CC0, sem necessidade de atribuição.", "CC0 HDRIs, textures and models with no attribution requirement.", "CC0-1.0"],
    ["asset-ambientcg", "ambientCG", "https://ambientcg.com/", "Texturas PBR e materiais CC0 para renderização e jogos.", "CC0 PBR textures and materials for rendering and games.", "CC0-1.0"],
    ["asset-blenderkit", "BlenderKit", "https://www.blenderkit.com/", "Biblioteca integrada no Blender com assets gratuitos e pagos.", "Blender-integrated library with free and paid assets.", "Per-asset licences"],
    ["asset-sketchfab", "Sketchfab", "https://sketchfab.com/", "Modelos 3D com pré-visualização no browser e licenças por modelo.", "3D models with browser preview and per-model licences.", "Per-model licences"],
    ["asset-mixamo", "Mixamo", "https://www.mixamo.com/", "Personagens e animações de esqueleto prontas a usar com uma conta Adobe.", "Rigged characters and skeleton animations with an Adobe account.", "Proprietary"],
    ["asset-kenney", "Kenney", "https://kenney.nl/", "Kits de assets para jogos, com estilo coerente e licença CC0.", "Game asset kits with a coherent style and CC0 licence.", "CC0-1.0"],
    ["asset-opengameart", "OpenGameArt", "https://opengameart.org/", "Arte para jogos com licenças variadas, declaradas por ficheiro.", "Game art with varied licences declared per file.", "Per-asset licences"],
    ["asset-spline", "Spline", "https://spline.design/", "Editor 3D no browser com exportação para web e interações.", "Browser 3D editor with web export and interaction.", "Proprietary"],
    ["asset-cgtrader", "CGTrader", "https://www.cgtrader.com/", "Marketplace de modelos 3D, com licenças comerciais por compra.", "3D model marketplace with per-purchase commercial licences.", "Per-purchase licences"],
  ].map(([id, name, sourceUrl, descriptionPt, descriptionEn, license]) =>
    extra({
      id: String(id),
      kind: "asset3d",
      area: "3d",
      name: String(name),
      source: "3d-assets",
      sourceName: String(name),
      descriptionPt: String(descriptionPt),
      descriptionEn: String(descriptionEn),
      category: "3d-assets",
      subcategory: "models-textures",
      tags: ["3d", "assets", "textures", "models"],
      intents: ["free 3D models", "modelos 3D gratuitos", "textures", "HDRI"],
      technologies: ["3D", "WebGL"],
      license: String(license),
      licenseNote: "Verifica a licença de cada asset; a plataforma pode agregar licenças diferentes.",
      pricing: String(license).includes("Per-") || String(license) === "Proprietary" ? "freemium" : "free",
      sourceUrl: String(sourceUrl),
      featured: ["asset-poly-haven", "asset-ambientcg", "asset-kenney"].includes(String(id)),
    }),
  ),
];

const UI_LAB_042: LibraryItem[] = [
  extra({ id: "component-ui-lab-file-explorer", kind: "component", area: "interface", name: "Explorador de ficheiros", source: "devdocx", sourceName: "DevDocX", descriptionPt: "Explorador de ficheiros com árvore, pesquisa, seleção e vista em lista ou grelha.", descriptionEn: "File explorer with tree, search, selection and list or grid view.", category: "interface-components", subcategory: "file-explorer", tags: ["files", "tree", "search", "ui"], intents: ["file explorer", "explorador de ficheiros"], technologies: ["React", "TypeScript"], license: "MIT", pricing: "free", preview: "external", href: "/ui-lab", demoUrl: "/ui-lab", sourceUrl: "https://github.com/MatrixChill", featured: true }),
  extra({ id: "component-ui-lab-code-editor", kind: "component", area: "interface", name: "Editor de código", source: "devdocx", sourceName: "DevDocX", descriptionPt: "Editor com abas, linhas numeradas, pesquisa e cópia.", descriptionEn: "Editor with tabs, line numbers, search and copy.", category: "interface-components", subcategory: "code-editor", tags: ["editor", "code", "tabs"], intents: ["code editor", "editor de código"], technologies: ["React", "TypeScript"], license: "MIT", pricing: "free", preview: "external", href: "/ui-lab", demoUrl: "/ui-lab", sourceUrl: "https://github.com/MatrixChill" }),
  extra({ id: "component-ui-lab-terminal", kind: "component", area: "interface", name: "Terminal educativo", source: "devdocx", sourceName: "DevDocX", descriptionPt: "Terminal simulado com comandos, histórico e autocompletar.", descriptionEn: "Simulated terminal with commands, history and autocomplete.", category: "interface-components", subcategory: "terminal", tags: ["terminal", "cli", "demo"], intents: ["terminal", "terminal educativo"], technologies: ["React", "TypeScript"], license: "MIT", pricing: "free", preview: "external", href: "/ui-lab", demoUrl: "/ui-lab", sourceUrl: "https://github.com/MatrixChill" }),
  extra({ id: "component-ui-lab-liquid-dock", kind: "component", area: "interface", name: "Dock Liquid Glass", source: "devdocx", sourceName: "DevDocX", descriptionPt: "Dock com magnificação por distância e navegação por teclado.", descriptionEn: "Dock with distance magnification and keyboard navigation.", category: "interface-components", subcategory: "dock", tags: ["dock", "liquid-glass", "navigation"], intents: ["dock", "liquid glass"], technologies: ["React", "TypeScript"], license: "MIT", pricing: "free", preview: "external", href: "/ui-lab", demoUrl: "/ui-lab", sourceUrl: "https://github.com/MatrixChill" }),
  extra({ id: "component-ui-lab-workflow-builder", kind: "component", area: "interface", name: "Workflow Builder", source: "devdocx", sourceName: "DevDocX", descriptionPt: "Editor visual de workflows com nós, ligações, arrastar, zoom, deslocação, configuração e execução simulada.", descriptionEn: "Visual workflow editor with nodes, links, drag, zoom, pan, configuration and simulated execution.", category: "interface-components", subcategory: "workflow", tags: ["workflow", "nodes", "drag", "zoom"], intents: ["workflow", "builder"], technologies: ["React", "TypeScript"], license: "MIT", pricing: "free", preview: "external", href: "/ui-lab", demoUrl: "/ui-lab", sourceUrl: "https://github.com/MatrixChill" }),
  extra({ id: "component-ui-lab-observability-dashboard", kind: "component", area: "interface", name: "Dashboard de observabilidade", source: "devdocx", sourceName: "DevDocX", descriptionPt: "Dashboard com métricas simuladas, filtros temporais, tabelas e estados.", descriptionEn: "Dashboard with simulated metrics, time filters, tables and states.", category: "interface-components", subcategory: "dashboard", tags: ["dashboard", "metrics", "observability"], intents: ["dashboard", "observability"], technologies: ["React", "TypeScript"], license: "MIT", pricing: "free", preview: "external", href: "/ui-lab", demoUrl: "/ui-lab", sourceUrl: "https://github.com/MatrixChill" }),
  extra({ id: "component-ui-lab-ai-interface", kind: "component", area: "interface", name: "Interface de IA", source: "devdocx", sourceName: "DevDocX", descriptionPt: "Interface de IA com seletor de modelos, histórico, streaming, cancelamento e blocos de código.", descriptionEn: "AI interface with model selector, history, streaming, cancellation and code blocks.", category: "interface-components", subcategory: "ai-interface", tags: ["ai", "chat", "streaming"], intents: ["ai interface", "chat"], technologies: ["React", "TypeScript"], license: "MIT", pricing: "free", preview: "external", href: "/ui-lab", demoUrl: "/ui-lab", sourceUrl: "https://github.com/MatrixChill" }),
];

export const LIBRARY_ITEMS: LibraryItem[] = [
  ...DESIGN_COMPONENTS.map(fromComponent),
  ...EFFECT_ENTRIES.map(fromEffect),
  ...EXTERNAL,
  ...EXPANDED_LIBRARY,
  ...CATALOGUE_COMPONENTS,
  ...CATALOGUE_MEDIA,
  ...LIBRARY_028,
  ...CREATIVE_038,
  ...UI_LAB_042,
];

export const LIBRARY_BY_ID = new Map(LIBRARY_ITEMS.map((item) => [item.id, item]));

export const LIBRARY_STATS = {
  total: LIBRARY_ITEMS.length,
  interactive: LIBRARY_ITEMS.filter((item) => item.preview === "interactive").length,
  external: LIBRARY_ITEMS.filter((item) => item.preview === "external").length,
  components: LIBRARY_ITEMS.filter((item) => item.kind === "component").length,
  effects: LIBRARY_ITEMS.filter((item) => item.kind === "effect").length,
  video: LIBRARY_ITEMS.filter((item) => item.kind === "video").length,
  inspiration: LIBRARY_ITEMS.filter((item) => item.kind === "inspiration").length,
  assets3d: LIBRARY_ITEMS.filter((item) => item.kind === "asset3d").length,
  translated: LIBRARY_ITEMS.filter((item) => item.translated).length,
  worlds: 8,
};

export const LIBRARY_DUPLICATE_IDS = LIBRARY_ITEMS.filter(
  (item, index) => LIBRARY_ITEMS.findIndex((candidate) => candidate.id === item.id) !== index,
);

export const KIND_LABELS: Record<LibraryKind, { pt: string; en: string }> = {
  component: { pt: "Componentes", en: "Components" },
  effect: { pt: "Efeitos", en: "Effects" },
  video: { pt: "Vídeo e motion", en: "Video & motion" },
  inspiration: { pt: "Inspiração", en: "Inspiration" },
  asset3d: { pt: "3D e recursos", en: "3D & resources" },
};

const PREVIEW_LABELS: Record<PreviewMode, { pt: string; en: string }> = {
  interactive: { pt: "Demonstração interativa", en: "Interactive demo" },
  authorized: { pt: "Demonstração autorizada", en: "Authorised demo" },
  audiovisual: { pt: "Pré-visualização audiovisual", en: "Audiovisual preview" },
  external: { pt: "Demonstração externa", en: "External demo" },
};

export function libraryPreviewModeLabel(mode: PreviewMode, locale: Locale) {
  return PREVIEW_LABELS[mode][locale];
}

export function nameFor(item: LibraryItem, locale: Locale) {
  return locale === "en" && item.nameEn ? item.nameEn : item.name;
}

/** Readable label for a library subcategory slug in both languages. */
const SUBCATEGORY_LABELS: Record<string, { pt: string; en: string }> = {
  navigation: { pt: "Navegação", en: "Navigation" },
  layout: { pt: "Layout", en: "Layout" },
  backgrounds: { pt: "Fundos", en: "Backgrounds" },
  feedback: { pt: "Feedback", en: "Feedback" },
  forms: { pt: "Formulários", en: "Forms" },
  overlays: { pt: "Sobreposições", en: "Overlays" },
  cards: { pt: "Cartões", en: "Cards" },
  motion: { pt: "Movimento", en: "Motion" },
  text: { pt: "Texto", en: "Text" },
  "website-gallery": { pt: "Galerias de websites", en: "Website galleries" },
  data: { pt: "Dados", en: "Data" },
  platform: { pt: "Plataforma", en: "Platform" },
  cursor: { pt: "Cursor", en: "Cursor" },
  icons: { pt: "Ícones", en: "Icons" },
  product: { pt: "Produto", en: "Product" },
  "models-textures": { pt: "Modelos e texturas", en: "Models and textures" },
  dashboards: { pt: "Dashboards", en: "Dashboards" },
  studio: { pt: "Estúdio", en: "Studio" },
  input: { pt: "Entrada", en: "Input" },
  materials: { pt: "Materiais", en: "Materials" },
  shaders: { pt: "Shaders", en: "Shaders" },
  carousels: { pt: "Carrosséis", en: "Carousels" },
  saas: { pt: "SaaS", en: "SaaS" },
  palettes: { pt: "Paletas", en: "Palettes" },
  particles: { pt: "Partículas", en: "Particles" },
  buttons: { pt: "Botões", en: "Buttons" },
  portfolio: { pt: "Portfólio", en: "Portfolio" },
  animation: { pt: "Animação", en: "Animation" },
  typography: { pt: "Tipografia", en: "Typography" },
  models: { pt: "Modelos", en: "Models" },
  calendars: { pt: "Calendários", en: "Calendars" },
  "interactive-animation": { pt: "Animação interativa", en: "Interactive animation" },
  "design-system": { pt: "Sistema de design", en: "Design system" },
  chat: { pt: "Chat", en: "Chat" },
  photography: { pt: "Fotografia", en: "Photography" },
  "motion-graphics": { pt: "Motion graphics", en: "Motion graphics" },
  editing: { pt: "Edição", en: "Editing" },
  interaction: { pt: "Interação", en: "Interaction" },
  lighting: { pt: "Iluminação", en: "Lighting" },
  physics: { pt: "Física", en: "Physics" },
  dashboard: { pt: "Dashboard", en: "Dashboard" },
  fonts: { pt: "Tipografias", en: "Fonts" },
  illustrations: { pt: "Ilustrações", en: "Illustrations" },
  "2d-animation": { pt: "Animação 2D", en: "2D animation" },
  ai: { pt: "IA", en: "AI" },
  geometry: { pt: "Geometria", en: "Geometry" },
  "motion-tool": { pt: "Ferramenta de motion", en: "Motion tool" },
  "video-framework": { pt: "Framework de vídeo", en: "Video framework" },
  command: { pt: "Comandos", en: "Command" },
  loading: { pt: "Carregamento", en: "Loading" },
  editorial: { pt: "Editorial", en: "Editorial" },
  experimental: { pt: "Experimental", en: "Experimental" },
  "3d-engine": { pt: "Motor 3D", en: "3D engine" },
  "music-production": { pt: "Produção musical", en: "Music production" },
  music: { pt: "Música", en: "Music" },
  "sound-effects": { pt: "Efeitos sonoros", en: "Sound effects" },
  mockups: { pt: "Mockups", en: "Mockups" },
  borders: { pt: "Bordas", en: "Borders" },
  light: { pt: "Luz", en: "Light" },
  "programmatic-video": { pt: "Vídeo programático", en: "Programmatic video" },
  encoding: { pt: "Codificação", en: "Encoding" },
  compositing: { pt: "Composição", en: "Compositing" },
  lottie: { pt: "Lottie", en: "Lottie" },
  explainer: { pt: "Explicativo", en: "Explainer" },
  "pixel-art": { pt: "Pixel art", en: "Pixel art" },
  audio: { pt: "Áudio", en: "Audio" },
  "component-registry": { pt: "Registo de componentes", en: "Component registry" },
  "interface-components": { pt: "Componentes de interface", en: "Interface components" },
  "snippet-gallery": { pt: "Galerias de snippets", en: "Snippet galleries" },
  "shader-gallery": { pt: "Galerias de shaders", en: "Shader galleries" },
  "gradient-tool": { pt: "Ferramenta de gradientes", en: "Gradient tool" },
  "experiment-hub": { pt: "Hub de experiências", en: "Experiment hub" },
  "3d-editor": { pt: "Editor 3D", en: "3D editor" },
  "shader-library": { pt: "Biblioteca de shaders", en: "Shader library" },
  "desktop-app": { pt: "Aplicação desktop", en: "Desktop app" },
  "landing-page": { pt: "Landing page", en: "Landing page" },
  "apple-design": { pt: "Design Apple", en: "Apple design" },
  cyberpunk: { pt: "Cyberpunk", en: "Cyberpunk" },
  ecommerce: { pt: "E-commerce", en: "E-commerce" },
  gaming: { pt: "Jogos", en: "Gaming" },
  "creative-coding": { pt: "Programação criativa", en: "Creative coding" },
  "2d": { pt: "2D", en: "2D" },
  "motion-editor": { pt: "Editor de motion", en: "Motion editor" },
  "webgl-images": { pt: "Imagens WebGL", en: "WebGL images" },
  "physics-3d": { pt: "Física 3D", en: "3D physics" },
  "smooth-scroll": { pt: "Scroll suave", en: "Smooth scroll" },
  fluids: { pt: "Fluidos", en: "Fluids" },
  "interactive-motion": { pt: "Movimento interativo", en: "Interactive motion" },
  vfx: { pt: "VFX", en: "VFX" },
  "audio-editing": { pt: "Edição de áudio", en: "Audio editing" },
  "music-code": { pt: "Música em código", en: "Music code" },
  "music-composition": { pt: "Composição musical", en: "Music composition" },
  stock: { pt: "Stock", en: "Stock" },
  capture: { pt: "Captura", en: "Capture" },
  gradients: { pt: "Gradientes", en: "Gradients" },
  textures: { pt: "Texturas", en: "Textures" },
  diagrams: { pt: "Diagramas", en: "Diagrams" },
  code: { pt: "Código", en: "Code" },
  orbits: { pt: "Órbitas", en: "Orbits" },
  lists: { pt: "Listas", en: "Lists" },
  scroll: { pt: "Scroll", en: "Scroll" },
  "hdri-models-textures": { pt: "HDRI, modelos e texturas", en: "HDRI, models and textures" },
  "file-explorer": { pt: "Explorador de ficheiros", en: "File explorer" },
  "code-editor": { pt: "Editor de código", en: "Code editor" },
  terminal: { pt: "Terminal", en: "Terminal" },
  dock: { pt: "Dock", en: "Dock" },
  workflow: { pt: "Workflow", en: "Workflow" },
  "ai-interface": { pt: "Interface de IA", en: "AI interface" },
  "3d": { pt: "3D", en: "3D" },
};

export function subcategoryLabel(slug: string, locale: Locale): string {
  const mapped = SUBCATEGORY_LABELS[slug];
  if (mapped) return mapped[locale];
  // Families already written as readable Portuguese labels (Effect Atlas).
  if (locale === "en" && EFFECT_FAMILY_EN[slug]) return EFFECT_FAMILY_EN[slug];
  if (/[A-ZÀ-Ý]/.test(slug) || /\s/.test(slug)) return slug;
  const words = slug.replace(/[-_/]+/g, " ").trim();
  return locale === "en" ? words.replace(/\b\w/g, (letter) => letter.toUpperCase()) : words;
}

/** Localised family/subcategory shown in cards and filters. */
export function subcategoryFor(item: LibraryItem, locale: Locale) {
  return subcategoryLabel(item.subcategory, locale);
}

export function previewLabel(mode: PreviewMode, locale: Locale) {
  return PREVIEW_LABELS[mode][locale];
}

export function kindLabel(kind: LibraryKind, locale: Locale) {
  return KIND_LABELS[kind][locale === "pt" ? "pt" : "en"];
}

export function descriptionFor(item: LibraryItem, locale: Locale) {
  if (locale === "pt") return { text: item.descriptionPt, translated: false };
  if (item.descriptionEn) return { text: item.descriptionEn, translated: true };
  return { text: item.descriptionPt, translated: false };
}

export function libraryHref(item: LibraryItem, locale: Locale) {
  return item.href;
}

/* ------------------------------------------------------------------ worlds */

/**
 * The library is not one endless grid. Each world groups the entries that
 * answer the same question and gives them their own gallery, palette and copy.
 * Worlds reuse the same records: no second catalogue, no duplicated ids.
 */
export type LibraryWorld = {
  id: string;
  titlePt: string;
  titleEn: string;
  introPt: string;
  introEn: string;
  glyph: string;
  palette: DemoPaletteId;
  /** Where the world sends the visitor. */
  href: string;
  /** Library filter; absent for gateway worlds that own their page. */
  filter?: {
    kinds?: LibraryKind[];
    areas?: LibraryArea[];
    categories?: string[];
    tags?: string[];
  };
  gateway?: { labelPt: string; labelEn: string; href: string; hintPt: string; hintEn: string }[];
};

export const LIBRARY_WORLDS: LibraryWorld[] = [
  {
    id: "interfaces",
    titlePt: "Interfaces",
    titleEn: "Interfaces",
    introPt: "Botões, cartões, menus, navbars, formulários, dashboards e layouts que podes ver a funcionar.",
    introEn: "Buttons, cards, menus, navbars, forms, dashboards and layouts you can see working.",
    glyph: "</>",
    palette: "ice",
    href: "/library/world/interfaces",
    filter: { kinds: ["component"], areas: ["interface"] },
  },
  {
    id: "effects",
    titlePt: "Efeitos e animações",
    titleEn: "Effects and animation",
    introPt: "Letras, partículas, fundos, cursor, scroll, física, fluidos e shaders.",
    introEn: "Type, particles, backgrounds, cursor, scroll, physics, fluids and shaders.",
    glyph: "✦",
    palette: "violet",
    href: "/library/world/effects",
    filter: { areas: ["effects"] },
  },
  {
    id: "glass",
    titlePt: "Liquid Glass e materiais",
    titleEn: "Liquid Glass and materials",
    introPt: "Vidro fosco, refração, vidro ótico, metal, holografia, reflexos e cáusticas.",
    introEn: "Frosted glass, refraction, optical glass, metal, holography, reflections and caustics.",
    glyph: "◈",
    palette: "ocean",
    href: "/library/world/glass",
    filter: { tags: ["glass", "liquid", "refraction", "metal", "holographic", "chrome", "caustics"] },
  },
  {
    id: "orbits",
    titlePt: "Orbs e 3D",
    titleEn: "Orbs and 3D",
    introPt: "Esferas, geometria procedural, modelos, texturas, materiais, iluminação e animações espaciais.",
    introEn: "Spheres, procedural geometry, models, textures, materials, lighting and spatial animation.",
    glyph: "◇",
    palette: "gold",
    href: "/library/world/orbits",
    filter: { areas: ["3d"] },
  },
  {
    id: "motion",
    titlePt: "Vídeo e motion graphics",
    titleEn: "Video and motion graphics",
    introPt: "Intros, títulos, legendas, transições, loops, animação de logótipo e vídeo por código.",
    introEn: "Intros, titles, captions, transitions, loops, logo animation and code-driven video.",
    glyph: "▶",
    palette: "sunset",
    href: "/library/world/motion",
    filter: { kinds: ["video"] },
  },
  {
    id: "inspiration",
    titlePt: "Design e inspiração",
    titleEn: "Design and inspiration",
    introPt: "Portfólios, landing pages, interfaces mobile, design systems, tipografia, ícones e paletas.",
    introEn: "Portfolios, landing pages, mobile interfaces, design systems, typography, icons and palettes.",
    glyph: "◫",
    palette: "chrome",
    href: "/library/world/inspiration",
    filter: { kinds: ["inspiration"] },
  },
  {
    id: "prompts",
    titlePt: "Prompts e inteligência artificial",
    titleEn: "Prompts and artificial intelligence",
    introPt: "Prompts com contexto e critérios, skills, MCPs, plugins e assistentes que trabalham sobre o catálogo.",
    introEn: "Prompts with context and criteria, skills, MCPs, plugins and assistants that work over the catalogue.",
    glyph: "✧",
    palette: "matrix",
    href: "/library/world/prompts",
    gateway: [
      { labelPt: "Prompts", labelEn: "Prompts", href: "/prompts", hintPt: "Contexto, variáveis e critérios de aceitação.", hintEn: "Context, variables and acceptance criteria." },
      { labelPt: "Prompt Studio", labelEn: "Prompt Studio", href: "/prompts/studio", hintPt: "Monta e copia um prompt completo.", hintEn: "Assemble and copy a complete prompt." },
      { labelPt: "Skills", labelEn: "Skills", href: "/skills", hintPt: "Capacidades verificadas para agentes.", hintEn: "Verified capabilities for agents." },
      { labelPt: "Build My Vision", labelEn: "Build My Vision", href: "/vision", hintPt: "Da ideia ao plano com fontes.", hintEn: "From idea to a plan with sources." },
    ],
  },
  {
    id: "development",
    titlePt: "Desenvolvimento geral",
    titleEn: "General development",
    introPt: "Linguagens, frameworks, bases de dados, segurança, produtividade, automação e ferramentas.",
    introEn: "Languages, frameworks, databases, security, productivity, automation and tooling.",
    glyph: "⌘",
    palette: "mono",
    href: "/library/world/development",
    gateway: [
      { labelPt: "Catálogo completo", labelEn: "Full catalogue", href: "/explore", hintPt: "Todos os recursos com preço e licença.", hintEn: "Every resource with price and licence." },
      { labelPt: "Trilhas", labelEn: "Trails", href: "/tutorials", hintPt: "Aprender com uma progressão.", hintEn: "Learn with a progression." },
      { labelPt: "Comparador", labelEn: "Compare", href: "/compare", hintPt: "Compara ferramentas lado a lado.", hintEn: "Compare tools side by side." },
      { labelPt: "Workspace", labelEn: "Workspace", href: "/workspace", hintPt: "Organiza um projeto real.", hintEn: "Organise a real project." },
    ],
  },
];

export const LIBRARY_WORLD_BY_ID = new Map(LIBRARY_WORLDS.map((world) => [world.id, world]));

export function itemsForWorld(world: LibraryWorld, items: LibraryItem[] = LIBRARY_ITEMS): LibraryItem[] {
  if (!world.filter) return [];
  const { kinds, areas, categories, tags } = world.filter;
  return items.filter((item) => {
    if (kinds && !kinds.includes(item.kind)) return false;
    if (areas && !areas.includes(item.area)) return false;
    if (categories && !categories.includes(item.category)) return false;
    if (tags) {
      const haystack = new Set([...item.tags, item.subcategory, item.category].map((tag) => tag.toLowerCase()));
      if (!tags.some((tag) => haystack.has(tag.toLowerCase()))) return false;
    }
    return true;
  });
}

/* ---------------------------------------------------------------- palettes */

/**
 * Creative palettes for demonstrations. The DevDocX chrome stays Matrix Green;
 * a demo is allowed to be blue, violet, gold or clear glass. `matrix` remains
 * available as an optional preset rather than the default for everything.
 */
export const DEMO_PALETTES = [
  { id: "matrix", pt: "Matrix", en: "Matrix", accent: "#9ae66e", ink: "#081004", soft: "#d8ffb0" },
  { id: "ocean", pt: "Oceano", en: "Ocean", accent: "#38bdf8", ink: "#03121b", soft: "#a5f3fc" },
  { id: "violet", pt: "Violeta", en: "Violet", accent: "#a78bfa", ink: "#120a24", soft: "#f0abfc" },
  { id: "gold", pt: "Dourado", en: "Gold", accent: "#f5c451", ink: "#1a1204", soft: "#fde68a" },
  { id: "chrome", pt: "Cromado", en: "Chrome", accent: "#d4d9e2", ink: "#0a0c10", soft: "#8b95a7" },
  { id: "sunset", pt: "Poente", en: "Sunset", accent: "#fb7185", ink: "#1a0710", soft: "#fdba74" },
  { id: "ice", pt: "Gelo", en: "Ice", accent: "#c7f9ff", ink: "#06141a", soft: "#7dd3fc" },
  { id: "mono", pt: "Monocromático", en: "Monochrome", accent: "#f4f4f2", ink: "#111111", soft: "#bdbdb8" },
] as const;

export type DemoPaletteId = (typeof DEMO_PALETTES)[number]["id"];

export const DEMO_PALETTE_BY_ID = new Map(DEMO_PALETTES.map((palette) => [palette.id, palette]));

/** Stable palette per item, so a card keeps its identity between visits and locales. */
export function paletteForItem(id: string): DemoPaletteId {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }
  const ordered = ["matrix", "ocean", "violet", "gold", "chrome", "sunset", "ice", "mono"] as const;
  return ordered[hash % ordered.length]!;
}

function normalise(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+.#\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SEARCH_SYNONYMS: Record<string, string[]> = {
  video: ["video", "videos", "motion", "movimento", "filme"],
  videos: ["video", "motion", "filmes"],
  animation: ["animation", "animacao", "motion", "movimento"],
  animacao: ["animation", "animacao", "motion"],
  animacoes: ["animation", "animacoes", "motion"],
  logo: ["logo", "logotipo", "brand"],
  logotipo: ["logo", "logotipo"],
  intro: ["intro", "opening", "abertura", "title"],
  glass: ["glass", "vidro", "liquid-glass"],
  vidro: ["glass", "vidro"],
  particles: ["particles", "particulas"],
  particulas: ["particles", "particulas"],
  cursor: ["cursor", "pointer", "rato", "mouse"],
  rato: ["cursor", "pointer", "rato"],
  free: ["free", "gratis", "gratuito", "cc0"],
  gratis: ["free", "gratis", "gratuito"],
  gratuito: ["free", "gratis", "gratuito"],
  transition: ["transition", "transicao", "page"],
  transicao: ["transition", "transicao"],
  transicoes: ["transitions", "transicoes"],
  inspiration: ["inspiration", "inspiracao", "reference", "referencia"],
  inspiracao: ["inspiration", "inspiracao", "reference"],
  component: ["component", "componente", "ui"],
  componentes: ["components", "componentes", "ui"],
  shader: ["shader", "glsl", "webgl"],
  three: ["three", "threejs", "3d", "webgl"],
  "3d": ["3d", "three", "webgl"],
  dark: ["dark", "escuro", "preto"],
  matrix: ["matrix", "verde", "terminal"],
  effects: ["effect", "effects", "efeito", "efeitos", "motion"],
  efeitos: ["effect", "effects", "efeitos", "motion"],
  efeito: ["effect", "effects", "efeito"],
  page: ["page", "pagina", "transition", "navigation"],
  pagina: ["page", "pagina", "transition", "navigation"],
  mudar: ["transition", "change", "page", "navigation"],
  animated: ["animation", "animated", "animacao", "motion", "text"],
  animadas: ["animation", "animadas", "motion", "text"],
  animations: ["animation", "animacoes", "motion"],
  typography: ["typography", "tipografia", "text", "letters", "letras", "type"],
  tipografia: ["typography", "tipografia", "text", "letras"],
  letters: ["letters", "letras", "text", "typography"],
  letras: ["letters", "letras", "text", "tipografia"],
  cinematic: ["cinematic", "cinematografico", "video", "transition", "motion"],
  vertical: ["vertical", "9:16", "mobile", "video", "story"],
  libraries: ["component", "library", "biblioteca", "ui"],
  library: ["component", "library", "biblioteca", "ui"],
  bibliotecas: ["component", "biblioteca", "library", "ui"],
  websites: ["website", "site", "inspiration", "landing", "portfolio"],
  sites: ["website", "site", "inspiration", "landing", "portfolio"],
  references: ["inspiration", "referencia", "reference", "website"],
  referencias: ["inspiration", "referencia", "reference", "website"],
  mobile: ["mobile", "ios", "android", "app"],
  dashboard: ["dashboard", "panel", "admin", "ui"],
  interactive: ["interactive", "interativo", "demo", "canvas", "webgl"],
};

/** Filler words in both languages, so an intent sentence still matches tags. */
const SEARCH_STOPWORDS = new Set([
  "a", "an", "and", "as", "com", "create", "criar", "de", "do", "dos", "e", "fazer", "for", "i",
  "make", "me", "o", "of", "os", "para", "quero", "queria", "the", "to", "um", "uma", "want", "with",
]);

function expand(token: string): string[] {
  return [token, ...(SEARCH_SYNONYMS[token] ?? [])];
}

export function searchLibrary(query: string, items: LibraryItem[] = LIBRARY_ITEMS): LibraryItem[] {
  const tokens = normalise(query)
    .split(" ")
    .filter(Boolean)
    .filter((token) => !SEARCH_STOPWORDS.has(token));
  if (tokens.length === 0) return [];
  return items
    .map((item) => {
      const doc = normalise(
        [
          item.name,
          item.sourceName,
          item.descriptionPt,
          item.descriptionEn ?? "",
          item.category,
          item.subcategory,
          item.tags.join(" "),
          item.intents.join(" "),
          item.technologies.join(" "),
          item.kind,
          item.preview,
          item.pricing,
          item.license,
        ].join(" "),
      );
      let score = 0;
      let matched = 0;
      for (const token of tokens) {
        const variants = expand(token);
        if (!variants.some((variant) => doc.includes(variant))) continue;
        matched += 1;
        score += variants.some((variant) => normalise(item.name).includes(variant)) ? 10 : 4;
      }
      return { item, score, matched };
    })
    .filter((entry) => entry.matched >= Math.max(1, Math.ceil(tokens.length * 0.4)))
    .sort((a, b) => b.matched - a.matched || b.score - a.score || a.item.name.localeCompare(b.item.name))
    .map((entry) => entry.item);
}

export function relatedLibrary(item: LibraryItem, limit = 4): LibraryItem[] {
  const wanted = new Set([...item.tags, item.subcategory, item.category]);
  return LIBRARY_ITEMS.filter((candidate) => candidate.id !== item.id)
    .map((candidate) => ({
      candidate,
      score: candidate.tags.filter((tag) => wanted.has(tag)).length,
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.name.localeCompare(b.candidate.name))
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export type LibraryPromptInput = {
  item: LibraryItem;
  locale: Locale;
  goal?: string;
};

/**
 * Builds a prompt only from fields the catalogue actually knows. It does not
 * invent APIs, parameters or installation steps for an external library.
 */
export function promptForLibraryItem({ item, locale, goal }: LibraryPromptInput): string {
  const description = descriptionFor(item, locale).text;
  const hasEnglishEditorial = Boolean(item.descriptionEn);
  const englishDescription = hasEnglishEditorial
    ? description
    : "The editorial description is only available in Portuguese; use the original notes quoted below.";
  const englishType = hasEnglishEditorial
    ? `${kindLabel(item.kind, locale)} · ${item.category} / ${item.subcategory}`
    : `${kindLabel(item.kind, locale)} · ${item.area}`;
  const englishTechnology = hasEnglishEditorial
    ? item.technologies.filter(Boolean).join(", ") || "not confirmed"
    : "follow the technique named in the original entry and its official documentation";
  const englishLicenceNote =
    item.source === "devdocx"
      ? "Original DevDocX demo; referenced libraries keep their own licences."
      : "Check the original source for the current licence terms.";
  const lines =
    locale === "pt"
      ? [
          `Implementa uma experiência inspirada em ${item.name} (${item.sourceName}).`,
          ``,
          `Objetivo: ${goal?.trim() || "integrar este recurso num projeto existente com uma presença visual clara."}`,
          `O que faz: ${description}`,
          `Tipo: ${kindLabel(item.kind, locale)} · ${item.category} / ${item.subcategory}`,
          `Tecnologia declarada: ${item.technologies.filter(Boolean).join(", ") || "não confirmada"}.`,
          `Licença: ${item.license}. ${item.licenseNote ?? ""}`.trim(),
          `Fonte oficial: ${item.sourceUrl}`,
          item.docsUrl ? `Documentação: ${item.docsUrl}` : "",
          ``,
          `Requisitos:`,
          `- Lê a documentação oficial antes de instalar; não inventes APIs que não estejam lá.`,
          `- Mantém a autoria e a licença original, sem redistribuir código que não permita redistribuição.`,
          `- Respeita prefers-reduced-motion, foco visível, contraste e navegação por teclado.`,
          `- Se o recurso for externo, implementa a técnica com código próprio em vez de copiar o original.`,
          ``,
          `Critérios de aceitação:`,
          `- A interface funciona sem JavaScript essencial quando aplicável.`,
          `- O movimento pára com prefers-reduced-motion e não bloqueia a leitura.`,
          `- Existe uma versão estática ou fallback documentada.`,
          `- Indica os ficheiros alterados e como testar localmente.`,
        ]
      : [
          `Implement an experience inspired by ${item.name} (${item.sourceName}).`,
          ``,
          `Goal: ${goal?.trim() || "integrate this resource into an existing project with a clear visual presence."}`,
          `What it does: ${englishDescription}`,
          `Type: ${englishType}`,
          `Declared technology: ${englishTechnology}.`,
          `Licence: ${item.license}. ${englishLicenceNote}`.trim(),
          `Official source: ${item.sourceUrl}`,
          item.docsUrl ? `Documentation: ${item.docsUrl}` : "",
          ...(!hasEnglishEditorial ? [``, `Original Portuguese notes:`, "```", description, "```"] : []),
          ``,
          `Requirements:`,
          `- Read the official documentation before installing; do not invent APIs that are not there.`,
          `- Keep the original authorship and licence; do not redistribute code that the licence forbids.`,
          `- Respect prefers-reduced-motion, visible focus, contrast and keyboard navigation.`,
          `- If this is an external resource, implement the technique with your own code instead of copying it.`,
          ``,
          `Acceptance criteria:`,
          `- The interface still works without essential JavaScript where applicable.`,
          `- Motion stops under prefers-reduced-motion and never blocks reading.`,
          `- A static version or fallback exists and is documented.`,
          `- List the changed files and how to test locally.`,
        ];
  return lines.filter((line) => line !== "").join("\n");
}
