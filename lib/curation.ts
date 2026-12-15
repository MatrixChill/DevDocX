/**
 * Editorial selection for the rest of the catalogue.
 *
 * The same rule as the skills review applies: a resource earns a place here
 * because it is the best answer to a concrete need, not because it is famous.
 * `basis` distinguishes a maintained-by-the-vendor pick from a DevDocX opinion.
 */

export type EditorialArea = "extensoes" | "mcp" | "bibliotecas" | "ferramentas" | "plugins";

export type EditorialPick = {
  slug: string;
  area: EditorialArea;
  basis: "editorial" | "mantido pelo fornecedor";
  reason: string;
  /** English edition of the same argument, not a summary of it. */
  reasonEn: string;
};

export const EDITORIAL_AREA_LABELS: Record<EditorialArea, string> = {
  extensoes: "Extensões",
  mcp: "Servidores MCP",
  bibliotecas: "Bibliotecas",
  ferramentas: "Ferramentas",
  plugins: "Plugins",
};

export const EDITORIAL_AREA_LABELS_EN: Record<EditorialArea, string> = {
  extensoes: "Extensions",
  mcp: "MCP servers",
  bibliotecas: "Libraries",
  ferramentas: "Tools",
  plugins: "Plugins",
};

export const EDITORIAL_PICKS: EditorialPick[] = [
  {
    slug: "claude-code-plugins-oficial",
    area: "plugins",
    basis: "mantido pelo fornecedor",
    reason: "O marketplace oficial é o único ponto de instalação com revisão da Anthropic; prefere-o a listas de terceiros.",
    reasonEn: "The official marketplace is the only install point reviewed by Anthropic; prefer it to third-party lists.",
  },
  {
    slug: "ccusage",
    area: "plugins",
    basis: "editorial",
    reason: "Mostra o custo real das sessões de agentes a partir dos ficheiros locais. Sem isto, “quanto gastei” é uma suposição.",
    reasonEn: "Shows the real cost of agent sessions from local files. Without it, “how much did I spend” is a guess.",
  },
  {
    slug: "playwright-mcp",
    area: "mcp",
    basis: "mantido pelo fornecedor",
    reason: "Dá ao agente um browser real com árvore de acessibilidade, em vez de HTML adivinhado.",
    reasonEn: "Gives the agent a real browser with an accessibility tree, instead of guessed HTML.",
  },
  {
    slug: "github-mcp-server",
    area: "mcp",
    basis: "mantido pelo fornecedor",
    reason: "Issues, pull requests e código no contexto do agente sem colar tudo à mão.",
    reasonEn: "Issues, pull requests and code in the agent context without pasting everything by hand.",
  },
  {
    slug: "context7",
    area: "mcp",
    basis: "editorial",
    reason: "Documentação versionada como contexto. Reduz APIs inventadas sem prender o agente a uma versão antiga.",
    reasonEn: "Versioned documentation as context. It reduces invented APIs without pinning the agent to an old version.",
  },
  {
    slug: "c-sharp-dev-kit",
    area: "extensoes",
    basis: "mantido pelo fornecedor",
    reason: "Depuração e testes C# no VS Code sem mudar de IDE; útil quando o Visual Studio completo é demais.",
    reasonEn: "C# debugging and tests in VS Code without changing IDE; useful when the full Visual Studio is too much.",
  },
  {
    slug: "next-js",
    area: "bibliotecas",
    basis: "mantido pelo fornecedor",
    reason: "Escolhido pelo modelo mental de servidor e cliente — não por ser o único framework React válido.",
    reasonEn: "Chosen for the server and client mental model — not because it is the only valid React framework.",
  },
  {
    slug: "react",
    area: "bibliotecas",
    basis: "mantido pelo fornecedor",
    reason: "Continua a ser a base mais previsível para componentes, com documentação que acompanha a versão.",
    reasonEn: "Still the most predictable base for components, with documentation that follows the version.",
  },
  {
    slug: "motion",
    area: "bibliotecas",
    basis: "editorial",
    reason: "Movimento declarativo com suporte a reduced motion. Preferimos isto a animações CSS espalhadas sem orçamento.",
    reasonEn: "Declarative motion with reduced-motion support. We prefer this to scattered CSS animations without a budget.",
  },
  {
    slug: "bitwarden",
    area: "ferramentas",
    basis: "editorial",
    reason: "A alteração com maior impacto imediato em segurança pessoal e de equipa: palavras-passe únicas e 2FA.",
    reasonEn: "The change with the biggest immediate effect on personal and team security: unique passwords and 2FA.",
  },
  {
    slug: "gitleaks",
    area: "ferramentas",
    basis: "editorial",
    reason: "Deteta segredos antes do commit. Uma chave commitada deve ser tratada como comprometida.",
    reasonEn: "Finds secrets before the commit. A committed key must be treated as compromised.",
  },
  {
    slug: "semgrep",
    area: "ferramentas",
    basis: "editorial",
    reason: "Análise estática legível, com regras próprias e integração no CI sem ruído de mil avisos.",
    reasonEn: "Readable static analysis, with your own rules and CI integration without a thousand warnings.",
  },
  {
    slug: "figma",
    area: "ferramentas",
    basis: "mantido pelo fornecedor",
    reason: "A fonte de verdade visual mais partilhada entre design e implementação; o plano gratuito chega para portfólios.",
    reasonEn: "The most shared visual source of truth between design and implementation; the free plan is enough for portfolios.",
  },
];

export type PromptPick = { slug: string; reason: string; reasonEn: string };

export const PROMPT_PICKS: PromptPick[] = [
  {
    slug: "refinar-interface-existente",
    reason: "Refina sem reconstruir, com critérios de aceitação observáveis e capturas antes/depois.",
    reasonEn: "Refine without rebuilding, with observable acceptance criteria and before/after captures.",
  },
  {
    slug: "componente-react-acessivel",
    reason: "Comportamento antes do estilo: teclado, foco e ARIA são requisitos, não polish.",
    reasonEn: "Behaviour before style: keyboard, focus and ARIA are requirements, not polish.",
  },
  {
    slug: "mvp-fullstack",
    reason: "Uma fatia vertical publicada em vez de arquitetura especulativa para um produto que ainda não existe.",
    reasonEn: "One published vertical slice instead of speculative architecture for a product that does not exist yet.",
  },
];
