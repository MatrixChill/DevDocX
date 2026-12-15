/**
 * Practical passport for priority resources: what it is, when to use it, when
 * not to, limits and the first step. Only resources that appear in the
 * homepage, the design area or the project plans get an entry, so the text can
 * stay specific instead of generic.
 *
 * Statements here are editorial and derived from the catalogue record; they are
 * not benchmarks and do not promise compatibility.
 */

export type PassportEntry = {
  what: { pt: string; en: string };
  use: { pt: string; en: string };
  when: { pt: string; en: string };
  whenNot: { pt: string; en: string };
  difficulty: { pt: string; en: string };
  requirements: { pt: string; en: string };
  limits: { pt: string; en: string };
  example: { pt: string; en: string };
  alternatives: string[];
  firstStep: { pt: string; en: string };
};

export const PASSPORTS: Record<string, PassportEntry> = {
  "next-js": {
    what: { pt: "Framework React com rotas por ficheiros, rendering no servidor e build de produção.", en: "React framework with file-based routes, server rendering and a production build." },
    use: { pt: "Sites e aplicações web em que o conteúdo e a interação vivem no mesmo projeto.", en: "Sites and web apps where content and interaction live in the same project." },
    when: { pt: "Precisas de rotas, dados no servidor e uma build que corre em qualquer alojamento Node.", en: "You need routes, server data and a build that runs on any Node host." },
    whenNot: { pt: "Um site de três páginas estáticas ou um protótipo de um ecrã: o custo de configurar é maior do que o ganho.", en: "A three-page static site or a one-screen prototype: setup costs more than it gives." },
    difficulty: { pt: "Intermédio: exige saber React antes.", en: "Intermediate: requires React first." },
    requirements: { pt: "Node.js instalado e noções de componentes e estado.", en: "Node.js installed and familiarity with components and state." },
    limits: { pt: "O rendering no servidor não substitui autorização por pedido. Versões novas mudam convenções: segue a documentação da versão instalada.", en: "Server rendering does not replace per-request authorisation. New versions change conventions: follow the docs for the version you installed." },
    example: { pt: "Uma página de documentação com pesquisa e uma área privada que lê dados do servidor.", en: "A documentation page with search and a private area that reads server data." },
    alternatives: ["astro", "sveltekit", "vite"],
    firstStep: { pt: "Cria o projeto, abre a página inicial e confirma que a build de produção passa antes de acrescentar páginas.", en: "Create the project, open the home page and confirm the production build passes before adding pages." },
  },
  react: {
    what: { pt: "Biblioteca para construir interfaces a partir de componentes e estado.", en: "Library for building interfaces from components and state." },
    use: { pt: "Interfaces com muita interação: painéis, editores, listas que mudam.", en: "Highly interactive interfaces: panels, editors, changing lists." },
    when: { pt: "O estado da interface muda com frequência e é partilhado por vários componentes.", en: "Interface state changes often and is shared by several components." },
    whenNot: { pt: "Páginas sobretudo de texto: HTML e CSS resolvem com menos JavaScript enviado.", en: "Mostly text pages: HTML and CSS do it with less JavaScript shipped." },
    difficulty: { pt: "Iniciação a intermédio, com JavaScript moderno.", en: "Beginner to intermediate, with modern JavaScript." },
    requirements: { pt: "JavaScript, funções, arrays e noções de módulos.", en: "JavaScript, functions, arrays and modules." },
    limits: { pt: "Não decide rendering, rotas nem dados: isso vem do framework que o usa.", en: "It does not decide rendering, routes or data: the framework around it does." },
    example: { pt: "Um painel com filtros que atualizam uma lista sem recarregar a página.", en: "A dashboard where filters update a list without reloading the page." },
    alternatives: ["svelte", "vue-3", "solidjs"],
    firstStep: { pt: "Escreve um componente que recebe dados e devolve markup; só depois acrescenta estado.", en: "Write a component that receives data and returns markup; add state only after." },
  },
  "tailwind-css": {
    what: { pt: "Conjunto de classes utilitárias para escrever estilo diretamente no markup.", en: "Utility classes for writing styles directly in the markup." },
    use: { pt: "Interfaces com design tokens e variações de estado frequentes.", en: "Interfaces with design tokens and frequent state variants." },
    when: { pt: "Queres consistência sem inventar nomes de classes para cada componente.", en: "You want consistency without inventing class names for each component." },
    whenNot: { pt: "Conteúdo editorial longo, onde CSS semântico por artigo é mais fácil de manter.", en: "Long editorial content, where per-article semantic CSS is easier to maintain." },
    difficulty: { pt: "Iniciação: exige saber CSS.", en: "Beginner: requires CSS knowledge." },
    requirements: { pt: "Um sistema de design com cores, espaçamento e tipografia decididos.", en: "A design system with colours, spacing and typography decided." },
    limits: { pt: "Não substitui acessibilidade nem contraste: classes utilitárias escondem más decisões de design.", en: "It does not replace accessibility or contrast: utilities hide bad design decisions." },
    example: { pt: "Um botão com três estados e um foco visível, definido no próprio componente.", en: "A button with three states and visible focus, defined in the component itself." },
    alternatives: ["unocss", "daisyui", "flowbite"],
    firstStep: { pt: "Define tokens de cor e espaçamento antes de escrever componentes.", en: "Define colour and spacing tokens before writing components." },
  },
  "shadcn-ui": {
    what: { pt: "Coleção de componentes copiados para o repositório, construídos sobre Radix.", en: "Components copied into your repository, built on Radix." },
    use: { pt: "Formulários, diálogos, menus e tabelas com comportamento acessível.", en: "Forms, dialogs, menus and tables with accessible behaviour." },
    when: { pt: "Queres controlar o código do componente em vez de depender de uma biblioteca fechada.", en: "You want to own the component code instead of depending on a closed library." },
    whenNot: { pt: "Precisas de atualizações automáticas de segurança de todos os componentes sem rever o teu código.", en: "You need automatic security updates for every component without reviewing your code." },
    difficulty: { pt: "Intermédio: componentes chegam como código para ler e manter.", en: "Intermediate: components arrive as code you read and maintain." },
    requirements: { pt: "React, Tailwind e um projeto onde o código possa ser alterado.", en: "React, Tailwind and a project where the code can change." },
    limits: { pt: "As primitivas Radix cobrem comportamento, não o teu desenho. Testa teclado em cada componente que copias.", en: "Radix primitives cover behaviour, not your design. Test the keyboard in every component you copy." },
    example: { pt: "Um diálogo de confirmação com foco preso e Escape a fechar.", en: "A confirmation dialog with trapped focus and Escape to close." },
    alternatives: ["radix-primitives", "base-ui", "ark-ui"],
    firstStep: { pt: "Copia um único componente e testa-o com Tab antes de copiar mais.", en: "Copy one component and test it with Tab before copying more." },
  },
  figma: {
    what: { pt: "Editor de design colaborativo com componentes, variáveis e protótipos.", en: "Collaborative design editor with components, variables and prototypes." },
    use: { pt: "Desenhar fluxos e estados antes de escrever código, com revisão da equipa.", en: "Design flows and states before writing code, with team review." },
    when: { pt: "Há mais do que uma pessoa a decidir a interface ou há estados complexos.", en: "More than one person decides the interface, or the states are complex." },
    whenNot: { pt: "Um ajuste de espaçamento que se resolve em CSS em dois minutos.", en: "A spacing adjustment that takes two minutes in CSS." },
    difficulty: { pt: "Iniciação para desenhar; intermédio para bibliotecas de componentes.", en: "Beginner to draw; intermediate for component libraries." },
    requirements: { pt: "Conta no serviço; o plano gratuito tem limites de ficheiros e histórico.", en: "An account; the free plan has file and history limits." },
    limits: { pt: "O protótipo não prova desempenho nem acessibilidade reais. Verifica o plano gratuito antes de depender dele.", en: "The prototype proves neither real performance nor accessibility. Check the free plan before depending on it." },
    example: { pt: "Três ecrãs de um fluxo de registo, com erro e estado vazio desenhados.", en: "Three screens of a sign-up flow, with error and empty states drawn." },
    alternatives: ["penpot", "canva"],
    firstStep: { pt: "Desenha o ecrã principal em tons de cinzento antes de escolher cor.", en: "Draw the main screen in greys before choosing colour." },
  },
  blender: {
    what: { pt: "Suite 3D completa: modelação, animação, rendering e edição de vídeo.", en: "Complete 3D suite: modelling, animation, rendering and video editing." },
    use: { pt: "Modelos e animações para jogos, vídeo ou visualizações.", en: "Models and animations for games, video or visualisations." },
    when: { pt: "Precisas de geometria ou animação 3D e queres evitar licenças pagas.", en: "You need 3D geometry or animation and want to avoid paid licences." },
    whenNot: { pt: "Um ícone ou uma ilustração 2D: uma ferramenta vetorial é mais rápida.", en: "An icon or 2D illustration: a vector tool is faster." },
    difficulty: { pt: "Avançado para animação; iniciação para ver e exportar modelos.", en: "Advanced for animation; beginner for viewing and exporting models." },
    requirements: { pt: "Um computador com placa gráfica razoável para rendering e simulação.", en: "A machine with a reasonable GPU for rendering and simulation." },
    limits: { pt: "O rendering depende do hardware e pode demorar horas. Exporta para o formato do teu motor e confirma a escala.", en: "Rendering depends on hardware and can take hours. Export to your engine's format and confirm the scale." },
    example: { pt: "Um objeto simples com uma animação de rotação exportado em glTF.", en: "A simple object with a rotation animation exported as glTF." },
    alternatives: ["spline", "blockbench"],
    firstStep: { pt: "Exporta um cubo em glTF e abre-o no teu motor antes de modelar algo complexo.", en: "Export a cube as glTF and open it in your engine before modelling something complex." },
  },
  godot: {
    what: { pt: "Motor de jogos 2D e 3D, gratuito, com editor próprio e GDScript.", en: "Free 2D and 3D game engine with its own editor and GDScript." },
    use: { pt: "Jogos indie, protótipos e projetos que exportam para desktop e web.", en: "Indie games, prototypes and projects that export to desktop and web." },
    when: { pt: "Queres um motor leve, sem royalties, com exportação para vários sistemas.", en: "You want a light engine, with no royalties, exporting to several systems." },
    whenNot: { pt: "Precisas de um ecossistema grande de assets pagos ou suporte oficial para consolas.", en: "You need a large paid-asset ecosystem or official console support." },
    difficulty: { pt: "Intermédio: GDScript é acessível, mas o ciclo de jogo exige prática.", en: "Intermediate: GDScript is approachable, but the game loop takes practice." },
    requirements: { pt: "Noções de lógica e de coordenadas; arte e som não vêm incluídos.", en: "Logic and coordinate basics; art and sound are not included." },
    limits: { pt: "A exportação web tem custos de tamanho e de compatibilidade. Testa o build fora do editor.", en: "Web export has size and compatibility costs. Test the build outside the editor." },
    example: { pt: "Um personagem que anda, colide com paredes e reinicia o nível.", en: "A character that moves, collides with walls and restarts the level." },
    alternatives: ["unity", "bevy", "defold"],
    firstStep: { pt: "Faz um protótipo de um ecrã com movimento e colisão antes de desenhar níveis.", en: "Prototype one screen with movement and collision before designing levels." },
  },
  rust: {
    what: { pt: "Linguagem de sistemas com verificação de memória em tempo de compilação.", en: "Systems language with compile-time memory checking." },
    use: { pt: "Ferramentas de linha de comandos, motores, serviços e código que lê dados não confiáveis.", en: "Command-line tools, engines, services and code that reads untrusted data." },
    when: { pt: "O custo de uma falha de memória é alto ou o desempenho tem de ser previsível.", en: "The cost of a memory fault is high, or performance must be predictable." },
    whenNot: { pt: "Um protótipo de interface em duas semanas: o tempo de compilação e de aprendizagem pesa mais.", en: "A two-week interface prototype: compile and learning time weigh more." },
    difficulty: { pt: "Avançado: ownership e lifetimes exigem prática.", en: "Advanced: ownership and lifetimes take practice." },
    requirements: { pt: "Noções de memória, tipos e concorrência; toolchain instalada.", en: "Memory, types and concurrency basics; toolchain installed." },
    limits: { pt: "Compilações lentas em projetos grandes. Não é uma linguagem de scripting.", en: "Slow compiles on large projects. It is not a scripting language." },
    example: { pt: "Uma CLI que percorre uma pasta e calcula hashes em paralelo.", en: "A CLI that walks a folder and computes hashes in parallel." },
    alternatives: ["zig", "c-sharp", "python"],
    firstStep: { pt: "Segue o livro oficial até ao capítulo de ownership e escreve uma CLI pequena.", en: "Follow the official book up to the ownership chapter and write a small CLI." },
  },
  python: {
    what: { pt: "Linguagem interpretada com bibliotecas fortes em dados, automação e IA.", en: "Interpreted language with strong libraries for data, automation and AI." },
    use: { pt: "Automação, análise de dados, modelos e protótipos rápidos.", en: "Automation, data analysis, models and quick prototypes." },
    when: { pt: "Queres resultado em pouco tempo ou precisas de bibliotecas científicas.", en: "You want results quickly or need scientific libraries." },
    whenNot: { pt: "Interfaces com muita interação no browser ou sistemas com restrições duras de memória.", en: "Highly interactive browser interfaces or systems with hard memory limits." },
    difficulty: { pt: "Iniciação: a sintaxe é curta; o ambiente é que confunde.", en: "Beginner: the syntax is short; the environment confuses." },
    requirements: { pt: "Um ambiente virtual por projeto para evitar conflitos de pacotes.", en: "One virtual environment per project to avoid package conflicts." },
    limits: { pt: "O desempenho é menor do que em linguagens compiladas. Publicar aplicações com interface exige empacotamento extra.", en: "Performance is lower than compiled languages. Shipping GUI apps needs extra packaging." },
    example: { pt: "Um script que lê uma pasta de CSV e gera um resumo.", en: "A script that reads a folder of CSV files and produces a summary." },
    alternatives: ["uv", "deno", "rust"],
    firstStep: { pt: "Cria um ambiente virtual e instala um pacote; só depois escreve o script.", en: "Create a virtual environment and install one package; only then write the script." },
  },
  sqlite: {
    what: { pt: "Base de dados relacional num único ficheiro, sem servidor.", en: "Relational database in a single file, with no server." },
    use: { pt: "Aplicações locais, protótipos e produtos com um só escritor por vez.", en: "Local apps, prototypes and products with one writer at a time." },
    when: { pt: "Precisas de transações e consultas SQL sem administrar um servidor.", en: "You need transactions and SQL without administering a server." },
    whenNot: { pt: "Muitos escritores em simultâneo por rede: usa Postgres ou equivalente.", en: "Many simultaneous writers over a network: use Postgres or similar." },
    difficulty: { pt: "Iniciação: SQL básico chega para começar.", en: "Beginner: basic SQL is enough to start." },
    requirements: { pt: "Entender chaves primárias, índices e migrações.", en: "Understand primary keys, indexes and migrations." },
    limits: { pt: "Um ficheiro único exige cópias de segurança próprias. Escrever em rede partilhada é arriscado.", en: "A single file needs its own backups. Writing over a shared network is risky." },
    example: { pt: "Histórico de análises e configurações de uma aplicação desktop.", en: "Scan history and settings for a desktop application." },
    alternatives: ["postgresql", "duckdb", "turso"],
    firstStep: { pt: "Cria a base, uma tabela e uma migração; confirma que reabre com os dados.", en: "Create the database, one table and one migration; confirm it reopens with the data." },
  },
  playwright: {
    what: { pt: "Ferramenta de testes de ponta a ponta em Chromium, Firefox e WebKit.", en: "End-to-end testing across Chromium, Firefox and WebKit." },
    use: { pt: "Verificar fluxos reais no browser antes de publicar.", en: "Verify real browser flows before publishing." },
    when: { pt: "Há um fluxo crítico — entrar, pagar, guardar — que não pode quebrar.", en: "There is a critical flow — sign in, pay, save — that cannot break." },
    whenNot: { pt: "Funções puras: testes unitários são mais rápidos e mais estáveis.", en: "Pure functions: unit tests are faster and more stable." },
    difficulty: { pt: "Intermédio: os seletores e a espera são a parte difícil.", en: "Intermediate: selectors and waiting are the hard part." },
    requirements: { pt: "Uma aplicação que arranca de forma determinística em ambiente de teste.", en: "An app that starts deterministically in a test environment." },
    limits: { pt: "Não mede desempenho percebido e não substitui um dispositivo real. Os motores dos testes não são o Safari do utilizador.", en: "It does not measure perceived performance and does not replace a real device. Test engines are not the user's Safari." },
    example: { pt: "Um teste que cria uma conta, guarda um recurso e confirma que aparece nos favoritos.", en: "A test that creates an account, saves a resource and confirms it appears in favourites." },
    alternatives: ["cypress", "vitest"],
    firstStep: { pt: "Escreve um único teste do primeiro ecrã e vê-o falhar antes de o fazer passar.", en: "Write one test for the first screen and watch it fail before making it pass." },
  },
  docker: {
    what: { pt: "Plataforma de contentores para executar software num ambiente declarado.", en: "Container platform for running software in a declared environment." },
    use: { pt: "Garantir o mesmo ambiente em desenvolvimento, testes e produção.", en: "Guarantee the same environment in development, tests and production." },
    when: { pt: "A diferença entre máquinas é a causa dos erros, ou há serviços a ligar.", en: "Machine differences cause the errors, or there are services to connect." },
    whenNot: { pt: "Um script local de dez linhas: o contentor acrescenta passos sem resolver nada.", en: "A ten-line local script: the container adds steps and solves nothing." },
    difficulty: { pt: "Intermédio: redes, volumes e permissões surpreendem.", en: "Intermediate: networks, volumes and permissions surprise." },
    requirements: { pt: "Virtualização ativa; no Windows, uma instalação que a suporte.", en: "Virtualisation enabled; on Windows, an installation that supports it." },
    limits: { pt: "Não é uma máquina virtual nem uma fronteira de segurança por si. Imagens de terceiros precisam de revisão.", en: "It is not a virtual machine nor a security boundary by itself. Third-party images need review." },
    example: { pt: "Uma base de dados e uma API que arrancam com um comando.", en: "A database and an API that start with one command." },
    alternatives: ["podman", "dev-containers"],
    firstStep: { pt: "Contentoriza um serviço só e confirma os dados depois de reiniciar.", en: "Containerise one service only and confirm the data after a restart." },
  },
  "visual-studio-code": {
    what: { pt: "Editor de código com extensões, terminal integrado e depuração.", en: "Code editor with extensions, an integrated terminal and debugging." },
    use: { pt: "Quase todo o trabalho de código, sobretudo web e scripting.", en: "Almost all code work, especially web and scripting." },
    when: { pt: "Queres um editor leve que cobre várias linguagens sem instalar uma IDE por cada uma.", en: "You want a light editor covering several languages without one IDE each." },
    whenNot: { pt: "Precisas de ferramentas .NET ou Android profundamente integradas: a IDE própria poupa tempo.", en: "You need deeply integrated .NET or Android tooling: the dedicated IDE saves time." },
    difficulty: { pt: "Iniciação: instalar, abrir uma pasta e usar o terminal integrado.", en: "Beginner: install it, open a folder and use the integrated terminal." },
    requirements: { pt: "Nenhum além do próprio editor; cada linguagem pede o seu runtime.", en: "None beyond the editor; each language needs its own runtime." },
    limits: { pt: "Extensões podem ler o teu código: instala só as necessárias e revê permissões.", en: "Extensions can read your code: install only what you need and review permissions." },
    example: { pt: "Editar um projeto, correr a build no terminal integrado e depurar uma linha.", en: "Edit a project, run the build in the integrated terminal and debug one line." },
    alternatives: ["zed", "vscodium", "sublime-text"],
    firstStep: { pt: "Instala o runtime da linguagem e abre a pasta do projeto, não um ficheiro solto.", en: "Install the language runtime and open the project folder, not a lone file." },
  },
  yara: {
    what: { pt: "Ferramenta de regras para descrever e encontrar padrões em ficheiros.", en: "Rule tool for describing and matching patterns in files." },
    use: { pt: "Classificar amostras e escrever regras legíveis sobre famílias de ficheiros.", en: "Classify samples and write readable rules about file families." },
    when: { pt: "Precisas de deteção por padrões verificáveis, com regras que possam ser revistas por outra pessoa.", en: "You need detection by verifiable patterns, with rules another person can review." },
    whenNot: { pt: "Deteção em tempo real com desempenho garantido: as regras mal escritas custam CPU e dão falsos positivos.", en: "Real-time detection with guaranteed performance: badly written rules cost CPU and produce false positives." },
    difficulty: { pt: "Intermédio: exige entender o formato dos ficheiros que analisas.", en: "Intermediate: requires understanding the file format you analyse." },
    requirements: { pt: "Uma amostra inofensiva ou um ficheiro de teste, e um ambiente isolado para executar o conteúdo.", en: "A harmless sample or test file, and an isolated environment to run the content." },
    limits: { pt: "Não descomprime, não emula e não substitui um motor completo. Uma regra que corresponde não prova intenção maliciosa.", en: "It does not unpack, emulate or replace a full engine. A matching rule does not prove malicious intent." },
    example: { pt: "Uma regra que encontra uma cadeia de texto de teste num ficheiro, sem tocar em ficheiros reais.", en: "A rule that finds a test string in a file, without touching real files." },
    alternatives: ["clamav", "cyberchef"],
    firstStep: { pt: "Escreve uma regra para o ficheiro de teste EICAR e confirma que corresponde apenas a esse ficheiro.", en: "Write a rule for the EICAR test file and confirm it matches only that file." },
  },
  clamav: {
    what: { pt: "Motor antivírus open source com base de assinaturas e biblioteca de análise.", en: "Open-source antivirus engine with a signature database and scanning library." },
    use: { pt: "Analisar ficheiros e correio, ou servir de segunda opinião e de referência num projeto maior.", en: "Scan files and mail, or act as a second opinion and reference in a larger project." },
    when: { pt: "Precisas de deteção por assinaturas já mantidas por outra equipa.", en: "You need signature detection already maintained by another team." },
    whenNot: { pt: "Proteção em tempo real num desktop moderno: não substitui um produto com driver, reputação de rede e suporte.", en: "Real-time protection on a modern desktop: it does not replace a product with a driver, network reputation and support." },
    difficulty: { pt: "Intermédio para instalar e atualizar assinaturas; avançado para integrar.", en: "Intermediate to install and update signatures; advanced to integrate." },
    requirements: { pt: "Atualizações de assinaturas regulares e espaço em disco; o motor não deteta tudo sem elas.", en: "Regular signature updates and disk space; the engine misses without them." },
    limits: { pt: "Deteção depende das assinaturas e da configuração. Falsos positivos existem e a quarentena tem de ser reversível.", en: "Detection depends on signatures and configuration. False positives exist and quarantine must be reversible." },
    example: { pt: "Analisar uma pasta de downloads e listar o que foi detetado, sem apagar nada automaticamente.", en: "Scan a downloads folder and list detections, without deleting anything automatically." },
    alternatives: ["yara", "virustotal"],
    firstStep: { pt: "Atualiza as assinaturas e analisa uma pasta de ficheiros de teste antes de ligar qualquer quarentena.", en: "Update signatures and scan a folder of test files before enabling any quarantine." },
  },
  "web-design-guidelines-vercel": {
    what: { pt: "Checklist de design web da Vercel, pensada para revisão de interfaces.", en: "Vercel's web design checklist, made for reviewing interfaces." },
    use: { pt: "Rever hierarquia, espaçamento, interação e detalhe antes de publicar.", en: "Review hierarchy, spacing, interaction and detail before publishing." },
    when: { pt: "A interface funciona mas parece genérica ou inconsistente.", en: "The interface works but looks generic or inconsistent." },
    whenNot: { pt: "Um problema de acessibilidade concreto: usa uma auditoria axe e corrige a regra violada.", en: "A concrete accessibility problem: use an axe audit and fix the broken rule." },
    difficulty: { pt: "Iniciação a intermédio.", en: "Beginner to intermediate." },
    requirements: { pt: "Uma interface real para comparar, não um ecrã em branco.", en: "A real interface to compare, not a blank screen." },
    limits: { pt: "É orientação, não uma garantia de qualidade nem uma norma de acessibilidade.", en: "It is guidance, not a quality guarantee or an accessibility standard." },
    example: { pt: "Uma revisão de uma página inicial em quinze pontos, com correções concretas.", en: "A fifteen-point home page review, with concrete fixes." },
    alternatives: ["axe-devtools", "w3c-wai", "design-md-stitch"],
    firstStep: { pt: "Aplica um ponto por vez e verifica o resultado no browser.", en: "Apply one point at a time and check the result in the browser." },
  },
};

export function passportFor(slug: string): PassportEntry | undefined {
  return PASSPORTS[slug];
}

export const PASSPORT_COUNT = Object.keys(PASSPORTS).length;
