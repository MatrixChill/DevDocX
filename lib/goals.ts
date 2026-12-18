/**
 * Discovery by outcome.
 *
 * A goal is a lens over the catalogue, not a second catalogue: the resources
 * are selected from real rows by category and tag, with a small set of curated
 * anchors for the first step. Trails, effects, styles and prompts are resolved
 * from their own modules, and anything that no longer exists is skipped.
 */
import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { TRAILS, type Trail } from "@/lib/trails";
import { EFFECT_ENTRIES, type EffectEntry } from "@/lib/effect-atlas";
import { STYLE_BY_ID, type VisualStyle } from "@/lib/styles";
import { PROMPTS, type Prompt } from "@/lib/prompts";
import { normaliseText } from "@/lib/search";
import { isBeginnerQuestion } from "@/lib/beginner";
import type { Resource } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

export type Goal = {
  id: string;
  title: { pt: string; en: string };
  summary: { pt: string; en: string };
  /** One of the icon names accepted by components/icon.tsx. */
  icon: string;
  categories: string[];
  tags: string[];
  anchors: string[];
  trails: string[];
  effects: string[];
  styles: string[];
  steps: { pt: string; en: string }[];
  /** Where to try the technique immediately, when a real demo exists. */
  demoHref?: string;
  demoLabel?: { pt: string; en: string };
};

