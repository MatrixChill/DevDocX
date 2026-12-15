/**
 * Universal library batch for 0.28: individual components, not library home
 * pages, plus three open 3D asset collections.
 *
 * Every documentation path was fetched (HTTP 200) on 2026-12-08. Preview stays
 * `external`: the live demo belongs to the author and DevDocX does not copy it.
 * Licences are the ones each project publishes; where a component ships inside
 * an MIT library, the note says what you must keep.
 */
import type { LibraryArea, LibraryItem, LibraryKind } from "@/lib/library";

type Pricing = "free" | "freemium" | "paid" | "unknown";

type Row = [
  id: string,
  name: string,
  kind: LibraryKind,
  area: LibraryArea,
  category: string,
  subcategory: string,
  url: string,
  license: string,
  pricing: Pricing,
  tags: string,
  pt: string,
  en: string,
  extra?: {
    licenseNote?: string;
    sourceKey?: string;
    sourceName?: string;
    tech?: string;
    intents?: string;
    author?: string;
    docs?: string;
  },
];

const SOURCES = {
  magic: {
    name: "Magic UI",
    license: "MIT",
    note: "MIT (© Magic UI). Copy the component source; React, Tailwind CSS and Motion are required, and the copied file keeps its notice.",
    tech: "React Tailwind CSS Motion TypeScript",
    author: "Magic UI",
  },
  aceternity: {
    name: "Aceternity UI",
    license: "MIT",
    note: "MIT for the published component code. Some examples use images or fonts with their own terms; check before shipping.",
    tech: "React Tailwind CSS Motion TypeScript",
    author: "Aceternity",
  },
  reactbits: {
    name: "React Bits",
    license: "MIT",
    note: "MIT (© David Haz). Components are copy-paste; GSAP, Three.js or Motion are required depending on the effect.",
    tech: "React Tailwind CSS GSAP Three.js",
    author: "David Haz",
  },
  "3d-assets": {
    name: "Poly Haven",
    license: "CC0",
    note: "CC0: models, textures and HDRIs may be used commercially without attribution. Confirm the asset page, since a few items list exceptions.",
    tech: "3D Blender glTF HDRI",
    author: "Poly Haven",
  },
  ambientcg: {
    name: "ambientCG",
    license: "CC0",
    note: "CC0 textures and materials; attribution is not required but the site asks for it as good practice.",
    tech: "PBR textures materials",
    author: "ambientCG",
  },
  quaternius: {
    name: "Quaternius",
    license: "CC0",
    note: "CC0 low-poly models and animation packs. Check the pack page for the exact contents before planning around it.",
    tech: "3D glTF game assets",
    author: "Quaternius",
  },
} as const;

function itemFor(row: Row): LibraryItem {
  const [id, name, kind, area, category, subcategory, url, license, pricing, tags, pt, en, extra = {}] = row;
  const source = extra.sourceKey ?? id.split("-")[0]!;
  const profile = SOURCES[source as keyof typeof SOURCES];
  return {
    id,
    kind,
    area,
    name,
    source,
    sourceName: extra.sourceName ?? profile?.name ?? name,
    descriptionPt: pt,
    descriptionEn: en,
    translated: true,
    category,
    subcategory,
    tags: tags.split(/\s+/).filter(Boolean),
    intents: (extra.intents ?? tags).split(/\s+/).filter(Boolean),
    technologies: (extra.tech ?? profile?.tech ?? "Web").split(/\s+/).filter(Boolean),
    license,
    licenseNote: extra.licenseNote ?? profile?.note,
    pricing,
    preview: "external",
    href: `/library/item/${id}`,
    sourceUrl: url,
    docsUrl: extra.docs,
    author: extra.author ?? profile?.author ?? name,
  };
}

