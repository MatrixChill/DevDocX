/**
 * Signature Lab — twelve advanced demonstrations, built for this project.
 *
 * Nothing here is a screenshot or a link: every entry names a component that
 * this repository renders, and every parameter is read by that component. The
 * sources listed per entry are the techniques and libraries that informed the
 * work; the implementation is original and the licence of each source stays
 * with its author.
 *
 * One value object feeds the stage, the saved preset, the JSON export and the
 * generated prompt, so the four can never disagree.
 */

export type SignatureValue = string | number;
export type SignatureValues = Record<string, SignatureValue>;

export type SignatureCategory =
  | "orb"
  | "particles"
  | "type"
  | "material"
  | "transition"
  | "interaction"
  | "procedural"
  | "cinematic";

export type SignaturePaletteOption = {
  id: string;
  pt: string;
  en: string;
  /** [primary, secondary, stage background] */
  colors: [string, string, string];
  ink: string;
};

type SignatureParamBase = {
  key: string;
  pt: string;
  en: string;
  /** The control only applies when another value matches. */
  when?: { key: string; equals: string };
};

export type SignatureRangeParam = SignatureParamBase & {
  kind: "range";
  min: number;
  max: number;
  step: number;
  unit?: string;
};

export type SignatureSelectParam = SignatureParamBase & {
  kind: "select";
  options: { value: string; pt: string; en: string }[];
};

export type SignatureTextParam = SignatureParamBase & {
  kind: "text";
  maxLength: number;
  placeholderPt?: string;
  placeholderEn?: string;
};

export type SignaturePaletteParam = SignatureParamBase & {
  kind: "palette";
  options: SignaturePaletteOption[];
};

export type SignatureParam =
  | SignatureRangeParam
  | SignatureSelectParam
  | SignatureTextParam
  | SignaturePaletteParam;

export type SignaturePreset = {
  id: string;
  pt: string;
  en: string;
  values: SignatureValues;
};

export type SignatureDemo = {
  id: string;
  namePt: string;
  nameEn: string;
  category: SignatureCategory;
  familyPt: string;
  familyEn: string;
  taglinePt: string;
  taglineEn: string;
  /** What the effect is, for someone who has never opened a shader. */
  plainPt: string;
  plainEn: string;
  useCasesPt: string[];
  useCasesEn: string[];
  impact: "light" | "moderate" | "heavy";
  impactPt: string;
  impactEn: string;
  summaryPt: string;
  summaryEn: string;
  techniquePt: string;
  techniqueEn: string;
  tier: "webgl" | "canvas" | "css";
  /** Real catalogue components that document the technique this demo builds on. */
  componentIds: string[];
  goals: string[];
  tags: string[];
  params: SignatureParam[];
  defaults: SignatureValues;
  presets: SignaturePreset[];
  requirementsPt: string[];
  requirementsEn: string[];
  performancePt: string[];
  performanceEn: string[];
  accessibilityPt: string;
  accessibilityEn: string;
  related: string[];
  /** Real library item used for saving the demo into a collection. */
  libraryItemId: string;
};

export const SIGNATURE_CATEGORIES: { id: SignatureCategory; pt: string; en: string }[] = [
  { id: "orb", pt: "Orbes", en: "Orbs" },
  { id: "particles", pt: "Partículas", en: "Particles" },
  { id: "type", pt: "Tipografia", en: "Typography" },
  { id: "material", pt: "Materiais", en: "Materials" },
  { id: "transition", pt: "Transições", en: "Transitions" },
  { id: "interaction", pt: "Interação", en: "Interaction" },
  { id: "procedural", pt: "Procedural 3D", en: "Procedural 3D" },
  { id: "cinematic", pt: "Motion graphics", en: "Motion graphics" },
];

export const SIGNATURE_GOALS: {
  id: string;
  pt: string;
  en: string;
  keywords: string[];
}[] = [
  {
    id: "animate-letters",
    pt: "Quero animar letras.",
    en: "I want to animate letters.",
    keywords: ["letra", "letras", "texto", "tipografia", "palavra", "palavras", "letter", "letters", "type", "text", "kinetic", "titulo", "title", "frase", "headline"],
  },
  {
    id: "intro",
    pt: "Quero criar uma intro.",
    en: "I want to create an intro.",
    keywords: ["intro", "abertura", "vinheta", "video", "vídeo", "opening", "title", "título", "titulo", "motion", "generico", "genérico", "ident", "capa", "cover"],
  },
  {
    id: "orb",
    pt: "Quero um orb tridimensional.",
    en: "I want a three-dimensional orb.",
    keywords: ["orb", "orbe", "esfera", "sphere", "bola", "globo", "planeta", "orb"],
  },
  {
    id: "video-effects",
    pt: "Quero efeitos para vídeos.",
    en: "I want effects for video.",
    keywords: ["video", "vídeo", "film", "filme", "motion", "cinema", "legenda", "caption", "intro"],
  },
  {
    id: "animated-background",
    pt: "Quero um fundo animado.",
    en: "I want an animated background.",
    keywords: ["fundo", "fundos", "background", "wallpaper", "ambiente", "fluido", "fluid", "particulas", "particles", "tinta", "ink", "textura", "texture"],
  },
  {
    id: "transitions",
    pt: "Quero transições entre páginas.",
    en: "I want transitions between pages.",
    keywords: ["transicao", "transições", "transicoes", "mudar", "pagina", "página", "route", "page", "transition", "navegar"],
  },
  {
    id: "glass",
    pt: "Quero uma interface Liquid Glass.",
    en: "I want a Liquid Glass interface.",
    keywords: ["vidro", "glass", "liquid", "liquido", "líquido", "transparente", "transmission", "refração", "refraction", "material", "prisma", "prism", "cristal", "crystal"],
  },
  {
    id: "pointer",
    pt: "Quero efeitos que acompanhem o rato.",
    en: "I want effects that follow the pointer.",
    keywords: ["rato", "cursor", "mouse", "pointer", "magnetico", "magnético", "magnetic", "seguir", "hover", "interacao", "interação"],
  },
  {
    id: "3d",
    pt: "Quero objetos 3D gerados por código.",
    en: "I want 3D objects generated by code.",
    keywords: ["3d", "objeto", "objetos", "procedural", "codigo", "código", "shader", "webgl", "raymarching", "geometria", "escultura", "sculpture", "forma", "shape"],
  },
  {
    id: "material",
    pt: "Quero explorar materiais e iluminação.",
    en: "I want to explore materials and lighting.",
    keywords: ["material", "materiais", "iluminacao", "iluminação", "lighting", "holografico", "holográfico", "iridescente", "metal", "chrome", "cartao", "cartão", "card", "brilho", "shimmer"],
  },
  {
    id: "cinematic-transition",
    pt: "Quero uma transição cinematográfica.",
    en: "I want a cinematic transition.",
    keywords: ["transicao", "transição", "transition", "cinematografico", "cinematográfico", "cinematic", "tunel", "túnel", "tunnel", "portal", "warp", "entrada", "saida", "saída"],
  },
  {
    id: "logo",
    pt: "Quero animar um logótipo.",
    en: "I want to animate a logo.",
    keywords: ["logotipo", "logotipos", "logo", "logos", "marca", "brand", "monograma", "monogram", "assinatura", "wordmark", "identidade", "identity"],
  },
  {
    id: "portfolio",
    pt: "Quero inspiração para um portfólio.",
    en: "I want inspiration for a portfolio.",
    keywords: ["portfolio", "portfólio", "site pessoal", "inspiracao", "inspiração", "inspiration", "mostrar trabalho", "casos", "estudio", "estúdio", "agencia", "agência"],
  },
];

const P = {
  aurora: { id: "aurora", pt: "Aurora", en: "Aurora", colors: ["#5eead4", "#2563eb", "#061019"], ink: "#ecfeff" },
  ember: { id: "ember", pt: "Brasa", en: "Ember", colors: ["#fb7185", "#f59e0b", "#180a0d"], ink: "#fff7ed" },
  ultraviolet: { id: "ultraviolet", pt: "Ultravioleta", en: "Ultraviolet", colors: ["#a78bfa", "#22d3ee", "#080614"], ink: "#f5f3ff" },
  ice: { id: "ice", pt: "Gelo", en: "Ice", colors: ["#bae6fd", "#38bdf8", "#04121f"], ink: "#f0f9ff" },
} satisfies Record<string, SignaturePaletteOption>;

const STUDIO: SignaturePaletteOption = {
  id: "studio",
  pt: "Estúdio",
  en: "Studio",
  colors: ["#f8fafc", "#93c5fd", "#0b1220"],
  ink: "#0f172a",
};

const NEON: SignaturePaletteOption = {
  id: "neon",
  pt: "Neon",
  en: "Neon",
  colors: ["#f0abfc", "#22d3ee", "#070312"],
  ink: "#fdf4ff",
};

const SUNSET: SignaturePaletteOption = {
  id: "sunset",
  pt: "Poente",
  en: "Sunset",
  colors: ["#fdba74", "#f43f5e", "#170b0d"],
  ink: "#fff7ed",
};

const ALPINE: SignaturePaletteOption = {
  id: "alpine",
  pt: "Alpino",
  en: "Alpine",
  colors: ["#e2e8f0", "#60a5fa", "#0a1422"],
  ink: "#f8fafc",
};

function speed(min = 0.2, max = 2.4, step = 0.05): SignatureParamBase & {
  kind: "range";
  min: number;
  max: number;
  step: number;
  unit: string;
} {
  return { kind: "range", key: "speed", min, max, step, unit: "×", pt: "Velocidade", en: "Speed" };
}

const COLOR_PARAM = (options: SignaturePaletteOption[]): SignaturePaletteParam => ({
  kind: "palette",
  key: "palette",
  pt: "Paleta",
  en: "Palette",
  options,
});

