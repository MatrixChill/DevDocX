/**
 * Plain-language discovery for the Effect Atlas.
 *
 * A visitor should not need to know that a "view transition" is called a view
 * transition. These intents map everyday goals to demonstrations that already
 * exist, and the matcher ranks those demonstrations; it never invents an
 * effect or a library.
 */

import { EFFECT_BY_ID, EFFECT_ENTRIES, type EffectEntry } from "@/lib/effect-atlas";
import { normaliseText } from "@/lib/search";

export type EffectIntent = {
  id: string;
  /** The visitor's sentence, in the first person. */
  question: string;
  /** What this family of movement is for. */
  why: string;
  effectIds: string[];
  /** Two effects that work together, with a reason. */
  combination: { effectIds: [string, string]; why: string };
  keywords: string[];
  /** Optional real trail and prompt that teach this in context. */
  trailSlug?: string;
  promptSlug?: string;
  /** Catalogue resources that implement this family; every slug is tested. */
  librarySlugs?: string[];
};

export const EFFECT_INTENTS: EffectIntent[] = [
  {
    id: "pointer",
    question: "Quero que os elementos acompanhem o rato.",
    why: "Luz, inclinação e magnetismo dão relevo sem transformar cada interação numa armadilha.",
    effectIds: ["pointer-follow", "magnetic", "interactive-backgrounds", "glass-cards", "gooey", "ripple", "magnetic-field", "ferrofluid"],
    combination: { effectIds: ["pointer-follow", "glass-cards"], why: "A luz ambiente explica de onde vem o relevo do cartão." },
    keywords: ["rato", "cursor", "mouse", "seguir", "acompanhar", "pointer", "magnetico", "ima", "ferrofluido", "liquido", "luz", "holofote", "clique", "toque", "onda", "gooey", "gelatina", "visgo"],
    librarySlugs: ["motion", "gsap"],
    promptSlug: "refinar-interface-existente",
  },
  {
    id: "text",
    question: "Quero letras animadas.",
    why: "Títulos podem entrar por palavras ou revelar-se com um gradiente; o corpo do texto fica imóvel para ser lido.",
    effectIds: ["text-animations", "microinteractions", "particle-text", "kinetic-type", "rgb-glitch", "ascii", "type-particles"],
    combination: { effectIds: ["text-animations", "magnetic"], why: "O título ganha entrada própria e o botão responde ao gesto, sem competir com a leitura." },
    keywords: ["letras", "texto", "titulo", "tipografia", "palavras", "text", "type", "animadas", "escrever", "scramble", "reveal", "ascii", "caracteres", "terminal"],
    librarySlugs: ["gsap", "motion", "anime-js"],
  },
  {
    id: "transitions",
    question: "Quero transições impressionantes ao mudar de página.",
    why: "A navegação pode revelar continuidade — título, cor e origem do clique — sem atrasar o conteúdo.",
    effectIds: ["transitions", "liquid-navigation", "glass-cards"],
    combination: { effectIds: ["transitions", "liquid-navigation"], why: "A transição leva a cor da secção e a navegação mantém o indicador no lugar certo." },
    keywords: ["transicao", "transicoes", "mudar", "mudo", "pagina", "paginas", "navegar", "navegacao", "route", "page", "entrada", "saida"],
    trailSlug: "liquid-glass-e-3d",
    promptSlug: "refinar-interface-existente",
    librarySlugs: ["motion", "gsap"],
  },
  {
    id: "glass",
    question: "Quero efeitos de vidro.",
    why: "Vidro é material, não um filtro: corpo translúcido, aro com refração e contraste medido por baixo.",
    effectIds: ["liquid-glass", "refraction", "glass-cards", "liquid-navigation", "liquid-metal", "glass-cube", "caustics", "prism", "dispersion"],
    combination: { effectIds: ["liquid-glass", "refraction"], why: "O corpo translúcido e o aro deslocado formam uma lente coerente em vez de duas camadas soltas." },
    keywords: ["vidro", "glass", "translucido", "blur", "refracao", "lente", "liquid", "transparencia", "frosted", "prisma", "espectro", "caustica", "luz"],
    trailSlug: "liquid-glass-e-3d",
    promptSlug: "liquid-glass-controlado",
    librarySlugs: ["liquidglass-dev", "mdn-backdrop-filter"],
  },
  {
    id: "particles",
    question: "Quero partículas.",
    why: "Partículas dão profundidade a um fundo vazio, desde que fiquem atrás do texto e parem fora do ecrã.",
    effectIds: ["particles", "matrix-rain", "interactive-backgrounds", "shaders", "constellation", "flow-field", "fluid-ink", "volumetric-light"],
    combination: { effectIds: ["particles", "interactive-backgrounds"], why: "As partículas dão escala e o fundo interativo responde ao cursor com uma luz suave." },
    keywords: ["particulas", "particles", "pontos", "poeira", "chuva", "matrix", "graos", "constelacao", "luz volumetrica", "volumetric"],
    librarySlugs: ["tsparticles", "three-js"],
  },
  {
    id: "depth",
    question: "Quero criar profundidade.",
    why: "Perspetiva, sombras e camadas com parallax fazem uma grelha plana parecer um espaço.",
    effectIds: ["depth-3d", "orbs", "glass-cards", "particle-sphere", "glass-cube", "isometric", "crystal-lattice", "ringed-planet", "procedural-terrain", "torus-knot"],
    combination: { effectIds: ["depth-3d", "orbs"], why: "O plano inclinado dá o espaço e o orb dá um ponto de luz com distância." },
    keywords: ["profundidade", "depth", "3d", "perspetiva", "camadas", "parallax", "espaco", "tridimensional", "isometrico", "axonometria", "blocos"],
    librarySlugs: ["three-js", "react-three-fiber", "ogl"],
  },
  {
    id: "backgrounds",
    question: "Quero fundos interativos.",
    why: "Um fundo pode responder ao cursor e ao scroll sem capturar cliques nem reduzir o contraste do texto.",
    effectIds: ["interactive-backgrounds", "aurora", "particles", "matrix-rain", "constellation", "flow-field", "wave-grid", "moire", "procedural-terrain"],
    combination: { effectIds: ["aurora", "interactive-backgrounds"], why: "A aurora dá cor de base e a grelha interativa acrescenta resposta local ao ponteiro." },
    keywords: ["fundo", "fundos", "background", "aurora", "gradiente", "grelha", "grid", "ambiente", "interativo", "onda", "textura", "moire", "halftone"],
    trailSlug: "liquid-glass-e-3d",
    librarySlugs: ["tsparticles", "ogl", "three-js"],
  },
  {
    id: "apple",
    question: "Quero animações semelhantes às da Apple.",
    why: "A sensação vem de continuidade e contenção: molas curtas, vidro com função e nada a competir com o conteúdo.",
    effectIds: ["liquid-glass", "liquid-navigation", "transitions", "microinteractions"],
    combination: { effectIds: ["liquid-navigation", "microinteractions"], why: "A navegação ganha continuidade e os controlos confirmam cada gesto em menos de 220 ms." },
    keywords: ["apple", "ios", "macos", "smooth", "mola", "spring", "elegante", "contido", "liquid"],
    promptSlug: "liquid-glass-controlado",
    librarySlugs: ["motion", "gsap", "rive"],
  },
  {
    id: "futuristic",
    question: "Quero uma experiência futurista.",
    why: "Matrix, shaders e orbs funcionam quando a ficção científica serve a orientação, não quando cobre o texto.",
    effectIds: ["matrix-rain", "shaders", "orbs", "aurora", "holographic-card", "ascii"],
    combination: { effectIds: ["matrix-rain", "orbs"], why: "A chuva dá o fundo de dados e o orb dá um foco luminoso com hierarquia." },
    keywords: ["futurista", "futuristic", "ficcao", "cientifica", "cyber", "neon", "matrix", "shader", "espacial"],
    librarySlugs: ["three-js", "rive", "spline", "ogl"],
  },
  {
    id: "showpiece",
    question: "Quero efeitos impressionantes para o meu site.",
    why: "Um momento gráfico funciona quando tem uma função: dar escala à abertura, provar um material ou conduzir a atenção para a ação principal.",
    effectIds: ["shaders", "orbs", "holographic-card", "flow-field", "aurora", "prism", "morph", "halftone"],
    combination: { effectIds: ["shaders", "orbs"], why: "O shader define o ambiente e o orb dá um objeto com material e luz, em vez de um fundo decorativo." },
    keywords: ["impressionante", "impressionantes", "site", "wow", "espetacular", "showpiece", "visual", "abertura", "prisma", "halftone", "impressao", "materia"],
    promptSlug: "website-produto-identidade",
    librarySlugs: ["three-js", "gsap"],
  },
  {
    id: "video-intro",
    question: "Quero criar uma intro para um vídeo.",
    why: "Uma intro curta precisa de uma ideia visual, um ritmo e um fim legível; efeitos sem storyboard tornam-se ruído nos primeiros segundos.",
    effectIds: ["kinetic-type", "transitions", "holographic-card"],
    combination: { effectIds: ["kinetic-type", "transitions"], why: "A tipografia carrega o nome e a transição entrega o corte para o conteúdo sem um salto seco." },
    keywords: ["intro", "introducao", "video", "abertura", "vinheta", "motion", "reel"],
    promptSlug: "motion-graphics-cinetica",
  },
  {
    id: "logo",
    question: "Quero animar um logótipo.",
    why: "Uma marca animada deve continuar reconhecível no último fotograma; o movimento é uma extensão da geometria, não uma máscara por cima.",
    effectIds: ["kinetic-type", "text-animations", "particle-text", "rgb-glitch", "morph", "ascii"],
    combination: { effectIds: ["kinetic-type", "text-animations"], why: "A geometria ganha entrada e o nome ganha revelação, com a mesma duração para não competirem." },
    keywords: ["logo", "logotipo", "marca", "monograma", "assinatura", "branding", "revelacao", "morph", "forma", "ascii"],
    promptSlug: "motion-graphics-cinetica",
  },
  {
    id: "portfolio",
    question: "Quero inspiração para um portfólio.",
    why: "Um portfólio convence pela prova: projeto, decisão e resultado. A animação só entra depois de a grelha deixar claro o que foi feito.",
    effectIds: ["transitions", "depth-3d", "kinetic-type", "liquid-glass"],
    combination: { effectIds: ["depth-3d", "transitions"], why: "A profundidade dá palco ao trabalho e a transição mantém a continuidade entre projetos." },
    keywords: ["portfolio", "portefolio", "trabalho", "projetos", "freelancer", "estudio", "curriculo"],
    promptSlug: "portfolio-com-provas",
    librarySlugs: ["figma", "three-js"],
  },
  {
    id: "cinematic",
    question: "Quero uma transição cinematográfica.",
    why: "Cinema é continuidade: a câmara, a luz e o som têm de chegar juntos. Uma transição longa sem relação com o conteúdo parece um atraso.",
    effectIds: ["transitions", "depth-3d", "kinetic-type", "shaders"],
    combination: { effectIds: ["depth-3d", "shaders"], why: "A câmara em profundidade e o shader de ambiente fazem o corte parecer uma mudança de plano." },
    keywords: ["cinematografica", "cinematic", "filme", "cena", "corte", "plano", "epico"],
    promptSlug: "motion-graphics-cinetica",
  },
  {
    id: "glass-object",
    question: "Quero um objeto de vidro em 3D.",
    why: "Vidro 3D exige espessura, refração e uma fonte de luz com direção; um blur sobre uma forma plana não produz o material.",
    effectIds: ["liquid-glass", "refraction", "glass-cube", "orbs", "prism", "caustics"],
    combination: { effectIds: ["glass-cube", "refraction"], why: "O cubo dá o corpo com faces e o refração desloca o que está por trás, revelando a espessura." },
    keywords: ["objeto", "vidro", "3d", "cubo", "lente", "optico", "material", "refrativo"],
    promptSlug: "cena-3d-otica-web",
    librarySlugs: ["three-js"],
  },
  {
    id: "navigation",
    question: "Quero melhorar a navegação.",
    why: "Navegação boa responde a três perguntas: onde estou, para onde posso ir e o que acontece se clicar.",
    effectIds: ["liquid-navigation", "transitions", "magnetic", "microinteractions"],
    combination: { effectIds: ["liquid-navigation", "transitions"], why: "O indicador mostra a posição atual e a transição confirma a mudança de secção." },
    keywords: ["navegacao", "menu", "nav", "breadcrumb", "indicador", "ativo", "dock", "mudar", "pagina"],
    trailSlug: "liquid-glass-e-3d",
    promptSlug: "refinar-interface-existente",
    librarySlugs: ["motion", "gsap"],
  },
];

