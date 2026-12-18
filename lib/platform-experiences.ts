import type { ComponentSource } from "@/lib/components";
import { PLATFORM_CONFIG, PLATFORM_SOURCE_ORDER, type PlatformBilingual } from "@/lib/platform-meta";

export type ExperienceControl = "accent" | "speed" | "density";

export type ExperienceCategory =
  | "backgrounds"
  | "text"
  | "cards"
  | "navigation"
  | "motion"
  | "cursor"
  | "layout"
  | "input"
  | "feedback"
  | "interaction"
  | "theme";

export type ExperienceEngine =
  | "dialog-focus"
  | "form-validate"
  | "tabs-roving"
  | "css-toggle"
  | "css-loader"
  | "radio-cards"
  | "pricing-toggle"
  | "command-filter"
  | "faq-accordion"
  | "hero-layout"
  | "feature-tabs"
  | "stats-grid"
  | "alert-dismiss"
  | "table-sort"
  | "newsletter-validate"
  | "orbit-rings"
  | "bento-spotlight"
  | "number-ticker"
  | "split-hover"
  | "cursor-trail"
  | "count-up"
  | "compare-slider"
  | "tilt-card"
  | "moving-border"
  | "fluid-orb"
  | "gravity-letters"
  | "otp-input"
  | "image-reveal"
  | "scramble-text"
  | "drag-slider"
  | "spring-layout"
  | "drag-snap"
  | "stagger-presence"
  | "auto-layout"
  | "constraints-resize"
  | "variables-mode"
  | "scroll-stack"
  | "variant-card"
  | "responsive-frame"
  | "grid-overlay"
  | "token-switch"
  | "contrast-check"
  | "orbit-viewport"
  | "modifier-stack"
  | "keyframe-dope"
  | "camera-orbit"
  | "hotspot-tour"
  | "physics-drop"
  | "state-inputs"
  | "timeline-clip"
  | "transition-graph"
  | "timeline-scrub"
  | "stagger-grid"
  | "draw-path"
  | "material-switch"
  | "light-rig"
  | "orbit-geometry"
  | "scene-tree"
  | "pbr-tuner"
  | "camera-path";

export type ExperienceSpec = {
  id: string;
  source: ComponentSource;
  platformSlug: string;
  engine: ExperienceEngine;
  title: PlatformBilingual;
  summary: PlatformBilingual;
  category: ExperienceCategory;
  controls: ExperienceControl[];
  implementation: PlatformBilingual;
  params?: { value?: number; items?: string[]; label?: string };
};

type Row = [
  engine: ExperienceEngine,
  titlePt: string,
  titleEn: string,
  summaryPt: string,
  summaryEn: string,
  category: ExperienceCategory,
  controls: ExperienceControl[],
  implementationPt: string,
  implementationEn: string,
  params?: ExperienceSpec["params"],
];