export const GOALS: Goal[] = [
  {
    id: "website",
    title: { pt: "Quero criar um website", en: "I want to build a website" },
    summary: {
      pt: "Começa por HTML, CSS e JavaScript, com ferramentas simples. Next.js, Astro e outros frameworks surgem depois, como evolução natural.",
      en: "Start with HTML, CSS and JavaScript, using simple tools. Next.js, Astro and other frameworks come later, as a natural next step.",
    },
    icon: "browser",
    categories: ["design/frontend", "tools/education", "development/frameworks", "development/cloud", "design/components"],
    tags: ["html", "css", "javascript", "web", "react", "nextjs", "astro", "tailwind", "accessibility"],
    anchors: [
      "mdn-web-docs",
      "mdn-learn",
      "freecodecamp",
      "the-odin-project",
      "visual-studio-code",
      "live-server",
      "exercism",
      "tailwind-css",
      "next-js",
      "astro",
      "vercel",
      "netlify",
    ],
    trails: ["web-html-css-js", "frontend-primeiro-site", "publicar-projetos", "primeira-semana"],
    effects: ["transitions", "interactive-backgrounds", "microinteractions"],
    styles: ["minimal", "editorial", "bento"],
    steps: [
      { pt: "Aprende HTML, CSS e JavaScript numa página simples antes de escolher um framework.", en: "Learn HTML, CSS and JavaScript on a simple page before choosing a framework." },
      { pt: "Edita no VS Code, abre com o Live Server e testa no browser e no telemóvel.", en: "Edit in VS Code, open with Live Server and test in the browser and on your phone." },
      { pt: "Publica cedo; só depois acrescenta um framework se o projeto o pedir.", en: "Publish early; only then add a framework if the project needs one." },
    ],
  },
  {
    id: "portfolio",
    title: { pt: "Quero criar um portfólio", en: "I want to build a portfolio" },
    summary: {
      pt: "Projetos, tipografia e movimento suficiente para mostrar trabalho sem esconder o conteúdo.",
      en: "Projects, typography and enough motion to show the work without hiding the content.",
    },
    icon: "eye",
    categories: ["design/inspiration", "design/typography", "design/animation", "development/frameworks"],
    tags: ["editorial", "portfolio", "animation", "motion", "typography"],
    anchors: ["figma", "framer", "astro", "motion", "siteinspire", "minimal-gallery"],
    trails: ["frontend-primeiro-site", "design-para-devs"],
    effects: ["text-animations", "kinetic-type", "transitions", "microinteractions"],
    styles: ["editorial", "minimal", "spatial"],
    steps: [
      { pt: "Escreve o caso de cada projeto: problema, decisão e resultado.", en: "Write the case for each project: problem, decision and result." },
      { pt: "Escolhe uma tipografia e uma grelha antes das imagens.", en: "Choose one typeface and one grid before the images." },
      { pt: "Testa a leitura a 320 px e com movimento reduzido.", en: "Test reading at 320 px and with reduced motion." },
    ],
  },
  {
    id: "desktop-app",
    title: { pt: "Quero criar uma aplicação desktop", en: "I want to build a desktop app" },
    summary: {
      pt: "Shell nativo ou web, empacotamento, atualizações e assinatura de código.",
      en: "Native or web shell, packaging, updates and code signing.",
    },
    icon: "monitor",
    categories: ["development/desktop", "development/languages", "development/testing"],
    tags: ["desktop", "electron", "tauri", "cross-platform", "offline"],
    anchors: ["electron", "tauri", "flutter", "net-sdk", "visual-studio-code"],
    trails: ["primeira-semana", "testar-e-depurar"],
    effects: [],
    styles: ["material", "minimal", "spatial"],
    steps: [
      { pt: "Decide se precisas de acesso nativo ou apenas de uma janela.", en: "Decide whether you need native access or just a window." },
      { pt: "Trata atualizações e assinatura como requisito, não como extra.", en: "Treat updates and signing as a requirement, not an extra." },
      { pt: "Mede arranque e memória numa máquina modesta.", en: "Measure startup and memory on a modest machine." },
    ],
  },
  {
    id: "mobile-app",
    title: { pt: "Quero criar uma aplicação mobile", en: "I want to build a mobile app" },
    summary: {
      pt: "Android e iOS a partir de uma base: interface tátil, permissões, testes e publicação.",
      en: "Android and iOS from one base: touch interface, permissions, tests and store release.",
    },
    icon: "smartphone",
    categories: ["development/mobile", "design/frontend", "development/testing"],
    tags: ["mobile", "android", "ios", "flutter", "react-native", "touch"],
    anchors: ["react-native", "expo", "flutter", "capacitor"],
    trails: ["primeira-semana", "testar-e-depurar"],
    effects: ["liquid-navigation", "transitions"],
    styles: ["material", "liquid-glass", "minimal"],
    steps: [
      { pt: "Desenha o ecrã principal a 390 px antes de escolher a framework.", en: "Draw the main screen at 390 px before choosing the framework." },
      { pt: "Testa alvos de toque com 44 px e o teclado em cada formulário.", en: "Test touch targets at 44 px and the keyboard on every form." },
      { pt: "Trata permissões e atualizações como parte da app, não como extra.", en: "Treat permissions and updates as part of the app, not an extra." },
    ],
  },
  {
    id: "solve-problem",
    title: { pt: "Quero resolver um problema", en: "I want to solve a problem" },
    summary: {
      pt: "Encontrar a causa antes de mudar código: registos, testes, rede e documentação.",
      en: "Find the cause before changing code: logs, tests, network and documentation.",
    },
    icon: "bug",
    categories: ["development/testing", "quality/docs", "tools/productivity"],
    tags: ["debugging", "testing", "errors", "logs", "documentation"],
    anchors: ["visual-studio-code", "playwright", "wireshark", "mdn-learn"],
    trails: ["testar-e-depurar"],
    effects: [],
    styles: ["terminal-ui", "minimal"],
    steps: [
      { pt: "Escreve o que esperavas e o que aconteceu, com a mensagem exata.", en: "Write what you expected and what happened, with the exact message." },
      { pt: "Reduz o caso até ao menor exemplo que ainda falha.", en: "Reduce the case to the smallest example that still fails." },
      { pt: "Confirma a correção com um teste que falhava antes.", en: "Confirm the fix with a test that failed before." },
    ],
  },
  {
    id: "game",
    title: { pt: "Quero criar um jogo", en: "I want to build a game" },
    summary: {
      pt: "Motor, protótipo jogável, arte, áudio e o primeiro ciclo de testes com pessoas.",
      en: "Engine, playable prototype, art, audio and a first playtest cycle.",
    },
    icon: "gamepad",
    categories: ["development/gamedev", "design/effects", "design/icons"],
    tags: ["game", "gameplay", "unity", "godot", "pixel-art", "assets"],
    anchors: ["godot", "unity", "aseprite", "tiled", "kenney", "poly-haven"],
    trails: ["primeira-semana"],
    effects: ["particles", "shaders", "depth-3d"],
    styles: ["pixel-art", "retro", "cyberpunk"],
    steps: [
      { pt: "Faz um protótipo de um minuto antes de escrever a história.", en: "Make a one-minute prototype before writing the story." },
      { pt: "Usa assets com licença declarada e regista a origem.", en: "Use assets with a declared licence and record their origin." },
      { pt: "Põe alguém a jogar sem instruções e observa onde para.", en: "Put someone in front of it without instructions and watch where they stop." },
    ],
  },
  {
    id: "video",
    title: { pt: "Quero criar um vídeo", en: "I want to create a video" },
    summary: {
      pt: "Guionismo, captura, edição, motion graphics e exportação com presets.",
      en: "Script, capture, editing, motion graphics and export with presets.",
    },
    icon: "film",
    categories: ["tools/media", "design/animation", "ai/generation"],
    tags: ["video", "editing", "motion", "animation", "ffmpeg"],
    anchors: ["davinci-resolve", "obs-studio", "ffmpeg", "remotion", "kdenlive"],
    trails: ["video-motion"],
    effects: ["text-animations", "transitions", "kinetic-type"],
    styles: ["cinematic", "editorial", "minimal"],
    steps: [
      { pt: "Escreve o guião e a duração antes de gravar.", en: "Write the script and the runtime before recording." },
      { pt: "Grava com margem: 10 segundos a mais custam menos do que repetir.", en: "Record with headroom: ten extra seconds cost less than a retake." },
      { pt: "Exporta num preset que o destino aceita e verifica o áudio.", en: "Export in a preset the destination accepts and check the audio." },
    ],
  },
  {
    id: "logo-animation",
    title: { pt: "Quero animar um logótipo", en: "I want to animate a logo" },
    summary: {
      pt: "State machines, formas vetoriais e exportação para web, vídeo ou app.",
      en: "State machines, vector shapes and export to web, video or app.",
    },
    icon: "sparkle",
    categories: ["design/animation", "design/effects", "tools/media"],
    tags: ["animation", "motion", "logo", "lottie", "rive", "svg"],
    anchors: ["rive", "lottiefiles", "blender", "adobe-after-effects", "motion"],
    trails: ["video-motion"],
    effects: ["kinetic-type", "text-animations", "microinteractions"],
    styles: ["minimal", "premium", "futurism"],
    steps: [
      { pt: "Desenha o logótipo em vetor e simplifica antes de animar.", en: "Draw the logo in vector and simplify it before animating." },
      { pt: "Define a duração e o loop: um loop perfeito é mais útil do que um efeito longo.", en: "Define duration and loop: a perfect loop is more useful than a long effect." },
      { pt: "Entrega um poster estático para movimento reduzido.", en: "Deliver a static poster for reduced motion." },
    ],
  },
  {
    id: "futuristic-ui",
    title: { pt: "Quero criar uma interface futurista", en: "I want a futuristic interface" },
    summary: {
      pt: "Profundidade, luz, vidro e movimento com contenção — sem sacrificar legibilidade.",
      en: "Depth, light, glass and restrained motion — without sacrificing legibility.",
    },
    icon: "sparkles",
    categories: ["design/effects", "design/inspiration", "design/frontend"],
    tags: ["liquid-glass", "3d", "shaders", "spatial", "cyberpunk", "futurism"],
    anchors: ["three-js", "gsap", "motion", "spline", "liquidglass-dev", "css-liquid-glass"],
    trails: ["liquid-glass-e-3d", "design-para-devs"],
    effects: ["liquid-glass", "refraction", "orbs", "shaders", "glass-cube"],
    styles: ["liquid-glass", "spatial", "holographic", "cyberpunk"],
    steps: [
      { pt: "Escolhe uma fonte de luz e mantém-na em todas as camadas.", en: "Choose one light source and keep it across layers." },
      { pt: "Reserva o efeito para uma área; o resto precisa de contraste.", en: "Reserve the effect for one area; the rest needs contrast." },
      { pt: "Mede o custo de GPU em mobile e oferece um modo estático.", en: "Measure GPU cost on mobile and offer a static mode." },
    ],
  },
  {
    id: "liquid-glass",
    title: { pt: "Quero utilizar Liquid Glass", en: "I want to use Liquid Glass" },
    summary: {
      pt: "O material, as aproximações web, o custo e as alternativas acessíveis.",
      en: "The material, the web approximations, the cost and accessible alternatives.",
    },
    icon: "sparkle",
    categories: ["design/effects", "design/components", "design/frontend"],
    tags: ["liquid-glass", "glassmorphism", "blur", "refraction", "css", "vidro", "liquido", "animacoes"],
    anchors: ["liquidglass-dev", "css-liquid-glass", "hyalite", "shadcn-ui", "tailwind-css"],
    trails: ["liquid-glass-e-3d"],
    effects: ["liquid-glass", "refraction", "glass-cards", "liquid-navigation"],
    styles: ["liquid-glass", "glassmorphism", "spatial"],
    steps: [
      { pt: "Distingue o material nativo do iOS da aproximação web.", en: "Separate the native iOS material from the web approximation." },
      { pt: "Testa contraste do texto no pior fundo, não no fundo bonito.", en: "Test text contrast on the worst background, not the prettiest one." },
      { pt: "Prepara uma superfície opaca para browsers sem backdrop-filter.", en: "Prepare an opaque surface for browsers without backdrop-filter." },
    ],
  },
  {
    id: "learn-programming",
    title: { pt: "Quero aprender programação", en: "I want to learn programming" },
    summary: {
      pt: "Uma progressão com prática, não uma lista de linguagens para escolher ao acaso.",
      en: "A progression with practice, not a list of languages to pick at random.",
    },
    icon: "book",
    categories: ["tools/education", "development/languages", "quality/docs"],
    tags: ["learning", "course", "beginner", "education", "practice"],
    anchors: ["mdn-learn", "freecodecamp", "exercism", "the-odin-project", "cs50"],
    trails: ["primeira-semana", "web-html-css-js", "frontend-primeiro-site"],
    effects: [],
    styles: ["minimal", "editorial"],
    steps: [
      { pt: "Escolhe uma linguagem e um projeto pequeno para as primeiras duas semanas.", en: "Pick one language and one small project for the first two weeks." },
      { pt: "Pratica todos os dias 30 minutos em vez de estudar seis horas ao sábado.", en: "Practise 30 minutes a day instead of six hours on Saturday." },
      { pt: "Publica o que fizeste; feedback cedo corrige o rumo.", en: "Publish what you made; early feedback corrects the course." },
    ],
  },
  {
    id: "protect-app",
    title: { pt: "Quero proteger uma aplicação", en: "I want to protect an application" },
    summary: {
      pt: "Segredos, dependências, autenticação, testes e resposta — por ordem de risco.",
      en: "Secrets, dependencies, authentication, tests and response — ordered by risk.",
    },
    icon: "shield",
    categories: ["security/web-security", "security/api-security", "quality/accessibility", "development/testing"],
    tags: ["security", "privacy", "encryption", "api", "testing", "devsecops"],
    anchors: ["owasp-web-security-testing-guide", "semgrep", "gitleaks", "playwright", "certbot", "snyk"],
    trails: ["seguranca-essencial", "testar-e-depurar"],
    effects: [],
    styles: ["terminal-ui", "minimal"],
    steps: [
      { pt: "Começa por segredos e dependências: são os riscos mais baratos de remover.", en: "Start with secrets and dependencies: the cheapest risks to remove." },
      { pt: "Valida no servidor e escreve o teste que prova a rejeição.", en: "Validate on the server and write the test that proves rejection." },
      { pt: "Define o que fazer quando algo falhar antes de precisares de o fazer.", en: "Define what happens when something fails before you need it." },
    ],
  },
  {
    id: "learn-cybersecurity",
    title: { pt: "Quero aprender cibersegurança", en: "I want to learn cybersecurity" },
    summary: {
      pt: "Fundamentos defensivos, prática autorizada e laboratórios locais — sem atalhos ilegais.",
      en: "Defensive fundamentals, authorised practice and local labs — without illegal shortcuts.",
    },
    icon: "lock",
    categories: ["security/ethical-hacking", "security/blue-team", "security/ctf-labs", "knowledge/courses"],
    tags: ["security", "labs", "ctf", "defensive", "privacy", "learning"],
    anchors: ["tryhackme", "hack-the-box", "picoctf", "owasp-cheat-sheet-series", "wireshark", "linux-journey"],
    trails: ["seguranca-essencial", "primeira-semana"],
    effects: [],
    styles: ["terminal-ui", "cyberpunk"],
    steps: [
      { pt: "Aprende redes, Linux e permissões antes de atacar qualquer coisa.", en: "Learn networking, Linux and permissions before attacking anything." },
      { pt: "Pratica só em laboratórios e sistemas com autorização explícita.", en: "Practise only in labs and systems with explicit authorisation." },
      { pt: "Escreve o que observaste; um relatório vale mais do que uma captura de ecrã.", en: "Write down what you observed; a report is worth more than a screenshot." },
    ],
  },
  {
    id: "ai-coding",
    title: { pt: "Quero usar IA para programar", en: "I want to use AI to code" },
    summary: {
      pt: "Agentes, contexto, revisão e limites — com o custo e a privacidade declarados.",
      en: "Agents, context, review and limits — with cost and privacy stated.",
    },
    icon: "bot",
    categories: ["ai/agents", "ai/prompts", "integrations/skills", "integrations/mcp"],
    tags: ["agent", "ai", "prompt", "mcp", "skills", "codex"],
    anchors: ["claude-code", "codex-cli", "cursor", "github-copilot", "opencode", "continue"],
    trails: ["ia-no-editor", "claude-code-e-codex", "skills-com-qualidade"],
    effects: [],
    styles: ["terminal-ui", "minimal"],
    steps: [
      { pt: "Dá contexto verificável: ficheiros, restrições e critérios de aceitação.", en: "Give verifiable context: files, constraints and acceptance criteria." },
      { pt: "Revê cada alteração e corre os testes antes de confiar no agente.", en: "Review every change and run the tests before trusting the agent." },
      { pt: "Mantém segredos fora do contexto e confirma o custo por pedido.", en: "Keep secrets out of the context and confirm the cost per request." },
    ],
  },
  {
    id: "automate",
    title: { pt: "Quero automatizar tarefas", en: "I want to automate tasks" },
    summary: {
      pt: "Fluxos locais, scripts e integrações sem criar uma dependência opaca.",
      en: "Local flows, scripts and integrations without creating an opaque dependency.",
    },
    icon: "zap",
    categories: ["tools/productivity", "development/cli", "development/devops"],
    tags: ["automation", "cli", "api", "self-hosted", "workflow"],
    anchors: ["n8n", "zapier", "raycast", "home-assistant", "node-js"],
    trails: ["automacao-local"],
    effects: [],
    styles: ["terminal-ui", "minimal"],
    steps: [
      { pt: "Escreve o fluxo à mão uma vez antes de o automatizar.", en: "Do the flow by hand once before automating it." },
      { pt: "Regista o que falhou e como reparar; automação sem observabilidade esconde erros.", en: "Log what failed and how to fix it; automation without observability hides errors." },
      { pt: "Prefere ferramentas que correm localmente quando os dados são sensíveis.", en: "Prefer tools that run locally when the data is sensitive." },
    ],
  },
  {
    id: "learn-design",
    title: { pt: "Quero aprender design de interface", en: "I want to learn interface design" },
    summary: {
      pt: "Hierarquia, tipografia, cor, componentes e crítica — com referências reais.",
      en: "Hierarchy, typography, colour, components and critique — with real references.",
    },
    icon: "palette",
    categories: ["design/design-systems", "design/typography", "design/colors", "design/inspiration"],
    tags: ["design", "typography", "color", "accessibility", "ui"],
    anchors: ["figma", "refactoring-ui", "practical-typography", "radix-colors", "mobbin"],
    trails: ["design-para-devs"],
    effects: ["microinteractions", "transitions"],
    styles: ["minimal", "editorial", "swiss", "bento"],
    steps: [
      { pt: "Aprende a ver hierarquia: tamanho, peso, espaço e cor, por esta ordem.", en: "Learn to see hierarchy: size, weight, space and colour, in that order." },
      { pt: "Copia um layout que funciona e explica cada decisão.", en: "Copy a layout that works and explain every decision." },
      { pt: "Pede crítica sobre uma decisão concreta, não sobre o todo.", en: "Ask for critique on one concrete decision, not the whole thing." },
    ],
  },
  {
    id: "site-impressionante",
    title: { pt: "Quero criar um site impressionante", en: "I want to build an impressive website" },
    summary: {
      pt: "Um site memorável junta uma ideia visual forte, movimento com função e uma página que carrega bem. Começa por uma demonstração real e adapta-a ao teu conteúdo.",
      en: "A memorable site combines a strong visual idea, purposeful motion and a page that loads well. Start from a real demonstration and adapt it to your content.",
    },
    icon: "sparkles",
    categories: ["design/effects", "design/components", "design/inspiration", "design/animation", "design/frontend"],
    tags: ["website", "landing", "effects", "glass", "hero", "showpiece", "motion"],
    anchors: ["three-js", "gsap", "motion", "spline", "react-bits", "magic-ui", "aceternity-ui", "codrops"],
    trails: ["frontend-primeiro-site", "liquid-glass-e-3d", "design-para-devs"],
    effects: ["shaders", "orbs", "liquid-glass", "kinetic-type", "transitions", "holographic-card"],
    styles: ["liquid-glass", "futurism", "editorial", "aurora"],
    steps: [
      { pt: "Escolhe uma demonstração visual que sirva a mensagem principal e testa-a com o teu texto real.", en: "Pick one visual demonstration that serves the main message and test it with your real copy." },
      { pt: "Limita o efeito a uma secção e mede o custo em mobile antes de acrescentar mais movimento.", en: "Limit the effect to one section and measure the cost on mobile before adding more motion." },
      { pt: "Prepara uma versão estática para movimento reduzido e confirma contraste e teclado.", en: "Prepare a static version for reduced motion and check contrast and keyboard access." },
    ],
    demoHref: "/effects?intencao=showpiece",
    demoLabel: { pt: "Ver efeitos impressionantes", en: "See impressive effects" },
  },
  {
    id: "melhorar-design",
    title: { pt: "Quero melhorar o design do meu projeto", en: "I want to improve my project's design" },
    summary: {
      pt: "Hierarquia, tipografia, cor e componentes consistentes resolvem mais do que um efeito novo. Usa os estúdios para comparar decisões com contraste medido.",
      en: "Hierarchy, typography, colour and consistent components solve more than a new effect. Use the studios to compare decisions with measured contrast.",
    },
    icon: "palette",
    categories: ["design/design-systems", "design/typography", "design/colors", "design/frontend", "design/components"],
    tags: ["design", "typography", "color", "accessibility", "ui", "components", "refactor"],
    anchors: ["figma", "shadcn-ui", "tailwind-css", "motion", "gsap", "framer", "penpot"],
    trails: ["design-para-devs", "frontend-primeiro-site"],
    effects: ["microinteractions", "text-animations", "transitions", "magnetic", "glass-cards"],
    styles: ["minimal", "editorial", "bento", "swiss"],
    steps: [
      { pt: "Corrige primeiro espaçamento, tamanho de texto e contraste; só depois acrescenta movimento.", en: "Fix spacing, text size and contrast first; add motion only afterwards." },
      { pt: "Compara duas famílias tipográficas e duas paletas no estúdio antes de decidir.", en: "Compare two type families and two palettes in the studio before deciding." },
      { pt: "Reutiliza um componente real com foco visível e estado desativado em vez de o recriar.", en: "Reuse a real component with visible focus and a disabled state instead of recreating it." },
    ],
    demoHref: "/design",
    demoLabel: { pt: "Abrir o Design Explorer", en: "Open the Design Explorer" },
  },
  {
    id: "esfera-3d",
    title: { pt: "Quero adicionar uma esfera 3D interativa", en: "I want to add an interactive 3D sphere" },
    summary: {
      pt: "Uma esfera 3D pode ser um ponto de luz, um material de vidro ou um campo de partículas. Começa pela demonstração que já corre no browser e ajusta os parâmetros.",
      en: "A 3D sphere can be a point of light, a glass material or a particle field. Start from the demonstration already running in the browser and tune its parameters.",
    },
    icon: "sparkle",
    categories: ["design/effects", "design/animation", "design/frontend"],
    tags: ["3d", "sphere", "orb", "webgl", "three", "shader", "interactive"],
    anchors: ["three-js", "spline", "rive", "motion", "gsap"],
    trails: ["liquid-glass-e-3d", "creative-coding-shaders"],
    effects: ["particle-sphere", "orbs", "glass-cube", "shaders", "depth-3d"],
    styles: ["spatial", "holographic", "futurism"],
    steps: [
      { pt: "Abre a esfera de partículas e testa o efeito com o ponteiro e com movimento reduzido.", en: "Open the particle sphere and test the effect with the pointer and with reduced motion." },
      { pt: "Se precisares de um modelo próprio, exporta a cena de Three.js ou Spline em vez de copiar código de terceiros.", en: "If you need your own model, export the Three.js or Spline scene instead of copying third-party code." },
      { pt: "Limita o dispositivo de pixel e pausa a animação fora do ecrã para proteger equipamentos modestos.", en: "Limit the device pixel ratio and pause the animation off screen to protect modest hardware." },
    ],
    demoHref: "/effects/particle-sphere",
    demoLabel: { pt: "Experimentar a esfera 3D", en: "Try the 3D sphere" },
  },
  {
    id: "ia-local",
    title: { pt: "Quero uma IA que funcione no meu computador", en: "I want AI that runs on my computer" },
    summary: {
      pt: "Modelos locais correm no teu hardware, sem enviar dados para a nuvem. Confirma primeiro se o modelo cabe na RAM ou VRAM e só depois descarrega.",
      en: "Local models run on your hardware without sending data to the cloud. First check whether the model fits in RAM or VRAM, then download it.",
    },
    icon: "hard-drive",
    categories: ["ai/local", "ai/providers", "ai/prompts", "ai/agents"],
    tags: ["local", "offline", "ollama", "llama.cpp", "privacy", "hardware"],
    anchors: ["ollama", "lm-studio", "llama-cpp", "jan", "gpt4all", "open-webui", "hugging-face", "gambiarraapi"],
    trails: ["ia-no-editor", "stack-gratuita"],
    effects: [],
    styles: ["terminal-ui", "minimal"],
    steps: [
      { pt: "Usa o estimador de encaixe para escolher tamanho e quantização antes de descarregar o modelo.", en: "Use the fit estimator to choose size and quantisation before downloading the model." },
      { pt: "Instala Ollama ou LM Studio pelo site oficial e testa um modelo pequeno com uma pergunta tua.", en: "Install Ollama or LM Studio from the official site and test a small model with your own question." },
      { pt: "Mede a velocidade real no teu computador e mantém os dados sensíveis fora de serviços externos.", en: "Measure real speed on your computer and keep sensitive data away from external services." },
    ],
    demoHref: "/ia?demo=local-fit#demos",
    demoLabel: { pt: "Testar o encaixe de modelo local", en: "Test local model fit" },
  },
  {
    id: "apis-gratuitas",
    title: { pt: "Quero descobrir APIs gratuitas", en: "I want to discover free APIs" },
    summary: {
      pt: "Um plano gratuito real tem limites declarados e, por vezes, exige cartão. Compara modalidade, chave e cartão antes de criares contas.",
      en: "A real free plan has declared limits and sometimes requires a card. Compare access type, key and card before creating accounts.",
    },
    icon: "webhook",
    categories: ["development/api", "ai/providers", "ai/chat"],
    tags: ["api", "free", "gratuito", "no-card", "openrouter", "groq", "hugging-face"],
    anchors: ["gambiarraapi", "openrouter", "hugging-face", "groq", "ollama", "gemini"],
    trails: ["stack-gratuita", "primeira-semana"],
    effects: [],
    styles: ["terminal-ui", "minimal"],
    steps: [
      { pt: "Abre o API Hub e filtra por acesso gratuito e cartão antes de escolher um fornecedor.", en: "Open the API Hub and filter by free access and card requirement before choosing a provider." },
      { pt: "Confirma os limites atuais na documentação oficial; o plano gratuito pode mudar sem aviso.", en: "Confirm current limits in the official documentation; the free plan can change without notice." },
      { pt: "Guarda a chave no servidor e nunca no código do cliente ou num repositório público.", en: "Keep the key on the server, never in client code or a public repository." },
    ],
    demoHref: "/apis",
    demoLabel: { pt: "Abrir o API Hub", en: "Open the API Hub" },
  },
  {
    id: "meu-assistente",
    title: { pt: "Quero criar o meu próprio assistente", en: "I want to build my own assistant" },
    summary: {
      pt: "Um assistente útil começa por um objetivo estreito, um bom prompt de sistema e contexto verificado. Só depois precisa de ferramentas e automações.",
      en: "A useful assistant starts with a narrow goal, a good system prompt and verified context. Tools and automation come only afterwards.",
    },
    icon: "bot",
    categories: ["ai/agents", "ai/prompts", "ai/chat", "ai/providers", "integrations/skills", "integrations/mcp"],
    tags: ["assistant", "agent", "prompt", "rag", "mcp", "skills", "local"],
    anchors: ["claude-code", "codex-cli", "cursor", "continue", "openrouter", "ollama", "gambiarraapi", "prompt-engineering-guide"],
    trails: ["ia-no-editor", "claude-code-e-codex", "mcp-em-pratica", "skills-com-qualidade"],
    effects: [],
    styles: ["terminal-ui", "minimal", "liquid-glass"],
    steps: [
      { pt: "Escreve o objetivo do assistente, o que ele nunca deve fazer e como confirmar uma boa resposta.", en: "Write the assistant's goal, what it must never do and how to confirm a good answer." },
      { pt: "Monta o prompt de sistema no Prompt Workbench e testa-o com perguntas difíceis.", en: "Build the system prompt in the Prompt Workbench and test it with difficult questions." },
      { pt: "Liga uma API ou um modelo local, guarda as chaves no servidor e regista o que falha.", en: "Connect an API or a local model, keep keys on the server and log what fails." },
    ],
    demoHref: "/ia?demo=prompt-workbench#demos",
    demoLabel: { pt: "Abrir o Prompt Workbench", en: "Open the Prompt Workbench" },
  },
  {
    id: "desempenho-site",
    title: { pt: "Quero melhorar o desempenho do meu site", en: "I want to improve my website's performance" },
    summary: {
      pt: "Desempenho mede-se: peso da página, imagens, fontes, JavaScript e custo de GPU dos efeitos. Corrige primeiro o que mais pesa e volta a medir.",
      en: "Performance is measured: page weight, images, fonts, JavaScript and the GPU cost of effects. Fix what weighs most first, then measure again.",
    },
    icon: "gauge",
    categories: ["quality/performance", "quality/accessibility", "development/testing", "design/frontend", "design/effects"],
    tags: ["performance", "web-vitals", "lighthouse", "core-web-vitals", "gpu", "loading"],
    anchors: ["mdn-web-docs", "playwright", "vercel", "netlify", "freecodecamp", "exercism"],
    trails: ["frontend-primeiro-site", "testar-e-depurar", "publicar-projetos"],
    effects: ["transitions", "microinteractions", "particles"],
    styles: ["minimal", "swiss", "terminal-ui"],
    steps: [
      { pt: "Mede a página antes de mudar qualquer coisa e guarda o resultado como referência.", en: "Measure the page before changing anything and keep the result as a baseline." },
      { pt: "Reduz imagens, remove JavaScript desnecessário e verifica o custo de GPU de cada efeito.", en: "Shrink images, remove unnecessary JavaScript and check the GPU cost of each effect." },
      { pt: "Repete a medição em mobile e com movimento reduzido; só avança se o número melhorar.", en: "Repeat the measurement on mobile and with reduced motion; move on only if the number improves." },
    ],
    demoHref: "/effects",
    demoLabel: { pt: "Ver efeitos e custo de GPU", en: "See effects and GPU cost" },
  },
];