export const EFFECT_INTENT_BY_ID = new Map(EFFECT_INTENTS.map((intent) => [intent.id, intent]));

/** Concept words that map a sentence to real effects, independent of the UI copy. */
const CONCEPTS: { words: string[]; effectIds: string[] }[] = [
  { words: ["transicao", "transicoes", "mudar", "mudo", "pagina", "paginas", "navegar", "route", "page"], effectIds: ["transitions", "liquid-navigation"] },
  { words: ["letra", "letras", "texto", "titulo", "tipografia", "palavra", "palavras", "escrever"], effectIds: ["text-animations"] },
  { words: ["vidro", "glass", "translucido", "refracao", "lente", "blur"], effectIds: ["liquid-glass", "refraction", "glass-cards"] },
  { words: ["rato", "cursor", "mouse", "seguir", "magnetico", "ima", "ponteiro"], effectIds: ["pointer-follow", "magnetic"] },
  { words: ["particula", "particulas", "pontos", "poeira", "matrix"], effectIds: ["particles", "matrix-rain"] },
  { words: ["profundidade", "3d", "perspetiva", "camadas", "parallax"], effectIds: ["depth-3d", "orbs"] },
  { words: ["fundo", "fundos", "background", "aurora", "gradiente", "grelha", "grid"], effectIds: ["interactive-backgrounds", "aurora"] },
  { words: ["apple", "ios", "macos", "mola", "spring"], effectIds: ["liquid-glass", "liquid-navigation", "microinteractions"] },
  { words: ["futurista", "cyber", "neon", "shader", "shaders"], effectIds: ["shaders", "orbs", "matrix-rain"] },
  { words: ["navegacao", "menu", "indicador", "dock", "breadcrumb"], effectIds: ["liquid-navigation", "microinteractions"] },
];

