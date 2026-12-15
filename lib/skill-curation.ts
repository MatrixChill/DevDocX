/**
 * Editorial curation for the skills catalogue.
 *
 * The catalogue no longer chases a row count. A skill is promoted only when it
 * has either a verifiable adoption signal (skills.sh installs, with source and
 * date) or a written editorial rationale tied to the quality of its
 * instructions. Everything else stays visible as an imported collection entry
 * and is labelled as such — it is not deleted, because deletion needs the
 * owner's authorisation.
 *
 * Popularity is never inferred from repository stars: a repository star is a
 * signal about the repository, not about an individual skill.
 */

export type SkillSectionId =
  | "essenciais"
  | "populares"
  | "recomendadas"
  | "oficiais"
  | "design"
  | "programacao"
  | "claude-code"
  | "codex"
  | "testes-seguranca"
  | "destaque";

export type SkillKind = "individual" | "collection" | "unreviewed";

export type PopularityEvidence = {
  /** Installs counted by skills.sh, the only public per-skill counter. */
  installs: number;
  source: string;
  checkedAt: string;
};

export type SkillReview = {
  kind: SkillKind;
  sections: SkillSectionId[];
  /** Present only when a counted, dated source exists. */
  popularity?: PopularityEvidence;
  /** Official = maintained by the vendor whose product the skill covers. */
  official?: boolean;
  /** Editorial verdict written for DevDocX, independent of installs. */
  editorial?: boolean;
  verdict: "promoted" | "imported" | "proposed-exclusion";
  rationale: string;
};

export type SkillSection = {
  id: SkillSectionId;
  title: string;
  blurb: string;
  titleEn: string;
  blurbEn: string;
  /** What justifies inclusion in this section. */
  basis: "popularidade medida" | "recomendação editorial" | "origem oficial" | "mista";
};

export const SKILL_BASIS_EN: Record<SkillSection["basis"], string> = {
  "popularidade medida": "measured popularity",
  "recomendação editorial": "editorial recommendation",
  "origem oficial": "official origin",
  mista: "mixed",
};

/** The English edition of a section; nothing falls back to Portuguese. */
export function skillSectionFor(section: SkillSection, locale: "pt" | "en"): SkillSection {
  if (locale === "pt") return section;
  return { ...section, title: section.titleEn, blurb: section.blurbEn, basis: SKILL_BASIS_EN[section.basis] as SkillSection["basis"] };
}