export const SIGNATURE_DEMOS: SignatureDemo[] = [
  {
    id: "fluid-orb",
    namePt: "Fluid Orb",
    nameEn: "Fluid Orb",
    category: "orb",
    familyPt: "Orbes e matéria",
    familyEn: "Orbs and matter",
    taglinePt: "Uma esfera que respira, deforma e reage ao ponteiro.",
    taglineEn: "A sphere that breathes, deforms and reacts to the pointer.",
    plainPt:
      "É uma bola feita de líquido que muda de forma sozinha e reage ao rato. Pensa numa gota de tinta a flutuar: a superfície nunca fica parada.",
    plainEn:
      "It is a ball made of liquid that changes shape on its own and reacts to the pointer. Think of a floating drop of ink: the surface never stands still.",
    useCasesPt: ["Capa de um site criativo", "Fundo para o título de um vídeo", "Ilustração animada numa apresentação"],
    useCasesEn: ["Hero of a creative site", "Backdrop for a video title", "Animated illustration in a deck"],
    impact: "heavy",
    impactPt: "É o efeito mais caro do laboratório: a imagem é calculada pixel a pixel, com dezenas de passos por raio. Em telemóveis desce de resolução automaticamente.",
    impactEn: "It is the most expensive effect in the lab: the image is computed pixel by pixel, with dozens of steps per ray. On phones it lowers its resolution automatically.",
    summaryPt:
      "Uma esfera líquida com superfície orgânica: o corpo deforma-se com ruído 3D, a luz acompanha o cursor e duas cores misturam-se numa película fresnel. Não é uma bola com blur: a silhueta muda de forma a cada instante e a iluminação é calculada por normal.",
    summaryEn:
      "A liquid sphere with an organic surface: the body deforms with 3D noise, the light follows the cursor and two colours blend in a fresnel film. This is not a blurred ball: the silhouette changes shape at every moment and the lighting is computed from the normal.",
    techniquePt:
      "Raymarching de uma SDF esférica deslocada por fBm 3D num fragment shader. A normal vem do gradiente da distância, a luz principal é Blinn-Phong com especular apertado, o rebordo é fresnel e a cor mistura duas paragens com ruído. O ponteiro desloca a luz e inclina a deformação; a resolução adapta-se à qualidade escolhida.",
    techniqueEn:
      "Raymarching of a spherical SDF displaced by 3D fBm in a fragment shader. The normal comes from the distance gradient, the key light is Blinn-Phong with a tight specular, the rim is fresnel and the colour mixes two stops with noise. The pointer moves the light and tilts the deformation; resolution adapts to the chosen quality.",
    tier: "webgl",
    componentIds: ["fluid-orb", "matrix-orb", "blob-cursor"],
    goals: ["orb", "animated-background", "pointer", "3d"],
    tags: ["orb", "raymarching", "noise", "fresnel", "webgl", "pointer"],
    params: [
      COLOR_PARAM([P.aurora!, P.ember!, P.ultraviolet!, P.ice!]),
      speed(0.2, 2.2, 0.05),
      { kind: "range", key: "deform", min: 0, max: 0.55, step: 0.01, pt: "Deformação", en: "Deformation" },
      { kind: "range", key: "intensity", min: 0.4, max: 1.9, step: 0.05, pt: "Intensidade", en: "Intensity" },
      { kind: "range", key: "sensitivity", min: 0, max: 1.5, step: 0.05, pt: "Sensibilidade ao rato", en: "Pointer sensitivity" },
    ],
    defaults: { palette: "aurora", speed: 0.75, deform: 0.26, intensity: 1.15, sensitivity: 0.85 },
    presets: [
      { id: "nebula", pt: "Nebulosa", en: "Nebula", values: { palette: "ultraviolet", speed: 0.55, deform: 0.32, intensity: 1.35, sensitivity: 1 } },
      { id: "lava", pt: "Lava", en: "Lava", values: { palette: "ember", speed: 1.1, deform: 0.4, intensity: 1.5, sensitivity: 0.7 } },
      { id: "glacier", pt: "Glaciar", en: "Glacier", values: { palette: "ice", speed: 0.4, deform: 0.18, intensity: 0.95, sensitivity: 0.45 } },
      { id: "lagoon", pt: "Lagoa", en: "Lagoon", values: { palette: "aurora", speed: 0.85, deform: 0.26, intensity: 1.15, sensitivity: 0.85 } },
    ],
    requirementsPt: [
      "WebGL 1 com precisão média; sem contexto, a demonstração mostra um gradiente estático com o mesmo texto alternativo.",
      "Um único contexto por instância; a comparação A/B cria dois e liberta-os ao fechar.",
    ],
    requirementsEn: [
      "WebGL 1 at medium precision; without a context the demo shows a static gradient with the same alternative text.",
      "One context per instance; A/B comparison creates two and releases them when closed.",
    ],
    performancePt: [
      "O custo é resolução × passos de raymarching: em qualidade reduzida a resolução desce antes de o shader mudar.",
      "Pausa quando a aba está oculta e quando o palco sai do ecrã; movimento reduzido desenha um único frame.",
    ],
    performanceEn: [
      "Cost is resolution × raymarching steps: at reduced quality the resolution drops before the shader changes.",
      "Pauses when the tab is hidden and when the stage leaves the screen; reduced motion draws a single frame.",
    ],
    accessibilityPt:
      "O canvas é decorativo e aria-hidden. A descrição textual e os controlos ficam fora do canvas; nenhuma informação depende da cor ou do movimento.",
    accessibilityEn:
      "The canvas is decorative and aria-hidden. The text description and controls sit outside the canvas; no information depends on colour or motion.",
    related: ["glass-orb", "procedural-3d"],
    libraryItemId: "component-fluid-orb",
  },
  {
    id: "glass-orb",
    namePt: "Glass Orb",
    nameEn: "Glass Orb",
    category: "orb",
    familyPt: "Vidro e refração",
    familyEn: "Glass and refraction",
    taglinePt: "Uma lente esférica com transmissão, dispersão e ambiente próprio.",
    taglineEn: "A spherical lens with transmission, dispersion and its own environment.",
    plainPt:
      "Uma esfera de vidro que deixa ver através dela e separa a luz em cores, como um prisma. O fundo também muda com o ambiente que escolheres.",
    plainEn:
      "A glass sphere you can see through that splits light into colours, like a prism. The background also changes with the environment you pick.",
    useCasesPt: ["Mostrar um material de vidro num portfólio", "Ícone 3D para uma marca", "Cena de produto para vídeo"],
    useCasesEn: ["Show a glass material in a portfolio", "A 3D icon for a brand", "A product scene for video"],
    impact: "heavy",
    impactPt: "Cada pixel faz três leituras do ambiente (uma por canal de cor). É pesado, mas a resolução adapta-se antes de o movimento parar.",
    impactEn: "Every pixel reads the environment three times (one per colour channel). It is heavy, but resolution adapts before motion stops.",
    summaryPt:
      "Uma esfera de vidro real: a luz entra, desvia-se, atravessa o corpo e sai com as três cores ligeiramente separadas. O ambiente pode mudar entre estúdio, neon, poente e alpino, e a superfície responde com reflexos e um brilho especular que não existe numa imagem estática.",
    summaryEn:
      "A real glass sphere: light enters, bends, crosses the body and leaves with the three channels slightly separated. The environment can switch between studio, neon, sunset and alpine, and the surface responds with reflections and a specular highlight that a static image cannot fake.",
    techniquePt:
      "Raymarching de uma esfera com refração em duas interfaces (ar→vidro→ar), dispersão por três índices de refração amostrados por canal, ambiente procedural com softboxes e chão, reflexão fresnel e rugosidade que perturba a normal. O ponteiro move a luz e inclina ligeiramente o ambiente.",
    techniqueEn:
      "Raymarching a sphere with two refraction interfaces (air→glass→air), dispersion through three indices of refraction sampled per channel, a procedural environment with softboxes and a floor, fresnel reflection and roughness that perturbs the normal. The pointer moves the light and tilts the environment slightly.",
    tier: "webgl",
    componentIds: ["lens", "fluid-orb", "ripple-distortion"],
    goals: ["orb", "glass", "material", "3d", "pointer"],
    tags: ["glass", "refraction", "dispersion", "transmission", "environment", "webgl"],
    params: [
      COLOR_PARAM([STUDIO, NEON, SUNSET, ALPINE]),
      speed(0.05, 1.4, 0.05),
      { kind: "range", key: "dispersion", min: 0, max: 0.09, step: 0.002, pt: "Dispersão", en: "Dispersion" },
      { kind: "range", key: "roughness", min: 0, max: 0.6, step: 0.02, pt: "Rugosidade", en: "Roughness" },
      { kind: "range", key: "light", min: 0.4, max: 1.9, step: 0.05, pt: "Luz", en: "Light" },
    ],
    defaults: { palette: "studio", speed: 0.35, dispersion: 0.03, roughness: 0.04, light: 1.15 },
    presets: [
      { id: "showroom", pt: "Showroom", en: "Showroom", values: { palette: "studio", speed: 0.25, dispersion: 0.022, roughness: 0.02, light: 1.3 } },
      { id: "night-club", pt: "Clube", en: "Night club", values: { palette: "neon", speed: 0.55, dispersion: 0.06, roughness: 0.06, light: 1.5 } },
      { id: "frosted", pt: "Fosco", en: "Frosted", values: { palette: "alpine", speed: 0.2, dispersion: 0.012, roughness: 0.34, light: 1.05 } },
      { id: "golden-hour", pt: "Hora dourada", en: "Golden hour", values: { palette: "sunset", speed: 0.3, dispersion: 0.045, roughness: 0.08, light: 1.6 } },
    ],
    requirementsPt: [
      "WebGL 1; o ambiente é desenhado no shader, sem imagens externas nem pedidos de rede.",
      "A refração é uma aproximação de duas interfaces, não um render fisicamente correto com path tracing.",
    ],
    requirementsEn: [
      "WebGL 1; the environment is drawn in the shader, with no external images or network requests.",
      "Refraction is a two-interface approximation, not a physically correct path-traced render.",
    ],
    performancePt: [
      "Três amostras do ambiente por pixel (uma por canal) é o custo principal; a qualidade reduzida baixa a resolução e os passos.",
      "O contexto perde-se no unmount e a animação pára fora do ecrã.",
    ],
    performanceEn: [
      "Three environment samples per pixel (one per channel) is the main cost; reduced quality lowers resolution and steps.",
      "The context is lost on unmount and the animation stops off-screen.",
    ],
    accessibilityPt:
      "O resultado é decorativo; o ambiente escolhido e os parâmetros têm nomes textuais. Não há texto pequeno dentro do canvas.",
    accessibilityEn:
      "The result is decorative; the chosen environment and parameters have textual names. There is no small text inside the canvas.",
    related: ["fluid-orb", "holo-material"],
    libraryItemId: "effect-liquid-glass",
  },
  {
    id: "particle-morph",
    namePt: "Particle Morph",
    nameEn: "Particle Morph",
    category: "particles",
    familyPt: "Partículas",
    familyEn: "Particles",
    taglinePt: "Milhares de pontos que se transformam entre palavras e formas.",
    taglineEn: "Thousands of points morphing between words and shapes.",
    plainPt:
      "Milhares de pontos juntam-se para formar uma palavra ou uma forma e depois viajam para a seguinte. Podes escrever o texto que quiseres.",
    plainEn:
      "Thousands of dots gather into a word or a shape and then travel to the next one. You can type whatever text you want.",
    useCasesPt: ["Wordmark animado", "Intro com o nome do projeto", "Transição entre duas mensagens"],
    useCasesEn: ["Animated wordmark", "Intro with the project name", "A transition between two messages"],
    impact: "moderate",
    impactPt: "O custo cresce com o número de partículas e com o tamanho do palco. Acima de 1600 pontos o perfil automático reduz a contagem.",
    impactEn: "Cost grows with particle count and stage size. Above 1600 points the automatic profile lowers the count.",
    summaryPt:
      "As partículas não desaparecem e reaparecem: cada uma viaja da posição antiga para a nova, com mola, e a palavra ou forma seguinte emerge do movimento. O ponteiro empurra ou atrai as partículas, e o texto pode ser editado no próprio palco.",
    summaryEn:
      "Particles do not vanish and reappear: each one travels from its old position to the new one with a spring, and the next word or shape emerges from the movement. The pointer pushes or pulls the particles, and the text can be edited on the stage itself.",
    techniquePt:
      "O texto é desenhado num buffer fora do ecrã e os pixéis com alpha são amostrados em alvos. Cada partícula guarda posição, velocidade e alvo; uma mola crítica amortecida interpola entre formas e a repulsão/atração é radial. Canvas 2D com blending aditivo e dois tons da paleta.",
    techniqueEn:
      "The text is drawn into an offscreen buffer and pixels with alpha become targets. Each particle keeps position, velocity and target; a damped spring interpolates between shapes and the push/pull force is radial. Canvas 2D with additive blending and two palette tones.",
    tier: "canvas",
    componentIds: ["split-text", "particles", "decrypted-text"],
    goals: ["animate-letters", "particles", "animated-background", "pointer"],
    tags: ["particles", "text", "morph", "spring", "canvas", "pointer"],
    params: [
      COLOR_PARAM([P.aurora!, P.ember!, P.ultraviolet!, P.ice!]),
      { kind: "select", key: "form", pt: "Forma", en: "Shape", options: [
        { value: "text", pt: "Texto", en: "Text" },
        { value: "circle", pt: "Círculo", en: "Circle" },
        { value: "star", pt: "Estrela", en: "Star" },
        { value: "wave", pt: "Onda", en: "Wave" },
      ] },
      { kind: "text", key: "text", maxLength: 12, pt: "Texto", en: "Text", placeholderPt: "DEVDOCX", placeholderEn: "DEVDOCX", when: { key: "form", equals: "text" } },
      { kind: "select", key: "force", pt: "Força do ponteiro", en: "Pointer force", options: [
        { value: "repel", pt: "Repelir", en: "Repel" },
        { value: "attract", pt: "Atrair", en: "Attract" },
        { value: "orbit", pt: "Orbitar", en: "Orbit" },
      ] },
      { kind: "range", key: "count", min: 600, max: 3200, step: 100, pt: "Partículas", en: "Particles" },
      speed(0.4, 2.2, 0.05),
    ],
    defaults: { palette: "aurora", form: "text", text: "DEVDOCX", force: "repel", count: 1800, speed: 1 },
    presets: [
      { id: "wordmark", pt: "Wordmark", en: "Wordmark", values: { palette: "aurora", form: "text", text: "DEVDOCX", force: "repel", count: 2400, speed: 0.9 } },
      { id: "orbit", pt: "Órbita", en: "Orbit", values: { palette: "ultraviolet", form: "circle", text: "DEVDOCX", force: "orbit", count: 2200, speed: 1.15 } },
      { id: "constellation", pt: "Constelação", en: "Constellation", values: { palette: "ice", form: "star", text: "DEVDOCX", force: "attract", count: 1600, speed: 0.8 } },
      { id: "signal", pt: "Sinal", en: "Signal", values: { palette: "ember", form: "wave", text: "DEVDOCX", force: "repel", count: 2800, speed: 1.3 } },
    ],
    requirementsPt: [
      "Canvas 2D e um buffer fora do ecrã do tamanho do palco.",
      "O texto completo continua no DOM como nome acessível; o canvas não é a única fonte.",
    ],
    requirementsEn: [
      "Canvas 2D and an offscreen buffer the size of the stage.",
      "The full text remains in the DOM as the accessible name; the canvas is not the only source.",
    ],
    performancePt: [
      "O custo é partículas × frame: 3200 é o teto e a amostragem aumenta o passo quando a contagem é alta.",
      "A cor é relida em intervalos, não a cada frame; o loop pára fora do ecrã e com a aba oculta.",
    ],
    performanceEn: [
      "Cost is particles × frame: 3200 is the ceiling and sampling increases its step at high counts.",
      "Colour is re-read at intervals, not every frame; the loop stops off-screen and when the tab is hidden.",
    ],
    accessibilityPt:
      "O texto digitado é o nome acessível do palco e aparece também na legenda. Com movimento reduzido, as partículas são desenhadas nos alvos sem animação.",
    accessibilityEn:
      "The typed text is the stage's accessible name and also appears in the caption. With reduced motion, particles are drawn at their targets without animation.",
    related: ["kinetic-type", "cinematic"],
    libraryItemId: "effect-particle-text",
  },
  {
    id: "interactive-fluid",
    namePt: "Interactive Fluid",
    nameEn: "Interactive Fluid",
    category: "particles",
    familyPt: "Campos e fluidos",
    familyEn: "Fields and fluids",
    taglinePt: "Tinta luminosa que corre num campo de fluido e se desfaz no rasto do rato.",
    taglineEn: "Luminous ink running through a fluid field and dissolving in the pointer's wake.",
    plainPt:
      "É tinta que fica no ecrã e se arrasta em vez de desaparecer. O rato abre um redemoinho e as cores misturam-se.",
    plainEn:
      "It is ink that stays on screen and smears instead of vanishing. The pointer opens a vortex and the colours mix.",
    useCasesPt: ["Fundo de uma landing page", "Capa de álbum ou de vídeo", "Ecrã de espera que reage ao toque"],
    useCasesEn: ["Landing-page background", "Album or video cover", "A waiting screen that reacts to touch"],
    impact: "moderate",
    impactPt: "O rasto obriga a desenhar e desvanecer um buffer do tamanho do palco. A densidade e a dissipação são os primeiros travões.",
    impactEn: "The trail requires drawing and fading a buffer the size of the stage. Density and dissipation are the first brakes.",
    summaryPt:
      "Um campo de fluxo com rasto persistente: as partículas não são pontos, são tinta que fica no ecrã e se dissipa devagar. O ponteiro injeta um vórtice, as cores misturam-se por adição e a imagem nunca se repete exatamente.",
    summaryEn:
      "A flow field with a persistent trail: the particles are not dots, they are ink that stays on screen and dissolves slowly. The pointer injects a vortex, colours mix additively and the image never repeats exactly.",
    techniquePt:
      "Milhares de partículas seguem o rotacional de um campo de ruído (curl noise) em vez de um seno simples. Cada frame desenha um segmento curto entre a posição anterior e a atual num buffer persistente que é desvanecido com alpha; o ponteiro acrescenta um vórtice radial e o palco lê a dissipação escolhida.",
    techniqueEn:
      "Thousands of particles follow the curl of a noise field (curl noise) rather than a simple sine. Each frame draws a short segment between the previous and current position into a persistent buffer faded with alpha; the pointer adds a radial vortex and the stage reads the chosen dissipation.",
    tier: "canvas",
    componentIds: ["fluid-orb", "particles", "blob-cursor"],
    goals: ["animated-background", "pointer", "video-effects", "particles"],
    tags: ["fluid", "curl-noise", "ink", "trails", "canvas", "pointer"],
    params: [
      COLOR_PARAM([P.aurora!, P.ember!, P.ultraviolet!, P.ice!]),
      { kind: "range", key: "intensity", min: 0.2, max: 1.8, step: 0.05, pt: "Intensidade", en: "Intensity" },
      { kind: "range", key: "dissipation", min: 0.01, max: 0.2, step: 0.005, pt: "Dissipação", en: "Dissipation" },
      speed(0.2, 2.4, 0.05),
      { kind: "range", key: "density", min: 500, max: 2600, step: 100, pt: "Densidade", en: "Density" },
      { kind: "range", key: "swirl", min: 0, max: 6, step: 0.1, pt: "Turbulência", en: "Swirl" },
    ],
    defaults: { palette: "aurora", intensity: 0.9, dissipation: 0.045, speed: 1, density: 1500, swirl: 2.4 },
    presets: [
      { id: "ink", pt: "Tinta", en: "Ink", values: { palette: "aurora", intensity: 1.1, dissipation: 0.03, speed: 0.9, density: 1900, swirl: 2.2 } },
      { id: "plasma", pt: "Plasma", en: "Plasma", values: { palette: "ember", intensity: 1.4, dissipation: 0.07, speed: 1.4, density: 2200, swirl: 3.6 } },
      { id: "smoke", pt: "Fumo", en: "Smoke", values: { palette: "ice", intensity: 0.6, dissipation: 0.02, speed: 0.6, density: 1200, swirl: 1.4 } },
      { id: "neon-rain", pt: "Chuva neon", en: "Neon rain", values: { palette: "ultraviolet", intensity: 1.2, dissipation: 0.09, speed: 1.7, density: 2400, swirl: 4.2 } },
    ],
    requirementsPt: [
      "Canvas 2D com um buffer persistente à resolução do palco (não multiplicado pelo DPR).",
      "O rasto depende de desvanecer o buffer; sem canvas não há demonstração, apenas um fundo estático.",
    ],
    requirementsEn: [
      "Canvas 2D with a persistent buffer at stage resolution (not multiplied by DPR).",
      "The trail depends on fading the buffer; without canvas there is only a static background.",
    ],
    performancePt: [
      "O custo é densidade × frame mais o desvanecimento de um buffer grande; densidade e dissipação são os primeiros travões.",
      "O buffer é recriado no resize e o loop pára fora do ecrã.",
    ],
    performanceEn: [
      "Cost is density × frame plus fading a large buffer; density and dissipation are the first brakes.",
      "The buffer is recreated on resize and the loop stops off-screen.",
    ],
    accessibilityPt:
      "Puramente decorativo e aria-hidden; a cor não é o único sinal de nada. Com movimento reduzido, desenha uma única composição estática.",
    accessibilityEn:
      "Purely decorative and aria-hidden; colour is not the only signal for anything. With reduced motion it draws a single static composition.",
    related: ["fluid-orb", "particle-morph"],
    libraryItemId: "effect-flow-field",
  },
  {
    id: "kinetic-type",
    namePt: "Kinetic Typography",
    nameEn: "Kinetic Typography",
    category: "type",
    familyPt: "Tipografia",
    familyEn: "Typography",
    taglinePt: "Letras com profundidade, máscaras e elasticidade real.",
    taglineEn: "Letters with depth, masks and real elasticity.",
    plainPt:
      "As letras de uma palavra movem-se individualmente: inclinam, saltam ou aparecem por trás de uma máscara. O texto é editável.",
    plainEn:
      "The letters of a word move individually: they tilt, bounce or appear from behind a mask. The text is editable.",
    useCasesPt: ["Título de um vídeo", "Hero de uma página editorial", "Anúncio com uma frase curta"],
    useCasesEn: ["Video title", "Hero of an editorial page", "A short-line ad"],
    impact: "light",
    impactPt: "Só transforma e opacidade em elementos já montados. Funciona bem mesmo em equipamentos antigos.",
    impactEn: "Only transforms and opacity on mounted elements. It runs well even on old machines.",
    summaryPt:
      "Quatro comportamentos distintos para a mesma palavra: profundidade que segue o ponteiro, elasticidade por letra, uma máscara que revela o texto e uma onda que atravessa a linha. O texto é editável e a tipografia muda de peso sem perder a leitura.",
    summaryEn:
      "Four distinct behaviours for the same word: depth that follows the pointer, per-letter elasticity, a mask that reveals the text and a wave that crosses the line. The text is editable and the typeface changes weight without losing readability.",
    techniquePt:
      "Cada letra é um span com transform 3D próprio. Um único rAF calcula molas por letra (posição, velocidade) e escreve translate/rotate/scale diretamente no estilo, sem re-render do React. As máscaras usam clip-path por linha; a onda usa fase por índice. O palco lê a velocidade e a intensidade.",
    techniqueEn:
      "Each letter is a span with its own 3D transform. A single rAF computes per-letter springs (position, velocity) and writes translate/rotate/scale directly to style, without a React re-render. Masks use per-line clip-path; the wave uses a phase per index. The stage reads speed and intensity.",
    tier: "css",
    componentIds: ["split-text", "gravity-letters", "blur-text"],
    goals: ["animate-letters", "intro", "video-effects"],
    tags: ["typography", "letters", "spring", "mask", "depth", "3d"],
    params: [
      COLOR_PARAM([P.aurora!, P.ember!, P.ultraviolet!, P.ice!]),
      { kind: "text", key: "text", maxLength: 22, pt: "Texto", en: "Text", placeholderPt: "MOVIMENTO", placeholderEn: "MOVEMENT" },
      { kind: "select", key: "mode", pt: "Comportamento", en: "Behaviour", options: [
        { value: "depth", pt: "Profundidade", en: "Depth" },
        { value: "elastic", pt: "Elasticidade", en: "Elasticity" },
        { value: "mask", pt: "Máscara", en: "Mask" },
        { value: "wave", pt: "Onda", en: "Wave" },
      ] },
      { kind: "select", key: "weight", pt: "Peso", en: "Weight", options: [
        { value: "400", pt: "Regular", en: "Regular" },
        { value: "700", pt: "Negrito", en: "Bold" },
        { value: "900", pt: "Extra", en: "Heavy" },
      ] },
      speed(0.3, 2.6, 0.05),
      { kind: "range", key: "intensity", min: 0.3, max: 1.8, step: 0.05, pt: "Intensidade", en: "Intensity" },
    ],
    defaults: { palette: "aurora", text: "MOVIMENTO", mode: "depth", weight: "900", speed: 0.9, intensity: 1 },
    presets: [
      { id: "editorial", pt: "Editorial", en: "Editorial", values: { palette: "ice", text: "MOVIMENTO", mode: "mask", weight: "900", speed: 0.7, intensity: 0.9 } },
      { id: "arcade", pt: "Arcade", en: "Arcade", values: { palette: "ember", text: "PLAY", mode: "elastic", weight: "900", speed: 1.4, intensity: 1.3 } },
      { id: "cinema", pt: "Cinema", en: "Cinema", values: { palette: "ultraviolet", text: "PRÓXIMO CAPÍTULO", mode: "wave", weight: "700", speed: 0.6, intensity: 1.1 } },
      { id: "spatial", pt: "Espacial", en: "Spatial", values: { palette: "aurora", text: "PROFUNDIDADE", mode: "depth", weight: "900", speed: 0.85, intensity: 1.2 } },
    ],
    requirementsPt: [
      "CSS transforms 3D com perspective; sem suporte, as letras mantêm-se legíveis e estáticas.",
      "A fonte é a do sistema: não há download de tipografia nem licença de fonte a gerir.",
    ],
    requirementsEn: [
      "3D CSS transforms with perspective; without support, letters remain readable and static.",
      "The typeface is the system font: no font download and no font licence to manage.",
    ],
    performancePt: [
      "Só transform e opacity; o rAF escreve estilos em nós já montados e não provoca layout.",
      "Movimento reduzido desliga as molas e mostra a composição final.",
    ],
    performanceEn: [
      "Only transform and opacity; the rAF writes styles to mounted nodes and does not trigger layout.",
      "Reduced motion disables the springs and shows the final composition.",
    ],
    accessibilityPt:
      "A palavra completa existe num aria-label e as letras animadas são aria-hidden. O texto editável tem label; a máscara nunca esconde o texto para leitores de ecrã.",
    accessibilityEn:
      "The full word exists in an aria-label and the animated letters are aria-hidden. The editable text has a label; the mask never hides the text from screen readers.",
    related: ["particle-morph", "cinematic"],
    libraryItemId: "effect-kinetic-type",
  },
  {
    id: "holo-material",
    namePt: "Holographic Material",
    nameEn: "Holographic Material",
    category: "material",
    familyPt: "Materiais",
    familyEn: "Materials",
    taglinePt: "Uma superfície que muda de cor com o ângulo, como folha iridescente.",
    taglineEn: "A surface that changes colour with the angle, like iridescent foil.",
    plainPt:
      "Uma placa que muda de cor conforme o ângulo, como uma folha holográfica. A cor não está pintada: é calculada.",
    plainEn:
      "A slab that changes colour with the angle, like holographic foil. The colour is not painted on: it is computed.",
    useCasesPt: ["Cartão de produto digital", "Capa de um lançamento", "Elemento de destaque numa apresentação"],
    useCasesEn: ["Digital product card", "Launch cover", "A highlight element in a deck"],
    impact: "heavy",
    impactPt: "Raymarching com iluminação e película fina. É pesado; o perfil alto e o ultra são os únicos que mantêm a resolução cheia.",
    impactEn: "Raymarching with lighting and a thin film. It is heavy; only high and ultra keep full resolution.",
    summaryPt:
      "Uma placa flutuante com película fina: o espectro não está pintado, é calculado pela espessura e pelo ângulo de visão. O material pode ser folha, pérola ou cromado, e a luz atravessa a superfície em faixas anisotrópicas.",
    summaryEn:
      "A floating slab with a thin film: the spectrum is not painted on, it is computed from thickness and viewing angle. The material can be foil, pearl or chrome, and light crosses the surface in anisotropic bands.",
    techniquePt:
      "Raymarching de uma caixa arredondada com deslocamento suave, normal por gradiente e iluminação de estúdio. A iridescência aproxima interferência de película fina com cossenos do ângulo e da espessura; o especular é anisotrópico e o ponteiro inclina o objeto e a luz.",
    techniqueEn:
      "Raymarching a rounded box with soft displacement, normal from the gradient and studio lighting. Iridescence approximates thin-film interference with cosines of angle and thickness; the specular is anisotropic and the pointer tilts the object and the light.",
    tier: "webgl",
    componentIds: ["3d-card", "magic-card", "fluid-orb"],
    goals: ["material", "3d", "glass", "pointer", "intro"],
    tags: ["holographic", "iridescence", "thin-film", "material", "webgl", "lighting"],
    params: [
      COLOR_PARAM([P.aurora!, P.ultraviolet!, P.ember!, P.ice!]),
      { kind: "select", key: "material", pt: "Material", en: "Material", options: [
        { value: "foil", pt: "Folha", en: "Foil" },
        { value: "pearl", pt: "Pérola", en: "Pearl" },
        { value: "chrome", pt: "Cromado", en: "Chrome" },
      ] },
      { kind: "range", key: "iridescence", min: 0, max: 1.8, step: 0.05, pt: "Iridescência", en: "Iridescence" },
      { kind: "range", key: "light", min: 0.4, max: 1.9, step: 0.05, pt: "Luz", en: "Light" },
      speed(0.1, 1.8, 0.05),
      { kind: "range", key: "tilt", min: 0, max: 1.4, step: 0.05, pt: "Inclinação", en: "Tilt" },
    ],
    defaults: { palette: "ultraviolet", material: "foil", iridescence: 1, light: 1.2, speed: 0.45, tilt: 0.8 },
    presets: [
      { id: "hologram", pt: "Holograma", en: "Hologram", values: { palette: "ultraviolet", material: "foil", iridescence: 1.35, light: 1.25, speed: 0.55, tilt: 1 } },
      { id: "mother-of-pearl", pt: "Madrepérola", en: "Mother of pearl", values: { palette: "ice", material: "pearl", iridescence: 0.7, light: 1.1, speed: 0.25, tilt: 0.55 } },
      { id: "liquid-chrome", pt: "Crómio líquido", en: "Liquid chrome", values: { palette: "aurora", material: "chrome", iridescence: 0.25, light: 1.65, speed: 0.35, tilt: 0.9 } },
      { id: "gold-foil", pt: "Folha dourada", en: "Gold foil", values: { palette: "ember", material: "foil", iridescence: 1.1, light: 1.5, speed: 0.4, tilt: 0.7 } },
    ],
    requirementsPt: [
      "WebGL 1; a placa é geometria de shader, não um modelo 3D descarregado.",
      "A iridescência é uma aproximação artística de película fina, não um modelo espectral medido.",
    ],
    requirementsEn: [
      "WebGL 1; the slab is shader geometry, not a downloaded 3D model.",
      "Iridescence is an artistic thin-film approximation, not a measured spectral model.",
    ],
    performancePt: [
      "Passos de raymarching e resolução são os custos; a qualidade reduzida corta ambos.",
      "Pausa fora do ecrã e liberta o contexto no unmount.",
    ],
    performanceEn: [
      "Raymarching steps and resolution are the costs; reduced quality cuts both.",
      "Pauses off-screen and releases the context on unmount.",
    ],
    accessibilityPt:
      "A placa é decorativa e aria-hidden; os nomes dos materiais e os valores dos controlos são textuais.",
    accessibilityEn:
      "The slab is decorative and aria-hidden; material names and control values are textual.",
    related: ["glass-orb", "fluid-orb", "procedural-3d"],
    libraryItemId: "effect-holographic-card",
  },
  {
    id: "page-transition",
    namePt: "Advanced Page Transition",
    nameEn: "Advanced Page Transition",
    category: "transition",
    familyPt: "Transições",
    familyEn: "Transitions",
    taglinePt: "Dois layouts completos que se transformam com máscara, partículas ou profundidade.",
    taglineEn: "Two complete layouts transforming through a mask, particles or depth.",
    plainPt:
      "São duas páginas reais que se transformam uma na outra com uma máscara, partículas ou profundidade. Não é só um fade.",
    plainEn:
      "Two real pages transform into each other through a mask, particles or depth. It is not just a fade.",
    useCasesPt: ["Navegação entre páginas de um portfólio", "Entrada de um produto", "Transição entre dois planos de vídeo"],
    useCasesEn: ["Navigation between portfolio pages", "Product entry", "A transition between two video shots"],
    impact: "light",
    impactPt: "A máscara e as transforms compõem sem repintar as páginas. Só o modo de partículas desenha um canvas, e apenas durante a transição.",
    impactEn: "The mask and transforms composite without repainting the pages. Only particle mode draws a canvas, and only during the transition.",
    summaryPt:
      "Não é uma caixa a mudar de opacidade. São dois layouts reais — uma página editorial e uma página de produto — e três formas de os ligar: uma máscara com bordo luminoso, uma queima de partículas ou uma continuidade espacial em perspetiva.",
    summaryEn:
      "This is not a box changing opacity. It is two real layouts — an editorial page and a product page — and three ways to connect them: a mask with a luminous edge, a particle burn or a spatial perspective continuity.",
    techniquePt:
      "Dois layouts em DOM, sobrepostos. A máscara usa clip-path animado por um progresso calculado em rAF; as partículas são um canvas com uma banda de ignição determinística e o modo espacial combina rotateY, translateZ e um blur curto. A duração, a direção e o easing alimentam diretamente a animação e o prompt.",
    techniqueEn:
      "Two DOM layouts, stacked. The mask uses clip-path animated by progress computed in rAF; particles are a canvas with a deterministic ignition band and the spatial mode combines rotateY, translateZ and a short blur. Duration, direction and easing feed the animation and the prompt directly.",
    tier: "css",
    componentIds: ["codrops-page-transitions", "codrops-scroll-layout", "animated-content"],
    goals: ["transitions", "intro", "video-effects"],
    tags: ["transition", "mask", "particles", "spatial", "layouts", "easing"],
    params: [
      COLOR_PARAM([P.aurora!, P.ember!, P.ultraviolet!, P.ice!]),
      { kind: "select", key: "mode", pt: "Modo", en: "Mode", options: [
        { value: "mask", pt: "Máscara", en: "Mask" },
        { value: "particles", pt: "Partículas", en: "Particles" },
        { value: "spatial", pt: "Espacial", en: "Spatial" },
      ] },
      { kind: "range", key: "duration", min: 400, max: 1600, step: 50, unit: " ms", pt: "Duração", en: "Duration" },
      { kind: "select", key: "direction", pt: "Direção", en: "Direction", options: [
        { value: "left", pt: "Esquerda", en: "Left" },
        { value: "right", pt: "Direita", en: "Right" },
        { value: "up", pt: "Cima", en: "Up" },
        { value: "down", pt: "Baixo", en: "Down" },
      ] },
      { kind: "select", key: "easing", pt: "Easing", en: "Easing", options: [
        { value: "smooth", pt: "Suave", en: "Smooth" },
        { value: "snap", pt: "Rápido", en: "Snap" },
        { value: "linear", pt: "Linear", en: "Linear" },
      ] },
    ],
    defaults: { palette: "aurora", mode: "mask", duration: 900, direction: "left", easing: "smooth" },
    presets: [
      { id: "reveal", pt: "Revelação", en: "Reveal", values: { palette: "aurora", mode: "mask", duration: 900, direction: "left", easing: "smooth" } },
      { id: "burn", pt: "Queima", en: "Burn", values: { palette: "ember", mode: "particles", duration: 1200, direction: "up", easing: "snap" } },
      { id: "portal", pt: "Portal", en: "Portal", values: { palette: "ultraviolet", mode: "spatial", duration: 1100, direction: "right", easing: "smooth" } },
      { id: "curtain", pt: "Cortina", en: "Curtain", values: { palette: "ice", mode: "mask", duration: 700, direction: "down", easing: "linear" } },
    ],
    requirementsPt: [
      "clip-path, transform 3D e canvas 2D; os três modos degradam para uma troca instantânea em movimento reduzido.",
      "Os dois layouts são reais e têm conteúdo legível; a transição nunca é o único conteúdo do palco.",
    ],
    requirementsEn: [
      "clip-path, 3D transforms and canvas 2D; all three modes degrade to an instant swap under reduced motion.",
      "Both layouts are real and have readable content; the transition is never the only content on stage.",
    ],
    performancePt: [
      "A máscara compõe sem repintar os layouts; o modo de partículas desenha um canvas durante a transição e pára depois.",
      "A duração máxima é 1,6 s e uma transição nunca corre duas vezes em paralelo.",
    ],
    performanceEn: [
      "The mask composites without repainting the layouts; particle mode draws a canvas during the transition and stops afterwards.",
      "Maximum duration is 1.6 s and two transitions never run in parallel.",
    ],
    accessibilityPt:
      "Os dois layouts têm texto real e focagem por teclado. Com reduced-motion a troca é instantânea; a transição não anuncia nada e não bloqueia a interação.",
    accessibilityEn:
      "Both layouts have real text and keyboard focus. With reduced-motion the swap is instant; the transition announces nothing and does not block interaction.",
    related: ["kinetic-type", "cinematic"],
    libraryItemId: "effect-transitions",
  },
  {
    id: "magnetic-interface",
    namePt: "Magnetic Interface",
    nameEn: "Magnetic Interface",
    category: "interaction",
    familyPt: "Interação",
    familyEn: "Interaction",
    taglinePt: "Botões e cartões com atração, reflexo e regresso estável.",
    taglineEn: "Buttons and cards with attraction, reflection and a stable return.",
    plainPt:
      "Botões e cartões que se aproximam ligeiramente do rato e voltam ao lugar. O clique, o foco e o teclado continuam a funcionar normalmente.",
    plainEn:
      "Buttons and cards lean slightly toward the pointer and return to place. Click, focus and keyboard still work normally.",
    useCasesPt: ["Menu de um site premium", "Cartões de preços", "Barra de ferramentas"],
    useCasesEn: ["Premium site menu", "Pricing cards", "A toolbar"],
    impact: "light",
    impactPt: "Só transform e opacidade na camada visual; as áreas de clique não se movem. Desliga-se em ecrãs táteis.",
    impactEn: "Only transforms and opacity on the visual layer; hit areas do not move. It turns off on touch screens.",
    summaryPt:
      "Uma interface completa que responde ao ponteiro sem mover as áreas de interação: o conteúdo visual inclina e aproxima-se, o reflexo acompanha o cursor e tudo regressa com uma mola. O teclado e o foco continuam a funcionar como numa interface normal.",
    summaryEn:
      "A complete interface that responds to the pointer without moving the hit areas: the visual content tilts and leans closer, the reflection follows the cursor and everything returns on a spring. Keyboard and focus still work as in a normal interface.",
    techniquePt:
      "Um wrapper estável mede o ponteiro e calcula distância ao centro; o visual interior recebe translate, rotate e um gradiente especular posicionado por variáveis CSS. A mola é amortecida em rAF e os botões mantêm o alvo original, o foco visível e o estado aria-pressed.",
    techniqueEn:
      "A stable wrapper measures the pointer and computes the distance to the centre; the inner visual receives translate, rotate and a specular gradient positioned by CSS variables. The spring is damped in rAF and buttons keep the original target, visible focus and aria-pressed state.",
    tier: "css",
    componentIds: ["magnet", "floating-dock", "dock"],
    goals: ["pointer", "glass", "material"],
    tags: ["magnetic", "pointer", "spring", "specular", "interface", "accessibility"],
    params: [
      COLOR_PARAM([P.aurora!, P.ember!, P.ultraviolet!, P.ice!]),
      { kind: "range", key: "strength", min: 0, max: 22, step: 1, unit: " px", pt: "Atração", en: "Attraction" },
      { kind: "range", key: "radius", min: 80, max: 260, step: 10, unit: " px", pt: "Raio", en: "Radius" },
      { kind: "range", key: "smoothing", min: 0.04, max: 0.3, step: 0.01, pt: "Suavização", en: "Smoothing" },
      { kind: "range", key: "tilt", min: 0, max: 12, step: 0.5, unit: "°", pt: "Inclinação", en: "Tilt" },
    ],
    defaults: { palette: "aurora", strength: 12, radius: 170, smoothing: 0.12, tilt: 6 },
    presets: [
      { id: "control", pt: "Controlo", en: "Control", values: { palette: "aurora", strength: 12, radius: 170, smoothing: 0.12, tilt: 6 } },
      { id: "buttery", pt: "Manteiga", en: "Buttery", values: { palette: "ice", strength: 8, radius: 220, smoothing: 0.07, tilt: 3 } },
      { id: "arcade", pt: "Arcade", en: "Arcade", values: { palette: "ember", strength: 20, radius: 140, smoothing: 0.2, tilt: 10 } },
      { id: "quiet", pt: "Discreto", en: "Quiet", values: { palette: "ultraviolet", strength: 5, radius: 120, smoothing: 0.1, tilt: 2 } },
    ],
    requirementsPt: [
      "Pointer events com fallback de teclado; em toque não há hover e a atração desliga.",
      "O wrapper que recebe o clique não se move; só a camada visual se desloca.",
    ],
    requirementsEn: [
      "Pointer events with a keyboard fallback; there is no hover on touch and attraction is disabled.",
      "The wrapper that receives the click does not move; only the visual layer shifts.",
    ],
    performancePt: [
      "Só transform e opacity na camada visual; o handler lê o ponteiro e escreve propriedades, sem layout.",
      "A mola é calculada por elemento visível e pára quando o ponteiro sai.",
    ],
    performanceEn: [
      "Only transform and opacity on the visual layer; the handler reads the pointer and writes properties, with no layout.",
      "The spring is computed per visible element and stops when the pointer leaves.",
    ],
    accessibilityPt:
      "Os botões são botões reais, com nome, foco visível e estado. O efeito desliga com movimento reduzido e nunca é a única indicação de estado.",
    accessibilityEn:
      "The buttons are real buttons with a name, visible focus and state. The effect turns off with reduced motion and is never the only state indication.",
    related: ["fluid-orb", "page-transition"],
    libraryItemId: "effect-magnetic",
  },
  {
    id: "procedural-3d",
    namePt: "Procedural 3D",
    nameEn: "Procedural 3D",
    category: "procedural",
    familyPt: "Geometria gerada",
    familyEn: "Generated geometry",
    taglinePt: "Objetos que não foram modelados: nascem de uma equação e rodam no palco.",
    taglineEn: "Objects that were never modelled: they are born from an equation and turn on stage.",
    plainPt:
      "Objetos 3D que não foram desenhados num programa: nascem de uma fórmula matemática e rodam no ecrã com luz real.",
    plainEn:
      "3D objects that were never drawn in a modelling app: they are born from a mathematical formula and turn on screen under real light.",
    useCasesPt: ["Ilustração científica", "Objeto de marca", "Cena de abertura"],
    useCasesEn: ["Scientific illustration", "Brand object", "Opening scene"],
    impact: "heavy",
    impactPt: "O giroide custa mais do que o toro. A complexidade aumenta a frequência e os passos úteis; o perfil baixo reduz ambos.",
    impactEn: "The gyroid costs more than the torus. Complexity raises the frequency and the useful steps; the low profile reduces both.",
    summaryPt:
      "Uma geometria que existe apenas como função matemática. Podes escolher um giroide, um toro ou uma superforma, mudar o material e a complexidade, e ver a malha a girar com iluminação real — sem um único ficheiro de modelo.",
    summaryEn:
      "A geometry that exists only as a mathematical function. Choose a gyroid, a torus or a supershape, change the material and complexity, and watch the mesh turn under real lighting — without a single model file.",
    techniquePt:
      "Raymarching de SDFs analíticas: um giroide com espessura, um toro e uma superforma harmónica. A normal vem do gradiente, a iluminação combina luz principal, preenchimento e rebordo, e o material escolhe entre pérola, metal, brasa e uma leitura de arame por coordenadas.",
    techniqueEn:
      "Raymarching analytic SDFs: a gyroid with thickness, a torus and a harmonic supershape. The normal comes from the gradient, lighting combines key, fill and rim, and the material chooses between pearl, metal, ember and a coordinate-based wireframe reading.",
    tier: "webgl",
    componentIds: ["3d-globe", "3d-card", "container-scroll"],
    goals: ["3d", "material", "orb"],
    tags: ["procedural", "sdf", "gyroid", "torus", "raymarching", "material"],
    params: [
      COLOR_PARAM([P.aurora!, P.ultraviolet!, P.ember!, P.ice!]),
      { kind: "select", key: "form", pt: "Forma", en: "Shape", options: [
        { value: "gyroid", pt: "Giroide", en: "Gyroid" },
        { value: "torus", pt: "Toro", en: "Torus" },
        { value: "supershape", pt: "Superforma", en: "Supershape" },
      ] },
      { kind: "select", key: "material", pt: "Material", en: "Material", options: [
        { value: "pearl", pt: "Pérola", en: "Pearl" },
        { value: "metal", pt: "Metal", en: "Metal" },
        { value: "ember", pt: "Brasa", en: "Ember" },
        { value: "wire", pt: "Arame", en: "Wire" },
      ] },
      speed(0.1, 1.8, 0.05),
      { kind: "range", key: "complexity", min: 0.7, max: 2.6, step: 0.05, pt: "Complexidade", en: "Complexity" },
      { kind: "range", key: "light", min: 0.4, max: 1.9, step: 0.05, pt: "Luz", en: "Light" },
    ],
    defaults: { palette: "ultraviolet", form: "gyroid", material: "pearl", speed: 0.5, complexity: 1.5, light: 1.2 },
    presets: [
      { id: "lattice", pt: "Malha", en: "Lattice", values: { palette: "ultraviolet", form: "gyroid", material: "pearl", speed: 0.45, complexity: 1.8, light: 1.3 } },
      { id: "machine", pt: "Máquina", en: "Machine", values: { palette: "aurora", form: "torus", material: "metal", speed: 0.9, complexity: 1.1, light: 1.45 } },
      { id: "organic", pt: "Orgânico", en: "Organic", values: { palette: "ember", form: "supershape", material: "ember", speed: 0.35, complexity: 1.35, light: 1.2 } },
      { id: "blueprint", pt: "Projeto", en: "Blueprint", values: { palette: "ice", form: "gyroid", material: "wire", speed: 0.6, complexity: 1.6, light: 0.9 } },
    ],
    requirementsPt: [
      "WebGL 1 com raymarching; sem contexto, o palco fica num gradiente e a descrição continua disponível.",
      "A superforma é uma deformação harmónica, não um modelo CAD com precisão dimensional.",
    ],
    requirementsEn: [
      "WebGL 1 with raymarching; without a context the stage shows a gradient and the description remains available.",
      "The supershape is a harmonic deformation, not a dimensionally accurate CAD model.",
    ],
    performancePt: [
      "O giroide custa mais do que o toro: a complexidade aumenta a frequência e o número de passos úteis.",
      "Qualidade reduzida baixa a resolução; o loop pára fora do ecrã e o contexto é libertado.",
    ],
    performanceEn: [
      "The gyroid costs more than the torus: complexity increases frequency and useful steps.",
      "Reduced quality lowers resolution; the loop stops off-screen and the context is released.",
    ],
    accessibilityPt:
      "Objeto decorativo e aria-hidden; a forma, o material e a iluminação têm nomes textuais nos controlos.",
    accessibilityEn:
      "Decorative object, aria-hidden; shape, material and lighting have textual names in the controls.",
    related: ["fluid-orb", "holo-material"],
    libraryItemId: "effect-depth-3d",
  },
  {
    id: "cinematic-motion",
    namePt: "Cinematic Motion Graphics",
    nameEn: "Cinematic Motion Graphics",
    category: "cinematic",
    familyPt: "Vídeo e movimento",
    familyEn: "Video and motion",
    taglinePt: "Uma composição audiovisual completa, pronta a levar para o vídeo.",
    taglineEn: "A complete audiovisual composition, ready to take into video.",
    plainPt:
      "Uma composição completa de título: tipografia, partículas, um anel e uma barra de luz. O mesmo desenho existe no Video Playground.",
    plainEn:
      "A complete title composition: typography, particles, a ring and a light streak. The same drawing exists in the Video Playground.",
    useCasesPt: ["Intro de um vídeo", "Genérico de um canal", "Título de uma apresentação"],
    useCasesEn: ["Video intro", "Channel ident", "Presentation title"],
    impact: "moderate",
    impactPt: "Desenhado em Canvas 2D com partículas limitadas. Exporta em PNG ou WebM e o resultado é o mesmo frame que vês.",
    impactEn: "Drawn on Canvas 2D with a bounded particle count. It exports as PNG or WebM and the result is the same frame you see.",
    summaryPt:
      "Tipografia, partículas, um anel de vidro e uma barra anamórfica num único frame determinístico. A composição é a mesma que o Video Playground desenha, por isso o que vês aqui é o que exportas ou reproduzes em Remotion, Motion Canvas ou Blender.",
    summaryEn:
      "Typography, particles, a glass ring and an anamorphic streak in a single deterministic frame. It is the same composition the Video Playground draws, so what you see here is what you export or reproduce in Remotion, Motion Canvas or Blender.",
    techniquePt:
      "Uma função de desenho pura recebe tempo, texto, paleta e intensidade e produz o frame; não há estado escondido. O fundo combina gradientes, campo de partículas com hash determinístico, anel com gradiente cónico, tracking progressivo, linhas de luz e grão. O Video Playground chama a mesma função para o preset Cinematic Signature.",
    techniqueEn:
      "A pure drawing function receives time, text, palette and intensity and produces the frame; there is no hidden state. The background combines gradients, a hashed deterministic particle field, a conic-gradient ring, progressive tracking, light streaks and grain. The Video Playground calls the same function for the Cinematic Signature preset.",
    tier: "canvas",
    componentIds: ["particles", "shiny-text", "split-text"],
    goals: ["intro", "video-effects", "animate-letters", "cinematic"],
    tags: ["cinematic", "motion-graphics", "typography", "particles", "video", "deterministic"],
    params: [
      COLOR_PARAM([P.aurora!, P.ultraviolet!, P.ember!, P.ice!]),
      { kind: "text", key: "text", maxLength: 22, pt: "Título", en: "Title", placeholderPt: "DEVDOCX", placeholderEn: "DEVDOCX" },
      { kind: "text", key: "subtitle", maxLength: 42, pt: "Subtítulo", en: "Subtitle", placeholderPt: "creative library", placeholderEn: "creative library" },
      { kind: "range", key: "duration", min: 4, max: 9, step: 0.5, unit: " s", pt: "Duração", en: "Duration" },
      { kind: "range", key: "intensity", min: 0.4, max: 1.8, step: 0.05, pt: "Intensidade", en: "Intensity" },
      speed(0.4, 1.8, 0.05),
    ],
    defaults: { palette: "ultraviolet", text: "DEVDOCX", subtitle: "CREATIVE LIBRARY", duration: 6, intensity: 1, speed: 1 },
    presets: [
      { id: "premiere", pt: "Estreia", en: "Premiere", values: { palette: "ultraviolet", text: "DEVDOCX", subtitle: "CREATIVE LIBRARY", duration: 6, intensity: 1, speed: 1 } },
      { id: "ignition", pt: "Ignição", en: "Ignition", values: { palette: "ember", text: "IGNITION", subtitle: "A NEW CHAPTER", duration: 5, intensity: 1.3, speed: 1.2 } },
      { id: "quiet", pt: "Silêncio", en: "Quiet", values: { palette: "ice", text: "STILL", subtitle: "A STUDY IN MOTION", duration: 7, intensity: 0.7, speed: 0.6 } },
      { id: "broadcast", pt: "Emissão", en: "Broadcast", values: { palette: "aurora", text: "ON AIR", subtitle: "LIVE FROM THE STUDIO", duration: 5.5, intensity: 1.1, speed: 0.9 } },
    ],
    requirementsPt: [
      "Canvas 2D determinístico: o frame no instante t é sempre o mesmo para os mesmos parâmetros.",
      "O Video Playground usa a mesma função no preset Cinematic Signature; não há duas implementações divergentes.",
    ],
    requirementsEn: [
      "Deterministic Canvas 2D: the frame at time t is always the same for the same parameters.",
      "The Video Playground uses the same function in the Cinematic Signature preset; there are no two diverging implementations.",
    ],
    performancePt: [
      "Partículas e grão são desenhados por frame; a intensidade controla a opacidade, não o número de passos caros.",
      "Fora do ecrã a composição pausa; o export do Video Playground desenha apenas os frames pedidos.",
    ],
    performanceEn: [
      "Particles and grain are drawn per frame; intensity controls opacity, not the number of expensive steps.",
      "Off-screen the composition pauses; Video Playground export draws only the requested frames.",
    ],
    accessibilityPt:
      "O título e o subtítulo estão escritos no DOM, não apenas no canvas. Com movimento reduzido, o Video Playground exporta um poster estático.",
    accessibilityEn:
      "Title and subtitle are written in the DOM, not only on canvas. With reduced motion, Video Playground exports a static poster.",
    related: ["kinetic-type", "page-transition", "particle-morph"],
    libraryItemId: "video-remotion",
  },
  {
    id: "depth-field",
    namePt: "Depth Field",
    nameEn: "Depth Field",
    category: "particles",
    familyPt: "Partículas no espaço",
    familyEn: "Particles in space",
    taglinePt: "Mil partículas com profundidade real, projetadas por perspectiva.",
    taglineEn: "A thousand particles with real depth, projected through perspective.",
    plainPt:
      "É um campo de poeira luminosa que se aproxima de ti. As partículas mais próximas parecem maiores e deixam um rasto curto; as distantes ficam pequenas e ténues. O rato muda o ponto de vista.",
    plainEn:
      "It is a field of luminous dust moving towards you. Near particles look larger and leave a short trail; distant ones stay small and faint. The pointer changes the viewpoint.",
    useCasesPt: ["Fundo de uma página inicial", "Abertura de um vídeo", "Transição entre duas secções"],
    useCasesEn: ["Homepage backdrop", "Video opening", "Transition between two sections"],
    impact: "moderate",
    impactPt:
      "Cada partícula custa uma projeção e um círculo; a contagem vem do perfil e desce para metade num telemóvel. Não há blur por partícula.",
    impactEn:
      "Each particle costs one projection and one circle; the count comes from the profile and halves on a phone. There is no per-particle blur.",
    summaryPt:
      "Um campo de partículas com coordenadas z reais: tamanho, opacidade, parallax e rasto vêm todos da mesma projeção em perspetiva. O campo viaja em direção à câmara e renasce no fundo, sem nunca recriar o array.",
    summaryEn:
      "A particle field with real z coordinates: size, opacity, parallax and trail all come from the same perspective projection. The field travels towards the camera and respawns at the back, without ever rebuilding the array.",
    techniquePt:
      "Cada partícula tem x, y e z. A projeção divide por z e multiplica pela distância focal; a profundidade escolhe o raio, a opacidade e o comprimento do rasto. As partículas que passam a câmara renascem no plano distante com uma nova posição, pelo que o número de objetos é constante. O ponteiro desloca o eixo da câmara e o parallax surge da própria projeção.",
    techniqueEn:
      "Every particle has x, y and z. The projection divides by z and multiplies by the focal length; depth chooses the radius, opacity and trail length. Particles that pass the camera respawn on the far plane at a new position, so the object count is constant. The pointer shifts the camera axis and the parallax comes from the projection itself.",
    tier: "canvas",
    componentIds: ["particles", "3d-globe", "matrix-orb"],
    goals: ["animated-background", "video-effects", "intro", "3d"],
    tags: ["particles", "3d", "perspective", "depth", "camera", "canvas"],
    params: [
      COLOR_PARAM([P.aurora!, P.ultraviolet!, P.ember!, P.ice!]),
      { kind: "range", key: "density", min: 400, max: 2800, step: 50, pt: "Partículas", en: "Particles" },
      speed(0.1, 2.2, 0.05),
      { kind: "range", key: "depth", min: 0.5, max: 2.4, step: 0.05, pt: "Dispersão", en: "Spread" },
      { kind: "range", key: "glow", min: 0.2, max: 1.8, step: 0.05, pt: "Brilho", en: "Glow" },
    ],
    defaults: { palette: "aurora", density: 1400, speed: 0.85, depth: 1.25, glow: 0.9 },
    presets: [
      { id: "warp", pt: "Hiperespaço", en: "Warp", values: { palette: "ultraviolet", density: 2200, speed: 1.7, depth: 1.1, glow: 1.25 } },
      { id: "dust", pt: "Poeira", en: "Dust", values: { palette: "ice", density: 900, speed: 0.4, depth: 1.5, glow: 0.6 } },
      { id: "tunnel", pt: "Túnel néon", en: "Neon tunnel", values: { palette: "aurora", density: 2600, speed: 1.2, depth: 0.7, glow: 1.5 } },
      { id: "snow", pt: "Neve", en: "Snow", values: { palette: "ember", density: 1200, speed: 0.35, depth: 2.1, glow: 0.75 } },
    ],
    requirementsPt: [
      "Canvas 2D, sem WebGL: a projeção é aritmética simples e funciona em qualquer motor.",
      "O array de partículas é criado uma vez por tamanho e densidade; a animação só altera z, x e y.",
    ],
    requirementsEn: [
      "Canvas 2D, no WebGL: the projection is simple arithmetic and works in every engine.",
      "The particle array is created once per size and density; animation only changes z, x and y.",
    ],
    performancePt: [
      "O custo é o número de círculos por frame: a densidade é limitada pelo perfil e pela escala de partículas.",
      "Não há blur, sombra ou composição por camadas; a profundidade é resolvida no raio e na opacidade.",
    ],
    performanceEn: [
      "Cost is the number of circles per frame: density is capped by the profile and the particle scale.",
      "There is no blur, shadow or layered compositing; depth is resolved in radius and opacity.",
    ],
    accessibilityPt:
      "O canvas é decorativo e aria-hidden; a descrição e os controlos estão no DOM. Com movimento reduzido desenha um único frame.",
    accessibilityEn:
      "The canvas is decorative and aria-hidden; the description and controls are in the DOM. With reduced motion it draws a single frame.",
    related: ["particle-morph", "procedural-3d", "cinematic-motion"],
    libraryItemId: "component-particles",
  },
  {
    id: "halftone-bloom",
    namePt: "Halftone Bloom",
    nameEn: "Halftone Bloom",
    category: "procedural",
    familyPt: "Impressão e padrões",
    familyEn: "Print and patterns",
    taglinePt: "Um padrão de impressão que respira, ponto a ponto.",
    taglineEn: "A print pattern that breathes, dot by dot.",
    plainPt:
      "Parece uma impressão antiga de jornal: pontos redondos formam uma imagem. Aqui os pontos crescem, encolhem e mudam de cor como se a luz atravessasse a folha.",
    plainEn:
      "It looks like an old newspaper print: round dots form an image. Here the dots grow, shrink and change colour as if light were passing through the sheet.",
    useCasesPt: ["Cartaz editorial", "Capa de álbum", "Textura de fundo para uma marca"],
    useCasesEn: ["Editorial poster", "Album cover", "Background texture for a brand"],
    impact: "light",
    impactPt:
      "É uma grelha de pontos: o custo cresce com o tamanho da célula, não com a resolução. Em qualidade baixa a grelha fica mais grossa.",
    impactEn:
      "It is a dot grid: cost grows with cell size, not resolution. At low quality the grid becomes coarser.",
    summaryPt:
      "Uma imagem contínua reduzida a pontos com duas tintas. A onda viaja pelo campo, o brilho central abre os pontos e uma ligeira desregulação entre as duas placas dá o aspeto de impressão a duas passagens.",
    summaryEn:
      "A continuous image reduced to dots in two inks. A wave travels through the field, the central bloom opens the dots and a slight misregistration between the two plates gives the look of a two-pass print.",
    techniquePt:
      "O campo combina uma onda radial, duas sines em treliça e um bloom gaussiano. Cada célula da grelha amostra esse valor; a raiz quadrada do valor define o raio do ponto e o limiar escolhe a tinta. A segunda placa é desenhada com um deslocamento sub-pixel e opacidade baixa.",
    techniqueEn:
      "The field combines a radial wave, two lattice sines and a gaussian bloom. Each grid cell samples that value; the square root of the value sets the dot radius and a threshold chooses the ink. The second plate is drawn with a sub-pixel offset and low opacity.",
    tier: "canvas",
    componentIds: ["noise", "ripple-distortion", "spotlight"],
    goals: ["animated-background", "video-effects", "material"],
    tags: ["halftone", "print", "riso", "procedural", "pattern", "canvas"],
    params: [
      COLOR_PARAM([P.aurora!, P.ember!, P.ultraviolet!, P.ice!]),
      { kind: "range", key: "scale", min: 8, max: 28, step: 1, unit: " px", pt: "Tamanho do ponto", en: "Dot size" },
      speed(0.15, 2, 0.05),
      { kind: "range", key: "bloom", min: 0.4, max: 2.4, step: 0.05, pt: "Bloom", en: "Bloom" },
      { kind: "range", key: "contrast", min: 0.5, max: 1.9, step: 0.05, pt: "Contraste", en: "Contrast" },
    ],
    defaults: { palette: "ember", scale: 16, speed: 0.8, bloom: 1.35, contrast: 1.1 },
    presets: [
      { id: "riso", pt: "Riso", en: "Riso", values: { palette: "ember", scale: 14, speed: 0.6, bloom: 1.1, contrast: 1.3 } },
      { id: "journal", pt: "Jornal", en: "Newspaper", values: { palette: "ice", scale: 9, speed: 0.25, bloom: 0.8, contrast: 1.5 } },
      { id: "neon-print", pt: "Impressão néon", en: "Neon print", values: { palette: "ultraviolet", scale: 22, speed: 1.5, bloom: 1.9, contrast: 1.2 } },
      { id: "solar", pt: "Solar", en: "Solar", values: { palette: "aurora", scale: 18, speed: 0.9, bloom: 2.2, contrast: 0.9 } },
    ],
    requirementsPt: [
      "Canvas 2D e aritmética; nenhuma textura, imagem ou shader é necessária.",
      "A grelha é recalculada por tamanho de célula, por isso mudar o ponto muda o desenho sem tocar nos dados.",
    ],
    requirementsEn: [
      "Canvas 2D and arithmetic; no texture, image or shader is required.",
      "The grid is recomputed per cell size, so changing the dot size redraws without touching the data.",
    ],
    performancePt: [
      "O custo é (largura ÷ célula) × (altura ÷ célula): com células maiores desenha menos pontos, não menos píxeis.",
      "Cada ponto é um arc preenchido; não há getImageData nem leitura de píxeis por frame.",
    ],
    performanceEn: [
      "Cost is (width ÷ cell) × (height ÷ cell): larger cells draw fewer dots, not fewer pixels.",
      "Each dot is one filled arc; there is no getImageData or per-frame pixel read.",
    ],
    accessibilityPt:
      "O canvas é decorativo e aria-hidden. O padrão nunca transporta informação: a mesma ideia está escrita na ficha e nos controlos.",
    accessibilityEn:
      "The canvas is decorative and aria-hidden. The pattern never carries information: the same idea is written in the description and controls.",
    related: ["kinetic-type", "procedural-3d", "depth-field"],
    libraryItemId: "component-noise",
  },
  {
    id: "ferrofluid",
    namePt: "Ferrofluido",
    nameEn: "Ferrofluid",
    category: "material",
    familyPt: "Metal líquido",
    familyEn: "Liquid metal",
    taglinePt: "Três gotas de metal que se fundem, respiram e refletem a sala.",
    taglineEn: "Three metal drops that merge, breathe and reflect the room.",
    plainPt:
      "É metal líquido: três gotas magnéticas aproximam-se, fundem-se e voltam a separar-se. A superfície espelha um ambiente inventado e reage ao cursor.",
    plainEn:
      "This is liquid metal: three magnetic drops approach, merge and separate again. The surface mirrors an invented environment and reacts to the pointer.",
    useCasesPt: ["Capa de um produto físico", "Logótipo metálico para vídeo", "Transição entre duas cenas"],
    useCasesEn: ["A physical product hero", "A metallic logo for video", "A transition between two scenes"],
    impact: "heavy",
    impactPt: "Raymarching de três metaballs com normais por diferenças finitas. É pesado; a resolução e os passos descem antes de o movimento parar.",
    impactEn: "Raymarching three metaballs with finite-difference normals. It is heavy; resolution and steps drop before motion stops.",
    summaryPt:
      "Um ferrofluido com tensão superficial visível: as esferas unem-se com um mínimo suave, o cursor puxa uma protuberância e o cromado reflete um horizonte com tiras de néon. A silhueta muda a cada instante, por isso não parece uma esfera com uma textura colada.",
    summaryEn:
      "A ferrofluid with visible surface tension: the spheres merge through a smooth minimum, the pointer pulls a bulge and the chrome reflects a horizon with neon strips. The silhouette changes at every instant, so it does not look like a sphere with a pasted texture.",
    techniquePt:
      "SDF de três esferas unidas por smooth-min, deslocada por fBm e por um poço gaussiano sob o ponteiro. A normal vem do gradiente da distância; a cor é um ambiente procedural refletido com fresnel, uma faixa de horizonte e especular estreito.",
    techniqueEn:
      "An SDF of three spheres joined by smooth-min, displaced by fBm and a gaussian well under the pointer. The normal comes from the distance gradient; colour is a reflected procedural environment with fresnel, a horizon band and a tight specular.",
    tier: "webgl",
    componentIds: ["fluid-orb", "metal-button", "lens"],
    goals: ["material", "3d", "pointer", "animated-background", "orb"],
    tags: ["metal", "liquid", "chrome", "metaball", "raymarching", "pointer"],
    params: [
      COLOR_PARAM([P.ice!, P.ember!, P.ultraviolet!, P.aurora!]),
      speed(0.15, 1.6, 0.05),
      { kind: "range", key: "tension", min: 0.06, max: 0.6, step: 0.02, pt: "Tensão superficial", en: "Surface tension" },
      { kind: "range", key: "chrome", min: 0.3, max: 1.8, step: 0.05, pt: "Cromado", en: "Chrome" },
      { kind: "range", key: "ripple", min: 0, max: 1.4, step: 0.05, pt: "Ondulação", en: "Ripple" },
    ],
    defaults: { palette: "ice", speed: 0.55, tension: 0.22, chrome: 1.1, ripple: 0.7 },
    presets: [
      { id: "mercury", pt: "Mercúrio", en: "Mercury", values: { palette: "ice", speed: 0.4, tension: 0.12, chrome: 1.5, ripple: 0.45 } },
      { id: "oil", pt: "Óleo", en: "Oil", values: { palette: "ember", speed: 0.75, tension: 0.4, chrome: 1.2, ripple: 1 } },
      { id: "violet-chrome", pt: "Cromado violeta", en: "Violet chrome", values: { palette: "ultraviolet", speed: 0.55, tension: 0.25, chrome: 1.7, ripple: 0.8 } },
      { id: "steel", pt: "Aço", en: "Steel", values: { palette: "aurora", speed: 0.3, tension: 0.3, chrome: 1.35, ripple: 0.55 } },
    ],
    requirementsPt: ["WebGL 1; sem contexto, fica um gradiente estático com a mesma descrição.", "A cena é desenhada no shader, sem imagens nem pedidos de rede."],
    requirementsEn: ["WebGL 1; without a context, a static gradient remains with the same description.", "The scene is drawn in the shader, with no images or network requests."],
    performancePt: ["Até 72 passos por raio; o perfil baixo reduz passos e resolução.", "Pausa fora do ecrã e com a aba oculta; o poster cobre o primeiro frame."],
    performanceEn: ["Up to 72 steps per ray; the low profile reduces steps and resolution.", "Pauses off-screen and on a hidden tab; the poster covers the first frame."],
    accessibilityPt: "O canvas é decorativo; a descrição, os controlos e os presets são texto real fora do palco.",
    accessibilityEn: "The canvas is decorative; the description, controls and presets are real text outside the stage.",
    related: ["fluid-orb", "glass-orb", "chrome-ribbon"],
    libraryItemId: "component-fluid-orb",
  },
  {
    id: "light-tunnel",
    namePt: "Túnel de Luz",
    nameEn: "Light Tunnel",
    category: "cinematic",
    familyPt: "Cinema e profundidade",
    familyEn: "Cinema and depth",
    taglinePt: "Uma passagem de néon que acelera quando o cursor se aproxima do centro.",
    taglineEn: "A neon passage that accelerates as the pointer nears the centre.",
    plainPt:
      "É como entrar num túnel de luz: anéis e feixes aproximam-se, torcem-se e deixam um rasto colorido. O cursor escolhe para onde olhas.",
    plainEn:
      "It is like entering a tunnel of light: rings and beams approach, twist and leave a coloured trail. The pointer chooses where you look.",
    useCasesPt: ["Intro de um vídeo", "Transição cinematográfica", "Fundo de um ecrã de espera"],
    useCasesEn: ["A video intro", "A cinematic transition", "A loading screen backdrop"],
    impact: "moderate",
    impactPt: "Composição por pixel, sem raymarching longo: adequado a máquinas modestas em qualidade média.",
    impactEn: "A per-pixel composite, not a long raymarch: suitable for modest machines at medium quality.",
    summaryPt:
      "Um túnel em perspetiva com anéis que se aproximam, raios que torcem e um núcleo quente. O deslocamento por canal separa ligeiramente as cores, o que dá uma aberração cromática de lente em vez de um simples gradiente.",
    summaryEn:
      "A perspective tunnel with rings that approach, twisting rays and a hot core. Per-channel offset separates the colours slightly, giving lens chromatic aberration instead of a simple gradient.",
    techniquePt:
      "Coordenadas polares com profundidade não linear, anéis senoidais, raios e um núcleo gaussiano. O padrão é amostrado três vezes com deslocamentos por canal para aberração; vinheta e gama fecham a composição.",
    techniqueEn:
      "Polar coordinates with non-linear depth, sine rings, spokes and a gaussian core. The pattern is sampled three times with per-channel offsets for aberration; vignette and gamma close the composition.",
    tier: "webgl",
    componentIds: ["shader-lines", "spotlight", "matrix-code"],
    goals: ["intro", "transitions", "cinematic-transition", "animated-background", "video-effects"],
    tags: ["tunnel", "neon", "cinematic", "aberration", "shader", "speed"],
    params: [
      COLOR_PARAM([P.ultraviolet!, P.aurora!, P.ember!, P.ice!]),
      speed(0.2, 2, 0.05),
      { kind: "range", key: "twist", min: 0, max: 2, step: 0.05, pt: "Torção", en: "Twist" },
      { kind: "range", key: "density", min: 0.25, max: 0.9, step: 0.01, pt: "Densidade", en: "Density" },
      { kind: "range", key: "glow", min: 0.4, max: 1.8, step: 0.05, pt: "Brilho", en: "Glow" },
    ],
    defaults: { palette: "ultraviolet", speed: 0.7, twist: 0.8, density: 0.55, glow: 1 },
    presets: [
      { id: "warp", pt: "Warp", en: "Warp", values: { palette: "ultraviolet", speed: 1.5, twist: 1.2, density: 0.5, glow: 1.35 } },
      { id: "gate", pt: "Portal", en: "Gate", values: { palette: "ember", speed: 0.85, twist: 0.35, density: 0.62, glow: 1.5 } },
      { id: "ice-run", pt: "Corredor de gelo", en: "Ice run", values: { palette: "ice", speed: 0.45, twist: 0.55, density: 0.7, glow: 0.8 } },
      { id: "wormhole", pt: "Buraco de verme", en: "Wormhole", values: { palette: "aurora", speed: 1.1, twist: 1.7, density: 0.42, glow: 1.1 } },
    ],
    requirementsPt: ["WebGL 1; o túnel é analítico e não guarda geometria.", "Não usa áudio: o movimento é determinado pelo tempo e pelo cursor."],
    requirementsEn: ["WebGL 1; the tunnel is analytic and stores no geometry.", "It uses no audio: motion is driven by time and the pointer."],
    performancePt: ["Custo fixo por pixel; a qualidade reduzida baixa a resolução.", "Pausa quando o palco não está visível."],
    performanceEn: ["Fixed per-pixel cost; reduced quality lowers resolution.", "Pauses when the stage is not visible."],
    accessibilityPt: "Efeito decorativo e aria-hidden; não há flashes rápidos acima de três por segundo.",
    accessibilityEn: "Decorative, aria-hidden effect; there are no fast flashes above three per second.",
    related: ["cinematic-motion", "page-transition", "depth-field"],
    libraryItemId: "effect-transitions",
  },
  {
    id: "gravity-field",
    namePt: "Campo Gravitacional",
    nameEn: "Gravity Field",
    category: "particles",
    familyPt: "Física interativa",
    familyEn: "Interactive physics",
    taglinePt: "Partículas com inércia, poços de gravidade e rastos reais.",
    taglineEn: "Particles with inertia, gravity wells and real trails.",
    plainPt:
      "São centenas de pontos a cair em direção a planetas invisíveis. O rasto mostra o caminho que percorreram, não um desfoque artificial.",
    plainEn:
      "Hundreds of dots fall towards invisible planets. The trail shows the path they actually travelled, not an artificial blur.",
    useCasesPt: ["Fundo interativo para uma landing", "Demonstração de física num portfólio", "Visual para uma faixa de música"],
    useCasesEn: ["An interactive landing backdrop", "A physics demo in a portfolio", "A visual for a music track"],
    impact: "light",
    impactPt: "Integração simples por partícula, sem colisões entre pares. O perfil baixo reduz a contagem.",
    impactEn: "Simple per-particle integration, with no pairwise collisions. The low profile reduces the count.",
    summaryPt:
      "Um campo gravitacional vivo: um corpo central, três poços em órbita e o cursor como quarta força. As partículas ganham velocidade, escapam e voltam; a cor muda com a velocidade e o rasto desaparece devagar.",
    summaryEn:
      "A living gravity field: a central body, three orbiting wells and the pointer as a fourth force. Particles gain speed, escape and return; colour changes with velocity and the trail fades slowly.",
    techniquePt:
      "Integração de Euler por partícula com atração inversa ao quadrado, componente tangencial nos poços orbitais e amortecimento. O rasto é o próprio buffer do canvas com preenchimento translúcido; blending aditivo desenha os pontos.",
    techniqueEn:
      "Per-particle Euler integration with inverse-square attraction, a tangential component in the orbiting wells and damping. The trail is the canvas buffer itself with a translucent fill; additive blending draws the dots.",
    tier: "canvas",
    componentIds: ["particles", "mouse-trail", "gravity-buttons"],
    goals: ["particles", "pointer", "animated-background", "interaction"],
    tags: ["gravity", "physics", "particles", "trails", "pointer", "canvas"],
    params: [
      COLOR_PARAM([P.aurora!, P.ember!, P.ultraviolet!, P.ice!]),
      speed(0.2, 1.8, 0.05),
      { kind: "range", key: "gravity", min: 0.2, max: 2, step: 0.05, pt: "Gravidade", en: "Gravity" },
      { kind: "range", key: "density", min: 160, max: 700, step: 20, pt: "Partículas", en: "Particles" },
      { kind: "range", key: "trails", min: 0.05, max: 0.45, step: 0.01, pt: "Rasto", en: "Trail" },
    ],
    defaults: { palette: "aurora", speed: 0.8, gravity: 1, density: 520, trails: 0.1 },
    presets: [
      { id: "orbit", pt: "Órbita", en: "Orbit", values: { palette: "aurora", speed: 0.7, gravity: 0.75, density: 540, trails: 0.09 } },
      { id: "collapse", pt: "Colapso", en: "Collapse", values: { palette: "ember", speed: 1.1, gravity: 1.7, density: 440, trails: 0.14 } },
      { id: "nebula", pt: "Nebulosa", en: "Nebula", values: { palette: "ultraviolet", speed: 0.45, gravity: 0.45, density: 700, trails: 0.07 } },
      { id: "slingshot", pt: "Estilingue", en: "Slingshot", values: { palette: "ice", speed: 1.4, gravity: 1.2, density: 380, trails: 0.2 } },
    ],
    requirementsPt: ["Canvas 2D; não precisa de WebGL.", "O número de partículas é limitado pelo perfil gráfico."],
    requirementsEn: ["Canvas 2D; it does not need WebGL.", "Particle count is capped by the graphics profile."],
    performancePt: ["Cada partícula visita cinco poços por frame; o perfil baixo reduz a contagem e o DPR.", "Com movimento reduzido desenha um único frame."],
    performanceEn: ["Each particle visits five wells per frame; the low profile reduces count and DPR.", "With reduced motion it draws a single frame."],
    accessibilityPt: "O canvas é decorativo; a física não é necessária para compreender a página.",
    accessibilityEn: "The canvas is decorative; the physics is not required to understand the page.",
    related: ["particle-morph", "magnetic-interface", "depth-field"],
    libraryItemId: "component-particles",
  },
  {
    id: "voronoi-glass",
    namePt: "Vitral Voronoi",
    nameEn: "Voronoi Stained Glass",
    category: "procedural",
    familyPt: "Geometria e luz",
    familyEn: "Geometry and light",
    taglinePt: "Células de vidro que se movem e acendem com a luz do cursor.",
    taglineEn: "Glass cells that move and light up under the pointer.",
    plainPt:
      "É um vitral que se reorganiza: cada célula é uma peça de vidro e o rato funciona como uma lanterna que a acende.",
    plainEn:
      "It is a stained-glass window that reorganises itself: each cell is a piece of glass and the mouse works as a torch that lights it.",
    useCasesPt: ["Fundo para um site editorial", "Capa de um álbum", "Textura viva para um painel"],
    useCasesEn: ["An editorial site backdrop", "An album cover", "A living dashboard texture"],
    impact: "moderate",
    impactPt: "Células recortadas como polígonos verdadeiros; o custo cresce com o quadrado das sementes, não com a área em pixéis.",
    impactEn: "Cells clipped as true polygons; cost grows with the square of the seed count, not with pixel area.",
    summaryPt:
      "Um vitral generativo: as sementes movem-se devagar e cada célula é recortada contra todas as outras, com chumbo escuro e faces iluminadas. O cursor move a luz e deforma a malha.",
    summaryEn:
      "A generative stained-glass window: seeds drift slowly and each cell is clipped against every other, with dark lead and lit faces. The pointer moves the light and warps the mesh.",
    techniquePt:
      "Células de Voronoi construídas por recorte de semiplanos (Sutherland–Hodgman) a partir de um quadrado; gradientes por célula, chumbo escuro, feixes em `screen` e luz radial do ponteiro. Sem amostragem por pixel.",
    techniqueEn:
      "Voronoi cells built by half-plane clipping (Sutherland–Hodgman) from a square; per-cell gradients, dark lead, screen-blended beams and radial pointer light. No per-pixel sampling.",
    tier: "canvas",
    componentIds: ["noise", "gradient-mesh", "glass-card"],
    goals: ["glass", "material", "animated-background", "pointer"],
    tags: ["voronoi", "glass", "cells", "light", "procedural", "canvas"],
    params: [
      COLOR_PARAM([P.ice!, P.ultraviolet!, P.aurora!, P.ember!]),
      speed(0.15, 1.4, 0.05),
      { kind: "range", key: "cells", min: 14, max: 54, step: 1, pt: "Células", en: "Cells" },
      { kind: "range", key: "light", min: 0.4, max: 1.8, step: 0.05, pt: "Luz", en: "Light" },
      { kind: "range", key: "warp", min: 0, max: 1, step: 0.05, pt: "Deformação", en: "Warp" },
    ],
    defaults: { palette: "ice", speed: 0.5, cells: 30, light: 1.1, warp: 0.6 },
    presets: [
      { id: "cathedral", pt: "Catedral", en: "Cathedral", values: { palette: "ice", speed: 0.3, cells: 22, light: 1.4, warp: 0.35 } },
      { id: "kaleidoscope", pt: "Caleidoscópio", en: "Kaleidoscope", values: { palette: "ultraviolet", speed: 1, cells: 48, light: 1.2, warp: 0.9 } },
      { id: "amber", pt: "Âmbar", en: "Amber", values: { palette: "ember", speed: 0.45, cells: 34, light: 1.55, warp: 0.5 } },
      { id: "greenhouse", pt: "Estufa", en: "Greenhouse", values: { palette: "aurora", speed: 0.6, cells: 28, light: 0.9, warp: 0.7 } },
    ],
    requirementsPt: ["Canvas 2D com polígonos e gradientes; não usa texturas.", "Cada célula é recortada contra todas as outras, sem malha de amostragem."],
    requirementsEn: ["Canvas 2D with polygons and gradients; it uses no textures.", "Every cell is clipped against all the others, with no sampling grid."],
    performancePt: ["Custo = sementes² × vértices; trinta a cinquenta células mantêm o desenho fluido.", "Pausa fora do ecrã e desenha um frame com movimento reduzido."],
    performanceEn: ["Cost = seeds² × vertices; thirty to fifty cells keep the drawing fluid.", "Pauses off-screen and draws one frame with reduced motion."],
    accessibilityPt: "Textura decorativa, aria-hidden, sem informação codificada apenas na cor.",
    accessibilityEn: "Decorative texture, aria-hidden, with no information encoded only in colour.",
    related: ["glass-orb", "halftone-bloom", "procedural-3d"],
    libraryItemId: "effect-liquid-glass",
  },
  {
    id: "silk-ribbon",
    namePt: "Fita de Seda",
    nameEn: "Silk Ribbon",
    category: "cinematic",
    familyPt: "Movimento e matéria",
    familyEn: "Motion and matter",
    taglinePt: "Camadas translúcidas que ondulam como tecido sob o cursor.",
    taglineEn: "Translucent layers rippling like fabric under the pointer.",
    plainPt:
      "São fitas de tecido luminoso a flutuar. Cada camada move-se a uma velocidade ligeiramente diferente, o que cria profundidade.",
    plainEn:
      "They are ribbons of glowing fabric floating in space. Each layer moves at a slightly different speed, which creates depth.",
    useCasesPt: ["Capa minimalista", "Fundo para uma marca de moda", "Intro suave para vídeo"],
    useCasesEn: ["A minimal hero", "A fashion brand backdrop", "A soft video intro"],
    impact: "light",
    impactPt: "Poucos traços e partículas; é um dos efeitos mais leves do laboratório.",
    impactEn: "Few paths and particles; it is one of the lightest effects in the lab.",
    summaryPt:
      "Camadas de seda com gradientes, um rebordo luminoso e poeira suspensa. O cursor inclina a fita e desloca a luz; a paleta muda o tecido sem mudar a interface.",
    summaryEn:
      "Silk layers with gradients, a bright edge and suspended dust. The pointer tilts the ribbon and moves the light; the palette changes the fabric without changing the interface.",
    techniquePt:
      "Cinco a sete caminhos preenchidos com gradiente, construídos por senos sobrepostos e desfasados. O ponteiro altera fase e deslocamento; dust é desenhada com blending aditivo e a mesma fase temporal.",
    techniqueEn:
      "Five to seven gradient-filled paths built from overlaid, phase-shifted sines. The pointer changes phase and offset; dust is drawn with additive blending from the same time phase.",
    tier: "canvas",
    componentIds: ["aurora", "shimmer", "gradient-mesh"],
    goals: ["animated-background", "intro", "portfolio", "pointer", "material"],
    tags: ["silk", "ribbon", "fabric", "minimal", "gradient", "canvas"],
    params: [
      COLOR_PARAM([P.aurora!, P.ultraviolet!, P.ember!, P.ice!]),
      speed(0.2, 1.6, 0.05),
      { kind: "range", key: "amplitude", min: 0.1, max: 0.6, step: 0.02, pt: "Amplitude", en: "Amplitude" },
      { kind: "range", key: "layers", min: 2, max: 7, step: 1, pt: "Camadas", en: "Layers" },
      { kind: "range", key: "glow", min: 0.4, max: 1.6, step: 0.05, pt: "Brilho", en: "Glow" },
    ],
    defaults: { palette: "aurora", speed: 0.6, amplitude: 0.32, layers: 5, glow: 1 },
    presets: [
      { id: "silk-aurora", pt: "Aurora de seda", en: "Silk aurora", values: { palette: "aurora", speed: 0.5, amplitude: 0.3, layers: 6, glow: 1.1 } },
      { id: "violet-veil", pt: "Véu violeta", en: "Violet veil", values: { palette: "ultraviolet", speed: 0.35, amplitude: 0.4, layers: 7, glow: 0.9 } },
      { id: "ember-silk", pt: "Seda de brasa", en: "Ember silk", values: { palette: "ember", speed: 0.9, amplitude: 0.24, layers: 4, glow: 1.3 } },
      { id: "white-noise", pt: "Linho", en: "Linen", values: { palette: "ice", speed: 0.4, amplitude: 0.2, layers: 3, glow: 0.65 } },
    ],
    requirementsPt: ["Canvas 2D; funciona sem WebGL.", "Sem imagens: toda a seda é desenhada por caminhos."],
    requirementsEn: ["Canvas 2D; it works without WebGL.", "No images: all the silk is drawn with paths."],
    performancePt: ["O custo cresce com o número de camadas; o perfil baixo reduz DPR e cadência.", "Pausa fora do ecrã e respeita movimento reduzido."],
    performanceEn: ["Cost grows with layer count; the low profile reduces DPR and cadence.", "Pauses off-screen and respects reduced motion."],
    accessibilityPt: "Composição decorativa; o texto e os controlos ficam fora do canvas.",
    accessibilityEn: "Decorative composition; text and controls stay outside the canvas.",
    related: ["fluid-orb", "halftone-bloom", "cinematic-motion"],
    libraryItemId: "effect-flow-field",
  },
  {
    id: "hologram-card",
    namePt: "Cartão Holográfico",
    nameEn: "Hologram Card",
    category: "material",
    familyPt: "Holografia e foil",
    familyEn: "Holography and foil",
    taglinePt: "Um cartão colecionável com foil, brilho e camadas em parallax.",
    taglineEn: "A collectible card with foil, glare and parallax layers.",
    plainPt:
      "É um cartão de coleção holográfico: inclina-se com o rato e a luz atravessa um foil arco-íris. As letras e os círculos ficam a profundidades diferentes.",
    plainEn:
      "It is a holographic trading card: it tilts with the mouse and light crosses a rainbow foil. The lettering and circles sit at different depths.",
    useCasesPt: ["Lançamento de um produto", "Cartão de membro", "Capa de uma coleção"],
    useCasesEn: ["A product drop", "A membership card", "A collection cover"],
    impact: "light",
    impactPt: "DOM e CSS, sem shaders; o custo é a composição das camadas e o blur do brilho.",
    impactEn: "DOM and CSS, no shaders; the cost is layer compositing and the glare blur.",
    summaryPt:
      "Um cartão que parece físico: foil cónico, linhas de varredura, chip, órbitas e um brilho que segue o cursor. A inclinação em 3D é calculada a partir da posição real do ponteiro.",
    summaryEn:
      "A card that feels physical: conic foil, scanlines, a chip, orbits and a glare that follows the pointer. The 3D tilt is computed from the real pointer position.",
    techniquePt:
      "CSS 3D com `perspective` e rotação definida por variáveis; foil em gradiente cónico, brilho radial posicionado pelo cursor, scanlines repetidas e camadas com `translateZ`.",
    techniqueEn:
      "CSS 3D with `perspective` and rotation set through variables; conic-gradient foil, a radial glare positioned by the cursor, repeating scanlines and layers with `translateZ`.",
    tier: "css",
    componentIds: ["holographic-card", "glass-card", "shine-border"],
    goals: ["material", "3d", "portfolio", "pointer", "glass"],
    tags: ["holographic", "foil", "card", "css3d", "pointer", "collectible"],
    params: [
      COLOR_PARAM([P.aurora!, P.ultraviolet!, P.ember!, P.ice!]),
      { kind: "text", key: "title", maxLength: 18, pt: "Nome do cartão", en: "Card name", placeholderPt: "NOCTURNE", placeholderEn: "NOCTURNE" },
      { kind: "range", key: "tilt", min: 0, max: 28, step: 1, pt: "Inclinação", en: "Tilt", unit: "°" },
      { kind: "range", key: "foil", min: 0, max: 2, step: 0.05, pt: "Foil", en: "Foil" },
      { kind: "range", key: "scan", min: 0, max: 1, step: 0.05, pt: "Scanlines", en: "Scanlines" },
    ],
    defaults: { palette: "aurora", title: "NOCTURNE", tilt: 16, foil: 1, scan: 0.55 },
    presets: [
      { id: "mint-holo", pt: "Holo menta", en: "Mint holo", values: { palette: "aurora", title: "NOCTURNE", tilt: 18, foil: 1.2, scan: 0.45 } },
      { id: "sunset-foil", pt: "Foil poente", en: "Sunset foil", values: { palette: "ember", title: "SOLSTICE", tilt: 22, foil: 1.55, scan: 0.7 } },
      { id: "blueprint", pt: "Blueprint", en: "Blueprint", values: { palette: "ice", title: "SCHEMATIC", tilt: 10, foil: 0.55, scan: 0.85 } },
      { id: "ultra", pt: "Ultra", en: "Ultra", values: { palette: "ultraviolet", title: "AFTERGLOW", tilt: 26, foil: 1.8, scan: 0.35 } },
    ],
    requirementsPt: ["DOM/CSS; não tem canvas, por isso a exportação de imagem é recusada com uma explicação.", "O texto do cartão é editável e continua a ser texto real."],
    requirementsEn: ["DOM/CSS; it has no canvas, so image export is refused with an explanation.", "The card title is editable and remains real text."],
    performancePt: ["Sem animação contínua quando o cartão não está a ser inclinado, exceto scanlines com o palco ativo.", "Sem blur de ecrã inteiro; o brilho é limitado ao cartão."],
    performanceEn: ["No continuous animation when the card is not being tilted, except scanlines while the stage is active.", "No full-screen blur; the glare is limited to the card."],
    accessibilityPt: "A inclinação é decorativa e não bloqueia a leitura; o nome e o tipo são texto real.",
    accessibilityEn: "The tilt is decorative and does not block reading; the name and type are real text.",
    related: ["holo-material", "glass-orb", "kinetic-3d"],
    libraryItemId: "effect-holographic-card",
  },
  {
    id: "kinetic-3d",
    namePt: "Tipografia 3D",
    nameEn: "3D Type",
    category: "type",
    familyPt: "Tipografia e volume",
    familyEn: "Typography and volume",
    taglinePt: "Letras com espessura real que giram com o cursor.",
    taglineEn: "Letters with real depth that turn with the pointer.",
    plainPt:
      "São letras com volume, como um letreiro físico. Podes escrever a palavra e inclinar o bloco com o rato.",
    plainEn:
      "These are letters with volume, like a physical sign. You can type the word and tilt the block with the mouse.",
    useCasesPt: ["Logótipo numa landing", "Título de um cartaz", "Abertura de um vídeo"],
    useCasesEn: ["A logo on a landing page", "A poster headline", "A video opener"],
    impact: "light",
    impactPt: "Camadas de texto com transformações CSS; sem shaders nem canvas.",
    impactEn: "Text layers with CSS transforms; no shaders and no canvas.",
    summaryPt:
      "Uma palavra com cinco fatias de profundidade, uma face luminosa e uma sombra projetada. O ponteiro roda o conjunto em dois eixos e as letras flutuam com atrasos diferentes.",
    summaryEn:
      "A word with five depth slices, a lit face and a cast shadow. The pointer rotates the block on two axes and the letters float with different delays.",
    techniquePt:
      "Cada letra é composta por uma face e cinco cópias deslocadas em Z, dentro de um contentor com `transform-style: preserve-3d`. A rotação vem de variáveis CSS atualizadas pelo ponteiro; a animação ambiente desloca cada letra.",
    techniqueEn:
      "Each letter is a face plus five copies offset in Z, inside a container with `transform-style: preserve-3d`. Rotation comes from CSS variables updated by the pointer; the ambient animation offsets each letter.",
    tier: "css",
    componentIds: ["split-text", "text-shimmer", "marquee"],
    goals: ["animate-letters", "logo", "3d", "portfolio"],
    tags: ["type", "3d", "extrude", "css3d", "logo", "headline"],
    params: [
      COLOR_PARAM([P.ice!, P.aurora!, P.ember!, P.ultraviolet!]),
      { kind: "text", key: "title", maxLength: 8, pt: "Palavra", en: "Word", placeholderPt: "DEV", placeholderEn: "DEV" },
      { kind: "range", key: "depth", min: 2, max: 8, step: 1, pt: "Profundidade", en: "Depth" },
      { kind: "range", key: "tilt", min: 0, max: 28, step: 1, pt: "Inclinação", en: "Tilt", unit: "°" },
      { kind: "range", key: "speed", min: 0.2, max: 1.5, step: 0.05, pt: "Velocidade", en: "Speed" },
    ],
    defaults: { palette: "ice", title: "DEV", depth: 5, tilt: 22, speed: 0.8 },
    presets: [
      { id: "chrome-title", pt: "Título cromado", en: "Chrome title", values: { palette: "ice", title: "BUILD", depth: 6, tilt: 24, speed: 0.7 } },
      { id: "ember-block", pt: "Bloco de brasa", en: "Ember block", values: { palette: "ember", title: "FIRE", depth: 8, tilt: 18, speed: 1 } },
      { id: "mint", pt: "Menta", en: "Mint", values: { palette: "aurora", title: "WAVE", depth: 4, tilt: 20, speed: 0.55 } },
      { id: "violet", pt: "Violeta", en: "Violet", values: { palette: "ultraviolet", title: "NOVA", depth: 7, tilt: 26, speed: 0.9 } },
    ],
    requirementsPt: ["DOM/CSS 3D; a palavra é texto real e selecionável.", "Sem canvas: a exportação de imagem não se aplica."],
    requirementsEn: ["DOM/CSS 3D; the word is real, selectable text.", "No canvas: image export does not apply."],
    performancePt: ["Sem rAF; só o ponteiro atualiza variáveis CSS.", "A animação ambiente respeita movimento reduzido."],
    performanceEn: ["No rAF; only the pointer updates CSS variables.", "The ambient animation respects reduced motion."],
    accessibilityPt: "A palavra mantém contraste e tamanho legíveis; a profundidade é decorativa.",
    accessibilityEn: "The word keeps legible contrast and size; depth is decorative.",
    related: ["kinetic-type", "hologram-card", "logo-reveal"],
    libraryItemId: "effect-kinetic-type",
  },
  {
    id: "logo-reveal",
    namePt: "Revelação de Logótipo",
    nameEn: "Logo Reveal",
    category: "cinematic",
    familyPt: "Identidade em movimento",
    familyEn: "Identity in motion",
    taglinePt: "Uma marca que se desenha, se abre em fragmentos e se volta a fechar.",
    taglineEn: "A mark that draws itself, breaks into fragments and closes again.",
    plainPt:
      "É uma abertura de logótipo: o símbolo desenha-se linha a linha, os fragmentos afastam-se e voltam a compor a marca.",
    plainEn:
      "It is a logo opener: the symbol draws itself line by line, fragments move away and return to compose the mark.",
    useCasesPt: ["Intro de um vídeo de marca", "Animação de assinatura", "Abertura de uma apresentação"],
    useCasesEn: ["A brand video intro", "A signature animation", "A presentation opener"],
    impact: "light",
    impactPt: "SVG e CSS; o custo está no filtro de brilho, não em píxeis por frame.",
    impactEn: "SVG and CSS; the cost is in the glow filter, not per-frame pixels.",
    summaryPt:
      "Uma marca geométrica construída em SVG: os traços desenham-se, os fragmentos orbitam e um núcleo pulsa. A geometria pode ser hexagonal, orbital ou em raio, e o monograma é editável.",
    summaryEn:
      "A geometric mark built in SVG: strokes draw themselves, fragments orbit and a core pulses. Geometry can be hexagonal, orbital or a bolt, and the monogram is editable.",
    techniquePt:
      "Paths SVG com `stroke-dasharray` e `stroke-dashoffset` animados; fragmentos posicionados por ângulo e raio em variáveis CSS; gradiente linear e filtro de brilho contido no SVG.",
    techniqueEn:
      "SVG paths with animated `stroke-dasharray` and `stroke-dashoffset`; fragments positioned by angle and radius through CSS variables; a linear gradient and a glow filter contained in the SVG.",
    tier: "css",
    componentIds: ["logo-morph", "text-shimmer", "shine-border"],
    goals: ["logo", "intro", "animate-letters", "portfolio"],
    tags: ["logo", "svg", "reveal", "brand", "intro", "monogram"],
    params: [
      COLOR_PARAM([P.aurora!, P.ember!, P.ultraviolet!, P.ice!]),
      { kind: "text", key: "title", maxLength: 3, pt: "Monograma", en: "Monogram", placeholderPt: "DX", placeholderEn: "DX" },
      { kind: "select", key: "geometry", pt: "Geometria", en: "Geometry", options: [
        { value: "hex", pt: "Hexágono", en: "Hexagon" },
        { value: "orbit", pt: "Órbita", en: "Orbit" },
        { value: "bolt", pt: "Raio", en: "Bolt" },
      ] },
      { kind: "range", key: "glow", min: 0.3, max: 1.8, step: 0.05, pt: "Brilho", en: "Glow" },
      { kind: "range", key: "speed", min: 0.2, max: 1.5, step: 0.05, pt: "Velocidade", en: "Speed" },
    ],
    defaults: { palette: "aurora", title: "DX", geometry: "hex", glow: 1.1, speed: 0.8 },
    presets: [
      { id: "studio-mark", pt: "Marca de estúdio", en: "Studio mark", values: { palette: "aurora", title: "DX", geometry: "hex", glow: 1, speed: 0.7 } },
      { id: "orbit-mark", pt: "Marca orbital", en: "Orbit mark", values: { palette: "ultraviolet", title: "OR", geometry: "orbit", glow: 1.3, speed: 0.55 } },
      { id: "bolt-mark", pt: "Marca raio", en: "Bolt mark", values: { palette: "ember", title: "B", geometry: "bolt", glow: 1.55, speed: 1.1 } },
      { id: "ice-mark", pt: "Marca de gelo", en: "Ice mark", values: { palette: "ice", title: "IC", geometry: "orbit", glow: 0.75, speed: 0.45 } },
    ],
    requirementsPt: ["SVG e CSS; sem canvas e sem imagens externas.", "A marca é texto vetorial, não um vídeo pré-renderizado."],
    requirementsEn: ["SVG and CSS; no canvas and no external images.", "The mark is vector text, not a pre-rendered video."],
    performancePt: ["Anima apenas propriedades de traço e transformação; sem filtros de ecrã inteiro.", "Com movimento reduzido os traços ficam completos e estáticos."],
    performanceEn: ["Animates only stroke and transform properties; no full-screen filters.", "With reduced motion the strokes stay complete and static."],
    accessibilityPt: "O monograma é decorativo; a marca textual e o nome do preset continuam disponíveis.",
    accessibilityEn: "The monogram is decorative; the text mark and preset name remain available.",
    related: ["kinetic-type", "hologram-card", "page-transition"],
    libraryItemId: "effect-particle-text",
  },
];