const FILLER = new Set([
  "quero", "como", "onde", "que", "para", "uma", "um", "com", "sem", "de", "do", "da", "no", "na",
  "os", "as", "e", "ou", "me", "o", "a", "ao", "por", "em", "meu", "minha", "bonito", "bonitos",
  "bonita", "fixe", "incrivel", "impressionante", "impressionantes", "melhor", "melhores", "algum",
  "alguma", "quando", "depois", "antes", "sobre", "tipo", "coisa", "coisas",
]);

function tokens(query: string): string[] {
  return normaliseText(query)
    .split(" ")
    .map((token) => token.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((token) => token.length >= 2 && !FILLER.has(token));
}

function intentMatches(query: string): EffectIntent[] {
  const queryTokens = tokens(query);
  const normalised = normaliseText(query);
  return EFFECT_INTENTS.map((intent) => {
    let score = 0;
    for (const keyword of intent.keywords) {
      if (queryTokens.includes(keyword)) score += 3;
      else if (keyword.length > 4 && normalised.includes(keyword)) score += 2;
    }
    return { intent, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.intent);
}

/**
 * Rank the atlas for a free sentence. An effect is only returned when a word in
 * the sentence actually points at it; an unknown query returns an empty list.
 */
export function searchEffects(query: string, limit = EFFECT_ENTRIES.length): EffectEntry[] {
  const queryTokens = tokens(query);
  if (queryTokens.length === 0) return [];

  const scores = new Map<string, number>();
  const add = (id: string, amount: number) => scores.set(id, (scores.get(id) ?? 0) + amount);

  for (const entry of EFFECT_ENTRIES) {
    const haystack = normaliseText(
      [entry.name, entry.family, entry.summary, entry.technique, entry.tags.join(" ")].join(" "),
    );
    for (const token of queryTokens) {
      if (haystack.includes(token)) add(entry.id, 2);
    }
  }

  for (const concept of CONCEPTS) {
    if (!concept.words.some((word) => queryTokens.includes(word))) continue;
    for (const id of concept.effectIds) add(id, 4);
  }

  for (const intent of intentMatches(query)) {
    for (const id of intent.effectIds) add(id, 2);
  }

  const order = new Map(EFFECT_ENTRIES.map((entry, index) => [entry.id, index]));
  return [...scores.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1] || (order.get(a[0]) ?? 0) - (order.get(b[0]) ?? 0))
    .slice(0, limit)
    .map(([id]) => EFFECT_BY_ID.get(id))
    .filter((entry): entry is EffectEntry => Boolean(entry));
}

/** Effects for one editorial intent, in the order the intent declares. */
export function effectsForIntent(intent: EffectIntent): EffectEntry[] {
  return intent.effectIds
    .map((id) => EFFECT_BY_ID.get(id))
    .filter((entry): entry is EffectEntry => Boolean(entry));
}

/** Recipes whose motion uses at least one of these effects. */
export function intentRecipeIds(effectIds: string[], recipes: { id: string; effectIds?: string[] }[]): string[] {
  return recipes
    .filter((recipe) => recipe.effectIds?.some((id) => effectIds.includes(id)))
    .map((recipe) => recipe.id);
}