export const SKILL_SECTIONS: SkillSection[] = [
  {
    id: "essenciais",
    title: "Skills essenciais",
    blurb:
      "O núcleo que muda o método de trabalho: planear antes de escrever, testar primeiro e verificar antes de declarar conclusão.",
    titleEn: "Essential skills",
    blurbEn:
      "The core that changes the way you work: plan before writing, test first and verify before claiming completion.",
    basis: "mista",
  },
  {
    id: "populares",
    title: "Mais populares",
    blurb:
      "Apenas entradas com instalações contabilizadas no skills.sh, com fonte e data. Não é uma medida de qualidade nem de pessoas únicas.",
    titleEn: "Most popular",
    blurbEn:
      "Only entries with installs counted on skills.sh, with source and date. It is not a measure of quality or of unique people.",
    basis: "popularidade medida",
  },
  {
    id: "recomendadas",
    title: "Recomendadas pelo DevDocX",
    blurb:
      "Escolha editorial com justificação escrita. Pode incluir skills com poucas instalações e exclui skills populares que não revimos com confiança.",
    titleEn: "Recommended by DevDocX",
    blurbEn:
      "An editorial choice with written justification. It can include skills with few installs and excludes popular skills we have not reviewed with confidence.",
    basis: "recomendação editorial",
  },
  {
    id: "oficiais",
    title: "Skills oficiais",
    blurb:
      "Mantidas pela empresa ou fundação responsável pelo produto que a skill cobre. Isto reduz o risco de instruções desatualizadas, não o elimina.",
    titleEn: "Official skills",
    blurbEn:
      "Maintained by the company or foundation behind the product the skill covers. This reduces the risk of outdated instructions; it does not remove it.",
    basis: "origem oficial",
  },
  {
    id: "design",
    title: "Melhores para design",
    blurb:
      "Direção visual, crítica e revisão de interface. Preferimos skills que exigem observação da página real em vez de descrever gostos.",
    titleEn: "Best for design",
    blurbEn:
      "Visual direction, critique and interface review. We prefer skills that require looking at the real page instead of describing tastes.",
    basis: "recomendação editorial",
  },
  {
    id: "programacao",
    title: "Melhores para programação",
    blurb:
      "Fluxo de engenharia: diagnóstico, planos, refactor, revisão e handoff. Skills pequenas e combináveis, não frameworks obrigatórios.",
    titleEn: "Best for programming",
    blurbEn:
      "Engineering flow: diagnosis, plans, refactor, review and handoff. Small, combinable skills, not mandatory frameworks.",
    basis: "mista",
  },
  {
    id: "claude-code",
    title: "Melhores para Claude Code",
    blurb:
      "Compatibilidade declarada com Claude Code e instalação por plugin ou por pasta de skills. Confirma sempre o comando na documentação oficial.",
    titleEn: "Best for Claude Code",
    blurbEn:
      "Declared compatibility with Claude Code and install through a plugin or a skills folder. Always confirm the command in the official documentation.",
    basis: "mista",
  },
  {
    id: "codex",
    title: "Melhores para Codex",
    blurb:
      "Skills com suporte documentado a Codex (CLI ou app), incluindo as que usam $nome em vez de /nome.",
    titleEn: "Best for Codex",
    blurbEn:
      "Skills with documented Codex support (CLI or app), including those that use $name instead of /name.",
    basis: "mista",
  },
  {
    id: "testes-seguranca",
    title: "Melhores para testes e segurança",
    blurb:
      "Verificação, análise de causa e auditoria defensiva. Segurança só em código e infraestrutura que te pertencem ou que autorizaram a revisão.",
    titleEn: "Best for testing and security",
    blurbEn:
      "Verification, cause analysis and defensive audit. Security only on code and infrastructure you own or are authorised to review.",
    basis: "recomendação editorial",
  },
  {
    id: "destaque",
    title: "Skills em destaque",
    blurb:
      "A seleção curta do DevDocX: o que instalaríamos primeiro num projeto novo, com o motivo em uma frase.",
    titleEn: "Featured skills",
    blurbEn:
      "The short DevDocX selection: what we would install first in a new project, with the reason in one sentence.",
    basis: "recomendação editorial",
  },
];

export const SKILL_SECTION_BY_ID = new Map(SKILL_SECTIONS.map((section) => [section.id, section]));

const SKILLS_SH = "skills.sh";

/**
 * Reviews for promoted skills, keyed by the slug derived from the catalogue.
 *
 * Install figures below are the public skills.sh counts recorded by the cited
 * source on the cited date. They are a floor, not a total: installs made
 * through plugin marketplaces are not counted by skills.sh.
 */