export const SIGNATURE_BY_ID = new Map(SIGNATURE_DEMOS.map((demo) => [demo.id, demo]));

/** The advanced demonstration that extends a classic Effect Atlas entry. */
export const SIGNATURE_FOR_EFFECT: Record<string, string> = {
  "liquid-glass": "glass-orb",
  refraction: "glass-orb",
  particles: "particle-morph",
  "matrix-rain": "cinematic-motion",
  shaders: "fluid-orb",
  orbs: "fluid-orb",
  "particle-sphere": "procedural-3d",
  "particle-text": "particle-morph",
  "flow-field": "interactive-fluid",
  "kinetic-type": "kinetic-type",
  "holographic-card": "holo-material",
  transitions: "page-transition",
  magnetic: "magnetic-interface",
  "depth-3d": "procedural-3d",
  "glass-cards": "holo-material",
  "liquid-metal": "ferrofluid",
  "light-tunnel": "light-tunnel",
  gravity: "gravity-field",
  voronoi: "voronoi-glass",
  silk: "silk-ribbon",
};

/** The advanced demonstration that extends a component demo kind. */
export const SIGNATURE_FOR_DEMO: Record<string, string> = {
  glass: "glass-orb",
  shader: "fluid-orb",
  orb: "fluid-orb",
  sphere: "fluid-orb",
  "particle-text": "particle-morph",
  "flow-field": "interactive-fluid",
  kinetic: "kinetic-type",
  holo: "holo-material",
  transition: "page-transition",
  magnetic: "magnetic-interface",
  "liquid-metal": "ferrofluid",
  logo: "logo-reveal",
  "kinetic-3d": "kinetic-3d",
};

