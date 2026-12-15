/**
 * DevDocX 0.38 creative batch.
 *
 * One row per documented component, plugin, example or technique. Names and
 * documentation paths were checked against the official indexes during this
 * phase. No row claims a local preview: `preview: "external"` means the demo
 * lives with the author, and `previewPending` records that DevDocX has no
 * authentic capture of its own yet. Licences are stated as published; the user
 * must confirm the current terms before redistribution.
 */
import type { LibraryArea, LibraryItem } from "@/lib/library";

type Difficulty = "iniciante" | "intermédio" | "avançado";
type Interactivity = "passive" | "hover" | "pointer" | "scroll" | "drag" | "stateful";

type CreativeRow = {
  id: string;
  kind: LibraryItem["kind"];
  area: LibraryArea;
  name: string;
  source: string;
  sourceName: string;
  category: string;
  subcategory: string;
  sourceUrl: string;
  docsUrl: string;
  demoUrl?: string;
  descriptionPt: string;
  descriptionEn: string;
  techniquePt: string;
  techniqueEn: string;
  outcomePt: string;
  outcomeEn: string;
  tags: string[];
  intents: string[];
  technologies: string[];
  license: string;
  licenseNote: string;
  pricing: LibraryItem["pricing"];
  difficulty: Difficulty;
  interactivity: Interactivity;
  author: string;
};

function row(input: CreativeRow): LibraryItem {
  return {
    ...input,
    translated: true,
    preview: "external",
    previewPending: true,
    href: `/library/item/${input.id}`,
    needsReview: false,
  };
}

const MP = {
  source: "motion",
  sourceName: "Motion Primitives",
  category: "interface-components",
  area: "interface" as const,
  license: "MIT",
  licenseNote:
    "MIT (© Julien Thibeaut). Copy the component and keep the copyright notice; most entries need Motion and Tailwind CSS.",
  pricing: "free" as const,
  technologies: ["React", "Motion", "Tailwind CSS"],
  author: "Julien Thibeaut (ibelick)",
  docsBase: "https://motion-primitives.com/docs/",
  site: "https://motion-primitives.com/",
};

const AC = {
  source: "aceternity",
  sourceName: "Aceternity UI",
  category: "interface-components",
  area: "interface" as const,
  license: "gratuita com restrições",
  licenseNote:
    "Free for personal and commercial projects, but the components may not be resold or redistributed as a competing library. Check the current terms.",
  pricing: "free" as const,
  technologies: ["React", "Tailwind CSS", "Motion"],
  author: "Aceternity",
  docsBase: "https://ui.aceternity.com/components/",
  site: "https://ui.aceternity.com/",
};

const RB = {
  source: "react-bits",
  sourceName: "React Bits",
  category: "effects",
  area: "effects" as const,
  license: "MIT + Commons Clause",
  licenseNote:
    "MIT with Commons Clause: free to use in products, but the components may not be sold or redistributed as a library.",
  pricing: "free" as const,
  technologies: ["React", "CSS", "WebGL", "GSAP"],
  author: "David Haz",
  docsBase: "https://www.reactbits.dev/",
  site: "https://www.reactbits.dev/",
};

const GS = {
  source: "gsap",
  sourceName: "GSAP",
  category: "effects",
  area: "effects" as const,
  license: "GSAP Standard License",
  licenseNote:
    "GSAP is not open source. The standard licence covers most sites at no charge, but some commercial uses and plugins need a paid licence. Confirm your case before shipping.",
  pricing: "freemium" as const,
  technologies: ["JavaScript", "GSAP", "SVG"],
  author: "Webflow / GreenSock",
  docsBase: "https://gsap.com/docs/v3/Plugins/",
  site: "https://gsap.com/",
};

const THREE = {
  source: "threejs",
  sourceName: "three.js",
  category: "3d-examples",
  area: "3d" as const,
  license: "MIT",
  licenseNote:
    "three.js and its examples are MIT (© three.js authors). Examples are study material; assets may carry their own licences.",
  pricing: "free" as const,
  technologies: ["three.js", "WebGL", "GLSL"],
  author: "three.js authors",
  docsBase: "https://threejs.org/examples/#",
  site: "https://threejs.org/examples/",
};

const MOTION = {
  source: "motion-dev",
  sourceName: "Motion",
  category: "interface-components",
  area: "interface" as const,
  license: "MIT",
  licenseNote:
    "Motion is MIT (© Motion Division). Some Studio and cloud tools are separate products with their own terms.",
  pricing: "free" as const,
  technologies: ["React", "JavaScript", "Motion"],
  author: "Motion Division",
  docsBase: "https://motion.dev/docs/",
  site: "https://motion.dev/",
};

const RIVE = {
  source: "rive",
  sourceName: "Rive",
  category: "video-tools",
  area: "video" as const,
  license: "Rive runtime licences",
  licenseNote:
    "The editor is proprietary and the runtimes are open source with their own licences. Rive states there are no runtime fees or royalties; check the runtime you distribute.",
  pricing: "freemium" as const,
  technologies: ["Rive", "State Machine", "Runtime"],
  author: "Rive",
  docsBase: "https://rive.app/docs/",
  site: "https://rive.app/",
};

const SHADERGRADIENT = {
  source: "shadergradient",
  sourceName: "ShaderGradient",
  category: "effects",
  area: "effects" as const,
  license: "MIT (React component)",
  licenseNote:
    "The React component is published on GitHub. The Framer and Figma plugins are separate products; confirm their terms before commercial use.",
  pricing: "freemium" as const,
  technologies: ["React", "WebGL", "GLSL"],
  author: "Ruucm",
  docsBase: "https://github.com/ruucm/shadergradient",
  site: "https://www.shadergradient.co/",
};

const PAPER = {
  source: "paper-shaders",
  sourceName: "Paper Shaders",
  category: "effects",
  area: "effects" as const,
  license: "Check the repository licence",
  licenseNote:
    "The shader collection is distributed as code; the repository states the licence. Some presets and tools may have separate terms, so check before redistribution.",
  pricing: "unknown" as const,
  technologies: ["React", "WebGL", "GLSL"],
  author: "Paper Shaders",
  docsBase: "https://github.com/paper-design/shaders",
  site: "https://papershaders.com/",
};

