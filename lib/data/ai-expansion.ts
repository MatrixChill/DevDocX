import type { Row } from "./rows";

/**
 * AI expansion batch: free-tier directories, local LLM communities, local
 * competition tooling and AI security guidance.
 *
 * Facts were checked against the official sites on 2026-12-17. Licences are
 * kept separate from price: GambiarraAPI and the club website do not declare a
 * licence, while Gambiarra Arena is MIT and OWASP content is CC BY-SA 4.0.
 */
export const aiExpansionRows: Row[] = [
  [
    "GambiarraAPI",
    "https://gambiarraapi.cloud",
    "ai/providers",
    "Catálogo independente em português de APIs de IA com saldo promocional, créditos internos ou plano gratuito oficial, com filtros por modelo, velocidade e dificuldade.",
    "free",
    "unknown",
    "web",
    "api directory free-tier community portuguese",
    {
      docs: "https://gambiarraapi.cloud/apis",
      free: "Consulta gratuita e sem cadastro; o site não fornece APIs nem intermedeia créditos. Valores, limites e eventual cartão dependem de cada fornecedor externo.",
      maint: "active",
      difficulty: "beginner",
      purpose: "Descobrir APIs de IA com alguma modalidade de acesso gratuito e comparar modalidades sem as confundir.",
      purposeEn: "Discover AI APIs with some form of free access and compare benefit types without conflating them.",
      prereq: "Nenhum para consultar; para usar uma API, seguir a documentação oficial do fornecedor.",
      prereqEn: "None to browse; to use an API, follow the provider's official documentation.",
      alias: ["Gambiarra API"],
      notes:
        "Separar saldo em dinheiro, créditos internos e plano gratuito é a ideia central do projeto. A secção Jailbreaks do site publica prompts operacionais para modelos reais; o DevDocX não a reproduz nem recomenda e trata o tema apenas em /security/ai com dados fictícios.",
    },
  ],
  [
    "Gambiarra LLM Club",
    "https://gambiarra.club",
    "ai/local",
    "Clube comunitário brasileiro dedicado a LLMs caseiras, com desafios criativos, encontros presenciais no Recife, relatórios e uma arena open source.",
    "free",
    "unknown",
    "web",
    "local community competitions arena open-source portuguese",
    {
      docs: "https://gambiarra.club/llms.txt",
      free: "Acesso ao site, manifesto, desafios e relatórios sem custo declarado; encontros presenciais têm inscrição própria no Sympla e podem ter condições próprias.",
      maint: "active",
      difficulty: "beginner",
      purpose: "Ligar-se a uma comunidade que valoriza criatividade e engenho com hardware modesto, não apenas benchmarks.",
      purposeEn: "Connect with a community that values creativity and ingenuity on modest hardware, not benchmarks alone.",
      prereq: "Curiosidade e interesse por modelos locais; qualquer hardware segundo o próprio clube.",
      prereqEn: "Curiosity and interest in local models; any hardware according to the club itself.",
      alias: ["Gambiarra Club"],
      notes:
        "Inspirado no Homebrew Computer Club. O repositório do site não declara licença própria; a plataforma Gambiarra Arena é MIT. Encontros divulgados no Recife, sala Pontes, Porto Digital, com organização do CIn/UFPE, Porto Digital, CESAR.school e tds.company.",
    },
  ],
  [
    "Gambiarra Arena",
    "https://github.com/gambiarraclub/gambiarra-arena",
    "ai/local",
    "Plataforma open source para competições ao vivo com LLMs locais em rede, com streaming de tokens, telão, votação do público e placar.",
    "free",
    "MIT",
    "win mac linux docker web",
    "local arena competitions voting websocket ollama lm-studio",
    {
      repo: "https://github.com/gambiarraclub/gambiarra-arena",
      docs: "https://github.com/gambiarraclub/gambiarra-arena#readme",
      free: "Open source (MIT), corre em rede local com Docker ou Node.js 20+/pnpm; Ollama e LM Studio são opcionais e existe runner mock. O custo resume-se ao hardware local.",
      maint: "active",
      difficulty: "intermediate",
      purpose: "Organizar uma competição reproduzível com modelos locais, respostas por rodada e votação cega.",
      purposeEn: "Run a reproducible local-model competition with per-round answers and blind voting.",
      prereq: "Node.js 20+ e pnpm, ou Docker; rede local; noções de WebSocket ajudam.",
      prereqEn: "Node.js 20+ and pnpm, or Docker; local network; WebSocket basics help.",
      alias: ["Gambiarra Arena Local"],
      notes:
        "Implementação de referência em Node.js/TypeScript (Fastify, Prisma, SQLite) e Python (FastAPI). O DevDocX não reutiliza o código: documenta o projeto e oferece uma demonstração própria de votação cega com textos sintéticos.",
    },
  ],
  [
    "OWASP GenAI Security Project",
    "https://genai.owasp.org",
    "ai/security",
    "Projeto aberto da OWASP com o Top 10 para aplicações LLM 2026, orientação para sistemas agênticos, red teaming, governança e o Agent Control Standard.",
    "free",
    "CC-BY-SA-4.0",
    "web",
    "ai security owasp prompt-injection llm-top10 agentic red-team governance",
    {
      docs: "https://genai.owasp.org/top-10-for-llm-applications-2026",
      repo: "https://github.com/GenAI-Security-Project",
      free: "Guias, Top 10 2026, iniciativas de agentes e standards gratuitos; salvo indicação em contrário, o conteúdo do site está sob CC BY-SA 4.0.",
      maint: "active",
      difficulty: "beginner",
      purpose: "Classificar riscos de segurança de IA e escolher mitigações antes de colocar aplicações LLM ou agentes em produção.",
      purposeEn: "Classify AI security risks and choose mitigations before putting LLM applications or agents into production.",
      prereq: "Noções básicas de arquitetura de aplicações e de LLM; nenhum conhecimento ofensivo é necessário.",
      prereqEn: "Basic application architecture and LLM concepts; no offensive knowledge required.",
      useClass: "recommended",
      context: "Uso educativo e defensivo; aplica os controlos nos teus próprios sistemas e pratica com dados fictícios.",
      contextEn: "Educational and defensive use; apply controls to your own systems and practise with fictional data.",
      alias: ["OWASP GenAI", "OWASP LLM Top 10", "OWASP Top 10 LLM"],
      notes:
        "A edição Top 10 2026 para aplicações LLM é liderada por Prompt Injection e Excessive Agency; inclui também Hidden Context Exposure, que substitui e amplia System Prompt Leakage. O Agent Control Standard foi doado ao projeto em setembro de 2026.",
    },
  ],
];
