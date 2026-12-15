/**
 * Editorial collections: named answers to a real question ("what do I install
 * first?", "what runs on a 2015 laptop?"), not popularity rankings.
 *
 * Every slug is verified against the catalogue by tests/collections.test.ts.
 * A pick earns its place by fitting the collection's criterion; the reason says
 * why, and the resource page still shows price, licence and platforms.
 */

export type CollectionPick = {
  slug: string;
  reason: string;
};

export type Collection = {
  id: string;
  title: string;
  kicker: string;
  intro: string;
  criteria: string;
  picks: CollectionPick[];
};

export const COLLECTIONS: Collection[] = [
  {
    id: "backend-dados",
    title: "Backend, dados e implantação",
    kicker: "Sistemas",
    intro:
      "O caminho de uma API até à produção, com peças que continuam utilizáveis se mudares de fornecedor.",
    criteria:
      "Resolve uma etapa real do backend (modelação, API, cache, deploy), tem documentação primária e não exige um serviço proprietário para funcionar.",
    picks: [
      { slug: "postgresql", reason: "O denominador comum dos serviços geridos: aprender SQL aqui transfere-se para quase qualquer alojamento." },
      { slug: "fastapi", reason: "Uma API Python com validação e OpenAPI gerados a partir dos tipos, sem framework pesado." },
      { slug: "prisma", reason: "Schema declarativo e migrações versionadas para quem quer tipos sem escrever SQL à mão em cada consulta." },
      { slug: "valkey", reason: "Cache e filas com licença BSD, quando o Redis oficial não é a opção mais simples para o projeto." },
      { slug: "coolify", reason: "Deploy próprio com interface, para manter a aplicação e os dados fora de uma plataforma fechada." },
    ],
  },
  {
    id: "creative-coding",
    title: "Creative coding e movimento",
    kicker: "Interfaces vivas",
    intro:
      "Bibliotecas para construir movimento e 3D de raiz, não apenas aplicar uma animação pronta.",
    criteria:
      "Uma API documentada, utilização real em produção e liberdade suficiente para o resultado não parecer um template; a licença e o custo estão na ficha.",
    picks: [
      { slug: "three-js", reason: "A base WebGL mais usada para cenas 3D no browser, com exemplos e documentação que sobrevivem a versões." },
      { slug: "motion", reason: "Animações React com layout, gestos e reduced motion tratados como parte da API." },
      { slug: "gsap", reason: "Timelines e ScrollTrigger para coreografia complexa; o núcleo é gratuito e os plugins pagos estão declarados." },
      { slug: "pixijs", reason: "Renderização 2D acelerada por GPU para partículas, jogos e visualizações com muitos objetos." },
      { slug: "spline", reason: "Prototipar cenas 3D e levá-las para a web sem montar um pipeline completo de modelação." },
    ],
  },
  {
    id: "ia-local",
    title: "IA local e agentes transparentes",
    kicker: "Controlo",
    intro:
      "Ferramentas em que consegues ver o modelo, o custo e o que é enviado — em vez de uma caixa negra.",
    criteria:
      "O código ou o modelo pode ser inspecionado, a configuração é explícita e o custo por pedido não fica escondido atrás de um plano.",
    picks: [
      { slug: "ollama", reason: "Corre modelos abertos localmente e expõe uma API compatível, sem enviar prompts para fora." },
      { slug: "opencode", reason: "Agente de terminal open source e agnóstico ao fornecedor, para quem quer ler e alterar o comportamento." },
      { slug: "aider", reason: "Edita código com commits Git automáticos, o que torna cada alteração do agente reversível." },
      { slug: "cline", reason: "Agente no VS Code com aprovação humana por passo, em vez de execução silenciosa." },
      { slug: "continue", reason: "Assistente open source que aceita modelos locais ou APIs à escolha, sem prender o fluxo a um fornecedor." },
    ],
  },
  {
    id: "seguranca-qualidade",
    title: "Segurança e qualidade no dia a dia",
    kicker: "Confiança",
    intro:
      "Verificações que apanham segredos, más práticas e regressões antes de chegarem ao utilizador.",
    criteria:
      "Corre localmente ou em CI, produz uma saída acionável e não exige enviar o código para um serviço para dar o primeiro resultado.",
    picks: [
      { slug: "gitleaks", reason: "Deteta segredos commitados antes de se tornarem um incidente; a regra mais barata de segurança que existe." },
      { slug: "semgrep", reason: "Análise estática com regras legíveis, para apanhar padrões perigosos sem comprar uma plataforma." },
      { slug: "playwright", reason: "Testa o comportamento real em três motores e deixa um trace quando falha, em vez de confiar só em unit tests." },
      { slug: "vitest", reason: "Feedback rápido sobre lógica isolada, com a mesma API que a maioria dos projetos JavaScript já conhece." },
      { slug: "eslint", reason: "Regras partilhadas pela equipa para erros que o compilador não vê, incluindo acessibilidade em JSX." },
    ],
  },
  {
    id: "indispensaveis",
    title: "Ferramentas indispensáveis para programadores",
    kicker: "Base",
    intro:
      "Se tivesses de reinstalar o ambiente amanhã, começavas por aqui. Nenhuma destas escolhas depende de moda.",
    criteria:
      "Uso diário em quase todos os projetos, documentação oficial sólida e caminho de saída claro (open source ou formato aberto).",
    picks: [
      { slug: "git", reason: "O histórico é a rede de segurança de todo o trabalho; sem Git, cada alteração é irreversível." },
      { slug: "visual-studio-code", reason: "O ecossistema de extensões mais amplo e o ponto de entrada para depurar quase qualquer linguagem." },
      { slug: "docker", reason: "Isola serviços e versões para que “funciona na minha máquina” deixe de ser uma desculpa." },
      { slug: "github-cli", reason: "Issues, pull requests e ações sem sair do terminal, com autenticação gerida pelo sistema." },
      { slug: "postgresql", reason: "SQL relacional sério, open source e o padrão que a maior parte dos serviços geridos imita." },
    ],
  },
  {
    id: "gratuitas",
    title: "Melhores ferramentas gratuitas",
    kicker: "Orçamento zero",
    intro:
      "Gratuito de verdade: sem cartão, sem limite de dias e sem função essencial atrás de um plano pago.",
    criteria:
      "Licença ou plano gratuito utilizável num projeto real, com limites declarados e sem obrigação de pagar para exportar.",
    picks: [
      { slug: "vscodium", reason: "O mesmo editor sem telemetria nem componentes proprietários; serve para aprender e para trabalhar." },
      { slug: "sqlite", reason: "Uma base de dados completa num ficheiro, sem servidor e sem conta — ideal para aprender SQL." },
      { slug: "playwright", reason: "Testes em três motores de browser, open source e mantidos pela Microsoft." },
      { slug: "penpot", reason: "Design de interfaces no browser, open source e com ficheiros que podes levar contigo." },
      { slug: "coolify", reason: "Alojamento próprio com interface, para quem quer deploy sem pagar por servidor gerido." },
    ],
  },
  {
    id: "skills",
    title: "Melhores skills para agentes",
    kicker: "Agentes",
    intro:
      "Cada skill ocupa contexto permanente. Estas quatro mudam decisões observáveis em vez de acrescentar vocabulário.",
    criteria:
      "Autor identificável, licença visível, instruções curtas e um resultado que consegues verificar numa conversa ou num comando.",
    picks: [
      { slug: "impeccable", reason: "Vocabulário e crítica de design com comandos concretos, em vez de regras genéricas sobre “ser bonito”." },
      { slug: "agent-skills", reason: "O formato aberto que permite escrever e partilhar as tuas próprias skills sem depender de um fornecedor." },
      { slug: "superpowers", reason: "Um conjunto com método de planeamento e verificação; escolhe as peças que usas, não o pacote inteiro." },
      { slug: "verification-before-completion-superpowers", reason: "Obriga o agente a provar o que afirma com saída de comandos antes de dizer que terminou." },
    ],
  },
  {
    id: "mcp",
    title: "Melhores servidores MCP",
    kicker: "Contexto real",
    intro:
      "MCP resolve o problema de o agente adivinhar. Estes servidores dão-lhe fontes verificáveis com o menor privilégio possível.",
    criteria:
      "Mantido por quem controla a fonte, permissões claras e utilidade que se prova numa resposta, não numa lista de funcionalidades.",
    picks: [
      { slug: "context7", reason: "Documentação versionada de bibliotecas: reduz APIs inventadas sem prender o agente a uma versão antiga." },
      { slug: "playwright-mcp", reason: "Um browser real com árvore de acessibilidade, em vez de HTML adivinhado a partir de um URL." },
      { slug: "github-mcp-server", reason: "Issues, pull requests e código no contexto do agente, com o token e os escopos que escolheres." },
      { slug: "chrome-devtools-mcp", reason: "Consola, rede e performance observáveis pelo agente, útil para depurar em vez de imaginar." },
    ],
  },
  {
    id: "vscode",
    title: "Melhores extensões para VS Code",
    kicker: "Editor",
    intro:
      "Poucas extensões, escolhidas por resolverem um problema recorrente sem duplicar funções que o editor já tem.",
    criteria:
      "Manutenção ativa, autor reconhecível e ganho diário; nenhuma extensão só para mudar cores ou replicar o Git.",
    picks: [
      { slug: "gitlens", reason: "Mostra quem alterou cada linha e porquê, sem sair do ficheiro; a versão gratuita cobre o essencial." },
      { slug: "error-lens", reason: "Erros e avisos junto à linha certa, o que encurta o ciclo entre escrever e corrigir." },
      { slug: "docker-vs-code", reason: "Gerir contentores e imagens no editor evita alternar entre terminal e interface gráfica." },
      { slug: "tailwind-css-intellisense", reason: "Autocompletar e pré-visualizar classes reduz tentativa e erro em projetos Tailwind." },
      { slug: "vitest-vs-code", reason: "Corre e depura testes no editor, com o resultado ligado ao ficheiro e à linha." },
    ],
  },
  {
    id: "open-source",
    title: "Melhores alternativas open source",
    kicker: "Sem lock-in",
    intro:
      "Substitutos reais a ferramentas proprietárias, com licença visível e comunidade que não depende de uma só empresa.",
    criteria:
      "Licença OSI, formato de ficheiro aberto ou exportável e atividade recente no repositório.",
    picks: [
      { slug: "vscodium", reason: "Alternativa ao VS Code sem telemetria; as extensões do marketplace oficial continuam a funcionar." },
      { slug: "penpot", reason: "Alternativa ao Figma com ficheiros abertos e alojamento próprio possível." },
      { slug: "excalidraw", reason: "Diagramas rápidos com exportação aberta; substitui quadros brancos pagos para o essencial." },
      { slug: "opencode", reason: "Agente de código open source, para quem quer inspecionar e alterar o comportamento." },
      { slug: "coolify", reason: "Alternativa self-hosted a plataformas de deploy, sem prender a aplicação a um fornecedor." },
    ],
  },
  {
    id: "design",
    title: "Melhores ferramentas de design",
    kicker: "Interfaces",
    intro:
      "Ferramentas para decidir, não para decorar: cor com função, movimento com física e protótipos que se testam.",
    criteria:
      "Resolve uma decisão de design concreta (paleta, ícone, movimento, protótipo) e não exige um curso para começar.",
    picks: [
      { slug: "figma", reason: "O denominador comum para colaborar com designers; o plano gratuito chega para projetos pessoais." },
      { slug: "penpot", reason: "A opção open source quando precisas de liberdade de ficheiro e alojamento." },
      { slug: "radix-colors", reason: "Paletas com passos semânticos e contraste pensado, em vez de cores escolhidas a olho." },
      { slug: "motion-primitives", reason: "Padrões de animação acessíveis em React que podes ler e adaptar, não uma caixa negra." },
      { slug: "spline", reason: "Cenas 3D no browser para prototipar profundidade sem montar um pipeline de modelação." },
    ],
  },
  {
    id: "modestos",
    title: "Melhores ferramentas para computadores modestos",
    kicker: "Poucos recursos",
    intro:
      "Escolhas que continuam utilizáveis com 8 GB de RAM e gráficos integrados. O critério é consumo, não popularidade.",
    criteria:
      "Arranque rápido, binário nativo ou interface leve, e nenhuma dependência de GPU dedicada para o fluxo principal.",
    picks: [
      { slug: "zed", reason: "Editor nativo em Rust, com arranque e edição rápidos; funções de IA são opcionais." },
      { slug: "helix", reason: "Editor modal com LSP incluído e sem plugins obrigatórios para trabalhar." },
      { slug: "alacritty", reason: "Terminal acelerado por GPU com consumo baixo e configuração simples." },
      { slug: "sqlite", reason: "Base de dados sem processo servidor — zero memória em repouso para projetos pequenos." },
      { slug: "sublime-text", reason: "Editor leve e estável há mais de uma década; a licença é paga, mas o trial não expira." },
    ],
  },
  {
    id: "iniciantes",
    title: "Melhores ferramentas para iniciantes",
    kicker: "Primeiros passos",
    intro:
      "Aprender a programar é mais fácil quando a ferramenta não esconde o erro nem exige configuração antes do primeiro resultado.",
    criteria:
      "Explica o erro em linguagem compreensível, não exige cartão e permite aprender sem instalar um ecossistema inteiro.",
    picks: [
      { slug: "freecodecamp", reason: "Currículo prático e gratuito, com exercícios corrigidos no browser." },
      { slug: "mdn-learn", reason: "A referência oficial da web explicada para quem começa, sem atalhos que criam maus hábitos." },
      { slug: "exercism", reason: "Exercícios com revisão humana opcional e feedback sobre o código, não só sobre o resultado." },
      { slug: "roadmap-sh", reason: "Mapas visuais de percursos para perceber o que vem a seguir sem comprar um curso." },
      { slug: "github-desktop", reason: "Git com interface gráfica para os primeiros commits, sem decorar comandos antes de entender o conceito." },
    ],
  },
];

export const COLLECTION_BY_ID = new Map(COLLECTIONS.map((collection) => [collection.id, collection]));
