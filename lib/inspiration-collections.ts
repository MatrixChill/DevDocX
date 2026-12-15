/**
 * Editorial inspiration collections.
 *
 * These are not rankings: every collection states the design question it helps
 * answer, what to study in a reference and what to avoid copying. Picks point
 * at rows that already exist in the universal library; tests verify every id,
 * effect and prompt so a collection can never silently lose a source.
 */

export type InspirationPick = {
  itemId: string;
  /** Why this reference belongs to the collection. */
  note: string;
  /** What to observe when opening the source. */
  study: string;
};

export type InspirationCollection = {
  id: string;
  kickerPt: string;
  kickerEn: string;
  titlePt: string;
  titleEn: string;
  thesisPt: string;
  thesisEn: string;
  avoidPt: string;
  avoidEn: string;
  picks: InspirationPick[];
  /** Effect Atlas families that turn the observation into a technique. */
  effectIds: string[];
  promptSlug: string;
};

export const INSPIRATION_COLLECTIONS: InspirationCollection[] = [
  {
    id: "portfolios",
    kickerPt: "Portfólios",
    kickerEn: "Portfolios",
    titlePt: "Portfólios que provam trabalho, não personalidade",
    titleEn: "Portfolios that prove work, not personality",
    thesisPt:
      "A grelha responde primeiro: que problema, que decisão, que resultado. O movimento existe para dar continuidade entre projetos e para revelar detalhes que uma miniatura esconde.",
    thesisEn:
      "The grid answers first: which problem, which decision, which result. Motion exists to keep continuity between projects and reveal details a thumbnail hides.",
    avoidPt:
      "Evita aberturas de 6 segundos, cursores personalizados que escondem o sistema e projetos sem contexto. Se o recrutador não percebe o teu papel em 15 segundos, a animação não resolve isso.",
    avoidEn:
      "Avoid six-second intros, custom cursors that hide the system and projects without context. If a recruiter cannot see your role in 15 seconds, motion will not fix it.",
    picks: [
      {
        itemId: "inspiration-awwwards",
        note: "Útil para estudar composição e ritmo, não para copiar o efeito da semana.",
        study: "Abre três sites e mede quantas ideias visuais cada um usa antes da primeira prova de trabalho.",
      },
      {
        itemId: "inspiration-behance",
        note: "Mostra o processo por trás do resultado; usa-o para escolher o que documentar num projeto.",
        study: "Compara a capa com a página de detalhe e anota o que falta para alguém avaliar o teu contributo.",
      },
      {
        itemId: "component-3d-card",
        note: "Demonstração local de profundidade contida: inclinação e luz sem sequestrar o cursor.",
        study: "Observa como o texto continua selecionável e legível enquanto o cartão se inclina.",
      },
      {
        itemId: "effect-transitions",
        note: "A transição entre projetos é o momento em que o portfólio ganha continuidade.",
        study: "Repara que a origem do clique, o título e a cor viajam juntos; não é apenas um fade.",
      },
    ],
    effectIds: ["transitions", "depth-3d", "kinetic-type", "liquid-glass"],
    promptSlug: "portfolio-com-provas",
  },
  {
    id: "landing-pages",
    kickerPt: "Landing pages",
    kickerEn: "Landing pages",
    titlePt: "Landing pages com uma promessa por secção",
    titleEn: "Landing pages with one promise per section",
    thesisPt:
      "Uma boa landing page não é uma sequência de blocos: cada secção retira uma objeção. O herói promete, a prova demonstra, o detalhe explica e a ação fecha. A cor e o movimento servem essa ordem.",
    thesisEn:
      "A good landing page is not a sequence of blocks: each section removes an objection. The hero promises, the proof demonstrates, the detail explains and the action closes. Colour and motion serve that order.",
    avoidPt:
      "Evita três chamadas à ação concorrentes, métricas sem fonte e um fundo animado que brilha atrás do texto. Contraste e velocidade de leitura vêm antes do espetáculo.",
    avoidEn:
      "Avoid three competing calls to action, metrics without a source and an animated background shining through the text. Contrast and reading speed come before spectacle.",
    picks: [
      {
        itemId: "inspiration-lapa",
        note: "Filtros por indústria tornam visível o que muda entre produtos parecidos.",
        study: "Compara a primeira dobra de cinco SaaS e conta quantas promessas cada uma tenta provar.",
      },
      {
        itemId: "inspiration-saaslanding",
        note: "Boas referências de hierarquia entre preço, prova e funcionalidades.",
        study: "Anota onde está a prova social e se ela aparece antes ou depois do preço.",
      },
      {
        itemId: "component-bento-grid",
        note: "A grelha modular obriga a escolher uma ideia por célula, em vez de uma lista de funcionalidades.",
        study: "Verifica a ordem de leitura em mobile: o DOM e a grelha contam a mesma história?",
      },
      {
        itemId: "effect-aurora",
        note: "Fundo com cor suficiente para dar ambiente, sem competir com o texto.",
        study: "Desliga a animação e confirma se o contraste do herói continua correto.",
      },
    ],
    effectIds: ["aurora", "interactive-backgrounds", "liquid-glass", "microinteractions"],
    promptSlug: "website-produto-identidade",
  },
  {
    id: "dashboards",
    kickerPt: "Dashboards",
    kickerEn: "Dashboards",
    titlePt: "Dashboards que respondem a uma pergunta",
    titleEn: "Dashboards that answer one question",
    thesisPt:
      "Densidade não é profissionalismo. Um dashboard forte decide qual é a pergunta principal, dá-lhe um número grande e deixa o detalhe para a tabela. Cada gráfico tem uma ação associada.",
    thesisEn:
      "Density is not professionalism. A strong dashboard decides the main question, gives it a large number and leaves detail to the table. Every chart has an associated action.",
    avoidPt:
      "Evita gráficos decorativos, eixos sem unidade e filtros que não alteram nada. Um cartão que parece interativo e não faz nada destrói mais confiança do que um cartão estático.",
    avoidEn:
      "Avoid decorative charts, axes without units and filters that change nothing. A card that looks interactive but does nothing damages trust more than a static card.",
    picks: [
      {
        itemId: "inspiration-refero",
        note: "Ecrãs reais de produtos mostram como a mesma métrica aparece em contextos diferentes.",
        study: "Encontra um ecrã com três níveis de detalhe e descreve o que cada nível responde.",
      },
      {
        itemId: "inspiration-mobbin",
        note: "Fluxos completos, incluindo estados vazios e erros — a parte que as capturas de marketing escondem.",
        study: "Procura um estado vazio e nota o que a interface oferece em vez de mostrar um zero.",
      },
      {
        itemId: "component-data-table",
        note: "Tabela com ordenação e estados; é onde a maior parte dos dashboards falha em acessibilidade.",
        study: "Navega com teclado e confirma que a ordem e o foco continuam visíveis.",
      },
      {
        itemId: "component-number-ticker",
        note: "Um número grande ganha vida quando a animação ajuda a comparar, não quando celebra.",
        study: "Verifica se o valor final é legível sem esperar pela animação.",
      },
    ],
    effectIds: ["microinteractions", "liquid-navigation", "transitions"],
    promptSlug: "refinar-interface-existente",
  },
  {
    id: "mobile",
    kickerPt: "Aplicações mobile",
    kickerEn: "Mobile apps",
    titlePt: "Mobile: uma ação por ecrã",
    titleEn: "Mobile: one action per screen",
    thesisPt:
      "No telemóvel, o polegar e o estado do sistema mandam. Navegação junto ao fundo, alvos grandes, transições que preservam o contexto e nenhuma informação crítica apenas em hover.",
    thesisEn:
      "On a phone, the thumb and system state rule. Navigation near the bottom, large targets, transitions that preserve context and no critical information available only on hover.",
    avoidPt:
      "Evita menus escondidos em três toques, texto abaixo de 14 px e animações que bloqueiam o scroll. O teclado e o modo escuro do sistema não são opcionais.",
    avoidEn:
      "Avoid menus buried three taps deep, text below 14 px and animations that block scrolling. The keyboard and system dark mode are not optional.",
    picks: [
      {
        itemId: "inspiration-mobbin",
        note: "Padrões reais de iOS e Android, úteis para comparar convenções em vez de inventar.",
        study: "Escolhe um fluxo de checkout e conta quantos ecrãs precisas para voltar atrás.",
      },
      {
        itemId: "inspiration-pageflows",
        note: "Gravações de fluxo revelam o que uma captura estática não mostra: espera, erro e recuperação.",
        study: "Observa um estado de erro e anota se a ação de recuperação está no mesmo ecrã.",
      },
      {
        itemId: "component-dock",
        note: "Navegação com alvos claros e indicador de posição; útil para validar a distância ao polegar.",
        study: "Testa com teclado e leitor de ecrã: o indicador visual tem equivalente semântico?",
      },
      {
        itemId: "effect-liquid-navigation",
        note: "Movimento de navegação que confirma a mudança de secção sem atrasar o conteúdo.",
        study: "Conta a duração e experimenta com movimento reduzido ativo.",
      },
    ],
    effectIds: ["liquid-navigation", "transitions", "microinteractions"],
    promptSlug: "app-mobile-primeiro-ecra",
  },
  {
    id: "ai-interfaces",
    kickerPt: "Interfaces de IA",
    kickerEn: "AI interfaces",
    titlePt: "Interfaces de IA que mostram o que estão a fazer",
    titleEn: "AI interfaces that show what they are doing",
    thesisPt:
      "A interface tem de tornar visíveis o estado, a fonte e o custo. Um cursor a escrever não substitui progresso: diz o que está a acontecer, quanto falta e como interromper.",
    thesisEn:
      "The interface must make state, source and cost visible. A blinking cursor is not progress: say what is happening, how much is left and how to stop.",
    avoidPt:
      "Evita respostas que aparecem completas sem estado, botões de enviar que aceitam dois cliques e histórico que desaparece ao recarregar. Nunca escondas um custo por pedido.",
    avoidEn:
      "Avoid answers that appear complete with no state, send buttons that accept a double click and history that disappears on reload. Never hide a per-request cost.",
    picks: [
      {
        itemId: "component-ai-prompt-box",
        note: "Compositor com anexos, estado de envio e atalhos — o ponto de entrada de uma interface de IA.",
        study: "Confirma que o botão desativa durante o envio e que o texto continua recuperável após um erro.",
      },
      {
        itemId: "component-streaming-response",
        note: "Resposta em streaming com estado explícito, em vez de um spinner indefinido.",
        study: "Interrompe a resposta a meio e verifica se o conteúdo já recebido permanece.",
      },
      {
        itemId: "inspiration-refero",
        note: "Referências de produto para comparar como outras ferramentas expõem fontes e limites.",
        study: "Procura um ecrã que mostre fontes ou citações e nota onde ficam face à resposta.",
      },
      {
        itemId: "component-shiny-text",
        note: "Movimento subtil para indicar atividade sem simular progresso que não existe.",
        study: "Desliga a animação: o estado continua percetível?",
      },
    ],
    effectIds: ["text-animations", "microinteractions", "transitions"],
    promptSlug: "refinar-interface-existente",
  },
  {
    id: "ecommerce",
    kickerPt: "E-commerce",
    kickerEn: "E-commerce",
    titlePt: "E-commerce: reduzir dúvida antes de pedir o clique",
    titleEn: "E-commerce: remove doubt before asking for the click",
    thesisPt:
      "A página de produto responde a tamanho, material, entrega, devolução e preço final. A fotografia e o movimento mostram o objeto; não escondem a informação que evita uma devolução.",
    thesisEn:
      "The product page answers size, material, delivery, returns and final price. Photography and motion show the object; they do not hide the information that prevents a return.",
    avoidPt:
      "Evita carrosséis automáticos, botões de compra sem stock visível e animações de preço que dificultam a comparação. Nunca uses um temporizador falso.",
    avoidEn:
      "Avoid autoplaying carousels, buy buttons without visible stock and price animations that hinder comparison. Never use a fake timer.",
    picks: [
      {
        itemId: "inspiration-landbook",
        note: "Landing pages de produto com foco em conversão e prova.",
        study: "Compara a posição do preço, da prova e da garantia em três lojas.",
      },
      {
        itemId: "inspiration-landingfolio",
        note: "Componentes de página real, útil para ver secções de confiança e envio.",
        study: "Anota quantas secções respondem a dúvidas e quantas apenas repetem a promessa.",
      },
      {
        itemId: "component-shimmer-button",
        note: "Um botão com movimento contido; o estado de foco continua a ser o sinal principal.",
        study: "Testa hover, foco e disabled sem cor — o botão continua a comunicar o estado?",
      },
      {
        itemId: "effect-glass-cards",
        note: "Profundidade para apresentar um produto sem desligar a fotografia do contexto.",
        study: "Verifica se a inclinação revela uma face útil ou apenas decora.",
      },
    ],
    effectIds: ["microinteractions", "glass-cards", "transitions"],
    promptSlug: "website-produto-identidade",
  },
  {
    id: "experimental",
    kickerPt: "Sites experimentais",
    kickerEn: "Experimental sites",
    titlePt: "Experimental com uma regra legível",
    titleEn: "Experimental with a readable rule",
    thesisPt:
      "Os melhores sites experimentais têm uma regra simples — uma grelha que dobra, uma cor que responde, um texto que se desfaz — e exploram-na até ao fim. O visitante aprende a regra nos primeiros segundos.",
    thesisEn:
      "The best experimental sites have one simple rule — a grid that bends, a colour that responds, a text that comes apart — and explore it to the end. The visitor learns the rule in the first seconds.",
    avoidPt:
      "Evita esconder a navegação para provar originalidade, sequestrar o scroll e usar WebGL em mobile sem fallback. Uma experiência que impede o regresso não é experimental, é uma armadilha.",
    avoidEn:
      "Avoid hiding navigation to prove originality, hijacking scroll and using WebGL on mobile without a fallback. An experience that prevents return is not experimental, it is a trap.",
    picks: [
      {
        itemId: "inspiration-godly",
        note: "Direção de arte forte com interação invulgar, organizada para comparação.",
        study: "Identifica a regra de cada site e o momento em que ela é quebrada.",
      },
      {
        itemId: "inspiration-awwwards",
        note: "Curadoria ampla para estudar composição, não para copiar efeitos isolados.",
        study: "Escolhe um site e descreve a hierarquia sem mencionar a animação.",
      },
      {
        itemId: "effect-flow-field",
        note: "Simulação local com regra visível: as partículas seguem um campo, não o acaso.",
        study: "Move o cursor e observa como a regra se mantém enquanto o campo muda.",
      },
      {
        itemId: "effect-rgb-glitch",
        note: "Distorção com quantidade controlável; o exagero é uma decisão, não o default.",
        study: "Aumenta a intensidade até o texto deixar de ser legível e nota o limite.",
      },
    ],
    effectIds: ["flow-field", "rgb-glitch", "particle-text", "shaders"],
    promptSlug: "motion-graphics-cinetica",
  },
  {
    id: "editorial",
    kickerPt: "Design editorial",
    kickerEn: "Editorial design",
    titlePt: "Editorial: ritmo antes de ornamento",
    titleEn: "Editorial: rhythm before ornament",
    thesisPt:
      "Título, entrada, corpo e legenda têm papéis distintos. A grelha e a escala criam ritmo; a cor sublinha uma ideia. O leitor deve conseguir varrer a página e escolher onde parar.",
    thesisEn:
      "Headline, standfirst, body and caption have distinct roles. Grid and scale create rhythm; colour underlines one idea. A reader should be able to scan the page and choose where to stop.",
    avoidPt:
      "Evita texto centrado em blocos longos, medidas acima de 75 caracteres e animações por palavra no corpo. Legibilidade não é uma preferência estética.",
    avoidEn:
      "Avoid centred text in long blocks, measures above 75 characters and per-word animation in body copy. Legibility is not an aesthetic preference.",
    picks: [
      {
        itemId: "inspiration-minimal",
        note: "Tipografia e composição com pouco ruído, ideal para estudar escala.",
        study: "Mede a diferença de tamanho entre título, entrada e corpo em três referências.",
      },
      {
        itemId: "inspiration-siteinspire",
        note: "Seleção por estilo e indústria, útil para isolar soluções editoriais.",
        study: "Encontra uma página com imagem e texto e nota como a legenda se relaciona com a foto.",
      },
      {
        itemId: "component-split-text",
        note: "Entrada por grafemas com o texto original acessível; o movimento não retira conteúdo.",
        study: "Ativa movimento reduzido e confirma que a frase continua completa.",
      },
      {
        itemId: "effect-kinetic-type",
        note: "Tipografia em movimento para títulos e vídeo, não para parágrafos.",
        study: "Observa o ponto em que a animação termina e o texto fica estável para leitura.",
      },
    ],
    effectIds: ["text-animations", "kinetic-type", "transitions"],
    promptSlug: "portfolio-com-provas",
  },
  {
    id: "liquid-glass",
    kickerPt: "Liquid Glass",
    kickerEn: "Liquid Glass",
    titlePt: "Vidro com espessura, não um blur",
    titleEn: "Glass with thickness, not a blur",
    thesisPt:
      "Vidro ótico precisa de três coisas: um corpo translúcido, um aro que desloca o que está atrás e uma fonte de luz com direção. Sem isso é apenas uma camada baça.",
    thesisEn:
      "Optical glass needs three things: a translucent body, an edge that displaces what is behind it and a directional light source. Without them it is just a dull layer.",
    avoidPt:
      "Evita `backdrop-filter` sobre texto sem contraste medido, aros de 1 px que desaparecem em fundo claro e vidro em todos os cartões. O material perde significado quando é o único.",
    avoidEn:
      "Avoid `backdrop-filter` over text without measured contrast, 1 px edges that vanish on light backgrounds and glass on every card. The material loses meaning when it is the only one.",
    picks: [
      {
        itemId: "effect-liquid-glass",
        note: "Demonstração local com corpo, aro e refração separáveis nos parâmetros.",
        study: "Aumenta a refração e verifica se o conteúdo atrás continua identificável.",
      },
      {
        itemId: "effect-refraction",
        note: "Mostra a diferença entre desfoque e deslocamento real da imagem.",
        study: "Compara a borda com o centro: a espessura é visível no aro?",
      },
      {
        itemId: "effect-glass-cube",
        note: "Objeto 3D com faces e luz, para estudar vidro como material e não como filtro.",
        study: "Roda a peça e observa onde a refração revela a face oposta.",
      },
      {
        itemId: "component-fluid-orb",
        note: "Um orb com deformação orgânica que reage ao cursor sem capturar cliques.",
        study: "Confirma que o orb fica atrás do conteúdo e pausa fora do ecrã.",
      },
    ],
    effectIds: ["liquid-glass", "refraction", "glass-cube", "orbs"],
    promptSlug: "liquid-glass-controlado",
  },
  {
    id: "animation",
    kickerPt: "Animações",
    kickerEn: "Animation",
    titlePt: "Animação que explica uma mudança",
    titleEn: "Animation that explains a change",
    thesisPt:
      "Uma animação útil responde a “de onde veio isto?” e “o que mudou?”. Entradas curtas, saídas mais rápidas e continuidade entre estados valem mais do que uma coleção de efeitos.",
    thesisEn:
      "Useful animation answers “where did this come from?” and “what changed?”. Short entrances, faster exits and continuity between states are worth more than a collection of effects.",
    avoidPt:
      "Evita animar tudo ao mesmo tempo, atrasar conteúdo essencial e usar scroll-jacking. Respeita `prefers-reduced-motion` e nunca deixes um elemento preso a meio.",
    avoidEn:
      "Avoid animating everything at once, delaying essential content and scroll-jacking. Respect `prefers-reduced-motion` and never leave an element stuck mid-way.",
    picks: [
      {
        itemId: "component-scroll-expand",
        note: "Uma transformação ligada ao scroll que mantém o conteúdo no centro da decisão.",
        study: "Percorre devagar e nota se a transformação ajuda a revelar ou apenas atrasa.",
      },
      {
        itemId: "component-marquee",
        note: "Movimento contínuo com pausa no hover; bom para listas, mau para texto essencial.",
        study: "Confirma que a pausa também existe para teclado e leitores de ecrã.",
      },
      {
        itemId: "effect-transitions",
        note: "Continuidade entre páginas com origem, cor e título coordenados.",
        study: "Identifica o que viaja e o que desaparece; o conteúdo novo aparece demasiado tarde?",
      },
      {
        itemId: "effect-microinteractions",
        note: "Respostas curtas para confirmar um gesto, sem competir com a tarefa.",
        study: "Mede a duração: abaixo de 220 ms, a confirmação sente-se sem esperar.",
      },
    ],
    effectIds: ["transitions", "microinteractions", "text-animations"],
    promptSlug: "motion-graphics-cinetica",
  },
  {
    id: "creative-coding",
    kickerPt: "Creative coding",
    kickerEn: "Creative coding",
    titlePt: "Creative coding com uma regra, não com aleatoriedade",
    titleEn: "Creative coding with a rule, not randomness",
    thesisPt:
      "Simulações boas têm uma regra que o visitante consegue aprender: atração, ruído, fluxo, simetria. A variação vem dos parâmetros, não de um `Math.random()` por frame.",
    thesisEn:
      "Good simulations have a rule a visitor can learn: attraction, noise, flow, symmetry. Variation comes from parameters, not from one `Math.random()` per frame.",
    avoidPt:
      "Evita animações que nunca estabilizam, canvas a correr fora do ecrã e WebGL sem fallback estático. Uma demo que aquece o portátil num artigo não é uma demo.",
    avoidEn:
      "Avoid animations that never settle, canvases running off screen and WebGL without a static fallback. A demo that heats a laptop inside an article is not a demo.",
    picks: [
      {
        itemId: "effect-flow-field",
        note: "Campo de fluxo determinístico com rasto curto; a regra é visível no movimento.",
        study: "Muda a densidade e a força e observa se o desenho continua legível.",
      },
      {
        itemId: "effect-particles",
        note: "Partículas com profundidade e limites de desempenho, não um enxame infinito.",
        study: "Conta quantas partículas sobrevivem em qualidade baixa e se a cena continua.",
      },
      {
        itemId: "effect-matrix-rain",
        note: "O efeito de identidade do DevDocX, útil para estudar camadas e opacidade.",
        study: "Repara como o texto permanece legível apesar da chuva por trás.",
      },
      {
        itemId: "video-motion-canvas",
        note: "Timeline programática para explicar uma animação, não apenas executá-la.",
        study: "Compara a curva de easing visual com a curva declarada no código.",
      },
    ],
    effectIds: ["flow-field", "particles", "matrix-rain", "shaders"],
    promptSlug: "motion-graphics-cinetica",
  },
  {
    id: "three-d",
    kickerPt: "3D",
    kickerEn: "3D",
    titlePt: "3D com câmara e luz intencionais",
    titleEn: "3D with intentional camera and light",
    thesisPt:
      "Uma cena 3D convence quando a câmara tem uma razão e a luz revela a forma. Materiais, sombras e profundidade de campo contam a escala; o modelo sozinho não chega.",
    thesisEn:
      "A 3D scene convinces when the camera has a reason and light reveals form. Materials, shadows and depth of field tell scale; the model alone is not enough.",
    avoidPt:
      "Evita órbitas automáticas sem pausa, modelos sem licença e cenas que só funcionam numa GPU dedicada. Um poster estático é melhor do que uma cena que falha.",
    avoidEn:
      "Avoid unpausable auto-orbit, unlicensed models and scenes that only work on a dedicated GPU. A static poster is better than a scene that fails.",
    picks: [
      {
        itemId: "effect-depth-3d",
        note: "Perspetiva e camadas que dão espaço sem exigir um motor completo.",
        study: "Identifica o plano que se move mais devagar e porquê.",
      },
      {
        itemId: "effect-orbs",
        note: "Orbs com luz e material; bons para estudar foco e distância.",
        study: "Observa onde está a luz especular e se ela explica a curvatura.",
      },
      {
        itemId: "component-3d-globe",
        note: "Geometria procedural aplicada a dados, com interação contida.",
        study: "Confirma que a rotação para quando o ponteiro sai e que os rótulos continuam legíveis.",
      },
      {
        itemId: "video-blender",
        note: "Pipeline aberto para produzir e exportar os assets que a cena web vai usar.",
        study: "Anota o orçamento de polígonos e texturas antes de prometer a cena em mobile.",
      },
    ],
    effectIds: ["depth-3d", "orbs", "glass-cube", "particle-sphere"],
    promptSlug: "cena-3d-otica-web",
  },
  {
    id: "motion-graphics",
    kickerPt: "Motion graphics",
    kickerEn: "Motion graphics",
    titlePt: "Motion graphics com storyboard e fim",
    titleEn: "Motion graphics with a storyboard and an end",
    thesisPt:
      "Uma peça de motion começa com uma ideia, não com um plugin. O storyboard define o que entra, o que sai e onde o olho descansa; a tipografia e o som fecham o ritmo.",
    thesisEn:
      "A motion piece starts with an idea, not a plugin. The storyboard defines what enters, what leaves and where the eye rests; typography and sound close the rhythm.",
    avoidPt:
      "Evita efeitos empilhados sem hierarquia, texto que desaparece antes de ser lido e exports sem legendas. Um corte bom ouve-se antes de se ver.",
    avoidEn:
      "Avoid stacked effects without hierarchy, text that leaves before it can be read and exports without captions. A good cut is heard before it is seen.",
    picks: [
      {
        itemId: "video-remotion",
        note: "Vídeo como componentes React: permite versionar, testar e re-renderizar.",
        study: "Procura uma sequência com dados e verifica se o texto acompanha a duração.",
      },
      {
        itemId: "video-after-effects",
        note: "Referência de composição e curvas; útil para comparar com uma timeline programática.",
        study: "Anota o que exige um artista e o que pode ser gerado por código.",
      },
      {
        itemId: "effect-kinetic-type",
        note: "Tipografia cinética com parâmetros reais, para testar ritmo antes de renderizar.",
        study: "Ajusta a velocidade até o texto deixar de ser legível e fixa o limite.",
      },
      {
        itemId: "effect-holographic-card",
        note: "Material holográfico controlável, útil para abertura e cartões de produto.",
        study: "Observa como o foil reage à inclinação sem esconder o nome.",
      },
    ],
    effectIds: ["kinetic-type", "holographic-card", "transitions"],
    promptSlug: "motion-graphics-cinetica",
  },
  {
    id: "video",
    kickerPt: "Vídeo",
    kickerEn: "Video",
    titlePt: "Vídeo: escolher o pipeline antes do efeito",
    titleEn: "Video: choose the pipeline before the effect",
    thesisPt:
      "Código, timeline e composição resolvem problemas diferentes. Remotion serve dados e variações; Motion Canvas explica; Rive dá interatividade; FFmpeg fecha a entrega. A escolha depende do que precisa de mudar sem re-render.",
    thesisEn:
      "Code, timeline and compositing solve different problems. Remotion handles data and variants; Motion Canvas explains; Rive adds interactivity; FFmpeg finishes delivery. The choice depends on what must change without a re-render.",
    avoidPt:
      "Evita prometer exportações que o browser não faz, entregar sem legendas e usar um formato sem verificar codec e cor. “WebM” não é um formato universal.",
    avoidEn:
      "Avoid promising exports the browser does not perform, delivering without captions and using a format without checking codec and colour. “WebM” is not a universal format.",
    picks: [
      {
        itemId: "video-remotion",
        note: "A opção mais próxima de uma app React quando o vídeo depende de dados.",
        study: "Verifica como o projeto lida com fontes e imagens no render.",
      },
      {
        itemId: "video-motion-canvas",
        note: "Timeline em TypeScript para explicar sistemas e animações com precisão.",
        study: "Compara a legibilidade de uma cena explicativa com uma gravação de ecrã.",
      },
      {
        itemId: "video-rive",
        note: "Estado interativo para produtos e logótipos, não apenas um ficheiro linear.",
        study: "Identifica que partes da animação respondem a input e quais são passivas.",
      },
      {
        itemId: "video-ffmpeg",
        note: "A ferramenta que fecha a entrega: codecs, legendas e lotes reproducíveis.",
        study: "Anota o comando completo e confirma o codec com `ffprobe`, não pelo nome do ficheiro.",
      },
    ],
    effectIds: ["transitions", "kinetic-type", "holographic-card"],
    promptSlug: "motion-graphics-cinetica",
  },
];

export const INSPIRATION_COLLECTION_BY_ID = new Map(
  INSPIRATION_COLLECTIONS.map((collection) => [collection.id, collection]),
);