export function signatureForEffect(effectId: string) {
  const id = SIGNATURE_FOR_EFFECT[effectId];
  return id ? SIGNATURE_BY_ID.get(id) : undefined;
}

export function signatureForDemo(kind: string) {
  const id = SIGNATURE_FOR_DEMO[kind];
  return id ? SIGNATURE_BY_ID.get(id) : undefined;
}

export function signatureForLibraryItem(itemId: string) {
  return SIGNATURE_DEMOS.find((demo) => demo.libraryItemId === itemId);
}

export const SIGNATURE_COUNT = {
  demos: SIGNATURE_DEMOS.length,
  webgl: SIGNATURE_DEMOS.filter((demo) => demo.tier === "webgl").length,
  canvas: SIGNATURE_DEMOS.filter((demo) => demo.tier === "canvas").length,
  css: SIGNATURE_DEMOS.filter((demo) => demo.tier === "css").length,
  presets: SIGNATURE_DEMOS.reduce((total, demo) => total + demo.presets.length, 0),
  uniqueTechniques: new Set(SIGNATURE_DEMOS.map((demo) => demo.id)).size,
};

/* ------------------------------------------------------------- values */

export function paletteOption(demo: SignatureDemo, paletteId: SignatureValue | undefined): SignaturePaletteOption {
  const param = demo.params.find((entry): entry is SignaturePaletteParam => entry.kind === "palette");
  return param?.options.find((option) => option.id === paletteId) ?? param?.options[0] ?? P.aurora!;
}

