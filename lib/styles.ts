/**
 * Visual styles used by the Design Explorer.
 *
 * Each entry separates what is NATIVE (a platform material shipped by an OS)
 * from what is a WEB APPROXIMATION recreated with CSS. The distinction is a
 * product requirement, not a detail: "Liquid Glass" on iOS is a real material
 * with refraction; on the web it is a convincing approximation with costs.
 */
export type VisualStyle = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  /** "native" = shipped by a platform; "web" = achievable with web tech. */
  origin: "native" | "web";
  status: "native-material" | "css-native" | "approximation";
  traits: string[];
  techniques: string[];
  caveats: string[];
  related: string[];
  keywords: string[];
};

export const VISUAL_STYLES: VisualStyle[] = [
  {
    id: "liquid-glass",
    name: "Liquid Glass",
    tagline: "Translucidez com refração, lançada com o iOS 26.",
    description:
      "Material da Apple apresentado em 2025: superfícies que se comportam como vidro, dobrando a luz do conteúdo por baixo e reagindo ao movimento. Na web não existe o material nativo — o que existe são aproximações com desfoque, gradientes especulares e, nos casos mais ambiciosos, shaders ou deslocamento SVG.",
    origin: "native",
    status: "approximation",
    traits: [
      "Camadas translúcidas sobre conteúdo real, não sobre fundos vazios",
      "Realce especular nas arestas e variação de espessura",
      "Refração que desloca o conteúdo por baixo",
      "Interação com inclinação, scroll e profundidade",
    ],
    techniques: [
      "backdrop-filter: blur() saturate() sobre uma superfície semi-transparente",
      "Borda em gradiente com máscara composta para simular a aresta de vidro",
      "SVG feDisplacementMap ou shader WebGL para refração convincente",
    ],
    caveats: [
      "backdrop-filter em áreas grandes é caro: mede o INP em mobile antes de generalizar",
      "Sem fallback, o conteúdo fica ilegível em browsers ou GPUs lentas",
      "Contraste de texto sobre vidro falha facilmente o WCAG AA",
    ],
    related: [
      "apple-hig-materials",
      "mdn-backdrop-filter",
      "liquidglass-dev",
      "css-liquid-glass",
      "archisvaze-liquid-glass",
      "gentpan-liquidglass",
      "hyalite",
    ],
    keywords: ["liquid glass", "vidro líquido", "apple", "refração", "translucidez"],
  },
  {
    id: "glassmorphism",
    name: "Glassmorphism",
    tagline: "Painéis desfocados com bordas claras.",
    description:
      "A interpretação web que se popularizou por volta de 2020: painéis semitransparentes, desfoque do fundo e uma borda luminosa para separar camadas. É barato de implementar e funciona bem em overlays pequenos, mas transforma-se em ruído quando aplicado a páginas inteiras.",
    origin: "web",
    status: "css-native",
    traits: ["Fundos desfocados", "Bordas de 1px claras", "Sombras suaves", "Paletas saturadas por baixo"],
    techniques: [
      "background: color-mix(in oklab, white 8%, transparent) + backdrop-filter",
      "border com rgba clara e box-shadow interior",
      "Camadas de gradiente atrás do painel para dar matéria ao desfoque",
    ],
    caveats: [
      "Sem conteúdo por baixo, o efeito desaparece — precisa de textura ou cor",
      "Excesso de painéis aninhados destrói a hierarquia",
    ],
    related: ["mdn-backdrop-filter", "shadcn-ui", "tailwind-css", "aceternity-ui"],
    keywords: ["glassmorphism", "blur", "desfoque", "painel"],
  },
  {
    id: "bento",
    name: "Bento Grid",
    tagline: "Grelha modular com blocos de peso diferente.",
    description:
      "Inspirado nas caixas bento japonesas: uma grelha onde cada célula tem tamanho proporcional à importância do conteúdo. Bem usado, resolve hierarquia e densidade ao mesmo tempo; mal usado, produz dashboards de cartões iguais e sem foco.",
    origin: "web",
    status: "css-native",
    traits: ["Células de tamanhos distintos", "Ritmo visual por densidade", "Conteúdo heterogéneo por bloco", "Arestas alinhadas"],
    techniques: [
      "CSS Grid com grid-template-areas nomeadas",
      "grid-column / grid-row spans definidos por breakpoint",
      "gap consistente e raio uniforme para coesão",
    ],
    caveats: [
      "Em mobile, colapsa mal se as áreas forem rígidas: planeia a ordem de leitura",
      "Células vazias por preencher são o erro mais comum",
    ],
    related: ["shadcn-ui", "tailwind-css", "magic-ui", "linear"],
    keywords: ["bento", "grelha", "dashboard"],
  },
  {
    id: "minimal",
    name: "Minimalismo",
    tagline: "Poucos elementos, hierarquia por escala e espaço.",
    description:
      "Não é ausência de design: é controlo. Tipografia com escala clara, espaço em branco generoso e uma única cor de destaque. É o estilo mais difícil de executar bem porque não há efeitos que escondam decisões fracas.",
    origin: "web",
    status: "css-native",
    traits: ["Escala tipográfica forte", "Muito espaço negativo", "Uma cor de acento", "Regras finas em vez de caixas"],
    techniques: ["Escala modular de tipo", "grelha de 8px para espaçamento", "Contraste por peso e tamanho, não por cor"],
    caveats: ["Densidade baixa pode esconder informação útil", "Requer disciplina de conteúdo"],
    related: ["minimal-gallery", "google-fonts", "radix-colors", "linear"],
    keywords: ["minimalismo", "whitespace", "editorial"],
  },
  {
    id: "brutalism",
    name: "Brutalismo",
    tagline: "Estrutura exposta, contraste alto, zero polimento.",
    description:
      "Assume a matéria da interface: bordas duras, tipografia de sistema, cores planas e composições assimétricas. Na web funciona como declaração de intenção e resiste bem à monotonia dos temas gerados, mas exige clareza de conteúdo para não parecer descuido.",
    origin: "web",
    status: "css-native",
    traits: ["Bordas espessas", "Tipografia mono ou de sistema", "Cores planas e saturadas", "Assimetria deliberada"],
    techniques: ["border: 2px solid currentColor", "Sem raios nem sombras", "Sublinhados e blocos sólidos"],
    caveats: ["Acessibilidade de contraste tem de ser verificada manualmente", "Não escala para produtos densos sem regras"],
    related: ["catppuccin-for-vs-code", "unocss", "coolors"],
    keywords: ["brutalismo", "neubrutalism", "cru"],
  },
  {
    id: "aurora",
    name: "Aurora UI",
    tagline: "Campos de cor desfocados como fundo.",
    description:
      "Gradientes radiais muito desfocados que criam ambiente sem competir com o conteúdo. Popular em landing pages de produto; o risco é cair no genérico roxo-azul que praticamente todo o site gerado por IA usa.",
    origin: "web",
    status: "css-native",
    traits: ["Blobs radiais", "Saturação moderada", "Sobreposição com ruído", "Texto sempre por cima"],
    techniques: ["radial-gradient em camadas com filter: blur()", "Ruído SVG para evitar banding", "mix-blend-mode com parcimónia"],
    caveats: ["Blur grande custa GPU em mobile", "Banding visível sem grão"],
    related: ["haikei", "css-gradient", "svg-backgrounds", "coolors"],
    keywords: ["aurora", "gradiente", "blob"],
  },
  {
    id: "terminal-ui",
    name: "Terminal UI",
    tagline: "Densidade, monoespaçado e cor com significado.",
    description:
      "Interfaces que tratam o ecrã como um terminal: monoespaçado, grelha rígida, atalhos visíveis e cor usada como sinal, não decoração. É o estilo natural para ferramentas de desenvolvimento porque comunica precisão.",
    origin: "web",
    status: "css-native",
    traits: ["Monoespaçado em toda a UI", "Cor semântica", "Densidade alta", "Estados explícitos"],
    techniques: ["font-variant-numeric: tabular-nums", "Paleta ANSI adaptada a tokens", "Bordas de 1px e sem raios"],
    caveats: ["Leitura longa em mono cansa: reserva-o para dados", "Cor como único sinal falha acessibilidade"],
    related: ["wezterm", "starship", "devdocs", "catppuccin-for-vs-code"],
    keywords: ["terminal", "tui", "mono", "cli"],
  },
  {
    id: "material",
    name: "Material Design",
    tagline: "Elevação, tonalidade e movimento com intenção.",
    description:
      "O sistema da Google formalizou elevação, camadas tonais e motion com propósito. A versão atual (Material 3) usa cor dinâmica e formas generosas; bem aplicado, é previsível e acessível por construção.",
    origin: "native",
    status: "native-material",
    traits: ["Camadas tonais em vez de sombras duras", "Motion com duração definida", "Componentes com estados completos", "Cor dinâmica"],
    techniques: ["Tokens de elevação", "Ripple como feedback", "Tipografia por papéis"],
    caveats: ["A estética denuncia a origem se não for adaptada à marca", "Sombreado excessivo em dark mode"],
    related: ["material-ui", "material-symbols", "material-symbols"],
    keywords: ["material", "google", "elevação"],
  },
  {
    id: "spatial",
    name: "Spatial UI",
    tagline: "Profundidade, camadas e luz física.",
    description:
      "Interfaces desenhadas para espaço em vez de ecrã: painéis a flutuar, paralaxe, sombras coerentes com uma fonte de luz e materiais que reagem ao ambiente. visionOS tornou isto nativo; na web é uma aproximação com 3D e blur.",
    origin: "native",
    status: "approximation",
    traits: ["Camadas com profundidade real", "Luz consistente", "Movimento ligado ao ponto de vista", "Vidro sobre conteúdo"],
    techniques: ["CSS 3D transforms com perspective", "React Three Fiber para profundidade verdadeira", "Sombras multi-camada"],
    caveats: ["Vestibular safety: movimento tem de poder ser desligado", "Custo de GPU alto em mobile"],
    related: ["apple-hig-materials", "react-three-fiber", "three-js", "spline", "atropos"],
    keywords: ["spatial", "visionos", "profundidade", "3d"],
  },
  {
    id: "neumorphism",
    name: "Neumorphism",
    tagline: "Sombras duplas que extrudem a superfície.",
    description:
      "Elementos que parecem esculpidos no próprio fundo através de duas sombras opostas. Visualmente distinto, mas estruturalmente frágil: o contraste entre controlo e fundo é mínimo por definição.",
    origin: "web",
    status: "css-native",
    traits: ["Sombras clara e escura emparelhadas", "Fundo único", "Formas suaves", "Estados subtis"],
    techniques: ["box-shadow com dois deslocamentos opostos", "Raios grandes", "Gradientes muito ligeiros"],
    caveats: ["Falha contraste WCAG na maioria das implementações", "Estados de foco quase invisíveis"],
    related: ["neumorphism-io", "daisyui"],
    keywords: ["neumorphism", "sombras", "soft ui"],
  },
  {
    id: "claymorphism",
    name: "Claymorphism",
    tagline: "Formas fofas com volume de plasticina.",
    description:
      "Cantos muito arredondados, sombras interiores e exteriores que dão volume de argila. Funciona em produtos lúdicos e onboarding; em ferramentas densas torna-se cansativo.",
    origin: "web",
    status: "css-native",
    traits: ["Raios muito grandes", "Sombra interior clara", "Cores pastel", "Ilustrações compatíveis"],
    techniques: ["box-shadow interior + exterior", "border-radius 24px+", "Gradientes suaves"],
    caveats: ["Contraste baixo por natureza", "Escala mal para tabelas"],
    related: ["uiverse", "daisyui", "coolors"],
    keywords: ["clay", "fofo", "volume"],
  },
  {
    id: "editorial",
    name: "Editorial",
    tagline: "Grelha de revista, serifada, com regras visíveis.",
    description:
      "Herda a lógica de imprensa: hierarquia tipográfica clara, colunas, fios horizontais e uma relação deliberada entre texto e imagem. Distingue-se imediatamente de interfaces SaaS genéricas e envelhece bem.",
    origin: "web",
    status: "css-native",
    traits: ["Serifada de display", "Colunas com medida controlada", "Fios e numeração", "Imagens com legenda"],
    techniques: ["max-width em ch para medida de leitura", "font-optical-sizing", "grid com colunas assimétricas"],
    caveats: ["Densidade de conteúdo elevada exige curadoria", "Mobile requer reflow cuidadoso das colunas"],
    related: ["google-fonts", "fontshare", "google-fonts", "siteinspire"],
    keywords: ["editorial", "revista", "serif"],
  },
  {
    id: "matrix",
    name: "Matrix",
    tagline: "Verde-fósforo sobre negro, chuva de glifos e leitura de terminal.",
    description:
      "A linguagem de ecrã de fósforo: fundo quase negro, verde ácido, monoespaçada e glifos em movimento. Funciona quando a interface tem uma razão para parecer um sistema em execução; usada como decoração, torna qualquer página ilegível.",
    origin: "web",
    status: "css-native",
    traits: ["Verde de fósforo sobre negro", "Monoespaçada e grelha de caracteres", "Chuva digital e scanlines", "Estados de sistema explícitos"],
    techniques: ["Canvas 2D com colunas de glifos", "text-shadow em camadas para o brilho", "grelha de caracteres com tracking fixo"],
    caveats: ["Verde sobre negro falha contraste se o tom for demasiado escuro", "A chuva consome CPU: pausa fora do ecrã e respeita reduced-motion", "É uma estética reconhecível; não a uses como substituto de hierarquia"],
    related: ["three-js", "gsap", "motion"],
    keywords: ["matrix", "terminal", "verde", "chuva digital", "cyber"],
  },
  {
    id: "futurism",
    name: "Futurismo",
    tagline: "Profundidade, luz volumétrica e interfaces que parecem instrumentos.",
    description:
      "Uma direção de arte para produtos técnicos: camadas com profundidade, luz que atravessa a cena, dados legíveis e movimento contido. Na web é uma aproximação com gradientes, shaders e composição 3D, não um material nativo.",
    origin: "web",
    status: "approximation",
    traits: ["Camadas com profundidade real", "Luz volumétrica e reflexos", "Tipografia estreita para dados", "Movimento lento e deliberado"],
    techniques: ["WebGL com DPR limitado", "gradientes cónicos e radiais", "variáveis CSS para luz e profundidade"],
    caveats: ["WebGL custa bateria: oferece uma alternativa estática", "Não coloques texto pequeno sobre gradientes claros", "O excesso de brilho apaga a hierarquia"],
    related: ["three-js", "gsap", "spline"],
    keywords: ["futurismo", "futurista", "sci-fi", "3d", "hud"],
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    tagline: "Neon, glitch e densidade controlada.",
    description:
      "Contraste alto, cor saturada e sinais de sistema avariado. A versão web vive de tipografia condensada, bordas luminosas, aberração cromática e ruído. É fácil exagerar: a densidade tem de ser desenhada, não acumulada.",
    origin: "web",
    status: "css-native",
    traits: ["Neon sobre superfícies escuras", "Glitch e aberração cromática", "Tipografia condensada", "Sinalização de sistema"],
    techniques: ["text-shadow RGB desalinhado", "clip-path para cortes de glitch", "scanlines com gradiente repetido"],
    caveats: ["Flashing e glitch podem desencadear desconforto: mantém frequência baixa", "Neon não é cor de texto pequeno", "A estética não justifica esconder informação"],
    related: ["three-js", "gsap", "blender"],
    keywords: ["cyberpunk", "neon", "glitch", "hacker"],
  },
  {
    id: "retro",
    name: "Retro",
    tagline: "Calor analógico, grão e tipografia com peso.",
    description:
      "Uma ponte entre impressão e ecrã: paleta quente, grão, formas geométricas simples e tipografia grande. Funciona em marcas com personalidade e em conteúdo editorial; em dashboards densos precisa de uma versão mais sóbria.",
    origin: "web",
    status: "css-native",
    traits: ["Paleta quente e limitada", "Grão e textura", "Tipografia de display pesada", "Formas geométricas simples"],
    techniques: ["SVG feTurbulence para grão", "gradientes de duas cores", "font-display grande com medida curta"],
    caveats: ["Grão em movimento custa CPU", "Contraste de amarelos e laranjas tem de ser medido", "A textura não substitui a grelha"],
    related: ["figma", "google-fonts", "coolors"],
    keywords: ["retro", "vintage", "grão", "analógico"],
  },
  {
    id: "premium",
    name: "Premium",
    tagline: "Restrição, espaço e detalhe onde ninguém está a olhar.",
    description:
      "Não é um efeito: é uma disciplina. Poucas cores, tipografia cuidada, espaço generoso, bordas quase invisíveis e movimento curto. O que parece caro é normalmente o que foi removido, não o que foi acrescentado.",
    origin: "web",
    status: "css-native",
    traits: ["Paleta neutra com um acento", "Tipografia com escala clara", "Espaço em vez de divisórias", "Movimento curto e preciso"],
    techniques: ["escala tipográfica modular", "bordas de 1px com baixo contraste", "transições de 120–180ms"],
    caveats: ["Espaço a mais sem hierarquia lê-se como vazio", "Contraste baixo em cinzas é um risco real", "Não confundas premium com fontes pagas"],
    related: ["figma", "google-fonts", "motion"],
    keywords: ["premium", "luxo", "minimal", "elegante"],
  },
  {
    id: "cinematic",
    name: "Cinematográfico",
    tagline: "Enquadramento largo, gradiente de cor e ritmo de plano.",
    description:
      "Transporta gramática de cinema para o ecrã: proporções largas, letterbox, profundidade de campo e cor graduada. Na web exige mídia de qualidade e um plano para quem não a consegue carregar.",
    origin: "web",
    status: "approximation",
    traits: ["Proporção larga e letterbox", "Cor graduada", "Profundidade de campo", "Ritmo lento entre secções"],
    techniques: ["vídeo com poster e preload metadata", "gradientes de sobreposição", "scroll com snap e durações longas"],
    caveats: ["Vídeo de fundo custa dados e bateria", "Legendas e contraste têm de existir desde o início", "Autoplay com som é inaceitável"],
    related: ["blender", "davinci-resolve", "ffmpeg"],
    keywords: ["cinema", "film", "letterbox", "cor", "vídeo"],
  },
  {
    id: "holographic",
    name: "Holográfico",
    tagline: "Iridescente, com mudança de cor conforme o ângulo.",
    description:
      "Superfícies que mudam de cor com a luz: folha metálica, impressão holográfica e reflexos arco-íris. Na web é uma aproximação com gradientes cónicos, blend modes e inclinação 3D; sem contenção, torna-se ruído.",
    origin: "web",
    status: "approximation",
    traits: ["Gradientes iridescentes", "Mudança de cor com a inclinação", "Superfícies metalizadas", "Tipografia sóbria por contraste"],
    techniques: ["conic-gradient com hue-rotate lento", "mix-blend-mode", "transform 3D com perspective"],
    caveats: ["Texto sobre iridescência perde contraste", "O efeito é difícil de reproduzir em impressão", "Movimento de matiz pode ser desconfortável"],
    related: ["three-js", "gsap", "rive"],
    keywords: ["holográfico", "iridescente", "metal", "foil"],
  },
  {
    id: "swiss",
    name: "Swiss Design",
    tagline: "Grelha, tipografia neutra e assimetria deliberada.",
    description:
      "A tradição tipográfica suíça: grelha visível, sans-serif neutra, alinhamento à esquerda e um acento forte. É um dos sistemas mais fáceis de tornar acessível e um dos mais difíceis de fazer com personalidade.",
    origin: "web",
    status: "css-native",
    traits: ["Grelha modular", "Sans-serif neutra", "Assimetria intencional", "Um acento de cor"],
    techniques: ["CSS grid com colunas explícitas", "escala tipográfica consistente", "espaço branco como estrutura"],
    caveats: ["A grelha não é desculpa para texto pequeno", "Tipografia neutra exige conteúdo forte", "Evita imitar um cartaz sem adaptar a leitura"],
    related: ["figma", "google-fonts", "tailwind-css"],
    keywords: ["swiss", "suíço", "grelha", "tipografia", "internacional"],
  },
  {
    id: "y2k",
    name: "Y2K",
    tagline: "Cromado, bolhas e otimismo digital do ano 2000.",
    description:
      "Uma estética de transição: metal líquido, gradientes azuis, bolhas, pixéis e interfaces que pareciam o futuro. Hoje funciona como referência nostálgica e como contraponto a interfaces planas.",
    origin: "web",
    status: "css-native",
    traits: ["Cromado e azul elétrico", "Bordas biseladas", "Bolhas e formas orgânicas", "Tipografia larga"],
    techniques: ["gradientes metálicos em camadas", "bevel com box-shadow interior", "formas SVG orgânicas"],
    caveats: ["Bisel e brilho reduzem legibilidade", "A paleta satura facilmente", "Não é uma licença para usar imagens de marca"],
    related: ["figma", "coolors", "three-js"],
    keywords: ["y2k", "2000", "cromado", "bolha", "nostalgia"],
  },
  {
    id: "pixel-art",
    name: "Pixel Art",
    tagline: "Resolução baixa como decisão, não como limitação.",
    description:
      "Grafismo desenhado ao pixel, com paleta limitada e dithering. Em interfaces, vive de ícones nítidos, tipografia bitmap e grelhas exatas; fora de jogos, é melhor usado em pequenas doses.",
    origin: "web",
    status: "css-native",
    traits: ["Grelha de píxeis visível", "Paleta limitada", "Dithering", "Tipografia bitmap"],
    techniques: ["image-rendering: pixelated", "SVG com shape-rendering: crispEdges", "escala inteira sem interpolação"],
    caveats: ["Escalar sem múltiplos inteiros deforma", "Texto bitmap é difícil de ler em corpo pequeno", "Não usar imagens de jogos sem licença"],
    related: ["aseprite", "figma", "kenney"],
    keywords: ["pixel", "8-bit", "sprite", "bitmap", "jogo"],
  },
  {
    id: "apple",
    name: "Estética Apple",
    tagline: "Clareza, materiais e uma hierarquia que desaparece.",
    description:
      "Uma referência de produto, não um design system oficial: tipografia de sistema, espaço generoso, materiais translúcidos e movimento com propósito. A Apple não licencia a sua identidade visual; o que se pode aprender são os princípios, não copiar ecrãs.",
    origin: "native",
    status: "approximation",
    traits: ["Tipografia de sistema", "Espaço e alinhamento óptico", "Materiais translúcidos", "Movimento com propósito"],
    techniques: ["-apple-system e font-optical-sizing", "backdrop-filter com fallback opaco", "spring em vez de easing linear"],
    caveats: ["Não é um design system licenciado; não copies assets", "Materiais translúcidos exigem contraste testado", "O minimalismo não compensa falta de conteúdo"],
    related: ["figma", "motion", "liquidglass-dev"],
    keywords: ["apple", "ios", "macos", "clareza", "sistema"],
  },
];

export const STYLE_BY_ID = new Map(VISUAL_STYLES.map((s) => [s.id, s]));

export function styleById(id: string): VisualStyle | undefined {
  return STYLE_BY_ID.get(id);
}
