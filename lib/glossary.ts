export type GlossaryTerm = {
  term: string;
  short: string;
  long: string;
  example?: string;
};

/**
 * Plain-language definitions used in tooltips. Deliberately short: a beginner
 * should not need a second click to understand the first one.
 */
export const GLOSSARY: Record<string, GlossaryTerm> = {
  cli: {
    term: "CLI",
    short: "Um programa que se usa escrevendo comandos.",
    long: "Command Line Interface: em vez de clicar em botões, escreves instruções num terminal. Muitas ferramentas de desenvolvimento só existem assim.",
    example: "npm install, git status",
  },
  ide: {
    term: "IDE",
    short: "O programa onde escreves e testas código.",
    long: "Integrated Development Environment: junta editor, terminal, depurador e gestão de ficheiros numa só janela. O VS Code é um editor com muitas capacidades de IDE.",
  },
  mcp: {
    term: "MCP",
    short: "Uma forma de dar ferramentas a um agente de IA.",
    long: "Model Context Protocol: um protocolo aberto que permite a um agente consultar ficheiros, bases de dados ou documentação através de servidores que tu escolhes.",
  },
  sdk: {
    term: "SDK",
    short: "Um conjunto de código pronto para usar uma plataforma.",
    long: "Software Development Kit: bibliotecas, ferramentas e exemplos oficiais que evitam reescrever o que a plataforma já resolve.",
  },
  framework: {
    term: "Framework",
    short: "Uma estrutura que decide parte da organização do teu código.",
    long: "Um framework impõe convenções (rotas, ciclos de vida, estrutura de pastas). Uma biblioteca é o contrário: chamas tu o código quando precisas.",
  },
  runtime: {
    term: "Runtime",
    short: "O que executa o teu código.",
    long: "O ambiente que corre o programa: Node.js executa JavaScript fora do browser, o .NET runtime executa C#, o Python interpreta Python.",
  },
  repo: {
    term: "Repositório",
    short: "A pasta do projeto com todo o histórico de alterações.",
    long: "Um repositório Git guarda cada versão do código e permite voltar atrás, comparar alterações e colaborar sem sobrescrever trabalho.",
  },
  selfhosted: {
    term: "Self-hosted",
    short: "Corres o serviço na tua própria máquina ou servidor.",
    long: "Em vez de usar o site de outra empresa, instalas o software e ficas responsável pelos dados. Dá mais controlo e mais manutenção.",
  },
  api: {
    term: "API",
    short: "A porta por onde dois programas falam entre si.",
    long: "Application Programming Interface: um contrato que descreve pedidos e respostas. Quando uma aplicação mostra dados do clima, está a chamar a API de outro serviço.",
    example: "GET /api/tempo?cidade=lisboa",
  },
  agente: {
    term: "Agente",
    short: "Uma IA que executa tarefas, não só responde.",
    long: "Um agente recebe um objetivo, lê ficheiros ou ferramentas e age em passos. Precisa de permissões limitadas e de verificação humana nas ações destrutivas.",
  },
  prompt: {
    term: "Prompt",
    short: "A instrução que dás a um modelo de IA.",
    long: "Um bom prompt define objetivo, contexto, restrições e critérios de aceitação. Sem critérios, não consegues avaliar se a resposta serve.",
  },
  skill: {
    term: "Skill",
    short: "Instruções que um agente carrega quando são relevantes.",
    long: "Uma skill é normalmente um ficheiro SKILL.md com um nome, quando usar e um procedimento. Não é um programa executável nem garante compatibilidade: confirma a origem e a licença.",
  },
  git: {
    term: "Git",
    short: "O sistema que guarda o histórico do teu código.",
    long: "Git registra alterações em commits, permite voltar a versões anteriores e juntar o trabalho de várias pessoas. O GitHub aloja repositórios Git, mas não é o Git.",
  },
  "open-source": {
    term: "Open source",
    short: "Código que podes ler, alterar e redistribuir.",
    long: "A licença define o que é permitido. Open source não significa gratuito para todos os usos: um projeto open source pode depender de uma API paga.",
  },
  licenca: {
    term: "Licença",
    short: "O que a lei te permite fazer com o software.",
    long: "MIT e Apache são permissivas; GPL exige partilhar alterações; proprietária restringe cópia e modificação. Licença e preço são campos independentes.",
  },
  freemium: {
    term: "Freemium",
    short: "Plano gratuito com limites, funcionalidades pagas à parte.",
    long: "O gratuito é permanente, mas costuma ter quotas, marca ou funcionalidades bloqueadas. Lê os limites antes de depender dele.",
  },
  terminal: {
    term: "Terminal",
    short: "A janela onde escreves comandos.",
    long: "O terminal corre um shell (Bash, PowerShell, Zsh) que interpreta comandos. É o mesmo sítio onde correm os comandos de instalação que encontras no catálogo.",
  },
  modelo: {
    term: "Modelo",
    short: "O cérebro treinado que gera respostas.",
    long: "Um modelo de linguagem prevê texto a partir de um contexto. Modelos locais correm na tua máquina; modelos alojados são cobrados por consumo.",
  },
  token: {
    term: "Token",
    short: "A unidade que os modelos usam para medir texto.",
    long: "Um token é um fragmento de palavra. O custo e o limite de contexto são medidos em tokens, não em caracteres.",
  },
  css: {
    term: "CSS",
    short: "A linguagem que define a aparência de uma página.",
    long: "CSS controla cor, tipografia, espaçamento e layout. Recursos modernos como backdrop-filter e color-mix permitem vidro e transparência sem imagens.",
  },
  acessibilidade: {
    term: "Acessibilidade",
    short: "Garantir que todas as pessoas conseguem usar o produto.",
    long: "Inclui contraste suficiente, navegação por teclado, foco visível, texto alternativo e respeito por movimento reduzido. WCAG 2.2 AA é o objetivo habitual.",
  },
  "liquid-glass": {
    term: "Liquid Glass",
    short: "Material translúcido com refração e brilho especular.",
    long: "Na Apple é um material nativo. Na web é uma aproximação com desfoque, gradientes e, no melhor caso, deslocamento SVG. Tem custo de desempenho e pode falhar o contraste.",
  },
  "local-storage": {
    term: "Armazenamento local",
    short: "Dados guardados apenas neste browser.",
    long: "localStorage guarda preferências e favoritos sem conta. Não é sincronizado entre dispositivos e desaparece se limitares os dados do site.",
  },
};

export function lookup(term: string): GlossaryTerm | undefined {
  return GLOSSARY[term.toLowerCase()];
}