export const CREATIVE_038: LibraryItem[] = [
  /* ------------------------------------------------------ Motion Primitives */
  row({
    ...MP,
    id: "component-motion-animated-background",
    kind: "component",
    name: "Animated Background",
    subcategory: "backgrounds",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}animated-background`,
    descriptionPt:
      "Fundo com gradientes em movimento e uma máscara suave, pensado para secções de abertura sem competir com o texto.",
    descriptionEn:
      "A background of moving gradients with a soft mask, made for opening sections without competing with the text.",
    techniquePt: "Camadas de gradiente com Motion e uma máscara CSS; a velocidade é um parâmetro real.",
    techniqueEn: "Gradient layers animated with Motion and a CSS mask; speed is a real parameter.",
    outcomePt: "Profundidade atmosférica numa página escura ou clara.",
    outcomeEn: "Atmospheric depth on a dark or light page.",
    tags: ["background", "gradient", "motion", "aurora"],
    intents: ["fundo animado", "animated background", "gradiente em movimento"],
    difficulty: "iniciante",
    interactivity: "passive",
  }),
  row({
    ...MP,
    id: "component-motion-animated-group",
    kind: "component",
    name: "Animated Group",
    subcategory: "motion",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}animated-group`,
    descriptionPt:
      "Entrada escalonada para uma lista de elementos, com atraso e deslocamento consistentes em vez de animações soltas.",
    descriptionEn:
      "A staggered entrance for a group of elements, with consistent delay and offset instead of loose animations.",
    techniquePt: "Motion com variantes de contentor e filhos; cada filho herda o atraso do grupo.",
    techniqueEn: "Motion container and child variants; each child inherits the group delay.",
    outcomePt: "Uma grelha ou lista entra como um conjunto, não como ruído.",
    outcomeEn: "A grid or list enters as one unit, not as noise.",
    tags: ["motion", "stagger", "list", "entrance"],
    intents: ["entrada em grupo", "animated list", "stagger"],
    difficulty: "iniciante",
    interactivity: "passive",
  }),
  row({
    ...MP,
    id: "component-motion-carousel",
    kind: "component",
    name: "Carousel",
    subcategory: "layout",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}carousel`,
    descriptionPt:
      "Carrossel com arrasto, encaixe e navegação por teclado, sem esconder os diapositivos inativos da árvore acessível.",
    descriptionEn:
      "A carousel with drag, snapping and keyboard navigation that keeps inactive slides out of the accessible tree.",
    techniquePt: "Motion drag com limites e snap; botões e teclas controlam o índice ativo.",
    techniqueEn: "Motion drag with constraints and snap; buttons and keys control the active index.",
    outcomePt: "Uma galeria curta que se sente nativa em toque e teclado.",
    outcomeEn: "A short gallery that feels native on touch and keyboard.",
    tags: ["carousel", "drag", "gallery", "keyboard"],
    intents: ["carrossel", "carousel", "galeria arrastável"],
    difficulty: "intermédio",
    interactivity: "drag",
  }),
  row({
    ...MP,
    id: "component-motion-cursor",
    kind: "component",
    name: "Cursor",
    subcategory: "cursor",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}cursor`,
    descriptionPt:
      "Cursor personalizado com estado de hover e de clique, mantendo o cursor nativo como fallback.",
    descriptionEn:
      "A custom cursor with hover and click states, keeping the native cursor as a fallback.",
    techniquePt: "Posição do ponteiro escrita em MotionValues; o desenho é um elemento separado.",
    techniqueEn: "Pointer position stored in MotionValues; the drawing is a separate element.",
    outcomePt: "Uma presença de marca no ponteiro sem retirar precisão.",
    outcomeEn: "A brand presence on the pointer without losing precision.",
    tags: ["cursor", "pointer", "hover", "brand"],
    intents: ["cursor personalizado", "custom cursor", "ponteiro"],
    difficulty: "intermédio",
    interactivity: "pointer",
  }),
  row({
    ...MP,
    id: "component-motion-disclosure",
    kind: "component",
    name: "Disclosure",
    subcategory: "layout",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}disclosure`,
    descriptionPt:
      "Secção que abre e fecha com altura animada, mantendo o botão e o conteúdo ligados por aria-expanded.",
    descriptionEn:
      "A section that opens and closes with animated height, keeping button and content linked by aria-expanded.",
    techniquePt: "Estado controlado e medição da altura; Motion anima a altura sem saltar o layout.",
    techniqueEn: "Controlled state and measured height; Motion animates height without a layout jump.",
    outcomePt: "Conteúdo secundário disponível sem uma página nova.",
    outcomeEn: "Secondary content available without a new page.",
    tags: ["disclosure", "accordion", "height", "a11y"],
    intents: ["secção expansível", "disclosure", "accordion"],
    difficulty: "iniciante",
    interactivity: "stateful",
  }),
  row({
    ...MP,
    id: "component-motion-in-view",
    kind: "component",
    name: "In View",
    subcategory: "motion",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}in-view`,
    descriptionPt:
      "Revela conteúdo quando entra no ecrã, uma vez, com opção de repetir e sem esconder o conteúdo final.",
    descriptionEn:
      "Reveals content when it enters the screen, once, with an optional repeat and the final content always present.",
    techniquePt: "IntersectionObserver com Motion; o conteúdo final existe no DOM desde o início.",
    techniqueEn: "IntersectionObserver with Motion; the final content exists in the DOM from the start.",
    outcomePt: "Uma página longa ganha ritmo sem atrasar a leitura.",
    outcomeEn: "A long page gains rhythm without delaying reading.",
    tags: ["scroll", "reveal", "viewport", "observer"],
    intents: ["revelar ao scroll", "in view", "scroll reveal"],
    difficulty: "iniciante",
    interactivity: "scroll",
  }),
  row({
    ...MP,
    id: "component-motion-infinite-slider",
    kind: "component",
    name: "Infinite Slider",
    subcategory: "layout",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}infinite-slider`,
    descriptionPt:
      "Slider contínuo com controlo de velocidade e pausa, útil para uma faixa de parceiros ou de capturas.",
    descriptionEn:
      "A continuous slider with speed and pause controls, useful for a partner strip or a set of screenshots.",
    techniquePt: "Cópia do conteúdo e deslocamento contínuo; a pausa pára a animação, não a esconde.",
    techniqueEn: "Duplicated content and continuous offset; pause stops the animation instead of hiding it.",
    outcomePt: "Movimento contínuo com controlo explícito.",
    outcomeEn: "Continuous motion with an explicit control.",
    tags: ["slider", "marquee", "loop", "pause"],
    intents: ["slider infinito", "infinite slider", "marquee"],
    difficulty: "iniciante",
    interactivity: "hover",
  }),
  row({
    ...MP,
    id: "component-motion-text-loop",
    kind: "component",
    name: "Text Loop",
    subcategory: "typography",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}text-loop`,
    descriptionPt:
      "Alterna palavras ou frases curtas com uma transição vertical e um intervalo legível.",
    descriptionEn:
      "Cycles short words or phrases with a vertical transition and a readable interval.",
    techniquePt: "Estado por índice e Motion para a entrada/saída; o texto atual é anunciado de forma controlada.",
    techniqueEn: "Index state and Motion for entry/exit; the current text is announced in a controlled way.",
    outcomePt: "Uma promessa muda sem ocupar mais espaço.",
    outcomeEn: "A changing promise without taking more space.",
    tags: ["text", "loop", "headline", "rotation"],
    intents: ["texto rotativo", "text loop", "palavras alternadas"],
    difficulty: "iniciante",
    interactivity: "passive",
  }),
  row({
    ...MP,
    id: "component-motion-text-roll",
    kind: "component",
    name: "Text Roll",
    subcategory: "typography",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}text-roll`,
    descriptionPt:
      "Rolo de caracteres que troca uma palavra por outra, com máscara e sem deslocar a linha.",
    descriptionEn:
      "A character roll that swaps one word for another, with a mask and no line shift.",
    techniquePt: "Cada carácter tem duas cópias e um deslocamento; a palavra final está no DOM.",
    techniqueEn: "Each character has two copies and an offset; the final word is in the DOM.",
    outcomePt: "Microtransição de texto com peso visual de impressão.",
    outcomeEn: "A text micro-transition with print-like weight.",
    tags: ["text", "roll", "mask", "microinteraction"],
    intents: ["texto rolo", "text roll", "letras giram"],
    difficulty: "intermédio",
    interactivity: "hover",
  }),
  row({
    ...MP,
    id: "component-motion-dock",
    kind: "component",
    name: "Dock",
    subcategory: "navigation",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}dock`,
    descriptionPt:
      "Dock com ícones que ampliam perto do ponteiro, alvos de 44 px e nomes acessíveis.",
    descriptionEn:
      "A dock whose icons magnify near the pointer, with 44 px targets and accessible names.",
    techniquePt: "Distância ao ponteiro convertida em escala com Motion; em toque não há ampliação.",
    techniqueEn: "Pointer distance converted into scale with Motion; touch gets no magnification.",
    outcomePt: "Navegação curta com a familiaridade de um sistema operativo.",
    outcomeEn: "Short navigation with the familiarity of an operating system.",
    tags: ["dock", "navigation", "pointer", "macos"],
    intents: ["dock", "barra de ícones", "navegação flutuante"],
    difficulty: "intermédio",
    interactivity: "pointer",
  }),
  row({
    ...MP,
    id: "component-motion-spotlight",
    kind: "component",
    name: "Spotlight",
    subcategory: "backgrounds",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}spotlight`,
    descriptionPt:
      "Foco de luz que segue o ponteiro sobre uma superfície, com raio e intensidade configuráveis.",
    descriptionEn:
      "A light that follows the pointer across a surface, with configurable radius and intensity.",
    techniquePt: "Gradiente radial posicionado por variáveis e atualizado no pointermove.",
    techniqueEn: "A radial gradient positioned by variables and updated on pointermove.",
    outcomePt: "Hierarquia local numa grelha grande.",
    outcomeEn: "Local hierarchy on a large grid.",
    tags: ["spotlight", "pointer", "light", "surface"],
    intents: ["holofote", "spotlight", "luz do rato"],
    difficulty: "iniciante",
    interactivity: "pointer",
  }),
  row({
    ...MP,
    id: "component-motion-tilt",
    kind: "component",
    name: "Tilt",
    subcategory: "cards",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}tilt`,
    descriptionPt:
      "Inclinação 3D de um cartão com limites de ângulo e retorno suave ao sair.",
    descriptionEn:
      "3D card tilt with angle limits and a smooth return on exit.",
    techniquePt: "Perspetiva no contentor e rotateX/rotateY calculados a partir do ponteiro.",
    techniqueEn: "Perspective on the container and rotateX/rotateY calculated from the pointer.",
    outcomePt: "Profundidade tátil sem WebGL.",
    outcomeEn: "Tactile depth without WebGL.",
    tags: ["tilt", "3d", "card", "perspective"],
    intents: ["cartão inclinado", "tilt card", "3d hover"],
    difficulty: "iniciante",
    interactivity: "pointer",
  }),
  row({
    ...MP,
    id: "component-motion-toolbar",
    kind: "component",
    name: "Toolbar",
    subcategory: "navigation",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}toolbar`,
    descriptionPt:
      "Barra de ferramentas com indicador ativo que se move entre ações, usando aria-current e foco visível.",
    descriptionEn:
      "A toolbar with an active indicator that moves between actions, using aria-current and visible focus.",
    techniquePt: "Layout animation para o indicador e botões reais por baixo; o estado não depende da cor.",
    techniqueEn: "Layout animation for the indicator and real buttons underneath; state never depends on colour.",
    outcomePt: "Um editor ou painel com ações sempre no mesmo lugar.",
    outcomeEn: "An editor or panel whose actions stay in place.",
    tags: ["toolbar", "navigation", "indicator", "editor"],
    intents: ["barra de ferramentas", "toolbar", "menu de ações"],
    difficulty: "intermédio",
    interactivity: "stateful",
  }),
  row({
    ...MP,
    id: "component-motion-expandable",
    kind: "component",
    name: "Expandable",
    subcategory: "motion",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}expandable`,
    descriptionPt:
      "Bloco que expande para mostrar detalhe, com altura medida e conteúdo secundário acessível.",
    descriptionEn:
      "A block that expands to reveal detail, with measured height and accessible secondary content.",
    techniquePt: "Medição do conteúdo e animação de altura; o botão mantém aria-expanded.",
    techniqueEn: "Content measurement and height animation; the button keeps aria-expanded.",
    outcomePt: "Detalhe progressivo em vez de uma parede de texto.",
    outcomeEn: "Progressive detail instead of a wall of text.",
    tags: ["expandable", "disclosure", "detail", "motion"],
    intents: ["expandir", "expandable", "detalhe progressivo"],
    difficulty: "iniciante",
    interactivity: "stateful",
  }),
  row({
    ...MP,
    id: "component-motion-morphing-popover",
    kind: "component",
    name: "Morphing Popover",
    subcategory: "navigation",
    sourceUrl: MP.site,
    docsUrl: `${MP.docsBase}morphing-popover`,
    descriptionPt:
      "Popover que se transforma num painel maior sem perder o contexto do gatilho.",
    descriptionEn:
      "A popover that morphs into a larger panel without losing the trigger context.",
    techniquePt: "Layout animation partilhada entre gatilho e painel; foco gerido na abertura.",
    techniqueEn: "Shared layout animation between trigger and panel; focus managed on open.",
    outcomePt: "Uma ação curta pode crescer para um formulário sem mudar de página.",
    outcomeEn: "A short action can grow into a form without a page change.",
    tags: ["popover", "morph", "layout", "focus"],
    intents: ["popover", "morphing popover", "painel flutuante"],
    difficulty: "avançado",
    interactivity: "stateful",
  }),

  /* ------------------------------------------------------------ Aceternity */
  row({
    ...AC,
    id: "component-aceternity-background-ripple",
    kind: "component",
    name: "Background Ripple Effect",
    subcategory: "backgrounds",
    sourceUrl: AC.site,
    docsUrl: `${AC.docsBase}background-ripple-effect`,
    descriptionPt:
      "Grelha que ondula a partir do ponteiro, com células que acendem e desaparecem.",
    descriptionEn:
      "A grid that ripples from the pointer, with cells that light up and fade.",
    techniquePt: "Células em grelha com atraso radial e opacidade; sem canvas.",
    techniqueEn: "Grid cells with radial delay and opacity; no canvas.",
    outcomePt: "Um fundo que responde ao gesto sem capturar cliques.",
    outcomeEn: "A background that answers the gesture without capturing clicks.",
    tags: ["grid", "ripple", "pointer", "background"],
    intents: ["grelha interativa", "ripple background", "fundo reativo"],
    difficulty: "intermédio",
    interactivity: "pointer",
  }),
  row({
    ...AC,
    id: "component-aceternity-apple-cards",
    kind: "component",
    name: "Apple Cards Carousel",
    subcategory: "layout",
    sourceUrl: AC.site,
    docsUrl: `${AC.docsBase}apple-cards-carousel`,
    descriptionPt:
      "Carrossel horizontal de cartões que expandem ao clicar, com imagem e texto fora do cartão fechado.",
    descriptionEn:
      "A horizontal card carousel that expands on click, with image and text outside the closed card.",
    techniquePt: "Layout partilhado entre miniatura e cartão aberto; o conteúdo fechado continua focável.",
    techniqueEn: "Layout shared between thumbnail and open card; closed content stays focusable.",
    outcomePt: "Uma galeria editorial com leitura progressiva.",
    outcomeEn: "An editorial gallery with progressive reading.",
    tags: ["carousel", "cards", "expand", "gallery"],
    intents: ["cartões expansíveis", "apple cards", "galeria horizontal"],
    difficulty: "avançado",
    interactivity: "stateful",
  }),
  row({
    ...AC,
    id: "component-aceternity-focus-cards",
    kind: "component",
    name: "Focus Cards",
    subcategory: "cards",
    sourceUrl: AC.site,
    docsUrl: `${AC.docsBase}focus-cards`,
    descriptionPt:
      "Grelha em que um cartão ganha foco e os restantes desfocam, com alternativa por teclado.",
    descriptionEn:
      "A grid where one card gains focus and the others blur, with a keyboard alternative.",
    techniquePt: "Estado de hover/focus por cartão; o desfoque é decorativo e não esconde conteúdo.",
    techniqueEn: "Per-card hover/focus state; the blur is decorative and hides no content.",
    outcomePt: "Uma galeria com um ponto de atenção de cada vez.",
    outcomeEn: "A gallery with one point of attention at a time.",
    tags: ["cards", "focus", "gallery", "blur"],
    intents: ["focus cards", "cartões com foco", "galeria desfocada"],
    difficulty: "intermédio",
    interactivity: "hover",
  }),
  row({
    ...AC,
    id: "component-aceternity-hover-border",
    kind: "component",
    name: "Hover Border Gradient",
    subcategory: "cards",
    sourceUrl: AC.site,
    docsUrl: `${AC.docsBase}hover-border-gradient`,
    descriptionPt:
      "Borda com gradiente que aparece ao passar o rato, sem alterar o tamanho do cartão.",
    descriptionEn:
      "A gradient border that appears on hover without changing the card size.",
    techniquePt: "Máscara composta e gradiente cónico em pseudo-elemento; a borda estática permanece.",
    techniqueEn: "Composite mask and conic gradient on a pseudo-element; the static border remains.",
    outcomePt: "Um estado de destaque contido para cartões e botões.",
    outcomeEn: "A restrained highlight state for cards and buttons.",
    tags: ["border", "gradient", "hover", "card"],
    intents: ["borda gradiente", "hover border", "destaque de cartão"],
    difficulty: "iniciante",
    interactivity: "hover",
  }),
  row({
    ...AC,
    id: "component-aceternity-text-hover",
    kind: "component",
    name: "Text Hover Effect",
    subcategory: "typography",
    sourceUrl: AC.site,
    docsUrl: `${AC.docsBase}text-hover-effect`,
    descriptionPt:
      "Palavra grande que revela um gradiente luminoso na zona do ponteiro.",
    descriptionEn:
      "Large type that reveals a luminous gradient around the pointer.",
    techniquePt: "SVG com máscara e gradiente cujo centro segue o ponteiro.",
    techniqueEn: "SVG with a mask and a gradient whose centre follows the pointer.",
    outcomePt: "Um título de abertura com presença própria.",
    outcomeEn: "An opening title with its own presence.",
    tags: ["text", "hover", "mask", "gradient"],
    intents: ["texto com brilho", "text hover effect", "tipografia interativa"],
    difficulty: "intermédio",
    interactivity: "pointer",
  }),
  row({
    ...AC,
    id: "component-aceternity-code-block",
    kind: "component",
    name: "Code Block",
    subcategory: "layout",
    sourceUrl: AC.site,
    docsUrl: `${AC.docsBase}code-block`,
    descriptionPt:
      "Bloco de código com realce, cópia e abas, pensado para documentação e marketing técnico.",
    descriptionEn:
      "A code block with highlighting, copy and tabs, made for documentation and technical marketing.",
    techniquePt: "Realce de sintaxe num componente controlado; a cópia confirma o estado.",
    techniqueEn: "Syntax highlighting in a controlled component; copy confirms its state.",
    outcomePt: "Exemplos legíveis e copiáveis sem sair da página.",
    outcomeEn: "Readable, copyable examples without leaving the page.",
    tags: ["code", "syntax", "copy", "documentation"],
    intents: ["bloco de código", "code block", "exemplo de código"],
    difficulty: "intermédio",
    interactivity: "stateful",
  }),
  row({
    ...AC,
    id: "component-aceternity-animated-tooltip",
    kind: "component",
    name: "Animated Tooltip",
    subcategory: "feedback",
    sourceUrl: AC.site,
    docsUrl: `${AC.docsBase}animated-tooltip`,
    descriptionPt:
      "Avatares em grupo com tooltip que segue o item focado, mostrando nome e função.",
    descriptionEn:
      "Grouped avatars with a tooltip that follows the focused item, showing name and role.",
    techniquePt: "Posição medida por item e tooltip com role; funciona em hover e focus.",
    techniqueEn: "Per-item measured position and a tooltip with a role; works on hover and focus.",
    outcomePt: "Uma equipa apresentada sem uma lista separada.",
    outcomeEn: "A team shown without a separate list.",
    tags: ["tooltip", "avatars", "team", "focus"],
    intents: ["tooltip animado", "animated tooltip", "avatares"],
    difficulty: "intermédio",
    interactivity: "hover",
  }),

  /* -------------------------------------------------------------- React Bits */
  row({
    ...RB,
    id: "effect-reactbits-aurora",
    kind: "effect",
    name: "Aurora",
    subcategory: "backgrounds",
    sourceUrl: RB.site,
    docsUrl: `${RB.site}backgrounds/aurora`,
    descriptionPt:
      "Aurora em WebGL com bandas de cor que se deformam lentamente, usada como fundo de abertura.",
    descriptionEn:
      "A WebGL aurora with slowly deforming colour bands, used as an opening background.",
    techniquePt: "Shader de fragmento com ruído e gradiente; a velocidade e a paleta são parâmetros.",
    techniqueEn: "Fragment shader with noise and gradient; speed and palette are parameters.",
    outcomePt: "Um fundo cinematográfico sem imagens.",
    outcomeEn: "A cinematic background with no images.",
    tags: ["aurora", "webgl", "background", "shader"],
    intents: ["aurora", "fundo aurora", "northern lights"],
    difficulty: "avançado",
    interactivity: "passive",
  }),
  row({
    ...RB,
    id: "effect-reactbits-balatro",
    kind: "effect",
    name: "Balatro",
    subcategory: "backgrounds",
    sourceUrl: RB.site,
    docsUrl: `${RB.site}backgrounds/balatro`,
    descriptionPt:
      "Fundo psicadélico com camadas de ruído e cor que respondem ao ponteiro.",
    descriptionEn:
      "A psychedelic background of noise and colour layers that responds to the pointer.",
    techniquePt: "Shader WebGL com deslocamento e paleta; DPR limitado e pausa fora do ecrã.",
    techniqueEn: "WebGL shader with displacement and palette; capped DPR and off-screen pause.",
    outcomePt: "Uma abertura de jogo ou experiência experimental.",
    outcomeEn: "A game or experimental experience opener.",
    tags: ["shader", "psychedelic", "background", "pointer"],
    intents: ["balatro", "fundo psicadélico", "shader colorido"],
    difficulty: "avançado",
    interactivity: "pointer",
  }),
  row({
    ...RB,
    id: "effect-reactbits-laser-flow",
    kind: "effect",
    name: "Laser Flow",
    subcategory: "backgrounds",
    sourceUrl: RB.site,
    docsUrl: `${RB.site}backgrounds/laser-flow`,
    descriptionPt:
      "Feixes de laser que atravessam o fundo e reagem ao movimento do ponteiro.",
    descriptionEn:
      "Laser beams crossing the background and reacting to pointer movement.",
    techniquePt: "Shader com feixes, ruído e um deslocamento controlado pelo ponteiro.",
    techniqueEn: "Shader with beams, noise and a pointer-driven displacement.",
    outcomePt: "Um hero técnico para um produto de dados ou segurança.",
    outcomeEn: "A technical hero for a data or security product.",
    tags: ["laser", "shader", "beams", "pointer"],
    intents: ["laser flow", "feixes de laser", "fundo futurista"],
    difficulty: "avançado",
    interactivity: "pointer",
  }),
  row({
    ...RB,
    id: "effect-reactbits-ribbons",
    kind: "effect",
    name: "Ribbons",
    subcategory: "backgrounds",
    sourceUrl: RB.site,
    docsUrl: `${RB.site}backgrounds/ribbons`,
    descriptionPt:
      "Fitas de cor que se dobram no espaço e formam um fundo contínuo.",
    descriptionEn:
      "Colour ribbons folding through space to form a continuous background.",
    techniquePt: "Shader com campos de ruído e uma paleta; a velocidade é configurável.",
    techniqueEn: "Shader with noise fields and a palette; speed is configurable.",
    outcomePt: "Movimento orgânico para uma marca criativa.",
    outcomeEn: "Organic motion for a creative brand.",
    tags: ["ribbons", "shader", "background", "organic"],
    intents: ["ribbons", "fitas animadas", "fundo orgânico"],
    difficulty: "avançado",
    interactivity: "passive",
  }),
  row({
    ...RB,
    id: "effect-reactbits-silk",
    kind: "effect",
    name: "Silk",
    subcategory: "backgrounds",
    sourceUrl: RB.site,
    docsUrl: `${RB.site}backgrounds/silk`,
    descriptionPt:
      "Superfície de seda com dobras suaves e brilho que se move lentamente.",
    descriptionEn:
      "A silk surface with soft folds and a slowly moving sheen.",
    techniquePt: "Shader de ruído com iluminação simulada e paleta; sem geometria 3D.",
    techniqueEn: "Noise shader with simulated lighting and palette; no 3D geometry.",
    outcomePt: "Um fundo calmo para conteúdo editorial.",
    outcomeEn: "A calm background for editorial content.",
    tags: ["silk", "shader", "fabric", "calm"],
    intents: ["silk", "seda animada", "fundo suave"],
    difficulty: "avançado",
    interactivity: "passive",
  }),
  row({
    ...RB,
    id: "effect-reactbits-cubes",
    kind: "effect",
    name: "Cubes",
    subcategory: "backgrounds",
    sourceUrl: RB.site,
    docsUrl: `${RB.site}backgrounds/cubes`,
    descriptionPt:
      "Grelha de cubos em movimento com profundidade e reflexos, num único canvas.",
    descriptionEn:
      "A moving grid of cubes with depth and reflections in one canvas.",
    techniquePt: "WebGL com instancing ou geometria repetida; o movimento pára fora do ecrã.",
    techniqueEn: "WebGL with instancing or repeated geometry; motion stops off-screen.",
    outcomePt: "Um fundo arquitetónico para uma aplicação técnica.",
    outcomeEn: "An architectural background for a technical application.",
    tags: ["cubes", "webgl", "grid", "depth"],
    intents: ["cubes", "cubos animados", "fundo 3d"],
    difficulty: "avançado",
    interactivity: "pointer",
  }),
  row({
    ...RB,
    id: "effect-reactbits-dot-grid",
    kind: "effect",
    name: "Dot Grid",
    subcategory: "backgrounds",
    sourceUrl: RB.site,
    docsUrl: `${RB.site}backgrounds/dot-grid`,
    descriptionPt:
      "Grelha de pontos que se afasta do ponteiro, criando uma ondulação subtil.",
    descriptionEn:
      "A dot grid that moves away from the pointer, creating a subtle ripple.",
    techniquePt: "Pontos em DOM ou canvas com deslocamento por distância; sem filtros pesados.",
    techniqueEn: "Dots in the DOM or a canvas with distance-based displacement; no heavy filters.",
    outcomePt: "Textura de fundo com interação contida.",
    outcomeEn: "Background texture with restrained interaction.",
    tags: ["dots", "grid", "pointer", "background"],
    intents: ["dot grid", "grelha de pontos", "fundo pontilhado"],
    difficulty: "intermédio",
    interactivity: "pointer",
  }),
  row({
    ...RB,
    id: "effect-reactbits-pixel-blast",
    kind: "effect",
    name: "Pixel Blast",
    subcategory: "backgrounds",
    sourceUrl: RB.site,
    docsUrl: `${RB.site}backgrounds/pixel-blast`,
    descriptionPt:
      "Explosão de píxeis que se forma e dispersa, com densidade e cores controláveis.",
    descriptionEn:
      "A pixel burst that forms and disperses, with controllable density and colours.",
    techniquePt: "Canvas com partículas em grelha e easing; a contagem tem um limite explícito.",
    techniqueEn: "Canvas with grid particles and easing; the count has an explicit ceiling.",
    outcomePt: "Uma transição de abertura com energia.",
    outcomeEn: "An energetic opening transition.",
    tags: ["pixels", "particles", "canvas", "burst"],
    intents: ["pixel blast", "explosão de píxeis", "partículas"],
    difficulty: "intermédio",
    interactivity: "stateful",
  }),

  /* ---------------------------------------------------------- three.js examples */
  row({
    ...THREE,
    id: "asset-threejs-gpgpu-birds",
    kind: "asset3d",
    name: "GPGPU Birds",
    subcategory: "models",
    sourceUrl: "https://threejs.org/examples/#webgl_gpgpu_birds",
    docsUrl: "https://threejs.org/examples/#webgl_gpgpu_birds",
    descriptionPt:
      "Bando de aves simulado na GPU com posições e velocidades em texturas, sem atualizar a geometria na CPU.",
    descriptionEn:
      "A bird flock simulated on the GPU with positions and velocities in textures, without CPU geometry updates.",
    techniquePt: "GPGPU com render targets, shaders de posição/velocidade e InstancedMesh.",
    techniqueEn: "GPGPU with render targets, position/velocity shaders and InstancedMesh.",
    outcomePt: "Movimento coletivo com milhares de agentes.",
    outcomeEn: "Collective motion with thousands of agents.",
    tags: ["three.js", "gpgpu", "flock", "instancing"],
    intents: ["bando de aves", "gpgpu birds", "simulação gpu"],
    difficulty: "avançado",
    interactivity: "passive",
  }),
  row({
    ...THREE,
    id: "asset-threejs-gpgpu-water",
    kind: "asset3d",
    name: "GPGPU Water",
    subcategory: "materials",
    sourceUrl: "https://threejs.org/examples/#webgl_gpgpu_water",
    docsUrl: "https://threejs.org/examples/#webgl_gpgpu_water",
    descriptionPt:
      "Superfície de água com ondas simuladas em texturas de GPU e normais para iluminação.",
    descriptionEn:
      "A water surface with waves simulated in GPU textures and normals for lighting.",
    techniquePt: "Render targets com alturas e normais; o material lê as texturas em vez de mover vértices.",
    techniqueEn: "Render targets with heights and normals; the material reads textures instead of moving vertices.",
    outcomePt: "Água com resposta contínua e bom desempenho.",
    outcomeEn: "Water with continuous response and good performance.",
    tags: ["water", "gpgpu", "three.js", "waves"],
    intents: ["água 3d", "gpgpu water", "ondas"],
    difficulty: "avançado",
    interactivity: "passive",
  }),
  row({
    ...THREE,
    id: "asset-threejs-godrays",
    kind: "asset3d",
    name: "God Rays",
    subcategory: "materials",
    sourceUrl: "https://threejs.org/examples/#webgl_postprocessing_godrays",
    docsUrl: "https://threejs.org/examples/#webgl_postprocessing_godrays",
    descriptionPt:
      "Raios de luz volumétricos obtidos por pós-processamento, com oclusão do objeto.",
    descriptionEn:
      "Volumetric light rays produced by post-processing, with object occlusion.",
    techniquePt: "Passes de pós-processamento com depth e blur radial; sem geometria de volume.",
    techniqueEn: "Post-processing passes with depth and radial blur; no volume geometry.",
    outcomePt: "Uma cena noturna com luz direcional.",
    outcomeEn: "A night scene with directional light.",
    tags: ["godrays", "postprocessing", "light", "three.js"],
    intents: ["raios de luz", "god rays", "pós-processamento"],
    difficulty: "avançado",
    interactivity: "passive",
  }),
  row({
    ...THREE,
    id: "asset-threejs-ssr",
    kind: "asset3d",
    name: "Screen Space Reflections",
    subcategory: "materials",
    sourceUrl: "https://threejs.org/examples/#webgl_postprocessing_ssr",
    docsUrl: "https://threejs.org/examples/#webgl_postprocessing_ssr",
    descriptionPt:
      "Reflexos em tempo real calculados no espaço do ecrã, com superfícies metálicas e piso.",
    descriptionEn:
      "Real-time reflections calculated in screen space, with metallic surfaces and a floor.",
    techniquePt: "Pass de SSR com depth e normal buffers; o custo cresce com a resolução.",
    techniqueEn: "SSR pass with depth and normal buffers; cost grows with resolution.",
    outcomePt: "Reflexos credíveis sem uma segunda cena.",
    outcomeEn: "Believable reflections without a second scene.",
    tags: ["ssr", "reflections", "postprocessing", "three.js"],
    intents: ["reflexos em tempo real", "ssr", "piso refletor"],
    difficulty: "avançado",
    interactivity: "passive",
  }),
  row({
    ...THREE,
    id: "asset-threejs-contact-shadow",
    kind: "asset3d",
    name: "Contact Shadow",
    subcategory: "materials",
    sourceUrl: "https://threejs.org/examples/#webgl_shadow_contact",
    docsUrl: "https://threejs.org/examples/#webgl_shadow_contact",
    descriptionPt:
      "Sombra de contacto suave entre objetos, com profundidade lida num render target.",
    descriptionEn:
      "A soft contact shadow between objects, with depth read from a render target.",
    techniquePt: "Render target de profundidade e um plano com shader de sombra.",
    techniqueEn: "A depth render target and a plane with a shadow shader.",
    outcomePt: "Objetos que assentam no chão em vez de flutuar.",
    outcomeEn: "Objects that sit on the floor instead of floating.",
    tags: ["shadow", "contact", "three.js", "depth"],
    intents: ["sombra de contacto", "contact shadow", "assentar objeto"],
    difficulty: "intermédio",
    interactivity: "passive",
  }),
  row({
    ...THREE,
    id: "asset-threejs-refraction",
    kind: "asset3d",
    name: "Refraction",
    subcategory: "materials",
    sourceUrl: "https://threejs.org/examples/#webgl_refraction",
    docsUrl: "https://threejs.org/examples/#webgl_refraction",
    descriptionPt:
      "Objeto refrativo que desloca o fundo, com espessura e índice de refração ajustáveis.",
    descriptionEn:
      "A refractive object that displaces the background, with adjustable thickness and index of refraction.",
    techniquePt: "MeshPhysicalMaterial com transmission e um cubemap/render target de ambiente.",
    techniqueEn: "MeshPhysicalMaterial with transmission and an environment cubemap or render target.",
    outcomePt: "Vidro com espessura visível, não apenas transparência.",
    outcomeEn: "Glass with visible thickness, not just transparency.",
    tags: ["refraction", "glass", "transmission", "three.js"],
    intents: ["refração 3d", "vidro refrativo", "transmission"],
    difficulty: "avançado",
    interactivity: "passive",
  }),

  /* ------------------------------------------------------------------ GSAP */
  row({
    ...GS,
    id: "effect-gsap-scroll-smoother",
    kind: "effect",
    name: "ScrollSmoother",
    subcategory: "motion",
    sourceUrl: "https://gsap.com/docs/v3/Plugins/ScrollSmoother/",
    docsUrl: "https://gsap.com/docs/v3/Plugins/ScrollSmoother/",
    descriptionPt:
      "Scroll suavizado com parallax, mantendo a posição real e o foco do teclado.",
    descriptionEn:
      "Smoothed scrolling with parallax that keeps the real scroll position and keyboard focus.",
    techniquePt: "GSAP ScrollSmoother com ScrollTrigger; requer conteúdo empacotado e limpeza.",
    techniqueEn: "GSAP ScrollSmoother with ScrollTrigger; needs wrapped content and cleanup.",
    outcomePt: "Uma página editorial com inércia controlada.",
    outcomeEn: "An editorial page with controlled inertia.",
    tags: ["gsap", "scroll", "parallax", "smooth"],
    intents: ["scroll suave", "scroll smoother", "parallax"],
    difficulty: "avançado",
    interactivity: "scroll",
  }),
  row({
    ...GS,
    id: "effect-gsap-flip",
    kind: "effect",
    name: "Flip",
    subcategory: "motion",
    sourceUrl: "https://gsap.com/docs/v3/Plugins/Flip/",
    docsUrl: "https://gsap.com/docs/v3/Plugins/Flip/",
    descriptionPt:
      "Transições entre dois layouts ao medir o antes e o depois, sem duplicar elementos.",
    descriptionEn:
      "Transitions between two layouts by measuring before and after, without duplicating elements.",
    techniquePt: "Flip.getState e Flip.from; o layout final é o layout real do DOM.",
    techniqueEn: "Flip.getState and Flip.from; the final layout is the real DOM layout.",
    outcomePt: "Filtros e grelhas que mudam de posição com continuidade.",
    outcomeEn: "Filters and grids that change position with continuity.",
    tags: ["gsap", "flip", "layout", "transition"],
    intents: ["flip", "transição de grelha", "mudar layout"],
    difficulty: "intermédio",
    interactivity: "stateful",
  }),
  row({
    ...GS,
    id: "effect-gsap-morphsvg",
    kind: "effect",
    name: "MorphSVG",
    subcategory: "motion",
    sourceUrl: "https://gsap.com/docs/v3/Plugins/MorphSVGPlugin/",
    docsUrl: "https://gsap.com/docs/v3/Plugins/MorphSVGPlugin/",
    descriptionPt:
      "Morphing entre formas SVG com correspondência de pontos, útil para ícones e logótipos.",
    descriptionEn:
      "Morphing between SVG shapes with point matching, useful for icons and logos.",
    techniquePt: "MorphSVGPlugin sobre paths compatíveis; as formas finais existem no SVG.",
    techniqueEn: "MorphSVGPlugin over compatible paths; the final shapes exist in the SVG.",
    outcomePt: "Uma marca que muda de forma sem trocar de ficheiro.",
    outcomeEn: "A mark that changes shape without swapping files.",
    tags: ["gsap", "svg", "morph", "logo"],
    intents: ["morph svg", "transformar forma", "logótipo animado"],
    difficulty: "avançado",
    interactivity: "stateful",
  }),
  row({
    ...GS,
    id: "effect-gsap-draggable",
    kind: "effect",
    name: "Draggable",
    subcategory: "cursor",
    sourceUrl: "https://gsap.com/docs/v3/Plugins/Draggable/",
    docsUrl: "https://gsap.com/docs/v3/Plugins/Draggable/",
    descriptionPt:
      "Arrasto com inércia e limites para painéis, sliders e objetos de uma cena.",
    descriptionEn:
      "Drag with inertia and limits for panels, sliders and objects in a scene.",
    techniquePt: "Draggable com type, bounds e onDrag; o teclado precisa de uma alternativa.",
    techniqueEn: "Draggable with type, bounds and onDrag; the keyboard needs an alternative.",
    outcomePt: "Interação direta sem perder o controlo por teclado.",
    outcomeEn: "Direct interaction without losing keyboard control.",
    tags: ["gsap", "drag", "inertia", "slider"],
    intents: ["arrastar", "draggable", "slider com inércia"],
    difficulty: "intermédio",
    interactivity: "drag",
  }),
  row({
    ...GS,
    id: "effect-gsap-observer",
    kind: "effect",
    name: "Observer",
    subcategory: "cursor",
    sourceUrl: "https://gsap.com/docs/v3/Plugins/Observer/",
    docsUrl: "https://gsap.com/docs/v3/Plugins/Observer/",
    descriptionPt:
      "Normaliza wheel, toque e teclado num só fluxo para controlar scroll ou cenas.",
    descriptionEn:
      "Normalises wheel, touch and keyboard into one stream to control scroll or scenes.",
    techniquePt: "Observer com callbacks por tipo de entrada; o scroll nativo continua a funcionar.",
    techniqueEn: "Observer with per-input callbacks; native scroll keeps working.",
    outcomePt: "Uma cena que responde da mesma forma a rato, toque e teclado.",
    outcomeEn: "A scene that responds the same way to mouse, touch and keyboard.",
    tags: ["gsap", "observer", "input", "scroll"],
    intents: ["observer", "normalizar input", "scroll por gesto"],
    difficulty: "avançado",
    interactivity: "scroll",
  }),

  /* --------------------------------------------------------- Motion docs */
  row({
    ...MOTION,
    id: "component-motion-layout-animations",
    kind: "component",
    name: "Layout Animations",
    subcategory: "motion",
    sourceUrl: "https://motion.dev/docs/react-layout-animations",
    docsUrl: "https://motion.dev/docs/react-layout-animations",
    descriptionPt:
      "Anima mudanças de layout com layoutId, incluindo transições entre componentes diferentes.",
    descriptionEn:
      "Animates layout changes with layoutId, including transitions between different components.",
    techniquePt: "Motion mede o layout antes e depois e interpola transform; o layout real mantém-se.",
    techniqueEn: "Motion measures layout before and after and interpolates transform; the real layout stays.",
    outcomePt: "Continuidade entre lista, cartão e detalhe.",
    outcomeEn: "Continuity between list, card and detail.",
    tags: ["motion", "layout", "shared", "transition"],
    intents: ["layout animation", "transição partilhada", "layoutId"],
    difficulty: "intermédio",
    interactivity: "stateful",
  }),
  row({
    ...MOTION,
    id: "component-motion-scroll-animations",
    kind: "component",
    name: "Scroll Animations",
    subcategory: "motion",
    sourceUrl: "https://motion.dev/docs/react-scroll-animations",
    docsUrl: "https://motion.dev/docs/react-scroll-animations",
    descriptionPt:
      "Progresso de scroll ligado a valores de movimento, com useScroll e useTransform.",
    descriptionEn:
      "Scroll progress linked to motion values with useScroll and useTransform.",
    techniquePt: "MotionValues atualizados fora do render; o movimento pode parar em reduced-motion.",
    techniqueEn: "MotionValues updated outside render; motion can stop under reduced-motion.",
    outcomePt: "Uma narrativa que avança com a leitura.",
    outcomeEn: "A narrative that advances with reading.",
    tags: ["motion", "scroll", "progress", "transform"],
    intents: ["scroll animation", "animação ao scroll", "progresso"],
    difficulty: "intermédio",
    interactivity: "scroll",
  }),
  row({
    ...MOTION,
    id: "component-motion-animate-presence",
    kind: "component",
    name: "AnimatePresence",
    subcategory: "motion",
    sourceUrl: "https://motion.dev/docs/react-animate-presence",
    docsUrl: "https://motion.dev/docs/react-animate-presence",
    descriptionPt:
      "Mantém um elemento no DOM enquanto a saída anima, com modos de espera e sincronização.",
    descriptionEn:
      "Keeps an element in the DOM while its exit animates, with wait and sync modes.",
    techniquePt: "AnimatePresence e exit variants; o foco é gerido antes de remover o nó.",
    techniqueEn: "AnimatePresence and exit variants; focus is managed before the node is removed.",
    outcomePt: "Modais e notificações que saem sem cortar.",
    outcomeEn: "Modals and notifications that leave without a cut.",
    tags: ["motion", "presence", "exit", "modal"],
    intents: ["animate presence", "saída animada", "modal"],
    difficulty: "intermédio",
    interactivity: "stateful",
  }),
  row({
    ...MOTION,
    id: "component-motion-gestures",
    kind: "component",
    name: "Gestures",
    subcategory: "cursor",
    sourceUrl: "https://motion.dev/docs/react-gestures",
    docsUrl: "https://motion.dev/docs/react-gestures",
    descriptionPt:
      "Hover, tap, drag e focus tratados como gestos reais, com estados e limites.",
    descriptionEn:
      "Hover, tap, drag and focus handled as real gestures, with states and limits.",
    techniquePt: "Props whileHover/whileTap/drag do Motion; o foco por teclado continua nativo.",
    techniqueEn: "Motion whileHover/whileTap/drag props; keyboard focus stays native.",
    outcomePt: "Controlos que respondem ao toque sem perder acessibilidade.",
    outcomeEn: "Controls that respond to touch without losing accessibility.",
    tags: ["motion", "gesture", "drag", "hover"],
    intents: ["gestos", "gestures", "interação tátil"],
    difficulty: "iniciante",
    interactivity: "pointer",
  }),

  /* -------------------------------------------------------------- Rive */
  row({
    ...RIVE,
    id: "video-rive-state-machine",
    kind: "video",
    name: "Rive State Machine",
    subcategory: "interactive-animation",
    sourceUrl: "https://rive.app/docs/editor/state-machine/state-machine",
    docsUrl: "https://rive.app/docs/editor/state-machine/state-machine",
    descriptionPt:
      "Máquina de estados que liga animações a entradas reais de uma aplicação, sem código por frame.",
    descriptionEn:
      "A state machine that connects animations to real application inputs, with no per-frame code.",
    techniquePt: "Estados, transições e inputs booleanos/números; o runtime avalia o grafo.",
    techniqueEn: "States, transitions and boolean/number inputs; the runtime evaluates the graph.",
    outcomePt: "Uma animação interativa que responde a estado de produto.",
    outcomeEn: "An interactive animation that responds to product state.",
    tags: ["rive", "state-machine", "interactive", "animation"],
    intents: ["state machine", "rive", "animação interativa"],
    difficulty: "intermédio",
    interactivity: "stateful",
  }),
  row({
    ...RIVE,
    id: "video-rive-data-binding",
    kind: "video",
    name: "Rive Data Binding",
    subcategory: "interactive-animation",
    sourceUrl: "https://rive.app/docs/editor/data-binding/overview",
    docsUrl: "https://rive.app/docs/editor/data-binding/overview",
    descriptionPt:
      "Liga texto, cores e propriedades de uma animação a dados em tempo real.",
    descriptionEn:
      "Binds text, colour and animation properties to real-time data.",
    techniquePt: "ViewModel properties no Rive ligadas ao runtime; valores desconhecidos não são inventados.",
    techniqueEn: "Rive ViewModel properties bound to the runtime; unknown values are never invented.",
    outcomePt: "Um avatar ou dashboard animado com dados reais.",
    outcomeEn: "An animated avatar or dashboard with real data.",
    tags: ["rive", "data", "binding", "runtime"],
    intents: ["data binding", "rive dados", "animação com dados"],
    difficulty: "avançado",
    interactivity: "stateful",
  }),
  row({
    ...RIVE,
    id: "video-rive-runtimes",
    kind: "video",
    name: "Rive Runtimes",
    subcategory: "interactive-animation",
    sourceUrl: "https://rive.app/docs/runtimes/getting-started",
    docsUrl: "https://rive.app/docs/runtimes/getting-started",
    descriptionPt:
      "Runtimes oficiais para web, mobile e jogos, com ficheiros .riv e controlo de estado.",
    descriptionEn:
      "Official runtimes for web, mobile and games, with .riv files and state control.",
    techniquePt: "Runtime por plataforma e um ficheiro exportado; a licença de cada runtime é independente.",
    techniqueEn: "A runtime per platform and an exported file; each runtime licence is separate.",
    outcomePt: "A mesma animação interativa em web, app e jogo.",
    outcomeEn: "The same interactive animation on web, app and game.",
    tags: ["rive", "runtime", "web", "mobile"],
    intents: ["rive runtime", "exportar rive", "animação multiplataforma"],
    difficulty: "avançado",
    interactivity: "stateful",
  }),

  /* -------------------------------------------------- ShaderGradient / Paper */
  row({
    ...SHADERGRADIENT,
    id: "effect-shadergradient-react",
    kind: "effect",
    name: "ShaderGradient React",
    subcategory: "backgrounds",
    sourceUrl: "https://github.com/ruucm/shadergradient",
    docsUrl: "https://github.com/ruucm/shadergradient",
    demoUrl: "https://www.shadergradient.co/customize",
    descriptionPt:
      "Componente React que gera gradientes 3D animados com forma, ruído, luz e câmara configuráveis.",
    descriptionEn:
      "A React component that generates animated 3D gradients with configurable shape, noise, light and camera.",
    techniquePt: "three.js e um shader próprio; o editor visual exporta os parâmetros.",
    techniqueEn: "three.js and a custom shader; the visual editor exports the parameters.",
    outcomePt: "Um fundo de produto com controlo real de câmara e material.",
    outcomeEn: "A product background with real camera and material control.",
    tags: ["gradient", "webgl", "react", "background"],
    intents: ["gradiente 3d", "shadergradient", "fundo animado"],
    difficulty: "intermédio",
    interactivity: "passive",
  }),
  row({
    ...PAPER,
    id: "effect-paper-shaders",
    kind: "effect",
    name: "Paper Shaders",
    subcategory: "backgrounds",
    sourceUrl: "https://papershaders.com/",
    docsUrl: "https://github.com/paper-design/shaders",
    descriptionPt:
      "Coleção de shaders prontos a usar em React, com formas, gradientes e ruído animado.",
    descriptionEn:
      "A collection of ready-to-use React shaders with shapes, gradients and animated noise.",
    techniquePt: "Componentes WebGL com uniforms expostos; a licença do repositório tem de ser confirmada.",
    techniqueEn: "WebGL components with exposed uniforms; the repository licence must be confirmed.",
    outcomePt: "Um fundo expressivo sem escrever GLSL de raiz.",
    outcomeEn: "An expressive background without writing GLSL from scratch.",
    tags: ["shaders", "webgl", "react", "background"],
    intents: ["paper shaders", "shaders prontos", "fundo shader"],
    difficulty: "intermédio",
    interactivity: "passive",
  }),
];

export const CREATIVE_038_STATS = {
  total: CREATIVE_038.length,
  components: CREATIVE_038.filter((item) => item.kind === "component").length,
  effects: CREATIVE_038.filter((item) => item.kind === "effect").length,
  assets3d: CREATIVE_038.filter((item) => item.kind === "asset3d").length,
  video: CREATIVE_038.filter((item) => item.kind === "video").length,
  pendingPreview: CREATIVE_038.filter((item) => item.previewPending).length,
};