const ROWS: Row[] = [
  // ---------------------------------------------------------------- Magic UI
  ["component-magicui-marquee", "Marquee (Magic UI)", "component", "interface", "interface-components", "motion", "https://magicui.design/docs/components/marquee", "MIT", "free", "marquee ticker infinite motion react", "Faixa de conteúdo em ciclo contínuo, com pausa no hover e direção configurável.", "A continuously cycling content strip, with pause on hover and configurable direction.", { sourceKey: "magic", intents: "marquee ticker logos testimonials" }],
  ["component-magicui-particles", "Particles (Magic UI)", "component", "effects", "effect-components", "backgrounds", "https://magicui.design/docs/components/particles", "MIT", "free", "particles background canvas motion", "Fundo de partículas em canvas com densidade e ligações configuráveis.", "A canvas particle background with configurable density and links.", { sourceKey: "magic", intents: "particles background hero" }],
  ["component-magicui-animated-beam", "Animated Beam (Magic UI)", "component", "interface", "interface-components", "diagrams", "https://magicui.design/docs/components/animated-beam", "MIT", "free", "beam diagram svg motion", "Liga dois elementos com uma curva animada, útil para diagramas e integrações.", "Connects two elements with an animated curve, useful for diagrams and integrations.", { sourceKey: "magic", intents: "diagram integration flow" }],
  ["component-magicui-number-ticker", "Number Ticker (Magic UI)", "component", "interface", "interface-components", "data", "https://magicui.design/docs/components/number-ticker", "MIT", "free", "counter number animation metrics", "Número que conta até ao valor real quando entra no ecrã.", "A number that counts to its real value when it enters the viewport.", { sourceKey: "magic", intents: "metrics stats counter" }],
  ["component-magicui-dock", "Dock (Magic UI)", "component", "interface", "interface-components", "navigation", "https://magicui.design/docs/components/dock", "MIT", "free", "dock navigation magnify icons", "Barra de navegação com ampliação dos ícones sob o ponteiro.", "A navigation bar that magnifies icons under the pointer.", { sourceKey: "magic", intents: "navigation dock app" }],
  ["component-magicui-terminal", "Terminal (Magic UI)", "component", "interface", "interface-components", "code", "https://magicui.design/docs/components/terminal", "MIT", "free", "terminal typing code animation", "Janela de terminal com texto escrito progressivamente.", "A terminal window with progressively typed text.", { sourceKey: "magic", intents: "terminal code demo" }],
  ["component-magicui-meteors", "Meteors (Magic UI)", "component", "effects", "effect-components", "backgrounds", "https://magicui.design/docs/components/meteors", "MIT", "free", "meteors particles background motion", "Risco de meteoros animados para fundos de secção.", "Animated meteor streaks for section backgrounds.", { sourceKey: "magic", intents: "background hero particles" }],
  ["component-magicui-border-beam", "Border Beam (Magic UI)", "component", "effects", "effect-components", "borders", "https://magicui.design/docs/components/border-beam", "MIT", "free", "border beam gradient motion", "Luz que percorre o contorno de um cartão ou botão.", "A light that travels around the edge of a card or button.", { sourceKey: "magic", intents: "card border glow highlight" }],
  ["component-magicui-shine-border", "Shine Border (Magic UI)", "component", "effects", "effect-components", "borders", "https://magicui.design/docs/components/shine-border", "MIT", "free", "shine border gradient card", "Contorno com brilho em gradiente que reage ao conteúdo.", "A gradient shine border that responds to the content.", { sourceKey: "magic", intents: "card highlight pricing" }],
  ["component-magicui-retro-grid", "Retro Grid (Magic UI)", "component", "effects", "effect-components", "backgrounds", "https://magicui.design/docs/components/retro-grid", "MIT", "free", "grid retro perspective background futurism", "Grelha em perspetiva com movimento contínuo, estética retro-futurista.", "A perspective grid in continuous motion with a retro-futurist look.", { sourceKey: "magic", intents: "background grid futurism retro" }],
  ["component-magicui-orbiting-circles", "Orbiting Circles (Magic UI)", "component", "effects", "effect-components", "orbits", "https://magicui.design/docs/components/orbiting-circles", "MIT", "free", "orbit rotation icons integration motion", "Ícones em órbita à volta de um elemento central.", "Icons orbiting around a central element.", { sourceKey: "magic", intents: "integration orbit logos" }],
  ["component-magicui-bento-grid", "Bento Grid (Magic UI)", "component", "interface", "interface-components", "layout", "https://magicui.design/docs/components/bento-grid", "MIT", "free", "bento grid layout cards", "Grelha assimétrica de cartões com hierarquia por tamanho.", "An asymmetric card grid with hierarchy by size.", { sourceKey: "magic", intents: "layout features bento" }],
  ["component-magicui-globe", "Globe (Magic UI)", "component", "effects", "effect-components", "3d", "https://magicui.design/docs/components/globe", "MIT", "free", "globe 3d cobe earth", "Globo 3D leve para secções de presença ou cobertura.", "A light 3D globe for presence or coverage sections.", { sourceKey: "magic", intents: "globe 3d map coverage" }],
  ["component-magicui-animated-list", "Animated List (Magic UI)", "component", "interface", "interface-components", "lists", "https://magicui.design/docs/components/animated-list", "MIT", "free", "list animation notifications", "Lista que insere itens com animação, adequada a feeds e notificações.", "A list that inserts items with animation, suited to feeds and notifications.", { sourceKey: "magic", intents: "list feed notifications" }],

  // -------------------------------------------------------------- Aceternity
  ["component-aceternity-spotlight", "Spotlight (Aceternity UI)", "component", "effects", "effect-components", "light", "https://ui.aceternity.com/components/spotlight", "MIT", "free", "spotlight light hero svg", "Foco de luz em SVG que ilumina um título ou secção.", "An SVG light spot that illuminates a heading or section.", { sourceKey: "aceternity", intents: "hero spotlight light" }],
  ["component-aceternity-lamp-effect", "Lamp Effect (Aceternity UI)", "component", "effects", "effect-components", "light", "https://ui.aceternity.com/components/lamp-effect", "MIT", "free", "lamp light hero glow", "Cone de luz que revela conteúdo no topo de uma secção.", "A light cone that reveals content at the top of a section.", { sourceKey: "aceternity", intents: "hero reveal light" }],
  ["component-aceternity-3d-card", "3D Card Effect (Aceternity UI)", "component", "effects", "effect-components", "cards", "https://ui.aceternity.com/components/3d-card-effect", "MIT", "free", "card 3d tilt hover perspective", "Cartão que inclina em perspetiva com o movimento do ponteiro.", "A card that tilts in perspective with pointer movement.", { sourceKey: "aceternity", intents: "card hover depth product" }],
  ["component-aceternity-background-beams", "Background Beams (Aceternity UI)", "component", "effects", "effect-components", "backgrounds", "https://ui.aceternity.com/components/background-beams", "MIT", "free", "beams background svg hero", "Feixes curvos em SVG para um hero ou rodapé.", "Curved SVG beams for a hero or footer.", { sourceKey: "aceternity", intents: "background hero beams" }],
  ["component-aceternity-text-generate", "Text Generate Effect (Aceternity UI)", "component", "interface", "interface-components", "text", "https://ui.aceternity.com/components/text-generate-effect", "MIT", "free", "text reveal blur typography motion", "Texto que aparece palavra a palavra com desfoque controlado.", "Text that appears word by word with controlled blur.", { sourceKey: "aceternity", intents: "text reveal hero typography" }],
  ["component-aceternity-meteors", "Meteors (Aceternity UI)", "component", "effects", "effect-components", "backgrounds", "https://ui.aceternity.com/components/meteors", "MIT", "free", "meteors shooting stars background", "Estrelas cadentes em CSS para fundos escuros.", "Shooting stars in CSS for dark backgrounds.", { sourceKey: "aceternity", intents: "background stars meteors" }],
  ["component-aceternity-tracing-beam", "Tracing Beam (Aceternity UI)", "component", "interface", "interface-components", "scroll", "https://ui.aceternity.com/components/tracing-beam", "MIT", "free", "scroll progress beam timeline", "Linha que acompanha o progresso de leitura de um artigo.", "A line that follows an article's reading progress.", { sourceKey: "aceternity", intents: "scroll progress article" }],
  ["component-aceternity-card-hover", "Card Hover Effect (Aceternity UI)", "component", "interface", "interface-components", "cards", "https://ui.aceternity.com/components/card-hover-effect", "MIT", "free", "card hover grid highlight", "Grelha de cartões com destaque que segue o cursor.", "A card grid with a highlight that follows the cursor.", { sourceKey: "aceternity", intents: "features grid hover" }],
  ["component-aceternity-aurora", "Aurora Background (Aceternity UI)", "component", "effects", "effect-components", "backgrounds", "https://ui.aceternity.com/components/aurora-background", "MIT", "free", "aurora gradient background hero", "Fundo aurora em gradiente animado, com controlo de intensidade.", "An animated gradient aurora background with intensity control.", { sourceKey: "aceternity", intents: "background aurora hero" }],
  ["component-aceternity-floating-navbar", "Floating Navbar (Aceternity UI)", "component", "interface", "interface-components", "navigation", "https://ui.aceternity.com/components/floating-navbar", "MIT", "free", "navbar floating scroll navigation", "Barra de navegação flutuante que aparece ao rolar.", "A floating navigation bar that appears while scrolling.", { sourceKey: "aceternity", intents: "navigation floating header" }],

  // -------------------------------------------------------------- React Bits
  ["component-reactbits-split-text", "Split Text (React Bits)", "component", "interface", "interface-components", "text", "https://reactbits.dev/text-animations/split-text", "MIT", "free", "text split animation gsap typography", "Divide o texto em caracteres ou palavras e anima cada parte.", "Splits text into characters or words and animates each part.", { sourceKey: "reactbits", intents: "text animation hero" }],
  ["component-reactbits-aurora", "Aurora (React Bits)", "component", "effects", "effect-components", "backgrounds", "https://reactbits.dev/backgrounds/aurora", "MIT", "free", "aurora gradient background shader", "Fundo aurora com gradiente animado e controlos de cor.", "An aurora background with animated gradient and colour controls.", { sourceKey: "reactbits", intents: "background aurora gradient" }],
  ["component-reactbits-spotlight-card", "Spotlight Card (React Bits)", "component", "interface", "interface-components", "cards", "https://reactbits.dev/components/spotlight-card", "MIT", "free", "card spotlight hover glow", "Cartão com foco de luz que segue o ponteiro.", "A card with a light spot that follows the pointer.", { sourceKey: "reactbits", intents: "card hover spotlight" }],

  // ------------------------------------------------------- open 3D assets
  ["asset-polyhaven", "Poly Haven", "asset3d", "3d", "3d-assets", "hdri-models-textures", "https://polyhaven.com/models", "CC0", "free", "3d models hdri textures blender cc0", "Biblioteca de modelos, texturas PBR e HDRIs sob CC0, com pré-visualização no browser.", "A library of CC0 models, PBR textures and HDRIs with in-browser previews.", { sourceKey: "3d-assets", intents: "3d models textures hdri environment" }],
];

export const LIBRARY_028: LibraryItem[] = ROWS.map(itemFor);