const PLATFORM_ROWS: Record<ComponentSource, Row[]> = {
  shadcn: [
    ["dialog-focus", "Diálogo com foco preso", "Dialog with trapped focus", "Abre um diálogo modal, prende o Tab dentro dele e devolve o foco ao gatilho com Esc.", "Opens a modal dialog, traps Tab inside it and returns focus to the trigger with Esc.", "interaction", ["accent", "density"], "Usa role=dialog com aria-modal, guarda o elemento ativo antes de abrir e fecha com Esc; o Tab circula pelos controlos focáveis.", "Use role=dialog with aria-modal, store the active element before opening and close with Esc; Tab cycles through focusable controls."],
    ["form-validate", "Validação de formulário", "Form validation", "Campo de email com erro em tempo real, estado de envio e confirmação sem recarregar.", "Email field with live error, submitting state and confirmation without reload.", "input", ["accent", "density"], "Valida no blur e no submit, liga o erro ao campo com aria-describedby e anuncia o resultado com aria-live.", "Validate on blur and submit, bind the error to the field with aria-describedby and announce the result with aria-live."],
    ["tabs-roving", "Separadores com teclado", "Keyboard tabs", "Três painéis alternados com setas, Home e End; o foco segue o separador ativo.", "Three panels switched with arrows, Home and End; focus follows the active tab.", "navigation", ["accent", "density"], "Usa tablist/tab/tabpanel com roving tabindex, aria-selected e navegação por setas sem roubar o foco do painel.", "Use tablist/tab/tabpanel with roving tabindex, aria-selected and arrow navigation without stealing focus from the panel."],
  ],
  uiverse: [
    ["css-toggle", "Interruptor CSS puro", "Pure CSS toggle", "Interruptor com transição de polegar, rótulo de estado e tamanho ajustável.", "Switch with thumb transition, state label and adjustable size.", "interaction", ["accent", "speed", "density"], "Usa um checkbox nativo estilizado com :checked, transição só em transform e rótulo ligado por htmlFor.", "Use a styled native checkbox with :checked, transition on transform only and a label bound by htmlFor."],
    ["css-loader", "Carregadores CSS", "CSS loaders", "Três carregadores alternáveis: pontos, anel e barras; a velocidade muda a duração.", "Three switchable loaders: dots, ring and bars; speed changes duration.", "feedback", ["accent", "speed", "density"], "Define keyframes no CSS, respeita prefers-reduced-motion e expõe o estado em texto para leitores de ecrã.", "Define CSS keyframes, respect prefers-reduced-motion and expose the state as text for screen readers."],
    ["radio-cards", "Cartões de rádio", "Radio cards", "Escolha de opções em cartões com foco visível e estado selecionado anunciado.", "Card options with visible focus and announced selected state.", "input", ["accent", "density"], "Agrupa inputs radio nativos com fieldset/legend e estiliza o cartão com :has(:checked) e :focus-visible.", "Group native radio inputs with fieldset/legend and style the card with :has(:checked) and :focus-visible."],
  ],
  "21st": [
    ["pricing-toggle", "Alternador de planos", "Pricing toggle", "Alterna mensal e anual e atualiza a etiqueta e o valor de exemplo de cada plano.", "Switches monthly and yearly and updates the label and sample value of each plan.", "cards", ["accent", "density"], "Usa um botão com aria-pressed, guarda o período num estado e recalcula os valores a partir dos dados do plano.", "Use a button with aria-pressed, keep the period in state and recalculate values from the plan data."],
    ["command-filter", "Menu de comandos", "Command filter", "Filtra comandos ao escrever, seleciona com Enter e mostra o atalho de cada ação.", "Filters commands while typing, selects with Enter and shows each action shortcut.", "navigation", ["accent", "density"], "Filtra uma lista local, mantém o índice ativo com aria-activedescendant e agrupa resultados vazios.", "Filter a local list, keep the active index with aria-activedescendant and handle empty results."],
    ["faq-accordion", "Perguntas frequentes", "FAQ disclosure", "Acordeão com um item aberto de cada vez e alturas animadas sem saltos.", "Accordion with one open item at a time and animated heights without jumps.", "feedback", ["accent", "speed", "density"], "Usa button com aria-expanded/aria-controls e uma grelha que passa de 0fr a 1fr para animar sem medir alturas.", "Use a button with aria-expanded/aria-controls and a grid that moves from 0fr to 1fr to animate without measuring heights."],
  ],
  "tailwind-plus": [
    ["hero-layout", "Layout de hero", "Hero layout", "Alterna hero centrado, dividido e alinhado à esquerda com a mesma hierarquia de conteúdo.", "Switches centred, split and left-aligned hero with the same content hierarchy.", "layout", ["accent", "density"], "Usa flex/grid responsivo com ordem de DOM estável e tokens de espaçamento em vez de margens mágicas.", "Use responsive flex/grid with stable DOM order and spacing tokens instead of magic margins."],
    ["feature-tabs", "Separadores de funcionalidades", "Feature tabs", "Três funcionalidades alternadas sem mudar de página, com ícone, título e provas.", "Three features switched without page changes, each with icon, title and proof.", "navigation", ["accent", "density"], "Mantém o conteúdo acessível em tabpanel e monta apenas os painéis necessários; os cabeçalhos são focáveis.", "Keep content accessible in tabpanel and mount only the needed panels; headers are focusable."],
    ["stats-grid", "Grelha de métricas", "Stats grid", "Métricas com contagem progressiva e cartões que entram em sequência.", "Metrics with progressive counting and cards that enter in sequence.", "feedback", ["accent", "speed", "density"], "Anima um valor com requestAnimationFrame, limita a duração e mostra o número final imediatamente com movimento reduzido.", "Animate a value with requestAnimationFrame, cap duration and show the final number immediately under reduced motion."],
  ],
  hyperui: [
    ["alert-dismiss", "Alerta descartável", "Dismissible alert", "Faixa de alerta com tom, ícone e fecho que devolve o foco ao botão que a reabriu.", "Alert bar with tone, icon and close that returns focus to the button that reopened it.", "feedback", ["accent", "density"], "Usa role=alert para urgência, um botão com nome acessível e restaura o foco quando o alerta fecha.", "Use role=alert for urgency, a button with an accessible name and restore focus when the alert closes."],
    ["table-sort", "Tabela ordenável", "Sortable table", "Tabela com ordenação por coluna, indicador de direção e cabeçalhos com aria-sort.", "Table with column sorting, direction indicator and headers with aria-sort.", "layout", ["accent", "density"], "Ordena uma cópia do array sem mutar os dados, atualiza aria-sort e mantém a linha selecionada visível.", "Sort a copy of the array without mutating data, update aria-sort and keep the selected row visible."],
    ["newsletter-validate", "Subscrição validada", "Validated signup", "Campo de email com validação nativa, mensagem de erro e confirmação sem rede.", "Email field with native validation, error message and confirmation without network.", "input", ["accent", "density"], "Usa type=email com required, valida no submit e mostra a confirmação local sem enviar dados.", "Use type=email with required, validate on submit and show local confirmation without sending data."],
  ],
  "magic-ui": [
    ["orbit-rings", "Órbitas concêntricas", "Concentric orbits", "Pontos em órbita com raios, velocidade e quantidade controláveis.", "Dots orbiting with controllable radii, speed and count.", "backgrounds", ["accent", "speed", "density"], "Anima rotação em transform, usa pseudo-elementos para os anéis e reduz a animação a movimento reduzido.", "Animate rotation in transform, use pseudo-elements for rings and drop animation under reduced motion."],
    ["bento-spotlight", "Bento com foco", "Bento spotlight", "Grelha bento cujo cartão ativo recebe luz radial e elevação.", "Bento grid whose active card receives a radial light and lift.", "cards", ["accent", "speed", "density"], "Lê a posição do ponteiro em variáveis CSS e aplica radial-gradient só no cartão sobre o cursor.", "Read pointer position into CSS variables and apply radial-gradient only on the hovered card."],
    ["number-ticker", "Contador de número", "Number ticker", "Número que sobe até ao alvo quando se prime repetir, com duração ajustável.", "Number that rises to the target when replay is pressed, with adjustable duration.", "text", ["accent", "speed", "density"], "Interpola o valor com requestAnimationFrame e uma curva ease-out; o valor final aparece logo com movimento reduzido.", "Interpolate the value with requestAnimationFrame and ease-out; show the final value immediately with reduced motion."],
  ],
  "react-bits": [
    ["split-hover", "Letras interativas", "Interactive letters", "Cada letra reage ao ponteiro com deslocamento e cor; a densidade acrescenta caracteres.", "Each letter reacts to the pointer with lift and colour; density adds characters.", "text", ["accent", "speed", "density"], "Divide o texto em spans com aria-hidden no decorativo e mantém um texto acessível para o leitor.", "Split the text into spans with aria-hidden on decoration and keep accessible text for the reader."],
    ["cursor-trail", "Rasto de ponteiro", "Pointer trail", "Pontos que seguem o cursor e desaparecem por tempo; a densidade muda o rasto.", "Dots that follow the cursor and fade over time; density changes the trail.", "cursor", ["accent", "speed", "density"], "Guarda posições num ref e agenda a limpeza com timeout; não esconde o cursor nativo.", "Store positions in a ref and schedule cleanup with timeout; never hide the native cursor."],
    ["count-up", "Contagem com prova", "Count-up proof", "Três números entram em sequência e podem ser repetidos com um botão.", "Three numbers enter in sequence and can be replayed with a button.", "feedback", ["accent", "speed", "density"], "Agenda cada contagem com atraso por índice e cancela os timers ao desmontar.", "Schedule each count with per-index delay and cancel timers on unmount."],
  ],
  aceternity: [
    ["compare-slider", "Comparador antes/depois", "Before/after compare", "Uma barra revela duas versões da mesma cena; o leitor controla a divisão.", "A bar reveals two versions of the same scene; the reader controls the split.", "interaction", ["accent", "density"], "Usa um range nativo sobreposto, clip-path na camada superior e texto alternativo para ambas as versões.", "Use an overlaid native range, clip-path on the top layer and alternative text for both versions."],
    ["tilt-card", "Cartão com inclinação", "Tilt card", "Cartão 3D que inclina com o ponteiro e volta ao centro ao sair.", "3D card that tilts with the pointer and returns to centre on leave.", "cards", ["accent", "speed"], "Calcula rotateX/rotateY a partir da posição relativa ao cartão e usa perspective; teclado não depende do efeito.", "Compute rotateX/rotateY from pointer position inside the card and use perspective; keyboard use does not depend on the effect."],
    ["moving-border", "Borda em movimento", "Moving border", "Um feixe percorre o contorno do cartão com duração ajustável.", "A beam travels around the card outline with adjustable duration.", "cards", ["accent", "speed", "density"], "Anima background-position num gradiente cónico dentro de overflow hidden, com fallback estático.", "Animate background-position on a conic gradient inside overflow hidden, with a static fallback."],
  ],
  "rare-ui": [
    ["fluid-orb", "Orbe fluido", "Fluid orb", "Orbe que segue o ponteiro e responde ao arrasto com deformação suave.", "Orb that follows the pointer and deforms gently while dragged.", "backgrounds", ["accent", "speed"], "Combina blur, gradientes radiais e transform; o movimento do ponteiro é limitado ao contentor.", "Combine blur, radial gradients and transform; pointer movement is clamped to the container."],
    ["gravity-letters", "Letras com gravidade", "Gravity letters", "Letras caem e empilham ao premir; repetir reinicia a queda.", "Letters fall and stack on press; replay restarts the fall.", "interaction", ["accent", "speed", "density"], "Usa uma única transição por letra com atraso por índice e reinicia a chave para repetir.", "Use one transition per letter with per-index delay and reset the key to replay."],
    ["otp-input", "Código de seis dígitos", "Six-digit code", "Caixas de código com avanço automático, retrocesso e estado completo.", "Code boxes with auto-advance, backspace and complete state.", "input", ["accent", "density"], "Cada caixa aceita um dígito, avança no input e volta no Backspace; o valor completo é anunciado.", "Each box accepts one digit, advances on input and moves back on Backspace; completion is announced."],
  ],
  codrops: [
    ["image-reveal", "Revelação por colunas", "Column reveal", "A cena abre em colunas animadas ao alternar, com número de colunas ajustável.", "The scene opens in animated columns when toggled, with adjustable column count.", "motion", ["accent", "speed", "density"], "Usa clip-path ou scaleY por coluna com atraso em cascata e um botão para repetir.", "Use clip-path or scaleY per column with staggered delay and a button to replay."],
    ["scramble-text", "Texto embaralhado", "Scrambled text", "O texto troca letras durante um instante até revelar a frase final.", "Text swaps letters for a moment until it reveals the final sentence.", "text", ["accent", "speed", "density"], "Troca caracteres com um intervalo curto e limpa o intervalo ao desmontar; o texto final fica no DOM.", "Swap characters on a short interval and clear the interval on unmount; the final text stays in the DOM."],
    ["drag-slider", "Carrossel arrastável", "Draggable carousel", "Cartões que seguem o arrasto e encaixam no mais próximo ao largar.", "Cards that follow drag and snap to the nearest one on release.", "interaction", ["accent", "speed", "density"], "Usa pointer capture, guarda o deslocamento inicial e calcula o índice mais próximo com limites.", "Use pointer capture, store the initial offset and compute the nearest index with bounds."],
  ],
  motion: [
    ["spring-layout", "Mola com layout", "Spring layout", "Linha de cartões que entra com mola e assenta sem saltos de layout.", "Row of cards that enters with a spring and settles without layout jumps.", "motion", ["accent", "speed", "density"], "Usa transform e transition com cubic-bezier de overshoot; o estado final é legível sem animação.", "Use transform and transition with an overshoot cubic-bezier; the final state is readable without animation."],
    ["drag-snap", "Arrasto com encaixe", "Drag with snap", "Cartão arrastável que resiste nos limites e encaixa numa grelha ao largar.", "Draggable card that resists at bounds and snaps to a grid on release.", "interaction", ["accent", "speed", "density"], "Aplica pointer capture, limita o deslocamento e arredonda para a célula mais próxima com transição curta.", "Apply pointer capture, clamp displacement and round to the nearest cell with a short transition."],
    ["stagger-presence", "Entrada e saída em cascata", "Staggered presence", "Lista que adiciona e remove itens com atraso por índice e estado vazio.", "List that adds and removes items with per-index delay and an empty state.", "motion", ["accent", "speed", "density"], "Mantém a chave estável por item, usa opacity/transform com atraso e anuncia a contagem.", "Keep a stable key per item, use opacity/transform with delay and announce the count."],
  ],
  figma: [
    ["auto-layout", "Auto layout", "Auto layout", "Contentor que passa por Hug, Fill e Fixed e mostra o efeito no espaçamento.", "Container that switches between Hug, Fill and Fixed and shows the effect on spacing.", "layout", ["accent", "density"], "Modela direção, gap e preenchimento com flexbox e mostra as medidas em texto junto ao contentor.", "Model direction, gap and fill with flexbox and show the measurements as text beside the container."],
    ["constraints-resize", "Restrições de redimensionamento", "Resize constraints", "Um range muda a largura do frame e mostra como os filhos seguem as restrições.", "A range changes frame width and shows how children follow constraints.", "layout", ["accent", "density"], "Define âncoras esquerda/direita com position absolute e calcula largura proporcional ao frame.", "Define left/right anchors with position absolute and compute width relative to the frame."],
    ["variables-mode", "Modos de variáveis", "Variable modes", "Troca o modo de cor dos mesmos componentes sem editar cada camada.", "Switches the colour mode of the same components without editing each layer.", "theme", ["accent", "density"], "Declara tokens semânticos por modo em data-attribute e consome-os nos componentes.", "Declare semantic tokens per mode on a data attribute and consume them in components."],
  ],
  framer: [
    ["scroll-stack", "Secções com scroll", "Scroll stack", "Um contentor com scroll interno empilha cartões e mostra o progresso.", "A container with internal scroll stacks cards and shows progress.", "motion", ["accent", "speed", "density"], "Liga o progresso de scrollTop a transform e opacity dos cartões, com valores legíveis em texto.", "Bind scrollTop progress to card transform and opacity, with readable text values."],
    ["variant-card", "Estados de variante", "Variant states", "Cartão com variantes de destaque que mudam forma, sombra e conteúdo.", "Card with emphasis variants that change shape, shadow and content.", "interaction", ["accent", "speed", "density"], "Modela variantes como objetos e aplica-as por data-attribute com transições curtas.", "Model variants as objects and apply them by data attribute with short transitions."],
    ["responsive-frame", "Frame responsivo", "Responsive frame", "Pré-visualiza o mesmo bloco em mobile, tablet e desktop sem perder a ordem.", "Previews the same block on mobile, tablet and desktop without changing order.", "layout", ["accent", "density"], "Limita a largura do frame com max-width e usa container queries para adaptar a grelha.", "Clamp frame width with max-width and use container queries to adapt the grid."],
  ],
  penpot: [
    ["grid-overlay", "Grelha de layout", "Layout grid", "Overlay de colunas com número ajustável, goteiras e guias visíveis.", "Column overlay with adjustable count, gutters and visible guides.", "layout", ["accent", "density"], "Usa CSS grid com repeat(n, 1fr), gap e um overlay aria-hidden por cima do conteúdo.", "Use CSS grid with repeat(n, 1fr), gap and an aria-hidden overlay above the content."],
    ["token-switch", "Conjuntos de tokens", "Token sets", "Alterna entre conjuntos de cor e raio e mostra os valores exatos aplicados.", "Switches between colour and radius token sets and shows the exact applied values.", "theme", ["accent", "density"], "Define cada conjunto como JSON de tokens e aplica-os a variáveis CSS no contentor.", "Define each set as a JSON token map and apply it to CSS variables on the container."],
    ["contrast-check", "Verificação de contraste", "Contrast check", "Calcula o rácio WCAG entre dois tokens e indica se passa para texto normal.", "Computes the WCAG ratio between two tokens and states whether normal text passes.", "feedback", ["accent", "density"], "Implementa a fórmula de luminância relativa e mostra o rácio com o critério 4.5:1 em texto.", "Implement the relative luminance formula and show the ratio against the 4.5:1 criterion in text."],
  ],
  blender: [
    ["orbit-viewport", "Viewport orbitável", "Orbitable viewport", "Objeto 3D em CSS que roda com o arrasto e mantém eixos visíveis.", "CSS 3D object that rotates on drag and keeps axes visible.", "interaction", ["accent", "speed", "density"], "Usa perspective e rotateX/rotateY com pointer capture; dobra o ângulo para não rodar infinitamente.", "Use perspective and rotateX/rotateY with pointer capture; clamp the angle to avoid endless rotation."],
    ["modifier-stack", "Pilha de modificadores", "Modifier stack", "Liga e desliga Bevel, Array e Wireframe e mostra o resultado no objeto.", "Toggles Bevel, Array and Wireframe and shows the result on the object.", "feedback", ["accent", "density"], "Cada modificador altera uma propriedade real (raio, cópias, contorno) e a pilha é lida como lista.", "Each modifier changes a real property (radius, copies, outline) and the stack is read as a list."],
    ["keyframe-dope", "Folha de keyframes", "Dope sheet", "Um range percorre a linha de tempo e move o objeto entre três poses.", "A range scrubs the timeline and moves the object between three poses.", "motion", ["accent", "speed", "density"], "Interpola posição e rotação por segmentos com keyframes explícitos e mostra o fotograma atual.", "Interpolate position and rotation per segment with explicit keyframes and show the current frame."],
  ],
  spline: [
    ["camera-orbit", "Órbita de câmara", "Camera orbit", "Cena em camadas que inclina com o ponteiro como uma câmara à volta do objeto.", "Layered scene that tilts with the pointer like a camera around the object.", "backgrounds", ["accent", "speed", "density"], "Aplica perspetiva em contentor e translateZ diferente por camada para dar profundidade.", "Apply perspective to the container and different translateZ per layer for depth."],
    ["hotspot-tour", "Tour por pontos", "Hotspot tour", "Pontos numerados na cena abrem notas e avançam por ordem.", "Numbered points in the scene open notes and advance in order.", "interaction", ["accent", "density"], "Cada ponto é um botão com aria-expanded; a nota é um painel associado sem cobrir a cena.", "Each point is a button with aria-expanded; the note is an associated panel that does not cover the scene."],
    ["physics-drop", "Objetos com física", "Physics objects", "Bolas caem e quicam com gravidade; a densidade muda quantas entram.", "Balls fall and bounce with gravity; density changes how many enter.", "motion", ["accent", "speed", "density"], "Simula posição e velocidade por passo com requestAnimationFrame e para com movimento reduzido.", "Simulate position and velocity per step with requestAnimationFrame and stop under reduced motion."],
  ],
  rive: [
    ["state-inputs", "Entradas de estado", "State inputs", "Botões booleanos e um número controlam cor, escala e rotação do indicador.", "Boolean buttons and a number control the indicator's colour, scale and rotation.", "interaction", ["accent", "speed", "density"], "Mapeia entradas para propriedades visuais num objeto de estado e aplica-as por data-attribute.", "Map inputs to visual properties in a state object and apply them by data attribute."],
    ["timeline-clip", "Clip de linha de tempo", "Timeline clip", "Reproduz um clip curto com pausa, repetição e indicador de progresso.", "Plays a short clip with pause, replay and a progress indicator.", "motion", ["accent", "speed", "density"], "Avança o tempo com requestAnimationFrame, faz loop no fim e respeita prefers-reduced-motion.", "Advance time with requestAnimationFrame, loop at the end and respect prefers-reduced-motion."],
    ["transition-graph", "Grafo de transições", "Transition graph", "Dois estados ligados por um gatilho; o botão percorre as transições válidas.", "Two states linked by a trigger; the button walks valid transitions.", "feedback", ["accent", "speed", "density"], "Define transições num mapa e rejeita pares inexistentes; o estado atual é texto visível.", "Define transitions in a map and reject missing pairs; the current state is visible text."],
  ],
  gsap: [
    ["timeline-scrub", "Linha de tempo com scrub", "Timeline scrub", "Um range controla a posição, a escala e a opacidade de três alvos em simultâneo.", "A range controls position, scale and opacity of three targets at once.", "motion", ["accent", "speed", "density"], "Mapeia o progresso para cada propriedade com funções puras, sem saltos entre fotogramas.", "Map progress to each property with pure functions, with no jumps between frames."],
    ["stagger-grid", "Grelha em cascata", "Stagger grid", "Grelha que entra célula a célula; repetir volta a correr com a mesma ordem.", "Grid that enters cell by cell; replay runs again in the same order.", "motion", ["accent", "speed", "density"], "Aplica transition-delay por índice com um limite para não atrasar a leitura.", "Apply transition-delay per index with a cap so reading is not delayed."],
    ["draw-path", "Traço SVG animado", "Animated SVG stroke", "Um range desenha um caminho SVG através de stroke-dashoffset.", "A range draws an SVG path through stroke-dashoffset.", "text", ["accent", "speed", "density"], "Calcula o comprimento do caminho com getTotalLength e liga o dashoffset ao progresso.", "Measure path length with getTotalLength and bind dashoffset to progress."],
  ],
  three: [
    ["material-switch", "Materiais 3D", "3D materials", "Troca entre mate, metálico e vidro e altera a resposta à luz.", "Switches between matte, metal and glass and changes the response to light.", "theme", ["accent", "speed", "density"], "Representa cada material com gradientes e sombras coerentes e mantém uma legenda do material ativo.", "Represent each material with consistent gradients and shadows and keep a legend of the active material."],
    ["light-rig", "Rig de luz", "Light rig", "Três posições de luz mudam a direção da sombra e do realce no objeto.", "Three light positions change the direction of shadow and highlight on the object.", "interaction", ["accent", "speed"], "Liga a posição da luz a gradientes e box-shadow; o seletor é um grupo de botões com aria-pressed.", "Bind light position to gradients and box-shadow; the selector is a button group with aria-pressed."],
    ["orbit-geometry", "Geometria em órbita", "Orbiting geometry", "Arrasta para orbitar uma geometria com faces e arestas visíveis.", "Drag to orbit a geometry with visible faces and edges.", "interaction", ["accent", "density"], "Constrói a geometria com clip-path ou CSS 3D e usa pointer capture para limitar a órbita.", "Build the geometry with clip-path or CSS 3D and use pointer capture to bound the orbit."],
  ],
  babylon: [
    ["scene-tree", "Árvore de cena", "Scene tree", "Seleciona nós da hierarquia e vê a transformação aplicada em tempo real.", "Select nodes in the hierarchy and see the transformation applied live.", "navigation", ["accent", "speed", "density"], "Usa uma lista de botões com aria-pressed, um contentor 3D e uma legenda de transformação.", "Use a list of buttons with aria-pressed, a 3D container and a transformation legend."],
    ["pbr-tuner", "Ajuste PBR", "PBR tuner", "Liga rugosidade, metalicidade e emissão e observa o brilho final do material.", "Toggles roughness, metalness and emission and watches the final material shine.", "theme", ["accent", "speed", "density"], "Cada parâmetro altera um gradiente ou sombra real e o estado atual fica legível em texto.", "Each parameter changes a real gradient or shadow and the current state is readable as text."],
    ["camera-path", "Caminho de câmara", "Camera path", "Um range percorre um caminho de câmara à volta de três marcos da cena.", "A range travels a camera path around three scene landmarks.", "motion", ["accent", "speed", "density"], "Interpola posição e olhar ao longo de segmentos e mostra o marco ativo.", "Interpolate position and look-at along segments and show the active landmark."],
  ],
};

