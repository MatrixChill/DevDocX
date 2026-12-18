/**
 * Design Explorer — components.
 *
 * Every entry names a real component from a real source and links to the page
 * that documents it. The live previews are DevDocX's own CSS/JS recreations of
 * the *technique*, not copies of the upstream code: licences differ per source
 * (see `license`/`licenseNote`) and several forbid redistribution.
 */

export type ComponentSource =
  | "magic-ui"
  | "react-bits"
  | "aceternity"
  | "rare-ui"
  | "codrops"
  | "shadcn"
  | "motion"
  | "figma"
  | "framer"
  | "penpot"
  | "blender"
  | "spline"
  | "rive"
  | "gsap"
  | "three"
  | "babylon"
  | "uiverse"
  | "21st"
  | "tailwind-plus"
  | "hyperui";

export type ComponentCategory =
  | "backgrounds"
  | "text"
  | "cards"
  | "navigation"
  | "motion"
  | "cursor"
  | "layout"
  | "input"
  | "feedback";

export type ComponentDemo =
  | "aurora"
  | "beams"
  | "grid"
  | "marquee"
  | "shimmer"
  | "shiny-text"
  | "split-text"
  | "decrypted"
  | "streaming"
  | "ghost"
  | "page-transition"
  | "scroll-layout"
  | "prompt-box"
  | "toast-stack"
  | "table"
  | "magnetic"
  | "dock"
  | "ticker"
  | "tilt"
  | "cursor"
  | "typing"
  | "accordion"
  | "tabs"
  | "toast"
  | "skeleton"
  | "command"
  | "orb"
  | "compare"
  | "particles"
  | "spotlight"
  | "border"
  | "reveal"
  | "orbit"
  | "noise"
  | "glass"
  | "refraction"
  | "rain"
  | "shader"
  | "transition"
  | "particle-text"
  | "liquid-metal"
  | "holo"
  | "sphere"
  | "glitch"
  | "kinetic"
  | "constellation"
  | "flow-field"
  | "glass-cube"
  | "gooey"
  | "moire"
  | "halftone"
  | "caustics"
  | "ripple"
  | "depth"
  | "isometric"
  | "wave-grid"
  | "morph"
  | "prism"
  | "ascii"
  | "liquid-button"
  | "tooltip"
  | "search"
  | "carousel"
  | "chat"
  | "form"
  | "crystal"
  | "planet"
  | "terrain"
  | "knot"
  | "fluid-ink"
  | "dispersion"
  | "magnetic-field"
  | "type-particles"
  | "ferrofluid"
  | "volumetric-light"
  | "spring"
  | "gesture"
  | "figma-frame"
  | "figma-variables"
  | "framer-scroll"
  | "framer-stack"
  | "penpot-grid"
  | "penpot-tokens"
  | "blender-viewport"
  | "blender-modifier"
  | "spline-scene"
  | "spline-event"
  | "rive-state"
  | "rive-timeline"
  | "gsap-timeline"
  | "gsap-scroll"
  | "three-material"
  | "three-light"
  | "babylon-scene"
  | "babylon-physics"
  | "uiverse-switch"
  | "uiverse-loader"
  | "21st-pricing"
  | "21st-testimonial"
  | "codrops-reveal"
  | "codrops-scramble"
  | "tw-hero"
  | "tw-shell"
  | "hyperui-cta"
  | "hyperui-newsletter"
  | "shadcn-dialog"
  | "shadcn-select"
  | "shadcn-progress"
  | "shadcn-alert";

export type DesignComponent = {
  id: string;
  name: string;
  source: ComponentSource;
  sourceUrl: string;
  license: string;
  licenseNote: string;
  /** English editorial note; the licence itself is not translated. */
  licenseNoteEn: string;
  category: ComponentCategory;
  description: string;
  technique: string;
  dependency: string;
  install?: string;
  demo: ComponentDemo;
  a11y: string;
  usage: string;
  tags: string[];
  style: string;
  tier: "css" | "js" | "webgl";
};

export const COMPONENT_SOURCES: Record<
  ComponentSource,
  { name: string; url: string; license: string; licenseNote: string; licenseNoteEn: string }
> = {
  "magic-ui": {
    name: "Magic UI",
    url: "https://magicui.design",
    license: "MIT",
    licenseNote: "Código aberto; podes copiar e adaptar mantendo o aviso de copyright.",
    licenseNoteEn: "Open source; you may copy and adapt it while keeping the copyright notice.",
  },
  "react-bits": {
    name: "React Bits",
    url: "https://www.reactbits.dev",
    license: "MIT + Commons Clause",
    licenseNote: "Uso livre em produtos, mas não podes vender nem redistribuir os componentes em si.",
    licenseNoteEn: "Free to use in products, but you may not sell or redistribute the components themselves.",
  },
  aceternity: {
    name: "Aceternity UI",
    url: "https://ui.aceternity.com",
    license: "gratuita com restrições",
    licenseNote: "Gratuita para projetos pessoais e comerciais; revenda ou redistribuição como biblioteca não é permitida.",
    licenseNoteEn: "Free for personal and commercial projects; resale or redistribution as a library is not allowed.",
  },
  "rare-ui": {
    name: "Rare UI",
    url: "https://rareui.com",
    license: "MIT + Commons Clause + atribuição",
    licenseNote: "Exige crédito visível e ligação à Rare UI; não podes revender os componentes.",
    licenseNoteEn: "Requires visible credit and a link to Rare UI; you may not resell the components.",
  },
  codrops: {
    name: "Codrops",
    url: "https://tympanus.net/codrops/demos",
    license: "MIT",
    licenseNote: "Demos e tutoriais publicados sob MIT; confirma o repositório de cada demo.",
    licenseNoteEn: "Demos and tutorials published under MIT; check each demo's repository.",
  },
  shadcn: {
    name: "shadcn/ui",
    url: "https://ui.shadcn.com",
    license: "MIT",
    licenseNote: "O código é teu depois de instalado; comportamento acessível por omissão.",
    licenseNoteEn: "The code is yours once installed; accessible behaviour by default.",
  },
  motion: {
    name: "Motion",
    url: "https://motion.dev",
    license: "MIT",
    licenseNote: "Biblioteca open source; podes usar em projetos pessoais e comerciais mantendo a licença.",
    licenseNoteEn: "Open-source library; use it in personal and commercial projects while keeping the licence.",
  },
  figma: {
    name: "Figma",
    url: "https://www.figma.com",
    license: "proprietary",
    licenseNote: "Aplicação proprietária com plano gratuito limitado; os ficheiros e plugins têm termos próprios.",
    licenseNoteEn: "Proprietary application with a limited free plan; files and plugins have their own terms.",
  },
  framer: {
    name: "Framer",
    url: "https://www.framer.com",
    license: "proprietary",
    licenseNote: "Aplicação proprietária com plano gratuito; a publicação e os componentes seguem os termos da Framer.",
    licenseNoteEn: "Proprietary application with a free plan; publishing and components follow Framer's terms.",
  },
  penpot: {
    name: "Penpot",
    url: "https://penpot.app",
    license: "MPL-2.0",
    licenseNote: "Código aberto sob MPL-2.0; podes usar, alojar e modificar mantendo as obrigações da licença.",
    licenseNoteEn: "Open source under MPL-2.0; you may use, host and modify it while keeping the licence obligations.",
  },
  blender: {
    name: "Blender",
    url: "https://www.blender.org",
    license: "GPL-3.0",
    licenseNote: "Software livre sob GPL-3.0; as criações que fazes no Blender continuam tuas.",
    licenseNoteEn: "Free software under GPL-3.0; the work you create in Blender remains yours.",
  },
  spline: {
    name: "Spline",
    url: "https://spline.design",
    license: "proprietary",
    licenseNote: "Aplicação proprietária com plano gratuito limitado; confirma os termos de exportação e publicação.",
    licenseNoteEn: "Proprietary application with a limited free plan; check the export and publishing terms.",
  },
  rive: {
    name: "Rive",
    url: "https://rive.app",
    license: "proprietary",
    licenseNote: "Editor proprietário com plano gratuito; o runtime é open source e tem licença própria.",
    licenseNoteEn: "Proprietary editor with a free plan; the runtime is open source under its own licence.",
  },
  gsap: {
    name: "GSAP",
    url: "https://gsap.com",
    license: "proprietary",
    licenseNote: "Núcleo gratuito para a maioria dos usos; plugins premium exigem subscrição e têm termos próprios.",
    licenseNoteEn: "Free core for most uses; premium plugins require a subscription and have their own terms.",
  },
  three: {
    name: "Three.js",
    url: "https://threejs.org",
    license: "MIT",
    licenseNote: "Biblioteca open source sob MIT; podes usar e adaptar mantendo o aviso de copyright.",
    licenseNoteEn: "Open-source library under MIT; use and adapt it while keeping the copyright notice.",
  },
  babylon: {
    name: "Babylon.js",
    url: "https://www.babylonjs.com",
    license: "Apache-2.0",
    licenseNote: "Motor open source sob Apache-2.0; podes usar em projetos comerciais mantendo a licença.",
    licenseNoteEn: "Open-source engine under Apache-2.0; use it in commercial projects while keeping the licence.",
  },
  uiverse: {
    name: "Uiverse",
    url: "https://uiverse.io",
    license: "MIT",
    licenseNote: "Elementos comunitários publicados sob MIT; confirma a licença de cada autor antes de reutilizar.",
    licenseNoteEn: "Community elements published under MIT; check each author's licence before reusing.",
  },
  "21st": {
    name: "21st.dev",
    url: "https://21st.dev",
    license: "proprietary",
    licenseNote: "Marketplace com componentes gratuitos e pagos; a licença varia por componente e autor.",
    licenseNoteEn: "Marketplace with free and paid components; the licence varies per component and author.",
  },
  "tailwind-plus": {
    name: "Tailwind Plus",
    url: "https://tailwindcss.com/plus",
    license: "proprietary",
    licenseNote: "Licença comercial paga; não redistribuir componentes nem criar kits concorrentes. Novas inscrições encerradas desde 9/9/2026.",
    licenseNoteEn: "Paid commercial licence; do not redistribute components or build competing kits. New sign-ups closed on 9/9/2026.",
  },
  hyperui: {
    name: "HyperUI",
    url: "https://www.hyperui.dev",
    license: "MIT",
    licenseNote: "Coleção open source sob MIT; podes copiar e adaptar mantendo o aviso de copyright.",
    licenseNoteEn: "Open-source collection under MIT; copy and adapt it while keeping the copyright notice.",
  },
};

