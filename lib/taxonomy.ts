import type { Category, Group } from "@/lib/types";

export const GROUPS: Group[] = [
  {
    id: "development",
    name: "Desenvolvimento",
    nameEn: "Development",
    blurb: "Do editor ao deploy: tudo o que sustenta o trabalho de construir software.",
  },
  {
    id: "ai",
    name: "Inteligência artificial",
    nameEn: "Artificial Intelligence",
    blurb: "Agentes, modelos, skills e o ecossistema que se formou à volta deles.",
  },
  {
    id: "design",
    name: "Design",
    nameEn: "Design",
    blurb: "Componentes, inspiração, movimento e sistemas visuais para interfaces reais.",
  },
  {
    id: "integrations",
    name: "Integrações",
    nameEn: "Integrations",
    blurb: "Extensões de editores, plugins de agentes, skills e servidores MCP.",
  },
  {
    id: "tools",
    name: "Ferramentas",
    nameEn: "Tools",
    blurb: "Utilidades de sistema, ficheiros, media, privacidade e produtividade.",
  },
  {
    id: "quality",
    name: "Qualidade",
    nameEn: "Quality",
    blurb: "Desempenho, acessibilidade, documentação e verificação técnica.",
  },
  {
    id: "security",
    name: "Cibersegurança",
    nameEn: "Cybersecurity",
    blurb: "Fundamentos defensivos, pentesting autorizado, forense, privacidade e laboratórios educativos.",
  },
  {
    id: "research",
    name: "Investigação digital",
    nameEn: "Digital research",
    blurb: "Preservação, arquivos, formatos, direitos e acesso ao conhecimento — com contexto legal.",
  },
  {
    id: "knowledge",
    name: "Conhecimento aberto",
    nameEn: "Open knowledge",
    blurb: "Livros, cursos, artigos e referências que podem ser estudados legalmente e sem custo.",
  },
];

/**
 * Leaf categories. Slugs are stable and appear in URLs, so they must not be
 * renamed casually; add new leaves instead.
 */
