/**
 * The only navigation configuration.
 *
 * The rail, the contextual bar, the mobile sheet, the palette and the
 * breadcrumb labels all read this file. Items are tasks, not taxonomy.
 *
 * Two names are load-bearing for the whole product:
 * - `Biblioteca` is the universal visual library (`/library` and its rooms).
 * - `Guardados` is what belongs to this visitor (`/favorites`, `/workspace`).
 *   It is never the same thing under two labels.
 */
export type NavIconName =
  | "home"
  | "compass"
  | "book"
  | "palette"
  | "hammer"
  | "library"
  | "bookmark"
  | "sparkles"
  | "shield"
  | "settings";

export type NavItem = {
  href: string;
  label: string;
  hint: string;
};

export type NavArea = {
  id: string;
  label: string;
  short: string;
  description: string;
  icon: NavIconName;
  href: string;
  /** False for destinations that live outside the rail (e.g. settings). */
  rail?: boolean;
  items: NavItem[];
};

export const NAV_AREAS: NavArea[] = [
  {
    id: "home",
    label: "Início",
    short: "Início",
    description: "Ponto de partida e continuação do teu trabalho.",
    icon: "home",
    href: "/",
    items: [],
  },
  {
    id: "explore",
    label: "Explorar",
    short: "Explorar",
    description: "Ferramentas, APIs, skills e alternativas — filtradas pelo que queres fazer.",
    icon: "compass",
    href: "/explore",
    items: [
      { href: "/agents", label: "Configurador de agentes", hint: "Agente, stack, skills, MCPs e ficheiros de configuração" },
      { href: "/apis", label: "API Hub", hint: "APIs com documentação, limites e condições à vista" },
      { href: "/communities", label: "Comunidades", hint: "Fóruns, chats e projetos por área e idioma" },
      { href: "/sdks", label: "SDKs", hint: "Clientes oficiais e comunitários por linguagem" },
      { href: "/services", label: "Serviços", hint: "Alojamento, dados, auth e limites oficiais" },
      { href: "/ideas", label: "Ideias de projeto", hint: "Especificações com plano e prompt" },
      { href: "/goals", label: "Objetivos", hint: "Começa pelo que queres criar" },
      { href: "/brands", label: "Marcas", hint: "Logótipos oficiais locais, com auditoria" },
      { href: "/feed", label: "Developer Feed", hint: "Novidades de fontes oficiais, com data" },
      { href: "/packages", label: "Package Explorer", hint: "Pacotes reais em dez ecossistemas" },
      { href: "/open-source", label: "Open Source Hub", hint: "Projetos para estudar, usar e contribuir" },
      { href: "/challenges", label: "Desafios e eventos", hint: "Hackathons, algoritmos, CTFs e game jams" },
      { href: "/career", label: "Career Hub", hint: "Portfólio, entrevistas, open source e freelance" },
      { href: "/documentation", label: "Documentação oficial", hint: "Referências por tecnologia e nível" },
      { href: "/explore", label: "Catálogo completo", hint: "Ferramentas, bibliotecas, IDEs e serviços" },
      { href: "/systems", label: "Sistemas e alvos", hint: "Compatibilidade declarada por sistema operativo e runtime" },
      { href: "/collections", label: "Seleções editoriais", hint: "Listas com uma razão declarada" },
      { href: "/free", label: "Alternativas gratuitas", hint: "Preço e licença separados" },
      { href: "/skills", label: "Skills para agentes", hint: "Instruções, origem e licença" },
      { href: "/packs", label: "Packs", hint: "Conjuntos coerentes para começar" },
      { href: "/compare", label: "Comparar", hint: "Lado a lado, sem vencedor inventado" },
    ],
  },
  {
    id: "library",
    label: "Biblioteca",
    short: "Biblioteca",
    description: "A biblioteca universal: demonstrações, 3D, inspiração e vídeo com preview próprio.",
    icon: "library",
    href: "/library",
    items: [
      { href: "/library", label: "Biblioteca universal", hint: "Componentes, efeitos, vídeo e 3D com demonstração" },
      { href: "/library/3d", label: "Elementos 3D", hint: "Orbs, vidro, metal, partículas e modelos" },
      { href: "/library/inspiration", label: "Inspiração", hint: "Websites com uma técnica identificada" },
      { href: "/library/coverage", label: "Cobertura das demonstrações", hint: "O que tem demo, poster ou preview pendente" },
      { href: "/library/source", label: "Fontes da biblioteca", hint: "De onde vem cada recurso e com que licença" },
    ],
  },
  {
    id: "learn",
    label: "Aprender",
    short: "Aprender",
    description: "Percursos ordenados, glossário e prática — sem exigir vocabulário prévio.",
    icon: "book",
    href: "/start",
    items: [
      { href: "/start", label: "Começar por aqui", hint: "O primeiro caminho, em oito passos" },
      { href: "/tutorials", label: "Tutoriais e percursos", hint: "Progressão com exercícios" },
      { href: "/glossary", label: "Glossário", hint: "Termos explicados sem jargão" },
    ],
  },
  {
    id: "design",
    label: "Design",
    short: "Design",
    description: "Ver, comparar e experimentar materiais, movimento e interfaces.",
    icon: "palette",
    href: "/design",
    items: [
      { href: "/design", label: "Design Explorer", hint: "Estilos, componentes e ligações por objetivo" },
      { href: "/design/components", label: "Componentes", hint: "Peças de interface com código e limites" },
      { href: "/design/typography", label: "Typography Studio", hint: "Famílias reais, eixos variáveis e pares" },
      { href: "/design/color", label: "Color & Gradient Studio", hint: "Paletas aplicadas, contraste e gradientes" },
      { href: "/design/icons", label: "Icon Studio", hint: "45 mil ícones individuais de nove conjuntos" },
      { href: "/design/materials", label: "Material Studio", hint: "18 materiais PBR com parâmetros reais" },
      { href: "/design/textures", label: "Texture Studio", hint: "Superfícies procedurais com mapas e objeto 3D" },
      { href: "/design/recipes", label: "Receitas", hint: "Combinações para um resultado concreto" },
      { href: "/effects", label: "Effect Atlas", hint: "Demonstrações reais de movimento" },
      { href: "/effects/playground", label: "Motion Playground", hint: "Compara transições com parâmetros" },
      { href: "/nexus", label: "Nexus Explorer", hint: "Relações entre tecnologias" },
      { href: "/lab", label: "Laboratório", hint: "Gera e copia CSS" },
      { href: "/mixer", label: "Creative Mixer", hint: "Compõe paleta, vidro e tipografia ao vivo" },
    ],
  },
  {
    id: "security",
    label: "Segurança",
    short: "Segurança",
    description: "Cibersegurança, laboratórios, investigação digital e conhecimento aberto.",
    icon: "shield",
    href: "/security",
    items: [
      { href: "/security", label: "Cybersecurity Hub", hint: "20 áreas, percursos e prompts" },
      { href: "/security/lab", label: "Security Lab", hint: "13 laboratórios locais com dados fictícios" },
      { href: "/security/research", label: "Investigação e preservação", hint: "Arquivos, formatos, direitos e casos" },
      { href: "/security/knowledge", label: "Conhecimento gratuito", hint: "Livros, cursos, artigos e referências legais" },
    ],
  },
  {
    id: "build",
    label: "Construir",
    short: "Construir",
    description: "Transformar uma ideia num plano, num ambiente e num projeto.",
    icon: "hammer",
    href: "/vision",
    items: [
      { href: "/build", label: "Criar projeto", hint: "Ideia, requisitos, tecnologias e tarefas no Workspace" },
      { href: "/vision", label: "Planear a ideia", hint: "Da descrição a um plano com provas, antes de criar" },
      { href: "/stacks", label: "Monta o teu ambiente", hint: "Stack a partir de requisitos reais" },
      { href: "/environment", label: "Environment Builder", hint: "Sistema, stack, editor, agente e checklist" },
      { href: "/prompts/studio", label: "Prompt Studio", hint: "Instruções, variáveis e pré-visualização" },
      { href: "/prompts", label: "Biblioteca de prompts", hint: "Prompts com ferramentas declaradas" },
      { href: "/toolbox", label: "Utilitários", hint: "Ferramentas locais do dia a dia" },
    ],
  },
  {
    id: "ai",
    label: "DevDocX AI",
    short: "IA",
    description: "Pesquisa por objetivo e respostas apoiadas no catálogo.",
    icon: "sparkles",
    href: "/assistant",
    items: [
      { href: "/ia", label: "IA Hub", hint: "Demos locais, perfis verificados, modelos e segurança de IA" },
      { href: "/assistant", label: "Assistente", hint: "Perguntas em linguagem natural" },
      { href: "/packs", label: "Packs com contexto", hint: "Combinações verificadas para o teu objetivo" },
    ],
  },
  {
    id: "saved",
    label: "Guardados",
    short: "Guardados",
    description: "O que é teu: favoritos, coleções, projetos e tarefas neste browser.",
    icon: "bookmark",
    href: "/favorites",
    items: [
      { href: "/favorites", label: "Favoritos", hint: "Recursos, componentes e prompts que guardaste" },
      { href: "/workspace", label: "Workspace", hint: "Projetos e tarefas locais, sem conta" },
    ],
  },
  {
    id: "settings",
    label: "Definições",
    short: "Definições",
    description: "Aparência, movimento, privacidade e o tutorial.",
    icon: "settings",
    href: "/settings",
    rail: false,
    items: [{ href: "/settings", label: "Preferências", hint: "Texto, tema, movimento e dados locais" }],
  },
];

