import type { Row } from "./rows";

/**
 * Expansion batch: creative coding, component sources, motion and video,
 * game development, AI evaluation, infrastructure and open learning.
 *
 * Every URL is the official project page. Pricing and licence are separate
 * fields; entries whose licence could not be confirmed are marked
 * `needsReview` rather than given a confident claim.
 */
export const expansionRows: Row[] = [
  // ------------------------------------------------ automation & productivity
  ["n8n", "https://n8n.io", "tools/productivity", "Automação de fluxos por nós, com execução própria e conectores para APIs.", "freemium", "source-available", "win mac linux docker web", "automation workflow self-hosted api", { repo: "https://github.com/n8n-io/n8n", docs: "https://docs.n8n.io", free: "Edição community gratuita para self-host; cloud e funcionalidades empresariais são pagas.", maint: "active", feat: true }],
  ["Zapier", "https://zapier.com", "tools/productivity", "Automação entre aplicações com conectores, filtros e fluxos sem código.", "freemium", "proprietary", "web", "automation workflow integrations", { free: "Plano gratuito com tarefas e passos limitados.", maint: "active" }],
  ["Home Assistant", "https://www.home-assistant.io", "tools/productivity", "Plataforma de automação doméstica local, com integrações e painéis.", "free", "apache-2.0", "linux docker", "automation smart-home local", { repo: "https://github.com/home-assistant/core", docs: "https://www.home-assistant.io/docs/", maint: "active" }],

  // -------------------------------------------------- components & UI sources
  ["Hover.dev", "https://www.hover.dev", "design/components", "Componentes React animados com pré-visualização e instalação por CLI.", "freemium", "proprietary", "web", "react components motion tailwind", { free: "Componentes gratuitos e pacotes premium.", maint: "active" }],
  ["Animata", "https://animata.design", "design/components", "Coleção de animações de interface em React e Tailwind, com código aberto.", "free", "unknown", "web", "react tailwind animation components", { repo: "https://github.com/codebycoders/animata", maint: "active", needsReview: true }],
  ["Float UI", "https://floatui.com", "design/components", "Componentes e templates Tailwind acessíveis, sem dependência de framework.", "free", "mit", "web", "tailwind components templates", { repo: "https://github.com/MarsX-dev/floatui", maint: "active" }],
  ["Park UI", "https://park-ui.com", "design/components", "Componentes acessíveis sobre Ark UI, com receitas para várias stacks.", "free", "mit", "web", "react vue solid components accessibility", { repo: "https://github.com/chakra-ui/park-ui", maint: "active" }],
  ["Ark UI", "https://ark-ui.com", "design/components", "Primitivas headless para React, Vue e Solid, com foco em acessibilidade.", "free", "mit", "web", "headless components accessibility", { repo: "https://github.com/chakra-ui/ark", maint: "active" }],
  ["Origin UI", "https://originui.com", "design/components", "Componentes React e Tailwind para copiar, com foco em estados completos.", "free", "mit", "web", "react tailwind components accessibility", { repo: "https://github.com/origin-space/originui", maint: "active" }],
  ["Kokonut UI", "https://kokonutui.com", "design/components", "Componentes React/Tailwind com movimento e foco em detalhe visual.", "free", "mit", "web", "react tailwind components motion", { maint: "active", needsReview: true }],
  ["Cult UI", "https://www.cult-ui.com", "design/components", "Componentes React experimentais com shaders e animações.", "free", "unknown", "web", "react components shaders motion", { maint: "active", needsReview: true }],

  // -------------------------------------------------------- creative coding
  ["ShaderToy", "https://www.shadertoy.com", "design/effects", "Editor e galeria de shaders GLSL no browser, com milhares de cenas.", "free", "proprietary", "web", "shaders glsl webgl creative-coding", { maint: "active", feat: true }],
  ["ShaderGradient", "https://shadergradient.co", "design/effects", "Gradientes 3D animados com controlos visuais e export para React.", "free", "mit", "web", "shaders gradients webgl", { repo: "https://github.com/ruucm/shadergradient", maint: "active" }],
  ["Paper Shaders", "https://papershaders.com", "design/effects", "Coleção de shaders animados prontos para web, com controlos e presets.", "free", "unknown", "web", "shaders webgl effects", { maint: "active", needsReview: true }],
  ["The Book of Shaders", "https://thebookofshaders.com", "design/effects", "Introdução progressiva a shaders, do fragmento à composição.", "free", "unknown", "web", "shaders learning glsl", { maint: "steady", needsReview: true }],
  ["regl", "https://github.com/regl-project/regl", "design/effects", "Camada funcional mínima sobre WebGL para visualizações e efeitos.", "free", "mit", "web", "webgl javascript creative-coding", { repo: "https://github.com/regl-project/regl", maint: "steady" }],
  ["Rapier", "https://rapier.rs", "design/effects", "Motor de física 2D e 3D em Rust, com bindings para JavaScript.", "free", "apache-2.0", "web win mac linux", "physics rust wasm", { repo: "https://github.com/dimforge/rapier", maint: "active" }],
  ["Zdog", "https://zzz.dog", "design/effects", "Motor 3D pseudo-3D para canvas e SVG, com geometria simples.", "free", "mit", "web", "3d canvas svg", { repo: "https://github.com/metafizzy/zdog", maint: "steady" }],
  ["Rough.js", "https://roughjs.com", "design/effects", "Gráficos com traço desenhado à mão em canvas e SVG.", "free", "mit", "web", "canvas svg illustration", { repo: "https://github.com/rough-stuff/rough", maint: "active" }],
  ["Paper.js", "https://paperjs.org", "design/effects", "Biblioteca de gráficos vetoriais com cenas, geometria e animação.", "free", "mit", "web", "canvas vector graphics", { repo: "https://github.com/paperjs/paper.js", maint: "steady" }],
  ["Hydra", "https://hydra.ojack.xyz", "design/effects", "Live coding de vídeo e síntese visual com JavaScript no browser.", "free", "agpl-3.0", "web", "live-coding video shaders", { repo: "https://github.com/hydra-synth/hydra", maint: "active" }],
  ["Strudel", "https://strudel.cc", "design/effects", "Live coding de música no browser, com padrões e samples.", "free", "agpl-3.0", "web", "music live-coding audio", { repo: "https://github.com/tidalcycles/strudel", maint: "active" }],

  // -------------------------------------------------------- motion & video
  ["Cavalry", "https://cavalry.scenegroup.co", "design/animation", "Ferramenta de motion graphics com animação procedural e dados.", "freemium", "proprietary", "win mac", "motion animation procedural", { free: "Plano gratuito com limitações; planos pagos para produção.", maint: "active" }],
  ["Motion Canvas", "https://motioncanvas.io", "design/animation", "Animações programáticas em TypeScript com timeline e pré-visualização.", "free", "mit", "win mac linux", "animation typescript video", { repo: "https://github.com/motion-canvas/motion-canvas", maint: "active" }],
  ["Revideo", "https://re.video", "design/animation", "Framework de vídeo programático em TypeScript, fork do Motion Canvas.", "free", "apache-2.0", "win mac linux", "video typescript animation", { repo: "https://github.com/redotvideo/revideo", maint: "active" }],
  ["Jitter", "https://www.jitter.video", "design/animation", "Editor de motion design no browser, com export para vídeo e Lottie.", "freemium", "proprietary", "web", "motion animation lottie", { free: "Plano gratuito com marca de água e limite de exportações.", maint: "active" }],
  ["Screen Studio", "https://www.screen.studio", "tools/media", "Gravador de ecrã para macOS com zoom automático e apresentação cuidada.", "paid", "proprietary", "mac", "screen-recording video", { maint: "active" }],
  ["Adobe After Effects", "https://www.adobe.com/products/aftereffects.html", "tools/media", "Composição e motion graphics com timeline, expressões e integração Adobe.", "paid", "proprietary", "win mac", "motion compositing video", { maint: "active" }],
  ["Descript", "https://www.descript.com", "tools/media", "Edição de vídeo e áudio baseada na transcrição, com colaboração.", "freemium", "proprietary", "win mac web", "video editing transcription", { free: "Plano gratuito com limites de exportação e transcrição.", maint: "active" }],
  ["Natron", "https://natrongithub.github.io", "tools/media", "Composição de vídeo por nós, compatível com fluxos profissionais.", "free", "gpl-2.0", "win mac linux", "video compositing vfx", { repo: "https://github.com/NatronGitHub/Natron", maint: "steady" }],
  ["OpenToonz", "https://opentoonz.github.io", "tools/media", "Software de animação 2D usado em produção, com digitalização e composição.", "free", "bsd-3-clause", "win mac linux", "animation 2d", { repo: "https://github.com/opentoonz/opentoonz", maint: "steady" }],
  ["Synfig", "https://www.synfig.org", "tools/media", "Animação vetorial 2D com interpolação e rigging.", "free", "gpl-3.0", "win mac linux", "animation 2d vector", { repo: "https://github.com/synfig/synfig", maint: "steady" }],

  // ---------------------------------------------------------- game development
  ["Aseprite", "https://www.aseprite.org", "development/gamedev", "Editor de pixel art e animação com timelines e export para spritesheets.", "paid", "proprietary", "win mac linux", "pixel-art sprites animation", { repo: "https://github.com/aseprite/aseprite", maint: "active" }],
  ["Kenney", "https://kenney.nl", "development/gamedev", "Assets de jogo em domínio público, incluindo sprites, áudio e modelos.", "free", "cc0-1.0", "web", "assets sprites audio 3d", { maint: "active", feat: true }],
  ["Poly Haven", "https://polyhaven.com", "development/gamedev", "Biblioteca de HDRIs, texturas e modelos 3D em CC0.", "free", "cc0-1.0", "web", "assets 3d textures hdri", { maint: "active" }],
  ["GameMaker", "https://gamemaker.io", "development/gamedev", "Motor 2D com linguagem própria e exportação multiplataforma.", "freemium", "proprietary", "win mac linux", "gamedev 2d game-engine", { free: "Versão gratuita para projetos não comerciais; exportações pagas.", maint: "active" }],
  ["Defold", "https://defold.com", "development/gamedev", "Motor 2D e 3D leve com editor e runtime open source.", "free", "source-available", "win mac linux web", "gamedev game-engine lua", { repo: "https://github.com/defold/defold", maint: "active" }],
  ["LDtk", "https://ldtk.io", "development/gamedev", "Editor de níveis 2D com projetos, camadas e regras de autotile.", "free", "mit", "win mac linux", "level-design 2d tiles", { repo: "https://github.com/deepnight/ldtk", maint: "active" }],
  ["Blockbench", "https://www.blockbench.net", "development/gamedev", "Modelação 3D low-poly para jogos, com exportadores e plugins.", "free", "unknown", "win mac linux web", "3d modeling minecraft low-poly", { repo: "https://github.com/JannisX11/blockbench", maint: "active", needsReview: true }],
  ["Mixamo", "https://www.mixamo.com", "development/gamedev", "Biblioteca de animações e rigs humanos da Adobe, com conta gratuita.", "free", "proprietary", "web", "animation rigging 3d", { maint: "active" }],
  ["Quaternius", "https://quaternius.com", "development/gamedev", "Pacotes de modelos 3D low-poly em CC0 para jogos e protótipos.", "free", "cc0-1.0", "web", "assets 3d low-poly", { maint: "active" }],
  ["FreePD", "https://freepd.com", "development/gamedev", "Música em domínio público organizada por mood e género.", "free", "cc0-1.0", "web", "audio music assets", { maint: "steady" }],
  ["Freesound", "https://freesound.org", "development/gamedev", "Biblioteca de samples de áudio com licenças Creative Commons por ficheiro.", "free", "unknown", "web", "audio samples sound-effects", { maint: "active", notes: "Cada som tem a sua licença; confirma antes de usar." }],
  ["jsfxr", "https://sfxr.me", "development/gamedev", "Gerador de efeitos sonoros 8-bit no browser, com export WAV.", "free", "mit", "web", "audio 8-bit sound-effects", { repo: "https://github.com/chr15m/jsfxr", maint: "active" }],
  ["Bosca Ceoil", "https://boscaceoil.net", "development/gamedev", "Compositor de música simples para jogos, com export para vários formatos.", "free", "mit", "win mac linux", "audio music composition", { repo: "https://github.com/TerryCavanagh/boscaceoil", maint: "steady" }],
  ["LMMS", "https://lmms.io", "development/gamedev", "Estação de áudio digital livre para composição e produção musical.", "free", "gpl-2.0", "win mac linux", "audio music daw", { repo: "https://github.com/LMMS/lmms", maint: "active" }],

  // ------------------------------------------------------------------- AI
  ["InvokeAI", "https://invoke-ai.github.io/InvokeAI/", "ai/generation", "Interface de geração de imagem com fluxos locais e controlo de modelos.", "free", "apache-2.0", "win mac linux", "image generation local stable-diffusion", { repo: "https://github.com/invoke-ai/InvokeAI", maint: "active" }],
  ["CrewAI", "https://www.crewai.com", "ai/agents", "Framework para equipas de agentes com papéis, tarefas e ferramentas.", "freemium", "mit", "win mac linux", "agents orchestration python", { free: "Framework open source; plataforma gerida paga.", maint: "active" }],
  ["AutoGen", "https://microsoft.github.io/autogen/", "ai/agents", "Framework da Microsoft para conversas entre agentes e execução de ferramentas.", "free", "mit", "win mac linux", "agents orchestration python", { repo: "https://github.com/microsoft/autogen", maint: "active" }],
  ["LangGraph", "https://www.langchain.com/langgraph", "ai/agents", "Grafos de estado para agentes com ciclos, persistência e aprovação humana.", "freemium", "mit", "win mac linux", "agents orchestration python", { free: "Biblioteca open source; LangGraph Platform é paga.", maint: "active" }],
  ["promptfoo", "https://www.promptfoo.dev", "ai/research", "Testes e avaliação de prompts contra datasets, com comparação de modelos.", "free", "mit", "win mac linux", "evaluation prompts testing", { repo: "https://github.com/promptfoo/promptfoo", maint: "active" }],
  ["Ragas", "https://ragas.io", "ai/research", "Métricas de avaliação para pipelines de retrieval-augmented generation.", "free", "apache-2.0", "win mac linux", "evaluation rag metrics", { repo: "https://github.com/explodinggradients/ragas", maint: "active" }],
  ["DeepEval", "https://deepeval.com", "ai/research", "Testes unitários para aplicações LLM, com métricas e relatórios.", "free", "apache-2.0", "win mac linux", "evaluation testing llm", { repo: "https://github.com/confident-ai/deepeval", maint: "active" }],

  // -------------------------------------------------------- infrastructure
  ["OrbStack", "https://orbstack.dev", "development/devops", "Runtime de Docker e Linux para macOS com arranque rápido e baixo consumo.", "freemium", "proprietary", "mac", "docker linux containers", { free: "Gratuito para uso pessoal; licença comercial paga.", maint: "active" }],
  ["Nginx", "https://nginx.org", "development/devops", "Servidor web e proxy inverso com foco em concorrência e estabilidade.", "free", "bsd-2-clause", "win mac linux", "server proxy web-server", { maint: "active" }],
  ["CapRover", "https://caprover.com", "development/devops", "Plataforma de deploy self-hosted com interface e apps em Docker.", "free", "apache-2.0", "linux", "self-hosted deploy docker", { repo: "https://github.com/caprover/caprover", maint: "active" }],
  ["Kysely", "https://kysely.dev", "development/databases", "Query builder TypeScript com tipos seguros e SQL explícito.", "free", "mit", "web", "typescript sql database", { repo: "https://github.com/kysely-org/kysely", maint: "active" }],
  ["Turborepo", "https://turborepo.com", "development/frameworks", "Monorepo build system com cache remoto e execução paralela.", "free", "mit", "win mac linux", "monorepo build cache", { repo: "https://github.com/vercel/turborepo", maint: "active" }],
  ["Nx", "https://nx.dev", "development/frameworks", "Sistema de build para monorepos com grafo de dependências e cache.", "freemium", "mit", "win mac linux", "monorepo build cache", { free: "Core open source; Nx Cloud tem planos pagos.", maint: "active" }],
  ["Chromatic", "https://www.chromatic.com", "development/testing", "Testes visuais e revisão de UI para Storybook, com baseline por componente.", "freemium", "proprietary", "web", "visual-testing storybook ui", { free: "Plano gratuito com limite de snapshots mensais.", maint: "active" }],
  ["PostHog", "https://posthog.com", "development/monitoring", "Analytics de produto, sessões, feature flags e experimentação.", "freemium", "mit", "web", "analytics product flags", { free: "Plano cloud gratuito com limite mensal; edição self-hosted open source.", maint: "active" }],
  ["Grafana", "https://grafana.com", "development/monitoring", "Dashboards e visualização de métricas, logs e traces de várias fontes.", "freemium", "agpl-3.0", "win mac linux web", "monitoring dashboards metrics", { free: "Grafana OSS gratuita; Grafana Cloud tem planos pagos.", maint: "active" }],
  ["Prometheus", "https://prometheus.io", "development/monitoring", "Monitorização de métricas com modelo pull e linguagem de consulta própria.", "free", "apache-2.0", "win mac linux", "monitoring metrics", { repo: "https://github.com/prometheus/prometheus", maint: "active" }],
  ["Uptime Kuma", "https://uptime.kuma.pet", "development/monitoring", "Monitor de uptime self-hosted com notificações e páginas de estado.", "free", "mit", "docker linux", "monitoring uptime self-hosted", { repo: "https://github.com/louislam/uptime-kuma", maint: "active" }],
  ["Snyk", "https://snyk.io", "security/devsecops", "Análise de vulnerabilidades em dependências, containers e infraestrutura como código.", "freemium", "proprietary", "web cli", "security dependencies containers iac", { free: "Plano gratuito com limite de testes mensais.", maint: "active" }],

  // ------------------------------------------------------------ inspiration
  ["Page Flows", "https://pageflows.com", "design/inspiration", "Gravações de fluxos de produto reais, organizadas por tarefa e indústria.", "freemium", "proprietary", "web", "inspiration flows ux", { free: "Alguns fluxos gratuitos; biblioteca completa paga.", maint: "active" }],
  ["Landingfolio", "https://www.landingfolio.com", "design/inspiration", "Galeria de landing pages com componentes e padrões por indústria.", "freemium", "proprietary", "web", "inspiration landing components", { free: "Galeria gratuita; biblioteca e templates pagos.", maint: "active" }],

  // --------------------------------------------------------------- learning
  ["Khan Academy", "https://www.khanacademy.org", "knowledge/courses", "Cursos abertos de matemática, ciências e computação, com exercícios.", "free", "unknown", "web", "learning courses math", { maint: "active" }],
  ["LibreTexts", "https://libretexts.org", "knowledge/books", "Biblioteca de manuais académicos abertos, com licenças por obra.", "free", "unknown", "web", "learning books open-access", { maint: "active" }],
  ["Standard Ebooks", "https://standardebooks.org", "knowledge/books", "Edições cuidadas de obras em domínio público, com EPUB e capas próprias.", "free", "cc0-1.0", "web", "books public-domain epub", { maint: "active" }],
  ["OpenAlex", "https://openalex.org", "knowledge/papers", "Índice aberto de autores, obras, instituições e citações académicas.", "free", "cc0-1.0", "web", "research papers metadata api", { maint: "active" }],
  ["PubMed Central", "https://www.ncbi.nlm.nih.gov/pmc/", "knowledge/papers", "Arquivo de literatura biomédica de acesso aberto do NIH.", "free", "unknown", "web", "research papers biomedical", { maint: "active" }],
  ["Refactoring UI", "https://www.refactoringui.com", "knowledge/books", "Livro de princípios práticos de design para quem constrói interfaces sem formação formal.", "paid", "proprietary", "web", "design ui book learning", { maint: "steady" }],
  ["Practical Typography", "https://practicaltypography.com", "knowledge/books", "Guia de tipografia aplicada, legível online e escrito para decisões concretas.", "free", "proprietary", "web", "typography book learning", { maint: "steady" }],
  ["Certbot", "https://certbot.eff.org", "development/devops", "Cliente oficial para obter e renovar certificados TLS da Let's Encrypt.", "free", "apache-2.0", "linux mac", "tls certificates security devops", { repo: "https://github.com/certbot/certbot", docs: "https://eff-certbot.readthedocs.io", maint: "active" }],
  ["Linux Journey", "https://linuxjourney.com", "tools/education", "Curso introdutório de Linux por módulos, do terminal à rede.", "free", "unknown", "web", "linux learning terminal", { maint: "steady" }],
];