function numeric(param: SignatureRangeParam, value: unknown, fallback: number) {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(param.max, Math.max(param.min, parsed));
}

/** Keeps a stored or hand-edited configuration valid and drops unsupported keys. */
export function clampSignature(demo: SignatureDemo, input: SignatureValues | undefined): SignatureValues {
  const values: SignatureValues = {};
  for (const param of demo.params) {
    const fallback = demo.defaults[param.key];
    const provided = input?.[param.key];
    if (param.kind === "range") {
      values[param.key] = numeric(param, provided, Number(fallback ?? param.min));
    } else if (param.kind === "select") {
      values[param.key] = param.options.some((option) => option.value === provided)
        ? String(provided)
        : String(fallback ?? param.options[0]!.value);
    } else if (param.kind === "palette") {
      values[param.key] = param.options.some((option) => option.id === provided)
        ? String(provided)
        : String(fallback ?? param.options[0]!.id);
    } else {
      values[param.key] = String(provided ?? fallback ?? "").slice(0, param.maxLength);
    }
  }
  return values;
}

export function isParamVisible(param: SignatureParam, values: SignatureValues) {
  if (!param.when) return true;
  return values[param.when.key] === param.when.equals;
}

export function signatureSummary(demo: SignatureDemo, values: SignatureValues, locale: "pt" | "en") {
  const parts: string[] = [];
  for (const param of demo.params) {
    if (!isParamVisible(param, values)) continue;
    const value = values[param.key];
    if (param.kind === "palette") {
      parts.push(paletteOption(demo, value)[locale]);
    } else if (param.kind === "select") {
      const option = param.options.find((entry) => entry.value === value);
      parts.push(`${param[locale]}: ${option?.[locale] ?? String(value)}`);
    } else if (param.kind === "range") {
      parts.push(`${param[locale]} ${value}${param.unit ?? ""}`);
    } else {
      parts.push(`${param[locale]}: ${value || "—"}`);
    }
  }
  return parts.join(" · ");
}

