/**
 * Platform dossiers.
 *
 * Each dossier completes the catalogue page of a platform with original copy
 * about when to use it, when to choose another option, project ideas and a
 * gallery of real resources that already exist in DevDocX. Facts such as price,
 * licence and requirements stay in the catalogue row and are never repeated as
 * new claims here.
 */
import type { Bilingual } from "@/lib/ai-security";
import type { ComponentSource } from "@/lib/components";

export type PlatformDossier = {
  slug: string;
  role: Bilingual;
  standsOut: Bilingual[];
  whenUse: Bilingual;
  whenOther: { text: Bilingual; slug?: string }[];
  projects: Bilingual[];
  /** Existing effect used for the authentic local visual demonstration. */
  demoEffectId?: string;
  gallery: {
    componentSource?: ComponentSource;
    effectIds?: string[];
    resourceSlugs?: string[];
  };
  alternatives: string[];
  assistantPrompt: Bilingual;
};

export const PLATFORM_DOSSIERS: Record<string, PlatformDossier> = {
  // ------------------------------------------------------------ design platforms
  "react-bits": {
    slug: "react-bits",
    role: {
      pt: "Coleção de componentes e animações React prontos a copiar, com variantes JavaScript e TypeScript. Serve para dar movimento a texto, fundos, cartões e cursores sem construir cada efeito de raiz.",
      en: "A collection of ready-to-copy React components and animations with JavaScript and TypeScript variants. It adds motion to text, backgrounds, cards and cursors without building every effect from scratch.",
    },
    standsOut: [
      { pt: "Muitos efeitos de texto, cursor e fundo com variantes JS e TS.", en: "Many text, cursor and background effects with JS and TS variants." },
      { pt: "Cada componente é instalado no teu projeto, sem prender a interface a um pacote.", en: "Each component is installed in your project without locking the interface to a package." },
      { pt: "A licença permite usar em produtos, mas não revender os componentes.", en: "The licence allows use in products, but not reselling the components." },
    ],
    whenUse: {
      pt: "Quando precisas de um efeito React concreto e queres adaptar o código ao teu design em vez de escolher uma biblioteca inteira.",
      en: "When you need one concrete React effect and want to adapt the code to your design instead of adopting a whole library.",
    },
    whenOther: [
      { text: { pt: "Para um conjunto maior de blocos de landing page, compara com Magic UI.", en: "For a larger set of landing-page blocks, compare with Magic UI." }, slug: "magic-ui" },
      { text: { pt: "Para animações de página e cartões com outra estética, vê Aceternity UI.", en: "For page and card animations with another look, see Aceternity UI." }, slug: "aceternity-ui" },
    ],
    projects: [
      { pt: "Portfólio com título animado e cursor magnético numa única secção.", en: "Portfolio with an animated headline and a magnetic cursor in one section." },
      { pt: "Landing de produto com fundo de partículas e cartões que reagem ao ponteiro.", en: "Product landing with a particle background and pointer-aware cards." },
    ],
    demoEffectId: "text-animations",
    gallery: {
      componentSource: "react-bits",
      effectIds: ["text-animations", "particles", "transitions", "magnetic"],
    },
    alternatives: ["magic-ui", "aceternity-ui", "rare-ui"],
    assistantPrompt: {
      pt: "Explica como usar React Bits num projeto React e sugere uma combinação de efeitos com limites de desempenho.",
      en: "Explain how to use React Bits in a React project and suggest a combination of effects with performance limits.",
    },
  },
  "aceternity-ui": {
    slug: "aceternity-ui",
    role: {
      pt: "Biblioteca de componentes React com animações e efeitos visuais marcantes, pensada para páginas de produto e portfólios.",
      en: "A React component library with striking animations and visual effects, aimed at product pages and portfolios.",
    },
    standsOut: [
      { pt: "Cartões 3D, feixes de fundo, lentes e grelhas com demonstração própria.", en: "3D cards, background beams, lenses and grids with their own demo." },
      { pt: "Instalação por componente, com Tailwind e Motion na maioria dos blocos.", en: "Per-component installation, with Tailwind and Motion in most blocks." },
      { pt: "Gratuita para projetos pessoais e comerciais, sem revenda como biblioteca.", en: "Free for personal and commercial projects, without reselling it as a library." },
    ],
    whenUse: {
      pt: "Quando queres um bloco visual forte para uma secção específica e aceitas instalar as dependências que o componente pede.",
      en: "When you want a strong visual block for one specific section and accept installing the dependencies the component needs.",
    },
    whenOther: [
      { text: { pt: "Se preferires efeitos mais leves e variados, vê React Bits.", en: "If you prefer lighter, more varied effects, see React Bits." }, slug: "react-bits" },
      { text: { pt: "Para blocos de landing com menos dependências, compara com Magic UI.", en: "For landing blocks with fewer dependencies, compare with Magic UI." }, slug: "magic-ui" },
    ],
    projects: [
      { pt: "Página de preços com cartões que inclinam e um feixe de luz no fundo.", en: "Pricing page with tilting cards and a light beam in the background." },
      { pt: "Hero de produto com comparação antes/depois e grelha animada.", en: "Product hero with a before/after comparison and an animated grid." },
    ],
    demoEffectId: "glass-cards",
    gallery: {
      componentSource: "aceternity",
      effectIds: ["glass-cards", "holographic-card", "depth-3d", "transitions"],
    },
    alternatives: ["react-bits", "magic-ui", "21st-dev"],
    assistantPrompt: {
      pt: "Explica como usar Aceternity UI sem exagerar no peso da página e sugere alternativas mais leves.",
      en: "Explain how to use Aceternity UI without bloating the page and suggest lighter alternatives.",
    },
  },
  "magic-ui": {
    slug: "magic-ui",
    role: {
      pt: "Componentes React e Tailwind orientados a landing pages animadas, com blocos de texto, fundos, botões e navegação.",
      en: "React and Tailwind components aimed at animated landing pages, with text, background, button and navigation blocks.",
    },
    standsOut: [
      { pt: "Código aberto sob MIT, fácil de copiar e adaptar.", en: "Open source under MIT, easy to copy and adapt." },
      { pt: "Blocos prontos para hero, grelhas, marquees e botões com brilho.", en: "Ready blocks for heroes, grids, marquees and glowing buttons." },
      { pt: "Boa base para quem já usa Tailwind e quer um resultado consistente.", en: "A good base for Tailwind users who want a consistent result." },
    ],
    whenUse: {
      pt: "Quando queres montar uma landing page coerente com vários blocos pequenos e licença permissiva.",
      en: "When you want to assemble a coherent landing page from small blocks with a permissive licence.",
    },
    whenOther: [
      { text: { pt: "Para efeitos de cursor e texto mais experimentais, vê React Bits.", en: "For more experimental cursor and text effects, see React Bits." }, slug: "react-bits" },
      { text: { pt: "Para blocos 3D e feixes de luz, compara com Aceternity UI.", en: "For 3D blocks and light beams, compare with Aceternity UI." }, slug: "aceternity-ui" },
    ],
    projects: [
      { pt: "Landing de uma ferramenta com grelha de funcionalidades e botão shimmer.", en: "Tool landing with a feature grid and a shimmer button." },
      { pt: "Página de espera com texto aurora e contador animado.", en: "Waitlist page with aurora text and an animated counter." },
    ],
    demoEffectId: "aurora",
    gallery: {
      componentSource: "magic-ui",
      effectIds: ["aurora", "particles", "text-animations", "liquid-navigation"],
    },
    alternatives: ["react-bits", "aceternity-ui", "motion-primitives"],
    assistantPrompt: {
      pt: "Explica como usar Magic UI numa landing page e indica os requisitos de Tailwind e acessibilidade.",
      en: "Explain how to use Magic UI on a landing page and state the Tailwind and accessibility requirements.",
    },
  },
  "rare-ui": {
    slug: "rare-ui",
    role: {
      pt: "Coleção de componentes React e Tailwind com estética própria, incluindo orbs, texto com física, navegação e campos de prompt.",
      en: "A React and Tailwind component collection with its own look, including orbs, physics text, navigation and prompt fields.",
    },
    standsOut: [
      { pt: "Componentes de IA como campo de prompt e resposta em streaming.", en: "AI components such as a prompt field and a streaming response." },
      { pt: "Orbs e navegação com movimento expressivo.", en: "Orbs and navigation with expressive motion." },
      { pt: "Exige crédito visível e ligação à Rare UI; não permite revenda.", en: "Requires visible credit and a link to Rare UI; resale is not allowed." },
    ],
    whenUse: {
      pt: "Quando queres um componente de interface de IA ou um orb com personalidade e aceitas a exigência de atribuição.",
      en: "When you want an AI interface component or an orb with personality and accept the attribution requirement.",
    },
    whenOther: [
      { text: { pt: "Se a atribuição obrigatória for um problema, usa Magic UI ou React Bits.", en: "If mandatory attribution is a problem, use Magic UI or React Bits." }, slug: "magic-ui" },
      { text: { pt: "Para mais variedade de cartões e fundos, vê Aceternity UI.", en: "For more card and background variety, see Aceternity UI." }, slug: "aceternity-ui" },
    ],
    projects: [
      { pt: "Interface de chat com campo de prompt, anexos e resposta em streaming.", en: "Chat interface with a prompt field, attachments and a streaming answer." },
      { pt: "Painel de estado com um orb Matrix que muda de cor e ritmo.", en: "Status panel with a Matrix orb that changes colour and pace." },
    ],
    demoEffectId: "orbs",
    gallery: {
      componentSource: "rare-ui",
      effectIds: ["orbs", "matrix-rain", "liquid-navigation", "microinteractions"],
    },
    alternatives: ["react-bits", "magic-ui", "aceternity-ui"],
    assistantPrompt: {
      pt: "Explica como usar Rare UI respeitando a atribuição e sugere alternativas sem essa exigência.",
      en: "Explain how to use Rare UI while respecting attribution and suggest alternatives without that requirement.",
    },
  },
  "21st-dev": {
    slug: "21st-dev",
    role: {
      pt: "Marketplace de componentes React com pré-visualização e instalação por linha de comandos, juntando contribuições de vários autores.",
      en: "A React component marketplace with previews and command-line installation, bringing together contributions from many authors.",
    },
    standsOut: [
      { pt: "Catálogo grande com pré-visualização antes de instalar.", en: "A large catalogue with a preview before installing." },
      { pt: "Fluxo de instalação por CLI semelhante ao shadcn/ui.", en: "A CLI install flow similar to shadcn/ui." },
      { pt: "Preço e licença variam por componente e autor; confirma em cada ficha.", en: "Price and licence vary per component and author; check each entry." },
    ],
    whenUse: {
      pt: "Quando procuras um componente específico já desenhado e queres comparar várias propostas antes de escolher.",
      en: "When you are looking for a specific pre-designed component and want to compare several proposals before choosing.",
    },
    whenOther: [
      { text: { pt: "Para primitivas acessíveis sem estilo, usa shadcn/ui.", en: "For accessible unstyled primitives, use shadcn/ui." }, slug: "shadcn-ui" },
      { text: { pt: "Para blocos de animação com licença mais clara, vê Magic UI.", en: "For animation blocks with a clearer licence, see Magic UI." }, slug: "magic-ui" },
    ],
    projects: [
      { pt: "Página de produto com um componente de preços escolhido no marketplace.", en: "Product page with a pricing component chosen from the marketplace." },
      { pt: "Painel interno com tabela e filtros prontos a adaptar.", en: "Internal dashboard with a table and filters ready to adapt." },
    ],
    demoEffectId: "glass-cards",
    gallery: {
      effectIds: ["glass-cards", "aurora", "holographic-card", "microinteractions"],
    },
    alternatives: ["shadcn-ui", "aceternity-ui", "magic-ui"],
    assistantPrompt: {
      pt: "Explica como avaliar licença e qualidade de um componente do 21st.dev antes de o instalar.",
      en: "Explain how to check the licence and quality of a 21st.dev component before installing it.",
    },
  },
  codrops: {
    slug: "codrops",
    role: {
      pt: "Laboratório editorial de experimentos frontend com tutoriais detalhados, demonstrações e código de transições, tipografia e layouts.",
      en: "An editorial lab of frontend experiments with detailed tutorials, demos and code for transitions, typography and layouts.",
    },
    standsOut: [
      { pt: "Tutoriais que explicam a técnica e não apenas entregam o resultado.", en: "Tutorials that explain the technique, not just the result." },
      { pt: "Experimentos de transições, scroll e tipografia difíceis de encontrar noutros sítios.", en: "Transition, scroll and typography experiments that are hard to find elsewhere." },
      { pt: "Demos publicados sob MIT; confirma o repositório de cada uma.", en: "Demos published under MIT; check each demo's repository." },
    ],
    whenUse: {
      pt: "Quando queres aprender uma técnica de movimento ou layout em profundidade e adaptá-la ao teu projeto.",
      en: "When you want to learn a motion or layout technique in depth and adapt it to your project.",
    },
    whenOther: [
      { text: { pt: "Para uma biblioteca de animação reutilizável, usa GSAP ou Motion.", en: "For a reusable animation library, use GSAP or Motion." }, slug: "gsap" },
      { text: { pt: "Para componentes prontos a copiar, vê React Bits.", en: "For ready-to-copy components, see React Bits." }, slug: "react-bits" },
    ],
    projects: [
      { pt: "Portfólio com transições entre projetos inspiradas num tutorial do Codrops.", en: "Portfolio with transitions between projects inspired by a Codrops tutorial." },
      { pt: "Artigo longo com tipografia que reage ao scroll.", en: "Long article with typography that reacts to scroll." },
    ],
    demoEffectId: "transitions",
    gallery: {
      componentSource: "codrops",
      effectIds: ["transitions", "kinetic-type", "type-particles", "text-animations"],
    },
    alternatives: ["gsap", "react-bits", "motion-primitives"],
    assistantPrompt: {
      pt: "Explica como adaptar uma técnica do Codrops ao meu projeto e quais os limites de desempenho e licença.",
      en: "Explain how to adapt a Codrops technique to my project and what the performance and licence limits are.",
    },
  },
  gsap: {
    slug: "gsap",
    role: {
      pt: "Biblioteca de animação madura para JavaScript, com timelines, ScrollTrigger, SVG e animações de interface.",
      en: "A mature JavaScript animation library with timelines, ScrollTrigger, SVG and interface animation.",
    },
    standsOut: [
      { pt: "Timelines precisas para sequências complexas e sincronizadas.", en: "Precise timelines for complex, synchronised sequences." },
      { pt: "ScrollTrigger para animações ligadas ao scroll com controlo fino.", en: "ScrollTrigger for scroll-linked animation with fine control." },
      { pt: "Funciona com qualquer framework e não obriga a mudar de stack.", en: "Works with any framework and does not force a stack change." },
    ],
    whenUse: {
      pt: "Quando precisas de controlar uma sequência de animação com rigor, sobretudo scroll, SVG ou timelines longas.",
      en: "When you need tight control over an animation sequence, especially scroll, SVG or long timelines.",
    },
    whenOther: [
      { text: { pt: "Para animações React declarativas e gestos, compara com Motion.", en: "For declarative React animation and gestures, compare with Motion." }, slug: "motion" },
      { text: { pt: "Para animações 3D e WebGL, usa Three.js.", en: "For 3D and WebGL animation, use Three.js." }, slug: "three-js" },
    ],
    projects: [
      { pt: "Landing com entrada de título em timeline e secções que revelam ao scroll.", en: "Landing with a timeline headline entrance and sections revealed on scroll." },
      { pt: "Portfólio com transições de página e animação de logótipo em SVG.", en: "Portfolio with page transitions and an SVG logo animation." },
    ],
    demoEffectId: "kinetic-type",
    gallery: {
      effectIds: ["text-animations", "kinetic-type", "transitions", "magnetic"],
    },
    alternatives: ["motion", "three-js", "rive"],
    assistantPrompt: {
      pt: "Explica como usar GSAP num projeto React com ScrollTrigger e como limpar as animações ao desmontar.",
      en: "Explain how to use GSAP in a React project with ScrollTrigger and how to clean up animations on unmount.",
    },
  },
  "three-js": {
    slug: "three-js",
    role: {
      pt: "Biblioteca WebGL de referência para criar cenas 3D no browser, com geometria, materiais, luzes, câmaras e shaders.",
      en: "The reference WebGL library for 3D scenes in the browser, with geometry, materials, lights, cameras and shaders.",
    },
    standsOut: [
      { pt: "Ecossistema enorme e documentação de referência para 3D web.", en: "A huge ecosystem and reference documentation for web 3D." },
      { pt: "Controlo direto sobre cena, câmara, materiais e pós-processamento.", en: "Direct control over scene, camera, materials and post-processing." },
      { pt: "Licença MIT e funciona com React, Vue ou JavaScript simples.", en: "MIT licence and works with React, Vue or plain JavaScript." },
    ],
    whenUse: {
      pt: "Quando precisas de um objeto 3D interativo, uma cena própria ou um shader que reaja ao ponteiro.",
      en: "When you need an interactive 3D object, your own scene or a shader that reacts to the pointer.",
    },
    whenOther: [
      { text: { pt: "Para uma cena 3D desenhada visualmente sem código, vê Spline.", en: "For a 3D scene designed visually without code, see Spline." }, slug: "spline" },
      { text: { pt: "Para animações de interface sem 3D, usa GSAP ou Motion.", en: "For interface animation without 3D, use GSAP or Motion." }, slug: "gsap" },
    ],
    projects: [
      { pt: "Hero com esfera de partículas que reage ao ponteiro.", en: "Hero with a particle sphere that reacts to the pointer." },
      { pt: "Visualizador de produto com material de vidro e luz direcional.", en: "Product viewer with a glass material and directional light." },
    ],
    demoEffectId: "particle-sphere",
    gallery: {
      effectIds: ["orbs", "particle-sphere", "glass-cube", "shaders", "depth-3d", "procedural-terrain"],
    },
    alternatives: ["spline", "rive", "shadertoy"],
    assistantPrompt: {
      pt: "Explica como usar Three.js num projeto web com bom desempenho em mobile e limites de GPU.",
      en: "Explain how to use Three.js in a web project with good mobile performance and GPU limits.",
    },
  },
  "motion-primitives": {
    slug: "motion-primitives",
    role: {
      pt: "Componentes animados para React construídos sobre Motion, com foco em texto, transições e interações reutilizáveis.",
      en: "Animated React components built on Motion, focused on reusable text, transitions and interactions.",
    },
    standsOut: [
      { pt: "Componentes acessíveis e fáceis de compor com Tailwind.", en: "Accessible components that are easy to compose with Tailwind." },
      { pt: "Licença MIT e base Motion já conhecida por muitos projetos React.", en: "MIT licence and a Motion base already familiar to many React projects." },
      { pt: "Bom equilíbrio entre efeito visível e código legível.", en: "A good balance between visible effect and readable code." },
    ],
    whenUse: {
      pt: "Quando já usas Motion e queres blocos prontos para texto, acordeões, transições e microinterações.",
      en: "When you already use Motion and want ready blocks for text, accordions, transitions and microinteractions.",
    },
    whenOther: [
      { text: { pt: "Para mais variedade de fundos e cartões, vê Magic UI.", en: "For more background and card variety, see Magic UI." }, slug: "magic-ui" },
      { text: { pt: "Para animações de scroll complexas, usa GSAP.", en: "For complex scroll animation, use GSAP." }, slug: "gsap" },
    ],
    projects: [
      { pt: "Página de documentação com acordeões e transições suaves.", en: "Documentation page with accordions and smooth transitions." },
      { pt: "Landing com texto revelado e cartões que respondem ao toque.", en: "Landing with revealed text and cards that respond to touch." },
    ],
    demoEffectId: "microinteractions",
    gallery: {
      effectIds: ["microinteractions", "text-animations", "transitions", "magnetic"],
    },
    alternatives: ["motion", "magic-ui", "react-bits"],
    assistantPrompt: {
      pt: "Explica como usar Motion Primitives num projeto React e como respeitar movimento reduzido.",
      en: "Explain how to use Motion Primitives in a React project and how to respect reduced motion.",
    },
  },
  uiverse: {
    slug: "uiverse",
    role: {
      pt: "Coleção comunitária de elementos CSS e Tailwind prontos a copiar, como botões, cartões, interruptores e formulários.",
      en: "A community collection of ready-to-copy CSS and Tailwind elements such as buttons, cards, switches and forms.",
    },
    standsOut: [
      { pt: "Muitos exemplos pequenos que funcionam só com CSS.", en: "Many small examples that work with CSS alone." },
      { pt: "Licença MIT e contribuição comunitária ativa.", en: "MIT licence and active community contributions." },
      { pt: "Útil para inspiração rápida de estados de botão e formulário.", en: "Useful for quick inspiration for button and form states." },
    ],
    whenUse: {
      pt: "Quando precisas de um detalhe de interface em CSS puro e queres comparar variações antes de decidir.",
      en: "When you need an interface detail in pure CSS and want to compare variations before deciding.",
    },
    whenOther: [
      { text: { pt: "Para componentes React com animação, vê React Bits.", en: "For animated React components, see React Bits." }, slug: "react-bits" },
      { text: { pt: "Para primitivas acessíveis, usa shadcn/ui.", en: "For accessible primitives, use shadcn/ui." }, slug: "shadcn-ui" },
    ],
    projects: [
      { pt: "Formulário de contacto com campos e botões em CSS puro.", en: "Contact form with fields and buttons in pure CSS." },
      { pt: "Conjunto de botões de estado para um painel interno.", en: "A set of state buttons for an internal dashboard." },
    ],
    demoEffectId: "gooey",
    gallery: {
      effectIds: ["liquid-glass", "glass-cards", "gooey", "ripple", "microinteractions"],
    },
    alternatives: ["react-bits", "magic-ui", "shadcn-ui"],
    assistantPrompt: {
      pt: "Explica como adaptar um elemento do Uiverse mantendo acessibilidade e contraste.",
      en: "Explain how to adapt a Uiverse element while keeping accessibility and contrast.",
    },
  },
  spline: {
    slug: "spline",
    role: {
      pt: "Ferramenta de design 3D colaborativa no browser, com exportação para web e interações configuráveis sem escrever shaders.",
      en: "A collaborative 3D design tool in the browser, with web export and configurable interactions without writing shaders.",
    },
    standsOut: [
      { pt: "Cenas 3D editadas visualmente e publicadas na web.", en: "3D scenes edited visually and published to the web." },
      { pt: "Interações e estados configurados sem código de render.", en: "Interactions and states configured without render code." },
      { pt: "Plano gratuito com limites; confirma os termos antes de publicar.", en: "A free plan with limits; check the terms before publishing." },
    ],
    whenUse: {
      pt: "Quando queres uma cena 3D interativa sem programar WebGL e aceitas o peso de um runtime externo.",
      en: "When you want an interactive 3D scene without writing WebGL and accept the weight of an external runtime.",
    },
    whenOther: [
      { text: { pt: "Para controlo total e código aberto, usa Three.js.", en: "For full control and open code, use Three.js." }, slug: "three-js" },
      { text: { pt: "Para animações vetoriais leves, vê Rive.", en: "For lightweight vector animation, see Rive." }, slug: "rive" },
    ],
    projects: [
      { pt: "Hero com um objeto 3D que roda ao arrastar.", en: "Hero with a 3D object that rotates on drag." },
      { pt: "Página de produto com uma cena 3D simples e um botão de ação claro.", en: "Product page with a simple 3D scene and a clear call to action." },
    ],
    demoEffectId: "orbs",
    gallery: {
      effectIds: ["orbs", "depth-3d", "glass-cube", "particle-sphere", "ringed-planet"],
    },
    alternatives: ["three-js", "rive", "blender"],
    assistantPrompt: {
      pt: "Explica como usar Spline numa landing page sem prejudicar o desempenho em mobile.",
      en: "Explain how to use Spline on a landing page without hurting mobile performance.",
    },
  },
  rive: {
    slug: "rive",
    role: {
      pt: "Editor de animações interativas com runtime leve para web e mobile, com máquinas de estados e transições.",
      en: "An interactive animation editor with a lightweight runtime for web and mobile, with state machines and transitions.",
    },
    standsOut: [
      { pt: "Animações vetoriais interativas com runtime pequeno.", en: "Interactive vector animations with a small runtime." },
      { pt: "Máquinas de estados para responder a hover, clique e dados.", en: "State machines that respond to hover, click and data." },
      { pt: "Plano gratuito para experimentar; confirma os limites atuais.", en: "A free plan for experiments; check the current limits." },
    ],
    whenUse: {
      pt: "Quando precisas de uma animação vetorial interativa, como um ícone animado ou um mascote, com bom desempenho.",
      en: "When you need an interactive vector animation, such as an animated icon or mascot, with good performance.",
    },
    whenOther: [
      { text: { pt: "Para cenas 3D, usa Spline ou Three.js.", en: "For 3D scenes, use Spline or Three.js." }, slug: "spline" },
      { text: { pt: "Para animação de interface em código, usa Motion.", en: "For code-driven interface animation, use Motion." }, slug: "motion" },
    ],
    projects: [
      { pt: "Logótipo animado que reage ao clique e muda de estado.", en: "Animated logo that reacts to clicks and changes state." },
      { pt: "Ilustração de estado vazio com uma pequena animação interativa.", en: "Empty-state illustration with a small interactive animation." },
    ],
    demoEffectId: "microinteractions",
    gallery: {
      effectIds: ["microinteractions", "text-animations", "morph", "liquid-navigation", "ripple"],
    },
    alternatives: ["spline", "gsap", "motion"],
    assistantPrompt: {
      pt: "Explica como usar Rive num projeto web e como preparar um fallback estático.",
      en: "Explain how to use Rive in a web project and how to prepare a static fallback.",
    },
  },
  shadertoy: {
    slug: "shadertoy",
    role: {
      pt: "Editor e galeria de shaders GLSL no browser, com milhares de cenas para estudar técnicas de fragment shader.",
      en: "A GLSL shader editor and gallery in the browser, with thousands of scenes for studying fragment-shader techniques.",
    },
    standsOut: [
      { pt: "Comunidade enorme de cenas GLSL para estudar e comparar.", en: "A huge community of GLSL scenes to study and compare." },
      { pt: "Editor imediato no browser, sem instalar nada.", en: "An immediate browser editor with nothing to install." },
      { pt: "As cenas têm licenças próprias; confirma antes de reutilizar código.", en: "Scenes have their own licences; check before reusing code." },
    ],
    whenUse: {
      pt: "Quando queres aprender shaders, testar uma ideia visual ou perceber o custo de uma técnica antes de a levar para o projeto.",
      en: "When you want to learn shaders, test a visual idea or understand a technique's cost before moving it into a project.",
    },
    whenOther: [
      { text: { pt: "Para levar a cena para uma aplicação web, usa Three.js.", en: "To bring the scene into a web app, use Three.js." }, slug: "three-js" },
      { text: { pt: "Para efeitos prontos sem escrever GLSL, vê Codrops.", en: "For ready effects without writing GLSL, see Codrops." }, slug: "codrops" },
    ],
    projects: [
      { pt: "Estudo de um shader de fluidos antes de o adaptar a um hero.", en: "Study a fluid shader before adapting it to a hero." },
      { pt: "Comparação de duas versões de um efeito de luz para escolher a mais leve.", en: "Compare two versions of a light effect to choose the lighter one." },
    ],
    demoEffectId: "shaders",
    gallery: {
      effectIds: ["shaders", "fluid-ink", "volumetric-light", "prism", "ferrofluid", "caustics"],
    },
    alternatives: ["three-js", "codrops", "spline"],
    assistantPrompt: {
      pt: "Explica como estudar um shader no ShaderToy e adaptá-lo com Three.js respeitando a licença.",
      en: "Explain how to study a ShaderToy shader and adapt it with Three.js while respecting the licence.",
    },
  },

  // ---------------------------------------------------------------- AI platforms
  openrouter: {
    slug: "openrouter",
    role: {
      pt: "Gateway com uma única chave para muitos modelos de IA, com variantes gratuitas, comparação de preços e BYOK.",
      en: "A gateway with one key for many AI models, with free variants, price comparison and BYOK.",
    },
    standsOut: [
      { pt: "Um só acesso para comparar modelos e fornecedores.", en: "One access point to compare models and providers." },
      { pt: "Modelos gratuitos com limites declarados.", en: "Free models with declared limits." },
      { pt: "Preço por consumo e BYOK para os teus fornecedores.", en: "Pay-per-use pricing and BYOK for your own providers." },
    ],
    whenUse: {
      pt: "Quando queres testar vários modelos sem criar uma conta em cada fornecedor.",
      en: "When you want to test several models without creating an account with each provider.",
    },
    whenOther: [
      { text: { pt: "Para correr modelos no teu computador, usa Ollama.", en: "To run models on your computer, use Ollama." }, slug: "ollama" },
      { text: { pt: "Para descobrir mais APIs com acesso gratuito, vê GambiarraAPI.", en: "To discover more APIs with free access, see GambiarraAPI." }, slug: "gambiarraapi" },
    ],
    projects: [
      { pt: "Comparador de respostas entre dois modelos com o mesmo prompt.", en: "Answer comparator between two models with the same prompt." },
      { pt: "Protótipo de assistente com um modelo gratuito e troca fácil de fornecedor.", en: "Assistant prototype with a free model and easy provider switching." },
    ],
    gallery: { resourceSlugs: ["groq", "hugging-face", "gambiarraapi", "ollama"] },
    alternatives: ["groq", "hugging-face", "gambiarraapi"],
    assistantPrompt: {
      pt: "Explica como começar com OpenRouter, que limites gratuitos confirmar e como comparar modelos.",
      en: "Explain how to start with OpenRouter, which free limits to confirm and how to compare models.",
    },
  },
  "hugging-face": {
    slug: "hugging-face",
    role: {
      pt: "Hub de modelos, datasets, Spaces e Inference Providers para descobrir, alojar e testar IA aberta.",
      en: "A hub of models, datasets, Spaces and Inference Providers to discover, host and test open AI.",
    },
    standsOut: [
      { pt: "Catálogo enorme de modelos e datasets com licença própria.", en: "A huge catalogue of models and datasets with their own licences." },
      { pt: "Spaces para publicar demos e testar ideias.", en: "Spaces to publish demos and test ideas." },
      { pt: "Inference Providers para chamar modelos por API.", en: "Inference Providers to call models through an API." },
    ],
    whenUse: {
      pt: "Quando queres explorar modelos abertos, descarregar um modelo local ou alojar uma demo.",
      en: "When you want to explore open models, download a local model or host a demo.",
    },
    whenOther: [
      { text: { pt: "Para uma API única com vários modelos, usa OpenRouter.", en: "For one API with several models, use OpenRouter." }, slug: "openrouter" },
      { text: { pt: "Para correr o modelo localmente com facilidade, usa LM Studio.", en: "To run the model locally with ease, use LM Studio." }, slug: "lm-studio" },
    ],
    projects: [
      { pt: "Demo de um modelo aberto num Space com link partilhável.", en: "Open-model demo in a Space with a shareable link." },
      { pt: "Teste local de um modelo descarregado do Hub.", en: "Local test of a model downloaded from the Hub." },
    ],
    gallery: { resourceSlugs: ["openrouter", "ollama", "lm-studio", "gambiarraapi"] },
    alternatives: ["openrouter", "ollama", "gambiarraapi"],
    assistantPrompt: {
      pt: "Explica como usar o Hugging Face para descobrir um modelo e confirmar a licença antes de o usar.",
      en: "Explain how to use Hugging Face to find a model and check its licence before using it.",
    },
  },
  ollama: {
    slug: "ollama",
    role: {
      pt: "Programa que descarrega e corre modelos abertos no teu computador e expõe uma API local.",
      en: "A program that downloads and runs open models on your computer and exposes a local API.",
    },
    standsOut: [
      { pt: "Modelos locais com um comando simples e API REST local.", en: "Local models with one simple command and a local REST API." },
      { pt: "Os dados ficam na tua máquina.", en: "Data stays on your machine." },
      { pt: "Software local gratuito e open source; a nuvem é opcional.", en: "Free open-source local software; the cloud is optional." },
    ],
    whenUse: {
      pt: "Quando queres privacidade, funcionamento offline ou testar modelos sem custo por token.",
      en: "When you want privacy, offline use or model tests without per-token cost.",
    },
    whenOther: [
      { text: { pt: "Se preferires interface gráfica, usa LM Studio.", en: "If you prefer a graphical interface, use LM Studio." }, slug: "lm-studio" },
      { text: { pt: "Para modelos muito maiores do que o teu hardware, usa OpenRouter.", en: "For models much larger than your hardware, use OpenRouter." }, slug: "openrouter" },
    ],
    projects: [
      { pt: "Assistente local ligado a um editor de código.", en: "Local assistant connected to a code editor." },
      { pt: "Script de resumo de documentos que nunca sai do computador.", en: "Document summary script that never leaves the computer." },
    ],
    gallery: { resourceSlugs: ["lm-studio", "llama-cpp", "jan", "open-webui"] },
    alternatives: ["lm-studio", "llama-cpp", "jan"],
    assistantPrompt: {
      pt: "Explica como escolher um modelo para Ollama com base na RAM e VRAM do meu computador.",
      en: "Explain how to choose a model for Ollama based on my computer's RAM and VRAM.",
    },
  },
  "lm-studio": {
    slug: "lm-studio",
    role: {
      pt: "Aplicação desktop para descarregar e conversar com modelos locais, com servidor local compatível com OpenAI.",
      en: "A desktop app to download and chat with local models, with an OpenAI-compatible local server.",
    },
    standsOut: [
      { pt: "Interface gráfica sem terminal para modelos locais.", en: "A graphical interface without a terminal for local models." },
      { pt: "Servidor local opcional para ligar extensões e agentes.", en: "An optional local server to connect extensions and agents." },
      { pt: "Plano Free suficiente para uso local.", en: "A Free plan that is enough for local use." },
    ],
    whenUse: {
      pt: "Quando queres experimentar modelos locais sem escrever comandos e comparar respostas na interface.",
      en: "When you want to try local models without typing commands and compare answers in the interface.",
    },
    whenOther: [
      { text: { pt: "Para automação por linha de comandos, usa Ollama.", en: "For command-line automation, use Ollama." }, slug: "ollama" },
      { text: { pt: "Para modelos compactos em CPU, vê GPT4All.", en: "For compact CPU models, see GPT4All." }, slug: "gpt4all" },
    ],
    projects: [
      { pt: "Comparação de dois modelos locais no mesmo portátil.", en: "Comparison of two local models on the same laptop." },
      { pt: "Servidor local para uma extensão de editor.", en: "Local server for an editor extension." },
    ],
    gallery: { resourceSlugs: ["ollama", "jan", "gpt4all", "llama-cpp"] },
    alternatives: ["ollama", "jan", "gpt4all"],
    assistantPrompt: {
      pt: "Explica como usar o LM Studio localmente e como estimar a memória necessária antes de descarregar um modelo.",
      en: "Explain how to use LM Studio locally and how to estimate the memory needed before downloading a model.",
    },
  },
  promptfoo: {
    slug: "promptfoo",
    role: {
      pt: "Ferramenta de linha de comandos e biblioteca para testar prompts e aplicações LLM com casos, asserções e red teaming.",
      en: "A command-line tool and library to test prompts and LLM applications with cases, assertions and red teaming.",
    },
    standsOut: [
      { pt: "Testes versionados para prompts, RAG, agentes e servidores MCP.", en: "Versioned tests for prompts, RAG, agents and MCP servers." },
      { pt: "Comparação entre prompts e modelos no mesmo conjunto de casos.", en: "Comparison between prompts and models on the same case set." },
      { pt: "Community gratuito e open source para uso local.", en: "Free, open-source Community edition for local use." },
    ],
    whenUse: {
      pt: "Quando queres provar que uma alteração ao prompt melhora os resultados sem quebrar casos anteriores.",
      en: "When you want to prove that a prompt change improves results without breaking earlier cases.",
    },
    whenOther: [
      { text: { pt: "Para métricas de RAG, compara com Ragas.", en: "For RAG metrics, compare with Ragas." }, slug: "ragas" },
      { text: { pt: "Para mapear riscos antes dos testes, usa o guia OWASP GenAI.", en: "To map risks before testing, use the OWASP GenAI guide." }, slug: "owasp-genai-security-project" },
    ],
    projects: [
      { pt: "Conjunto de testes de um assistente antes de cada alteração ao prompt.", en: "Assistant test suite before every prompt change." },
      { pt: "Relatório de red teaming com casos de injeção e fuga de dados.", en: "Red-team report with injection and data-leak cases." },
    ],
    gallery: { resourceSlugs: ["ragas", "deepeval", "owasp-genai-security-project", "prompt-engineering-guide"] },
    alternatives: ["ragas", "deepeval", "owasp-genai-security-project"],
    assistantPrompt: {
      pt: "Explica como começar a testar prompts com Promptfoo e que casos incluir primeiro.",
      en: "Explain how to start testing prompts with Promptfoo and which cases to include first.",
    },
  },
  gambiarraapi: {
    slug: "gambiarraapi",
    role: {
      pt: "Catálogo independente em português do Brasil que reúne serviços de IA com alguma forma de acesso gratuito.",
      en: "An independent Brazilian Portuguese catalogue of AI services with some form of free access.",
    },
    standsOut: [
      { pt: "Filtros por modalidade, categoria, modelo, velocidade e dificuldade.", en: "Filters by benefit type, category, model, speed and difficulty." },
      { pt: "Cada ficha indica a data de atualização.", en: "Each entry shows its update date." },
      { pt: "Não vende APIs nem intermedeia créditos.", en: "It does not sell APIs or intermediate credits." },
    ],
    whenUse: {
      pt: "Quando queres descobrir por onde começar com APIs de IA sem pagar e comparar opções antes de criar contas.",
      en: "When you want to find where to start with AI APIs without paying and compare options before creating accounts.",
    },
    whenOther: [
      { text: { pt: "Não confundir com o Gambiarra LLM Club (gambiarra.club), comunidade de modelos locais, nem com a Gambiarra Arena (GitHub), plataforma de competições.", en: "Do not confuse it with the Gambiarra LLM Club (gambiarra.club), a local-model community, or Gambiarra Arena (GitHub), a competition platform." }, slug: "gambiarra-llm-club" },
      { text: { pt: "Para correr modelos sem depender de APIs, usa Ollama.", en: "To run models without relying on APIs, use Ollama." }, slug: "ollama" },
    ],
    projects: [
      { pt: "Escolher um fornecedor gratuito para um protótipo pessoal.", en: "Choose a free provider for a personal prototype." },
      { pt: "Comparar limites e requisitos de cartão antes de decidir.", en: "Compare limits and card requirements before deciding." },
    ],
    gallery: { resourceSlugs: ["openrouter", "hugging-face", "groq", "gambiarra-llm-club"] },
    alternatives: ["openrouter", "hugging-face", "groq"],
    assistantPrompt: {
      pt: "Explica como usar a GambiarraAPI para comparar APIs de IA gratuitas e o que confirmar antes de confiar num limite.",
      en: "Explain how to use GambiarraAPI to compare free AI APIs and what to confirm before trusting a limit.",
    },
  },
  "gambiarra-llm-club": {
    slug: "gambiarra-llm-club",
    role: {
      pt: "Clube comunitário brasileiro para quem corre LLMs localmente, com desafios criativos e encontros presenciais.",
      en: "A Brazilian community club for people who run local LLMs, with creative challenges and in-person meetings.",
    },
    standsOut: [
      { pt: "Desafios criativos com hardware modesto.", en: "Creative challenges on modest hardware." },
      { pt: "Relatórios de encontros e troca de configurações.", en: "Meeting reports and configuration sharing." },
      { pt: "Comunidade aberta e gratuita.", en: "An open, free community." },
    ],
    whenUse: {
      pt: "Quando queres aprender com outras pessoas que correm modelos localmente e participar em desafios práticos.",
      en: "When you want to learn from other people running local models and join practical challenges.",
    },
    whenOther: [
      { text: { pt: "Para organizar uma competição ao vivo, usa a Gambiarra Arena.", en: "To run a live competition, use Gambiarra Arena." }, slug: "gambiarra-arena" },
      { text: { pt: "Para começar sozinho, instala Ollama.", en: "To start on your own, install Ollama." }, slug: "ollama" },
    ],
    projects: [
      { pt: "Sessão local de demonstração de modelos com a tua comunidade.", en: "Local model demo session with your community." },
      { pt: "Participação num desafio de respostas entre modelos.", en: "Take part in a model answer challenge." },
    ],
    gallery: { resourceSlugs: ["gambiarra-arena", "ollama", "lm-studio", "gambiarraapi"] },
    alternatives: ["gambiarra-arena", "ollama", "lm-studio"],
    assistantPrompt: {
      pt: "Explica como participar no Gambiarra LLM Club e que desafios experimentar primeiro.",
      en: "Explain how to join the Gambiarra LLM Club and which challenges to try first.",
    },
  },
  "gambiarra-arena": {
    slug: "gambiarra-arena",
    role: {
      pt: "Plataforma open source para competições ao vivo em rede local com LLMs nos computadores dos participantes.",
      en: "An open-source platform for live local-network competitions with LLMs on participants' computers.",
    },
    standsOut: [
      { pt: "Telão, streaming de tokens, votação por QR code e placar.", en: "Big screen, token streaming, QR-code voting and scoreboard." },
      { pt: "Runners para Ollama e LM Studio, mais cliente mock.", en: "Runners for Ollama and LM Studio, plus a mock client." },
      { pt: "Licença MIT e backend em Node.js ou Python.", en: "MIT licence and a Node.js or Python backend." },
    ],
    whenUse: {
      pt: "Quando queres organizar uma competição ou demonstração ao vivo com modelos locais numa sala.",
      en: "When you want to run a live competition or demo with local models in a room.",
    },
    whenOther: [
      { text: { pt: "Para uma experiência de votação local sem instalar, usa o simulador do AI Hub.", en: "For a local voting experience without installing, use the AI Hub simulator." }, slug: "gambiarra-llm-club" },
      { text: { pt: "Para preparar os modelos, usa Ollama.", en: "To prepare the models, use Ollama." }, slug: "ollama" },
    ],
    projects: [
      { pt: "Torneio de prompts entre equipas com votação do público.", en: "Prompt tournament between teams with audience voting." },
      { pt: "Demonstração de modelos locais num encontro comunitário.", en: "Local model demonstration at a community meetup." },
    ],
    gallery: { resourceSlugs: ["gambiarra-llm-club", "ollama", "lm-studio", "openrouter"] },
    alternatives: ["gambiarra-llm-club", "ollama", "lm-studio"],
    assistantPrompt: {
      pt: "Explica como preparar uma sessão na Gambiarra Arena com Ollama e LM Studio.",
      en: "Explain how to prepare a Gambiarra Arena session with Ollama and LM Studio.",
    },
  },
  "owasp-genai-security-project": {
    slug: "owasp-genai-security-project",
    role: {
      pt: "Projeto aberto da OWASP com o Top 10 para aplicações LLM 2026 e orientações para agentes e segurança de IA.",
      en: "An open OWASP project with the 2026 Top 10 for LLM applications and guidance for agents and AI security.",
    },
    standsOut: [
      { pt: "Classificação aberta de riscos LLM01 a LLM10.", en: "An open risk classification from LLM01 to LLM10." },
      { pt: "Orientações para aplicações agênticas e controlo de agentes.", en: "Guidance for agentic applications and agent control." },
      { pt: "Conteúdo aberto sob CC BY-SA 4.0, sem conta nem cartão.", en: "Open content under CC BY-SA 4.0, with no account or card." },
    ],
    whenUse: {
      pt: "Quando precisas de mapear riscos de um assistente ou agente antes de o colocar em produção.",
      en: "When you need to map the risks of an assistant or agent before putting it into production.",
    },
    whenOther: [
      { text: { pt: "Para transformar riscos em testes, usa Promptfoo.", en: "To turn risks into tests, use Promptfoo." }, slug: "promptfoo" },
      { text: { pt: "Para praticar com dados fictícios, abre o laboratório de segurança de IA.", en: "To practise with fictional data, open the AI security lab." }, slug: "promptfoo" },
    ],
    projects: [
      { pt: "Revisão de um assistente contra os dez riscos antes do lançamento.", en: "Review an assistant against the ten risks before launch." },
      { pt: "Checklist de defesas em camadas para um agente com ferramentas.", en: "Layered defence checklist for an agent with tools." },
    ],
    gallery: { resourceSlugs: ["promptfoo", "ragas", "deepeval", "prompt-engineering-guide"] },
    alternatives: ["promptfoo", "ragas", "deepeval"],
    assistantPrompt: {
      pt: "Explica como aplicar o Top 10 OWASP 2026 a um assistente com ferramentas e que defesas ativar primeiro.",
      en: "Explain how to apply the OWASP 2026 Top 10 to an assistant with tools and which defences to enable first.",
    },
  },
  "prompt-engineering-guide": {
    slug: "prompt-engineering-guide",
    role: {
      pt: "Guia aberto sobre prompting, contexto, RAG, agentes, riscos e avaliação, com papers e cadernos.",
      en: "An open guide on prompting, context, RAG, agents, risks and evaluation, with papers and notebooks.",
    },
    standsOut: [
      { pt: "Explicações progressivas, de zero-shot a agentes.", en: "Progressive explanations, from zero-shot to agents." },
      { pt: "Referências a papers e cadernos práticos.", en: "References to papers and practical notebooks." },
      { pt: "Licença MIT e acesso gratuito sem conta.", en: "MIT licence and free access without an account." },
    ],
    whenUse: {
      pt: "Quando queres aprender uma técnica de prompting e perceber quando aplicá-la antes de escrever o teu prompt.",
      en: "When you want to learn a prompting technique and understand when to apply it before writing your prompt.",
    },
    whenOther: [
      { text: { pt: "Para prompts prontos por caso de uso, vê a Anthropic Prompt Library.", en: "For ready prompts by use case, see the Anthropic Prompt Library." }, slug: "anthropic-prompt-library" },
      { text: { pt: "Para testar os teus prompts, usa Promptfoo.", en: "To test your prompts, use Promptfoo." }, slug: "promptfoo" },
    ],
    projects: [
      { pt: "Estudo de few-shot e cadeia de pensamento aplicado a um assistente de apoio.", en: "Study few-shot and chain-of-thought applied to a support assistant." },
      { pt: "Checklist de riscos antes de desenhar um agente.", en: "Risk checklist before designing an agent." },
    ],
    gallery: { resourceSlugs: ["anthropic-prompt-library", "promptfoo", "owasp-genai-security-project", "gambiarraapi"] },
    alternatives: ["anthropic-prompt-library", "promptfoo", "owasp-genai-security-project"],
    assistantPrompt: {
      pt: "Explica como estudar o Prompt Engineering Guide e aplicar uma técnica no Prompt Workbench.",
      en: "Explain how to study the Prompt Engineering Guide and apply one technique in the Prompt Workbench.",
    },
  },

  // ------------------------------------------- design platforms, second batch
  "shadcn-ui": {
    slug: "shadcn-ui",
    role: {
      pt: "Coleção de componentes React copiáveis sobre Radix e Tailwind. O código passa a fazer parte do teu projeto, sem uma dependência de pacote que controla o estilo.",
      en: "A collection of copyable React components built on Radix and Tailwind. The code becomes part of your project, without a package dependency controlling the style.",
    },
    standsOut: [
      { pt: "Componentes acessíveis com foco visível, teclado e ARIA tratados por omissão.", en: "Accessible components with visible focus, keyboard and ARIA handled by default." },
      { pt: "Instalação por componente com a CLI oficial; o código fica no teu repositório.", en: "Per-component installation with the official CLI; the code stays in your repository." },
      { pt: "Licença MIT e base Radix, fácil de adaptar a um design system próprio.", en: "MIT licence and a Radix base, easy to adapt to your own design system." },
    ],
    whenUse: {
      pt: "Quando queres controlar o código dos componentes e precisas de comportamento acessível sem adotar uma biblioteca fechada.",
      en: "When you want to own the component code and need accessible behaviour without adopting a closed library.",
    },
    whenOther: [
      { text: { pt: "Para blocos de marketing pagos e prontos, vê Tailwind Plus.", en: "For paid, ready-made marketing blocks, see Tailwind Plus." }, slug: "tailwind-plus" },
      { text: { pt: "Para uma coleção gratuita de Tailwind sem React, vê HyperUI.", en: "For a free Tailwind collection without React, see HyperUI." }, slug: "hyperui" },
    ],
    projects: [
      { pt: "Painel interno com tabela, diálogo e formulário validado.", en: "Internal dashboard with a table, dialog and validated form." },
      { pt: "Página de definições com separadores, interruptores e alertas.", en: "Settings page with tabs, switches and alerts." },
    ],
    demoEffectId: "glass-cards",
    gallery: {
      componentSource: "shadcn",
      effectIds: ["glass-cards", "microinteractions", "transitions"],
    },
    alternatives: ["tailwind-plus", "hyperui", "21st-dev"],
    assistantPrompt: {
      pt: "Explica como usar shadcn/ui num projeto React e como manter a acessibilidade ao personalizar os componentes.",
      en: "Explain how to use shadcn/ui in a React project and how to keep accessibility when customising components.",
    },
  },
  motion: {
    slug: "motion",
    role: {
      pt: "Biblioteca de animação para React, JavaScript e Vue, com molas, gestos, animações de layout e transições acessíveis.",
      en: "An animation library for React, JavaScript and Vue, with springs, gestures, layout animations and accessible transitions.",
    },
    standsOut: [
      { pt: "API declarativa para React e uma API imperativa para JavaScript simples.", en: "A declarative API for React and an imperative API for plain JavaScript." },
      { pt: "Molas, arrasto e animações de layout com suporte a movimento reduzido.", en: "Springs, drag and layout animations with reduced-motion support." },
      { pt: "Licença MIT e documentação com exemplos interativos.", en: "MIT licence and documentation with interactive examples." },
    ],
    whenUse: {
      pt: "Quando queres animações declarativas em React ou JavaScript e não precisas de timelines longas com ScrollTrigger.",
      en: "When you want declarative animation in React or JavaScript and do not need long timelines with ScrollTrigger.",
    },
    whenOther: [
      { text: { pt: "Para timelines e scroll complexos, vê GSAP.", en: "For complex timelines and scroll, see GSAP." }, slug: "gsap" },
      { text: { pt: "Para componentes React já montados sobre Motion, vê Motion Primitives.", en: "For ready React components built on Motion, see Motion Primitives." }, slug: "motion-primitives" },
    ],
    projects: [
      { pt: "Lista que reordena com animação de layout e arrasto.", en: "A list that reorders with layout animation and drag." },
      { pt: "Botão com mola e transição de estado acessível.", en: "A button with a spring and an accessible state transition." },
    ],
    demoEffectId: "microinteractions",
    gallery: {
      componentSource: "motion",
      effectIds: ["microinteractions", "transitions", "magnetic"],
    },
    alternatives: ["motion-primitives", "gsap", "react-bits"],
    assistantPrompt: {
      pt: "Explica como usar Motion num projeto React e como respeitar prefers-reduced-motion.",
      en: "Explain how to use Motion in a React project and how to respect prefers-reduced-motion.",
    },
  },
  figma: {
    slug: "figma",
    role: {
      pt: "Ferramenta de design colaborativo no browser com componentes, variáveis, auto layout e protótipos interativos.",
      en: "A collaborative design tool in the browser with components, variables, auto layout and interactive prototypes.",
    },
    standsOut: [
      { pt: "Edição em tempo real com comentários e histórico de versões.", en: "Real-time editing with comments and version history." },
      { pt: "Variáveis e modos para temas e marcas, partilhados entre ficheiros.", en: "Variables and modes for themes and brands, shared across files." },
      { pt: "Plano gratuito limitado; confirma os limites atuais antes de organizar a equipa.", en: "A limited free plan; check current limits before organising the team." },
    ],
    whenUse: {
      pt: "Quando a equipa de design e desenvolvimento precisa de partilhar componentes, variáveis e protótipos no mesmo ficheiro.",
      en: "When design and development need to share components, variables and prototypes in the same file.",
    },
    whenOther: [
      { text: { pt: "Para uma alternativa open source e self-hosted, vê Penpot.", en: "For an open-source, self-hosted alternative, see Penpot." }, slug: "penpot" },
      { text: { pt: "Para publicar um site a partir de design visual, vê Framer.", en: "To publish a site from visual design, see Framer." }, slug: "framer" },
    ],
    projects: [
      { pt: "Sistema de design com variáveis de cor e componentes reutilizáveis.", en: "Design system with colour variables and reusable components." },
      { pt: "Protótipo navegável de uma aplicação antes de escrever código.", en: "A clickable application prototype before writing code." },
    ],
    demoEffectId: "glass-cards",
    gallery: {
      componentSource: "figma",
      effectIds: ["glass-cards", "depth-3d", "transitions"],
    },
    alternatives: ["penpot", "framer", "spline"],
    assistantPrompt: {
      pt: "Explica como usar Figma para preparar um sistema de design e passar decisões para código.",
      en: "Explain how to use Figma to prepare a design system and hand decisions over to code.",
    },
  },
  framer: {
    slug: "framer",
    role: {
      pt: "Ferramenta visual para desenhar e publicar sites com animações, CMS e componentes interativos.",
      en: "A visual tool to design and publish websites with animations, a CMS and interactive components.",
    },
    standsOut: [
      { pt: "Publicação direta a partir da tela de design, com domínio próprio nos planos pagos.", en: "Direct publishing from the design canvas, with a custom domain on paid plans." },
      { pt: "Animações e variantes configuradas visualmente, sem escrever JavaScript.", en: "Animations and variants configured visually, without writing JavaScript." },
      { pt: "Plano gratuito com domínio framer.site e limites; confirma os termos atuais.", en: "A free plan with a framer.site domain and limits; check current terms." },
    ],
    whenUse: {
      pt: "Quando queres lançar um site de marketing ou portfólio depressa e a equipa prefere editar visualmente.",
      en: "When you want to launch a marketing site or portfolio quickly and the team prefers visual editing.",
    },
    whenOther: [
      { text: { pt: "Para um fluxo de design mais técnico e prototipagem, vê Figma.", en: "For a more technical design and prototyping workflow, see Figma." }, slug: "figma" },
      { text: { pt: "Para controlo total do código, usa Next.js ou Astro com Motion.", en: "For full code control, use Next.js or Astro with Motion." }, slug: "motion" },
    ],
    projects: [
      { pt: "Landing de lançamento com animações de entrada e CMS de artigos.", en: "Launch landing with entrance animations and an article CMS." },
      { pt: "Portfólio com transições entre páginas e formulário de contacto.", en: "Portfolio with page transitions and a contact form." },
    ],
    demoEffectId: "transitions",
    gallery: {
      componentSource: "framer",
      effectIds: ["transitions", "microinteractions", "text-animations"],
    },
    alternatives: ["figma", "penpot", "motion"],
    assistantPrompt: {
      pt: "Explica quando usar Framer em vez de código e o que verificar sobre domínio, exportação e custos.",
      en: "Explain when to use Framer instead of code and what to check about domain, export and costs.",
    },
  },
  penpot: {
    slug: "penpot",
    role: {
      pt: "Ferramenta de design open source baseada em standards web, com componentes, grelhas, protótipos e alojamento próprio.",
      en: "An open-source design tool built on web standards, with components, grids, prototypes and self-hosting.",
    },
    standsOut: [
      { pt: "Código aberto sob MPL-2.0 e possibilidade de self-hosting.", en: "Open source under MPL-2.0 with a self-hosting option." },
      { pt: "Usa SVG, CSS e flex/grid como base, o que aproxima design e implementação.", en: "Uses SVG, CSS and flex/grid as its base, bringing design and implementation closer." },
      { pt: "Gratuito para usar; o custo do self-hosting depende da infraestrutura.", en: "Free to use; self-hosting cost depends on your infrastructure." },
    ],
    whenUse: {
      pt: "Quando precisas de design colaborativo sem depender de uma ferramenta proprietária ou queres alojar os dados.",
      en: "When you need collaborative design without depending on a proprietary tool, or want to host the data yourself.",
    },
    whenOther: [
      { text: { pt: "Para um ecossistema maior de plugins e comunidade, vê Figma.", en: "For a larger plugin and community ecosystem, see Figma." }, slug: "figma" },
      { text: { pt: "Para publicar o site diretamente, vê Framer.", en: "To publish the site directly, see Framer." }, slug: "framer" },
    ],
    projects: [
      { pt: "Biblioteca de componentes e tokens alinhada com o CSS do projeto.", en: "A component and token library aligned with the project's CSS." },
      { pt: "Protótipo de painel interno alojado na infraestrutura da equipa.", en: "Internal dashboard prototype hosted on the team's infrastructure." },
    ],
    demoEffectId: "glass-cards",
    gallery: {
      componentSource: "penpot",
      effectIds: ["glass-cards", "microinteractions", "transitions"],
    },
    alternatives: ["figma", "framer", "blender"],
    assistantPrompt: {
      pt: "Explica como usar Penpot num fluxo de design para web e como exportar decisões para CSS.",
      en: "Explain how to use Penpot in a web design workflow and how to hand decisions over to CSS.",
    },
  },
  blender: {
    slug: "blender",
    role: {
      pt: "Suite 3D livre para modelação, escultura, animação, rendering, simulação e edição de vídeo.",
      en: "A free 3D suite for modelling, sculpting, animation, rendering, simulation and video editing.",
    },
    standsOut: [
      { pt: "Ferramentas completas de 3D, incluindo geometria, materiais, luzes e render.", en: "Complete 3D tools, including geometry, materials, lights and rendering." },
      { pt: "GPL-3.0 e comunidade grande; as criações continuam a pertencer a quem as faz.", en: "GPL-3.0 and a large community; the work you create remains yours." },
      { pt: "Exporta glTF/GLB para levar modelos para Three.js, Babylon.js ou Spline.", en: "Exports glTF/GLB to bring models into Three.js, Babylon.js or Spline." },
    ],
    whenUse: {
      pt: "Quando precisas de criar ou preparar um modelo 3D, material ou animação para a web ou vídeo.",
      en: "When you need to create or prepare a 3D model, material or animation for the web or video.",
    },
    whenOther: [
      { text: { pt: "Para uma cena 3D interativa sem programar, vê Spline.", en: "For an interactive 3D scene without coding, see Spline." }, slug: "spline" },
      { text: { pt: "Para renderizar o modelo no browser, usa Three.js.", en: "To render the model in the browser, use Three.js." }, slug: "three-js" },
    ],
    projects: [
      { pt: "Modelo GLB otimizado para um hero 3D interativo.", en: "An optimised GLB model for an interactive 3D hero." },
      { pt: "Estudo de material e iluminação para uma cena de produto.", en: "A material and lighting study for a product scene." },
    ],
    demoEffectId: "glass-cube",
    gallery: {
      componentSource: "blender",
      effectIds: ["glass-cube", "depth-3d", "shaders"],
    },
    alternatives: ["spline", "three-js", "rive"],
    assistantPrompt: {
      pt: "Explica como preparar um modelo no Blender para usar num site com Three.js sem perder desempenho.",
      en: "Explain how to prepare a Blender model for a Three.js site without losing performance.",
    },
  },
  "babylon-js": {
    slug: "babylon-js",
    role: {
      pt: "Motor 3D completo para web com cena, materiais PBR, física, animação, editor e ferramentas de depuração.",
      en: "A complete web 3D engine with scenes, PBR materials, physics, animation, an editor and debugging tools.",
    },
    standsOut: [
      { pt: "Motor completo com física, animação esquelética e materiais avançados.", en: "A full engine with physics, skeletal animation and advanced materials." },
      { pt: "Licença Apache-2.0 e documentação extensa com playground.", en: "Apache-2.0 licence and extensive documentation with a playground." },
      { pt: "Bom para cenas interativas mais próximas de um jogo do que de um hero simples.", en: "Good for interactive scenes closer to a game than a simple hero." },
    ],
    whenUse: {
      pt: "Quando precisas de física, animação complexa ou uma cena 3D com mais lógica do que um objeto decorativo.",
      en: "When you need physics, complex animation or a 3D scene with more logic than a decorative object.",
    },
    whenOther: [
      { text: { pt: "Para uma cena mais simples e um ecossistema React forte, vê Three.js.", en: "For a simpler scene and a strong React ecosystem, see Three.js." }, slug: "three-js" },
      { text: { pt: "Para editar a cena visualmente, vê Spline.", en: "To edit the scene visually, see Spline." }, slug: "spline" },
    ],
    projects: [
      { pt: "Cena de produto com física e interação por arrasto.", en: "Product scene with physics and drag interaction." },
      { pt: "Mini-jogo 3D no browser com colisões simples.", en: "A small 3D browser game with simple collisions." },
    ],
    demoEffectId: "depth-3d",
    gallery: {
      componentSource: "babylon",
      effectIds: ["depth-3d", "glass-cube", "shaders"],
    },
    alternatives: ["three-js", "spline", "blender"],
    assistantPrompt: {
      pt: "Explica quando escolher Babylon.js em vez de Three.js e como medir o custo em mobile.",
      en: "Explain when to choose Babylon.js over Three.js and how to measure mobile cost.",
    },
  },
  "tailwind-plus": {
    slug: "tailwind-plus",
    role: {
      pt: "Pacote comercial de blocos de interface, templates e UI kit em HTML, React e Vue, com pagamento único e acesso vitalício.",
      en: "A commercial package of interface blocks, templates and a UI kit in HTML, React and Vue, with a one-time payment and lifetime access.",
    },
    standsOut: [
      { pt: "Mais de 500 blocos de interface e templates prontos a adaptar.", en: "Over 500 interface blocks and templates ready to adapt." },
      { pt: "Exemplos em HTML, React e Vue, com documentação própria.", en: "Examples in HTML, React and Vue, with its own documentation." },
      { pt: "Novas inscrições encerradas desde 9/9/2026; clientes existentes mantêm acesso.", en: "New sign-ups closed on 9/9/2026; existing customers keep access." },
    ],
    whenUse: {
      pt: "Quando já tens licença ou acesso e queres blocos comerciais revistos para acelerar um site ou aplicação.", en: "When you already have a licence or access and want reviewed commercial blocks to speed up a site or app.",
    },
    whenOther: [
      { text: { pt: "Para uma alternativa gratuita e open source, usa shadcn/ui.", en: "For a free, open-source alternative, use shadcn/ui." }, slug: "shadcn-ui" },
      { text: { pt: "Para componentes Tailwind gratuitos sem React, vê HyperUI.", en: "For free Tailwind components without React, see HyperUI." }, slug: "hyperui" },
    ],
    projects: [
      { pt: "Landing de produto com hero, preços e testemunhos adaptados à marca.", en: "Product landing with hero, pricing and testimonials adapted to the brand." },
      { pt: "Painel de aplicação com tabelas, diálogos e formulários.", en: "Application dashboard with tables, dialogs and forms." },
    ],
    demoEffectId: "glass-cards",
    gallery: {
      componentSource: "tailwind-plus",
      effectIds: ["glass-cards", "transitions", "microinteractions"],
    },
    alternatives: ["shadcn-ui", "hyperui", "uiverse"],
    assistantPrompt: {
      pt: "Explica o estado atual do Tailwind Plus, o que a licença permite e que alternativas gratuitas existem.",
      en: "Explain the current state of Tailwind Plus, what the licence allows and which free alternatives exist.",
    },
  },
  hyperui: {
    slug: "hyperui",
    role: {
      pt: "Coleção de componentes Tailwind gratuitos, copiáveis e sem build, organizada por tipo de interface.",
      en: "A collection of free, copyable Tailwind components with no build step, organised by interface type.",
    },
    standsOut: [
      { pt: "Código HTML e Tailwind simples, sem dependências de framework.", en: "Simple HTML and Tailwind code with no framework dependencies." },
      { pt: "Licença MIT e repositório público no GitHub.", en: "MIT licence and a public GitHub repository." },
      { pt: "Bom ponto de partida para formulários, CTAs e secções de marketing.", en: "A good starting point for forms, CTAs and marketing sections." },
    ],
    whenUse: {
      pt: "Quando precisas de um bloco Tailwind pequeno e gratuito para copiar para HTML, Astro, Laravel ou React.",
      en: "When you need a small, free Tailwind block to copy into HTML, Astro, Laravel or React.",
    },
    whenOther: [
      { text: { pt: "Para componentes React acessíveis com estado, usa shadcn/ui.", en: "For accessible React components with state, use shadcn/ui." }, slug: "shadcn-ui" },
      { text: { pt: "Para blocos comerciais mais completos, vê Tailwind Plus.", en: "For more complete commercial blocks, see Tailwind Plus." }, slug: "tailwind-plus" },
    ],
    projects: [
      { pt: "Secção de chamada à ação com formulário de newsletter.", en: "A call-to-action section with a newsletter form." },
      { pt: "Grelha de estatísticas e testemunhos numa landing simples.", en: "A stats and testimonial grid on a simple landing page." },
    ],
    demoEffectId: "microinteractions",
    gallery: {
      componentSource: "hyperui",
      effectIds: ["microinteractions", "transitions", "glass-cards"],
    },
    alternatives: ["tailwind-plus", "shadcn-ui", "uiverse"],
    assistantPrompt: {
      pt: "Explica como usar HyperUI num projeto Tailwind e como adaptar os blocos sem perder acessibilidade.",
      en: "Explain how to use HyperUI in a Tailwind project and how to adapt blocks without losing accessibility.",
    },
  },

  // -------------------------------------------------- AI platforms, second batch
  "llama-cpp": {
    slug: "llama-cpp",
    role: {
      pt: "Implementação de inferência em C/C++ para modelos GGUF, com suporte a CPU e GPU e servidor local compatível com OpenAI.",
      en: "A C/C++ inference implementation for GGUF models, with CPU and GPU support and a local OpenAI-compatible server.",
    },
    standsOut: [
      { pt: "Base técnica usada por muitas aplicações locais, incluindo LM Studio.", en: "A technical base used by many local applications, including LM Studio." },
      { pt: "Controlo fino sobre quantização, camadas na GPU e contexto.", en: "Fine control over quantisation, GPU layers and context." },
      { pt: "Licença MIT e suporte a Windows, macOS, Linux e Docker.", en: "MIT licence and support for Windows, macOS, Linux and Docker." },
    ],
    whenUse: {
      pt: "Quando queres controlar a inferência local ao detalhe ou integrar um servidor local no teu próprio código.",
      en: "When you want detailed control over local inference or to integrate a local server into your own code.",
    },
    whenOther: [
      { text: { pt: "Para uma interface gráfica simples, usa LM Studio.", en: "For a simple graphical interface, use LM Studio." }, slug: "lm-studio" },
      { text: { pt: "Para começar com um comando, usa Ollama.", en: "To start with one command, use Ollama." }, slug: "ollama" },
    ],
    projects: [
      { pt: "Servidor local de inferência para uma aplicação interna.", en: "A local inference server for an internal application." },
      { pt: "Experiência de quantização de um modelo num portátil.", en: "A quantisation experiment for a model on a laptop." },
    ],
    gallery: { resourceSlugs: ["ollama", "lm-studio", "jan", "gpt4all"] },
    alternatives: ["ollama", "lm-studio", "jan"],
    assistantPrompt: {
      pt: "Explica como usar llama.cpp localmente e como escolher quantização e camadas na GPU.",
      en: "Explain how to use llama.cpp locally and how to choose quantisation and GPU layers.",
    },
  },
  jan: {
    slug: "jan",
    role: {
      pt: "Cliente desktop com código aberto, conversa offline e extensões, para quem prefere controlar o próprio ambiente em vez de usar uma aplicação fechada.",
      en: "An open-source desktop client with offline chat and extensions, for people who prefer controlling their own environment instead of using a closed app.",
    },
    standsOut: [
      { pt: "Código aberto sob Apache-2.0 e funcionamento offline.", en: "Open source under Apache-2.0 and works offline." },
      { pt: "Interface simples para descarregar e conversar com modelos locais.", en: "A simple interface to download and chat with local models." },
      { pt: "Servidor local opcional para ligar extensões e ferramentas.", en: "An optional local server to connect extensions and tools." },
    ],
    whenUse: {
      pt: "Quando queres uma aplicação desktop aberta e leve para experimentar modelos locais sem terminal.",
      en: "When you want an open, lightweight desktop app to try local models without a terminal.",
    },
    whenOther: [
      { text: { pt: "Para uma interface mais madura, vê LM Studio.", en: "For a more mature interface, see LM Studio." }, slug: "lm-studio" },
      { text: { pt: "Se preferires correr modelos por scripts e contentores, usa Ollama.", en: "If you prefer running models from scripts and containers, use Ollama." }, slug: "ollama" },
    ],
    projects: [
      { pt: "Assistente local para resumir documentos pessoais.", en: "A local assistant to summarise personal documents." },
      { pt: "Teste de modelos em portátil sem GPU dedicada.", en: "Testing models on a laptop without a dedicated GPU." },
    ],
    gallery: { resourceSlugs: ["llama-cpp", "lm-studio", "gpt4all", "ollama"] },
    alternatives: ["llama-cpp", "lm-studio", "gpt4all"],
    assistantPrompt: {
      pt: "Explica como começar com Jan e como ligar o servidor local a outra aplicação.",
      en: "Explain how to start with Jan and how to connect its local server to another application.",
    },
  },
  gpt4all: {
    slug: "gpt4all",
    role: {
      pt: "Aplicação de chat local que corre modelos compactos em CPU, pensada para computadores sem GPU dedicada.",
      en: "A local chat application that runs compact models on CPU, designed for computers without a dedicated GPU.",
    },
    standsOut: [
      { pt: "Foco em CPU e modelos pequenos, com instalação simples.", en: "Focus on CPU and small models, with simple installation." },
      { pt: "Licença MIT e repositório público.", en: "MIT licence and a public repository." },
      { pt: "Boa porta de entrada para testar IA local em hardware modesto.", en: "A good entry point for trying local AI on modest hardware." },
    ],
    whenUse: {
      pt: "Quando o computador não tem GPU dedicada e queres testar um modelo local com pouco esforço.",
      en: "When the computer has no dedicated GPU and you want to try a local model with little effort.",
    },
    whenOther: [
      { text: { pt: "Para modelos maiores e mais controlo, usa llama.cpp.", en: "For larger models and more control, use llama.cpp." }, slug: "llama-cpp" },
      { text: { pt: "Para uma interface mais completa, vê Jan.", en: "For a fuller interface, see Jan." }, slug: "jan" },
    ],
    projects: [
      { pt: "Resumos locais de notas num portátil antigo.", en: "Local note summaries on an older laptop." },
      { pt: "Comparação de respostas entre dois modelos pequenos.", en: "Comparing answers from two small models." },
    ],
    gallery: { resourceSlugs: ["llama-cpp", "jan", "ollama", "lm-studio"] },
    alternatives: ["llama-cpp", "jan", "ollama"],
    assistantPrompt: {
      pt: "Explica como usar GPT4All em CPU e que limites esperar de modelos pequenos.",
      en: "Explain how to use GPT4All on CPU and what limits to expect from small models.",
    },
  },
  "open-webui": {
    slug: "open-webui",
    role: {
      pt: "Interface self-hosted completa para modelos locais e APIs compatíveis com OpenAI, com utilizadores, histórico e ferramentas.",
      en: "A complete self-hosted interface for local models and OpenAI-compatible APIs, with users, history and tools.",
    },
    standsOut: [
      { pt: "Corre em Docker e liga-se a Ollama ou a APIs compatíveis.", en: "Runs in Docker and connects to Ollama or compatible APIs." },
      { pt: "Gestão de utilizadores, conversas, documentos e ferramentas num só lugar.", en: "Users, conversations, documents and tools in one place." },
      { pt: "Código disponível sob licença própria; marca restrita acima de 50 utilizadores.", en: "Source available under its own licence; branding restrictions above 50 users." },
    ],
    whenUse: {
      pt: "Quando queres uma interface de chat privada para uma equipa ou para ti, alojada na tua máquina ou servidor.",
      en: "When you want a private chat interface for a team or yourself, hosted on your machine or server.",
    },
    whenOther: [
      { text: { pt: "Para começar sem Docker, usa Ollama com a sua interface de terminal.", en: "To start without Docker, use Ollama with its terminal interface." }, slug: "ollama" },
      { text: { pt: "Para uma aplicação desktop, vê Jan.", en: "For a desktop application, see Jan." }, slug: "jan" },
    ],
    projects: [
      { pt: "Chat interno ligado a um servidor Ollama da equipa.", en: "Internal chat connected to the team's Ollama server." },
      { pt: "Base de conhecimento local com documentos da empresa.", en: "A local knowledge base with company documents." },
    ],
    gallery: { resourceSlugs: ["ollama", "lm-studio", "openrouter", "jan"] },
    alternatives: ["ollama", "lm-studio", "openrouter"],
    assistantPrompt: {
      pt: "Explica como instalar o Open WebUI com Ollama e o que verificar sobre licença e utilizadores.",
      en: "Explain how to install Open WebUI with Ollama and what to check about licence and users.",
    },
  },
  groq: {
    slug: "groq",
    role: {
      pt: "Fornecedor de inferência rápida em LPU para modelos abertos, com API compatível com OpenAI e nível gratuito limitado.",
      en: "A fast LPU inference provider for open models, with an OpenAI-compatible API and a limited free tier.",
    },
    standsOut: [
      { pt: "Baixa latência em modelos abertos alojados pela Groq.", en: "Low latency on open models hosted by Groq." },
      { pt: "API compatível com OpenAI, fácil de trocar no código.", en: "OpenAI-compatible API, easy to swap in code." },
      { pt: "Nível gratuito com limites de taxa; confirma os limites atuais.", en: "A free tier with rate limits; check current limits." },
    ],
    whenUse: {
      pt: "Quando precisas de respostas rápidas num protótipo ou assistente e queres testar sem custo inicial.",
      en: "When you need fast answers in a prototype or assistant and want to test without upfront cost.",
    },
    whenOther: [
      { text: { pt: "Para escolher entre vários fornecedores com uma chave, vê OpenRouter.", en: "To choose between several providers with one key, see OpenRouter." }, slug: "openrouter" },
      { text: { pt: "Para modelos multimodais da Google, vê Gemini.", en: "For Google's multimodal models, see Gemini." }, slug: "gemini" },
    ],
    projects: [
      { pt: "Assistente de apoio com respostas rápidas e limite de pedidos.", en: "Support assistant with fast answers and a request limit." },
      { pt: "Comparação de latência entre dois modelos abertos.", en: "Latency comparison between two open models." },
    ],
    gallery: { resourceSlugs: ["openrouter", "gemini", "hugging-face", "gambiarraapi"] },
    alternatives: ["openrouter", "gemini", "hugging-face"],
    assistantPrompt: {
      pt: "Explica como usar a API da Groq, que limites gratuitos confirmar e como guardar a chave no servidor.",
      en: "Explain how to use the Groq API, which free limits to confirm and how to keep the key on the server.",
    },
  },
  gemini: {
    slug: "gemini",
    role: {
      pt: "Família de modelos e API da Google com entrada multimodal, chamadas a funções e níveis gratuitos limitados.",
      en: "Google's model family and API with multimodal input, function calling and limited free tiers.",
    },
    standsOut: [
      { pt: "Entrada de texto, imagem, áudio e vídeo na mesma API.", en: "Text, image, audio and video input in the same API." },
      { pt: "Nível gratuito por projeto com limites por modelo e região.", en: "A free tier per project with limits per model and region." },
      { pt: "Integração com Google AI Studio e SDKs oficiais.", en: "Integration with Google AI Studio and official SDKs." },
    ],
    whenUse: {
      pt: "Quando precisas de multimodalidade ou de testar modelos Google com um nível gratuito para desenvolvimento.",
      en: "When you need multimodality or want to test Google models with a free development tier.",
    },
    whenOther: [
      { text: { pt: "Para modelos abertos com baixa latência, vê Groq.", en: "For low-latency open models, see Groq." }, slug: "groq" },
      { text: { pt: "Para comparar vários fornecedores, vê OpenRouter.", en: "To compare several providers, see OpenRouter." }, slug: "openrouter" },
    ],
    projects: [
      { pt: "Assistente que lê imagens e devolve uma descrição estruturada.", en: "Assistant that reads images and returns a structured description." },
      { pt: "Protótipo de chat com chamadas a funções e limite de quota.", en: "Chat prototype with function calls and a quota limit." },
    ],
    gallery: { resourceSlugs: ["groq", "openrouter", "hugging-face", "gambiarraapi"] },
    alternatives: ["openrouter", "groq", "hugging-face"],
    assistantPrompt: {
      pt: "Explica como começar com a API Gemini e como confirmar limites gratuitos e dados por região.",
      en: "Explain how to start with the Gemini API and how to check free limits and data rules by region.",
    },
  },
  ragas: {
    slug: "ragas",
    role: {
      pt: "Biblioteca de métricas para avaliar pipelines de retrieval-augmented generation, incluindo fidelidade, relevância e contexto.",
      en: "A metrics library to evaluate retrieval-augmented generation pipelines, including faithfulness, relevance and context.",
    },
    standsOut: [
      { pt: "Métricas próprias para RAG, com conjuntos de dados sintéticos.", en: "RAG-specific metrics with synthetic datasets." },
      { pt: "Integra-se com frameworks de avaliação e modelos de juiz.", en: "Integrates with evaluation frameworks and judge models." },
      { pt: "Open source sob Apache-2.0; o custo depende do modelo usado como juiz.", en: "Open source under Apache-2.0; cost depends on the judge model used." },
    ],
    whenUse: {
      pt: "Quando tens um sistema RAG e queres medir se as respostas estão fundamentadas nos documentos recuperados.",
      en: "When you have a RAG system and want to measure whether answers are grounded in retrieved documents.",
    },
    whenOther: [
      { text: { pt: "Para testes unitários de LLM e red teaming, vê DeepEval ou Promptfoo.", en: "For LLM unit tests and red teaming, see DeepEval or Promptfoo." }, slug: "deepeval" },
      { text: { pt: "Para mapear riscos antes de avaliar, vê OWASP GenAI.", en: "To map risks before evaluating, see OWASP GenAI." }, slug: "owasp-genai-security-project" },
    ],
    projects: [
      { pt: "Conjunto de perguntas e respostas para medir fidelidade de um assistente documental.", en: "A question and answer set to measure a document assistant's faithfulness." },
      { pt: "Relatório de regressão antes de mudar o modelo de embeddings.", en: "A regression report before changing the embedding model." },
    ],
    gallery: { resourceSlugs: ["deepeval", "promptfoo", "owasp-genai-security-project", "prompt-engineering-guide"] },
    alternatives: ["deepeval", "promptfoo", "owasp-genai-security-project"],
    assistantPrompt: {
      pt: "Explica como usar Ragas para avaliar um pipeline RAG e que métricas escolher primeiro.",
      en: "Explain how to use Ragas to evaluate a RAG pipeline and which metrics to choose first.",
    },
  },
  deepeval: {
    slug: "deepeval",
    role: {
      pt: "Framework de testes para aplicações LLM, com métricas, casos de teste, relatórios e integração em CI.",
      en: "A testing framework for LLM applications, with metrics, test cases, reports and CI integration.",
    },
    standsOut: [
      { pt: "Testes unitários para LLM com asserções e métricas configuráveis.", en: "LLM unit tests with assertions and configurable metrics." },
      { pt: "Relatórios locais e integração com pipelines de CI.", en: "Local reports and integration with CI pipelines." },
      { pt: "Open source sob Apache-2.0; a plataforma cloud é opcional e paga.", en: "Open source under Apache-2.0; the cloud platform is optional and paid." },
    ],
    whenUse: {
      pt: "Quando queres transformar critérios de qualidade de um assistente em testes que correm em cada alteração.",
      en: "When you want to turn assistant quality criteria into tests that run on every change.",
    },
    whenOther: [
      { text: { pt: "Para métricas específicas de RAG, vê Ragas.", en: "For RAG-specific metrics, see Ragas." }, slug: "ragas" },
      { text: { pt: "Para red teaming e comparação de prompts, vê Promptfoo.", en: "For red teaming and prompt comparison, see Promptfoo." }, slug: "promptfoo" },
    ],
    projects: [
      { pt: "Testes de regressão de um classificador de tickets com critérios de relevância e tom.", en: "Regression tests for a ticket classifier with relevance and tone criteria." },
      { pt: "Relatório de regressão de respostas num pipeline de CI.", en: "Answer regression report in a CI pipeline." },
    ],
    gallery: { resourceSlugs: ["ragas", "promptfoo", "owasp-genai-security-project", "prompt-engineering-guide"] },
    alternatives: ["ragas", "promptfoo", "owasp-genai-security-project"],
    assistantPrompt: {
      pt: "Explica como começar a testar um assistente com DeepEval e que métricas usar primeiro.",
      en: "Explain how to start testing an assistant with DeepEval and which metrics to use first.",
    },
  },
};

export function platformDossierFor(slug: string): PlatformDossier | undefined {
  return PLATFORM_DOSSIERS[slug];
}

export const PLATFORM_DOSSIER_SLUGS = Object.keys(PLATFORM_DOSSIERS);