export const SKILL_REVIEWS: Record<string, SkillReview> = {
  // ------------------------------------------------------------ official core
  "find-skills-vercel": {
    kind: "individual",
    sections: ["essenciais", "populares", "claude-code", "codex", "destaque"],
    popularity: { installs: 4_648_249, source: "skills.sh (ranking público)", checkedAt: "2026-12-03" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Procura uma skill instalada ou publicada em vez de inventar uma solução. É a entrada natural no ecossistema e funciona em qualquer agente compatível com o CLI oficial.",
  },
  "frontend-design-anthropic": {
    kind: "individual",
    sections: ["essenciais", "populares", "oficiais", "design", "claude-code", "destaque"],
    popularity: { installs: 1_197_898, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "A referência oficial para direção visual. O valor está em forçar decisões de tipografia, cor e composição em vez de gerar mais um layout genérico.",
  },
  "skill-creator-anthropic": {
    kind: "individual",
    sections: ["essenciais", "oficiais", "populares", "claude-code"],
    popularity: { installs: 448_679, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "Ensina o formato em vez de o imitar: frontmatter, descrição acionável e critérios para o agente escolher a skill. Necessária a quem vai escrever as suas próprias.",
  },
  "webapp-testing-anthropic": {
    kind: "individual",
    sections: ["oficiais", "testes-seguranca", "claude-code"],
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "Testa aplicações locais com Playwright e devolve evidência observável. Oficial e pequena o suficiente para ser lida antes de ativar.",
  },
  "mcp-builder-anthropic": {
    kind: "individual",
    sections: ["oficiais", "programacao", "claude-code"],
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "Guia a construção de servidores MCP com foco em ferramentas bem descritas e permissões mínimas — a parte que costuma ser feita à pressa.",
  },

  // ---------------------------------------------------------- Matt Pocock set
  "grill-me-matt-pocock": {
    kind: "individual",
    sections: ["essenciais", "populares", "programacao", "claude-code", "codex"],
    popularity: { installs: 1_648_328, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Interroga o plano antes de existir código. Resolve o problema mais caro do trabalho com agentes: começar a implementar a ideia errada com confiança.",
  },
  "tdd-matt-pocock": {
    kind: "individual",
    sections: ["essenciais", "populares", "programacao", "testes-seguranca", "claude-code", "codex"],
    popularity: { installs: 1_309_921, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Red-green-refactor com um teste que falha primeiro. Instruções curtas e verificáveis, sem cerimónia de framework.",
  },
  "handoff-matt-pocock": {
    kind: "individual",
    sections: ["populares", "programacao", "claude-code", "codex", "destaque"],
    popularity: { installs: 1_203_447, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Resume o estado real do trabalho para outro agente continuar. Útil quando a sessão acaba a meio, sem despejar o histórico inteiro no contexto.",
  },
  "improve-codebase-architecture-matt-pocock": {
    kind: "individual",
    sections: ["populares", "programacao", "claude-code", "codex"],
    popularity: { installs: 1_335_088, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Encontra melhorias estruturais e produz um relatório em vez de refatorar tudo de uma vez. O formato força prioridades e deixa o diff revisável.",
  },
  "diagnosing-bugs-matt-pocock": {
    kind: "individual",
    sections: ["populares", "programacao", "testes-seguranca", "codex"],
    popularity: { installs: 999_135, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Um ciclo de diagnóstico antes da correção. Evita o padrão de alterar cinco coisas e chamar-lhe depuração.",
  },
  "teach-matt-pocock": {
    kind: "individual",
    sections: ["populares", "programacao"],
    popularity: { installs: 1_013_258, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    verdict: "promoted",
    rationale:
      "Explica um conceito dentro do projeto real, com exemplos do próprio código. Aprender sem sair do contexto que importa.",
  },

  // ------------------------------------------------------------- Superpowers
  "brainstorming-superpowers": {
    kind: "individual",
    sections: ["essenciais", "populares", "programacao", "claude-code", "codex", "destaque"],
    popularity: { installs: 451_174, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Obriga a explorar o problema e escrever um documento de desenho antes do código. É a peça que impede o agente de saltar para a solução.",
  },
  "writing-plans-superpowers": {
    kind: "individual",
    sections: ["essenciais", "programacao", "claude-code", "codex"],
    editorial: true,
    verdict: "promoted",
    rationale:
      "Transforma uma especificação em tarefas pequenas, com ficheiros e testes nomeados. Plans que outro agente consegue executar sem adivinhar.",
  },
  "systematic-debugging-superpowers": {
    kind: "individual",
    sections: ["recomendadas", "programacao", "testes-seguranca", "claude-code"],
    editorial: true,
    verdict: "promoted",
    rationale:
      "Depuração em fases com hipóteses explícitas e prova antes da correção. Complementa, sem duplicar, o diagnóstico do conjunto Matt Pocock.",
  },
  "verification-before-completion-superpowers": {
    kind: "individual",
    sections: ["essenciais", "testes-seguranca", "programacao", "destaque"],
    editorial: true,
    verdict: "promoted",
    rationale:
      "Proíbe declarações de sucesso sem saída de comando fresca. É a skill que mais diretamente combate relatórios otimistas de agentes.",
  },
  "requesting-code-review-superpowers": {
    kind: "individual",
    sections: ["recomendadas", "programacao", "testes-seguranca"],
    editorial: true,
    verdict: "promoted",
    rationale:
      "Revisão contra o plano, não contra o gosto pessoal. Devolve achados acionáveis com severidade e localização.",
  },

  // -------------------------------------------------------------- Design set
  "impeccable": {
    kind: "individual",
    sections: ["recomendadas", "populares", "design", "claude-code", "codex", "destaque"],
    popularity: { installs: 452_463, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Vocabulário de design com comandos concretos (critique, audit, polish, harden) e um detector de padrões genéricos. Licença Apache-2.0 e manutenção intensa.",
  },
  "ui-ux-pro-max-skill-comunidade": {
    kind: "individual",
    sections: ["populares", "design"],
    popularity: { installs: 485_550, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    verdict: "promoted",
    rationale:
      "Base de estilos, paletas e regras de UX para escolher uma direção depressa. Popular e MIT, mas a versão paga e o volume de regras pedem leitura crítica.",
  },
  "emil-design-engineering-emil-kowalski": {
    kind: "individual",
    sections: ["design", "destaque"],
    popularity: { installs: 466_000, source: "agregação pública de skills.sh (20 nov 2026)", checkedAt: "2026-11-20" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Decisões de animação e interface a partir de experiência real em Vercel e Linear. Preferimos esta skill às coleções de regras sem autor identificável.",
  },
  "web-design-guidelines-vercel": {
    kind: "individual",
    sections: ["recomendadas", "design", "claude-code"],
    editorial: true,
    verdict: "promoted",
    rationale:
      "Auditoria de interface com critérios verificáveis, mantida pela Vercel. Não tem contagem de instalações própria, por isso fica na seleção editorial e não em “mais populares”.",
  },
  "figma-implement-design-figma": {
    kind: "individual",
    sections: ["oficiais", "design"],
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "Implementa um desenho do Figma com acesso ao ficheiro real, em vez de adivinhar a partir de uma captura. Oficial e específico.",
  },
  "figma-generate-design-figma": {
    kind: "individual",
    sections: ["oficiais", "design"],
    official: true,
    verdict: "promoted",
    rationale:
      "Gera desenhos no Figma a partir de requisitos. Complementa a implementação; não substitui revisão humana de hierarquia e conteúdo.",
  },
  "remotion-best-practices-remotion": {
    kind: "individual",
    sections: ["populares", "design", "programacao"],
    popularity: { installs: 976_925, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    verdict: "promoted",
    rationale:
      "Vídeo com React seguindo as convenções do Remotion. Popular e mantido pelo próprio projeto; o repositório não declara licença por skill, por isso a ficha não afirma uma.",
  },

  // --------------------------------------------------- Engineering / quality
  "react-best-practices-vercel": {
    kind: "individual",
    sections: ["recomendadas", "programacao", "oficiais", "claude-code", "codex"],
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "Regras de desempenho React e Next.js mantidas pela Vercel, com foco em custo de render e fronteiras servidor/cliente. Aplicável sem adotar a plataforma.",
  },
  "next-best-practices-vercel": {
    kind: "individual",
    sections: ["oficiais", "programacao"],
    official: true,
    verdict: "promoted",
    rationale:
      "Convenções do Next.js atual. Útil precisamente porque esta versão introduziu mudanças que os modelos ainda repetem de forma errada.",
  },
  "composition-patterns-vercel": {
    kind: "individual",
    sections: ["populares", "programacao"],
    popularity: { installs: 485_388, source: "skills.sh (medição de 2 dez 2026)", checkedAt: "2026-12-02" },
    verdict: "promoted",
    rationale:
      "APIs de componentes reutilizáveis sem dezenas de props booleanas. Instruções concretas e independentes de um design system específico.",
  },
  "react-view-transitions-vercel": {
    kind: "individual",
    sections: ["design", "programacao"],
    editorial: true,
    verdict: "promoted",
    rationale:
      "Transições nativas com a API do React, incluindo nomes partilhados e fallback. Preferimos isto a animações de página com JavaScript pesado.",
  },
  "code-review-and-quality-addy-osmani": {
    kind: "individual",
    sections: ["recomendadas", "programacao", "testes-seguranca"],
    editorial: true,
    verdict: "promoted",
    rationale:
      "Revisão em cinco eixos, com critérios explícitos. Complementa a revisão do Superpowers com uma grelha de qualidade mais ampla.",
  },
  "agent-browser-vercel": {
    kind: "individual",
    sections: ["populares", "programacao", "codex", "destaque"],
    popularity: { installs: 1_828_042, source: "skills.sh (ranking público)", checkedAt: "2026-12-03" },
    editorial: true,
    verdict: "promoted",
    rationale:
      "Dá ao agente um browser controlável por CLI, com estados observáveis. Resolve a verificação visual sem capturas manuais, mas exige aprovação por passo em sites autenticados.",
  },

  // ---------------------------------------------------------- Security / quality
  "audit-context-building-trail-of-bits": {
    kind: "individual",
    sections: ["oficiais", "testes-seguranca"],
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "Constrói contexto de auditoria função a função antes de procurar falhas. Método de uma empresa de segurança com prática publicada; licença CC-BY-SA-4.0.",
  },
  "differential-review-trail-of-bits": {
    kind: "individual",
    sections: ["oficiais", "testes-seguranca", "programacao"],
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "Revê apenas o diff e o seu raio de impacto, com atenção a regressões de segurança. Apropriado para pull requests em vez de auditorias completas.",
  },
  "constant-time-analysis-trail-of-bits": {
    kind: "individual",
    sections: ["oficiais", "testes-seguranca"],
    official: true,
    verdict: "promoted",
    rationale:
      "Analisa fugas temporais em código criptográfico. Nicho, mas com instruções precisas e origem credível — exatamente o tipo de skill que justifica o catálogo.",
  },
  "ask-questions-if-underspecified-trail-of-bits": {
    kind: "individual",
    sections: ["essenciais", "testes-seguranca"],
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "Pergunta antes de assumir quando o pedido é ambíguo. Pequena, independente de ferramenta e útil em qualquer agente.",
  },
  "sentry-code-review-sentry": {
    kind: "individual",
    sections: ["oficiais", "testes-seguranca"],
    official: true,
    verdict: "promoted",
    rationale:
      "Liga a revisão de código aos erros e traces reais do Sentry. Só faz sentido com Sentry configurado, e a ficha diz isso.",
  },
  "web-quality-audit-chrome": {
    kind: "individual",
    sections: ["oficiais", "recomendadas", "testes-seguranca"],
    official: true,
    editorial: true,
    verdict: "promoted",
    rationale:
      "Auditoria de qualidade web alinhada com a documentação do Chrome. Cobre desempenho, acessibilidade e SEO sem prometer pontuações.",
  },
  "performance-chrome": {
    kind: "individual",
    sections: ["oficiais", "recomendadas"],
    official: true,
    verdict: "promoted",
    rationale:
      "Método de diagnóstico de desempenho a partir das ferramentas do Chrome. Preferimos isto a listas de “otimizações” sem medição.",
  },
  "accessibility-chrome": {
    kind: "individual",
    sections: ["oficiais", "testes-seguranca"],
    official: true,
    verdict: "promoted",
    rationale:
      "Auditoria de acessibilidade com o modelo do Chrome DevTools. Complementa testes automáticos, que sozinhos não provam conformidade.",
  },
  "cloudflare-cloudflare": {
    kind: "individual",
    sections: ["oficiais", "programacao"],
    official: true,
    verdict: "promoted",
    rationale:
      "Referência oficial da plataforma Cloudflare, dos Workers ao armazenamento. Ampla de propósito; lê só a parte que o projeto usa.",
  },
  "workers-best-practices-cloudflare": {
    kind: "individual",
    sections: ["oficiais", "programacao"],
    official: true,
    verdict: "promoted",
    rationale:
      "Revê código de Workers contra convenções de produção e `wrangler.jsonc`. Mais focada e útil do que a skill geral da plataforma.",
  },
};

/**
 * Deliberate non-promotions of individual popular-looking entries.
 * These stay in the catalogue with the imported label.
 */
export const IMPORTED_REVIEW_NOTE =
  "Importada de uma coleção. O SKILL.md não foi revisto individualmente pelo DevDocX, por isso não aparece na seleção nem recebe contagem de instalações.";

export type ExclusionOutcome = "remove" | "reclassify" | "keep";

export type ExclusionReview = {
  slug: string;
  /** Name used by the catalogue, so the review reads without a lookup. */
  name: string;
  /** What the investigation recommends. Nothing is deleted without approval. */
  outcome: ExclusionOutcome;
  /** What the row and its source actually show, checked one by one. */
  finding: string;
  /** The recommendation that follows from the finding. */
  action: string;
  alternative?: string;
};

/**
 * Individual re-reading of the eight entries that had been proposed for
 * deletion. The investigation changed the conclusion for six of them: the
 * earlier reasons described entries that the rows do not contain. Two are
 * genuinely in the wrong category and were moved to `integrations/mcp`; none
 * is recommended for deletion, so the catalogue loses no data.
 *
 * This list is evidence, not a queue: `outcome: "remove"` would still require
 * the owner's explicit authorisation before anything left the catalogue.
 */
export const EXCLUSION_REVIEWS: ExclusionReview[] = [
  {
    slug: "skills-comunidade",
    name: "Skills (CodeRabbit)",
    outcome: "keep",
    finding:
      "A linha aponta para coderabbitai/skills e descreve fluxos de revisão de código e autofix de pull requests. O nome genérico vem da lista de origem, não da ausência de autor ou de instruções.",
    action:
      "Manter. A ficha passa a identificar a CodeRabbit e o nome genérico deixa de ser uma dúvida sobre a origem.",
  },
  {
    slug: "eskill-comunidade",
    name: "Eskill",
    outcome: "keep",
    finding:
      "hedalab/eskill descreve uma meta-skill para escrever SKILL.md compatível com a especificação, com validador, ciclo de avaliação e pipeline de ficheiros numerados. A descrição existe e é específica.",
    action:
      "Manter. É candidata a revisão individual para promoção, precisamente por ensinar o formato em vez de o imitar.",
  },
  {
    slug: "terraform-skill-comunidade",
    name: "Terraform Skill (antonbabenko)",
    outcome: "keep",
    finding:
      "As cinco skills oficiais da HashiCorp catalogadas cobrem o desenvolvimento de providers (Plugin Framework, testes de aceitação, actions). Esta cobre padrões de uso — módulos, estado, CI/CD e OpenTofu —, uma tarefa diferente.",
    action:
      "Manter. A sobreposição é de tema, não de função; a alternativa oficial não substitui esta skill.",
    alternative: "new-terraform-provider-hashicorp",
  },
  {
    slug: "postgres-comunidade",
    name: "Postgres (Comunidade)",
    outcome: "keep",
    finding:
      "A linha descreve execução de consultas SQL apenas de leitura. As skills da Supabase e da Neon são guias de boas práticas de modelação e operação, não ferramentas de consulta.",
    action:
      "Manter com aviso de credenciais. A sobreposição real é com servidores MCP de Postgres, não com as skills de boas práticas.",
    alternative: "postgres-best-practices-supabase",
  },
  {
    slug: "ui-skills-comunidade",
    name: "UI Skills (ibelick)",
    outcome: "keep",
    finding:
      "Mantida por ibelick, autora de bibliotecas de interface usadas em produção, e descrita como restrições evolutivas para construir interfaces. Tem âmbito próprio, ainda que próximo de outras skills de design.",
    action:
      "Manter sem promoção automática. Só entra na seleção depois de ler o SKILL.md, para não duplicar a recomendação de design.",
    alternative: "ui-ux-pro-max-skill-comunidade",
  },
  {
    slug: "npmscan-mcp-plugin-comunidade",
    name: "NPMScan MCP Plugin",
    outcome: "reclassify",
    finding:
      "O repositório é um plugin MCP que audita pacotes npm. Não contém um SKILL.md de skill: a entrada estava em `integrations/skills` por vir de uma lista de skills.",
    action:
      "Reclassificado para `integrations/mcp` nesta revisão. Não é uma exclusão e não perde a verificação de link.",
  },
  {
    slug: "kilo-kit-mcp-comunidade",
    name: "Kilo Kit MCP",
    outcome: "reclassify",
    finding:
      "O projeto é um runtime MCP com uma biblioteca de skills associada. A entrada descreve o runtime e os seus gates de execução, não uma skill individual instalável.",
    action:
      "Reclassificado para `integrations/mcp` nesta revisão. A descrição truncada foi substituída por uma frase completa e original.",
  },
  {
    slug: "agent-memory-kit-comunidade",
    name: "Agent Memory Kit",
    outcome: "keep",
    finding:
      "Memory Systems descreve arquiteturas de memória de curto, longo prazo e grafo. Agent Memory Kit é uma implementação com hooks, wiki e síntese diária. São complementares, não duplicados.",
    action:
      "Manter. A diferença entre os dois passa a estar escrita na ficha de cada um.",
    alternative: "memory-systems-comunidade",
  },
];

export const RECLASSIFIED_SLUGS = EXCLUSION_REVIEWS.filter((review) => review.outcome === "reclassify").map(
  (review) => review.slug,
);

/** Counts used by the page and by tests, computed from the data above. */
export const PROMOTED_SLUGS = Object.keys(SKILL_REVIEWS);

export const PROMOTED_COUNT = PROMOTED_SLUGS.length;
export const WITH_POPULARITY_COUNT = Object.values(SKILL_REVIEWS).filter((review) => review.popularity).length;
export const OFFICIAL_COUNT = Object.values(SKILL_REVIEWS).filter((review) => review.official).length;
export const EXCLUSION_COUNT = EXCLUSION_REVIEWS.length;
export const RECLASSIFIED_COUNT = RECLASSIFIED_SLUGS.length;

const IMPORTED_REVIEW: SkillReview = {
  kind: "unreviewed",
  sections: [],
  verdict: "imported",
  rationale: IMPORTED_REVIEW_NOTE,
};

export function reviewFor(slug: string): SkillReview {
  return SKILL_REVIEWS[slug] ?? IMPORTED_REVIEW;
}

export function isPromoted(slug: string): boolean {
  return Boolean(SKILL_REVIEWS[slug]);
}

export function sectionSkillSlugs(section: SkillSectionId): string[] {
  return Object.entries(SKILL_REVIEWS)
    .filter(([, review]) => review.sections.includes(section))
    .sort((a, b) => (b[1].popularity?.installs ?? 0) - (a[1].popularity?.installs ?? 0) || a[0].localeCompare(b[0]))
    .map(([slug]) => slug);
}

/** Popular section is ordered strictly by measured installs. */
export function popularSlugs(): string[] {
  return Object.entries(SKILL_REVIEWS)
    .filter(([, review]) => review.popularity)
    .sort((a, b) => (b[1].popularity?.installs ?? 0) - (a[1].popularity?.installs ?? 0))
    .map(([slug]) => slug);
}

/** Editorial picks that deliberately have no install figure. */
export function editorialOnlySlugs(): string[] {
  return Object.entries(SKILL_REVIEWS)
    .filter(([, review]) => review.editorial && !review.popularity)
    .map(([slug]) => slug);
}

export function formatInstalls(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(".", ",")} M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)} mil`;
  return String(value);
}

export const POPULARITY_METHOD = `${SKILLS_SH} conta instalações feitas pelo seu CLI. Não conta instalações por marketplace de plugins e não representa pessoas únicas.`;