export const COMPONENT_CATEGORIES: { id: ComponentCategory; label: string }[] = [
  { id: "backgrounds", label: "Fundos" },
  { id: "text", label: "Texto" },
  { id: "cards", label: "Cartões" },
  { id: "navigation", label: "Navegação" },
  { id: "motion", label: "Movimento" },
  { id: "cursor", label: "Cursor" },
  { id: "layout", label: "Layout" },
  { id: "input", label: "Entrada" },
  { id: "feedback", label: "Feedback" },
];

const M = "magic-ui";
const R = "react-bits";
const A = "aceternity";
const U = "rare-ui";
const C = "codrops";
const S = "shadcn";

function c(
  id: string,
  name: string,
  source: ComponentSource,
  sourceUrl: string,
  category: ComponentCategory,
  description: string,
  technique: string,
  dependency: string,
  demo: ComponentDemo,
  a11y: string,
  tier: DesignComponent["tier"],
  style: string,
  tags: string[],
  usage: string,
  install?: string,
): DesignComponent {
  return {
    id,
    name,
    source,
    sourceUrl,
    license: COMPONENT_SOURCES[source].license,
    licenseNote: COMPONENT_SOURCES[source].licenseNote,
    licenseNoteEn: COMPONENT_SOURCES[source].licenseNoteEn,
    category,
    description,
    technique,
    dependency,
    install,
    demo,
    a11y,
    usage,
    tags,
    style,
    tier,
  };
}

