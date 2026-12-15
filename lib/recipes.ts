/**
 * Design recipes: named combinations of real catalogue entries.
 *
 * A recipe is DevDocX's composition, not a bundle. Each component keeps the
 * licence of its source, the style page explains the technique, and the motion
 * tokens are the ones declared in `app/styles/motion.css`. Nothing here
 * claims a download count, a price or an upstream template.
 */

import { COMPONENT_BY_ID, COMPONENT_SOURCES } from "@/lib/components";
import { STYLE_BY_ID } from "@/lib/styles";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";

export type RecipeMotion = {
  token: string;
  duration: string;
  use: string;
};

export type DesignRecipe = {
  id: string;
  title: string;
  /** The page or product moment this combination is for. */
  intent: string;
  summary: string;
  styleId: string;
  componentIds: string[];
  motion: RecipeMotion[];
  /** Non-negotiable constraints for this composition. */
  rules: string[];
  /** One thing that would break it. */
  avoid: string;
  /** Effect Atlas entries that demonstrate this recipe's motion. */
  effectIds?: string[];
};

export const DESIGN_RECIPES: DesignRecipe[] = [
  {
    id: "product-landing",
    title: "Landing de produto com prova",
    intent: "Primeira visita · conversão",
    summary:
      "Uma entrada que mostra o produto antes de o explicar: fundo calmo, um número real e um único botão com brilho. O resto da página fica estático para o olho descansar.",
    styleId: "liquid-glass",
    componentIds: ["spotlight", "number-ticker", "shimmer-button", "border-beam"],
    motion: [
      { token: "--motion-scene", duration: "520ms", use: "entrada do herói, uma vez" },
      { token: "--motion-base", duration: "220ms", use: "hover do botão e do cartão" },
    ],
    rules: [
      "O número do contador é o valor real do catálogo, não um valor decorativo.",
      "Um só elemento com brilho contínuo; o resto reage apenas a hover ou foco.",
      "O botão mantém contraste AA sem depender do shimmer.",
    ],
    avoid: "Empilhar aurora, feixe e partículas no mesmo ecrã: o texto deixa de ser o foco.",
  },
  {
    id: "dense-dashboard",
    title: "Dashboard técnico denso",
    intent: "Uso diário · muita informação",
    summary:
      "Densidade sem ruído: tabela ordenável, paleta de comandos e placeholders honestos enquanto os dados chegam. O movimento fica reduzido a transições de estado.",
    styleId: "terminal-ui",
    componentIds: ["command", "data-table", "skeleton", "tabs"],
    motion: [
      { token: "--motion-fast", duration: "150ms", use: "abrir e fechar menus" },
      { token: "--motion-instant", duration: "90ms", use: "feedback de pressão" },
    ],
    rules: [
      "Cabeçalhos de tabela com scope e ordenação anunciada.",
      "A paleta abre por atalho e por botão; o foco regressa ao gatilho.",
      "Skeletons apenas onde há espera real.",
    ],
    avoid: "Animar linhas de tabela ao filtrar: quebra a leitura e dispara layout.",
  },
  {
    id: "editorial-portfolio",
    title: "Portfólio editorial",
    intent: "Trabalho autoral · leitura lenta",
    summary:
      "Tipografia grande, revelação por scroll e uma faixa de projectos que pausa. O objectivo é que a página pareça um artigo, não um painel de controlo.",
    styleId: "editorial",
    componentIds: ["text-reveal", "blur-fade", "marquee", "3d-card"],
    motion: [
      { token: "--motion-slow", duration: "320ms", use: "revelação por bloco" },
      { token: "--motion-stagger", duration: "42ms", use: "atraso entre palavras ou cartões" },
    ],
    rules: [
      "O texto completo está no DOM; nada depende de scroll para ser lido.",
      "A faixa tem pausa em hover e em foco por teclado.",
      "Uma única inclinação 3D por ecrã, com versão sem inclinação.",
    ],
    avoid: "Revelar o título palavra a palavra com atraso superior a 400ms no total.",
  },
  {
    id: "saas-home",
    title: "Home de SaaS com movimento contido",
    intent: "Marketing · demonstração",
    summary:
      "Um fundo com movimento lento, um feixe a ligar dois pontos reais e um título com brilho. O movimento existe para mostrar relações, não para encher o ecrã.",
    styleId: "aurora",
    componentIds: ["particles", "animated-beam", "shiny-text", "orbit-circles"],
    motion: [
      { token: "--motion-cinematic", duration: "760ms", use: "entrada de secções, uma vez" },
      { token: "--ease-emphasis", duration: "curva", use: "movimento com desaceleração longa" },
    ],
    rules: [
      "Partículas e órbitas param fora do ecrã e com movimento reduzido.",
      "O feixe liga entidades que existem mesmo na página.",
      "Texto legível sobre o fundo mais claro, medido no tema paper.",
    ],
    avoid: "Usar WebGL para um fundo que um gradiente CSS resolve.",
  },
  {
    id: "catalog-navigation",
    title: "Catálogo com navegação rápida",
    intent: "Descoberta · muitos itens",
    summary:
      "Grelha modular, comparação lado a lado e uma paleta de comandos por cima. Ideal para catálogos em que a pessoa já sabe o que procura.",
    styleId: "bento",
    componentIds: ["bento-grid", "command", "compare", "accordion"],
    motion: [
      { token: "--motion-base", duration: "220ms", use: "abrir painéis e filtros" },
      { token: "--ease-standard", duration: "curva", use: "movimento previsível, sem overshoot" },
    ],
    rules: [
      "A ordem do DOM coincide com a ordem visual em mobile.",
      "O comparador funciona com teclado e tem rótulos nos dois lados.",
      "Filtros aplicados actualizam o URL, para poderem ser partilhados.",
    ],
    avoid: "Grelhas com spans que mudam de posição ao filtrar sem reservar espaço.",
  },
  {
    id: "spatial-experience",
    title: "Experiência espacial com contenção",
    intent: "Demonstração · storytelling",
    summary:
      "Profundidade real em poucos elementos: um cartão que inclina, uma doca que amplia e um dispositivo que se endireita com o scroll. Três gestos, não trinta.",
    styleId: "spatial",
    componentIds: ["3d-card", "floating-dock", "container-scroll", "globe"],
    motion: [
      { token: "--motion-scene", duration: "520ms", use: "entrada e mudança de cena" },
      { token: "--motion-slow", duration: "320ms", use: "transição entre secções" },
    ],
    rules: [
      "Alvos de toque com 44 px mesmo com a doca ampliada.",
      "Perspectiva desligada em prefers-reduced-motion e em ecrãs pequenos.",
      "Uma alternativa textual para o globo e para qualquer cena 3D.",
    ],
    avoid: "Scroll sequestrado: o visitante tem de poder sair da cena a qualquer momento.",
  },
  {
    id: "liquid-glass-surface",
    title: "Superfície de vidro sobre conteúdo real",
    intent: "Produto · camada flutuante",
    summary:
      "Um painel de vidro que lê o que está por baixo: gradiente no corpo, aro especular e refração só na aresta. O fundo tem de ter algo para o vidro mostrar.",
    styleId: "liquid-glass",
    componentIds: ["border-beam", "magic-card", "spotlight", "lens"],
    motion: [
      { token: "--motion-base", duration: "220ms", use: "entrada do painel e hover" },
      { token: "--motion-fast", duration: "150ms", use: "realce do aro" },
    ],
    rules: [
      "Contraste do texto medido contra o pior caso do fundo, não contra o vidro.",
      "Um painel de vidro por ecrã; dois competem pela atenção e pelo compositor.",
      "Refração decorativa: sem ela, o painel continua legível e opaco o suficiente.",
    ],
    avoid: "Vidro sobre fundo liso: sem conteúdo por baixo, é só um retângulo cinzento.",
    effectIds: ["liquid-glass", "refraction"],
  },
  {
    id: "glassmorphism-shell",
    title: "Shell com painéis translúcidos",
    intent: "App · estrutura persistente",
    summary:
      "Barra lateral e cartões com transparência controlada, onde a hierarquia vem da espessura do vidro e não de sombras pesadas.",
    styleId: "glassmorphism",
    componentIds: ["card-spotlight", "animated-beam", "dock"],
    motion: [
      { token: "--motion-fast", duration: "150ms", use: "abrir e fechar painéis" },
      { token: "--motion-instant", duration: "90ms", use: "pressão em controlos" },
    ],
    rules: [
      "Transparência reduzida aumenta a opacidade, não remove conteúdo.",
      "Camadas de vidro empilhadas ficam opacas: no máximo duas.",
      "Texto pequeno nunca sobre a zona mais clara do gradiente.",
    ],
    avoid: "Usar blur para esconder falta de hierarquia — o painel fica bonito e ilegível.",
    effectIds: ["liquid-glass", "glass-cards"],
  },
  {
    id: "matrix-terminal",
    title: "Terminal Matrix legível",
    intent: "Marca · estado de sistema",
    summary:
      "Chuva de glifos como fundo, conteúdo em mono com hierarquia clara. O efeito dá atmosfera; o texto continua a ser o produto.",
    styleId: "terminal-ui",
    componentIds: ["matrix-orb", "streaming-response", "typing-animation", "decrypted-text"],
    motion: [
      { token: "--motion-base", duration: "220ms", use: "revelar linhas de log" },
      { token: "--motion-stagger", duration: "60ms", use: "entrada sequencial de glifos" },
    ],
    rules: [
      "Chuva mascarada antes da coluna de texto, para não competir com a leitura.",
      "Pausa em document.hidden e com prefers-reduced-motion.",
      "Nunca a única indicação de estado: cor acompanhada de palavra.",
    ],
    avoid: "Verde saturado em texto pequeno sobre fundo preto: mede o contraste antes.",
    effectIds: ["matrix-rain", "text-animations"],
  },
  {
    id: "particles-atmosphere",
    title: "Atmosfera de partículas",
    intent: "Herói · profundidade",
    summary:
      "Poucas partículas, movimento lento e um feixe de fundo. Dá profundidade a uma página que, de outra forma, seria plana.",
    styleId: "aurora",
    componentIds: ["particles", "background-beams", "noise"],
    motion: [
      { token: "--motion-scene", duration: "520ms", use: "entrada do herói" },
      { token: "--motion-slow", duration: "320ms", use: "deslocação das camadas" },
    ],
    rules: [
      "Máximo ~60 partículas; acima disso o custo de composição nota-se em mobile.",
      "Grão estático em vez de animado: animar ruído repinta a área toda.",
      "Com movimento reduzido, as partículas ficam paradas e continuam a dar textura.",
    ],
    avoid: "Partículas por cima do texto: baixam o contraste sem acrescentar informação.",
    effectIds: ["particles", "interactive-backgrounds"],
  },
  {
    id: "ai-workspace",
    title: "Workspace de IA com estado honesto",
    intent: "Ferramenta · conversa e streaming",
    summary:
      "Campo de prompt, resposta em streaming, esqueletos e confirmações discretas. O utilizador sabe sempre se está a pensar, a escrever ou à espera dele.",
    styleId: "minimal",
    componentIds: ["ai-prompt-box", "streaming-response", "skeleton", "sonner"],
    motion: [
      { token: "--motion-fast", duration: "150ms", use: "estado do botão de enviar" },
      { token: "--motion-instant", duration: "90ms", use: "feedback de pressão" },
    ],
    rules: [
      "Estado de erro visível e recuperável; nunca um spinner infinito.",
      "Streaming com região aria-live moderada, sem anunciar cada token.",
      "Custo e limites da API declarados antes do primeiro pedido.",
    ],
    avoid: "Animar a resposta palavra a palavra com atraso artificial: atrasa a leitura.",
    effectIds: ["text-animations", "microinteractions"],
  },
  {
    id: "mobile-first-flow",
    title: "Fluxo mobile com uma mão",
    intent: "Mobile · ação principal",
    summary:
      "Navegação ao alcance do polegar, um alvo principal por ecrã e transições curtas entre passos. Sem hover como única pista.",
    styleId: "minimal",
    componentIds: ["dock", "tabs", "otp-input", "sonner"],
    motion: [
      { token: "--motion-fast", duration: "150ms", use: "mudança de separador" },
      { token: "--motion-base", duration: "220ms", use: "entrada do passo seguinte" },
    ],
    rules: [
      "Alvos ≥44 px e separação de 8 px entre ações destrutivas e principais.",
      "Testado a 360 px de largura, não só no emulador de 390 px.",
      "Teclado numérico e autofill nos campos de código.",
    ],
    avoid: "Transições de 500 ms entre passos: no telemóvel parecem lentidão, não elegância.",
    effectIds: ["liquid-navigation", "transitions"],
  },
  {
    id: "bento-overview",
    title: "Visão geral em Bento",
    intent: "Dashboard · primeira leitura",
    summary:
      "Uma grelha de blocos com pesos diferentes: um número grande, dois contextos e um detalhe. A grelha explica a prioridade antes do texto.",
    styleId: "bento",
    componentIds: ["bento-grid", "number-ticker", "skeleton", "card-spotlight"],
    motion: [
      { token: "--motion-base", duration: "220ms", use: "hover num bloco" },
      { token: "--motion-stagger", duration: "60ms", use: "entrada dos blocos" },
    ],
    rules: [
      "Cada bloco responde a uma pergunta; se não responde, sai.",
      "Esqueletos com a mesma altura do conteúdo para não deslocar a grelha.",
      "Em mobile, uma coluna e a mesma ordem de prioridade.",
    ],
    avoid: "Números a contar de zero em cada carregamento: informação falsa durante 300 ms.",
    effectIds: ["transitions", "glass-cards"],
  },
  {
    id: "page-transition-bridge",
    title: "Ponte entre páginas",
    intent: "Navegação · continuidade",
    summary:
      "A página seguinte entra com um deslocamento curto e o conteúdo antigo sai depressa. Continuidade sem esconder o carregamento real.",
    styleId: "editorial",
    componentIds: ["codrops-page-transitions", "blur-fade", "animated-content", "scroll-progress"],
    motion: [
      { token: "--motion-slow", duration: "320ms", use: "saída da página" },
      { token: "--motion-base", duration: "220ms", use: "entrada do conteúdo novo" },
    ],
    rules: [
      "Foco movido para o título da página nova e anunciado.",
      "Sem transição quando o URL é aberto diretamente ou com reduced-motion.",
      "Altura reservada para não provocar layout shift durante a entrada.",
    ],
    avoid: "Bloquear a navegação à espera da animação: o utilizador quer a página, não o espetáculo.",
    effectIds: ["transitions"],
  },
  {
    id: "liquid-navigation-bar",
    title: "Navegação líquida com indicador",
    intent: "App · orientação",
    summary:
      "Doca com ampliação perto do cursor e um indicador que desliza para o item ativo. O estado atual lê-se sem hover.",
    styleId: "liquid-glass",
    componentIds: ["dock", "floating-dock", "variable-proximity", "tabs"],
    motion: [
      { token: "--motion-fast", duration: "150ms", use: "deslizar do indicador" },
      { token: "--motion-instant", duration: "90ms", use: "resposta ao toque" },
    ],
    rules: [
      "aria-current no item ativo e nome acessível em cada ícone.",
      "Ampliação por transform, com alvos que continuam ≥44 px.",
      "A doca não cobre conteúdo essencial em ecrãs baixos.",
    ],
    avoid: "Ampliar ícones até ao ponto de o item vizinho ficar inalcançável.",
    effectIds: ["liquid-navigation", "magnetic"],
  },
];

