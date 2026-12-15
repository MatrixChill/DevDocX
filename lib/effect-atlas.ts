/**
 * Effect Atlas data.
 *
 * Every entry names a demonstration that DevDocX actually renders. Documentation
 * and licence are not stored here: they come from the design component or style
 * the effect is built on (`lib/components.ts`, `lib/styles.ts`), so this file
 * cannot invent a licence or a link. A demo is our own recreation, never a copy
 * of upstream code.
 */

import type { ComponentDemo } from "@/lib/components";

export type EffectTier = "css" | "js" | "webgl";
export type EffectDifficulty = "baixa" | "média" | "alta";

export type EffectEntry = {
  id: string;
  name: string;
  family: string;
  summary: string;
  demo: ComponentDemo;
  technique: string;
  tier: EffectTier;
  difficulty: EffectDifficulty;
  /** Real catalogue entries this effect is built on. */
  componentIds: string[];
  /** Optional style page that documents the visual language. */
  styleId?: string;
  requirements: string[];
  performance: string[];
  accessibility: string;
  params: { speed: boolean; glow: boolean };
  related: string[];
  tags: string[];
};

export const EFFECT_ENTRIES: EffectEntry[] = [
  {
    id: "liquid-glass",
    name: "Liquid Glass",
    family: "Vidro e refração",
    summary:
      "Uma superfície que lê como vidro sobre o conteúdo: corpo translúcido, aro com gradiente e reflexo que segue o ponteiro.",
    demo: "glass",
    technique:
      "backdrop-filter com blur e saturação, gradiente no corpo, aro de 1px com máscara composta e um reflexo radial posicionado por variáveis CSS.",
    tier: "css",
    difficulty: "média",
    componentIds: ["border-beam", "shimmer-button"],
    styleId: "liquid-glass",
    requirements: [
      "backdrop-filter suportado (Chrome, Edge, Safari 16.4+, Firefox 103+).",
      "Uma superfície por baixo com contraste suficiente; vidro sobre fundo liso não se lê.",
    ],
    performance: [
      "O blur é a parte caro: uma camada grande com backdrop-filter obriga o compositor a reamostrar a área.",
      "Prefere um painel por ecrã e evita animar o blur; anima opacidade ou transform.",
    ],
    accessibility:
      "O texto tem de manter contraste AA sobre o pior caso do fundo. Com transparência reduzida, a superfície passa a opaca sem mudar o layout.",
    params: { speed: false, glow: true },
    related: ["refraction", "glass-cards", "liquid-navigation"],
    tags: ["glass", "blur", "surface"],
  },
  {
    id: "refraction",
    name: "Refração ótica",
    family: "Vidro e refração",
    summary:
      "O aro de uma superfície desloca o que está atrás dele, como uma lente fina, em vez de apenas escurecer a borda.",
    demo: "refraction",
    technique:
      "Filtro SVG feTurbulence + feDisplacementMap aplicado ao aro, com máscara para limitar a distorção à borda. Fallback: aro estático com gradiente.",
    tier: "css",
    difficulty: "alta",
    componentIds: ["lens", "fluid-orb"],
    styleId: "liquid-glass",
    requirements: [
      "Suporte a filtros SVG em elementos HTML (não apenas SVG).",
      "Um filtro por página: cada filtro novo custa memória de GPU.",
    ],
    performance: [
      "feDisplacementMap sobre uma área grande é reavaliado quando o conteúdo por baixo muda; mantém a área pequena.",
      "Em qualidade reduzida o filtro é substituído por uma borda estática.",
    ],
    accessibility:
      "A distorção é decorativa e nunca transporta informação. Com movimento ou transparência reduzidos, fica o aro opaco.",
    params: { speed: false, glow: true },
    related: ["liquid-glass", "shaders", "orbs"],
    tags: ["svg", "filter", "lens"],
  },
  {
    id: "particles",
    name: "Partículas",
    family: "Fundos",
    summary:
      "Pontos com movimento lento que dão profundidade a um fundo sem competir com o texto.",
    demo: "particles",
    technique:
      "Elementos posicionados por percentagem com animação CSS de duração variável. Nada é calculado por frame; pausa fora do ecrã.",
    tier: "css",
    difficulty: "baixa",
    componentIds: ["particles", "flickering-grid"],
    requirements: ["Nenhuma dependência."],
    performance: [
      "Cada partícula é um elemento composto: acima de ~60, o custo de estilo e pintura nota-se em mobile.",
      "Com movimento reduzido, as partículas ficam estáticas.",
    ],
    accessibility:
      "Decorativo: `aria-hidden` em todas as partículas e o conteúdo por cima mantém contraste.",
    params: { speed: true, glow: false },
    related: ["matrix-rain", "interactive-backgrounds", "orbs"],
    tags: ["background", "css", "depth"],
  },
  {
    id: "matrix-rain",
    name: "Matrix Digital Rain",
    family: "Fundos",
    summary:
      "Colunas de glifos que descem e desaparecem antes de tocar no texto: o fundo Matrix do DevDocX.",
    demo: "rain",
    technique:
      "Canvas 2D com três planos de profundidade. Cada plano tem tamanho de glifo, opacidade, velocidade e alfabeto próprios; o plano próximo dobra-se perto do ponteiro. Um único loop rAF, parado quando a aba está oculta.",
    tier: "js",
    difficulty: "média",
    componentIds: ["matrix-orb"],
    styleId: "terminal-ui",
    requirements: [
      "Canvas 2D.",
      "Prefere-se uma máscara que apague a chuva antes da coluna de texto.",
    ],
    performance: [
      "O custo é por frame: reduzir colunas é mais eficaz do que reduzir glifos.",
      "Para quando `document.hidden` ou com movimento reduzido; no modo Desativado não é desenhado.",
    ],
    accessibility:
      "Puramente decorativo e `aria-hidden`; o texto nunca depende da chuva para ser lido.",
    params: { speed: false, glow: false },
    related: ["particles", "interactive-backgrounds", "shaders"],
    tags: ["canvas", "matrix", "background"],
  },
  {
    id: "pointer-follow",
    name: "Efeitos que seguem o rato",
    family: "Interação",
    summary:
      "Luz, lente ou rasto que acompanham o ponteiro e devolvem o estado ao sair, sem prender o cursor.",
    demo: "cursor",
    technique:
      "pointermove medido contra o elemento e escrito em variáveis CSS; o desenho é CSS, não um canvas por frame.",
    tier: "js",
    difficulty: "baixa",
    componentIds: ["image-trail", "spotlight"],
    requirements: ["Pointer events; em toque não há hover, por isso o efeito desliga."],
    performance: [
      "Atualizar variáveis CSS no pointermove é barato se o desenho for um gradiente e não um filtro.",
      "Evita provocar layout dentro do handler; só escreve propriedades.",
    ],
    accessibility:
      "O cursor nativo continua visível e o efeito nunca é a única indicação de estado.",
    params: { speed: false, glow: false },
    related: ["magnetic", "interactive-backgrounds", "microinteractions"],
    tags: ["pointer", "cursor", "light"],
  },
  {
    id: "shaders",
    name: "Shaders e WebGL",
    family: "GPU",
    summary:
      "Um fragment shader desenha um campo de cor animado sem sair da GPU; cobre shaders e o caso WebGL em geral.",
    demo: "shader",
    technique:
      "Um único contexto WebGL, um quad em tela cheia e um fragment shader com uniform de tempo. Se o contexto falhar, fica um gradiente CSS.",
    tier: "webgl",
    difficulty: "alta",
    componentIds: ["ripple-distortion", "globe"],
    styleId: "aurora",
    requirements: [
      "WebGL 1 ou 2. Sem contexto, o fallback estático é obrigatório.",
      "DPR limitado a 1.5–2 para não multiplicar pixéis sem ganho visível.",
    ],
    performance: [
      "O custo é resolução × complexidade do shader; cortar a resolução é o primeiro travão.",
      "Pausa quando a aba está oculta e com movimento reduzido.",
    ],
    accessibility:
      "Movimento decorativo: desligado em reduced-motion. A página não perde informação sem ele.",
    params: { speed: false, glow: false },
    related: ["refraction", "orbs", "matrix-rain"],
    tags: ["webgl", "shader", "gpu"],
  },
  {
    id: "depth-3d",
    name: "Animações 3D",
    family: "Profundidade",
    summary:
      "Perspectiva, rotação e camadas a diferentes profundidades para dar volume a uma superfície.",
    demo: "depth",
    technique:
      "perspective no contentor e rotateX/rotateY calculados a partir do ponteiro, com limite de ângulo e retorno suave.",
    tier: "js",
    difficulty: "média",
    componentIds: ["3d-card", "container-scroll"],
    styleId: "spatial",
    requirements: ["Nenhuma dependência; CSS transforms."],
    performance: [
      "Anima apenas transform: fica na composição. Sombras e blur nas camadas é que custam.",
      "Em mobile, reduz ou desliga a inclinação.",
    ],
    accessibility:
      "Profundidade decorativa: existe sempre uma versão sem inclinação e o conteúdo não fica cortado.",
    params: { speed: false, glow: false },
    related: ["glass-cards", "orbs", "liquid-navigation"],
    tags: ["3d", "perspective", "transform"],
  },
  {
    id: "orbs",
    name: "Orbs",
    family: "Profundidade",
    summary:
      "Esferas com núcleo luminoso, aros orbitais e reflexos: volume sem WebGL.",
    demo: "orb",
    technique:
      "Gradientes radiais sobrepostos, sombra interior, aros com rotação contínua e um brilho que percorre a superfície.",
    tier: "css",
    difficulty: "média",
    componentIds: ["fluid-orb", "matrix-orb"],
    styleId: "spatial",
    requirements: ["Nenhuma dependência."],
    performance: [
      "Aros em rotação são baratos (transform). O halo com blur é o que pesa.",
      "Limita o número de orbs animados por ecrã.",
    ],
    accessibility: "Decorativo; se representar estado, precisa de rótulo textual além da cor.",
    params: { speed: true, glow: true },
    related: ["depth-3d", "particles", "shaders"],
    tags: ["orb", "gradient", "spatial"],
  },
  {
    id: "text-animations",
    name: "Animações de texto",
    family: "Tipografia",
    summary:
      "Texto que se escreve, resolve de desfocado ou recebe uma faixa de luz, sem bloquear a leitura.",
    demo: "reveal",
    technique:
      "Intervalo por carácter ou gradiente em background-clip: text; o texto final existe no DOM e é anunciado.",
    tier: "js",
    difficulty: "baixa",
    componentIds: ["typing-animation", "shiny-text", "split-text"],
    styleId: "editorial",
    requirements: ["Nenhuma dependência."],
    performance: [
      "Animar background-position é mais barato do que repintar texto por palavra.",
      "Evita animações de texto longas em parágrafos densos.",
    ],
    accessibility:
      "aria-label ou texto completo visível; o utilizador não espera pela animação para ler.",
    params: { speed: false, glow: false },
    related: ["microinteractions", "transitions", "depth-3d"],
    tags: ["text", "typing", "gradient"],
  },
  {
    id: "transitions",
    name: "Transições",
    family: "Navegação",
    summary:
      "Continuidade entre estados ou rotas: o conteúdo entra com deslocação curta em vez de aparecer seco.",
    demo: "transition",
    technique:
      "View Transitions quando disponível; fallback é troca instantânea. A demo usa transições CSS com estado.",
    tier: "css",
    difficulty: "média",
    componentIds: ["codrops-page-transitions"],
    styleId: "minimal",
    requirements: [
      "View Transitions é progressivo: sem suporte, a navegação continua instantânea.",
      "Altura reservada para não provocar layout shift.",
    ],
    performance: [
      "Uma transição por navegação; nunca encadear animações de entrada em cada elemento.",
      "Duração curta (≤320 ms) para não atrasar a leitura.",
    ],
    accessibility:
      "Respeita reduced-motion e mantém o foco no destino; não anuncia a animação.",
    params: { speed: false, glow: false },
    related: ["liquid-navigation", "microinteractions", "text-animations"],
    tags: ["transition", "route", "css"],
  },
  {
    id: "magnetic",
    name: "Efeitos magnéticos",
    family: "Interação",
    summary:
      "Um controlo que se aproxima ligeiramente do ponteiro e volta ao lugar com uma mola.",
    demo: "magnetic",
    technique:
      "Distância ao centro convertida em translate, com limite e regresso por transição. Área de atração limitada.",
    tier: "js",
    difficulty: "baixa",
    componentIds: ["magnet"],
    requirements: ["Nenhuma dependência; desligado em toque."],
    performance: ["Só transform; se o alvo for grande, limita o handler ao botão."],
    accessibility:
      "O alvo nunca sai do alcance do ponteiro e o foco por teclado continua visível.",
    params: { speed: false, glow: false },
    related: ["pointer-follow", "microinteractions", "liquid-navigation"],
    tags: ["magnet", "pointer", "button"],
  },
  {
    id: "interactive-backgrounds",
    name: "Fundos interativos",
    family: "Fundos",
    summary:
      "Grelha, luz ou campo que reage ao ponteiro sem se tornar o assunto da página.",
    demo: "spotlight",
    technique:
      "Gradiente radial posicionado por variáveis CSS sobre uma grelha estática; o movimento é do gradiente, não da grelha.",
    tier: "css",
    difficulty: "baixa",
    componentIds: ["spotlight", "animated-grid"],
    styleId: "aurora",
    requirements: ["Nenhuma dependência."],
    performance: [
      "Repintar um gradiente grande a cada pointermove tem custo: usa will-change com moderação.",
      "Em mobile, posiciona a luz uma vez e desliga o seguimento.",
    ],
    accessibility:
      "Nunca colocar texto pequeno na zona mais clara sem medir contraste.",
    params: { speed: false, glow: true },
    related: ["pointer-follow", "particles", "matrix-rain"],
    tags: ["background", "spotlight", "grid"],
  },
  {
    id: "glass-cards",
    name: "Cartões tridimensionais",
    family: "Superfícies",
    summary:
      "Cartões com camadas a diferentes profundidades, inclinação pequena e brilho na borda.",
    demo: "tilt",
    technique:
      "translateZ por camada dentro de um contentor com perspective, inclinação limitada e retorno por transição.",
    tier: "js",
    difficulty: "média",
    componentIds: ["3d-card", "magic-card"],
    styleId: "liquid-glass",
    requirements: ["CSS transforms 3D; sem suporte, fica o cartão plano."],
    performance: [
      "Camadas promovidas: duas ou três, não dez.",
      "Desliga a inclinação em ecrãs pequenos para não cortar conteúdo.",
    ],
    accessibility:
      "Estado sem inclinação obrigatório; o foco de teclado não pode depender do movimento.",
    params: { speed: false, glow: false },
    related: ["depth-3d", "liquid-glass", "refraction"],
    tags: ["card", "3d", "glass"],
  },
  {
    id: "liquid-navigation",
    name: "Navegação animada",
    family: "Navegação",
    summary:
      "Um indicador que desliza entre itens e uma doca que amplia perto do cursor, sem perder o alvo.",
    demo: "dock",
    technique:
      "Indicador posicionado por layout medido e escala calculada por distância; aria-current marca o item ativo.",
    tier: "js",
    difficulty: "média",
    componentIds: ["dock", "floating-dock"],
    styleId: "liquid-glass",
    requirements: ["Alvos ≥44 px, mesmo com ampliação."],
    performance: [
      "Medir posições só quando o layout muda, não em cada frame.",
      "Ampliação por transform para não provocar layout.",
    ],
    accessibility:
      "Nome acessível por ícone, aria-current no item ativo e foco visível; a doca não cobre conteúdo essencial.",
    params: { speed: false, glow: false },
    related: ["transitions", "magnetic", "microinteractions"],
    tags: ["navigation", "dock", "indicator"],
  },
  {
    id: "aurora",
    name: "Aurora",
    family: "Fundos",
    summary:
      "Faixas de cor que se deslocam devagar atrás do conteúdo, com grão para evitar banding nos gradientes.",
    demo: "aurora",
    technique:
      "Camadas de gradiente cónico e radial em blend-mode screen, deslocadas por animação de transform, com uma textura de ruído estática por cima.",
    tier: "css",
    difficulty: "baixa",
    componentIds: ["magic-card", "spotlight"],
    styleId: "aurora",
    requirements: [
      "Nenhuma dependência.",
      "Um fundo escuro por baixo; em fundo claro as faixas saturadas baixam o contraste do texto.",
    ],
    performance: [
      "Duas ou três camadas animadas por transform; blur em cada camada multiplica o custo.",
      "Grão em SVG inline em vez de imagem reduz pedidos, mas tem de ser pequeno e repetido.",
    ],
    accessibility:
      "As faixas ficam atrás do texto com contraste medido; movimento desligado em reduced-motion.",
    params: { speed: true, glow: true },
    related: ["particles", "shaders", "interactive-backgrounds"],
    tags: ["aurora", "gradient", "background"],
  },
  {
    id: "particle-text",
    name: "Particle Text",
    family: "Tipografia",
    summary:
      "Um texto desenhado num buffer e reconstruído por centenas de partículas que se afastam do ponteiro e voltam ao lugar.",
    demo: "particle-text",
    technique:
      "Canvas 2D: o texto é desenhado fora do ecrã, os pixels com alpha são amostrados em pontos e cada partícula persegue o alvo com mola, com repulsão radial perto do ponteiro.",
    tier: "js",
    difficulty: "média",
    componentIds: ["split-text", "particles"],
    styleId: "editorial",
    requirements: [
      "Canvas 2D e um buffer fora do ecrã com o mesmo tamanho do palco.",
      "O texto real no DOM, para leitores de ecrã e para quando o canvas falha.",
    ],
    performance: [
      "O custo é partículas × frame: 1500 é o limite seguro neste palco; acima disso reduz o passo da amostragem.",
      "A cor é relida a cada 90 frames em vez de a cada frame, para não forçar recálculo de estilo.",
    ],
    accessibility:
      "O texto completo está num elemento `sr-only`; o canvas é `aria-hidden` e com movimento reduzido desenha o mesmo texto em partículas estáticas.",
    params: { speed: false, glow: false },
    related: ["text-animations", "kinetic-type", "pointer-follow"],
    tags: ["canvas", "particles", "text", "pointer"],
  },
  {
    id: "liquid-metal",
    name: "Liquid Metal",
    family: "Vidro e refração",
    summary:
      "Uma superfície metálica que respira e ondula, com um reflexo que atravessa o material.",
    demo: "liquid-metal",
    technique:
      "Gradiente cónico com paragens claras e escuras para simular metal, deslocado por feTurbulence + feDisplacementMap, com uma faixa de brilho em mix-blend-mode screen.",
    tier: "css",
    difficulty: "média",
    componentIds: ["fluid-orb", "border-beam"],
    styleId: "liquid-glass",
    requirements: [
      "Filtros SVG aplicados a HTML, com fallback para o gradiente sem deslocamento.",
      "Um único filtro por página; cada filtro novo custa memória de GPU.",
    ],
    performance: [
      "feDisplacementMap sobre uma área grande é reavaliado quando o conteúdo muda: mantém o blob pequeno.",
      "A faixa de brilho é um gradiente composto, não um blur animado.",
    ],
    accessibility:
      "Material puramente decorativo; com movimento reduzido fica a forma estática e o contraste do texto ao lado não depende dela.",
    params: { speed: true, glow: true },
    related: ["liquid-glass", "refraction", "particle-sphere"],
    tags: ["metal", "chrome", "svg", "material"],
  },
  {
    id: "holographic-card",
    name: "Holographic Card",
    family: "Superfícies",
    summary:
      "Um cartão com folha iridescente: o espectro desloca-se com a inclinação e o brilho segue o ponteiro.",
    demo: "holo",
    technique:
      "Gradiente cónico multicolor em mix-blend-mode color-dodge, inclinação 3D a partir do ponteiro e um reflexo radial em overlay.",
    tier: "js",
    difficulty: "média",
    componentIds: ["3d-card", "magic-card"],
    styleId: "spatial",
    requirements: ["CSS transforms 3D e mix-blend-mode; sem suporte, fica o cartão plano com gradiente."],
    performance: [
      "Só transform e opacidade: a rotação do gradiente é uma animação composta.",
      "Evita blur grande sobre o gradiente; o brilho é um radial-gradient pequeno.",
    ],
    accessibility:
      "A inclinação é decorativa e existe um estado sem movimento; o texto do cartão mantém contraste sobre o pior caso do gradiente.",
    params: { speed: false, glow: false },
    related: ["glass-cards", "depth-3d", "liquid-metal"],
    tags: ["holographic", "card", "iridescent", "tilt"],
  },
  {
    id: "particle-sphere",
    name: "Particle Sphere",
    family: "Profundidade",
    summary:
      "Uma esfera de pontos em rotação, com perspetiva e profundidade lidas pela opacidade e pelo tamanho.",
    demo: "sphere",
    technique:
      "Distribuição em espiral áurea sobre a esfera, rotação em dois eixos e projeção em perspetiva para um canvas 2D; a inclinação segue o ponteiro.",
    tier: "js",
    difficulty: "média",
    componentIds: ["globe", "matrix-orb"],
    styleId: "spatial",
    requirements: ["Canvas 2D; nenhuma dependência 3D necessária para este efeito."],
    performance: [
      "620 pontos desenhados por frame é barato; o custo escondido é ordenar a lista por profundidade.",
      "DPR limitado a 2 e pintura parada quando a aba está oculta.",
    ],
    accessibility:
      "Decorativo e `aria-hidden`; se representar dados, a mesma informação tem de existir em texto.",
    params: { speed: false, glow: false },
    related: ["orbs", "depth-3d", "particle-text"],
    tags: ["sphere", "particles", "3d", "canvas"],
  },
  {
    id: "rgb-glitch",
    name: "RGB Glitch",
    family: "Tipografia",
    summary:
      "Separação de canais e cortes horizontais que quebram o texto por instantes, como um sinal perdido.",
    demo: "glitch",
    technique:
      "Duas cópias do texto em pseudo-elementos, deslocadas em X e recortadas com `clip-path` por keyframes em passos, em intervalos irregulares.",
    tier: "css",
    difficulty: "baixa",
    componentIds: ["decrypted-text", "matrix-orb"],
    styleId: "terminal-ui",
    requirements: ["Pseudo-elementos com `content: attr(data-text)`; nenhuma dependência."],
    performance: ["Só transform e clip-path; não repinta o layout nem mede texto por frame."],
    accessibility:
      "O texto base permanece legível e estático em reduced-motion; a animação decorativa é `aria-hidden` pelos pseudo-elementos.",
    params: { speed: false, glow: false },
    related: ["text-animations", "matrix-rain", "kinetic-type"],
    tags: ["glitch", "text", "rgb", "terminal"],
  },
  {
    id: "kinetic-type",
    name: "Kinetic Typography",
    family: "Tipografia",
    summary:
      "Três linhas de tipografia em velocidades e escalas diferentes, com máscara nas margens para o movimento não cortar a leitura.",
    demo: "kinetic",
    technique:
      "Marquee CSS com conteúdo duplicado, `mask-image` nas extremidades e durações distintas por linha; a terceira linha usa contorno em vez de preenchimento.",
    tier: "css",
    difficulty: "baixa",
    componentIds: ["marquee", "logo-loop"],
    styleId: "editorial",
    requirements: ["Nenhuma dependência; a faixa fica estática quando o movimento é reduzido."],
    performance: ["Duas cópias por linha, animadas por transform; nada é medido em JavaScript."],
    accessibility:
      "Puramente decorativo e `aria-hidden`; qualquer mensagem real existe fora da faixa animada.",
    params: { speed: true, glow: false },
    related: ["text-animations", "particle-text", "transitions"],
    tags: ["kinetic", "typography", "marquee", "motion"],
  },
  {
    id: "microinteractions",
    name: "Microinterações",
    family: "Interação",
    summary:
      "Pressão, confirmação e cópia: respostas curtas que confirmam uma ação sem animação de espetáculo.",
    demo: "shimmer",
    technique:
      "Estados explícitos de hover, pressão e confirmação, com durações de 90–220 ms e feedback também textual.",
    tier: "css",
    difficulty: "baixa",
    componentIds: ["shimmer-button", "sonner"],
    styleId: "minimal",
    requirements: ["Nenhuma dependência."],
    performance: ["Transições de opacidade e transform; nada que repinte a página."],
    accessibility:
      "A confirmação não pode ser só cor: muda o texto ou usa aria-live. O foco mantém-se visível.",
    params: { speed: false, glow: false },
    related: ["text-animations", "magnetic", "transitions"],
    tags: ["micro", "feedback", "button"],
  },
  {
    id: "constellation",
    name: "Constellation Network",
    family: "Fundos",
    summary:
      "Uma rede de pontos que se ligam por proximidade e se afastam do ponteiro, como uma constelação viva.",
    demo: "constellation",
    technique:
      "Canvas 2D com nós em movimento lento, arestas desenhadas apenas abaixo de um raio e repulsão radial perto do ponteiro. A densidade adapta-se à área do palco.",
    tier: "js",
    difficulty: "média",
    componentIds: ["particles", "matrix-orb"],
    styleId: "aurora",
    requirements: [
      "Canvas 2D; nenhuma dependência.",
      "O número de nós é limitado pela área para o par a par não crescer sem controlo.",
    ],
    performance: [
      "O custo é nós²: 96 nós é o limite neste palco; acima disso a lista de arestas domina o frame.",
      "Com movimento reduzido desenha a rede estática e não inicia o loop.",
    ],
    accessibility:
      "Canvas decorativo e aria-hidden; a informação nunca depende das ligações nem do ponteiro.",
    params: { speed: false, glow: false },
    related: ["particles", "interactive-backgrounds", "particle-sphere"],
    tags: ["network", "particles", "pointer", "canvas"],
  },
  {
    id: "flow-field",
    name: "Flow Field",
    family: "Fundos",
    summary:
      "Centenas de partículas seguem um campo vetorial e deixam rastos de cor; o ponteiro dobra a corrente.",
    demo: "flow-field",
    technique:
      "Canvas 2D com um campo de ângulos por seno e cosseno, partículas com vida curta e rastos desenhados entre a posição anterior e a atual. A cor mistura o acento da paleta com azul.",
    tier: "js",
    difficulty: "média",
    componentIds: ["animated-grid", "particles"],
    styleId: "aurora",
    requirements: ["Canvas 2D; a velocidade lê a variável --ddx-speed."],
    performance: [
      "O rasto é uma linha por partícula: 640 partículas é o teto neste palco.",
      "O campo é avaliado por partícula e por frame; não há física nem colisões.",
    ],
    accessibility:
      "Decorativo e aria-hidden; com movimento reduzido é desenhado um único frame estático.",
    params: { speed: true, glow: false },
    related: ["constellation", "particles", "aurora"],
    tags: ["flow", "particles", "field", "canvas"],
  },
  {
    id: "glass-cube",
    name: "Glass Cube",
    family: "Vidro e refração",
    summary:
      "Um cubo de vidro com seis faces translúcidas, um núcleo luminoso e rotação lenta em perspetiva.",
    demo: "glass-cube",
    technique:
      "CSS 3D transforms com seis faces em backdrop-filter, gradientes especulares e um halo radial. A rotação é uma animação composta; o núcleo lê --ddx-glow.",
    tier: "css",
    difficulty: "média",
    componentIds: ["3d-card", "fluid-orb"],
    styleId: "liquid-glass",
    requirements: [
      "transform-style: preserve-3d e backdrop-filter; sem suporte fica um cubo opaco.",
      "Uma face por lado, sem filtros SVG adicionais.",
    ],
    performance: [
      "Seis faces com backdrop-filter são o custo principal; mantém o cubo abaixo de 180 px.",
      "A rotação é feita em transform e desliga com movimento reduzido.",
    ],
    accessibility:
      "Objeto puramente decorativo e aria-hidden; a página não perde informação sem ele.",
    params: { speed: true, glow: true },
    related: ["liquid-glass", "refraction", "liquid-metal"],
    tags: ["cube", "glass", "3d", "css"],
  },
  {
    id: "gooey",
    name: "Gooey Filter",
    family: "Superfícies",
    summary:
      "Formas separadas que se fundem quando se aproximam e se separam de novo, como líquido com tensão superficial.",
    demo: "gooey",
    technique:
      "Filtro SVG com feGaussianBlur seguido de uma feColorMatrix que amplifica o alpha, aplicado a um grupo de blobs. O ponteiro desloca o grupo por CSS variables, sem recalcular o filtro em JavaScript.",
    tier: "css",
    difficulty: "média",
    componentIds: ["blob-cursor", "fluid-orb"],
    styleId: "liquid-glass",
    requirements: [
      "Filtros SVG aplicados a HTML, com um id único por instância da demonstração.",
      "Formas opacas: o filtro usa o alpha para criar a ponte entre blobs.",
    ],
    performance: [
      "O raio do blur define o custo; manter o filtro limitado à área dos blobs evita reamostrar o palco inteiro.",
      "A deslocação por transform não volta a avaliar o filtro.",
    ],
    accessibility:
      "Formas decorativas e aria-hidden. Com movimento reduzido ficam estáticas e nenhuma informação depende da fusão.",
    params: { speed: false, glow: true },
    related: ["liquid-metal", "orbs", "morph"],
    tags: ["gooey", "filter", "blobs", "liquid"],
  },
  {
    id: "moire",
    name: "Moiré",
    family: "Textura",
    summary:
      "Duas grelhas quase alinhadas produzem um padrão de interferência que se move sem que nenhuma linha se desloque muito.",
    demo: "moire",
    technique:
      "Duas camadas com repeating-linear-gradient rodam em sentidos opostos e combinam-se com mix-blend-mode. A ilusão vem da diferença de ângulo e frequência, não de um shader.",
    tier: "css",
    difficulty: "baixa",
    componentIds: ["animated-grid", "flickering-grid"],
    styleId: "aurora",
    requirements: [
      "Nenhuma dependência; mix-blend-mode é suportado em todos os browsers atuais.",
      "Linhas finas: abaixo de 2 px o padrão desaparece em ecrãs de alta densidade.",
    ],
    performance: [
      "Apenas transform e opacidade são animados; o blend é resolvido na composição.",
      "Duas camadas em ecrã inteiro são baratas; muitas cópias sobrepostas deixam de ser.",
    ],
    accessibility:
      "Padrão puramente decorativo. O movimento pára com prefers-reduced-motion e nunca é a única indicação de estado.",
    params: { speed: true, glow: false },
    related: ["halftone", "interactive-backgrounds", "particles"],
    tags: ["moire", "pattern", "blend", "texture"],
  },
  {
    id: "halftone",
    name: "Halftone",
    family: "Textura",
    summary:
      "Uma imagem ou gradiente reconstruído por pontos de tamanho variável, como impressão a uma cor.",
    demo: "halftone",
    technique:
      "Grelha de radial-gradient repetida como máscara sobre uma forma com gradiente; a posição da máscara anima para dar a sensação de impressão em movimento.",
    tier: "css",
    difficulty: "baixa",
    componentIds: ["noise", "spotlight"],
    styleId: "editorial",
    requirements: [
      "mask-image com suporte a gradientes repetidos.",
      "Um fundo com contraste suficiente para os pontos continuarem visíveis.",
    ],
    performance: [
      "A máscara é uma imagem composta: animar a posição é barato, mudar o tamanho dos pontos obriga a repintar.",
      "Em áreas grandes, limita a demonstração a um bloco em vez da página inteira.",
    ],
    accessibility:
      "Textura decorativa e aria-hidden; o texto ao lado mantém contraste próprio e não depende dos pontos.",
    params: { speed: true, glow: true },
    related: ["moire", "rgb-glitch", "text-animations"],
    tags: ["halftone", "print", "dots", "mask"],
  },
  {
    id: "caustics",
    name: "Caustics",
    family: "Materiais",
    summary:
      "Padrões de luz que uma superfície de água projeta num fundo, com movimento lento e brilho concentrado.",
    demo: "caustics",
    technique:
      "Três gradientes radiais amplos, desfocados e combinados com color-dodge sobre uma base escura, deslocados por animações de transform em durações diferentes.",
    tier: "css",
    difficulty: "média",
    componentIds: ["ripple-distortion", "lens"],
    styleId: "liquid-glass",
    requirements: [
      "mix-blend-mode e filter: blur em elementos grandes.",
      "Uma base escura: caustics precisam de contraste para ler como luz.",
    ],
    performance: [
      "O blur é o custo principal; três camadas desfocadas num palco pequeno são aceitáveis, em ecrã inteiro não.",
      "Animar transform em vez do raio do blur mantém a camada composta.",
    ],
    accessibility:
      "Luz decorativa: a demonstração é aria-hidden e fica estática com movimento reduzido, sem alterar o contraste do texto.",
    params: { speed: true, glow: true },
    related: ["refraction", "liquid-glass", "prism"],
    tags: ["caustics", "light", "water", "material"],
  },
  {
    id: "ripple",
    name: "Click Ripple",
    family: "Interação",
    summary:
      "Anéis que nascem no ponto exato do clique e se dissipam, confirmando onde a superfície foi tocada.",
    demo: "ripple",
    technique:
      "pointerdown mede a posição relativa ao palco, cria um anel com coordenadas em percentagem e remove-o após a animação. Os anéis antigos são limitados para não acumular elementos.",
    tier: "js",
    difficulty: "baixa",
    componentIds: ["click-spark", "ripple-distortion"],
    styleId: "minimal",
    requirements: [
      "Pointer events; em teclado a confirmação tem de existir por outro meio.",
      "Limpeza dos temporizadores no unmount, para não atualizar estado depois de sair.",
    ],
    performance: [
      "Cada anel é um elemento composto com uma animação curta; o limite de seis evita acumulação.",
      "Nada é medido por frame: só no momento do clique.",
    ],
    accessibility:
      "O efeito é decorativo e não substitui feedback de foco ou de pressão. Com movimento reduzido os anéis aparecem sem expansão.",
    params: { speed: false, glow: true },
    related: ["microinteractions", "pointer-follow", "magnetic"],
    tags: ["ripple", "click", "feedback", "canvas-free"],
  },
  {
    id: "isometric",
    name: "Isometric Scene",
    family: "Profundidade",
    summary:
      "Uma grelha axonométrica com volumes extrudidos, sem perspetiva e com leitura de profundidade imediata.",
    demo: "isometric",
    technique:
      "Contentor com rotateX e rotateZ fixos, grelha desenhada em gradientes repetidos e blocos construídos com translateZ e faces laterais. Uma linha de varrimento percorre a cena.",
    tier: "css",
    difficulty: "média",
    componentIds: ["3d-card", "3d-globe"],
    styleId: "spatial",
    requirements: [
      "transform-style: preserve-3d e perspective definida no contentor.",
      "Ordem de pintura explícita: sem ela os blocos sobrepõem-se mal.",
    ],
    performance: [
      "Geometria estática: só a linha de varrimento e a rotação lenta são animadas por transform.",
      "Evita blur nas faces; a profundidade vem da geometria e da cor, não de filtros.",
    ],
    accessibility:
      "Cena decorativa e aria-hidden. A rotação pára com movimento reduzido e nenhum conteúdo é apresentado apenas em 3D.",
    params: { speed: true, glow: false },
    related: ["depth-3d", "glass-cube", "orbs"],
    tags: ["isometric", "grid", "3d", "scene"],
  },
  {
    id: "wave-grid",
    name: "Wave Grid",
    family: "Fundos",
    summary:
      "Uma grelha de pontos em perspetiva cujas linhas sobem e descem como uma onda, e que responde ao ponteiro.",
    demo: "wave-grid",
    technique:
      "Canvas 2D: linhas projetadas com profundidade ao quadrado, deslocamento por seno dependente da profundidade e um levantamento local quando o ponteiro está perto dessa linha.",
    tier: "js",
    difficulty: "média",
    componentIds: ["animated-grid", "particles"],
    styleId: "aurora",
    requirements: [
      "Canvas 2D e uma altura de horizonte fixa para a projeção.",
      "DPR limitado a 2 para não multiplicar pontos sem ganho visível.",
    ],
    performance: [
      "O custo é linhas × colunas por frame; 30 × 16 pontos é barato e suficiente para a ilusão.",
      "O loop pára quando a aba está oculta e desenha um único frame com movimento reduzido.",
    ],
    accessibility:
      "Fundo decorativo e aria-hidden; o ponteiro só altera a amplitude e nenhuma informação depende da onda.",
    params: { speed: false, glow: false },
    related: ["particles", "flow-field", "interactive-backgrounds"],
    tags: ["grid", "wave", "perspective", "canvas"],
  },
  {
    id: "morph",
    name: "Shape Morph",
    family: "Superfícies",
    summary:
      "Uma superfície orgânica que muda de silhueta sem saltos, entre quatro formas de border-radius diferentes.",
    demo: "morph",
    technique:
      "Quatro valores de border-radius em keyframes, combinados com um gradiente cónico e um aro interior; a transição é interpolada pelo browser entre formas compatíveis.",
    tier: "css",
    difficulty: "baixa",
    componentIds: ["fluid-orb", "blur-fade"],
    styleId: "liquid-glass",
    requirements: [
      "Nenhuma dependência; border-radius anima em todos os browsers atuais.",
      "Formas com o mesmo número de cantos para a interpolação ser previsível.",
    ],
    performance: [
      "border-radius animado provoca repaint da forma; manter o elemento pequeno evita custo visível.",
      "O aro e o núcleo usam opacidade e transform, que ficam na composição.",
    ],
    accessibility:
      "Forma decorativa e aria-hidden; com movimento reduzido assume uma das silhuetas e fica estática.",
    params: { speed: true, glow: true },
    related: ["gooey", "orbs", "liquid-metal"],
    tags: ["morph", "border-radius", "surface", "organic"],
  },
  {
    id: "prism",
    name: "Prism Dispersion",
    family: "Vidro e refração",
    summary:
      "Um feixe branco atravessa um prisma de vidro e sai separado num espectro, com o vidro a ler-se pela luz.",
    demo: "prism",
    technique:
      "Triângulo em clip-path com backdrop-filter, feixe branco em gradiente e leque espectral em conic-gradient desfocado, combinados com mix-blend-mode: screen.",
    tier: "css",
    difficulty: "média",
    componentIds: ["lens", "border-beam"],
    styleId: "liquid-glass",
    requirements: [
      "clip-path e backdrop-filter no mesmo elemento podem exigir uma camada extra em alguns browsers.",
      "Uma base escura: o espectro só lê como luz sobre fundo escuro.",
    ],
    performance: [
      "O blur do leque espectral é o custo principal; um único elemento desfocado é suficiente.",
      "O feixe e o vidro são estáticos; só a intensidade muda com o parâmetro de brilho.",
    ],
    accessibility:
      "Ilustração ótica decorativa e aria-hidden; não transporta informação e fica estática com movimento reduzido.",
    params: { speed: true, glow: true },
    related: ["refraction", "liquid-glass", "caustics"],
    tags: ["prism", "dispersion", "spectrum", "glass"],
  },
  {
    id: "ascii",
    name: "ASCII Render",
    family: "Tipografia",
    summary:
      "Texto reconstruído por caracteres de densidade variável, como um ecrã de terminal a desenhar uma imagem.",
    demo: "ascii",
    technique:
      "O texto é desenhado num canvas fora do ecrã, os pixels são amostrados numa grelha e cada célula recebe um glifo de uma rampa de densidade. Uma linha de varrimento altera o brilho local.",
    tier: "js",
    difficulty: "média",
    componentIds: ["decrypted-text", "typing-animation"],
    styleId: "terminal-ui",
    requirements: [
      "Canvas 2D com leitura de pixels (getImageData).",
      "O texto real no DOM, para leitores de ecrã e para quando o canvas falha.",
    ],
    performance: [
      "A amostragem só acontece no resize; por frame são desenhados apenas os glifos já calculados.",
      "Com movimento reduzido é desenhado um único frame com a linha de varrimento fixa.",
    ],
    accessibility:
      "O canvas é aria-hidden e o texto completo existe num elemento sr-only; a versão ASCII é uma representação, não o conteúdo.",
    params: { speed: false, glow: false },
    related: ["rgb-glitch", "text-animations", "particle-text"],
    tags: ["ascii", "text", "canvas", "terminal"],
  },

  // 0.33 — real WebGL objects, each built from geometry and light.
  {
    id: "crystal-lattice",
    name: "Crystal Lattice",
    family: "3D e geometria",
    summary:
      "Um cristal facetado com transmissão, aro luminoso e fragmentos que flutuam à volta da forma.",
    demo: "crystal",
    technique:
      "Three.js com IcosahedronGeometry, MeshPhysicalMaterial com transmissão e IOR, EdgesGeometry para as arestas e tetraedros em órbita. A cor e a velocidade são controlos reais.",
    tier: "webgl",
    difficulty: "média",
    componentIds: ["fluid-orb", "3d-globe"],
    requirements: [
      "WebGL 2 disponível; sem contexto, a moldura mostra a descrição em vez de um objecto falso.",
      "Carregamento a pedido: three.js só é importado quando a demonstração entra no ecrã.",
    ],
    performance: [
      "O ciclo de desenho pára fora do ecrã e quando o separador fica oculto.",
      "DPR limitado a 2 e uma única geometria por cena; nada é recriado por frame.",
    ],
    accessibility:
      "O canvas é decorativo e tem uma descrição textual; os controlos são botões e um intervalo com nome. Com movimento reduzido não há rotação automática.",
    params: { speed: false, glow: false },
    related: ["orbs", "shaders", "glass-cube"],
    tags: ["3d", "crystal", "transmission", "three.js"],
  },
  {
    id: "ringed-planet",
    name: "Ringed Planet",
    family: "3D e geometria",
    summary:
      "Planeta com anel translúcido, campo de estrelas e luz de contorno, rodando devagar.",
    demo: "planet",
    technique:
      "Three.js: esfera com MeshStandardMaterial, anel RingGeometry inclinado e um BufferGeometry de 420 pontos para as estrelas. Luz direccional e ponto de contorno coloridos.",
    tier: "webgl",
    difficulty: "média",
    componentIds: ["globe", "3d-globe"],
    requirements: [
      "WebGL 2; sem ele fica a descrição e a ligação à fonte, nunca um planeta desenhado em CSS apresentado como 3D.",
      "Arrastar roda o objecto; a roda do rato aproxima entre 2,6 e 6,8 unidades.",
    ],
    performance: [
      "As estrelas são um único objecto de pontos, não 420 elementos do DOM.",
      "O ciclo pára fora do ecrã; o anel é uma geometria de 96 segmentos e não cresce com o zoom.",
    ],
    accessibility:
      "O canvas não recebe foco; os controlos têm nome e estado. A rotação automática desliga com movimento reduzido.",
    params: { speed: false, glow: false },
    related: ["orbs", "particles", "shaders"],
    tags: ["3d", "planet", "space", "three.js"],
  },
  {
    id: "procedural-terrain",
    name: "Procedural Terrain",
    family: "3D e geometria",
    summary:
      "Terreno em arame gerado por ondas, com relevo que muda com a velocidade escolhida.",
    demo: "terrain",
    technique:
      "Three.js: PlaneGeometry com 78×78 segmentos e deslocamento por seno e cosseno no eixo Y; material wireframe e câmara em perspectiva.",
    tier: "webgl",
    difficulty: "alta",
    componentIds: ["animated-grid", "flickering-grid"],
    requirements: [
      "WebGL 2 e uma GPU que aguente 6 084 vértices a 60 fps; o DPR fica limitado a 2.",
      "A geometria é actualizada no buffer existente, sem criar objetos por frame.",
    ],
    performance: [
      "O deslocamento é O(n) por frame; a pausa pára o ciclo por completo.",
      "Com movimento reduzido a onda não avança sozinha.",
    ],
    accessibility:
      "A cena é decorativa e tem descrição textual; a velocidade e a cor são controlos reais, não gestos escondidos.",
    params: { speed: false, glow: false },
    related: ["shaders", "orbs", "particles"],
    tags: ["3d", "terrain", "procedural", "wireframe"],
  },
  {
    id: "torus-knot",
    name: "Metal Torus Knot",
    family: "3D e geometria",
    summary:
      "Nó toroidal metálico com reflexos duros e três acabamentos: ouro, aço e cobalto.",
    demo: "knot",
    technique:
      "Three.js: TorusKnotGeometry com 220 segmentos tubulares e MeshStandardMaterial metálico; três luzes criam o contraste entre faces claras e escuras.",
    tier: "webgl",
    difficulty: "média",
    componentIds: ["fluid-orb", "globe"],
    requirements: [
      "WebGL 2; o material metálico precisa de luz direccional e de contorno para se ler.",
      "Arrastar roda; a roda do rato aproxima; «Repor» volta à câmara inicial.",
    ],
    performance: [
      "Uma geometria de 220×32 segmentos é criada uma vez e reutilizada.",
      "O ciclo pára fora do ecrã e em movimento reduzido desenha só quando há interação.",
    ],
    accessibility:
      "Os acabamentos são botões com nome e aria-pressed; o canvas é decorativo e a descrição está em texto.",
    params: { speed: false, glow: false },
    related: ["orbs", "shaders", "glass-cube"],
    tags: ["3d", "metal", "torus", "three.js"],
  },
  {
    id: "fluid-ink",
    name: "Fluid Ink",
    family: "Fluidos",
    summary:
      "Tinta luminosa que se advecta num campo de ruído e roda à volta do ponteiro, deixando rasto em vez de apagar de imediato.",
    demo: "fluid-ink",
    technique:
      "Canvas 2D com partículas advectadas por um campo de ruído trigonométrico e um vórtice local no ponteiro. O rasto vem de um preenchimento translúcido por frame, não de um solver Navier–Stokes.",
    tier: "js",
    difficulty: "média",
    componentIds: ["fluid-orb", "particles"],
    requirements: [
      "Canvas 2D; nenhuma dependência.",
      "O contentor precisa de altura definida para o canvas medir o campo.",
    ],
    performance: [
      "O custo é por partícula e por frame; o limite de 220 partículas é intencional.",
      "Pausa quando a aba está oculta; em movimento reduzido desenha um único campo estático.",
    ],
    accessibility:
      "A canvas é decorativa e tem descrição textual. A tinta nunca transporta estado nem substitui o foco visível.",
    params: { speed: true, glow: false },
    related: ["liquid-metal", "particles", "flow-field"],
    tags: ["fluid", "canvas", "pointer", "ink"],
  },
  {
    id: "dispersion",
    name: "Chromatic Dispersion",
    family: "Vidro e refração",
    summary:
      "Esfera de vidro que refrata uma sala iluminada e separa vermelho, verde e azul na borda, como uma lente real.",
    demo: "dispersion",
    technique:
      "Um fragment shader WebGL calcula a normal da esfera, refrata o ambiente três vezes com índices ligeiramente diferentes e recombina os canais. Fresnel, realce e aro completam o material.",
    tier: "webgl",
    difficulty: "alta",
    componentIds: ["lens", "fluid-orb"],
    styleId: "liquid-glass",
    requirements: [
      "WebGL 1 com shaders de precisão alta; sem contexto o gradiente de fallback permanece.",
      "DPR limitado a 2; o shader não cria texturas externas.",
    ],
    performance: [
      "Um único triângulo cobre o ecrã: o custo está no shader, não na geometria.",
      "O ciclo pára quando a aba está oculta; em movimento reduzido desenha um frame estático.",
    ],
    accessibility:
      "A esfera é decorativa e tem uma descrição textual. A cor não é a única indicação de nada e o texto da página fica fora do canvas.",
    params: { speed: false, glow: false },
    related: ["refraction", "prism", "caustics"],
    tags: ["glass", "dispersion", "shader", "refraction"],
  },
  {
    id: "magnetic-field",
    name: "Magnetic Field",
    family: "Física",
    summary:
      "Linhas de campo entre dois polos que se dobram na direção do ponteiro, como limalha de ferro sobre uma folha.",
    demo: "magnetic-field",
    technique:
      "Canvas 2D: para cada ponto de uma grelha, soma-se o campo de dois dipolos e do ponteiro e desenha-se um segmento alinhado com o vetor resultante. Os polos orbitam lentamente.",
    tier: "js",
    difficulty: "média",
    componentIds: ["magnet", "particles"],
    requirements: ["Canvas 2D; o campo é recalculado por frame sobre uma grelha fixa."],
    performance: [
      "A grelha é limitada a cerca de 1 400 segmentos; mais pontos tornam-se ruído visual e custo de pintura.",
      "Pausa fora do ecrã; em movimento reduzido desenha um campo estático.",
    ],
    accessibility:
      "O campo é decorativo e descrito em texto; a interação com o ponteiro não revela informação exclusiva.",
    params: { speed: true, glow: false },
    related: ["pointer-follow", "particles", "constellation"],
    tags: ["magnetic", "physics", "field", "canvas"],
  },
  {
    id: "type-particles",
    name: "Type to Particles",
    family: "Tipografia",
    summary:
      "Letras amostradas em milhares de partículas que formam uma palavra, mudam de forma e fogem do ponteiro.",
    demo: "type-particles",
    technique:
      "O texto é desenhado num canvas fora do ecrã e os píxeis opacos tornam-se destinos. Cada partícula persegue o seu destino com amortecimento e recebe repulsão local do ponteiro.",
    tier: "js",
    difficulty: "alta",
    componentIds: ["split-text", "particles"],
    requirements: [
      "Canvas 2D com leitura de píxeis; o texto existe também como nome acessível.",
      "A fonte do sistema é usada para amostrar, sem carregar um ficheiro externo.",
    ],
    performance: [
      "O número de partículas é limitado a 2 400 e o passo de amostragem cresce com a largura.",
      "Pausa quando a aba está oculta; em movimento reduzido mostra a palavra já formada.",
    ],
    accessibility:
      "O canvas é decorativo, a frase está em texto para leitores de ecrã e o ponteiro não é necessário para ler a palavra.",
    params: { speed: true, glow: false },
    related: ["text-animations", "particle-text", "kinetic-type"],
    tags: ["typography", "particles", "canvas", "pointer"],
  },
  {
    id: "ferrofluid",
    name: "Ferrofluid Surface",
    family: "Física",
    summary:
      "Líquido escuro com brilho verde que forma uma massa orgânica e espículas que se movem com o ponteiro.",
    demo: "ferrofluid",
    technique:
      "Canvas 2D com dezoito metaballs suaves, um halo suave, um véu de brilho recortado pela silhueta e espículas afiladas. É uma aproximação visual de ferrofluido, não uma simulação magnetohidrodinâmica.",
    tier: "js",
    difficulty: "alta",
    componentIds: ["fluid-orb", "magnet", "particles"],
    requirements: [
      "Canvas 2D com um canvas auxiliar para recortar o brilho pela silhueta.",
      "O contentor precisa de altura definida; nenhuma imagem ou fonte externa é necessária.",
    ],
    performance: [
      "Dezoito metaballs e sete espículas por frame; o desenho pára fora do ecrã.",
      "Em movimento reduzido desenha uma única massa estática, sem ciclo de animação.",
    ],
    accessibility:
      "O canvas é decorativo e tem descrição textual. O ponteiro altera a forma, mas nunca revela informação necessária.",
    params: { speed: true, glow: true },
    related: ["magnetic-field", "fluid-ink", "liquid-metal"],
    tags: ["ferrofluid", "liquid", "magnetic", "canvas"],
  },
  {
    id: "volumetric-light",
    name: "Volumetric Light",
    family: "Iluminação",
    summary:
      "Feixes de luz atravessam poeira suspensa; o ponteiro move a fonte e revela o volume da cena.",
    demo: "volumetric-light",
    technique:
      "Canvas 2D com 26 feixes aditivos, 120 partículas de poeira e um núcleo luminoso. A luz é uma composição em camadas translúcidas, não um raymarch 3D.",
    tier: "js",
    difficulty: "média",
    componentIds: ["spotlight", "particles"],
    requirements: ["Canvas 2D sem dependências; a fonte começa no canto superior esquerdo."],
    performance: [
      "Vinte e seis feixes e 120 partículas são recalculados por frame, com pausa fora do ecrã.",
      "Movimento reduzido desenha uma composição estática; a opacidade segue o controlo de intensidade.",
    ],
    accessibility:
      "A cena é decorativa e descrita em texto; a posição da luz não transporta estado nem contraste de leitura.",
    params: { speed: true, glow: true },
    related: ["fluid-ink", "caustics", "aurora"],
    tags: ["light", "volumetric", "dust", "canvas"],
  },
];

export const EFFECT_BY_ID = new Map(EFFECT_ENTRIES.map((effect) => [effect.id, effect]));

export const EFFECT_FAMILIES = [...new Set(EFFECT_ENTRIES.map((effect) => effect.family))];

export function effectsForFamily(family: string): EffectEntry[] {
  return EFFECT_ENTRIES.filter((effect) => effect.family === family);
}

export function relatedEffects(effect: EffectEntry, limit = 3): EffectEntry[] {
  return effect.related
    .map((id) => EFFECT_BY_ID.get(id))
    .filter((entry): entry is EffectEntry => Boolean(entry))
    .slice(0, limit);
}