export const DESIGN_COMPONENTS: DesignComponent[] = [
  c("aurora-text", "Aurora Text", M, "https://magicui.design/docs/components/aurora-text", "text", "Gradiente animado dentro do texto, com brilho que percorre as letras.", "background-clip: text com gradiente animado e prefers-reduced-motion desligado.", "Nenhuma", "aurora", "O texto continua selecionável; não uses como única indicação de estado.", "js", "aurora", ["text", "gradient", "animation"], `import { AuroraText } from "@/components/ui/aurora-text";\n\n<AuroraText colors={["#9ae66e", "#4e9a3a", "#d8d4c8"]}>\n  DevDocX\n</AuroraText>`),
  c("animated-beam", "Animated Beam", M, "https://magicui.design/docs/components/animated-beam", "backgrounds", "Feixe que viaja entre dois pontos, útil para mostrar integrações reais.", "Path SVG com gradiente em movimento e máscara; posições medidas com refs.", "motion", "beams", "O feixe é decorativo: o texto ao lado é que explica a relação.", "js", "aurora", ["svg", "integration", "motion"], `import { AnimatedBeam } from "@/components/ui/animated-beam";\n\n<AnimatedBeam containerRef={ref} fromRef={a} toRef={b} curvature={40} />`),
  c("animated-grid", "Animated Grid Pattern", M, "https://magicui.design/docs/components/animated-grid-pattern", "backgrounds", "Grelha SVG de fundo com células que acendem e desaparecem.", "pattern SVG animado com máscara radial e opacidade por célula.", "Nenhuma", "grid", "Mantém contraste: a grelha deve ficar abaixo de 8% de opacidade sob texto.", "css", "terminal-ui", ["svg", "background", "grid"], `import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";\n\n<AnimatedGridPattern numSquares={24} className="opacity-40" />`),
  c("bento-grid", "Bento Grid", M, "https://magicui.design/docs/components/bento-grid", "layout", "Grelha modular com células de tamanhos diferentes, cada uma com um argumento.", "grid-template-areas com spans por breakpoint e ordem de leitura planeada.", "Nenhuma", "grid", "Em mobile, a ordem do DOM tem de corresponder à ordem visual.", "css", "bento", ["layout", "grid", "tailwind"], `import { BentoGrid, BentoCard } from "@/components/ui/bento-grid";\n\n<BentoGrid>\n  <BentoCard name="Catálogo" className="md:col-span-2" />\n</BentoGrid>`),
  c("border-beam", "Border Beam", M, "https://magicui.design/docs/components/border-beam", "cards", "Um feixe de luz percorre a borda de um cartão sem alterar o conteúdo.", "Pseudo-elemento com gradiente cónico animado e máscara na borda.", "Nenhuma", "border", "Não é um estado de foco; o foco real continua a precisar de outline.", "css", "liquid-glass", ["border", "glow", "card"], `import { BorderBeam } from "@/components/ui/border-beam";\n\n<div className="relative rounded-xl border">\n  <BorderBeam size={180} duration={9} />\n</div>`),
  c("dock", "Dock", M, "https://magicui.design/docs/components/dock", "navigation", "Barra de ícones com ampliação proporcional à distância do ponteiro.", "Escala calculada por distância em rAF; fallback sem animação em toque.", "motion", "dock", "Cada ícone precisa de nome acessível; a ampliação não pode cortar o alvo.", "js", "spatial", ["navigation", "macos", "pointer"], `import { Dock, DockIcon } from "@/components/ui/dock";\n\n<Dock>\n  <DockIcon><Home /></DockIcon>\n</Dock>`),
  c("flickering-grid", "Flickering Grid", M, "https://magicui.design/docs/components/flickering-grid", "backgrounds", "Grelha de pontos com cintilação lenta, desenhada em canvas.", "Canvas 2D com grade e alpha aleatório; pausa fora do ecrã.", "Nenhuma", "particles", "Desligar com prefers-reduced-motion; sem informação transmitida por cintilação.", "js", "aurora", ["canvas", "background", "particles"], `import { FlickeringGrid } from "@/components/ui/flickering-grid";\n\n<FlickeringGrid squareSize={3} gridGap={5} />`),
  c("globe", "Globe", M, "https://magicui.design/docs/components/globe", "backgrounds", "Globo interativo que roda e responde ao arrasto.", "WebGL com DPR limitado; fallback estático quando o contexto falha.", "cobe", "orbit", "Decorativo: oferece uma descrição textual do que representa.", "webgl", "spatial", ["webgl", "globe", "three"], `import { Globe } from "@/components/ui/globe";\n\n<Globe config={{ phi: 2.2, theta: 0.2 }} />`),
  c("marquee", "Marquee", M, "https://magicui.design/docs/components/marquee", "motion", "Faixa infinita de conteúdo, com pausa ao passar o cursor.", "Duplicação do conteúdo e translateX linear; pausa em hover e reduced-motion.", "Nenhuma", "marquee", "Evita movimento perpétuo quando o conteúdo tem de ser lido; permite pausa.", "css", "minimal", ["marquee", "animation", "logos"], `import { Marquee } from "@/components/ui/marquee";\n\n<Marquee pauseOnHover>…</Marquee>`),
  c("number-ticker", "Number Ticker", M, "https://magicui.design/docs/components/number-ticker", "feedback", "Contador que sobe até ao valor real quando entra no ecrã.", "IntersectionObserver + easing por rAF; valor final renderizado no HTML.", "motion", "ticker", "O valor final tem de estar disponível sem animação e para leitores de ecrã.", "js", "minimal", ["counter", "stats", "scroll"], `import { NumberTicker } from "@/components/ui/number-ticker";\n\n<NumberTicker value={591} />`),
  c("orbit-circles", "Orbiting Circles", M, "https://magicui.design/docs/components/orbiting-circles", "backgrounds", "Ícones em órbita à volta de um centro, com raios configuráveis.", "Transformações CSS com duração e atraso por índice; sem JS por frame.", "Nenhuma", "orbit", "Órbita decorativa; os mesmos itens devem existir em lista acessível.", "css", "spatial", ["orbit", "icons", "css"], `import { OrbitingCircles } from "@/components/ui/orbiting-circles";\n\n<OrbitingCircles radius={120} speed={0.6} />`),
  c("particles", "Particles", M, "https://magicui.design/docs/components/particles", "backgrounds", "Campo de partículas com ligações entre pontos próximos.", "Canvas 2D, distância com cutoff, pausa fora do ecrã e DPR limitado.", "Nenhuma", "particles", "Movimento decorativo: desligar em reduced-motion e manter texto por cima.", "js", "aurora", ["canvas", "particles", "background"], `import { Particles } from "@/components/ui/particles";\n\n<Particles quantity={40} size={0.6} />`),
  c("shimmer-button", "Shimmer Button", M, "https://magicui.design/docs/components/shimmer-button", "cards", "Botão com um brilho que atravessa a superfície em intervalos.", "Gradiente animado em pseudo-elemento; estados hover/focus explícitos.", "Nenhuma", "shimmer", "O brilho não substitui o estado de foco; contraste do rótulo mantém-se.", "css", "liquid-glass", ["button", "shimmer", "glow"], `import { ShimmerButton } from "@/components/ui/shimmer-button";\n\n<ShimmerButton>Começar</ShimmerButton>`),
  c("shiny-text", "Shiny Text", M, "https://magicui.design/docs/components/shiny-text", "text", "Faixa de luz que percorre o texto, como metal polido.", "background-clip: text e gradiente com animation-play-state.", "Nenhuma", "shiny-text", "Texto legível quando a animação está parada.", "css", "liquid-glass", ["text", "shimmer", "animation"], `import { ShinyText } from "@/components/ui/shiny-text";\n\n<ShinyText text="Novo" speed={3} />`),
  c("spotlight", "Spotlight", M, "https://magicui.design/docs/components/spotlight", "backgrounds", "Foco de luz radial que ilumina uma área do fundo.", "Gradiente radial posicionado por variáveis CSS.", "Nenhuma", "spotlight", "Não colocar texto pequeno na zona mais clara sem verificar contraste.", "css", "aurora", ["spotlight", "background", "glow"], `import { Spotlight } from "@/components/ui/spotlight";\n\n<Spotlight className="-top-40 left-0" fill="#9ae66e" />`),
  c("text-reveal", "Text Reveal", M, "https://magicui.design/docs/components/text-reveal", "text", "Texto revelado palavra a palavra à medida que entras no ecrã.", "IntersectionObserver com opacidade por palavra; sem JS para o conteúdo final.", "motion", "reveal", "O texto completo está no DOM; leitores de ecrã não dependem do scroll.", "js", "editorial", ["text", "scroll", "reveal"], `import { TextReveal } from "@/components/ui/text-reveal";\n\n<TextReveal>Construir com fontes verificáveis.</TextReveal>`),
  c("typing-animation", "Typing Animation", M, "https://magicui.design/docs/components/typing-animation", "text", "Efeito de máquina de escrever com cursor opcional.", "Intervalo por carácter com cleanup; texto final em aria-label.", "Nenhuma", "typing", "Fornece o texto completo a tecnologias de apoio e permite parar.", "js", "terminal-ui", ["text", "typing", "terminal"], `import { TypingAnimation } from "@/components/ui/typing-animation";\n\n<TypingAnimation>npm run dev</TypingAnimation>`),
  c("magic-card", "Magic Card", M, "https://magicui.design/docs/components/magic-card", "cards", "Cartão com brilho radial que segue o ponteiro e borda iluminada.", "Variáveis CSS atualizadas no pointermove; gradiente com mask.", "Nenhuma", "spotlight", "O brilho é progressivo; o conteúdo mantém contraste em repouso.", "js", "liquid-glass", ["card", "spotlight", "pointer"], `import { MagicCard } from "@/components/ui/magic-card";\n\n<MagicCard gradientSize={180}>…</MagicCard>`),
  c("blur-fade", "Blur Fade", M, "https://magicui.design/docs/components/blur-fade", "motion", "Entrada de conteúdo com desfoque e deslocamento curtos.", "IntersectionObserver + transition de filter e transform.", "motion", "reveal", "Conteúdo visível sem animação; nada importante apenas no fim da transição.", "js", "minimal", ["reveal", "scroll", "blur"], `import { BlurFade } from "@/components/ui/blur-fade";\n\n<BlurFade delay={0.1}>…</BlurFade>`),

  c("split-text", "Split Text", R, "https://www.reactbits.dev/text-animations/split-text", "text", "Divide o texto em caracteres ou palavras para uma entrada escalonada.", "Split por grafemas + transição por índice; aria-label com o texto original.", "gsap ou motion", "split-text", "Nunca deixar o texto inacessível: aria-label no contentor e texto real no DOM.", "js", "editorial", ["text", "split", "animation"], `import SplitText from "@/components/SplitText";\n\n<SplitText text="DevDocX" splitType="chars" />`),
  c("blur-text", "Blur Text", R, "https://www.reactbits.dev/text-animations/blur-text", "text", "O texto resolve de desfocado para nítido, palavra a palavra.", "filter: blur() por palavra com stagger e clip de layout.", "motion", "reveal", "Sem animação o texto aparece nítido; não usar blur em texto pequeno.", "js", "editorial", ["text", "blur", "reveal"], `import BlurText from "@/components/BlurText";\n\n<BlurText text="Lê o código antes de confiar." animateBy="words" />`),
  c("decrypted-text", "Decrypted Text", R, "https://www.reactbits.dev/text-animations/decrypted-text", "text", "Glifos aleatórios que resolvem no texto verdadeiro, estilo terminal.", "Intervalo de substituição com caracteres e paragem em texto final.", "Nenhuma", "decrypted", "Oferece o texto final imediatamente a leitores de ecrã.", "js", "terminal-ui", ["text", "terminal", "hacker"], `import DecryptedText from "@/components/DecryptedText";\n\n<DecryptedText text="ACCESS GRANTED" speed={40} />`),
  c("gradient-text", "Gradient Text", R, "https://www.reactbits.dev/text-animations/gradient-text", "text", "Gradiente vivo dentro do texto: varredura, malha ou leque cónico.", "background-clip: text com gradiente animado e cores por variáveis.", "Nenhuma", "aurora", "Contraste calculado contra o fundo real, não contra a média do gradiente.", "css", "aurora", ["text", "gradient", "animation"], `import GradientText from "@/components/GradientText";\n\n<GradientText colors={["#9ae66e", "#d8d4c8"]}>Nexus</GradientText>`),
  c("count-up", "Count Up", R, "https://www.reactbits.dev/text-animations/count-up", "feedback", "Número animado com formatação, decimais e separadores.", "rAF com easing; valor final determinístico.", "Nenhuma", "ticker", "Valor final no HTML e aria-live desligado para não repetir anúncios.", "js", "minimal", ["counter", "number", "stats"], `import CountUp from "@/components/CountUp";\n\n<CountUp to={221} duration={1.4} />`),
  c("variable-proximity", "Variable Proximity", R, "https://www.reactbits.dev/text-animations/variable-proximity", "text", "Cada letra muda de peso ou eixo conforme a distância do ponteiro.", "font-variation-settings por letra, calculado em rAF.", "Nenhuma", "cursor", "Não usar em texto longo; manter tamanho mínimo e contraste.", "js", "editorial", ["variable-font", "pointer", "text"], `import VariableProximity from "@/components/VariableProximity";\n\n<VariableProximity label="DevDocX" fromFontVariationSettings="'wght' 400" />`, undefined),
  c("animated-content", "Animated Content", R, "https://www.reactbits.dev/animations/animated-content", "motion", "Wrapper de entrada por scroll com slides, blur, tilt ou wipe.", "IntersectionObserver com distância e direção configuráveis.", "motion", "reveal", "Uma vez visível, fica visível; sem saltos de layout.", "js", "minimal", ["scroll", "reveal", "wrapper"], `import AnimatedContent from "@/components/AnimatedContent";\n\n<AnimatedContent distance={40}>…</AnimatedContent>`),
  c("blob-cursor", "Blob Cursor", R, "https://www.reactbits.dev/animations/blob-cursor", "cursor", "Cursor de metal líquido que estica e salpica ao clicar.", "Blobs com filtro gooey e mola; desligado em toque.", "motion", "cursor", "O cursor nativo continua visível; nada depende do efeito.", "js", "liquid-glass", ["cursor", "gooey", "liquid"], `import BlobCursor from "@/components/BlobCursor";\n\n<BlobCursor blobType="jelly" />`),
  c("click-spark", "Click Spark", R, "https://www.reactbits.dev/animations/click-spark", "cursor", "Faíscas no ponto de clique, em várias formas.", "Canvas overlay com partículas e decaimento; remove-se após o clique.", "Nenhuma", "particles", "Puramente decorativo; respeitar reduced-motion.", "js", "terminal-ui", ["click", "spark", "canvas"], `import ClickSpark from "@/components/ClickSpark";\n\n<ClickSpark sparkColor="#9ae66e">…</ClickSpark>`),
  c("electric-border", "Electric Border", R, "https://www.reactbits.dev/animations/electric-border", "cards", "Corrente elétrica que percorre a borda e reage ao cursor.", "SVG com deslocamento animado + brilho; custo de GPU moderado.", "Nenhuma", "border", "Efeito decorativo; garante borda estática quando o movimento é reduzido.", "js", "terminal-ui", ["border", "electric", "svg"], `import ElectricBorder from "@/components/ElectricBorder";\n\n<ElectricBorder color="#9ae66e">…</ElectricBorder>`),
  c("magnet", "Magnet", R, "https://www.reactbits.dev/animations/magnet", "cursor", "Elemento que é atraído pelo cursor e regressa com mola.", "Translate por distância com spring; área de atração limitada.", "motion", "magnetic", "O alvo não se move para fora do alcance do ponteiro.", "js", "spatial", ["magnet", "button", "pointer"], `import Magnet from "@/components/Magnet";\n\n<Magnet padding={60} magnetStrength={2}>…</Magnet>`),
  c("pixel-trail", "Pixel Trail", R, "https://www.reactbits.dev/animations/pixel-trail", "cursor", "Pixels que se fundem num rasto fluido atrás do cursor.", "Grelha de células com gradiente e blur gooey.", "motion", "cursor", "Não cobre controlos; desligar em toque e reduced-motion.", "js", "liquid-glass", ["cursor", "pixel", "trail"], `import PixelTrail from "@/components/PixelTrail";\n\n<PixelTrail gridSize={40} trailSize={0.1} />`),
  c("ripple-distortion", "Ripple Distortion", R, "https://www.reactbits.dev/animations/ripple-distortion", "cursor", "Ondas de água que distorcem a imagem sob o ponteiro.", "Shader WebGL com buffer de deslocamento; DPR limitado.", "ogl", "ripple", "Fornece a imagem sem distorção quando WebGL não existe.", "webgl", "liquid-glass", ["webgl", "water", "distortion"], `import RippleDistortion from "@/components/RippleDistortion";\n\n<RippleDistortion imageSrc="/hero.jpg" />`),
  c("scroll-expand", "Scroll Expand", R, "https://www.reactbits.dev/animations/scroll-expand", "motion", "Moldura de media que cresce até ocupar o ecrã com o scroll.", "Scroll-driven transforms com sticky e altura reservada.", "motion", "reveal", "Reserva espaço para evitar CLS; movimento desligável.", "js", "editorial", ["scroll", "media", "expand"], `import ScrollExpand from "@/components/ScrollExpand";\n\n<ScrollExpand mediaSrc="/demo.jpg" />`),
  c("logo-loop", "Logo Loop", R, "https://www.reactbits.dev/animations/logo-loop", "motion", "Marquee de logótipos com repetição contínua e pausa.", "Cópia duplicada com translateX e máscara nas extremidades.", "Nenhuma", "marquee", "Logótipos com nomes acessíveis; pausa em hover e teclado.", "css", "minimal", ["marquee", "logos", "loop"], `import LogoLoop from "@/components/LogoLoop";\n\n<LogoLoop logos={logos} speed={80} />`),
  c("image-trail", "Image Trail", R, "https://www.reactbits.dev/animations/image-trail", "cursor", "Imagens que aparecem e desaparecem ao seguir o cursor.", "Pool de elementos com posições e rotação por índice.", "Nenhuma", "cursor", "Decorativo; nunca a única forma de ver as imagens.", "js", "editorial", ["cursor", "images", "trail"], `import ImageTrail from "@/components/ImageTrail";\n\n<ImageTrail items={["/a.jpg", "/b.jpg"]} />`),
  c("noise", "Noise", R, "https://www.reactbits.dev/animations/noise", "backgrounds", "Grão de película sobre imagens ou páginas inteiras.", "SVG feTurbulence em overlay com mix-blend-mode.", "Nenhuma", "noise", "Grão estático ou desligado em reduced-motion; não reduzas contraste.", "css", "editorial", ["grain", "texture", "overlay"], `import Noise from "@/components/Noise";\n\n<Noise opacity={0.06} />`),

  c("background-beams", "Background Beams", A, "https://ui.aceternity.com/components/background-beams", "backgrounds", "Feixes de luz curvos que sobem pelo fundo do hero.", "Paths SVG com gradientes animados e máscara.", "motion", "beams", "Fundo decorativo: conteúdo com contraste próprio.", "js", "aurora", ["beams", "hero", "svg"], `import { BackgroundBeams } from "@/components/ui/background-beams";\n\n<BackgroundBeams className="opacity-40" />`),
  c("card-spotlight", "Card Spotlight", A, "https://ui.aceternity.com/components/card-spotlight", "cards", "Cartão cuja borda e superfície reagem à posição do ponteiro.", "Radial gradient com variáveis CSS e máscara de borda.", "motion", "spotlight", "Contraste mantém-se; foco de teclado visível.", "js", "liquid-glass", ["card", "spotlight", "pointer"], `import { CardSpotlight } from "@/components/ui/card-spotlight";\n\n<CardSpotlight>…</CardSpotlight>`),
  c("3d-card", "3D Card", A, "https://ui.aceternity.com/components/3d-card", "cards", "Cartão que inclina em 3D com camadas a diferentes profundidades.", "perspective + rotateX/Y a partir do ponteiro; translateZ por camada.", "motion", "tilt", "Fornece um estado sem inclinação e respeita reduced-motion.", "js", "spatial", ["3d", "card", "tilt"], `import { CardContainer, CardBody, CardItem } from "@/components/ui/3d-card";\n\n<CardContainer><CardBody><CardItem translateZ={60}>…</CardItem></CardBody></CardContainer>`),
  c("moving-border", "Moving Border", A, "https://ui.aceternity.com/components/moving-border", "cards", "Borda com um gradiente em movimento contínuo à volta do botão.", "SVG rect com stroke-dashoffset animado e blur.", "motion", "border", "O movimento não deve ser a única indicação de ação; foco explícito.", "js", "terminal-ui", ["border", "button", "svg"], `import { Button } from "@/components/ui/moving-border";\n\n<Button borderRadius="1rem">Publicar</Button>`),
  c("text-generate-effect", "Text Generate Effect", A, "https://ui.aceternity.com/components/text-generate-effect", "text", "Palavras que aparecem com desfoque em sequência, como uma resposta a surgir.", "Stagger por palavra com filter blur e opacidade.", "motion", "reveal", "Todo o texto está no DOM; não bloquear leitura até ao fim.", "js", "minimal", ["text", "reveal", "stream"], `import { TextGenerateEffect } from "@/components/ui/text-generate-effect";\n\n<TextGenerateEffect words="Respostas verificáveis." />`),
  c("flip-words", "Flip Words", A, "https://ui.aceternity.com/components/flip-words", "text", "Alterna palavras com uma transição de flip vertical.", "Estado por índice com layout animation e aria-live opcional.", "motion", "typing", "Anuncia a palavra atual de forma controlada; sem mudanças rápidas.", "js", "editorial", ["text", "rotate", "headline"], `import { FlipWords } from "@/components/ui/flip-words";\n\n<FlipWords words={["rápido", "legível", "seu"]} />`),
  c("container-scroll", "Container Scroll Animation", A, "https://ui.aceternity.com/components/container-scroll-animation", "motion", "Um dispositivo inclina e endireita à medida que o scroll avança.", "Scroll progress mapeado para rotateX e escala com sticky.", "motion", "tilt", "Movimento amplo: oferece versão estática e evita em ecrãs pequenos.", "js", "spatial", ["scroll", "3d", "device"], `import { ContainerScroll } from "@/components/ui/container-scroll-animation";\n\n<ContainerScroll titleComponent={<h2>DevDocX</h2>}>…</ContainerScroll>`),
  c("tracing-beam", "Tracing Beam", A, "https://ui.aceternity.com/components/tracing-beam", "layout", "Linha vertical que acompanha a leitura de um artigo longo.", "Scroll progress com gradiente e posição fixa relativa ao contentor.", "motion", "reveal", "Decorativa; a estrutura de headings é que dá orientação.", "js", "editorial", ["scroll", "article", "progress"], `import { TracingBeam } from "@/components/ui/tracing-beam";\n\n<TracingBeam>…</TracingBeam>`),
  c("wobble-card", "Wobble Card", A, "https://ui.aceternity.com/components/wobble-card", "cards", "Cartão que oscila ligeiramente com o ponteiro.", "Transform 3D com mola e limite de ângulo.", "motion", "tilt", "Inclinação máxima pequena; conteúdo não fica cortado.", "js", "spatial", ["card", "wobble", "pointer"], `import { WobbleCard } from "@/components/ui/wobble-card";\n\n<WobbleCard>…</WobbleCard>`),
  c("compare", "Compare", A, "https://ui.aceternity.com/components/compare", "layout", "Comparação antes/depois com um divisor arrastável.", "Duas camadas sobrepostas e clip-path controlado por input range.", "motion", "compare", "Funciona com teclado através do range; rótulos para ambos os lados.", "js", "editorial", ["compare", "slider", "image"], `import { Compare } from "@/components/ui/compare";\n\n<Compare firstImage="/before.jpg" secondImage="/after.jpg" />`),
  c("lens", "Lens", A, "https://ui.aceternity.com/components/lens", "motion", "Lente que amplia uma zona da imagem sob o cursor.", "Duas imagens alinhadas com scale e clip circular.", "motion", "spotlight", "A imagem original continua acessível sem a lente.", "js", "liquid-glass", ["lens", "image", "hover"], `import { Lens } from "@/components/ui/lens";\n\n<Lens><img src="/shot.jpg" alt="…" /></Lens>`),
  c("floating-dock", "Floating Dock", A, "https://ui.aceternity.com/components/floating-dock", "navigation", "Dock flutuante com ícones que ampliam perto do cursor.", "Escala por distância e mola; posição fixa com safe-area.", "motion", "dock", "Alvos ≥44 px e nomes acessíveis; não cobre conteúdo essencial.", "js", "spatial", ["dock", "navigation", "float"], `import { FloatingDock } from "@/components/ui/floating-dock";\n\n<FloatingDock items={items} />`),
  c("timeline", "Timeline", A, "https://ui.aceternity.com/components/timeline", "layout", "Linha temporal com marcos, datas e conteúdo expansível.", "Grid com linha contínua e sticky por marco.", "motion", "reveal", "Ordem semântica de lista; datas legíveis em texto, não só em posição.", "js", "editorial", ["timeline", "history", "layout"], `import { Timeline } from "@/components/ui/timeline";\n\n<Timeline data={[{ title: "2026", content: … }]} />`),
  c("3d-globe", "3D Globe", A, "https://ui.aceternity.com/components/3d-globe", "backgrounds", "Globo 3D com pontos e arcos entre localizações.", "Three.js com geometria esférica e linhas; pausa fora do ecrã.", "three", "orbit", "Alternativa textual com a lista de localizações.", "webgl", "spatial", ["globe", "three", "map"], `import { Globe } from "@/components/ui/globe";\n\n<Globe />`),

  c("fluid-orb", "Fluid Orb", U, "https://rareui.com/components/fluidorb", "backgrounds", "Orbe líquido que respira e reage à proximidade do cursor.", "Blobs com SVG filter e gradientes; animação pausável.", "motion", "orb", "Decorativo; contraste do texto sobre o orbe tem de ser medido.", "js", "liquid-glass", ["orb", "liquid", "blob"], `npx shadcn@latest add swamimalode07/rare-ui/fluid-orb`),
  c("matrix-orb", "Matrix Orb", U, "https://rareui.com/components/matrixorb", "backgrounds", "Esfera com caracteres e estados de atividade.", "Canvas 2D com pontos e glifos; estados por prop.", "motion", "orb", "Cada estado tem rótulo textual, não apenas cor ou velocidade.", "js", "terminal-ui", ["orb", "matrix", "status"], `npx shadcn@latest add swamimalode07/rare-ui/matrix-orb`),
  c("gravity-letters", "Gravity Letters", U, "https://rareui.com/components/gravityletters", "text", "Letras que caem e assentam com física ao entrar.", "Mola por letra com limites; texto final estável.", "motion", "typing", "Texto completo presente e selecionável; movimento reduzido desliga a queda.", "js", "terminal-ui", ["text", "physics", "letters"], `npx shadcn@latest add swamimalode07/rare-ui/gravity-letters`),
  c("bounce-sidebar", "Bounce Sidebar", U, "https://rareui.com/components/bouncesidebar", "navigation", "Navegação vertical com indicador ativo que salta entre itens.", "Layout animation com mola; item ativo marcado por aria-current.", "motion", "dock", "O indicador não substitui aria-current nem o foco visível.", "js", "liquid-glass", ["navigation", "sidebar", "spring"], `npx shadcn@latest add swamimalode07/rare-ui/bounce-sidebar`),
  c("scroll-progress", "Scroll Progress", U, "https://rareui.com/components/scroll-progress", "navigation", "Pílula de progresso que expande num menu de secções.", "Scroll listener passivo com transform; menu com foco gerido.", "motion", "reveal", "Botão com nome acessível; não sequestra o scroll.", "js", "minimal", ["progress", "scroll", "menu"], `npx shadcn@latest add swamimalode07/rare-ui/scroll-progress`),
  c("otp-input", "OTP Input", U, "https://rareui.com/components/otpinput", "input", "Campo de código de seis dígitos com navegação automática.", "Inputs individuais com gestão de teclado e colar.", "motion", "typing", "Autocomplete one-time-code, rótulo de grupo e erros anunciados.", "js", "minimal", ["otp", "form", "input"], `npx shadcn@latest add swamimalode07/rare-ui/otp-input`),
  c("rare-toast", "Toast", U, "https://rareui.com/components/toast", "feedback", "Notificação compacta com entrada elástica e ação.", "Estado de fila com timers pausáveis; role=status.", "motion", "toast", "Não usar para erros críticos; permite dispensar e pausa no hover.", "js", "liquid-glass", ["toast", "notification", "feedback"], `npx shadcn@latest add swamimalode07/rare-ui/toast`),
  c("ai-prompt-box", "AI Prompt Box", U, "https://rareui.com/components/aipromptbox", "input", "Campo de prompt com anexos, modelo e estados de envio.", "Textarea auto-dimensionada + menu de modelos acessível.", "motion", "prompt-box", "Atalho de envio documentado e funcionamento sem rato.", "js", "liquid-glass", ["ai", "prompt", "input"], `npx shadcn@latest add swamimalode07/rare-ui/ai-prompt-box`),
  c("streaming-response", "Streaming Response", U, "https://rareui.com/components/streamingresponse", "text", "Resposta que cresce em tempo real com indicador de geração.", "Stream de texto com cursor e estado de conclusão.", "motion", "streaming", "aria-live=polite e possibilidade de parar; não anunciar cada token.", "js", "terminal-ui", ["ai", "streaming", "text"], `npx shadcn@latest add swamimalode07/rare-ui/streaming-response`),

  c("codrops-ghost-trails", "Ghost Trails", C, "https://tympanus.net/codrops/demos", "text", "Rastos fantasma em tipografia conduzidos pelo scroll.", "GSAP ScrollTrigger com cópias escalonadas e opacidade.", "gsap", "ghost", "Movimento forte: limitar a duração e desligar em reduced-motion.", "js", "editorial", ["scroll", "typography", "gsap"], `// Estudo completo e código no Codrops Demos Hub\n// https://tympanus.net/codrops/demos`),
  c("codrops-page-transitions", "Parallel Page Transitions", C, "https://tympanus.net/codrops/demos", "motion", "Transições entre rotas com camadas paralelas e conteúdo a chegar.", "GSAP + React Router com timelines e cleanup de scroll.", "gsap", "page-transition", "Respeitar foco e anúncio de navegação; transições curtas.", "js", "editorial", ["transition", "router", "gsap"], `// Código e demo no Codrops Demos Hub\n// https://tympanus.net/codrops/demos`),
  c("codrops-scroll-layout", "On-Scroll Layout Switch", C, "https://tympanus.net/codrops/demos", "layout", "Grelha de imagens que muda de composição ao fazer scroll.", "ScrollTrigger com flip de posições e alturas reservadas.", "gsap", "scroll-layout", "Evita saltos de layout; imagens com alt e dimensões.", "js", "editorial", ["scroll", "gallery", "layout"], `// Código e demo no Codrops Demos Hub\n// https://tympanus.net/codrops/demos`),

  c("command", "Command", S, "https://ui.shadcn.com/docs/components/command", "navigation", "Paleta de comandos com pesquisa, grupos e atalhos.", "cmdk com filtro por texto, navegação por setas e foco gerido.", "cmdk", "command", "Abre por atalho e por botão; foco regressa ao gatilho ao fechar.", "js", "terminal-ui", ["command", "search", "keyboard"], `npx shadcn@latest add command`),
  c("data-table", "Data Table", S, "https://ui.shadcn.com/docs/components/data-table", "layout", "Tabela ordenável, filtrável e paginada com TanStack Table.", "Headless table + componentes estilizados; sem lógica escondida.", "@tanstack/react-table", "table", "Cabeçalhos com scope, ordenação anunciada e navegação por teclado.", "js", "minimal", ["table", "data", "sorting"], `npx shadcn@latest add table`),
  c("sonner", "Sonner", S, "https://ui.shadcn.com/docs/components/sonner", "feedback", "Notificações empilhadas com ações e duração configurável.", "Toast com fila, pausa e swipe; região aria-live.", "sonner", "toast-stack", "Mensagens curtas, dispensáveis e não usadas para informação essencial.", "js", "minimal", ["toast", "notification", "feedback"], `npx shadcn@latest add sonner`),
  c("skeleton", "Skeleton", S, "https://ui.shadcn.com/docs/components/skeleton", "feedback", "Placeholder com pulso suave durante o carregamento.", "Bloco com animação de opacidade; aria-hidden no placeholder.", "Nenhuma", "skeleton", "Anuncia o estado de carregamento em texto e evita pulso infinito.", "css", "minimal", ["loading", "skeleton", "feedback"], `npx shadcn@latest add skeleton`),
  c("accordion", "Accordion", S, "https://ui.shadcn.com/docs/components/accordion", "layout", "Secções expansíveis com um ou vários itens abertos.", "Radix Accordion com aria-expanded e animação de altura.", "@radix-ui/react-accordion", "accordion", "Cabeçalhos reais e teclado completo; não esconder conteúdo essencial.", "js", "minimal", ["accordion", "disclosure", "radix"], `npx shadcn@latest add accordion`),
  c("tabs", "Tabs", S, "https://ui.shadcn.com/docs/components/tabs", "navigation", "Painéis alternáveis com indicador animado.", "Radix Tabs com roving tabindex e aria-controls.", "@radix-ui/react-tabs", "tabs", "Setas navegam entre tabs; painel associado e foco visível.", "js", "minimal", ["tabs", "navigation", "radix"], `npx shadcn@latest add tabs`),

  // 0.33 — functional demonstrations with real state.
  c("liquid-button", "Liquid Glass Button", C, "https://tympanus.net/codrops/demos", "input", "Botão de vidro com brilho que segue o ponteiro e estados reais de envio, conclusão e desativação.", "Camada translúcida com backdrop-filter, aro em gradiente e variáveis CSS atualizadas no pointermove; estado controlado por React.", "Nenhuma", "liquid-button", "O rótulo muda para “a guardar” e “guardado”; o estado é anunciado por aria-live e o botão desativado não recebe cliques.", "js", "liquid-glass", ["button", "glass", "state"], "uma ação principal que ganha com material, não uma barra inteira", `// Implementação própria da técnica; o código do Codrops não é copiado.\n// Ver https://tympanus.net/codrops/demos`),
  c("tooltip", "Tooltip", S, "https://ui.shadcn.com/docs/components/tooltip", "feedback", "Rótulo curto que aparece ao passar o rato ou ao focar com o teclado, e que pode ser fixado em toque.", "aria-describedby + role=tooltip; visibilidade por :hover e :focus-visible, com atraso curto e sem JavaScript por frame.", "@radix-ui/react-tooltip", "tooltip", "O gatilho é um botão real com nome acessível; o texto do tooltip está no DOM e é anunciado por describedby.", "js", "minimal", ["tooltip", "focus", "hint"], "controlos só com ícone cujo significado não é óbvio", `npx shadcn@latest add tooltip`),
  c("search-field", "Search Field", S, "https://ui.shadcn.com/docs/components/input", "input", "Campo de pesquisa que filtra uma lista à medida que escreves, com limpeza e estado vazio.", "Estado controlado, filtro por substring normalizada e contagem anunciada; sem debounce porque a lista é local.", "Nenhuma", "search", "O resultado vazio explica o que fazer; a contagem usa aria-live e o botão de limpar tem nome acessível.", "js", "minimal", ["search", "filter", "input"], "listas locais onde os resultados têm de aparecer de imediato", `npx shadcn@latest add input`),
  c("carousel", "Carousel", S, "https://ui.shadcn.com/docs/components/carousel", "layout", "Sequência de diapositivos com setas, indicadores e navegação por teclado.", "translateX por índice, transição curta e teclas de seta no contentor; os diapositivos inativos ficam fora da árvore acessível.", "embla-carousel-react", "carousel", "As setas são botões com nome; as teclas esquerda/direita funcionam e o índice atual é anunciado.", "js", "editorial", ["carousel", "gallery", "keyboard"], "poucos itens com o mesmo peso, não uma galeria longa", `npx shadcn@latest add carousel`),
  c("validated-form", "Validated Form", S, "https://ui.shadcn.com/docs/components/form", "input", "Formulário com validação no browser, erro associado ao campo e confirmação local.", "Validação no submit, aria-invalid, aria-describedby e role=alert; nenhum pedido de rede é feito.", "react-hook-form", "form", "O erro tem id próprio e é anunciado; o sucesso diz explicitamente que nada foi enviado.", "js", "minimal", ["form", "validation", "a11y"], "formulários curtos onde o erro deve aparecer antes do envio", `npx shadcn@latest add form`),
  c("chat-composer", "Chat Composer", C, "https://tympanus.net/codrops/demos", "input", "Interface de conversa compacta com histórico local, envio por Enter e indicador de resposta.", "Lista de mensagens em estado local, textarea com Enter/Shift+Enter e indicador de três pontos; a resposta de demonstração é fixa.", "Nenhuma", "chat", "O histórico é uma lista; o envio tem nome e atalho documentados, e a resposta falsa identifica-se como demonstração.", "js", "terminal-ui", ["chat", "ai", "composer"], "entrada para um assistente ou demonstração de produto de IA", `// Implementação própria; ver https://tympanus.net/codrops/demos`),
  c("motion-spring", "Spring Button", "motion", "https://motion.dev/docs/react-transitions", "motion", "Botão com transição de mola ao premir, com overshoot controlado.", "Transição CSS com cubic-bezier de mola; o estado é alternado por clique e o texto indica a escala.", "motion", "spring", "O botão mantém foco visível e o estado é anunciado por aria-pressed.", "css", "minimal", ["spring", "button", "transition"], "feedback tátil em botões e cartões selecionáveis", `npm install motion`),
  c("motion-gesture", "Drag Gesture", "motion", "https://motion.dev/docs/react-gestures", "motion", "Elemento arrastável que volta à origem com mola ao largar.", "Pointer events com captura, limite de deslocamento e snap de regresso; funciona com rato e toque.", "motion", "gesture", "O arrasto é opcional; o mesmo conteúdo continua legível sem interação.", "js", "spatial", ["drag", "gesture", "pointer"], "cartões arrastáveis, listas reordenáveis e folhas deslizantes", `npm install motion`),
  c("figma-frame", "Frame Selection", "figma", "https://help.figma.com/hc/en-us/articles/360041539473-Frames-in-Figma", "layout", "Moldura com alças de seleção e etiqueta de dimensões, como no editor de design.", "Caixa com pseudo-alças nos cantos e etiqueta de tamanho; o clique alterna a seleção.", "Nenhuma", "figma-frame", "As alças são decorativas; a seleção real usa um botão com aria-pressed.", "css", "editorial", ["frame", "selection", "editor"], "documentação de editores visuais e sistemas de layout", `// Implementação própria; ver https://help.figma.com`),
  c("figma-variables", "Variable Modes", "figma", "https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma", "layout", "Amostras de tokens com valor visível e seleção de modo de cor.", "Lista de tokens em estado local; cada amostra é um botão com nome e valor hexadecimal.", "Nenhuma", "figma-variables", "Cada amostra tem nome acessível com o token e o valor; o contraste do texto não depende da cor.", "js", "editorial", ["tokens", "variables", "design-system"], "documentação de design tokens e temas", `// Implementação própria; ver https://help.figma.com`),
  c("framer-scroll", "Scroll Transform", "framer", "https://www.framer.com/features/scroll-animations/", "motion", "Cartão que inclina e desloca em função do progresso de scroll.", "Progresso 0–100 mapeado para rotateX e translateY com transição curta.", "Nenhuma", "framer-scroll", "O controlo é um range com nome; a transformação é decorativa.", "css", "aurora", ["scroll", "transform", "framer"], "secções com parallax ligeiro e entrada de conteúdo", `// Implementação própria; ver https://www.framer.com`),
  c("framer-stack", "Responsive Stack", "framer", "https://www.framer.com/features/", "layout", "Grelha que muda de duas colunas para uma conforme o breakpoint escolhido.", "Botões de breakpoint alteram grid-template-columns e largura com transição.", "Nenhuma", "framer-stack", "Os botões usam aria-pressed e a ordem do DOM mantém-se em todos os tamanhos.", "js", "minimal", ["responsive", "stack", "breakpoint"], "demonstrações de layout responsivo e stacks", `// Implementação própria; ver https://www.framer.com`),
  c("penpot-grid", "Layout Grid", "penpot", "https://help.penpot.app/user-guide/design-systems/layout-grids/", "layout", "Grelha de colunas ajustável com guias visíveis, como no Penpot.", "Range de 2 a 12 colunas altera grid-template-columns; as colunas são decorativas.", "Nenhuma", "penpot-grid", "O range tem nome; a grelha não é a única forma de perceber a estrutura.", "js", "editorial", ["grid", "layout", "penpot"], "explicar grelhas de layout e ritmo vertical", `// Implementação própria; ver https://help.penpot.app`),
  c("penpot-tokens", "Token Set", "penpot", "https://help.penpot.app/user-guide/design-systems/design-tokens/", "layout", "Conjunto de tokens com alternância entre modo claro e escuro.", "Três amostras e um botão de modo; os valores são fixos e visíveis.", "Nenhuma", "penpot-tokens", "O botão indica o modo atual e as amostras têm contorno para não depender só da cor.", "js", "editorial", ["tokens", "theme", "penpot"], "introduzir temas e tokens em equipas de design", `// Implementação própria; ver https://help.penpot.app`),
  c("blender-viewport", "Viewport Orbit", "blender", "https://docs.blender.org/manual/en/latest/editors/3dview/navigate/navigation.html", "motion", "Cubo 3D que roda com arrasto do ponteiro, como num viewport 3D.", "CSS 3D com seis faces e rotação por pointer events; sem WebGL.", "Nenhuma", "blender-viewport", "A rotação é opcional; o cubo é decorativo e não transmite informação essencial.", "css", "spatial", ["3d", "viewport", "orbit"], "explicar navegação 3D e câmaras", `// Implementação própria; ver https://docs.blender.org`),
  c("blender-modifier", "Array Modifier", "blender", "https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/array.html", "motion", "Pilha de blocos que cresce com um modificador de repetição.", "Range de 1 a 8 altera o número de elementos e a altura com transição.", "Nenhuma", "blender-modifier", "O range tem nome e o número de elementos é visível em texto.", "js", "spatial", ["modifier", "array", "3d"], "ensinar modificadores e repetição procedural", `// Implementação própria; ver https://docs.blender.org`),
  c("spline-scene", "Pointer Tilt Scene", "spline", "https://docs.spline.design/", "motion", "Objeto com brilho que inclina conforme a posição do ponteiro.", "Coordenadas relativas ao contentor mapeadas para rotateX/rotateY com transição curta.", "Nenhuma", "spline-scene", "O efeito é decorativo e desliga-se em prefers-reduced-motion.", "css", "spatial", ["3d", "tilt", "spline"], "capas e cartões com cena 3D leve", `// Implementação própria; ver https://docs.spline.design`),
  c("spline-event", "Event Trigger", "spline", "https://docs.spline.design/events", "motion", "Objeto que muda de estado e roda ao receber um evento de clique.", "Botão com aria-pressed alterna cor, rotação e escala com mola.", "Nenhuma", "spline-event", "O estado é anunciado por aria-pressed e o texto muda de ON para OFF.", "js", "spatial", ["event", "state", "spline"], "interações simples em cenas 3D e ícones", `// Implementação própria; ver https://docs.spline.design`),
  c("rive-state", "State Machine", "rive", "https://rive.app/docs/editor/state-machine/overview", "motion", "Máquina de estados com transição entre idle e active.", "Botão com aria-pressed alterna escala e cor de um indicador com mola.", "Nenhuma", "rive-state", "O estado atual aparece em texto e em aria-pressed, não só pela cor.", "js", "minimal", ["state-machine", "rive", "interaction"], "botões animados e indicadores de estado", `// Implementação própria; ver https://rive.app/docs`),
  c("rive-timeline", "Timeline Scrub", "rive", "https://rive.app/docs/editor/animation/timeline", "motion", "Barra de progresso que percorre uma linha de tempo quadro a quadro.", "Range de 0 a 100 controla a largura de um preenchimento com transição linear.", "Nenhuma", "rive-timeline", "O range tem nome e o valor percentual é mostrado em texto.", "js", "minimal", ["timeline", "scrub", "rive"], "explicar animação quadro a quadro e keyframes", `// Implementação própria; ver https://rive.app/docs`),
  c("gsap-timeline", "Timeline Steps", "gsap", "https://gsap.com/docs/v3/GSAP/Timeline/", "motion", "Três passos que acendem em sequência conforme o progresso da linha de tempo.", "Range de 0 a 100 ativa cada passo por limiar; transições curtas em cada passo.", "Nenhuma", "gsap-timeline", "Cada passo é texto legível; a cor não é a única indicação de progresso.", "js", "minimal", ["timeline", "sequence", "gsap"], "sequências de entrada e animações encadeadas", `npm install gsap`),
  c("gsap-scroll", "Scroll Pin", "gsap", "https://gsap.com/docs/v3/Plugins/ScrollTrigger/", "motion", "Área com conteúdo fixo que mostra o progresso de scroll em tempo real.", "Contentor com scroll interno; onScroll calcula a percentagem e atualiza o texto.", "Nenhuma", "gsap-scroll", "O scroll é nativo e o progresso é mostrado em texto, não só por movimento.", "js", "editorial", ["scroll", "pin", "gsap"], "narrativas com secções fixas e progresso", `npm install gsap`),
  c("three-material", "PBR Material", "three", "https://threejs.org/docs/#api/en/materials/MeshStandardMaterial", "motion", "Esfera com brilho e rugosidade ajustáveis, como um material PBR.", "Gradiente radial e filtro de saturação controlados por um range de rugosidade.", "Nenhuma", "three-material", "O controlo tem nome; a esfera é decorativa e o valor é mostrado em texto.", "css", "spatial", ["pbr", "material", "three"], "introduzir materiais, rugosidade e brilho", `npm install three`),
  c("three-light", "Light Rig", "three", "https://threejs.org/docs/#api/en/lights/DirectionalLight", "motion", "Esfera iluminada por uma luz direcional cujo ângulo pode ser alterado.", "Range de 0 a 100 move o centro do gradiente radial que simula a luz.", "Nenhuma", "three-light", "O range tem nome e o ângulo é mostrado em texto.", "css", "spatial", ["light", "shading", "three"], "explicar iluminação e sombreamento", `npm install three`),
  c("babylon-scene", "Render Loop", "babylon", "https://doc.babylonjs.com/features/featuresDeepDive/scene", "motion", "Cena com cubo em rotação contínua e controlo para pausar o ciclo.", "Animação CSS de rotação 3D com botão de pausa; o estado é visível no texto.", "Nenhuma", "babylon-scene", "O botão diz pausar ou continuar; a animação desliga-se em reduced-motion.", "css", "spatial", ["render-loop", "scene", "babylon"], "introduzir motores 3D e ciclos de render", `npm install @babylonjs/core`),
  c("babylon-physics", "Physics Drop", "babylon", "https://doc.babylonjs.com/features/featuresDeepDive/physics/usingPhysicsEngine", "motion", "Esferas que caem e assentam com uma mola ao premir um botão.", "Estado local adiciona esferas até cinco; cada uma entra com animação de queda.", "Nenhuma", "babylon-physics", "O botão tem nome e o contador de esferas é mostrado em texto.", "js", "spatial", ["physics", "drop", "babylon"], "explicar gravidade e colisões em motores 3D", `npm install @babylonjs/core`),
  c("uiverse-switch", "Toggle Switch", "uiverse", "https://uiverse.io/switches", "input", "Interruptor com checkbox real e indicador deslizante.", "Input nativo escondido visualmente, label clicável e transição do indicador.", "Nenhuma", "uiverse-switch", "Usa um checkbox real, por isso funciona com teclado e leitores de ecrã.", "css", "liquid-glass", ["switch", "toggle", "form"], "preferências e opções binárias", `// Implementação própria; ver https://uiverse.io`),
  c("uiverse-loader", "Speed Loader", "uiverse", "https://uiverse.io/loaders", "feedback", "Indicador de carregamento circular com velocidade ajustável.", "Borda parcialmente colorida em rotação; um range altera a duração da animação.", "Nenhuma", "uiverse-loader", "O loader é decorativo; o estado de carregamento deve ser anunciado em texto.", "css", "minimal", ["loader", "spinner", "feedback"], "estados de carregamento curtos", `// Implementação própria; ver https://uiverse.io`),
  c("21st-pricing", "Pricing Card", "21st", "https://21st.dev/community/components", "cards", "Cartão de preço com alternância entre faturação mensal e anual.", "Estado local alterna o valor e a legenda; o botão indica o período atual.", "Nenhuma", "21st-pricing", "O botão tem nome e o período atual aparece em texto.", "js", "bento", ["pricing", "card", "billing"], "páginas de preços e comparação de planos", `// Implementação própria; ver https://21st.dev`),
  c("21st-testimonial", "Testimonial Carousel", "21st", "https://21st.dev/community/components", "cards", "Cartão de testemunho com avanço manual entre citações.", "Índice em estado local e botão próximo; a citação e o nome mudam em conjunto.", "Nenhuma", "21st-testimonial", "O botão tem nome; a citação é texto normal e não usa movimento automático.", "js", "bento", ["testimonial", "carousel", "social-proof"], "prova social em páginas de produto", `// Implementação própria; ver https://21st.dev`),
  c("codrops-reveal", "Clip Reveal", "codrops", "https://tympanus.net/codrops/demos", "motion", "Imagem revelada por clip-path conforme um controlo de progresso.", "Range de 0 a 100 altera inset do clip-path; o fundo permanece visível.", "Nenhuma", "codrops-reveal", "O range tem nome e a percentagem é mostrada em texto.", "css", "editorial", ["reveal", "clip-path", "image"], "revelações de imagem e comparações antes/depois", `// Implementação própria; ver https://tympanus.net/codrops/demos`),
  c("codrops-scramble", "Text Scramble", "codrops", "https://tympanus.net/codrops/demos", "text", "Texto que troca glifos até revelar a frase final ao premir um botão.", "Intervalo curto substitui caracteres por glifos e resolve um a um; limpo no fim.", "Nenhuma", "codrops-scramble", "O texto final é legível e o botão permite repetir sem movimento automático.", "js", "terminal-ui", ["text", "scramble", "effect"], "títulos e transições de texto curtas", `// Implementação própria; ver https://tympanus.net/codrops/demos`),
  c("tw-hero", "Marketing Hero", "tailwind-plus", "https://tailwindcss.com/plus/ui-blocks/marketing/sections/heroes", "layout", "Bloco de herói de marketing com etiqueta, título, texto e botão.", "Contentor em coluna com hierarquia tipográfica e botão de ação; sem imagens externas.", "Nenhuma", "tw-hero", "A hierarquia usa um único h1 na página e o botão é um elemento interativo real.", "css", "minimal", ["hero", "marketing", "section"], "páginas de produto e landing pages", `// Bloco pago; ver https://tailwindcss.com/plus`),
  c("tw-shell", "Application Shell", "tailwind-plus", "https://tailwindcss.com/plus/ui-blocks/application-ui", "layout", "Estrutura de aplicação com barra lateral recolhível e área de conteúdo.", "Botão alterna a coluna da barra lateral com transição de grelha.", "Nenhuma", "tw-shell", "O botão indica abrir ou fechar a barra e o foco mantém-se visível.", "js", "minimal", ["shell", "sidebar", "application"], "layouts de painel e aplicações internas", `// Bloco pago; ver https://tailwindcss.com/plus`),
  c("hyperui-cta", "CTA Banner", "hyperui", "https://www.hyperui.dev/components/marketing/banners", "cards", "Faixa de chamada à ação com confirmação local do clique.", "Estado local muda o rótulo do botão; nenhum pedido é enviado.", "Nenhuma", "hyperui-cta", "O botão tem nome e a confirmação é anunciada em texto.", "js", "minimal", ["cta", "banner", "marketing"], "fim de página e chamadas à ação", `// Implementação própria; ver https://www.hyperui.dev`),
  c("hyperui-newsletter", "Newsletter Form", "hyperui", "https://www.hyperui.dev/components/marketing/newsletters", "input", "Formulário de newsletter com validação local e confirmação honesta.", "Input de email obrigatório, submit com preventDefault e mensagem que diz que nada foi enviado.", "Nenhuma", "hyperui-newsletter", "O campo tem label acessível e o erro nativo do browser é mantido.", "js", "minimal", ["newsletter", "form", "email"], "captação de email com validação no browser", `// Implementação própria; ver https://www.hyperui.dev`),
  c("shadcn-dialog-pattern", "Dialog", "shadcn", "https://ui.shadcn.com/docs/components/dialog", "feedback", "Diálogo modal com título, descrição e ação de fecho.", "Estado local abre um painel sobreposto com role=dialog e botão de fecho.", "radix-ui", "shadcn-dialog", "O diálogo tem nome acessível e fecha por botão; o foco deve ser gerido no componente real.", "js", "minimal", ["dialog", "modal", "overlay"], "confirmações e formulários em sobreposição", `npx shadcn@latest add dialog`),
  c("shadcn-select-field", "Select", "shadcn", "https://ui.shadcn.com/docs/components/select", "input", "Seletor nativo com opções e valor atual visível.", "Elemento select estilizado com estado controlado; o valor aparece na legenda.", "radix-ui", "shadcn-select", "Usa um select nativo, por isso funciona com teclado e leitores de ecrã.", "js", "minimal", ["select", "form", "input"], "escolha de uma opção entre poucas", `npx shadcn@latest add select`),
  c("shadcn-progress-bar", "Progress", "shadcn", "https://ui.shadcn.com/docs/components/progress", "feedback", "Barra de progresso com valor ajustável e role=progressbar.", "Range controla a largura do preenchimento; aria-valuenow reflete o valor.", "radix-ui", "shadcn-progress", "O progresso tem role=progressbar e valor acessível atualizado.", "js", "minimal", ["progress", "bar", "feedback"], "progresso de tarefas e carregamentos", `npx shadcn@latest add progress`),
  c("shadcn-alert-box", "Alert", "shadcn", "https://ui.shadcn.com/docs/components/alert", "feedback", "Alerta dismissível com título, descrição e botão de fecho.", "Estado local mostra ou esconde o alerta com role=status; o botão repõe.", "radix-ui", "shadcn-alert", "O alerta usa role=status e o botão de fecho tem nome acessível.", "js", "minimal", ["alert", "status", "feedback"], "mensagens de estado e confirmações", `npx shadcn@latest add alert`),
];

export const COMPONENT_BY_ID = new Map(DESIGN_COMPONENTS.map((component) => [component.id, component]));

export function componentsBySource(source: ComponentSource): DesignComponent[] {
  return DESIGN_COMPONENTS.filter((component) => component.source === source);
}

export function componentsForTags(tags: string[], limit = 6): DesignComponent[] {
  const wanted = new Set(tags.map((tag) => tag.toLowerCase()));
  return DESIGN_COMPONENTS.map((component) => ({
    component,
    score: component.tags.filter((tag) => wanted.has(tag)).length,
  }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.component.name.localeCompare(b.component.name))
    .slice(0, limit)
    .map((entry) => entry.component);
}