export const RECIPE_BY_ID = new Map(DESIGN_RECIPES.map((recipe) => [recipe.id, recipe]));

/** Copyable specification. Everything in it points at an entry that exists. */
export function recipeSpec(recipe: DesignRecipe): string {
  const style = STYLE_BY_ID.get(recipe.styleId);
  const components = recipe.componentIds.map((id) => {
    const component = COMPONENT_BY_ID.get(id);
    if (!component) return `- ${id} (não encontrado no catálogo)`;
    return `- ${component.name} — ${COMPONENT_SOURCES[component.source].name} · ${component.technique}`;
  });

  const effects = (recipe.effectIds ?? []).flatMap((id) => {
    const effect = EFFECT_BY_ID.get(id);
    return effect ? [`- ${effect.name} — ${effect.family} (/effects/${effect.id})`] : [];
  });

  return [
    `Receita DevDocX — ${recipe.title}`,
    `Intenção: ${recipe.intent}`,
    `Estilo base: ${style?.name ?? recipe.styleId} (/design/${recipe.styleId})`,
    "",
    "Componentes:",
    ...components,
    "",
    "Movimento:",
    ...recipe.motion.map((item) => `- ${item.token} · ${item.duration} — ${item.use}`),
    ...(effects.length > 0 ? ["", "Efeitos demonstrados no Effect Atlas:", ...effects] : []),
    "",
    "Regras:",
    ...recipe.rules.map((rule) => `- ${rule}`),
    "",
    `Evitar: ${recipe.avoid}`,
    "",
    "Nota: composição editorial do DevDocX. Cada componente mantém a licença da fonte indicada;",
    "as demonstrações do Design Explorer são recriações próprias, não código redistribuído.",
  ].join("\n");
}
