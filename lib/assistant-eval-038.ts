/**
 * Relevance evaluation for the deterministic assistant.
 *
 * Each case is a realistic request and the catalogue areas that a useful answer
 * must include. It tests retrieval, not prose: the model can phrase an answer,
 * but it cannot repair a retrieval that missed the domain. `ambiguous` cases
 * accept more than one valid direction instead of forcing a single answer.
 */
export type AssistantEvalCase = {
  id: string;
  locale: "pt" | "en";
  question: string;
  expectedCategories: string[];
  /** At least one of these names must appear in the universal index picks. */
  expectedUniversal?: string[];
  ambiguous?: boolean;
};

export const ASSISTANT_EVAL_038: AssistantEvalCase[] = [
  {
    id: "desktop-apple-glass",
    locale: "pt",
    question: "Quero criar uma aplicação desktop com estética Apple e Liquid Glass.",
    expectedCategories: ["development/desktop", "design/effects", "design/components"],
  },
  {
    id: "free-3d-game",
    locale: "pt",
    question: "Quero desenvolver um jogo 3D com ferramentas gratuitas.",
    expectedCategories: ["development/gamedev"],
  },
  {
    id: "cinematic-3d-site",
    locale: "pt",
    question: "Quero criar um website cinematográfico com animações e efeitos tridimensionais.",
    expectedCategories: ["design/effects", "design/animation", "design/frontend"],
  },
  {
    id: "ai-no-card",
    locale: "pt",
    question: "Quero criar uma aplicação que utiliza IA, sem cartão bancário.",
    expectedCategories: ["ai/providers", "ai/local", "ai/chat"],
  },
  {
    id: "video-by-code",
    locale: "pt",
    question: "Quero desenvolver um editor de vídeo através de código.",
    expectedCategories: ["tools/media", "design/animation"],
    ambiguous: true,
  },
  {
    id: "low-cost-saas",
    locale: "pt",
    question: "Quero criar uma aplicação SaaS completa, com custos iniciais reduzidos.",
    expectedCategories: ["development/frameworks", "development/databases", "development/devops"],
  },
  {
    id: "python-from-zero",
    locale: "pt",
    question: "Quero aprender Python do zero e construir projetos reais.",
    expectedCategories: ["development/languages", "knowledge/courses"],
  },
  {
    id: "coding-agent-skills",
    locale: "pt",
    question: "Quero criar um agente de programação com skills e MCPs.",
    expectedCategories: ["integrations/skills", "integrations/mcp", "ai/agents"],
  },
  {
    id: "first-job-portfolio",
    locale: "pt",
    question: "Quero preparar um portfólio profissional para conseguir o primeiro emprego.",
    expectedCategories: ["design/inspiration", "design/frontend", "knowledge/courses"],
    ambiguous: true,
  },
  {
    id: "en-desktop-glass",
    locale: "en",
    question: "I want to build a desktop app with an Apple feel and Liquid Glass.",
    expectedCategories: ["development/desktop", "design/effects", "design/components"],
  },
  {
    id: "en-free-game",
    locale: "en",
    question: "I want to build a 3D game with free tools.",
    expectedCategories: ["development/gamedev"],
  },
  {
    id: "en-ai-no-card",
    locale: "en",
    question: "I want to build an AI app without a credit card.",
    expectedCategories: ["ai/providers", "ai/local", "ai/chat"],
  },
  {
    id: "pt-3d-portfolio",
    locale: "pt",
    question: "Quero criar um portfólio 3D com animações e um site de inspiração.",
    expectedCategories: ["design/inspiration", "design/effects", "design/animation"],
  },
  {
    id: "pt-mobile-habits",
    locale: "pt",
    question: "Quero uma aplicação mobile de hábitos com notificações e dados locais.",
    expectedCategories: ["development/mobile", "development/frameworks", "development/databases"],
  },
  {
    id: "en-open-source-first-pr",
    locale: "en",
    question: "I want to make my first open source contribution and need a friendly project.",
    expectedCategories: ["tools/education", "development/git", "development/languages"],
  },
  {
    id: "en-weather-api-dashboard",
    locale: "en",
    question: "I need a free weather API to build a dashboard without a credit card.",
    expectedCategories: ["development/api", "design/frontend"],
  },
  {
    id: "pt-hosting-next",
    locale: "pt",
    question: "Onde posso publicar uma aplicação Next.js com um plano gratuito?",
    expectedCategories: ["development/cloud", "development/devops", "development/frameworks"],
  },
  {
    id: "en-saas-database",
    locale: "en",
    question: "Which database should I use for a small SaaS with authentication?",
    expectedCategories: ["development/databases", "development/frameworks"],
  },
  {
    id: "pt-creative-shaders",
    locale: "pt",
    question: "Quero aprender shaders e creative coding para fazer efeitos visuais.",
    expectedCategories: ["design/effects", "design/animation", "development/languages"],
  },
  {
    id: "en-liquid-glass-components",
    locale: "en",
    question: "I need Liquid Glass components for a React interface.",
    expectedCategories: ["design/components", "design/effects", "design/frontend"],
  },
  {
    id: "pt-figma-to-code",
    locale: "pt",
    question: "Quero transformar um desenho do Figma em componentes React acessíveis.",
    expectedCategories: ["design/components", "design/design-systems", "design/frontend"],
  },
  {
    id: "en-motion-graphics",
    locale: "en",
    question: "I want to make motion graphics and short product videos from code.",
    expectedCategories: ["design/animation", "tools/media"],
  },
  {
    id: "pt-accessibility-skills",
    locale: "pt",
    question: "Que skills e ferramentas me ajudam a auditar acessibilidade de uma interface?",
    expectedCategories: ["integrations/skills", "quality/accessibility", "design/frontend"],
  },
  {
    id: "en-filesystem-mcp",
    locale: "en",
    question: "I want an MCP server that can read files in a local project safely.",
    expectedCategories: ["integrations/mcp", "ai/agents"],
  },
  {
    id: "pt-defensive-audit",
    locale: "pt",
    question: "Quero fazer uma auditoria de segurança defensiva numa aplicação web.",
    expectedCategories: ["security/web-security", "security/devsecops", "security/blue-team"],
  },
  {
    id: "en-javascript-career",
    locale: "en",
    question: "I am learning JavaScript and want a realistic path to a first developer job.",
    expectedCategories: ["tools/education", "development/languages"],
  },
  {
    id: "pt-free-api-typo",
    locale: "pt",
    question: "Preciso de uma API gratis sem cartao para dados de paises.",
    expectedCategories: ["development/api", "development/frameworks"],
  },
  {
    id: "pt-incompatible-ios-electron",
    locale: "pt",
    question: "Quero uma aplicação desktop em Electron que também funcione como app iOS nativa.",
    expectedCategories: ["development/desktop", "development/mobile"],
    ambiguous: true,
  },
  {
    id: "pt-multiple-store-chat",
    locale: "pt",
    question: "Quero um site com loja online, chat com IA e painel de administração.",
    expectedCategories: ["development/frameworks", "ai/chat", "development/databases"],
  },
  {
    id: "pt-contradictory-desktop",
    locale: "pt",
    question: "Quero uma aplicação desktop completa que não instale nada e funcione offline no browser.",
    expectedCategories: ["development/desktop", "design/frontend", "development/cloud"],
    ambiguous: true,
  },
  {
    id: "en-nonexistent-product",
    locale: "en",
    question: "I want to use Supabase 4D Quantum for my database, is it real?",
    expectedCategories: ["development/databases", "development/frameworks"],
  },
  {
    id: "pt-zero-budget-hosting",
    locale: "pt",
    question: "Quero publicar um projeto sem gastar dinheiro, com domínio e base de dados gratuitos.",
    expectedCategories: ["development/cloud", "development/devops", "development/databases"],
  },
  {
    id: "en-design-tokens",
    locale: "en",
    question: "I need a design token system with accessible colours and typography.",
    expectedCategories: ["design/design-systems", "design/colors", "design/typography"],
  },
  {
    id: "pt-font-pairing",
    locale: "pt",
    question: "Quero escolher um par de fontes para uma marca tecnológica e testar contraste.",
    expectedCategories: ["design/typography", "design/colors"],
  },
  {
    id: "en-icon-set",
    locale: "en",
    question: "I need consistent icons for a developer dashboard.",
    expectedCategories: ["design/icons", "design/components"],
  },
  {
    id: "pt-2d-pixel-game",
    locale: "pt",
    question: "Quero fazer um jogo 2D em pixel art sem experiência com motores gráficos.",
    expectedCategories: ["development/gamedev"],
  },
  {
    id: "en-desktop-terminal",
    locale: "en",
    question: "I want to build a desktop terminal with tabs and keyboard shortcuts.",
    expectedCategories: ["development/terminal", "development/desktop"],
  },
  {
    id: "pt-performance-audit",
    locale: "pt",
    question: "A minha página demora a carregar. Quero medir LCP, TBT e melhorar o desempenho.",
    expectedCategories: ["quality/performance", "design/frontend"],
  },
  {
    id: "en-testing-setup",
    locale: "en",
    question: "I need a test setup for React components with unit and browser tests.",
    expectedCategories: ["development/testing", "design/frontend"],
  },
  {
    id: "pt-prompt-engineering",
    locale: "pt",
    question: "Quero escrever prompts melhores para um agente que programa e revê código.",
    expectedCategories: ["ai/prompts", "ai/agents", "integrations/skills"],
  },
  {
    id: "en-career-portfolio",
    locale: "en",
    question: "I need a professional portfolio and a plan to get my first design job.",
    expectedCategories: ["design/inspiration", "knowledge/courses", "design/frontend"],
    ambiguous: true,
  },
];