export function signatureConfig(demo: SignatureDemo, values: SignatureValues) {
  return JSON.stringify({ format: "devdocx-signature-config", version: 1, demo: demo.id, values }, null, 2);
}

export function signaturePrompt({
  demo,
  values,
  locale,
}: {
  demo: SignatureDemo;
  values: SignatureValues;
  locale: "pt" | "en";
}) {
  const cleanup = clampSignature(demo, values);
  const summary = signatureSummary(demo, cleanup, locale);
  const lines: string[] = [];
  lines.push(
    locale === "pt"
      ? `Implementa uma versão própria de “${demo.namePt}” com esta configuração.`
      : `Implement an original version of “${demo.nameEn}” with this configuration.`,
  );
  lines.push("");
  lines.push(locale === "pt" ? `Configuração: ${summary}.` : `Configuration: ${summary}.`);
  lines.push("");
  lines.push(locale === "pt" ? "Parâmetros suportados:" : "Supported parameters:");
  for (const param of demo.params) {
    if (!isParamVisible(param, cleanup)) continue;
    const value = cleanup[param.key];
    if (param.kind === "palette") {
      const option = paletteOption(demo, value);
      lines.push(`- ${param[locale]}: ${option[locale]} (${option.colors.join(", ")})`);
    } else if (param.kind === "select") {
      const option = param.options.find((entry) => entry.value === value);
      lines.push(`- ${param[locale]}: ${option?.[locale] ?? value}`);
    } else if (param.kind === "range") {
      lines.push(`- ${param[locale]}: ${value}${param.unit ?? ""} (${param.min}–${param.max})`);
    } else {
      lines.push(`- ${param[locale]}: ${value}`);
    }
  }
  lines.push("");
  lines.push(locale === "pt" ? `Técnica: ${demo.techniquePt}` : `Technique: ${demo.techniqueEn}`);
  lines.push("");
  lines.push(locale === "pt" ? "Requisitos:" : "Requirements:");
  lines.push(
    locale === "pt"
      ? "- Reconstrói a técnica com código original; não copies o código de uma biblioteca sem verificar a licença."
      : "- Rebuild the technique with original code; do not copy library code without checking the licence.",
  );
  lines.push(
    locale === "pt"
      ? "- Usa apenas os parâmetros acima e mantém o efeito decorativo: nenhuma informação depende dele."
      : "- Use only the parameters above and keep the effect decorative: no information depends on it.",
  );
  lines.push(
    locale === "pt"
      ? "- Um único contexto WebGL ou canvas por instância; liberta-o no unmount."
      : "- One WebGL or canvas context per instance; release it on unmount.",
  );
  lines.push("");
  lines.push(locale === "pt" ? "Critérios de aceitação:" : "Acceptance criteria:");
  lines.push(
    locale === "pt"
      ? "- Respeita o perfil de renderização: 60 fps quando o equipamento o permite, ou degradação explícita de resolução, partículas e passos de raymarching."
      : "- Respect the render profile: 60 fps where the machine allows it, or explicit degradation of resolution, particles and raymarching steps.",
  );
  lines.push(
    locale === "pt"
      ? "- Pausa fora do ecrã, com a aba oculta e com prefers-reduced-motion."
      : "- Pauses off-screen, when the tab is hidden and with prefers-reduced-motion.",
  );
  lines.push(
    locale === "pt"
      ? "- Todos os controlos têm nome e valor textual; o teclado alcança tudo."
      : "- Every control has a textual name and value; the keyboard reaches everything.",
  );
  lines.push(
    locale === "pt"
      ? "- Indica os ficheiros alterados, como testar localmente e o que não foi possível verificar."
      : "- List the changed files, how to test locally and what could not be verified.",
  );
  lines.push("");
  lines.push(
    locale === "pt"
      ? `Referências que informaram a técnica: ${demo.componentIds.join(", ")}. Confirma a licença de cada uma no catálogo.`
      : `References that informed the technique: ${demo.componentIds.join(", ")}. Check each licence in the catalogue.`,
  );
  return lines.join("\n");
}