/** Resources are part of exploration, not a separate destination. */
const EXTRA_PREFIXES: { prefix: string; area: string }[] = [
  { prefix: "/security", area: "security" },
  { prefix: "/library", area: "library" },
  { prefix: "/goals", area: "explore" },
  { prefix: "/feed", area: "explore" },
  { prefix: "/packages", area: "explore" },
  { prefix: "/open-source", area: "explore" },
  { prefix: "/challenges", area: "explore" },
  { prefix: "/career", area: "explore" },
  { prefix: "/documentation", area: "explore" },
  { prefix: "/brands", area: "explore" },
  { prefix: "/resources", area: "explore" },
  { prefix: "/docs", area: "explore" },
  { prefix: "/design", area: "design" },
  { prefix: "/effects", area: "design" },
  { prefix: "/nexus", area: "design" },
  { prefix: "/lab", area: "design" },
  { prefix: "/mixer", area: "design" },
  { prefix: "/prompts", area: "build" },
  { prefix: "/build", area: "build" },
  { prefix: "/tutorials", area: "learn" },
  { prefix: "/glossary", area: "learn" },
  { prefix: "/start", area: "learn" },
  { prefix: "/collections", area: "explore" },
  { prefix: "/skills", area: "explore" },
  { prefix: "/packs", area: "explore" },
  { prefix: "/free", area: "explore" },
  { prefix: "/compare", area: "explore" },
  { prefix: "/vision", area: "build" },
  { prefix: "/stacks", area: "build" },
  { prefix: "/environment", area: "build" },
  { prefix: "/workspace", area: "saved" },
  { prefix: "/toolbox", area: "build" },
  { prefix: "/favorites", area: "saved" },
  { prefix: "/settings", area: "settings" },
];