function buildSpecs(source: ComponentSource): ExperienceSpec[] {
  const meta = PLATFORM_CONFIG[source];
  return PLATFORM_ROWS[source].map(
    ([engine, titlePt, titleEn, summaryPt, summaryEn, category, controls, implementationPt, implementationEn, params]) => ({
      id: `${meta.slug}-x-${engine}`,
      source,
      platformSlug: meta.slug,
      engine,
      title: { pt: titlePt, en: titleEn },
      summary: { pt: summaryPt, en: summaryEn },
      category,
      controls,
      implementation: { pt: implementationPt, en: implementationEn },
      ...(params ? { params } : {}),
    }),
  );
}

export const PLATFORM_EXPERIENCES: ExperienceSpec[] = PLATFORM_SOURCE_ORDER.flatMap(buildSpecs);

export const EXPERIENCE_BY_SOURCE: Record<ComponentSource, ExperienceSpec[]> = Object.fromEntries(
  PLATFORM_SOURCE_ORDER.map((source) => [source, PLATFORM_EXPERIENCES.filter((item) => item.source === source)]),
) as Record<ComponentSource, ExperienceSpec[]>;

export const EXPERIENCE_BY_ID = new Map(PLATFORM_EXPERIENCES.map((item) => [item.id, item]));

export function experiencesForSource(source: ComponentSource): ExperienceSpec[] {
  return EXPERIENCE_BY_SOURCE[source] ?? [];
}