/* ------------------------------------------------- local persistence */

export const SIGNATURE_PRESETS_KEY = "ddx-signature-presets-v1";
export const SIGNATURE_HISTORY_KEY = "ddx-signature-history-v1";

export type SignatureSavedPreset = {
  id: string;
  demoId: string;
  name: string;
  values: SignatureValues;
  createdAt: string;
};

type SavedFile = { version: 1; presets: SignatureSavedPreset[] };

function isSavedPreset(value: unknown): value is SignatureSavedPreset {
  if (!value || typeof value !== "object") return false;
  const preset = value as Partial<SignatureSavedPreset>;
  return (
    typeof preset.id === "string" &&
    typeof preset.demoId === "string" &&
    typeof preset.name === "string" &&
    Boolean(preset.values) &&
    typeof preset.values === "object"
  );
}

export function readSignaturePresets(): SignatureSavedPreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SIGNATURE_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<SavedFile>;
    if (parsed.version !== 1 || !Array.isArray(parsed.presets)) return [];
    return parsed.presets.filter(isSavedPreset).slice(0, 80);
  } catch {
    return [];
  }
}

function writeSignaturePresets(presets: SignatureSavedPreset[]) {
  try {
    localStorage.setItem(SIGNATURE_PRESETS_KEY, JSON.stringify({ version: 1, presets: presets.slice(0, 80) }));
    window.dispatchEvent(new Event("ddx-signature-presets-change"));
  } catch {
    /* private mode: the preset is not persisted and the UI says so */
  }
}