export const GOAL_BY_ID = new Map(GOALS.map((goal) => [goal.id, goal]));

export function goalTitle(goal: Goal, locale: Locale): string {
  return goal.title[locale];
}

export function goalSummary(goal: Goal, locale: Locale): string {
  return goal.summary[locale];
}

const EXCLUDED = new Set(["threat-analysis"]);

/**
 * Rank the catalogue for a goal. Curated anchors come first, then rows that
 * match the goal's categories and tags. Returns only existing resources.
 */
export function goalResources(goal: Goal, limit = 12): Resource[] {
  const anchors = goal.anchors
    .map((slug) => RESOURCE_BY_SLUG.get(slug))
    .filter((resource): resource is Resource => Boolean(resource));
  const seen = new Set(anchors.map((resource) => resource.slug));
  const scored = RESOURCES.filter((resource) => {
    if (seen.has(resource.slug)) return false;
    if (resource.useClass && EXCLUDED.has(resource.useClass)) return false;
    return true;
  })
    .map((resource) => {
      let score = 0;
      for (const category of goal.categories) {
        if (resource.category === category) score += 5;
        else if (resource.category.startsWith(`${category}/`)) score += 3;
      }
      for (const tag of goal.tags) {
        if (resource.tags.includes(tag)) score += 1.6;
        if (resource.compatibility.includes(tag)) score += 1;
      }
      if (resource.featured) score += 0.6;
      if (resource.verification === "link-verified") score += 0.3;
      if (isBeginnerQuestion(goal.title.pt) && resource.difficulty === "beginner") score += 0.4;
      return { resource, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.resource.name.localeCompare(b.resource.name))
    .map((entry) => entry.resource);

  return [...anchors, ...scored].slice(0, limit);
}

export function goalTrails(goal: Goal): Trail[] {
  return goal.trails
    .map((slug) => TRAILS.find((trail) => trail.slug === slug))
    .filter((trail): trail is Trail => Boolean(trail));
}

export function goalEffects(goal: Goal): EffectEntry[] {
  return goal.effects
    .map((id) => EFFECT_ENTRIES.find((effect) => effect.id === id))
    .filter((effect): effect is EffectEntry => Boolean(effect));
}

export function goalStyles(goal: Goal): VisualStyle[] {
  return goal.styles
    .map((id) => STYLE_BY_ID.get(id))
    .filter((style): style is VisualStyle => Boolean(style));
}

/** Prompts are matched by their declared goal and skills; unknown slugs never appear. */
export function goalPrompts(goal: Goal, limit = 3): Prompt[] {
  const tokens = new Set(
    normaliseText(`${goal.title.pt} ${goal.tags.join(" ")}`)
      .split(" ")
      .filter((token) => token.length > 3),
  );
  return PROMPTS.map((prompt) => {
    const haystack = normaliseText(
      `${prompt.title} ${prompt.summary} ${prompt.goal} ${prompt.when} ${prompt.skills.map((skill) => skill.name).join(" ")}`,
    );
    let score = 0;
    for (const token of tokens) if (haystack.includes(token)) score += 1;
    return { prompt, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.prompt.title.localeCompare(b.prompt.title))
    .slice(0, limit)
    .map((entry) => entry.prompt);
}

/** Goals that answer a natural-language query, by title, summary and categories. */
export function goalsForQuery(query: string, limit = 3): Goal[] {
  const tokens = normaliseText(query)
    .split(" ")
    .filter((token) => token.length > 2);
  if (!tokens.length) return [];
  return GOALS.map((goal) => {
    const haystack = normaliseText(
      `${goal.title.pt} ${goal.title.en} ${goal.summary.pt} ${goal.summary.en} ${goal.categories.join(" ")} ${goal.tags.join(" ")}`,
    );
    let score = 0;
    for (const token of tokens) if (haystack.includes(token)) score += 1;
    return { goal, score };
  })
    .filter((entry) => entry.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.goal);
}

/** Every goal resolves enough real content to be useful. */
export function goalCoverage(): { id: string; resources: number; trails: number; effects: number; styles: number }[] {
  return GOALS.map((goal) => ({
    id: goal.id,
    resources: goalResources(goal, 24).length,
    trails: goalTrails(goal).length,
    effects: goalEffects(goal).length,
    styles: goalStyles(goal).length,
  }));
}
