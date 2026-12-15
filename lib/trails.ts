/**
 * Guided trails: ordered paths through existing catalogue entries.
 * Every `resources` slug is validated by tests/trails.test.ts, so a trail can
 * never point at a resource that does not exist.
 */

export type TrailLevel = "iniciado" | "intermédio" | "avançado";

export type TrailStep = {
  title: string;
  body: string;
  resources: string[];
};

export type Trail = {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  level: TrailLevel;
  minutes: number;
  audience: string;
  outcome: string;
  interests: string[];
  steps: TrailStep[];
};

export const TRAILS: Trail[] = [
  {
    slug: "primeira-semana",
    title: "A tua primeira semana a programar",
    kicker: "Fundamentos",
    summary: "Editor, terminal, Git e um primeiro projeto publicado. Sem escolher dez ferramentas antes de escrever código.",
    level: "iniciado",
    minutes: 45,
    audience: "Nunca programaste ou estás a recomeçar.",
    outcome: "Um ambiente que abre, um repositório com histórico e um site simples no ar.",
    interests: ["frontend", "backend"],
    steps: [
      {
        title: "Instala um editor e nada mais",
        body: "Escolhe um editor e usa-o durante uma semana. Trocar de editor é a perda de tempo mais comum de quem começa: o ganho está em aprender atalhos e depuração, não em colecionar temas.",
        resources: ["visual-studio-code"],
      },
      {
        title: "Aprende o terminal mínimo",
        body: "Precisas de saber navegar (cd), listar (ls), criar pastas e correr um comando. É tudo. Um terminal moderno dá-te separadores, perfis e legibilidade sem mudar o que escreves.",
        resources: ["windows-terminal", "warp"],
      },
      {
        title: "Git desde o primeiro ficheiro",
        body: "Cria o hábito de commit pequeno e mensagem que explica o porquê. Um cliente gráfico ajuda no início; a linha de comandos fica para quando precisares de resolver algo.",
        resources: ["git", "github-desktop"],
      },
      {
        title: "Um projeto, publicado",
        body: "Faz uma página estática e publica-a. O objetivo não é o site: é completar o ciclo escrever → versionar → publicar, para que o resto deixe de ser abstrato.",
        resources: ["next-js", "vercel", "netlify"],
      },
    ],
  },
  {
    slug: "frontend-primeiro-site",
    title: "Do zero ao teu primeiro site frontend",
    kicker: "Frontend",
    summary: "HTML, CSS, TypeScript e um framework sem saltar etapas. Componentes acessíveis incluídos.",
    level: "iniciado",
    minutes: 60,
    audience: "Sabes usar o computador; ainda não construíste interfaces.",
    outcome: "Uma landing page responsiva, com componentes reutilizáveis e deploy.",
    interests: ["frontend", "design"],
    steps: [
      {
        title: "A base que ninguém deve saltar",
        body: "CSS moderno resolve layout com grid e flex, cor com tokens e tipografia com variáveis. Um framework não substitui isto — apenas o organiza.",
        resources: ["mdn-learn", "tailwind-css"],
      },
      {
        title: "React e a ideia de componente",
        body: "Começa com React para pensar em componentes e estado. Se precisares de rotas e render no servidor, passa depois para Next.js — não no primeiro dia.",
        resources: ["react", "next-js", "typescript"],
      },
      {
        title: "Componentes que não reinventas",
        body: "shadcn/ui dá-te código no teu repositório; Radix resolve comportamento acessível. Preferir composição a pacotes opacos poupa meses.",
        resources: ["shadcn-ui", "radix-primitives", "lucide"],
      },
      {
        title: "Movimento com critério",
        body: "Uma transição bem colocada comunica hierarquia; dez animações distraem. Respeita prefers-reduced-motion desde o início.",
        resources: ["motion", "gsap"],
      },
      {
        title: "Publica e mede",
        body: "Deploy contínuo e uma medição real de Core Web Vitals. Sem números, “está rápido” é uma opinião.",
        resources: ["vercel", "pagespeed-insights"],
      },
    ],
  },
  {
    slug: "csharp-do-zero",
    title: "C# e .NET sem ambiente quebrado",
    kicker: "C# / .NET",
    summary: "SDK, IDE, framework web e testes. O caminho que evita instalações a meio.",
    level: "iniciado",
    minutes: 50,
    audience: "Quem vai trabalhar com C# em Windows, macOS ou Linux.",
    outcome: "Uma API mínima a correr localmente e testes a passar.",
    interests: ["csharp", "backend"],
    steps: [
      {
        title: "Um SDK, tudo incluído",
        body: "O .NET SDK traz runtime, CLI e templates. Instalar “mais alguma coisa” no início costuma criar conflitos de versões.",
        resources: ["net-sdk", "c-sharp"],
      },
      {
        title: "Escolhe a IDE pelo sistema",
        body: "Visual Studio é a experiência completa em Windows; Rider é a melhor opção nos restantes sistemas. O VS Code com C# Dev Kit serve para projetos pequenos.",
        resources: ["visual-studio", "rider", "c-sharp-dev-kit"],
      },
      {
        title: "Uma API mínima",
        body: "ASP.NET Core permite começar com poucos ficheiros e crescer sem reescrever. Adiciona Swagger para tornar o contrato visível.",
        resources: ["asp-net-core"],
      },
      {
        title: "Testes antes de crescer",
        body: "xUnit e um projeto de testes desde o início. Sem testes, cada refactor passa a ser uma aposta.",
        resources: ["nuget"],
      },
    ],
  },
  {
    slug: "python-primeiro-servico",
    title: "Python: do script ao serviço",
    kicker: "Python",
    summary: "Ambiente reproduzível, tipagem, API e um modelo local — sem depender de cloud.",
    level: "intermédio",
    minutes: 55,
    audience: "Já escreveste scripts e queres algo que outros possam correr.",
    outcome: "Um serviço com dependências fixadas, validação e endpoint documentado.",
    interests: ["python", "backend", "ai"],
    steps: [
      {
        title: "Um gestor, um lockfile",
        body: "uv instala e resolve mais rápido que pip e produz lockfile. Isso é o que faz “funciona na minha máquina” deixar de ser desculpa.",
        resources: ["python", "uv"],
      },
      {
        title: "Tipos e validação na fronteira",
        body: "Anotações ajudam o editor; Pydantic valida o que vem de fora. São coisas diferentes e ambas necessárias.",
        resources: ["python"],
      },
      {
        title: "Uma API pequena",
        body: "FastAPI gera OpenAPI a partir dos tipos. Começa com um endpoint e um teste antes de acrescentar base de dados.",
        resources: ["fastapi", "pytest"],
      },
      {
        title: "IA local, se precisares",
        body: "Ollama serve modelos localmente com API compatível com OpenAI. Um modelo local é mais lento e menos capaz — em troca, os dados não saem da máquina.",
        resources: ["ollama", "lm-studio", "open-webui"],
      },
    ],
  },
  {
    slug: "ia-no-editor",
    title: "IA no editor, com controlo",
    kicker: "Agentes",
    summary: "Um agente, contexto limitado e verificação. Como usar IA sem entregar o repositório.",
    level: "intermédio",
    minutes: 40,
    audience: "Já programas e queres acelerar sem perder compreensão do código.",
    outcome: "Um agente configurado, com regras do projeto e revisão humana antes do merge.",
    interests: ["ai", "frontend", "backend"],
    steps: [
      {
        title: "Escolhe um agente e domina-o",
        body: "Claude Code, Codex, OpenCode e Aider resolvem o mesmo problema de formas diferentes. Escolhe um, aprende os limites e só depois experimenta outro.",
        resources: ["claude-code", "codex-cli", "opencode", "aider"],
      },
      {
        title: "Dá contexto, não prompt gigante",
        body: "Um AGENTS.md com comandos, convenções e o que não tocar vale mais do que um prompt de mil linhas. Documentação indexada reduz alucinação sobre APIs.",
        resources: ["agents-md", "context7"],
      },
      {
        title: "Ferramentas externas via MCP",
        body: "MCP liga o agente a Git, browser, base de dados e documentação. Cada servidor é uma permissão: ativa só o que precisas.",
        resources: ["mcp-servers", "playwright-mcp", "github-mcp-server"],
      },
      {
        title: "Verifica antes de confiar",
        body: "Testes e revisão de diff não são opcionais quando o código foi gerado. Um agente rápido sem verificação apenas produz erros mais depressa.",
        resources: ["vitest", "playwright", "semgrep"],
      },
    ],
  },
  {
    slug: "design-para-devs",
    title: "Design para quem escreve código",
    kicker: "Design",
    summary: "Hierarquia, tipografia, cor e movimento — com ferramentas que não exigem curso de design.",
    level: "iniciado",
    minutes: 50,
    audience: "Programadores que fazem as próprias interfaces.",
    outcome: "Uma direção visual própria: escala, paleta, ícones e um componente base.",
    interests: ["design", "frontend"],
    steps: [
      {
        title: "Decide a hierarquia antes da cor",
        body: "Escolhe uma escala tipográfica e três níveis de texto. A maior parte das interfaces feias falha aqui, não na paleta.",
        resources: ["fontshare", "google-fonts", "modern-font-stacks"],
      },
      {
        title: "Uma paleta com função",
        body: "Tokens semânticos (fundo, superfície, linha, texto, acento) escalam melhor que nomes de cor. Gera e verifica contraste.",
        resources: ["radix-colors", "coolors", "realtime-colors"],
      },
      {
        title: "Ícones e ilustração consistentes",
        body: "Uma família de ícones com a mesma espessura e grelha. Misturar estilos é o detalhe que faz um produto parecer amador.",
        resources: ["lucide", "phosphor-icons", "undraw"],
      },
      {
        title: "Movimento e vidro com limites",
        body: "Glassmorphism funciona quando há algo por baixo e contraste suficiente. Testa com texto real e em ecrã pequeno antes de generalizar.",
        resources: ["motion", "liquidglass-dev", "shadcn-ui"],
      },
    ],
  },
  {
    slug: "stack-gratuita",
    title: "Uma stack completa sem pagar nada",
    kicker: "Orçamento zero",
    summary: "Editor, base de dados, alojamento e design com planos gratuitos reais e limites declarados.",
    level: "iniciado",
    minutes: 35,
    audience: "Projetos pessoais, portfólios e primeiros lançamentos.",
    outcome: "Um produto publicado sem cartão de crédito e sem dependências pagas obrigatórias.",
    interests: ["frontend", "backend"],
    steps: [
      {
        title: "Local primeiro",
        body: "Desenvolve com Postgres ou SQLite local. Serviços geridos entram quando há utilizadores, não antes.",
        resources: ["postgresql", "sqlite", "dbeaver"],
      },
      {
        title: "Alojamento com nível gratuito",
        body: "Vercel, Netlify e Cloudflare têm planos gratuitos reais — lê os limites de tráfego e de execução antes de assumir que chegam.",
        resources: ["vercel", "netlify", "cloudflare-workers"],
      },
      {
        title: "Backend gerido, se precisares",
        body: "Supabase dá Postgres, autenticação e storage com um nível gratuito. Neon separa base de dados de alojamento.",
        resources: ["supabase", "neon"],
      },
      {
        title: "Design e diagramas",
        body: "Figma no plano gratuito e Excalidraw para diagramas. Para um portfólio, isto chega.",
        resources: ["figma", "excalidraw", "penpot"],
      },
    ],
  },
  {
    slug: "seguranca-essencial",
    title: "Segurança essencial para quem publica",
    kicker: "Segurança",
    summary: "Credenciais, dependências e segredos. O mínimo defensável antes de expor um serviço.",
    level: "intermédio",
    minutes: 30,
    audience: "Quem mantém um serviço próprio ou trabalha com dados de outras pessoas.",
    outcome: "Palavras-passe geridas, segredos fora do repositório e verificações no CI.",
    interests: ["security", "backend"],
    steps: [
      {
        title: "Um gestor de palavras-passe",
        body: "Bitwarden ou KeePassXC, com 2FA. Esta é a única alteração com impacto imediato em quase todos os ataques realistas.",
        resources: ["bitwarden", "keepassxc"],
      },
      {
        title: "Segredos fora do Git",
        body: "Gitleaks no hook de pré-commit e no CI. Uma chave commitada deve ser considerada comprometida, mesmo depois de apagada.",
        resources: ["gitleaks", "semgrep"],
      },
      {
        title: "Dependências e análise estática",
        body: "npm audit resolve pouco sozinho; Semgrep e Sonar encontram padrões perigosos no teu código. Ambos no CI, não só na máquina.",
        resources: ["semgrep", "sonarqube-for-ide"],
      },
      {
        title: "Rede que te pertence",
        body: "Wireshark e Nmap para auditar apenas infraestrutura tua ou com autorização escrita. Fora disso, é intrusão.",
        resources: ["wireshark", "nmap"],
      },
    ],
  },
  {
    slug: "skills-com-qualidade",
    title: "Adotar skills sem encher o agente de lixo",
    kicker: "Agentes",
    summary:
      "Quatro skills com origem e utilidade demonstráveis, e um método para rejeitar as restantes. Menos é mais quando cada instrução entra no contexto.",
    level: "intermédio",
    minutes: 35,
    audience: "Quem já usa um agente e quer melhorar o método sem instalar um marketplace inteiro.",
    outcome:
      "Uma skill escolhida com evidência, instalada num agente, testada num repositório descartável e revertida se não trouxer ganho.",
    interests: ["ai", "frontend", "backend"],
    steps: [
      {
        title: "Começa pela descoberta, não pela coleção",
        body:
          "O problema não é faltarem skills: é escolher entre milhares. Usa a descoberta para encontrar o que já existe e lê a descrição antes de instalar. Uma skill que não descreve quando deve ser usada não vai ser escolhida pelo agente.",
        resources: ["find-skills-vercel"],
      },
      {
        title: "Interroga o método antes do código",
        body:
          "Prefere skills que mudam o que acontece antes de escrever: planear, perguntar, definir critérios. São mais baratas de avaliar porque o resultado é observável numa conversa, não num diff enorme.",
        resources: ["grill-me-matt-pocock", "writing-plans-superpowers"],
      },
      {
        title: "Uma skill de domínio, com autor identificável",
        body:
          "Para design, escolhe quem tem prática publicada e comandos concretos de crítica e auditoria. Evita coleções de regras sem autor, sem licença e sem exemplos do resultado.",
        resources: ["impeccable"],
      },
      {
        title: "Prova antes de acreditar",
        body:
          "Instala num repositório descartável, com aprovação por passo, e exige saída de comando antes de aceitar conclusões. Se a skill não mudar nenhuma decisão, remove-a: contexto gasto é qualidade perdida.",
        resources: ["verification-before-completion-superpowers", "webapp-testing-anthropic"],
      },
    ],
  },
  {
    slug: "web-html-css-js",
    title: "HTML, CSS e JavaScript sem atalhos",
    kicker: "Web",
    summary:
      "A base que explica por que uma página funciona: estrutura semântica, layout que não parte e JavaScript que reage sem framework.",
    level: "iniciado",
    minutes: 75,
    audience: "Quem já viu HTML mas nunca construiu uma página inteira sozinho.",
    outcome:
      "Uma página responsiva, com formulário validado, publicada e sem dependências de framework.",
    interests: ["frontend"],
    steps: [
      {
        title: "Estrutura antes de estilo",
        body:
          "Começa por elementos semânticos (header, main, nav, footer), um título h1 por página e formulários com label associado. O HTML deve fazer sentido sem CSS: se não fizer, o problema não é visual.",
        resources: ["mdn-learn", "mdn-web-docs"],
      },
      {
        title: "Layout com uma regra, não com dez",
        body:
          "Aprende flex para uma dimensão e grid para duas. Usa rem para espaçamento e tipografia, e testa a 375 px antes de acrescentar breakpoints — a maior parte dos layouts parte porque foi desenhada só a 1440 px.",
        resources: ["mdn-web-docs", "freecodecamp"],
      },
      {
        title: "JavaScript para o comportamento que vês",
        body:
          "Manipula o DOM com addEventListener, guarda estado em variáveis e evita innerHTML com dados do utilizador. Um formulário que valida e mostra erro é suficiente para provar que entendeste eventos, funções e DOM.",
        resources: ["mdn-web-docs", "exercism"],
      },
      {
        title: "Publica sem build",
        body:
          "Uma pasta com index.html, style.css e script.js publica-se em qualquer alojamento estático. Publica cedo: um URL real expõe caminhos relativos partidos que o file:// esconde.",
        resources: ["netlify", "freecodecamp"],
      },
    ],
  },
  {
    slug: "typescript-progressivo",
    title: "TypeScript progressivo, sem reescrever tudo",
    kicker: "Tipos",
    summary:
      "Tipos onde há fronteira, inferência onde chega, e um tsconfig que apanha erros reais em vez de os esconder.",
    level: "intermédio",
    minutes: 55,
    audience: "Quem já escreve JavaScript e quer tipos sem transformar o projeto num exercício de generics.",
    outcome: "Um projeto JavaScript com tipos nas fronteiras, verificação no CI e zero any novo.",
    interests: ["frontend", "backend"],
    steps: [
      {
        title: "Começa pelas fronteiras",
        body:
          "Tipa respostas de API, argumentos de funções públicas e estados que podem ser nulos. O interior pode continuar inferido: tipos redundantes são ruído que envelhece mal.",
        resources: ["typescript", "mdn-web-docs"],
      },
      {
        title: "Um tsconfig com consequências",
        body:
          "Ativa strict, noUncheckedIndexedAccess e exactOptionalPropertyTypes num projeto novo. Se o legado não compilar, liga strict aos poucos por pasta — mas não desligues para sempre.",
        resources: ["typescript", "biome"],
      },
      {
        title: "Runtime não é compilador",
        body:
          "TypeScript desaparece no build: dados vindos de fora continuam sem garantia. Valida JSON com Zod ou equivalente na entrada e deixa o tipo ser consequência da validação, não uma promessa.",
        resources: ["typescript", "vitest"],
      },
      {
        title: "Migra ficheiro a ficheiro",
        body:
          "Renomeia .js para .ts, compila, corrige o primeiro erro e repete. Um ficheiro por commit mantém o diff revisível e permite parar a qualquer momento sem deixar o projeto a meio.",
        resources: ["eslint", "typescript"],
      },
    ],
  },
  {
    slug: "react-next-producao",
    title: "React e Next.js até à produção",
    kicker: "Frontend",
    summary:
      "Componentes, estado, servidor e fronteiras: o que muda quando a aplicação deixa de ser um tutorial e passa a ter utilizadores.",
    level: "intermédio",
    minutes: 80,
    audience: "Quem já sabe JavaScript e quer construir uma aplicação real com Next.js.",
    outcome:
      "Uma aplicação com componentes próprios, dados no servidor, testes de browser e deploy com preview.",
    interests: ["frontend", "backend"],
    steps: [
      {
        title: "Componentes e estado mínimo",
        body:
          "Divide por responsabilidade, não por ficheiro. Estado que só um componente usa fica nele; estado partilhado sobe até ao antepassado comum. Contexto é para valores estáveis, não para tudo.",
        resources: ["react", "react-developer-tools"],
      },
      {
        title: "Servidor primeiro no Next",
        body:
          "Em App Router, componentes são de servidor por omissão. Marca 'use client' apenas onde há eventos, estado ou APIs do browser, e mantém a busca de dados no servidor para não enviar segredos nem código desnecessário.",
        resources: ["next-js", "vercel"],
      },
      {
        title: "Design system sem reinvenção",
        body:
          "Tailwind resolve consistência de espaçamento e cor; shadcn/ui dá componentes acessíveis cujo código fica no repositório. Ajusta tokens em vez de reescrever cada botão.",
        resources: ["tailwind-css", "shadcn-ui", "radix-primitives"],
      },
      {
        title: "Testa o que o utilizador vê",
        body:
          "Um teste de browser que carrega a página, preenche o formulário e verifica o resultado apanha integrações que testes de unidade não vêem. Corre-o contra o build de produção antes do deploy.",
        resources: ["playwright", "vercel"],
      },
    ],
  },
  {
    slug: "git-github-colaboracao",
    title: "Git e GitHub para colaborar sem medo",
    kicker: "Versionamento",
    summary:
      "Commits pequenos, branches curtas, revisão de diff e recuperação de erros — o que separa um histórico útil de um arquivo morto.",
    level: "iniciado",
    minutes: 60,
    audience: "Quem já fez git init mas entra em pânico com merge, rebase ou reset.",
    outcome:
      "Um fluxo de branch e pull request com revisão, CI e capacidade de desfazer sem perder trabalho.",
    interests: ["frontend", "backend"],
    steps: [
      {
        title: "Um commit, uma intenção",
        body:
          "Antes de commit, lê git diff e git status. Se a mensagem precisa de “e”, provavelmente são dois commits. `git add -p` permite escolher partes e evita arrastar alterações alheias.",
        resources: ["git", "gitlens"],
      },
      {
        title: "Branches curtas e integráveis",
        body:
          "Cria uma branch por alteração, integra cedo e resolve conflitos pequenos. `git switch -c nome` e `git rebase main` mantêm o histórico linear; se o rebase assustar, merge também é correto.",
        resources: ["git", "github-desktop"],
      },
      {
        title: "Pull request é uma conversa técnica",
        body:
          "Descreve o problema, a decisão e como testar. Um diff de 800 linhas não é revisto; um de 150 é. Usa revisão por commits e deixa o CI correr antes de pedir aprovação.",
        resources: ["github", "github-cli", "github-actions"],
      },
      {
        title: "Desfazer sem destruir",
        body:
          "`git restore` para alterações locais, `git revert` para commits já publicados, `git reset --soft` para recompor. Evita `reset --hard` e `push --force` em branches partilhadas.",
        resources: ["git", "pre-commit", "gitleaks"],
      },
    ],
  },
  {
    slug: "bases-de-dados",
    title: "Bases de dados: modelar, consultar, migrar",
    kicker: "Dados",
    summary:
      "SQL relacional desde o primeiro dia, migrações versionadas e a diferença entre guardar dados e guardá-los corretamente.",
    level: "intermédio",
    minutes: 70,
    audience: "Quem constrói uma API e precisa de persistência sem copiar um ORM às cegas.",
    outcome:
      "Um schema com chaves, índices e migrações, consultas compreendidas e testes contra uma base real.",
    interests: ["backend"],
    steps: [
      {
        title: "Modela em papel antes de SQL",
        body:
          "Entidades, relações e cardinalidade. Uma tabela por entidade, chaves estrangeiras explícitas e nada de listas dentro de colunas. Se o modelo não se explica numa folha, o schema também não.",
        resources: ["postgresql", "sqlite"],
      },
      {
        title: "Consulta com o plano à frente",
        body:
          "Aprende SELECT, JOIN, GROUP BY e índices com EXPLAIN. Um índice acelera leituras e atrasa escritas; mede antes de acrescentar. DBeaver mostra o plano sem decorar comandos.",
        resources: ["dbeaver", "postgresql"],
      },
      {
        title: "Migrações versionadas",
        body:
          "Cada alteração de schema é um ficheiro ordenado e reversível, aplicado por ferramenta — não por SQL manual em produção. Prisma e Drizzle fazem isto; escolhe um e lê o SQL que gera.",
        resources: ["prisma", "drizzle-orm"],
      },
      {
        title: "Testa contra a base real",
        body:
          "SQLite em memória esconde diferenças de Postgres. Usa Docker ou Testcontainers para subir a mesma versão que usas em produção e limpar entre testes.",
        resources: ["docker", "testcontainers", "supabase"],
      },
    ],
  },
  {
    slug: "claude-code-e-codex",
    title: "Claude Code e Codex: escolher, configurar, verificar",
    kicker: "Agentes",
    summary:
      "Dois agentes de terminal com filosofias diferentes. Como dar contexto, limitar permissões e medir se o resultado presta.",
    level: "intermédio",
    minutes: 60,
    audience: "Quem já usa IA no editor e quer passar a agentes que correm comandos e editam ficheiros.",
    outcome:
      "Um agente configurado com regras do projeto, permissões mínimas e uma checklist de revisão.",
    interests: ["ai", "frontend", "backend"],
    steps: [
      {
        title: "Escolhe um e aprende os limites",
        body:
          "Claude Code e Codex CLI trabalham por passos e pedem aprovação. OpenCode e Aider são alternativas abertas. Instala um, corre numa pasta descartável e observa o que ele lê antes de confiar.",
        resources: ["claude-code", "codex-cli", "opencode", "aider"],
      },
      {
        title: "Contexto escrito, não colado",
        body:
          "Um AGENTS.md ou CLAUDE.md com comandos de teste, convenções e proibições vale mais do que um prompt enorme. Mantém-no curto: contexto permanente é pago em todas as mensagens.",
        resources: ["codex-agents-md-guide", "claude-code-subagents", "context7"],
      },
      {
        title: "Permissões mínimas",
        body:
          "Começa em modo de aprovação por passo. Permite leitura do repositório, mas confirma escritas, comandos de rede e instalações. Um agente com acesso total e sem revisão é um risco operacional.",
        resources: ["claude-code", "codex-cli"],
      },
      {
        title: "Define o que conta como feito",
        body:
          "Antes de pedir a alteração, escreve o critério: teste que passa, comportamento observável, ficheiros que não podem mudar. Pede o diff e corre tu os testes; a resposta do agente não é prova.",
        resources: ["claude-code", "vitest", "playwright"],
      },
    ],
  },
  {
    slug: "mcp-em-pratica",
    title: "MCP em prática: dar ferramentas ao agente",
    kicker: "Agentes",
    summary:
      "O protocolo que liga agentes a browsers, repositórios e documentação. Como escolher servidores, testar permissões e evitar contexto envenenado.",
    level: "intermédio",
    minutes: 55,
    audience: "Quem já usa um agente e quer que ele consulte fontes reais em vez de adivinhar.",
    outcome:
      "Dois servidores MCP ativos com permissões justificadas e um teste de que o agente usa a ferramenta certa.",
    interests: ["ai", "backend"],
    steps: [
      {
        title: "Um servidor, uma permissão",
        body:
          "Cada servidor MCP acrescenta ferramentas e superfície de risco. Começa por um: documentação versionada com Context7 ou um browser real com Playwright. Lê o que o servidor expõe antes de ativar.",
        resources: ["mcp-servers", "context7", "playwright-mcp"],
      },
      {
        title: "Fonte oficial ou não conta",
        body:
          "O registo oficial e a lista mantida pela comunidade ajudam a descobrir, mas a decisão é o repositório: autor, licença, issues abertas e última publicação. Um MCP abandonado é pior do que nenhum.",
        resources: ["mcp-registry", "awesome-mcp-servers", "github-mcp-server"],
      },
      {
        title: "Permissões de leitura primeiro",
        body:
          "Prefere servidores que leem (issues, docs, páginas) a servidores que escrevem. Se precisares de escrita, usa um token com o menor escopo possível e revoga-o no fim do trabalho.",
        resources: ["github-mcp-server", "chrome-devtools-mcp"],
      },
      {
        title: "Prova que a ferramenta foi usada",
        body:
          "Pede uma resposta que só é possível com a ferramenta — uma captura de rede, uma issue real — e confirma a origem. Se o agente responde sem chamar o servidor, o diagnóstico é contexto insuficiente, não permissão extra.",
        resources: ["playwright-mcp", "chrome-devtools-mcp"],
      },
    ],
  },
  {
    slug: "testar-e-depurar",
    title: "Testar e depurar sem adivinhar",
    kicker: "Qualidade",
    summary:
      "Um teste que falha vale mais do que três que passam por acaso. Do teste de unidade ao browser real, com diagnóstico pelo DevTools.",
    level: "intermédio",
    minutes: 65,
    audience: "Quem já entrega código mas corrige bugs por tentativa e erro.",
    outcome:
      "Uma suite mínima com unidade, integração e browser, e um método para isolar falhas em minutos.",
    interests: ["frontend", "backend"],
    steps: [
      {
        title: "Escreve o teste que falha",
        body:
          "Antes de corrigir, reproduz. Um teste que falha pelo motivo certo prova que entendeste o bug; um que passa logo à primeira pode estar a testar outra coisa.",
        resources: ["vitest", "playwright"],
      },
      {
        title: "Unidade para lógica, browser para integração",
        body:
          "Testa funções puras sem DOM e fluxos completos com Playwright. Evita mocks de tudo: quanto mais real a fronteira, mais confiança o teste dá — e mais lento fica.",
        resources: ["vitest", "playwright", "testcontainers"],
      },
      {
        title: "DevTools é o depurador",
        body:
          "Pausa no código, inspeciona rede e vê o erro de consola antes de alterar linhas. React Developer Tools mostra que componente re-renderizou e porquê; Chrome DevTools MCP dá o mesmo ao agente.",
        resources: ["react-developer-tools", "chrome-devtools-mcp"],
      },
      {
        title: "Carga antes de users",
        body:
          "Um teste k6 com 20 utilizadores virtuais revela gargalos que um clique não mostra. Mede latência p95, não média, e compara com um baseline guardado.",
        resources: ["k6", "playwright"],
      },
    ],
  },
  {
    slug: "liquid-glass-e-3d",
    title: "Liquid Glass, animação e 3D com critério",
    kicker: "Design",
    summary:
      "Profundidade real não é mais gradientes: é camadas, refração, movimento com propósito e custo gráfico medido.",
    level: "avançado",
    minutes: 75,
    audience: "Frontend que já domina CSS e quer interfaces com material e movimento próprios.",
    outcome:
      "Um componente com vidro legível, um efeito 3D leve e um fallback para movimento reduzido.",
    interests: ["design", "frontend"],
    steps: [
      {
        title: "Vidro precisa de conteúdo por baixo",
        body:
          "backdrop-filter sem algo atrás é cinzento. Constrói a camada de fundo primeiro, depois a borda cromática, depois o reflexo. Verifica contraste do texto sobre três fundos diferentes.",
        resources: ["css-liquid-glass", "liquidglass-dev", "mdn-backdrop-filter"],
      },
      {
        title: "Movimento com física, não com decoração",
        body:
          "Usa spring para entradas e transições de layout; evita animar propriedades que forçam layout. Motion e Motion Primitives dão padrões acessíveis; React Bits serve para estudo, não para copiar tudo.",
        resources: ["motion", "motion-primitives", "react-bits"],
      },
      {
        title: "3D só quando acrescenta informação",
        body:
          "Three.js puro dá controlo; React Three Fiber integra a cena no React. Um objeto com parallax e luz já comunica profundidade. Limita DPR, pausa fora do ecrã e oferece imagem estática em movimento reduzido.",
        resources: ["three-js", "react-three-fiber", "spline"],
      },
      {
        title: "Mede o custo antes de celebrar",
        body:
          "Compara Lighthouse com e sem o efeito, e observa TBT e memória. Um shader bonito que bloqueia a thread principal é um bug. GSAP ajuda em timelines, mas não resolve pintura pesada.",
        resources: ["gsap", "playwright"],
      },
    ],
  },
  {
    slug: "publicar-projetos",
    title: "Publicar um projeto sem surpresas",
    kicker: "Produção",
    summary:
      "Do build local ao URL público: variáveis de ambiente, domínio, logs, rollback e o que verificar antes de mostrar a alguém.",
    level: "intermédio",
    minutes: 55,
    audience: "Quem tem uma aplicação a funcionar localmente e precisa de a expor.",
    outcome: "Um deploy reproduzível, com preview, domínio, monitorização básica e rollback testado.",
    interests: ["frontend", "backend"],
    steps: [
      {
        title: "Build de produção é outro programa",
        body:
          "Corre o build e o start de produção localmente antes de publicar. Muitos erros só aparecem com NODE_ENV=production, minificação e variáveis ausentes.",
        resources: ["next-js", "vercel"],
      },
      {
        title: "Segredos no painel, nunca no repositório",
        body:
          "Configura variáveis no alojamento e mantém .env.local fora do Git. Um deploy que falha por falta de chave é melhor do que uma chave commitada e válida para sempre.",
        resources: ["vercel", "netlify", "gitleaks"],
      },
      {
        title: "Preview antes de produção",
        body:
          "Usa o URL de preview de cada branch para testar. Só promove depois de passar os testes e uma verificação manual dos fluxos principais — login, formulário, pagamento se existir.",
        resources: ["vercel", "netlify", "cloudflare-workers"],
      },
      {
        title: "Observa e sabe voltar atrás",
        body:
          "Lê logs no primeiro dia. Define um rollback: redeploy da versão anterior ou imagem Docker anterior. GitHub Actions pode automatizar o deploy, mas o botão de reverter tem de ser conhecido.",
        resources: ["github-actions", "docker", "coolify"],
      },
    ],
  },
  {
    slug: "video-motion",
    title: "Vídeo e motion graphics sem começar pelo software errado",
    kicker: "Vídeo",
    summary:
      "Guião, captura, edição, animação e exportação. Cada ferramenta entra quando resolve uma parte concreta do fluxo.",
    level: "iniciado",
    minutes: 60,
    audience: "Quem quer fazer um vídeo curto ou animar uma marca sem comprar uma suite inteira.",
    outcome: "Um vídeo exportado num preset adequado, com legendas e uma versão estática para partilha.",
    interests: ["design", "video", "motion"],
    steps: [
      {
        title: "Escreve antes de gravar",
        body:
          "Um guião de 60 segundos poupa horas de edição. Define a mensagem, o plano de cada cena e o que o espectador deve fazer no fim.",
        resources: ["davinci-resolve", "obs-studio"],
      },
      {
        title: "Edição e cor no mesmo lugar",
        body:
          "DaVinci Resolve cobre edição, cor e áudio na versão gratuita. Corta primeiro, depois corrige a cor, por fim mistura o som. Não faças as três coisas ao mesmo tempo.",
        resources: ["davinci-resolve", "audacity", "ffmpeg"],
      },
      {
        title: "Movimento programático quando é repetível",
        body:
          "Remotion e Motion Canvas tratam o vídeo como código: útil para templates, legendas e variações. Para uma peça única, um editor visual é mais rápido.",
        resources: ["remotion", "motion-canvas", "adobe-after-effects"],
      },
      {
        title: "Exporta para o destino real",
        body:
          "Um master em alta qualidade e um ficheiro leve para a web não são o mesmo export. Verifica legendas, duração e áudio antes de publicar.",
        resources: ["ffmpeg", "descript"],
      },
    ],
  },
  {
    slug: "creative-coding-shaders",
    title: "Creative coding: do canvas ao shader",
    kicker: "Creative coding",
    summary:
      "Desenho generativo, partículas, física e shaders com uma progressão que mantém o browser responsivo.",
    level: "intermédio",
    minutes: 70,
    audience: "Quem já programa e quer usar código para criar imagem e movimento.",
    outcome: "Uma cena interativa com controlos, limite de DPR e fallback estático.",
    interests: ["design", "creative-coding", "frontend"],
    steps: [
      {
        title: "Começa em 2D",
        body:
          "p5.js e PixiJS dão feedback imediato sem a complexidade de uma cena 3D. Desenha formas, reage ao ponteiro e mede o frame time antes de acrescentar camadas.",
        resources: ["p5-js", "pixijs", "motion"],
      },
      {
        title: "Profundidade com propósito",
        body:
          "Three.js organiza cena, câmara e materiais. Um plano com parallax já comunica profundidade; não precisas de um modelo detalhado para provar a ideia.",
        resources: ["three-js", "gsap"],
      },
      {
        title: "Shaders são matemática por pixel",
        body:
          "The Book of Shaders ensina o fragment shader por partes. ShaderToy é um laboratório, não uma biblioteca: estuda a técnica e reescreve-a no teu contexto.",
        resources: ["the-book-of-shaders", "shadertoy", "shadergradient"],
      },
      {
        title: "Orçamento gráfico",
        body:
          "Limita DPR, pausa fora do ecrã, reduz partículas em mobile e oferece uma imagem estática. Um efeito que aquece o portátil não é um bom efeito.",
        resources: ["three-js", "playwright"],
      },
    ],
  },
  {
    slug: "automacao-local",
    title: "Automatizar tarefas sem ficar refém de um serviço",
    kicker: "Automação",
    summary:
      "Fluxos locais e integrações: começa manual, mede o que falha e só depois automatiza.",
    level: "iniciado",
    minutes: 45,
    audience: "Quem repete tarefas entre aplicações e quer reduzir trabalho manual com controlo dos dados.",
    outcome: "Um fluxo documentado, com logs, uma falha tratada e uma alternativa manual.",
    interests: ["automation", "productivity", "backend"],
    steps: [
      {
        title: "Faz o fluxo à mão uma vez",
        body:
          "Escreve os passos, as entradas e o resultado esperado. Uma automação sem este mapa esconde erros em vez de os resolver.",
        resources: ["n8n", "zapier"],
      },
      {
        title: "Escolhe onde os dados podem viver",
        body:
          "n8n pode correr na tua máquina; Zapier é gerido. A decisão é sobre dados e manutenção, não apenas sobre o número de conectores.",
        resources: ["n8n", "zapier", "node-js"],
      },
      {
        title: "Automatiza o mundo físico com cuidado",
        body:
          "Home Assistant corre localmente e integra dispositivos. Testa as automações com uma condição de falha e mantém um controlo manual.",
        resources: ["home-assistant", "raycast"],
      },
      {
        title: "Observa antes de confiar",
        body:
          "Regista cada execução, o que entrou e o que falhou. Um fluxo sem histórico é uma caixa negra; define uma notificação para a falha e um procedimento manual de recurso.",
        resources: ["n8n", "node-js", "home-assistant"],
      },
    ],
  },
];

export const TRAIL_BY_SLUG = new Map(TRAILS.map((t) => [t.slug, t]));

export function trailsFor(interest: string): Trail[] {
  return TRAILS.filter((t) => t.interests.includes(interest));
}