export function saveSignaturePreset(input: {
  demo: SignatureDemo;
  name: string;
  values: SignatureValues;
}): SignatureSavedPreset[] {
  const preset: SignatureSavedPreset = {
    id: `sig-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    demoId: input.demo.id,
    name: input.name.trim().slice(0, 80) || input.demo.namePt,
    values: clampSignature(input.demo, input.values),
    createdAt: new Date().toISOString(),
  };
  const next = [preset, ...readSignaturePresets()].slice(0, 80);
  writeSignaturePresets(next);
  return next;
}

export function deleteSignaturePreset(id: string): SignatureSavedPreset[] {
  const next = readSignaturePresets().filter((preset) => preset.id !== id);
  writeSignaturePresets(next);
  return next;
}

export function signaturePresetsFor(presets: SignatureSavedPreset[], demoId: string) {
  return presets.filter((preset) => preset.demoId === demoId);
}

export type SignatureVisit = { demoId: string; at: string };

export function readSignatureHistory(): SignatureVisit[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SIGNATURE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is SignatureVisit => Boolean(entry) && typeof (entry as SignatureVisit).demoId === "string")
      .slice(0, 20);
  } catch {
    return [];
  }
}

export function recordSignatureVisit(demoId: string) {
  if (typeof window === "undefined") return [];
  try {
    const next = [{ demoId, at: new Date().toISOString() }, ...readSignatureHistory().filter((entry) => entry.demoId !== demoId)].slice(0, 20);
    localStorage.setItem(SIGNATURE_HISTORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

/* ----------------------------------------------------------- search */

function normalise(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function signatureForGoal(goalId: string) {
  return SIGNATURE_DEMOS.filter((demo) => demo.goals.includes(goalId));
}

/**
 * Rank the demos for a plain sentence. A result only appears when a word in
 * the sentence actually points at a demo or goal; unknown text returns nothing
 * instead of a fake match.
 */
const STOPWORDS = new Set([
  "a", "o", "as", "os", "de", "da", "do", "das", "dos", "e", "ou", "um", "uma", "uns", "umas",
  "com", "sem", "para", "por", "que", "quero", "queria", "meu", "minha", "meus", "minhas", "no", "na",
  "nos", "nas", "ao", "aos", "em", "se", "ja", "mais", "muito", "como", "the", "and", "for", "with",
  "want", "my", "a", "an", "of", "to", "in", "on", "is", "it", "that",
]);

function escapeToken(token: string) {
  return token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** A token only counts as a word, so "de" inside "deformação" is not a match. */
function hasWord(haystack: string, token: string) {
  return new RegExp(`(^|[^a-z0-9])${escapeToken(token)}([a-z]*)($|[^a-z0-9])`).test(haystack);
}

export function searchSignature(query: string): SignatureDemo[] {
  const clean = normalise(query);
  if (!clean) return SIGNATURE_DEMOS;
  const tokens = clean
    .split(" ")
    .filter((token) => token.length >= 3 && !STOPWORDS.has(token));
  if (tokens.length === 0) return SIGNATURE_DEMOS;
  const scores = new Map<string, number>();
  const add = (id: string, amount: number) => scores.set(id, (scores.get(id) ?? 0) + amount);

  for (const goal of SIGNATURE_GOALS) {
    if (goal.keywords.some((keyword) => clean.includes(normalise(keyword)))) {
      for (const demo of signatureForGoal(goal.id)) add(demo.id, 4);
    }
  }

  for (const demo of SIGNATURE_DEMOS) {
    const haystack = normalise(
      [
        demo.namePt,
        demo.nameEn,
        demo.familyPt,
        demo.familyEn,
        demo.summaryPt,
        demo.summaryEn,
        demo.plainPt,
        demo.plainEn,
        demo.useCasesPt.join(" "),
        demo.useCasesEn.join(" "),
        demo.tags.join(" "),
        demo.techniquePt,
      ].join(" "),
    );
    for (const token of tokens) {
      if (hasWord(haystack, token)) add(demo.id, 2);
    }
  }

  return SIGNATURE_DEMOS.filter((demo) => (scores.get(demo.id) ?? 0) > 0).sort(
    (a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0) || SIGNATURE_DEMOS.indexOf(a) - SIGNATURE_DEMOS.indexOf(b),
  );
}

export function relatedSignature(demo: SignatureDemo): SignatureDemo[] {
  return demo.related.map((id) => SIGNATURE_BY_ID.get(id)).filter((entry): entry is SignatureDemo => Boolean(entry));
}

/* ------------------------------------------------- beginner guidance */

export type SignatureImpact = SignatureDemo["impact"];

/**
 * A short, honest starting set for the machine in front of the visitor. The
 * recommendation never hides a demo: it only orders three that the current
 * profile can run without turning the page into a slideshow.
 */
export function recommendedSignature(profile: "low" | "medium" | "high" | "ultra"): SignatureDemo[] {
  const preferred: Record<"low" | "medium" | "high" | "ultra", string[]> = {
    low: ["kinetic-type", "page-transition", "magnetic-interface"],
    medium: ["particle-morph", "cinematic-motion", "kinetic-type"],
    high: ["fluid-orb", "holo-material", "particle-morph"],
    ultra: ["glass-orb", "procedural-3d", "interactive-fluid"],
  };
  return preferred[profile]
    .map((id) => SIGNATURE_BY_ID.get(id))
    .filter((demo): demo is SignatureDemo => Boolean(demo));
}

export const IMPACT_COPY: Record<SignatureImpact, { pt: string; en: string; tone: "ok" | "copper" | "warn" }> = {
  light: { pt: "Leve", en: "Light", tone: "ok" },
  moderate: { pt: "Moderado", en: "Moderate", tone: "copper" },
  heavy: { pt: "Pesado", en: "Heavy", tone: "warn" },
};

/* ------------------------------------------------------ CSS output */

/**
 * The values the demo actually reads, written as CSS custom properties. This is
 * not a CSS reimplementation of a shader: the header says so and the reduced
 * motion guard is real. It exists so a designer can carry the exact palette and
 * numbers into the project without re-typing them.
 */
export function signatureCss(demo: SignatureDemo, values: SignatureValues, locale: "pt" | "en"): string {
  const clean = clampSignature(demo, values);
  const palette = paletteOption(demo, clean.palette);
  const en = locale === "en";
  const lines = [
    `/* DevDocX Signature Lab — ${en ? demo.nameEn : demo.namePt}`,
    `   ${en ? demo.techniqueEn : demo.techniquePt}`,
    `   ${en ? "These are the values the demonstration reads; CSS alone does not reproduce the effect." : "Estes são os valores que a demonstração lê; só CSS não reproduz o efeito."} */`,
    ":root {",
    `  --sig-a: ${palette.colors[0]};`,
    `  --sig-b: ${palette.colors[1]};`,
    `  --sig-bg: ${palette.colors[2]};`,
    `  --sig-ink: ${palette.ink};`,
  ];
  for (const param of demo.params) {
    if (!isParamVisible(param, clean)) continue;
    const value = clean[param.key];
    const key = `--sig-${param.key.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
    if (param.kind === "range") {
      const unit = param.unit ? ` ${param.unit.trim()}` : "";
      lines.push(`  ${key}: ${value}; /*${unit} · ${param.min}–${param.max} */`);
    } else if (param.kind === "select" || param.kind === "palette") lines.push(`  ${key}: "${String(value)}";`);
    else lines.push(`  ${key}: "${String(value).replace(/"/g, '\\"')}";`);
  }
  lines.push("}", "");
  lines.push(`@media (prefers-reduced-motion: reduce) {`);
  lines.push(`  /* ${en ? "Show the final composition without the loop." : "Mostra a composição final sem o ciclo."} */`);
  lines.push(`  [data-demo="${demo.id}"] [data-animated] { animation: none !important; transition: none !important; }`);
  lines.push(`}`, "");
  return lines.join("\n");
}

/* ------------------------------------------------- preset files */

export const SIGNATURE_PRESET_FORMAT = "devdocx-signature-presets";

export type SignaturePresetFile = {
  format: typeof SIGNATURE_PRESET_FORMAT;
  version: 1;
  demo: string;
  exportedAt: string;
  presets: { name: string; values: SignatureValues }[];
};

/** One portable file for the built-in presets plus the visitor's own. */
export function signaturePresetFile(
  demo: SignatureDemo,
  presets: SignatureSavedPreset[],
  includeDefaults = true,
): string {
  const own = signaturePresetsFor(presets, demo.id).map((preset) => ({ name: preset.name, values: preset.values }));
  const builtIn = includeDefaults
    ? demo.presets.map((preset) => ({
        name: preset.id,
        values: clampSignature(demo, preset.values),
      }))
    : [];
  const file: SignaturePresetFile = {
    format: SIGNATURE_PRESET_FORMAT,
    version: 1,
    demo: demo.id,
    exportedAt: new Date().toISOString(),
    presets: [...own, ...builtIn],
  };
  return JSON.stringify(file, null, 2);
}

/** Rejects a file for another demo and clamps every value to the real ranges. */
export function parseSignaturePresetFile(
  raw: string,
  demo: SignatureDemo,
): { presets: { name: string; values: SignatureValues }[]; error?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { presets: [], error: "json" };
  }
  if (!parsed || typeof parsed !== "object") return { presets: [], error: "shape" };
  const file = parsed as Partial<SignaturePresetFile>;
  if (file.format !== SIGNATURE_PRESET_FORMAT || file.version !== 1 || file.demo !== demo.id) {
    return { presets: [], error: "demo" };
  }
  if (!Array.isArray(file.presets)) return { presets: [], error: "shape" };
  const presets = file.presets
    .filter((entry): entry is { name: string; values: SignatureValues } => Boolean(entry) && typeof entry === "object" && typeof (entry as { name?: unknown }).name === "string")
    .slice(0, 60)
    .map((entry) => ({
      name: entry.name.slice(0, 80),
      values: clampSignature(demo, entry.values),
    }));
  if (presets.length === 0) return { presets: [], error: "empty" };
  return { presets };
}