export const CATEGORIES: Category[] = [
  // ---------------------------------------------------------------- development
  { slug: "development/ide", group: "development", name: "IDEs e editores", nameEn: "IDEs & editors", blurb: "Editores de código, IDEs completas e ambientes com IA integrada.", icon: "code" },
  { slug: "development/terminal", group: "development", name: "Terminais", nameEn: "Terminals", blurb: "Emuladores de terminal, multiplexers e shells modernas.", icon: "terminal" },
  { slug: "development/cli", group: "development", name: "CLIs", nameEn: "CLIs", blurb: "Ferramentas de linha de comandos para tarefas de desenvolvimento.", icon: "command" },
  { slug: "development/languages", group: "development", name: "Linguagens", nameEn: "Languages", blurb: "Linguagens de programação, compiladores e toolchains.", icon: "braces" },
  { slug: "development/frameworks", group: "development", name: "Frameworks", nameEn: "Frameworks", blurb: "Frameworks web, mobile, desktop e de jogos.", icon: "layers" },
  { slug: "development/runtimes", group: "development", name: "Runtimes e SDKs", nameEn: "Runtimes & SDKs", blurb: "Runtimes JavaScript, .NET, JVM, Python e SDKs oficiais.", icon: "cpu" },
  { slug: "development/packages", group: "development", name: "Pacotes e gestão", nameEn: "Packages & managers", blurb: "Registos de pacotes e gestores de dependências e software.", icon: "package" },
  { slug: "development/git", group: "development", name: "Git e versionamento", nameEn: "Git & version control", blurb: "Clientes Git, interfaces e ferramentas de revisão.", icon: "git-branch" },
  { slug: "development/testing", group: "development", name: "Testes", nameEn: "Testing", blurb: "Test runners, mocks, testes end-to-end e cobertura.", icon: "flask" },
  { slug: "development/databases", group: "development", name: "Bases de dados", nameEn: "Databases", blurb: "Motores SQL e NoSQL, clientes e ferramentas de modelação.", icon: "database" },
  { slug: "development/api", group: "development", name: "APIs", nameEn: "APIs", blurb: "Clientes HTTP, design de APIs, mock servers e contratos.", icon: "webhook" },
  { slug: "development/devops", group: "development", name: "DevOps e containers", nameEn: "DevOps & containers", blurb: "Containers, CI/CD, infraestrutura como código e orquestração.", icon: "container" },
  { slug: "development/cloud", group: "development", name: "Cloud e alojamento", nameEn: "Cloud & hosting", blurb: "Plataformas de deploy, serverless, bases de dados geridas e CDN.", icon: "cloud" },
  { slug: "development/monitoring", group: "development", name: "Monitorização", nameEn: "Monitoring", blurb: "Observabilidade, erros, logs, métricas e uptime.", icon: "activity" },
  { slug: "development/desktop", group: "development", name: "Desktop", nameEn: "Desktop", blurb: "Frameworks para aplicações nativas e híbridas.", icon: "monitor" },
  { slug: "development/mobile", group: "development", name: "Mobile", nameEn: "Mobile", blurb: "Desenvolvimento Android, iOS e multiplataforma.", icon: "smartphone" },
  { slug: "development/gamedev", group: "development", name: "Jogos", nameEn: "Game development", blurb: "Motores, assets e ferramentas para criar jogos.", icon: "gamepad" },

  // ------------------------------------------------------------------------ ai
  { slug: "ai/chat", group: "ai", name: "Chatbots e assistentes", nameEn: "Chatbots & assistants", blurb: "Assistentes gerais, investigação e raciocínio.", icon: "message" },
  { slug: "ai/agents", group: "ai", name: "Agentes de programação", nameEn: "Coding agents", blurb: "Agentes que escrevem, refatoram e testam código.", icon: "bot" },
  { slug: "ai/local", group: "ai", name: "Modelos locais", nameEn: "Local models", blurb: "Execução de modelos no próprio computador, offline e privada.", icon: "hard-drive" },
  { slug: "ai/providers", group: "ai", name: "Fornecedores e APIs", nameEn: "Providers & APIs", blurb: "APIs de modelos, routers e agregação de fornecedores.", icon: "network" },
  { slug: "ai/prompts", group: "ai", name: "Prompts e regras", nameEn: "Prompts & rules", blurb: "Bibliotecas de prompts, AGENTS.md e regras de projeto.", icon: "file-text" },
  { slug: "ai/generation", group: "ai", name: "Geração de media", nameEn: "Media generation", blurb: "Geração e edição de imagem, vídeo e áudio.", icon: "sparkles" },
  { slug: "ai/research", group: "ai", name: "Investigação e avaliação", nameEn: "Research & evaluation", blurb: "Benchmarks verificáveis, avaliação de modelos e pesquisa aplicada.", icon: "microscope" },
  { slug: "ai/evaluation", group: "ai", name: "Avaliação e red teaming", nameEn: "Evaluation & red teaming", blurb: "Testes, métricas, red teaming e comparação de prompts, modelos, RAG e agentes.", blurbEn: "Tests, metrics, red teaming and comparison of prompts, models, RAG and agents.", icon: "target" },
  { slug: "ai/security", group: "ai", name: "Segurança de IA", nameEn: "AI security", blurb: "Prompt injection, jailbreaks, riscos de agentes, privacidade e controlos defensivos.", blurbEn: "Prompt injection, jailbreaks, agent risks, privacy and defensive controls.", icon: "shield" },

  // -------------------------------------------------------------------- design
  { slug: "design/components", group: "design", name: "Componentes e UI", nameEn: "Components & UI", blurb: "Bibliotecas de componentes, primitivas acessíveis e blocks.", icon: "layout" },
  { slug: "design/inspiration", group: "design", name: "Inspiração", nameEn: "Inspiration", blurb: "Galerias, vitrines e padrões de interfaces reais.", icon: "eye" },
  { slug: "design/prototyping", group: "design", name: "Prototipagem", nameEn: "Prototyping", blurb: "Ferramentas de design, wireframes e diagramas.", icon: "pen-tool" },
  { slug: "design/animation", group: "design", name: "Animação", nameEn: "Animation", blurb: "Motion para web, vídeo programático e microinterações.", icon: "play" },
  { slug: "design/effects", group: "design", name: "Efeitos e 3D", nameEn: "Effects & 3D", blurb: "Liquid Glass, WebGL, partículas, shaders e profundidade.", icon: "sparkle" },
  { slug: "design/design-systems", group: "design", name: "Design systems", nameEn: "Design systems", blurb: "Tokens, documentação de componentes e governança visual.", icon: "grid" },
  { slug: "design/icons", group: "design", name: "Ícones e ilustrações", nameEn: "Icons & illustration", blurb: "Conjuntos de ícones, ilustrações e arte vetorial.", icon: "shapes" },
  { slug: "design/typography", group: "design", name: "Tipografia", nameEn: "Typography", blurb: "Fontes, emparelhamentos e tipografia variável.", icon: "type" },
  { slug: "design/colors", group: "design", name: "Cores e gradientes", nameEn: "Colors & gradients", blurb: "Paletas, contrastes, gradientes e fundos generativos.", icon: "palette" },
  { slug: "design/frontend", group: "design", name: "Frontend", nameEn: "Frontend", blurb: "CSS moderno, build tools e padrões de interface.", icon: "browser" },

  // -------------------------------------------------------------- integrations
  { slug: "integrations/vscode", group: "integrations", name: "Extensões VS Code", nameEn: "VS Code extensions", blurb: "Extensões para VS Code, VSCodium e derivados.", icon: "puzzle" },
  { slug: "integrations/jetbrains", group: "integrations", name: "Extensões JetBrains", nameEn: "JetBrains plugins", blurb: "Plugins para IntelliJ, PyCharm, WebStorm e restantes IDEs.", icon: "puzzle" },
  { slug: "integrations/browser", group: "integrations", name: "Extensões de browser", nameEn: "Browser extensions", blurb: "Extensões para Chrome, Firefox e Safari.", icon: "globe" },
  { slug: "integrations/skills", group: "integrations", name: "Skills", nameEn: "Skills", blurb: "Skills reais para agentes, com instruções e compatibilidade declaradas.", icon: "wand" },
  { slug: "integrations/mcp", group: "integrations", name: "Servidores MCP", nameEn: "MCP servers", blurb: "Servidores Model Context Protocol locais e remotos.", icon: "plug" },
  { slug: "integrations/plugins", group: "integrations", name: "Plugins de agentes", nameEn: "Agent plugins", blurb: "Plugins e integrações para agentes de programação.", icon: "blocks" },

  // --------------------------------------------------------------------- tools
  { slug: "tools/system", group: "tools", name: "Sistema", nameEn: "System", blurb: "Utilitários de sistema, monitorização e manutenção.", icon: "settings" },
  { slug: "tools/files", group: "tools", name: "Ficheiros", nameEn: "Files", blurb: "Gestores de ficheiros, sincronização, compressão e pesquisa.", icon: "folder" },
  { slug: "tools/conversion", group: "tools", name: "Conversão", nameEn: "Conversion", blurb: "Conversores de formatos, media e documentos.", icon: "repeat" },
  { slug: "tools/privacy", group: "tools", name: "Privacidade e segurança", nameEn: "Privacy & security", blurb: "Bloqueio, cifra, gestão de palavras-passe e defesa digital.", icon: "shield" },
  { slug: "tools/productivity", group: "tools", name: "Produtividade", nameEn: "Productivity", blurb: "Notas, launchers, automação pessoal e gestão de tarefas.", icon: "zap" },
  { slug: "tools/text", group: "tools", name: "Texto e documentos", nameEn: "Text & documents", blurb: "Editores, Markdown, PDF e processamento de texto.", icon: "align-left" },
  { slug: "tools/media", group: "tools", name: "Imagem, vídeo e áudio", nameEn: "Image, video & audio", blurb: "Edição, conversão, captura e tratamento de media.", icon: "film" },
  { slug: "tools/education", group: "tools", name: "Educação", nameEn: "Education", blurb: "Cursos, exercícios, referências e percursos de aprendizagem.", icon: "graduation" },
  { slug: "tools/collaboration", group: "tools", name: "Colaboração", nameEn: "Collaboration", blurb: "Comunicação, gestão de projetos e trabalho em equipa.", icon: "users" },

  // ------------------------------------------------------------------- quality
  { slug: "quality/performance", group: "quality", name: "Desempenho", nameEn: "Performance", blurb: "Medição, Core Web Vitals e otimização real.", icon: "gauge" },
  { slug: "quality/accessibility", group: "quality", name: "Acessibilidade", nameEn: "Accessibility", blurb: "Auditoria, contraste, leitores de ecrã e WCAG.", icon: "accessibility" },
  { slug: "quality/docs", group: "quality", name: "Documentação técnica", nameEn: "Technical documentation", blurb: "Referências oficiais, documentação offline e guias.", icon: "book" },

  // ------------------------------------------------------------------ security
  { slug: "security/ethical-hacking", group: "security", name: "Ethical Hacking", nameEn: "Ethical Hacking", blurb: "Métodos, notas e laboratórios para testar sistemas com autorização explícita.", blurbEn: "Methods, notes and labs for testing systems with explicit authorisation.", icon: "shield" },
  { slug: "security/red-team", group: "security", name: "Red Team", nameEn: "Red Team", blurb: "Simulação de adversários, deteção e melhoria de defesas em ambiente controlado.", blurbEn: "Adversary simulation, detection and defence improvement in a controlled environment.", icon: "target" },
  { slug: "security/blue-team", group: "security", name: "Blue Team", nameEn: "Blue Team", blurb: "Deteção, resposta, registos e monitorização defensiva.", blurbEn: "Detection, response, logs and defensive monitoring.", icon: "eye" },
  { slug: "security/purple-team", group: "security", name: "Purple Team", nameEn: "Purple Team", blurb: "Exercícios que ligam técnicas de ataque a deteções e correções verificáveis.", blurbEn: "Exercises linking attack techniques to verifiable detections and fixes.", icon: "users" },
  { slug: "security/pentesting", group: "security", name: "Pentesting", nameEn: "Penetration testing", blurb: "Ferramentas e metodologias para avaliações de segurança contratadas ou em laboratório.", blurbEn: "Tools and methods for contracted or lab security assessments.", icon: "terminal" },
  { slug: "security/bug-bounty", group: "security", name: "Bug Bounty", nameEn: "Bug Bounty", blurb: "Programas, âmbito, regras e divulgação responsável de vulnerabilidades.", blurbEn: "Programmes, scope, rules and responsible vulnerability disclosure.", icon: "bug" },
  { slug: "security/web-security", group: "security", name: "Segurança web", nameEn: "Web security", blurb: "OWASP, validação, sessões, cabeçalhos e padrões de falha em aplicações web.", blurbEn: "OWASP, validation, sessions, headers and web failure patterns.", icon: "browser" },
  { slug: "security/api-security", group: "security", name: "Segurança de APIs", nameEn: "API security", blurb: "Autenticação, autorização, contratos, limites e validação de entradas.", blurbEn: "Authentication, authorisation, contracts, limits and input validation.", icon: "webhook" },
  { slug: "security/network-security", group: "security", name: "Segurança de redes", nameEn: "Network security", blurb: "Análise de tráfego, segmentação e deteção de intrusões em redes autorizadas.", blurbEn: "Traffic analysis, segmentation and intrusion detection on authorised networks.", icon: "network" },
  { slug: "security/social-engineering", group: "security", name: "Engenharia social", nameEn: "Social engineering", blurb: "Prevenção de phishing, formação e análise de ameaças — sem captura de credenciais.", blurbEn: "Phishing prevention, training and threat analysis — without credential capture.", icon: "message" },
  { slug: "security/reverse-engineering", group: "security", name: "Engenharia inversa", nameEn: "Reverse engineering", blurb: "Análise de binários e firmware em software que podes examinar legalmente.", blurbEn: "Binary and firmware analysis on software you may lawfully examine.", icon: "cpu" },
  { slug: "security/malware-analysis", group: "security", name: "Análise de malware", nameEn: "Malware analysis", blurb: "Observação estática e comportamental em isolamento, sem executar amostras reais fora de um sandbox.", blurbEn: "Static and behavioural observation in isolation, without running real samples outside a sandbox.", icon: "microscope" },
  { slug: "security/forensics", group: "security", name: "Forense digital", nameEn: "Digital forensics", blurb: "Preservação de prova, linha temporal, memória e resposta a incidentes.", blurbEn: "Evidence preservation, timelines, memory and incident response.", icon: "search" },
  { slug: "security/cryptography", group: "security", name: "Criptografia", nameEn: "Cryptography", blurb: "Primitivas, protocolos, hashing e os erros que tornam a cifra inútil.", blurbEn: "Primitives, protocols, hashing and the mistakes that make encryption useless.", icon: "key" },
  { slug: "security/osint", group: "security", name: "OSINT", nameEn: "OSINT", blurb: "Investigação com fontes públicas, ética, privacidade e limites legais.", blurbEn: "Public-source investigation, ethics, privacy and legal limits.", icon: "globe" },
  { slug: "security/devsecops", group: "security", name: "DevSecOps", nameEn: "DevSecOps", blurb: "Segurança no pipeline: segredos, dependências, IaC e análise estática.", blurbEn: "Pipeline security: secrets, dependencies, IaC and static analysis.", icon: "shield" },
  { slug: "security/cloud-security", group: "security", name: "Segurança cloud", nameEn: "Cloud security", blurb: "Identidade, permissões, configuração e visibilidade em cloud.", blurbEn: "Identity, permissions, configuration and visibility in the cloud.", icon: "cloud" },
  { slug: "security/mobile-security", group: "security", name: "Segurança mobile", nameEn: "Mobile security", blurb: "Armazenamento, transporte, permissões e análise de aplicações móveis.", blurbEn: "Storage, transport, permissions and mobile application analysis.", icon: "smartphone" },
  { slug: "security/privacy", group: "security", name: "Privacidade digital", nameEn: "Digital privacy", blurb: "Ferramentas e práticas com limitações explícitas; privacidade não é anonimato absoluto.", blurbEn: "Tools and practices with explicit limits; privacy is not absolute anonymity.", icon: "lock" },
  { slug: "security/ctf-labs", group: "security", name: "CTF e laboratórios", nameEn: "CTFs & labs", blurb: "Plataformas gratuitas, freemium e pagas para praticar com âmbito controlado.", blurbEn: "Free, freemium and paid platforms for practising in a controlled scope.", icon: "flask" },

  // ------------------------------------------------------------------ research
  { slug: "research/preservation", group: "research", name: "Preservação digital", nameEn: "Digital preservation", blurb: "Arquivos, emulação e continuidade de acesso a materiais digitais.", blurbEn: "Archives, emulation and continued access to digital material.", icon: "archive" },
  { slug: "research/formats", group: "research", name: "Formatos e arquivos", nameEn: "Formats & archives", blurb: "Identificação, documentação e preservação de formatos de ficheiro.", blurbEn: "Identification, documentation and preservation of file formats.", icon: "file-text" },
  { slug: "research/rights", group: "research", name: "Direitos e licenças", nameEn: "Rights & licences", blurb: "Direitos de autor, domínio público, Creative Commons e acesso aberto.", blurbEn: "Copyright, public domain, Creative Commons and open access.", icon: "book" },
  { slug: "research/access", group: "research", name: "Acesso ao conhecimento", nameEn: "Knowledge access", blurb: "Arquivos abertos, bibliotecas digitais e investigação com fontes legais.", blurbEn: "Open archives, digital libraries and research using lawful sources.", icon: "globe" },

  // ----------------------------------------------------------------- knowledge
  { slug: "knowledge/books", group: "knowledge", name: "Livros", nameEn: "Books", blurb: "Livros técnicos, clássicos e manuais disponibilizados legalmente.", blurbEn: "Technical books, classics and manuals made available lawfully.", icon: "book" },
  { slug: "knowledge/courses", group: "knowledge", name: "Cursos", nameEn: "Courses", blurb: "Cursos abertos e currículos completos sem custo obrigatório.", blurbEn: "Open courses and complete curricula with no mandatory fee.", icon: "graduation" },
  { slug: "knowledge/papers", group: "knowledge", name: "Artigos e investigação", nameEn: "Papers & research", blurb: "Preprints, revistas de acesso aberto e motores de literatura científica.", blurbEn: "Preprints, open-access journals and scholarly search engines.", icon: "microscope" },
  { slug: "knowledge/reference", group: "knowledge", name: "Referência e media", nameEn: "Reference & media", blurb: "Documentação, enciclopédias e acervos de media reutilizáveis.", blurbEn: "Documentation, encyclopedias and reusable media collections.", icon: "library" },
];

export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));
export const GROUP_BY_ID = new Map(GROUPS.map((g) => [g.id, g]));

export function categoriesInGroup(group: string): Category[] {
  return CATEGORIES.filter((c) => c.group === group);
}

export function categoryName(slug: string, locale: "pt" | "en" = "pt"): string {
  const category = CATEGORY_BY_SLUG.get(slug);
  if (!category) return slug;
  return locale === "en" ? category.nameEn : category.name;
}

/** Human label for a category slug in either language; never returns a raw slug when it is known. */
export function categoryLabel(slug: string, locale: "pt" | "en" = "pt"): string {
  return categoryName(slug, locale);
}

export function groupName(group: string): string {
  return GROUP_BY_ID.get(group as never)?.name ?? group;
}

export function groupById(group: string): Group | undefined {
  return GROUP_BY_ID.get(group as never);
}