export function navAreaForPath(pathname: string): NavArea {
  if (pathname === "/") return NAV_AREAS[0]!;
  const direct = NAV_AREAS.find(
    (area) => area.id !== "home" && (pathname === area.href || pathname.startsWith(`${area.href}/`)),
  );
  if (direct) return direct;
  // A destination listed in an area's own items always belongs to that area,
  // even when it has no extra prefix. Without this, /systems (and the API,
  // SDK and community hubs) resolved to Home and highlighted the wrong rail item.
  const itemArea = NAV_AREAS.find((area) =>
    area.items.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`)),
  );
  if (itemArea) return itemArea;
  const prefix = EXTRA_PREFIXES.filter((entry) => pathname.startsWith(entry.prefix)).sort(
    (a, b) => b.prefix.length - a.prefix.length,
  )[0];
  return NAV_AREAS.find((area) => area.id === prefix?.area) ?? NAV_AREAS[0]!;
}

export function navItemIsActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Words people use for a destination, beyond its visible label. The palette
 * uses these aliases so "sistemas operativos" reaches /systems instead of only
 * records whose English titles happen to contain "systems".
 */
export const NAV_SEARCH_ALIASES: Record<string, string[]> = {
  "/systems": [
    "sistemas operativos",
    "sistema operativo",
    "sistemas e alvos",
    "operating systems",
    "systems and targets",
    "windows",
    "linux",
    "macos",
    "android",
    "ios",
  ],
  "/assistant": ["ia", "ai", "perguntar", "ask"],
  "/ia": ["ia hub", "ai hub", "inteligência artificial", "prompt injection", "ollama"],
  "/library/inspiration": ["referências", "websites", "inspiração", "inspiration"],
  "/mixer": ["misturador", "creative mixer"],
  "/build": ["criar projeto", "build project"],
  "/vision": ["build my vision", "plano", "plan"],
};

export const PAGE_LABELS: Record<string, string> = Object.fromEntries(
  NAV_AREAS.flatMap((area) => [
    [area.href, area.label],
    ...area.items.map((item) => [item.href, item.label] as const),
  ]),
);

/**
 * English display copy, keyed by the stable Portuguese configuration above.
 * Keeping it beside the source means a new destination cannot silently appear
 * in one language only: the coverage test compares both key sets.
 */
export type UiLocale = "pt" | "en";

const EN: Record<string, { label: string; short: string; description: string; items: Record<string, { label: string; hint: string }> }> = {
  home: {
    label: "Home",
    short: "Home",
    description: "Starting point and continuation of your work.",
    items: {},
  },
  explore: {
    label: "Explore",
    short: "Explore",
    description: "Tools, APIs, skills and alternatives — filtered by what you want to do.",
    items: {
      "/agents": { label: "Agent configurator", hint: "Agent, stack, skills, MCPs and config files" },
      "/apis": { label: "API Hub", hint: "APIs with documentation, limits and conditions" },
      "/communities": { label: "Communities", hint: "Forums, chats and projects by area and language" },
      "/sdks": { label: "SDKs", hint: "Official and community clients by language" },
      "/services": { label: "Services", hint: "Hosting, data, auth and official limits" },
      "/ideas": { label: "Project ideas", hint: "Specifications with a plan and a prompt" },
      "/goals": { label: "Discover by goal", hint: "Start from what you want to build" },
      "/brands": { label: "Logos and coverage", hint: "Local official marks, with an audit" },
      "/feed": { label: "Developer Feed", hint: "Dated updates from official sources" },
      "/packages": { label: "Package Explorer", hint: "Real packages across ten ecosystems" },
      "/open-source": { label: "Open Source Hub", hint: "Projects to study, use and contribute to" },
      "/challenges": { label: "Challenges & events", hint: "Hackathons, algorithms, CTFs and game jams" },
      "/career": { label: "Career Hub", hint: "Portfolio, interviews, open source and freelance" },
      "/documentation": { label: "Official documentation", hint: "References by technology and level" },
      "/explore": { label: "Full catalogue", hint: "Tools, libraries, IDEs and services" },
      "/systems": { label: "Systems and targets", hint: "Declared compatibility by operating system and runtime" },
      "/collections": { label: "Editorial selections", hint: "Lists with a stated reason" },
      "/free": { label: "Free alternatives", hint: "Price and licence kept separate" },
      "/skills": { label: "Agent skills", hint: "Instructions, origin and licence" },
      "/packs": { label: "Packs", hint: "Coherent starting sets" },
      "/compare": { label: "Compare", hint: "Side by side, no invented winner" },
    },
  },
  library: {
    label: "Library",
    short: "Library",
    description: "The universal library: demos, 3D, inspiration and video with our own preview.",
    items: {
      "/library": { label: "Universal library", hint: "Components, effects, video and 3D with a demo" },
      "/library/3d": { label: "3D elements", hint: "Orbs, glass, metal, particles and models" },
      "/library/inspiration": { label: "Inspiration", hint: "Websites with an identified technique" },
      "/library/coverage": { label: "Demo coverage", hint: "What has a demo, a poster or a pending preview" },
      "/library/source": { label: "Library sources", hint: "Where each resource comes from and its licence" },
    },
  },
  learn: {
    label: "Learn",
    short: "Learn",
    description: "Ordered trails, glossary and practice — without requiring prior vocabulary.",
    items: {
      "/start": { label: "Start here", hint: "The first path, in eight steps" },
      "/tutorials": { label: "Tutorials and trails", hint: "Progress with exercises" },
      "/glossary": { label: "Glossary", hint: "Terms explained without jargon" },
    },
  },
  design: {
    label: "Design",
    short: "Design",
    description: "See, compare and try materials, motion and interfaces.",
    items: {
      "/design": { label: "Design Explorer", hint: "Styles, components and links by goal" },
      "/design/components": { label: "Components", hint: "Interface pieces with code and constraints" },
      "/design/typography": { label: "Typography Studio", hint: "Real families, variable axes and pairings" },
      "/design/color": { label: "Colour & Gradient Studio", hint: "Applied palettes, contrast and gradients" },
      "/design/icons": { label: "Icon Studio", hint: "45 thousand individual icons from nine sets" },
      "/design/materials": { label: "Material Studio", hint: "18 PBR materials with real parameters" },
      "/design/textures": { label: "Texture Studio", hint: "Procedural surfaces with maps and a 3D object" },
      "/design/recipes": { label: "Recipes", hint: "Combinations for a concrete result" },
      "/effects": { label: "Effect Atlas", hint: "Real motion demonstrations" },
      "/effects/playground": { label: "Motion Playground", hint: "Compare transitions with parameters" },
      "/nexus": { label: "Nexus Explorer", hint: "Relationships between technologies" },
      "/lab": { label: "Laboratory", hint: "Generate and copy CSS" },
      "/mixer": { label: "Creative Mixer", hint: "Compose palette, glass and type live" },
    },
  },
  security: {
    label: "Security",
    short: "Security",
    description: "Cybersecurity, labs, digital research and open knowledge.",
    items: {
      "/security": { label: "Cybersecurity Hub", hint: "20 areas, trails and prompts" },
      "/security/lab": { label: "Security Lab", hint: "13 local labs with fictional data" },
      "/security/research": { label: "Research & preservation", hint: "Archives, formats, rights and case studies" },
      "/security/knowledge": { label: "Free knowledge", hint: "Books, courses, papers and lawful references" },
    },
  },
  build: {
    label: "Build",
    short: "Build",
    description: "Turn an idea into a plan, an environment and a project.",
    items: {
      "/build": { label: "Create project", hint: "Idea, requirements, technologies and tasks in Workspace" },
      "/vision": { label: "Plan the idea", hint: "From description to a plan with proof, before creating" },
      "/stacks": { label: "Build your environment", hint: "A stack from real requirements" },
      "/environment": { label: "Environment Builder", hint: "System, stack, editor, agent and checklist" },
      "/prompts/studio": { label: "Prompt Studio", hint: "Instructions, variables and preview" },
      "/prompts": { label: "Prompt library", hint: "Prompts with declared tools" },
      "/toolbox": { label: "Utilities", hint: "Everyday local tools" },
    },
  },
  ai: {
    label: "DevDocX AI",
    short: "AI",
    description: "Search by intent and answers grounded in the catalogue.",
    items: {
      "/ia": { label: "AI Hub", hint: "Local demos, verified profiles, models and AI security" },
      "/assistant": { label: "Assistant", hint: "Questions in natural language" },
      "/packs": { label: "Context packs", hint: "Verified combinations for your goal" },
    },
  },
  saved: {
    label: "Saved",
    short: "Saved",
    description: "What is yours: favourites, collections, projects and tasks in this browser.",
    items: {
      "/favorites": { label: "Favourites", hint: "Resources, components and prompts you saved" },
      "/workspace": { label: "Workspace", hint: "Local projects and tasks, no account" },
    },
  },
  settings: {
    label: "Settings",
    short: "Settings",
    description: "Appearance, motion, privacy and the tour.",
    items: {
      "/settings": { label: "Preferences", hint: "Text, theme, motion and local data" },
    },
  },
};

export function navAreaText(area: NavArea, locale: UiLocale) {
  if (locale === "pt") return { label: area.label, short: area.short, description: area.description };
  const en = EN[area.id];
  return {
    label: en?.label ?? area.label,
    short: en?.short ?? area.short,
    description: en?.description ?? area.description,
  };
}

export function navItemText(item: NavItem, locale: UiLocale) {
  if (locale === "pt") return { label: item.label, hint: item.hint };
  const en = Object.values(EN).flatMap((area) => Object.entries(area.items)).find(([href]) => href === item.href);
  return en ? en[1] : { label: item.label, hint: item.hint };
}

export function pageLabel(href: string, locale: UiLocale): string | undefined {
  if (locale === "pt") return PAGE_LABELS[href];
  const area = NAV_AREAS.find((entry) => entry.href === href);
  if (area) return navAreaText(area, locale).label;
  for (const entry of NAV_AREAS) {
    const item = entry.items.find((candidate) => candidate.href === href);
    if (item) return navItemText(item, locale).label;
  }
  return undefined;
}

/** Test helper: every Portuguese destination must have English display text. */
export function missingEnglishNavigation(): string[] {
  const missing: string[] = [];
  for (const area of NAV_AREAS) {
    const en = EN[area.id];
    if (!en) {
      missing.push(area.id);
      continue;
    }
    for (const item of area.items) {
      if (!en.items[item.href]) missing.push(item.href);
    }
  }
  return missing;
}
