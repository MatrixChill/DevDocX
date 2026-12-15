/**
 * DevDocX Prompts — original, editorial prompt templates.
 *
 * Every template is written for this catalogue. `tested: false` means the
 * text has been reviewed but not executed end-to-end against a specific
 * agent; the UI must say so and must not present these as benchmarked.
 */

/**
 * Every prompt carries the same minimum contract, appended where the prompt is
 * shown, filled and copied. It is deliberately not a heading inside each of the
 * 75 templates: a shared baseline cannot drift between categories, and the
 * structural audit scores the text the visitor actually receives.
 *
 * No placeholders here: a `{{variable}}` outside the declared list would break
 * `tests/prompts.test.ts` and the copy button.
 */
export const PROMPT_CONTRACT_PT = `## Contrato mínimo DevDocX

Estas regras aplicam-se mesmo que não estejam repetidas acima.

- **Arquitetura:** lê a estrutura existente antes de escrever. Preserva rotas, dados, componentes e convenções que já funcionam; se precisares de mudar algo estrutural, explica porquê e mostra o diff.
- **Fonte de verdade:** confirma nomes, versões e APIs na documentação oficial da stack indicada. Não inventes endpoints, props, pacotes ou ficheiros.
- **Acessibilidade:** se a tarefa tocar numa interface, garante navegação por teclado, foco visível, contraste AA em texto corrente e respeito por prefers-reduced-motion.
- **Desempenho:** mede o custo antes e depois quando houver animação, imagem, consulta ou renderização. Não acrescentes dependências sem justificar o peso.
- **Segurança e privacidade:** não exponhas segredos, não desatives autenticação ou validação e não executes comandos destrutivos.
- **Verificação:** indica os comandos que correste (typecheck, lint, testes, build) e o que não conseguiste verificar. Um teste verde não prova que o resultado está correto.`;

export const PROMPT_CONTRACT_EN = `## Minimum DevDocX contract

These rules apply even when they are not repeated above.

- **Architecture:** read the existing structure before writing. Preserve working routes, data, components and conventions; if a structural change is needed, explain why and show the diff.
- **Source of truth:** confirm names, versions and APIs in the official documentation of the stated stack. Do not invent endpoints, props, packages or files.
- **Accessibility:** if the task touches an interface, ensure keyboard navigation, visible focus, AA contrast for body text and respect for prefers-reduced-motion.
- **Performance:** measure the cost before and after when animation, images, queries or rendering are involved. Do not add dependencies without justifying their weight.
- **Security and privacy:** do not expose secrets, disable authentication or validation, or run destructive commands.
- **Verification:** list the commands you ran (typecheck, lint, tests, build) and what you could not verify. A green test does not prove the result is correct.`;

export function withPromptContract(template: string, locale: "pt" | "en"): string {
  return `${template.trimEnd()}\n\n${locale === "en" ? PROMPT_CONTRACT_EN : PROMPT_CONTRACT_PT}`;
}

import { SECURITY_PROMPTS } from "@/lib/prompts-security";
import { PROMPTS_038 } from "@/lib/prompts-038";

export type PromptCompat = "claude-code" | "codex" | "cursor" | "opencode" | "any";

export type PromptVariable = {
  key: string;
  label: string;
  placeholder: string;
  defaultValue?: string;
  options?: string[];
};

export type Prompt = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  goal: string;
  when: string;
  output: string;
  level: "iniciante" | "intermédio" | "avançado";
  compat: PromptCompat[];
  variables: PromptVariable[];
  template: string;
  skills: { name: string; note: string }[];
  tools: { slug: string; name: string }[];
  tested: false;
};

export const PROMPT_CATEGORIES = [
  { id: "web", label: "Websites" },
  { id: "design", label: "Design" },
  { id: "glass", label: "Liquid Glass" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "fullstack", label: "Full stack" },
  { id: "mobile", label: "Mobile" },
  { id: "desktop", label: "Desktop" },
  { id: "games", label: "Jogos" },
  { id: "video", label: "Vídeo" },
  { id: "csharp", label: "C# / .NET" },
  { id: "python", label: "Python" },
  { id: "agents", label: "Agentes" },
  { id: "quality", label: "Qualidade" },
  { id: "testing", label: "Testes" },
  { id: "security", label: "Segurança defensiva" },
  { id: "devops", label: "DevOps" },
  { id: "docs", label: "Documentação" },
  { id: "automation", label: "Automação" },
  { id: "data", label: "Dados" },
  { id: "learn", label: "Aprender" },
] as const;

const BASE_VARS: PromptVariable[] = [
  { key: "projeto", label: "Nome do projeto", placeholder: "ex.: Norte Studio", defaultValue: "o meu projeto" },
  { key: "stack", label: "Stack", placeholder: "ex.: Next.js 16, React 19, TypeScript", defaultValue: "Next.js, React e TypeScript" },
  { key: "objetivo", label: "Objetivo desta tarefa", placeholder: "O que tem de estar feito no fim", defaultValue: "melhorar a experiência sem reescrever a aplicação" },
  { key: "restricoes", label: "Restrições", placeholder: "Tempo, orçamento, compatibilidade, o que não tocar", defaultValue: "sem novas dependências pagas; manter as rotas existentes" },
];

export const PROMPTS: Prompt[] = [
  {
    slug: "refinar-interface-existente",
    title: "Refinar uma interface existente sem a reconstruir",
    category: "design",
    summary:
      "Analisa a interface real, encontra problemas de hierarquia, contraste e densidade, e implementa melhorias pequenas com provas visuais.",
    goal: "Elevar a qualidade percebida de uma interface que já funciona, sem alterar o produto nem o modelo de dados.",
    when: "Quando o produto está funcional mas parece genérico, desalinhado ou difícil de ler.",
    output: "Um diff focado, capturas antes/depois e uma lista curta do que mudou e porquê.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "ecras", label: "Ecrãs a rever", placeholder: "ex.: /, /explore, /recursos/[slug]", defaultValue: "/ e /explore" },
      { key: "referencias", label: "Referências visuais", placeholder: "Links ou nomes de produtos", defaultValue: "Linear, Raycast, Apple HIG" },
    ],
    template: `# Refinamento de interface — {{projeto}}

## Contexto
Trabalhas no projeto {{projeto}}, com {{stack}}. A interface já é funcional: não quero uma reconstrução, quero um refinamento com critério.

## Objetivo
{{objetivo}} nos ecrãs: {{ecras}}.

## Restrições
- {{restricoes}}
- Preserva rotas, dados, estados e funcionalidades existentes.
- Não introduzas bibliotecas novas sem justificar o custo.
- Mantém o tema claro e o escuro coerentes.

## Método
1. Abre a aplicação num browser real e observa cada ecrã a 390, 768 e 1440 px.
2. Lista no máximo 8 problemas concretos, ordenados por impacto: hierarquia, contraste, alinhamento, densidade, microcopy, foco.
3. Para cada problema, indica a causa (token, espaçamento, peso, cor) e a correção mínima.
4. Aplica as correções em passos pequenos, começando pelos tokens partilhados.
5. Usa princípios de contenção: um acento por vista, uma ação primária por bloco, espaço antes de cor.
6. Compara com as referências {{referencias}}, sem copiar layouts.

## Critérios de aceitação
- [ ] Nenhuma funcionalidade removida; navegação por teclado intacta.
- [ ] Contraste AA em texto corrente nos dois temas.
- [ ] Sem overflow horizontal a 320 px.
- [ ] As capturas antes/depois mostram a mesma vista e o mesmo estado de dados.

## Entregáveis
- Diff com comentários curtos por alteração.
- Tabela: problema → correção → prova (captura, medição ou teste).
- Lista do que ficou por fazer e porquê.`,
    skills: [
      { name: "Impeccable", note: "hierarquia, tipografia, densidade e remoção de padrões genéricos" },
      { name: "Apple Design Principles", note: "clareza, contenção e divulgação progressiva" },
      { name: "Playwright", note: "capturas e medições reais" },
    ],
    tools: [
      { slug: "impeccable", name: "Impeccable" },
      { slug: "playwright", name: "Playwright" },
      { slug: "liquidglass-dev", name: "Liquid Glass" },
    ],
    tested: false,
  },
  {
    slug: "website-produto-identidade",
    title: "Construir um website de produto com identidade própria",
    category: "web",
    summary: "Da intenção ao primeiro deploy: estrutura, tipografia, movimento contido e critérios de aceitação verificáveis.",
    goal: "Criar uma landing page que explique o produto em poucos segundos e não pareça um template.",
    when: "Quando precisas de apresentar um produto, um serviço ou um portfólio com qualidade editorial.",
    output: "Uma página responsiva, acessível e publicável, com decisões justificadas.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "publico", label: "Público", placeholder: "Quem tem de entender a página", defaultValue: "programadores e equipas pequenas" },
      { key: "tom", label: "Tom visual", placeholder: "ex.: editorial escuro com verde de sinal", defaultValue: "escuro, editorial, um só acento" },
    ],
    template: `# Website de produto — {{projeto}}

## Contexto
{{projeto}} precisa de uma página que apresente o produto a {{publico}}, usando {{stack}}.

## Objetivo
{{objetivo}}. A página deve responder em 5 segundos: o que é, para quem é, qual é o próximo passo.

## Restrições
- {{restricoes}}
- Sem dados inventados: nada de avaliações, contadores ou logos de clientes fictícios.
- Um só acento cromático; tipografia legível a 16 px no telemóvel.

## Estrutura
1. Hero: título específico (não um slogan vazio), uma frase de apoio, ação principal e prova real.
2. Três blocos de valor, cada um com exemplo concreto em vez de adjetivos.
3. Uma secção que mostre o produto (captura, demo ou diagrama).
4. Objeções: preço, requisitos, limitações declaradas.
5. Ação final e rodapé com contactos reais.

## Direção visual
{{tom}}. Usa espaço, escala e peso para hierarquia. Movimento apenas para orientar: entrada de secções e estados de interação. Respeita \`prefers-reduced-motion\`.

## Critérios de aceitação
- [ ] Funciona a 320, 390, 768 e 1440 px sem scroll horizontal.
- [ ] Contraste AA, foco visível, navegação por teclado completa.
- [ ] LCP abaixo de 2,5 s em ligação média (mede, não estimes).
- [ ] Nenhuma imagem decorativa sem texto alternativo adequado ou \`alt=""\`.

## Entregáveis
Página implementada, capturas, resultados de Lighthouse/axe e uma nota com as decisões que tomaste.`,
    skills: [{ name: "Frontend Design", note: "direção visual e execução" }, { name: "Impeccable", note: "polimento final" }],
    tools: [
      { slug: "next-js", name: "Next.js" },
      { slug: "tailwind-css", name: "Tailwind CSS" },
      { slug: "vercel", name: "Vercel" },
    ],
    tested: false,
  },
  {
    slug: "liquid-glass-controlado",
    title: "Implementar Liquid Glass na web, com limites",
    category: "glass",
    summary: "Vidro com refração, espessura e brilho especular — e um fallback honesto quando o browser não colabora.",
    goal: "Criar superfícies de vidro legíveis que não dependam de distorção para funcionar.",
    when: "Quando queres vidro como material de interface, não como decoração sobre texto.",
    output: "Um componente de vidro com níveis, fallback e testes sobre fundos diferentes.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor"],
    variables: [
      ...BASE_VARS,
      { key: "niveis", label: "Níveis de material", placeholder: "ex.: conteúdo, controlo, destaque", defaultValue: "conteúdo, controlo, destaque" },
      { key: "fundos", label: "Fundos a testar", placeholder: "ex.: imagem, gradiente, texto denso", defaultValue: "imagem escura, gradiente verde, texto denso" },
    ],
    template: `# Liquid Glass controlado — {{projeto}}

## Contexto
{{projeto}} usa {{stack}}. Quero vidro como material, com profundidade óptica, não como \`blur\` aplicado a tudo.

## Objetivo
{{objetivo}}, com três níveis: {{niveis}}.

## O que "vidro" significa aqui
- Corpo translúcido com tom próprio (não branco puro).
- Aro com gradiente e espessura; reflexo especular que responde à posição do ponteiro.
- Separação clara entre superfície, conteúdo e controlo.
- Refração limitada às bordas; o texto nunca é distorcido.

## Restrições
- {{restricoes}}
- Não descrevas isto como o Liquid Glass nativo da Apple: é uma aproximação web.
- \`backdrop-filter\` tem custo; define um orçamento e mede.
- Fornece um modo reduzido que mantém a legibilidade sem filtros.

## Implementação
1. Componente reutilizável com propriedade \`quality\` (alta, média, baixa).
2. Alta: filtro SVG com \`feTurbulence\` + \`feDisplacementMap\` no aro; brilho com variáveis CSS atualizadas no \`pointermove\`.
3. Média: aro em gradiente, sem filtro.
4. Baixa/reduzida: fundo quase sólido, sem blur nem animação.
5. Testa com fundos: {{fundos}}.

## Critérios de aceitação
- [ ] Texto e ícones com contraste AA em todos os fundos testados.
- [ ] Nenhuma queda de frames percetível ao rolar numa máquina modesta.
- [ ] Fallback visível e utilizável sem \`backdrop-filter\`.
- [ ] Capturas dos três níveis sobre os três fundos.

## Entregáveis
Componente, página de demonstração, capturas e uma tabela de suporte por motor (Chromium, Firefox, WebKit).`,
    skills: [{ name: "Liquid Glass Web", note: "técnicas ópticas e limites" }, { name: "Apple Materials", note: "princípios de material, sem imitar o nativo" }],
    tools: [
      { slug: "liquidglass-dev", name: "liquidglass.dev" },
      { slug: "css-liquid-glass", name: "CSS Liquid Glass" },
      { slug: "motion", name: "Motion" },
    ],
    tested: false,
  },
  {
    slug: "componente-react-acessivel",
    title: "Criar um componente React acessível de raiz",
    category: "frontend",
    summary: "Comportamento antes do estilo: teclado, foco, ARIA e estados — depois a aparência.",
    goal: "Entregar um componente reutilizável que funcione com teclado e leitores de ecrã.",
    when: "Quando precisas de um combobox, diálogo, tabs ou menu que não podes importar de uma biblioteca.",
    output: "Componente tipado, testado e documentado com exemplos de uso.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "componente", label: "Componente", placeholder: "ex.: combobox com pesquisa", defaultValue: "combobox com pesquisa" },
      { key: "padrao", label: "Padrão ARIA", placeholder: "ex.: combobox, dialog, tabs", options: ["combobox", "dialog", "tabs", "menu", "switch"], defaultValue: "combobox" },
    ],
    template: `# Componente acessível — {{componente}}

## Contexto
{{projeto}} ({{stack}}) precisa de {{componente}} sem adicionar uma dependência de UI completa.

## Objetivo
{{objetivo}}, seguindo o padrão ARIA \`{{padrao}}\`.

## Requisitos de comportamento
- Teclado: setas, Home/End, Enter, Escape quando aplicável.
- Foco visível e previsível; nunca esconder o foco atrás de um overlay.
- IDs ligados com \`aria-controls\`/\`aria-activedescendant\` quando o padrão exigir.
- Estados: normal, hover, focus, active, selected, disabled, loading, error.
- Texto de apoio para leitores de ecrã, não apenas cor.

## Restrições
- {{restricoes}}
- Sem \`div\` clicável quando existe um elemento semântico.
- Sem \`aria-label\` a substituir texto visível.

## Critérios de aceitação
- [ ] Teste com teclado apenas, do primeiro ao último controlo.
- [ ] axe sem violações críticas na página de exemplo.
- [ ] Teste unitário para abrir, filtrar, selecionar e cancelar.
- [ ] Funciona a 320 px e com zoom a 200%.

## Entregáveis
Código, testes, exemplos de uso e uma nota com as decisões de acessibilidade.`,
    skills: [{ name: "React Best Practices", note: "estado, efeitos e composição" }, { name: "WCAG 2.2", note: "critérios aplicáveis" }],
    tools: [
      { slug: "react", name: "React" },
      { slug: "radix-primitives", name: "Radix Primitives" },
      { slug: "vitest", name: "Vitest" },
    ],
    tested: false,
  },
  {
    slug: "api-tipos-erros",
    title: "Desenhar uma API com tipos e erros honestos",
    category: "backend",
    summary: "Contratos explícitos, validação na fronteira, erros máquina-legíveis e limites de abuso.",
    goal: "Uma API pequena que outro cliente consegue consumir sem adivinhar.",
    when: "Quando vais expor endpoints a um frontend, a um agente ou a terceiros.",
    output: "Contrato, implementação, testes e exemplos de pedido/resposta.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "recursos", label: "Recursos", placeholder: "ex.: projetos, membros, ficheiros", defaultValue: "projetos e membros" },
      { key: "auth", label: "Autenticação", placeholder: "ex.: sessão por cookie, token", defaultValue: "sessão por cookie httpOnly" },
    ],
    template: `# API — {{projeto}}

## Contexto
{{projeto}} ({{stack}}) precisa de endpoints para {{recursos}}.

## Objetivo
{{objetivo}}. A API deve ser previsível para quem a consome.

## Contrato
Para cada endpoint: método, caminho, autenticação ({{auth}}), corpo, respostas 2xx/4xx/5xx e exemplo real.

## Regras
- Validação na fronteira com um schema; o resto do código recebe tipos já validados.
- Erros no formato \`{ error, message, details? }\` com códigos estáveis.
- Nunca devolver stack traces, SQL ou segredos.
- Paginação com limite máximo; rejeitar limites acima do máximo.
- Operações de escrita verificam origem e autorização; nunca confiar em IDs enviados pelo cliente para decidir propriedade.
- Limites de taxa declarados e aplicados no servidor.

## Restrições
- {{restricoes}}

## Critérios de aceitação
- [ ] Testes para caminho felizes, validação e autorização negada.
- [ ] Nenhum endpoint devolve 200 com corpo de erro.
- [ ] Tempos de resposta medidos; sem N+1 evidente.
- [ ] Documentação com exemplos copiáveis.

## Entregáveis
Contrato, implementação, testes e uma nota de limitações (o que ainda não é transacional, por exemplo).`,
    skills: [{ name: "Security Review", note: "fronteiras e autorização" }, { name: "Source-Driven Development", note: "verificar a documentação oficial" }],
    tools: [
      { slug: "fastapi", name: "FastAPI" },
      { slug: "asp-net-core", name: "ASP.NET Core" },
      { slug: "zod", name: "Zod" },
    ],
    tested: false,
  },
  {
    slug: "mvp-fullstack",
    title: "Construir um MVP full stack em fatias verticais",
    category: "fullstack",
    summary: "Uma funcionalidade completa de ponta a ponta antes de generalizar; autenticação e dados só quando fizerem falta.",
    goal: "Ter algo utilizável e verificável em pouco tempo, sem arquitetura especulativa.",
    when: "Quando tens uma ideia e precisas de a testar com utilizadores reais.",
    output: "Uma fatia vertical publicada, com dados reais e um caminho de teste.",
    level: "intermédio",
    compat: ["claude-code", "codex", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "fatia", label: "Primeira fatia", placeholder: "ex.: criar projeto e listar os meus projetos", defaultValue: "criar um item e listar os meus itens" },
      { key: "dados", label: "Dados", placeholder: "ex.: SQLite local, Postgres gerido", defaultValue: "SQLite local durante o desenvolvimento" },
    ],
    template: `# MVP full stack — {{projeto}}

## Contexto
{{projeto}}, {{stack}}. Quero validar a ideia com a menor superfície possível.

## Objetivo
{{objetivo}}, começando pela fatia: {{fatia}}.

## Ordem de trabalho
1. Modelo de dados mínimo e migração reversível ({{dados}}).
2. Um endpoint validado e testado.
3. Uma ecrã que usa esse endpoint, com estados vazio, carregando e erro.
4. Autenticação só se a fatia precisar de identidade; caso contrário, adiar.
5. Deploy e verificação no ambiente publicado.

## Restrições
- {{restricoes}}
- Sem filas, cache distribuída ou microserviços nesta fase.
- Sem dados fictícios apresentados como reais.
- Segredos fora do repositório; nada de chaves no cliente.

## Critérios de aceitação
- [ ] A fatia funciona de ponta a ponta no ambiente publicado.
- [ ] Um segundo utilizador não vê os dados do primeiro.
- [ ] Testes: unidade no domínio, integração no endpoint, E2E no fluxo.
- [ ] Erros visíveis para o utilizador, não apenas na consola.

## Entregáveis
Código, migração, testes, URL de preview e uma lista do que ficou explicitamente fora desta fase.`,
    skills: [{ name: "Next.js Best Practices", note: "fronteiras servidor/cliente" }, { name: "Playwright", note: "fluxo E2E" }],
    tools: [
      { slug: "next-js", name: "Next.js" },
      { slug: "supabase", name: "Supabase" },
      { slug: "vercel", name: "Vercel" },
    ],
    tested: false,
  },
  {
    slug: "app-mobile-primeiro-ecra",
    title: "Primeiro ecrã de uma app mobile que não parece um formulário",
    category: "mobile",
    summary: "Hierarquia, áreas de toque, teclado e estados reais num ecrã pequeno.",
    goal: "Entregar um ecrã mobile utilizável com uma mão e legível ao sol.",
    when: "Quando começas uma app ou precisas de corrigir um ecrã que só funciona no simulador.",
    output: "Um ecrã implementado e testado em tamanhos reais.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "ecra", label: "Ecrã", placeholder: "ex.: início com lista e ação de criar", defaultValue: "início com lista e ação de criar" },
      { key: "plataformas", label: "Plataformas", placeholder: "ex.: React Native (iOS + Android)", defaultValue: "web mobile-first" },
    ],
    template: `# Ecrã mobile — {{projeto}}

## Contexto
{{projeto}} ({{stack}}, {{plataformas}}). Ecrã a construir: {{ecra}}.

## Objetivo
{{objetivo}}, com uma ação primária clara e o resto acessível.

## Regras de desenho
- Áreas de toque com pelo menos 44×44 px e separação suficiente.
- Uma coluna; nada de tabelas apertadas.
- Texto corrente a 16 px; linhas até ~70 caracteres.
- Ação principal ao alcance do polegar; destrutivas separadas.
- Estados: vazio, carregando, erro, offline, sucesso.
- Teclado virtual: o conteúdo não pode ficar escondido atrás do campo focado.

## Restrições
- {{restricoes}}
- Respeita \`prefers-reduced-motion\` e o modo de efeitos reduzidos.
- Sem gestos escondidos como única forma de aceder a algo essencial.

## Critérios de aceitação
- [ ] Testado a 320, 390 e 430 px, retrato e paisagem.
- [ ] Contraste AA e foco visível.
- [ ] Sem scroll horizontal; sem texto cortado a 200% de zoom.
- [ ] Capturas dos estados vazio, conteúdo e erro.

## Entregáveis
Ecrã implementado, capturas, nota de acessibilidade e lista de decisões de produto.`,
    skills: [{ name: "Apple Design Principles", note: "clareza e áreas de toque" }, { name: "Impeccable", note: "hierarquia e densidade" }],
    tools: [
      { slug: "react-native", name: "React Native" },
      { slug: "expo", name: "Expo" },
    ],
    tested: false,
  },
  {
    slug: "csharp-api-minima",
    title: "API mínima em C# com testes desde o primeiro endpoint",
    category: "csharp",
    summary: "Minimal API, validação, erros ProblemDetails e testes que correm na máquina e no CI.",
    goal: "Um serviço C# pequeno, observável e testável, sem cerimónia desnecessária.",
    when: "Quando vais construir um backend .NET ou aprender ASP.NET Core a sério.",
    output: "Projeto .NET com endpoints, testes e comandos reproduzíveis.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "dominio", label: "Domínio", placeholder: "ex.: tarefas com estado", defaultValue: "tarefas com estado" },
      { key: "dotnet", label: "Versão .NET", placeholder: "LTS instalada", defaultValue: "a versão LTS instalada" },
    ],
    template: `# API mínima em C# — {{projeto}}

## Contexto
{{projeto}} usa .NET ({{dotnet}}) e {{stack}}. Domínio: {{dominio}}.

## Objetivo
{{objetivo}} com o mínimo de código que ainda seja correto.

## Passos
1. Confirma \`dotnet --info\` e fixa a versão com \`global.json\`.
2. Cria o projeto web e um projeto de testes.
3. Implementa um endpoint de leitura e um de escrita com validação.
4. Devolve \`ProblemDetails\` para erros; não exponhas exceções internas.
5. Adiciona logs estruturados com IDs de correlação.
6. Testa com \`WebApplicationFactory\` e corre \`dotnet test\`.

## Restrições
- {{restricoes}}
- Sem base de dados antes de haver um teste do endpoint.
- Sem pacotes que não consigas justificar.

## Critérios de aceitação
- [ ] \`dotnet build\` e \`dotnet test\` passam numa máquina limpa.
- [ ] Endpoint inválido devolve 400 com detalhe útil, não 500.
- [ ] Swagger/OpenAPI reflete o contrato real.
- [ ] README com os três comandos para reproduzir.

## Entregáveis
Código, testes, comandos e uma nota sobre o que ainda não está pronto para produção.`,
    skills: [{ name: "Source-Driven Development", note: "documentação oficial .NET" }],
    tools: [
      { slug: "net-sdk", name: ".NET SDK" },
      { slug: "asp-net-core", name: "ASP.NET Core" },
      { slug: "visual-studio", name: "Visual Studio" },
    ],
    tested: false,
  },
  {
    slug: "python-servico-tipado",
    title: "Transformar um script Python num serviço tipado",
    category: "python",
    summary: "Ambiente reproduzível, validação, API pequena e testes — sem reescrever a lógica que já funciona.",
    goal: "Um serviço que outra pessoa consegue correr e em que consegue confiar.",
    when: "Quando um script já resolve o problema mas ainda não é utilizável por outros.",
    output: "Serviço com lockfile, tipos, endpoint e testes.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "script", label: "O que o script faz", placeholder: "ex.: lê CSV e gera relatório", defaultValue: "lê dados e gera um relatório" },
      { key: "gestor", label: "Gestor de dependências", placeholder: "ex.: uv", defaultValue: "uv" },
    ],
    template: `# Serviço Python — {{projeto}}

## Contexto
{{projeto}} tem um script que {{script}}. Quero expô-lo como serviço com {{stack}}.

## Objetivo
{{objetivo}} sem perder o comportamento atual.

## Plano
1. Congela o ambiente com {{gestor}} e um lockfile.
2. Separa a lógica pura (testável) da fronteira HTTP.
3. Valida entradas com um modelo tipado; devolve erros claros.
4. Um endpoint, um teste de sucesso e um de entrada inválida.
5. Mede o tempo da operação e regista sem dados pessoais.

## Restrições
- {{restricoes}}
- Sem variáveis de ambiente por documentar.
- Sem \`except\` genérico a esconder falhas.

## Critérios de aceitação
- [ ] Instalação reproduzível a partir do lockfile.
- [ ] Testes correm sem rede.
- [ ] Entrada inválida devolve 4xx, não 500.
- [ ] Nenhum segredo em logs ou no repositório.

## Entregáveis
Código, lockfile, testes, exemplos de pedido e uma nota de limitações.`,
    skills: [{ name: "Source-Driven Development", note: "documentação oficial" }, { name: "Test-Driven Development", note: "testes antes da fronteira" }],
    tools: [
      { slug: "python", name: "Python" },
      { slug: "uv", name: "uv" },
      { slug: "fastapi", name: "FastAPI" },
    ],
    tested: false,
  },
  {
    slug: "agente-regras-projeto",
    title: "Configurar um agente de código com regras do projeto",
    category: "agents",
    summary: "Contexto mínimo, permissões explícitas e verificação obrigatória — sem entregar o repositório.",
    goal: "Um agente que segue as convenções reais e para quando não sabe.",
    when: "Quando começas a usar Claude Code, Codex, OpenCode ou Cursor num repositório existente.",
    output: "Ficheiro de regras, limites de permissão e um fluxo de verificação.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "agente", label: "Agente", placeholder: "Claude Code, Codex, Cursor…", options: ["Claude Code", "Codex", "Cursor", "OpenCode"], defaultValue: "Claude Code" },
      { key: "proibido", label: "O que o agente não pode tocar", placeholder: "ex.: migrações, produção, segredos", defaultValue: "migrações, produção e ficheiros .env" },
    ],
    template: `# Regras do agente — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Agente: {{agente}}.

## Objetivo
{{objetivo}}, com contexto suficiente para trabalhar sem inventar.

## Conteúdo obrigatório do ficheiro de regras
- Comandos reais: instalar, correr, testar, verificar tipos, lint.
- Onde vive cada tipo de código (rotas, componentes, dados, testes).
- Convenções de estilo e de mensagens de commit.
- O que nunca fazer: {{proibido}}.
- Como pedir confirmação quando um passo é destrutivo.
- Como reportar incerteza: "não sei" é uma resposta aceitável.

## Fluxo de trabalho
1. Ler os ficheiros relevantes antes de propor alterações.
2. Plano curto com ficheiros a tocar.
3. Alterações pequenas, uma preocupação por passo.
4. Correr os comandos de verificação e colar o resultado.
5. Resumo final com o que foi verificado e o que não foi.

## Restrições
- {{restricoes}}
- Sem acesso a rede para instalar pacotes sem autorização.
- Sem credenciais no prompt, no repositório ou em logs.

## Critérios de aceitação
- [ ] Um novo colaborador consegue correr o projeto só com o ficheiro de regras.
- [ ] O agente não altera ficheiros fora do escopo sem perguntar.
- [ ] Cada tarefa termina com testes e diff revistos.

## Entregáveis
Ficheiro de regras, exemplo de sessão e lista de permissões.`,
    skills: [{ name: "AGENTS.md", note: "contexto persistente" }, { name: "Security Review", note: "permissões e segredos" }],
    tools: [
      { slug: "agents-md", name: "AGENTS.md" },
      { slug: "claude-code", name: "Claude Code" },
      { slug: "mcp-servers", name: "MCP servers" },
    ],
    tested: false,
  },
  {
    slug: "investigacao-tecnica",
    title: "Investigar uma decisão técnica com fontes",
    category: "quality",
    summary: "Comparar alternativas reais, separar facto de opinião e terminar com uma recomendação condicionada.",
    goal: "Tomar uma decisão defensável sem gastar semanas a ler blogs.",
    when: "Quando tens de escolher uma biblioteca, um serviço ou uma arquitetura.",
    output: "Relatório curto com critérios, evidência, recomendação e condições de reversão.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "decisao", label: "Decisão", placeholder: "ex.: base de dados para multi-tenant", defaultValue: "escolher uma biblioteca de componentes" },
      { key: "criterios", label: "Critérios", placeholder: "ex.: licença, manutenção, bundle, acessibilidade", defaultValue: "licença, manutenção, acessibilidade e custo" },
    ],
    template: `# Investigação — {{decisao}}

## Contexto
{{projeto}} ({{stack}}). Decisão a tomar: {{decisao}}.

## Objetivo
{{objetivo}}, com uma recomendação que eu possa defender.

## Critérios
{{criterios}}. Ordena-os antes de comparar; se dois critérios colidirem, diz qual cede.

## Método
1. Identifica 3–5 opções reais e a fonte primária de cada uma (documentação, repositório, licença).
2. Regista versão, data de verificação e licença. Não assumas que "open source" significa gratuito para o teu caso.
3. Compara com uma tabela: critério, opção A/B/C, evidência, risco.
4. Testa o caminho crítico de cada opção, se for barato (instalação, exemplo mínimo).
5. Escreve a recomendação e as condições em que mudarias de ideias.

## Restrições
- {{restricoes}}
- Não inventes popularidade, downloads ou benchmarks. Se não mediste, di-lo.
- Distingue "documentado" de "testado por nós".

## Critérios de aceitação
- [ ] Cada afirmação tem fonte ou é marcada como inferência.
- [ ] A recomendação indica o custo de reversão.
- [ ] Existe uma opção de saída se a escolha falhar.

## Entregáveis
Relatório de 1–2 páginas, tabela comparativa e um exemplo mínimo da opção recomendada.`,
    skills: [{ name: "Research", note: "fontes primárias" }, { name: "Doubt-Driven Development", note: "contra-argumentos" }],
    tools: [
      { slug: "exa", name: "Exa" },
      { slug: "context7", name: "Context7" },
    ],
    tested: false,
  },
  {
    slug: "debug-sistematico",
    title: "Depurar um bug sem adivinhar",
    category: "quality",
    summary: "Reproduzir, reduzir, formar hipóteses, instrumentar e provar a correção com um teste.",
    goal: "Encontrar a causa e impedir a regressão, não apenas fazer desaparecer o sintoma.",
    when: "Quando algo falha de forma intermitente ou já tentaste três correções sem sucesso.",
    output: "Causa raiz, correção mínima, teste de regressão e nota de impacto.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "sintoma", label: "Sintoma", placeholder: "O que acontece e quando", defaultValue: "a página falha ao recarregar" },
      { key: "ambiente", label: "Ambiente", placeholder: "ex.: Node 24, Windows, Chrome", defaultValue: "ambiente local e produção" },
    ],
    template: `# Depuração — {{projeto}}

## Contexto
{{projeto}} ({{stack}}, {{ambiente}}). Sintoma: {{sintoma}}.

## Objetivo
{{objetivo}}.

## Regras
- Restrições do projeto: {{restricoes}}.
- Não alteres código antes de reproduzir o problema.
- Uma hipótese de cada vez; regista o que a confirma ou refuta.
- Prefere instrumentação a prints espalhados: logs com contexto, breakpoints, testes.
- Não "corrijas" desativando verificações ou aumentando timeouts sem explicar porquê.

## Método
1. Passos mínimos de reprodução; frequência (sempre, 1 em 10).
2. Reduzir o caso até ao menor input que falha.
3. Listar 3 hipóteses plausíveis e o teste mais barato para cada.
4. Corrigir a causa, não o sintoma.
5. Escrever um teste que falha antes da correção e passa depois.
6. Verificar que nada mais regrediu.

## Critérios de aceitação
- [ ] Reprodução documentada e agora impossível.
- [ ] Teste de regressão no repositório.
- [ ] Explicação da causa em duas frases, sem jargão desnecessário.

## Entregáveis
Diff, teste, nota de causa raiz e o que monitorizar para detetar recorrência.`,
    skills: [{ name: "Systematic Debugging", note: "método e evidência" }, { name: "Test-Driven Development", note: "teste antes da correção" }],
    tools: [
      { slug: "vitest", name: "Vitest" },
      { slug: "playwright", name: "Playwright" },
    ],
    tested: false,
  },
  {
    slug: "revisao-de-codigo",
    title: "Rever um diff com prioridades claras",
    category: "quality",
    summary: "Separar bloqueios de sugestões, apontar evidência e não reescrever o trabalho dos outros.",
    goal: "Uma revisão que melhora o código sem bloquear por preferência pessoal.",
    when: "Antes de fazer merge, sobretudo em código gerado por agentes.",
    output: "Comentários priorizados com severidade, evidência e sugestão mínima.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "diff", label: "Âmbito do diff", placeholder: "ex.: PR #42, ficheiros X e Y", defaultValue: "o diff atual" },
      { key: "risco", label: "Risco principal", placeholder: "ex.: autenticação, migração de dados", defaultValue: "alterações de comportamento" },
    ],
    template: `# Revisão de código — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Rever: {{diff}}. Risco principal: {{risco}}.

## Objetivo
{{objetivo}}.

## Como rever
1. Lê o diff inteiro antes de comentar.
2. Classifica cada achado: **bloqueio** (correção necessária), **risco** (precisa de decisão), **sugestão** (opcional), **elogio** (quando algo está bem).
3. Para cada bloqueio: ficheiro/linha, comportamento observado, porquê, correção mínima.
4. Verifica: validação de entrada, autorização, erros, estados, acessibilidade, testes e migrações.
5. Corre os testes e diz o resultado real; não assumes que passam.

## Restrições
- {{restricoes}}
- Sem reescrever o PR por gosto. Prefere comentários acionáveis.
- Não aproves com testes falhados ou sem saber o que mudou.

## Critérios de aceitação
- [ ] Cada comentário tem severidade e justificação.
- [ ] Nenhum comentário é apenas "isto não me parece bem".
- [ ] Lista final: o que impede merge, o que pode esperar.

## Entregáveis
Revisão priorizada e um resumo de 5 linhas para quem não vai ler o diff.`,
    skills: [{ name: "Code Review", note: "múltiplos eixos" }, { name: "Receiving Code Review", note: "rigor sem performatividade" }],
    tools: [
      { slug: "semgrep", name: "Semgrep" },
      { slug: "vitest", name: "Vitest" },
    ],
    tested: false,
  },
  {
    slug: "auditoria-seguranca-defensiva",
    title: "Auditar a superfície de ataque do teu próprio serviço",
    category: "quality",
    summary: "Autenticação, autorização, segredos, validação e dependências — com âmbito e autorização explícitos.",
    goal: "Encontrar e corrigir fragilidades reais antes de expor o serviço.",
    when: "Antes de publicar, depois de adicionar contas ou sempre que mudares permissões.",
    output: "Relatório com severidade, prova, correção e verificação.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "superficie", label: "Superfície", placeholder: "ex.: API, painel, uploads", defaultValue: "rotas de API e uploads" },
      { key: "autorizacao", label: "Autorização para testar", placeholder: "Confirma que a infraestrutura é tua", defaultValue: "infraestrutura própria, ambiente local" },
    ],
    template: `# Auditoria defensiva — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Superfície: {{superficie}}. Autorização: {{autorizacao}}.

## Objetivo
{{objetivo}}, sem testes destrutivos.

## Âmbito e regras
- Restrições do projeto: {{restricoes}}.
- Só infraestrutura própria ou com autorização escrita. Fora disso, não testar.
- Sem DoS, sem exfiltração de dados de terceiros, sem engenharia social.
- Segredos encontrados: revogar, não copiar para o relatório.

## Checklist
1. Autenticação: sessões, expiração, rotação, logout real.
2. Autorização: cada objeto verificado no servidor, nunca por ID do cliente.
3. Entrada: validação, limites, uploads, SSRF, injeção.
4. Segredos: histórico Git, logs, bundle do cliente.
5. Dependências: vulnerabilidades conhecidas e pacotes abandonados.
6. Cabeçalhos, CORS, cookies e CSRF.
7. Erros: sem stack traces nem detalhes internos.

## Critérios de aceitação
- [ ] Cada achado tem severidade, prova reproduzível e correção.
- [ ] Correções verificadas com um teste ou pedido concreto.
- [ ] Nenhuma alteração de produção sem revisão humana.

## Entregáveis
Relatório, diff de correções e checklist do que ficou por verificar.`,
    skills: [{ name: "Security Review", note: "modelo de ameaças" }, { name: "Defensive Security", note: "âmbito ético" }],
    tools: [
      { slug: "semgrep", name: "Semgrep" },
      { slug: "gitleaks", name: "Gitleaks" },
    ],
    tested: false,
  },
  {
    slug: "testes-e2e-playwright",
    title: "Escrever testes E2E que não são frágeis",
    category: "quality",
    summary: "Seletores por papel, estados reais, dados isolados e um teste por risco — não um por botão.",
    goal: "Uma rede de segurança que apanha regressões sem falhar por motivos irrelevantes.",
    when: "Quando os fluxos principais já existem e precisas de os proteger.",
    output: "Suite E2E com servidor de teste, fixtures e relatório.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "fluxos", label: "Fluxos críticos", placeholder: "ex.: onboarding, pesquisa, compra", defaultValue: "entrada, pesquisa e ação principal" },
      { key: "motores", label: "Motores", placeholder: "ex.: Chromium, Firefox, WebKit", defaultValue: "Chromium, Firefox e WebKit" },
    ],
    template: `# Testes E2E — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Fluxos: {{fluxos}}. Motores: {{motores}}.

## Objetivo
{{objetivo}}.

## Regras
- Restrições do projeto: {{restricoes}}.
- Seletores por papel e nome acessível; evita classes CSS e posições.
- Cada teste prepara o seu estado e não depende da ordem.
- Espera por condições observáveis, não por \`sleep\`.
- Um teste por risco de produto, não por elemento.
- Dados de teste isolados; nunca apontar para produção.

## Estrutura
1. Configuração com \`webServer\` e \`baseURL\`.
2. Fixtures para autenticação e estado inicial.
3. Fluxos: caminho feliz, erro esperado e estado vazio.
4. Acessibilidade automática (axe) nas páginas principais.
5. Capturas apenas em falha; traces para depuração.

## Critérios de aceitação
- [ ] Suite corre de forma determinística três vezes seguidas.
- [ ] Nenhum teste passa por engano quando a funcionalidade está desligada.
- [ ] Falhas mostram o passo e o URL.

## Entregáveis
Suite, instruções de execução e relatório com o que está coberto e o que não está.`,
    skills: [{ name: "Playwright", note: "seletores e fixtures" }, { name: "Verification Before Completion", note: "evidência antes de afirmações" }],
    tools: [
      { slug: "playwright", name: "Playwright" },
      { slug: "axe-core", name: "axe-core" },
    ],
    tested: false,
  },
  {
    slug: "acessibilidade-wcag-22",
    title: "Auditar e corrigir acessibilidade até WCAG 2.2 AA",
    category: "quality",
    summary: "Contraste, teclado, foco, semântica e zoom — com correções de causa, não remendos.",
    goal: "Tornar as páginas principais utilizáveis por teclado, leitores de ecrã e visão reduzida.",
    when: "Antes de publicar ou quando uma auditoria automática acusa violações.",
    output: "Relatório axe, correções e verificação manual dos pontos que a máquina não vê.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "paginas", label: "Páginas", placeholder: "ex.: /, /explore, /conta", defaultValue: "as páginas principais" },
      { key: "nivel", label: "Nível", placeholder: "WCAG 2.2 AA", options: ["WCAG 2.2 AA", "WCAG 2.2 AAA"], defaultValue: "WCAG 2.2 AA" },
    ],
    template: `# Acessibilidade — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Páginas: {{paginas}}. Alvo: {{nivel}}.

## Objetivo
{{objetivo}}.

## Método
1. Auditoria automática com axe em cada página, nos temas claro e escuro.
2. Navegação só com teclado: ordem lógica, foco visível, sem armadilhas.
3. Zoom a 200% e largura de 320 px sem perda de conteúdo.
4. Semântica: headings, landmarks, listas, formulários e mensagens de erro associadas.
5. Movimento: \`prefers-reduced-motion\` e o interruptor manual de efeitos.
6. Toque: alvos ≥24 px (idealmente 44) e separação suficiente.

## Regras
- Restrições do projeto: {{restricoes}}.
- Corrige a causa: tokens de contraste, estrutura HTML, rótulos — não escondas elementos.
- Não uses \`aria-label\` para compensar texto visível em falta.
- Um estado nunca é comunicado só por cor.

## Critérios de aceitação
- [ ] Zero violações críticas e graves no axe.
- [ ] Um leitor de ecrã consegue completar a tarefa principal.
- [ ] Capturas com foco visível e tema claro.

## Entregáveis
Relatório antes/depois, diff e lista do que exige teste humano (leitor de ecrã real).`,
    skills: [{ name: "Apple Accessibility", note: "foco e movimento" }, { name: "axe-core", note: "auditoria automática" }],
    tools: [
      { slug: "axe-core", name: "axe-core" },
      { slug: "playwright", name: "Playwright" },
    ],
    tested: false,
  },
  {
    slug: "performance-web-medida",
    title: "Melhorar performance com medições, não opiniões",
    category: "quality",
    summary: "Baseline, orçamento, diagnóstico e uma alteração de cada vez — com números antes e depois.",
    goal: "Melhorar uma métrica real sem degradar a experiência nem a manutenção.",
    when: "Quando a página parece lenta ou quando vais adicionar algo pesado.",
    output: "Baseline, gargalo identificado, alteração e comparação medida.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "pagina", label: "Página", placeholder: "ex.: homepage", defaultValue: "a homepage" },
      { key: "metrica", label: "Métrica", placeholder: "ex.: LCP, INP, CLS", options: ["LCP", "INP", "CLS", "TBT"], defaultValue: "LCP" },
    ],
    template: `# Performance — {{projeto}}

## Contexto
{{projeto}} ({{stack}}), página {{pagina}}. Métrica alvo: {{metrica}}.

## Objetivo
{{objetivo}}, com um orçamento explícito.

## Método
1. Mede o baseline em produção ou build de produção, 5 execuções, mediana e pior caso. Ambiente de dev não conta.
2. Identifica o gargalo: rede, JavaScript, fontes, imagens, layout, trabalho no servidor.
3. Propõe no máximo 3 alterações com impacto estimado e risco.
4. Aplica uma de cada vez e mede novamente.
5. Confirma que acessibilidade e funcionalidade continuam intactas.

## Regras
- {{restricoes}}
- Sem afirmar ganhos sem medição.
- Não carregues bibliotecas pesadas para efeitos decorativos; condiciona-as a interação ou remove-as.
- Pausa animações fora do ecrã e respeita movimento reduzido.

## Critérios de aceitação
- [ ] Tabela antes/depois com mediana e pior caso.
- [ ] Sem regressão de CLS ou de acessibilidade.
- [ ] A alteração é reversível e documentada.

## Entregáveis
Relatório de medição, diff, e uma nota do que não valeu a pena otimizar.`,
    skills: [{ name: "Vercel React Best Practices", note: "custos de render" }, { name: "Web Vitals", note: "métricas reais" }],
    tools: [
      { slug: "pagespeed-insights", name: "PageSpeed Insights" },
      { slug: "lighthouse", name: "Lighthouse" },
    ],
    tested: false,
  },
  {
    slug: "documentacao-tecnica",
    title: "Escrever documentação que responde a perguntas reais",
    category: "quality",
    summary: "Começar pela tarefa do leitor, não pela arquitetura; exemplos que correm e limites declarados.",
    goal: "Permitir que alguém use o projeto sem pedir ajuda.",
    when: "Quando o README explica o que é mas não como começar.",
    output: "README, guia de início e referência curta com exemplos verificados.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "leitores", label: "Leitores", placeholder: "ex.: novos colaboradores", defaultValue: "quem chega ao projeto pela primeira vez" },
      { key: "duvidas", label: "Perguntas frequentes", placeholder: "ex.: como correr, como publicar", defaultValue: "como instalar, correr e publicar" },
    ],
    template: `# Documentação — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Leitores: {{leitores}}.

## Objetivo
{{objetivo}}, respondendo a: {{duvidas}}.

## Estrutura
1. O que é, em duas frases, e o que não é.
2. Início rápido: comandos copiáveis, na ordem exata, com pré-requisitos.
3. Tarefas comuns, cada uma com resultado esperado.
4. Configuração: variáveis, valores por omissão e o que é obrigatório.
5. Limitações e erros conhecidos.
6. Como contribuir e como pedir ajuda.

## Regras
- {{restricoes}}
- Cada comando foi executado; cola a saída relevante.
- Sem capturas desatualizadas; prefere texto.
- Explica termos técnicos na primeira utilização.

## Critérios de aceitação
- [ ] Uma pessoa nova consegue correr o projeto só com o guia.
- [ ] Nenhum comando depende de contexto não documentado.
- [ ] Limitações declaradas, sem promessas vagas.

## Entregáveis
README revisto, guia de início e lista de perguntas que ficaram sem resposta.`,
    skills: [{ name: "Documentation", note: "estrutura por tarefas" }],
    tools: [{ slug: "agents-md", name: "AGENTS.md" }],
    tested: false,
  },
  {
    slug: "schema-base-dados",
    title: "Desenhar um schema que aguenta o primeiro ano",
    category: "data",
    summary: "Chaves, relações, índices e migrações reversíveis — com dados reais e autorização por linha.",
    goal: "Evitar a migração dolorosa antes de haver utilizadores.",
    when: "Quando vais persistir dados pela primeira vez ou adicionar multi-utilizador.",
    output: "Schema, migração, consultas de verificação e plano de evolução.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "entidades", label: "Entidades", placeholder: "ex.: utilizadores, projetos, itens", defaultValue: "utilizadores, projetos e itens" },
      { key: "motor", label: "Motor", placeholder: "ex.: PostgreSQL, SQLite", options: ["PostgreSQL", "SQLite", "MySQL"], defaultValue: "PostgreSQL" },
    ],
    template: `# Schema de dados — {{projeto}}

## Contexto
{{projeto}} ({{stack}}), motor {{motor}}. Entidades: {{entidades}}.

## Objetivo
{{objetivo}}.

## Requisitos
- Chaves estáveis; IDs opacos para o cliente.
- Relações com integridade referencial e política de eliminação explícita.
- Índices justificados por consultas reais, não por intuição.
- Campos de auditoria (criação/alteração) e, se houver utilizadores, propriedade por linha.
- Migrações reversíveis, testadas numa cópia.

## Regras
- {{restricoes}}
- Nunca guardar segredos em texto simples.
- Não usar o email como chave primária.
- Consultas sempre parametrizadas.

## Critérios de aceitação
- [ ] Migração sobe e desce sem perda de dados de teste.
- [ ] Consulta de listagem não faz N+1.
- [ ] Um utilizador não consegue ler dados de outro (teste negativo).
- [ ] Plano de backup e restauro documentado.

## Entregáveis
Schema, migrações, consultas de verificação e nota de evolução (o que muda com 100× dados).`,
    skills: [{ name: "Database Design", note: "modelação e índices" }, { name: "Security Review", note: "propriedade por linha" }],
    tools: [
      { slug: "postgresql", name: "PostgreSQL" },
      { slug: "dbeaver", name: "DBeaver" },
    ],
    tested: false,
  },
  {
    slug: "criar-skill-agente",
    title: "Criar uma skill de agente que seja útil e segura",
    category: "agents",
    summary: "Nome, gatilhos, instruções operacionais, limites e exemplos — sem scripts escondidos.",
    goal: "Empacotar conhecimento específico que um agente carrega quando é relevante.",
    when: "Quando repetes as mesmas instruções em todos os prompts de um domínio.",
    output: "SKILL.md revisto, exemplos e nota de segurança.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      { key: "dominio", label: "Domínio", placeholder: "ex.: acessibilidade em React", defaultValue: "acessibilidade em React" },
      { key: "agente", label: "Agente alvo", placeholder: "Claude Code, Codex…", options: ["Claude Code", "Codex", "Cursor", "OpenCode", "Qualquer"], defaultValue: "Claude Code" },
      { key: "restricoes", label: "Limites", placeholder: "O que a skill não deve fazer", defaultValue: "não executar comandos destrutivos" },
    ],
    template: `# Criar uma skill — {{dominio}}

## Contexto
Quero uma skill para {{agente}} que melhore tarefas de {{dominio}}.

## Estrutura do SKILL.md
1. \`name\` curto e estável; \`description\` com quando usar e quando não usar.
2. Objetivo em duas frases.
3. Procedimento numerado, específico e verificável.
4. Checklist de qualidade.
5. Anti-padrões com exemplos.
6. Limites: {{restricoes}}.
7. Recursos externos apenas se necessários, com origem e licença.

## Regras
- Instruções, não código não auditado. Se incluíres scripts, explica o que fazem e pede confirmação.
- Nada de "nunca pares" ou instruções que desativem proteções.
- Sem dados pessoais, chaves ou caminhos absolutos de uma máquina.
- Testa a skill com três pedidos diferentes antes de publicar.

## Critérios de aceitação
- [ ] Um agente sem contexto prévio entende quando aplicar a skill.
- [ ] O resultado é verificável por uma checklist.
- [ ] A skill não pede permissões além do necessário.

## Entregáveis
SKILL.md, três exemplos de utilização e uma nota de riscos.`,
    skills: [{ name: "Skill Security Review", note: "auditar antes de instalar" }, { name: "Writing Skills", note: "estrutura e gatilhos" }],
    tools: [
      { slug: "agents-md", name: "AGENTS.md" },
      { slug: "anthropic-skills", name: "Anthropic Skills" },
    ],
    tested: false,
  },
  {
    slug: "configurar-mcp",
    title: "Configurar um servidor MCP com o mínimo de permissões",
    category: "agents",
    summary: "Escolher o servidor, limitar ferramentas, proteger credenciais e verificar o que o agente consegue fazer.",
    goal: "Dar ao agente acesso útil sem entregar mais do que precisa.",
    when: "Quando o agente precisa de ler documentação, issues ou ficheiros externos.",
    output: "Configuração, lista de permissões e teste do que está exposto.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "servidor", label: "Servidor MCP", placeholder: "ex.: GitHub, filesystem, browser", defaultValue: "servidor de documentação" },
      { key: "dados", label: "Dados acessíveis", placeholder: "ex.: apenas leitura do repositório X", defaultValue: "apenas leitura" },
    ],
    template: `# Configuração MCP — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Servidor: {{servidor}}. Dados: {{dados}}.

## Objetivo
{{objetivo}}.

## Passos
1. Confirma a origem do servidor, a licença e quem o mantém.
2. Instala localmente, sem instaladores remotos não revistos.
3. Configura credenciais por variáveis de ambiente, com o mínimo de escopo.
4. Ativa apenas as ferramentas necessárias; desativa o resto.
5. Testa uma leitura permitida e uma operação que deve falhar.
6. Registra o que o agente consegue ver e alterar.

## Regras
- {{restricoes}}
- Sem tokens de escrita se a tarefa só precisa de leitura.
- Sem acesso a home directories inteiros ou a produção.
- Revoga a credencial no fim, se foi temporária.

## Critérios de aceitação
- [ ] Lista explícita de ferramentas ativas.
- [ ] Operação não autorizada falha e fica registada.
- [ ] Nenhum segredo no ficheiro de configuração versionado.

## Entregáveis
Configuração, lista de permissões, resultados dos testes e plano de revogação.`,
    skills: [{ name: "Security Review", note: "superfície e credenciais" }, { name: "MCP", note: "ferramentas e escopos" }],
    tools: [
      { slug: "mcp-servers", name: "MCP servers" },
      { slug: "github-mcp-server", name: "GitHub MCP" },
    ],
    tested: false,
  },
  {
    slug: "portfolio-com-provas",
    title: "Construir um portfólio que mostra trabalho, não adjetivos",
    category: "web",
    summary: "Três casos com problema, decisão e resultado; contacto real; sem métricas inventadas.",
    goal: "Convencer alguém em dois minutos de que sabes resolver problemas.",
    when: "Quando precisas de um portfólio para candidaturas ou clientes.",
    output: "Página publicada com casos reais, capturas e contacto.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      { key: "projeto", label: "Nome", placeholder: "O teu nome ou marca", defaultValue: "o meu portfólio" },
      { key: "stack", label: "Stack", placeholder: "ex.: Astro, HTML e CSS", defaultValue: "HTML, CSS e um pouco de JavaScript" },
      { key: "objetivo", label: "Objetivo", placeholder: "Emprego, clientes, freelancing", defaultValue: "conseguir entrevistas" },
      { key: "restricoes", label: "Restrições", placeholder: "ex.: sem backend, publicar grátis", defaultValue: "alojamento gratuito, sem backend" },
    ],
    template: `# Portfólio — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Objetivo: {{objetivo}}.

## Conteúdo
- Uma frase sobre o que fazes e para quem.
- Três casos: problema, decisão, resultado. Sem "paixão por tecnologia".
- Para cada caso: uma captura real, o teu papel, uma limitação.
- Contacto direto (email ou formulário) e link para código, quando público.

## Regras
- {{restricoes}}
- Não inventes clientes, números ou prémios.
- Se o projeto foi académico ou pessoal, di-lo.
- Sem carrosséis automáticos; o conteúdo tem de ser legível sem interação.

## Arquitetura
- Reutiliza os componentes e estilos existentes; se ainda não existirem, mantém um único layout base.
- Os casos partilham uma estrutura, mas não um texto genérico copiado.

## Referências
- Compara a composição com https://www.awwwards.com/portfolios/ e https://read.cv/explore sem copiar identidade ou conteúdo.

## Verificação
- Mede LCP e CLS com Lighthouse e testa o percurso completo a 320 px.

## Critérios de aceitação
- [ ] Um visitante entende o que fazes sem scroll infinito.
- [ ] Funciona a 320 px, com teclado e com zoom a 200%.
- [ ] LCP abaixo de 2,5 s; imagens com dimensões declaradas.
- [ ] Nenhum texto placeholder ou link morto.

## Entregáveis
Site publicado, capturas mobile/desktop e uma nota do que vais atualizar a seguir.`,
    skills: [{ name: "Frontend Design", note: "composição e tipografia" }],
    tools: [
      { slug: "astro", name: "Astro" },
      { slug: "vercel", name: "Vercel" },
      { slug: "figma", name: "Figma" },
    ],
    tested: false,
  },
  {
    slug: "plano-aprendizagem-12-semanas",
    title: "Plano de aprendizagem de 12 semanas, com entregas",
    category: "learn",
    summary: "Objetivo verificável, prática deliberada, projeto real e revisões — sem listas de cursos infinitas.",
    goal: "Sair do consumo de tutoriais para a construção de algo que funcione.",
    when: "Quando começas do zero ou queres consolidar uma stack específica.",
    output: "Plano semanal com entregas, critérios e tempo realista.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      { key: "objetivo", label: "Objetivo final", placeholder: "ex.: publicar uma app com base de dados", defaultValue: "publicar uma aplicação pequena com autenticação" },
      { key: "horas", label: "Horas por semana", placeholder: "ex.: 8", defaultValue: "8" },
      { key: "stack", label: "Stack", placeholder: "ex.: JavaScript, React, SQLite", defaultValue: "JavaScript, React e SQLite" },
      { key: "nivel", label: "Nível atual", placeholder: "Nunca programei / já escrevo scripts", options: ["Nunca programei", "Já escrevo scripts", "Já trabalho na área"], defaultValue: "Nunca programei" },
    ],
    template: `# Plano de aprendizagem — 12 semanas

## Contexto
Nível: {{nivel}}. Objetivo: {{objetivo}}. Tempo disponível: {{horas}} h/semana. Stack: {{stack}}.

## Princípios
- 60% a construir, 30% a ler/documentação, 10% a revisões.
- Uma entrega por semana, mesmo que pequena.
- Nada de cursos que não produzam código teu.
- Erros fazem parte: cada semana inclui um bloco de depuração.

## Estrutura
Semanas 1–2: fundamentos e ambiente (editor, terminal, Git).
Semanas 3–4: primeira página/serviço e deploy.
Semanas 5–6: dados e estado; uma funcionalidade completa.
Semanas 7–8: autenticação, erros e testes.
Semanas 9–10: performance, acessibilidade e revisão de código.
Semanas 11–12: polimento, documentação e publicação.

## Critérios de aceitação
- [ ] O objetivo final está demonstrado, não apenas estudado.
- [ ] Cada semana tem uma entrega verificável e um tempo máximo.
- [ ] Existe um plano para quando falhares uma semana (não reinicies do zero).

## Entregáveis
Calendário semanal, lista de recursos reais (do catálogo), projeto final e retrospetiva de meia jornada.`,
    skills: [{ name: "Deliberate Practice", note: "prática com feedback" }],
    tools: [
      { slug: "visual-studio-code", name: "VS Code" },
      { slug: "git", name: "Git" },
      { slug: "mdn-learn", name: "MDN Learn" },
    ],
    tested: false,
  },
  {
    slug: "refatorar-componente-react",
    title: "Refatorar um componente React sem mudar o comportamento",
    category: "frontend",
    summary: "Separar responsabilidades, reduzir estado e provar que a interface se comporta exatamente igual.",
    goal: "Tornar um componente grande legível e testável sem alterar o que o utilizador vê.",
    when: "Quando um componente passou de 200 linhas ou junta dados, efeitos e apresentação.",
    output: "Componentes mais pequenos, testes de comportamento e um diff explicado.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "componente", label: "Componente", placeholder: "ex.: PainelDeProjetos.tsx", defaultValue: "o componente principal" },
    ],
    template: `# Refatoração de componente — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Componente: {{componente}}.

## Objetivo
{{objetivo}}, sem alterar markup visível, texto ou comportamento.

## Método
1. Escreve um teste que capture o comportamento atual (render, interações, estados).
2. Lista responsabilidades: obter dados, transformar, apresentar, tratar eventos.
3. Extrai apresentação pura primeiro; mantém a lógica onde está.
4. Move estado para o nível mais baixo que ainda é correto; evita contexto global.
5. Remove efeitos desnecessários e memoização sem critério.
6. Corre os testes antes e depois; compara capturas.

## Restrições
- {{restricoes}}
- Sem novas dependências de estado.
- Sem alterar a API pública do componente sem necessidade.

## Critérios de aceitação
- [ ] Testes passam antes e depois.
- [ ] Nenhum componente acima de 120 linhas sem justificação.
- [ ] Sem regressões visuais nas capturas.

## Entregáveis
Diff por passos, testes e lista do que ficou deliberadamente igual.`,
    skills: [{ name: "React Best Practices", note: "estado e fronteiras" }],
    tools: [{ slug: "react", name: "React" }, { slug: "vitest", name: "Vitest" }],
    tested: false,
  },
  {
    slug: "escala-tipografica-fluida",
    title: "Definir uma escala tipográfica fluida e legível",
    category: "design",
    summary: "Relação entre tamanhos, alturas de linha e medida de leitura — sem aumentar tudo às cegas.",
    goal: "Uma escala que funcione de 320 px a 1920 px e continue confortável a 200% de zoom.",
    when: "Quando os títulos gritam, o corpo é pequeno e a hierarquia depende só de cor.",
    output: "Tokens de tipo, tabela de escala e capturas em três larguras.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "tipografia", label: "Tipografia", placeholder: "Fonte de interface e de código", defaultValue: "uma sans geométrica para UI e uma mono para código" },
    ],
    template: `# Escala tipográfica — {{projeto}}

## Contexto
{{projeto}} ({{stack}}) usa {{tipografia}}.

## Objetivo
{{objetivo}} com uma escala previsível e mensurável.

## Requisitos
- Corpo entre 16 e 18 px; nada importante abaixo de 13 px.
- Altura de linha 1,5–1,7 no corpo; 1,05–1,2 em títulos grandes.
- Medida de leitura entre 55 e 75 caracteres.
- Escala com razão consistente (1,2–1,333) e no máximo seis degraus.
- \`clamp()\` para fluidez, com limites que evitem texto minúsculo em mobile.
- Um multiplicador global para preferência de tamanho, sem mexer no espaçamento.

## Restrições
- {{restricoes}}
- Sem fontes decorativas no corpo.
- Evita pesos abaixo de 400 para texto pequeno em fundo escuro.

## Critérios de aceitação
- [ ] Tabela com tamanho, altura de linha e uso por degrau.
- [ ] Sem overflow a 320 px e a 200% de zoom.
- [ ] Contraste AA no texto corrente.

## Verificação
- Mede os tamanhos computados a 320 px, 768 px e 1920 px e testa o zoom a 200%.

## Entregáveis
Tokens, tabela, capturas e nota sobre o que mudou na hierarquia.`,
    skills: [{ name: "Impeccable", note: "hierarquia e ritmo" }, { name: "Apple Design Principles", note: "clareza" }],
    tools: [{ slug: "tailwind-css", name: "Tailwind CSS" }],
    tested: false,
  },
  {
    slug: "formulario-acessivel-validacao",
    title: "Construir um formulário acessível com validação útil",
    category: "frontend",
    summary: "Rótulos persistentes, erros associados, foco previsível e nenhuma mensagem que culpe o utilizador.",
    goal: "Um formulário que uma pessoa consegue completar com teclado e leitor de ecrã.",
    when: "Quando há campos, erros e um botão de submissão — ou seja, quase sempre.",
    output: "Formulário implementado, estados documentados e testes de teclado.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "campos", label: "Campos", placeholder: "ex.: nome, email, mensagem", defaultValue: "nome, email e mensagem" },
    ],
    template: `# Formulário acessível — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Campos: {{campos}}.

## Objetivo
{{objetivo}}.

## Requisitos
- Cada campo tem label visível e associado; placeholder não substitui label.
- Erros junto ao campo, ligados por \`aria-describedby\`, com texto que diz o que corrigir.
- Foco no primeiro erro após submissão inválida.
- Não perder dados preenchidos quando a validação falha.
- Estados: normal, foco, erro, sucesso, carregando, desativado.
- Alvos de toque de pelo menos 44 px.

## Restrições
- {{restricoes}}
- Sem validar apenas no cliente: o servidor valida de novo.
- Sem mensagens de erro genéricas como "valores inválidos".

## Critérios de aceitação
- [ ] Preenchimento completo só com teclado.
- [ ] axe sem violações no formulário.
- [ ] Erro de servidor visível e recuperável.

## Entregáveis
Código, capturas dos estados e nota de acessibilidade.`,
    skills: [{ name: "WCAG 2.2", note: "formulários e erros" }],
    tools: [{ slug: "react", name: "React" }, { slug: "axe-core", name: "axe-core" }],
    tested: false,
  },
  {
    slug: "tokens-modo-escuro-legivel",
    title: "Criar um modo escuro legível, não um filtro invertido",
    category: "design",
    summary: "Superfícies com níveis, texto com contraste e acentos que não vibram sobre preto.",
    goal: "Dois temas coerentes a partir dos mesmos tokens semânticos.",
    when: "Quando o tema claro existe e o escuro foi feito por inversão.",
    output: "Tokens semânticos, tabela de contraste e capturas dos dois temas.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "acento", label: "Cor de acento", placeholder: "ex.: verde #00FF41", defaultValue: "um verde de sinal" },
    ],
    template: `# Modo escuro — {{projeto}}

## Contexto
{{projeto}} ({{stack}}), acento {{acento}}.

## Objetivo
{{objetivo}} mantendo o mesmo significado entre temas.

## Método
1. Define tokens semânticos: fundo, superfície, superfície elevada, linha, texto, texto secundário, acento, perigo, aviso.
2. No escuro, evita preto puro em superfícies grandes; usa carvão com matiz.
3. Não uses branco puro em blocos longos: reduz a fadiga.
4. Verifica contraste de texto e de ícones (4,5:1 e 3:1).
5. Desatura o acento em fundos escuros quando vibrar demasiado.
6. Testa estados de foco, seleção, desativado e erro.

## Restrições
- {{restricoes}}
- Sem \`!important\`.
- Sem cores hexadecimais espalhadas por componentes.

## Critérios de aceitação
- [ ] Tabela de contraste por par de tokens.
- [ ] axe limpo nos dois temas.
- [ ] Capturas do mesmo ecrã nos dois temas.

## Entregáveis
Tokens, tabela e capturas.`,
    skills: [{ name: "Apple Design Principles", note: "materiais e contraste" }],
    tools: [{ slug: "tailwind-css", name: "Tailwind CSS" }],
    tested: false,
  },
  {
    slug: "microinteracoes-com-proposito",
    title: "Adicionar microinterações que explicam, não decoram",
    category: "design",
    summary: "Feedback de estado, continuidade e tempo — com alternativa para movimento reduzido.",
    goal: "Tornar as ações previsíveis sem atrasar quem já sabe o que está a fazer.",
    when: "Quando a interface muda de estado sem que se perceba porquê.",
    output: "Interações implementadas com durações, curvas e fallback.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "acoes", label: "Ações a animar", placeholder: "ex.: guardar, abrir painel, concluir passo", defaultValue: "guardar, abrir um painel e concluir um passo" },
    ],
    template: `# Microinterações — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Ações: {{acoes}}.

## Objetivo
{{objetivo}} com movimento que comunica causalidade.

## Regras
- 120–220 ms para feedback direto; até 320 ms para transições de layout.
- Uma curva consistente (ease-out) e sem bounce em contentores grandes.
- Anima opacidade e transform; evita animar largura, altura e filtros caros.
- Nunca bloqueies a ação à espera da animação.
- \`prefers-reduced-motion\` remove movimento mas mantém feedback (cor, ícone, texto).

## Restrições
- {{restricoes}}
- Sem animações em loop no ecrã principal.
- Sem parallax que reaja ao scroll em conteúdo denso.

## Critérios de aceitação
- [ ] Cada animação tem um propósito escrito numa linha.
- [ ] Nenhuma ação fica mais lenta por causa da animação.
- [ ] Modo reduzido verificado.

## Entregáveis
Implementação, tabela de durações e capturas dos estados.`,
    skills: [{ name: "Impeccable", note: "movimento com critério" }],
    tools: [{ slug: "motion", name: "Motion" }],
    tested: false,
  },
  {
    slug: "pagina-precos-transparente",
    title: "Escrever uma página de preços sem letras pequenas escondidas",
    category: "web",
    summary: "Planos comparáveis, limites explícitos, impostos e cancelamento à vista.",
    goal: "Permitir uma decisão informada sem contacto com vendas.",
    when: "Quando existe mais do que um plano ou um plano gratuito com limites.",
    output: "Página de preços com tabela, FAQ e notas de faturação.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "planos", label: "Planos", placeholder: "ex.: gratuito, pro, equipa", defaultValue: "gratuito, individual e equipa" },
    ],
    template: `# Preços — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Planos: {{planos}}.

## Objetivo
{{objetivo}} com transparência total.

## Conteúdo obrigatório
- Preço por período e por utilizador, com moeda e impostos indicados.
- O que está incluído e o que não está, em linhas comparáveis.
- Limites reais (pedidos, armazenamento, membros) em números.
- O que acontece ao exceder o limite.
- Como cancelar e se há reembolso.
- Diferença entre plano gratuito permanente e teste.

## Restrições
- {{restricoes}}
- Não inventes descontos, avaliações ou clientes.
- Sem contadores decrescentes nem pressão artificial.

## Critérios de aceitação
- [ ] Todos os valores conferidos na fonte de faturação.
- [ ] Tabela legível a 320 px sem scroll horizontal.
- [ ] FAQ responde a cancelamento, exportação e limites.

## Entregáveis
Página, tabela de verificação de valores e nota de alterações futuras.`,
    skills: [{ name: "Frontend Design", note: "clareza editorial" }],
    tools: [{ slug: "stripe", name: "Stripe" }],
    tested: false,
  },
  {
    slug: "dashboard-sem-ruido",
    title: "Desenhar um dashboard que responde a uma pergunta",
    category: "design",
    summary: "Escolher a métrica, o período e a comparação antes de escolher o gráfico.",
    goal: "Um ecrã que ajuda a decidir, não um mural de números.",
    when: "Quando o dashboard atual tem 14 cartões e ninguém sabe onde olhar.",
    output: "Estrutura de informação, três gráficos justificados e estados vazios.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "pergunta", label: "Pergunta do dashboard", placeholder: "Que decisão deve apoiar", defaultValue: "o produto está a crescer este mês" },
    ],
    template: `# Dashboard — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Pergunta central: {{pergunta}}.

## Objetivo
{{objetivo}}.

## Método
1. Escreve a decisão que o ecrã apoia e quem a toma.
2. Escolhe no máximo três métricas, cada uma com definição e fórmula.
3. Mostra período, comparação e qualidade do dado (janela, atraso).
4. Um gráfico por pergunta; tabela quando os valores exatos importam.
5. Estados vazio, carregando, erro e sem permissão.
6. Sem cores de série sem legenda; sem eixo truncado a esconder diferenças.

## Restrições
- {{restricoes}}
- Não inventes dados de exemplo apresentados como reais.
- Sem gráficos 3D nem animações que atrasem a leitura.

## Critérios de aceitação
- [ ] Cada cartão tem definição e período.
- [ ] Números grandes com unidade e contexto.
- [ ] Funciona a 320 px e em modo escuro.

## Entregáveis
Wireframe, implementação, notas de definição das métricas.`,
    skills: [{ name: "Impeccable", note: "hierarquia e densidade" }],
    tools: [{ slug: "recharts", name: "Recharts" }],
    tested: false,
  },
  {
    slug: "email-transacional-claro",
    title: "Escrever e implementar emails transacionais claros",
    category: "backend",
    summary: "Assunto, remetente, texto e links que funcionam sem imagens e em clientes antigos.",
    goal: "Um email que a pessoa entende e consegue usar no telemóvel.",
    when: "Quando há verificação de conta, recuperação de password ou recibo.",
    output: "Templates em texto e HTML, testes de envio e checklist de entregabilidade.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "tipo", label: "Tipo de email", placeholder: "ex.: verificação de email", defaultValue: "verificação de email" },
    ],
    template: `# Email transacional — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Tipo: {{tipo}}.

## Objetivo
{{objetivo}}.

## Conteúdo
- Assunto específico, até 60 caracteres, sem enganar.
- Primeira linha com a ação necessária.
- Botão com texto real e um link em texto como alternativa.
- Expiração do link e o que fazer se expirou.
- Assinatura identificável e endereço de suporte.
- Versão em texto simples completa.

## Restrições
- {{restricoes}}
- Sem imagens essenciais; sem tabelas frágeis.
- Não incluir tokens em logs nem em parâmetros de analytics.
- Links absolutos com o domínio de produção.

## Critérios de aceitação
- [ ] Testado em Gmail, Outlook e Apple Mail.
- [ ] Legível a 320 px, com contraste AA.
- [ ] SPF, DKIM e DMARC configurados e verificados.
- [ ] Reenvio com limite de taxa.

## Entregáveis
Templates, capturas, registos de teste e checklist de DNS.`,
    skills: [{ name: "Security Review", note: "tokens e links" }],
    tools: [{ slug: "resend", name: "Resend" }],
    tested: false,
  },
  {
    slug: "pagina-inicial-uma-acao",
    title: "Reescrever a página inicial em torno de uma ação",
    category: "web",
    summary: "Uma promessa concreta, uma prova verificável e um único próximo passo.",
    goal: "Reduzir a hesitação de quem chega pela primeira vez.",
    when: "Quando a página inicial explica tudo e não leva a nada.",
    output: "Nova estrutura, copy e capturas antes/depois.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "acao", label: "Ação principal", placeholder: "ex.: criar uma conta gratuita", defaultValue: "experimentar sem conta" },
    ],
    template: `# Página inicial — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Ação principal: {{acao}}.

## Objetivo
{{objetivo}}.

## Estrutura
1. Título com o resultado, não o nome da categoria.
2. Uma frase que diga para quem é e o que muda.
3. Ação principal e uma secundária, com pesos diferentes.
4. Prova real: captura, exemplo ou número que consigas defender.
5. Três objeções respondidas em blocos curtos.
6. Rodapé com limites e contacto.

## Restrições
- {{restricoes}}
- Sem "revolucionário", "líder" ou métricas sem fonte.
- Sem modal automático na primeira visita.
- Uma só cor de acento.

## Critérios de aceitação
- [ ] Um desconhecido diz o que o produto faz após 5 segundos.
- [ ] A ação principal é visível sem scroll a 390 px.
- [ ] LCP medido abaixo de 2,5 s em produção.

## Entregáveis
Copy final, implementação, capturas e resultados de medição.`,
    skills: [{ name: "Frontend Design", note: "hierarquia e copy" }],
    tools: [{ slug: "next-js", name: "Next.js" }],
    tested: false,
  },
  {
    slug: "glass-com-fallback-solido",
    title: "Implementar vidro com fallback sólido e contraste garantido",
    category: "glass",
    summary: "Três níveis de material, teste sobre fundos reais e um botão que desliga a transparência.",
    goal: "Usar vidro sem sacrificar legibilidade nem desempenho.",
    when: "Quando o vidro já existe mas falha sobre imagens ou em máquinas lentas.",
    output: "Componente com níveis, preferência do utilizador e matriz de testes.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "contextos", label: "Onde é usado", placeholder: "ex.: navbar, pesquisa, painel", defaultValue: "navbar, pesquisa e painel lateral" },
    ],
    template: `# Vidro com fallback — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Usado em: {{contextos}}.

## Objetivo
{{objetivo}}.

## Níveis
- Completo: desfoque, saturação, aro com gradiente e brilho que segue o ponteiro.
- Médio: desfoque e aro, sem filtro SVG.
- Sólido: superfície opaca com a mesma hierarquia.

## Regras
- O texto nunca é distorcido: a refração fica no aro.
- Contraste medido sobre o fundo mais difícil, não sobre o mais favorável.
- Preferência de transparência reduzida respeitada e persistida.
- Custo medido: número de camadas com backdrop-filter por vista.

## Restrições
- {{restricoes}}
- Sem vidro em tabelas densas ou formulários longos.
- Sem \`backdrop-filter\` permanente.

## Critérios de aceitação
- [ ] Matriz de 3 níveis × 3 fundos com contraste registado.
- [ ] Sem queda visível de frames ao rolar em hardware modesto.
- [ ] Fallback utilizável sem backdrop-filter.

## Entregáveis
Componente, demo, matriz e nota de limitações.`,
    skills: [{ name: "Liquid Glass Web", note: "técnicas e custos" }],
    tools: [{ slug: "css-liquid-glass", name: "CSS Liquid Glass" }],
    tested: false,
  },
  {
    slug: "estado-servidor-cliente",
    title: "Separar estado de servidor de estado de interface",
    category: "frontend",
    summary: "Dados remotos com cache e invalidação; UI local previsível; sem duplicar a verdade.",
    goal: "Eliminar estados contraditórios e refetches desnecessários.",
    when: "Quando a mesma lista aparece em dois sítios e diverge.",
    output: "Mapa de estado, implementação e testes de invalidação.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "dados", label: "Dados remotos", placeholder: "ex.: lista de projetos", defaultValue: "a lista de projetos" },
    ],
    template: `# Estado — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Dados: {{dados}}.

## Objetivo
{{objetivo}}.

## Método
1. Lista cada pedaço de estado: servidor, formulário, seleção, preferência.
2. Define uma única fonte de verdade para cada um.
3. Cache do servidor com chave estável e política de invalidação explícita.
4. Estado derivado calculado, nunca sincronizado manualmente.
5. Otimismo apenas quando a reversão for segura.
6. Testa: carregamento, erro, vazio, sucesso e mutação concorrente.

## Restrições
- {{restricoes}}
- Sem copiar props para estado sem motivo.
- Sem \`useEffect\` para derivar valores.

## Critérios de aceitação
- [ ] Nenhum dado duplicado em dois stores.
- [ ] Após mutação, todas as vistas refletem o mesmo valor.
- [ ] Sem pedidos repetidos ao navegar de volta.
- [ ] Carregamento e erro anunciados a leitores de ecrã; o foco mantém-se no controlo certo.

## Entregáveis
Mapa de estado, diff e testes.`,
    skills: [{ name: "React Best Practices", note: "fronteiras e custo de render" }],
    tools: [{ slug: "tanstack-query", name: "TanStack Query" }],
    tested: false,
  },
  {
    slug: "imagens-responsivas-performance",
    title: "Entregar imagens rápidas sem perder qualidade",
    category: "frontend",
    summary: "Formatos modernos, dimensões corretas, prioridade no herói e lazy loading no resto.",
    goal: "Reduzir bytes e CLS sem imagens desfocadas.",
    when: "Quando a página tem imagens grandes ou salta ao carregar.",
    output: "Pipeline de imagens, marcação correta e medições antes/depois.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "imagens", label: "Imagens", placeholder: "ex.: hero, cartões, avatares", defaultValue: "a imagem do herói e os cartões" },
    ],
    template: `# Imagens — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Imagens: {{imagens}}.

## Objetivo
{{objetivo}}.

## Regras
- Largura e altura declaradas em todas as imagens.
- \`srcset\` e \`sizes\` com larguras reais, não inventadas.
- AVIF/WebP com fallback quando necessário.
- Só a imagem do herói recebe prioridade; o resto é lazy.
- Texto alternativo descritivo ou \`alt=""\` para decoração.
- Fundo com cor dominante para evitar flash branco.

## Restrições
- {{restricoes}}
- Sem servir 2400 px para um cartão de 320 px.
- Sem carregar imagens que não aparecem no ecrã inicial.

## Critérios de aceitação
- [ ] CLS abaixo de 0,1 na página medida.
- [ ] Bytes totais de imagem antes/depois.
- [ ] Nenhuma imagem esticada ou cortada de forma errada.

## Verificação
- Mede os bytes e o CLS antes/depois com Lighthouse e testa a página numa ligação lenta.

## Entregáveis
Pipeline, marcação, tabela de bytes e capturas.`,
    skills: [{ name: "Vercel React Best Practices", note: "prioridade e carregamento" }],
    tools: [{ slug: "sharp", name: "sharp" }],
    tested: false,
  },
  {
    slug: "navegacao-por-teclado",
    title: "Fazer a navegação por teclado funcionar de ponta a ponta",
    category: "quality",
    summary: "Ordem lógica, foco visível, diálogos com armadilha correta e atalhos que não colidem.",
    goal: "Permitir completar a tarefa principal sem tocar no rato.",
    when: "Antes de publicar qualquer interface com menus, diálogos ou pesquisa.",
    output: "Lista de problemas, correções e um percurso de teclado documentado.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "fluxo", label: "Fluxo a testar", placeholder: "ex.: pesquisar e abrir um resultado", defaultValue: "pesquisar e abrir um resultado" },
    ],
    template: `# Teclado — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Fluxo: {{fluxo}}.

## Objetivo
{{objetivo}}.

## Checklist
- Tab percorre na ordem visual; Shift+Tab volta.
- Foco visível com contraste suficiente, nunca \`outline: none\` sem substituto.
- Diálogos: foco entra, fica dentro e volta ao trigger ao fechar.
- Escape fecha sem perder dados.
- Atalhos não colidem com os do browser e são documentados.
- Skip link funcional para o conteúdo.
- Sem elementos focáveis escondidos.

## Restrições
- {{restricoes}}
- Sem \`tabindex\` positivo.
- Sem depender de hover para revelar ações essenciais.

## Critérios de aceitação
- [ ] Percurso completo só com teclado, registado passo a passo.
- [ ] axe sem violações de foco ou ARIA.
- [ ] Funciona com leitor de ecrã (teste manual declarado).

## Entregáveis
Diff, percurso documentado e capturas de foco.`,
    skills: [{ name: "WCAG 2.2", note: "foco e teclado" }],
    tools: [{ slug: "playwright", name: "Playwright" }],
    tested: false,
  },
  {
    slug: "reduzir-bundle-javascript",
    title: "Reduzir o JavaScript enviado ao browser com provas",
    category: "quality",
    summary: "Medir, encontrar o peso morto, dividir por rota e verificar que nada partiu.",
    goal: "Menos código descarregado sem remover funcionalidades.",
    when: "Quando o bundle cresceu e o telemóvel demora a interagir.",
    output: "Baseline, alterações por impacto e comparação medida.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "metrica", label: "Métrica", placeholder: "ex.: JS transferido, INP", defaultValue: "JavaScript transferido e INP" },
    ],
    template: `# Bundle — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Métrica: {{metrica}}.

## Objetivo
{{objetivo}}.

## Método
1. Mede a build de produção, 5 execuções, e regista a mediana.
2. Analisa o bundle: maiores dependências e o que é importado sem uso.
3. Move trabalho para o servidor quando não precisa de interatividade.
4. Divide por rota; carrega componentes pesados só na interação.
5. Substitui bibliotecas grandes por alternativas mais pequenas apenas se a API cobrir o uso real.
6. Mede de novo e confirma funcionalidades com testes.

## Restrições
- {{restricoes}}
- Sem afirmar ganhos sem números.
- Sem remover acessibilidade ou estados de erro para poupar bytes.

## Critérios de aceitação
- [ ] Tabela antes/depois por rota.
- [ ] Nenhuma regressão funcional nos testes.
- [ ] Orçamento de bundle definido para o futuro.

## Entregáveis
Análise, diff, medições e orçamento.`,
    skills: [{ name: "Vercel React Best Practices", note: "custos de cliente" }],
    tools: [{ slug: "lighthouse", name: "Lighthouse" }],
    tested: false,
  },
  {
    slug: "sessao-autenticacao-segura",
    title: "Implementar sessões de autenticação que resistem a auditoria",
    category: "security",
    summary: "Cookies httpOnly, rotação, expiração, logout real e proteção contra fixação de sessão.",
    goal: "Uma autenticação simples, verificável e sem segredos no cliente.",
    when: "Quando adicionas contas ou revês uma autenticação existente.",
    output: "Fluxo documentado, implementação e testes negativos.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "metodo", label: "Método", placeholder: "ex.: email e password", defaultValue: "email e password" },
    ],
    template: `# Sessões — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Método: {{metodo}}.

## Objetivo
{{objetivo}}.

## Requisitos
- Cookie de sessão \`HttpOnly\`, \`Secure\`, \`SameSite=Lax\` ou \`Strict\`.
- ID de sessão aleatório, com pelo menos 128 bits, nunca sequencial.
- Rotação do ID após login e após elevação de privilégio.
- Expiração absoluta e por inatividade, ambas no servidor.
- Logout invalida a sessão no servidor, não só o cookie.
- Palavras-passe com hash lento (Argon2id, scrypt ou bcrypt) e sal único.
- Respostas de login não revelam se o email existe.

## Restrições
- {{restricoes}}
- Sem tokens em localStorage.
- Sem segredo de assinatura no cliente.
- Sem "lembrar-me" eterno sem revogação.

## Critérios de aceitação
- [ ] Testes: sessão expirada, cookie adulterado, logout e fixação.
- [ ] Nenhuma credencial em logs.
- [ ] Cabeçalhos de segurança verificados na resposta real.

## Entregáveis
Diagrama do fluxo, código, testes e nota de limitações.`,
    skills: [{ name: "Security Review", note: "sessões e segredos" }],
    tools: [{ slug: "zod", name: "Zod" }],
    tested: false,
  },
  {
    slug: "autorizacao-por-recurso",
    title: "Garantir autorização por recurso no servidor",
    category: "security",
    summary: "Cada leitura e escrita verifica propriedade e permissão; IDs do cliente não decidem nada.",
    goal: "Impedir acesso cruzado entre utilizadores e entre organizações.",
    when: "Quando existem recursos com dono, equipas ou papéis.",
    output: "Matriz de permissões, implementação e testes negativos.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "recursos", label: "Recursos", placeholder: "ex.: projetos e ficheiros", defaultValue: "projetos e ficheiros" },
    ],
    template: `# Autorização — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Recursos: {{recursos}}.

## Objetivo
{{objetivo}}.

## Matriz
Para cada recurso: quem pode ler, criar, alterar, eliminar e partilhar. Indica onde vive a verificação (rota, serviço, consulta).

## Regras
- A identidade vem da sessão validada, nunca de um campo do corpo.
- A consulta inclui o proprietário/organização na cláusula, não apenas um \`if\` posterior.
- IDs são opacos; não revelam ordem nem volume.
- Negar por omissão; papéis desconhecidos não têm acesso.
- Regista tentativas negadas sem guardar dados sensíveis.

## Restrições
- {{restricoes}}
- Sem confiar em esconder botões no cliente.
- Sem \`userId\` enviado pelo cliente.

## Critérios de aceitação
- [ ] Teste em que o utilizador B tenta ler e alterar dados de A: 403/404.
- [ ] Teste de organização diferente.
- [ ] Nenhuma consulta sem filtro de propriedade.

## Entregáveis
Matriz, código, testes negativos e nota de riscos residuais.`,
    skills: [{ name: "Security Review", note: "autorização" }],
    tools: [{ slug: "postgresql", name: "PostgreSQL" }],
    tested: false,
  },
  {
    slug: "upload-ficheiros-seguro",
    title: "Aceitar uploads sem abrir uma porta ao servidor",
    category: "security",
    summary: "Limites, tipos verificados, nomes gerados, armazenamento isolado e download autorizado.",
    goal: "Permitir ficheiros de utilizadores com risco controlado.",
    when: "Quando há avatares, anexos, importações ou imagens.",
    output: "Fluxo de upload, validações e testes de abuso.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "tipos", label: "Tipos permitidos", placeholder: "ex.: PNG, JPEG, PDF até 5 MB", defaultValue: "PNG e JPEG até 5 MB" },
    ],
    template: `# Uploads — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Permitido: {{tipos}}.

## Objetivo
{{objetivo}}.

## Regras
- Limite de tamanho no servidor, antes de ler o ficheiro inteiro.
- Validar o tipo real (assinatura), não só a extensão ou o Content-Type.
- Gerar nome aleatório; nunca usar o nome original no caminho.
- Armazenar fora da raiz pública, com acesso mediado.
- Remover metadados quando não são necessários.
- Servir com Content-Disposition adequado e sem executar conteúdo.
- Limitar quantidade por utilizador e por período.

## Restrições
- {{restricoes}}
- Sem confiar no cliente para o tamanho ou o tipo.
- Sem permitir SVG de utilizadores sem sanitização dedicada.

## Critérios de aceitação
- [ ] Ficheiro demasiado grande rejeitado com 413.
- [ ] Ficheiro com extensão falsa rejeitado.
- [ ] Download de ficheiro de outro utilizador devolve 404.

## Entregáveis
Implementação, testes de abuso e nota de armazenamento.`,
    skills: [{ name: "Security Review", note: "superfície de upload" }],
    tools: [{ slug: "zod", name: "Zod" }],
    tested: false,
  },
  {
    slug: "rate-limit-e-abuso",
    title: "Aplicar limites de taxa sem partir a experiência",
    category: "backend",
    summary: "Limites por identidade e rota, resposta 429 útil e cabeçalhos corretos.",
    goal: "Proteger recursos e custos sem bloquear utilizadores normais.",
    when: "Quando há APIs públicas, IA paga ou formulários abertos.",
    output: "Política de limites, implementação e testes de carga leve.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "rotas", label: "Rotas críticas", placeholder: "ex.: login, pesquisa, geração", defaultValue: "login, pesquisa e geração" },
    ],
    template: `# Limites de taxa — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Rotas: {{rotas}}.

## Objetivo
{{objetivo}}.

## Política
- Limite por IP para anónimos e por conta para autenticados.
- Janela deslizante ou token bucket; documenta a escolha.
- Limites diferentes por custo: login é barato, geração é caro.
- Resposta 429 com \`Retry-After\` e mensagem clara.
- Cabeçalhos de quota quando existirem.
- Registo agregado, sem dados pessoais desnecessários.

## Restrições
- {{restricoes}}
- Sem contadores em memória quando há mais de uma instância.
- Sem bloquear todo o tráfego por causa de um pico.

## Critérios de aceitação
- [ ] Limite testado com pedidos reais em sequência.
- [ ] Utilizador legítimo não é afetado em uso normal.
- [ ] Custo de armazenamento do contador documentado.

## Entregáveis
Política, implementação, testes e nota de operação.`,
    skills: [{ name: "Security Review", note: "abuso e custo" }],
    tools: [{ slug: "redis", name: "Redis" }],
    tested: false,
  },
  {
    slug: "cache-com-invalidacao",
    title: "Adicionar cache sem servir dados errados",
    category: "backend",
    summary: "Chaves estáveis, TTL justificado, invalidação por mutação e teste de dados obsoletos.",
    goal: "Reduzir latência e carga mantendo a verdade dos dados.",
    when: "Quando uma consulta é repetida e já se mediu que é lenta.",
    output: "Estratégia de cache, implementação e testes de invalidação.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "consulta", label: "Consulta em cache", placeholder: "ex.: lista de recursos por categoria", defaultValue: "a lista de recursos por categoria" },
    ],
    template: `# Cache — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Alvo: {{consulta}}.

## Objetivo
{{objetivo}} com uma medição antes e depois.

## Regras
- Chave inclui tudo o que altera o resultado (idioma, filtros, utilizador quando aplicável).
- TTL justificado pelo custo de dados desatualizados.
- Invalidação explícita após escrita; nunca "esperar que expire" em dados críticos.
- Dados privados não partilham chave com dados públicos.
- \`stale-while-revalidate\` só quando a obsolescência é aceitável.
- Fallback para a origem quando o cache falha.

## Restrições
- {{restricoes}}
- Sem cache de respostas autenticadas em CDN partilhada.
- Sem chaves construídas com strings não normalizadas.

## Critérios de aceitação
- [ ] Teste: escrever, ler e confirmar valor novo imediatamente.
- [ ] Latência antes/depois medida.
- [ ] Documento de invalidação por tipo de mutação.

## Entregáveis
Estratégia, código, medições e riscos.`,
    skills: [{ name: "Source-Driven Development", note: "semântica do cache" }],
    tools: [{ slug: "redis", name: "Redis" }],
    tested: false,
  },
  {
    slug: "trabalho-em-fila-idempotente",
    title: "Mover trabalho lento para uma fila idempotente",
    category: "backend",
    summary: "Retries seguros, chave de idempotência, visibilidade de falhas e limite de tentativas.",
    goal: "Processar tarefas demoradas sem perder pedidos nem duplicar efeitos.",
    when: "Quando emails, imagens ou relatórios bloqueiam a resposta HTTP.",
    output: "Arquitetura da fila, worker, testes de repetição e painel de falhas.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "tarefa", label: "Tarefa", placeholder: "ex.: gerar miniatura", defaultValue: "gerar uma miniatura" },
    ],
    template: `# Fila — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Tarefa: {{tarefa}}.

## Objetivo
{{objetivo}}.

## Regras
- Produtor grava o pedido e a chave de idempotência antes de enfileirar.
- Worker verifica se já processou a chave.
- Retries com backoff exponencial e limite; falha permanente vai para fila morta.
- Cada tarefa tem timeout e logs com ID de correlação.
- Efeitos externos (email, pagamento) só depois de marcar o estado como processado.
- Estado visível: pendente, em curso, concluído, falhado.

## Restrições
- {{restricoes}}
- Sem \`await\` dentro do pedido HTTP.
- Sem garantir "exactly once" onde só existe "at least once".

## Critérios de aceitação
- [ ] Reenvio do mesmo pedido não duplica o efeito.
- [ ] Falha simulada é reprocessada e registada.
- [ ] Tempo de resposta HTTP deixa de depender da tarefa.

## Entregáveis
Diagrama, código, testes e procedimento de reprocessamento.`,
    skills: [{ name: "Security Review", note: "efeitos duplicados" }],
    tools: [{ slug: "bullmq", name: "BullMQ" }],
    tested: false,
  },
  {
    slug: "tempo-real-websocket",
    title: "Adicionar tempo real com autorização e reconexão",
    category: "backend",
    summary: "Autenticar a ligação, limitar canais, reconciliar estado e tratar quedas de rede.",
    goal: "Atualizações ao vivo que não expõem dados nem duplicam mensagens.",
    when: "Quando duas pessoas precisam de ver a mesma alteração sem recarregar.",
    output: "Protocolo, implementação e testes com dois clientes.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "canal", label: "Canal", placeholder: "ex.: sala por projeto", defaultValue: "uma sala por projeto" },
    ],
    template: `# Tempo real — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Canal: {{canal}}.

## Objetivo
{{objetivo}}.

## Regras
- Autorização no servidor ao entrar no canal, com identidade da sessão.
- Tickets de curta duração; nunca confiar em IDs enviados pelo cliente.
- Mensagens do cliente são não confiáveis: validar e aplicar regras no servidor.
- Estado autoritativo em base de dados; o socket transporta eventos.
- Reconexão com backoff, nova autorização e pedido de snapshot.
- Versões/revisões para detetar e resolver mensagens fora de ordem.

## Restrições
- {{restricoes}}
- Sem emitir dados de outros membros para quem não pertence ao canal.
- Sem loops de heartbeat agressivos.

## Critérios de aceitação
- [ ] Dois clientes veem a alteração; um terceiro sem acesso recebe erro.
- [ ] Desligar a rede e voltar recupera o estado sem duplicar.
- [ ] Limite de mensagens por segundo documentado.

## Entregáveis
Protocolo, código, testes com dois clientes e nota de limitações.`,
    skills: [{ name: "Security Review", note: "canais e identidade" }],
    tools: [{ slug: "socket-io", name: "Socket.IO" }],
    tested: false,
  },
  {
    slug: "migracao-sem-downtime",
    title: "Planear uma migração de dados sem parar o serviço",
    category: "data",
    summary: "Expandir, migrar, verificar e contrair — com plano de reversão em cada fase.",
    goal: "Alterar o schema com utilizadores ativos e sem perda de dados.",
    when: "Quando renomeias colunas, divides tabelas ou mudas tipos em produção.",
    output: "Plano por fases, scripts, verificações e critérios de abortar.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "alteracao", label: "Alteração", placeholder: "ex.: dividir nome em primeiro e último", defaultValue: "dividir o nome em primeiro e último" },
    ],
    template: `# Migração — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Alteração: {{alteracao}}.

## Objetivo
{{objetivo}} sem downtime e sem perda.

## Fases
1. Expandir: adiciona estruturas novas sem remover antigas.
2. Escrever nos dois sítios, com teste de equivalência.
3. Preencher dados antigos em lotes, com ponto de retoma.
4. Ler do novo caminho atrás de uma flag.
5. Verificar contagens e amostras.
6. Contrair: remover o antigo só depois de estabilidade.

## Regras
- Cada fase é reversível ou tem backup testado.
- Lotes com limite e pausa para não saturar.
- Sem bloquear tabelas grandes com operações longas.
- Métrica de sucesso definida antes de começar.

## Restrições
- {{restricoes}}
- Sem alterações destrutivas na mesma janela da expansão.
- Sem executar em produção sem revisão humana.

## Critérios de aceitação
- [ ] Ensaio numa cópia com volume representativo.
- [ ] Contagens antigas e novas coincidem.
- [ ] Plano de abortar escrito para cada fase.

## Entregáveis
Plano, scripts, relatório de ensaio e checklist de reversão.`,
    skills: [{ name: "Database Design", note: "schema e índices" }],
    tools: [{ slug: "postgresql", name: "PostgreSQL" }],
    tested: false,
  },
  {
    slug: "testes-unitarios-uteis",
    title: "Escrever testes unitários que apanham regressões reais",
    category: "testing",
    summary: "Comportamento observável, casos limite e dados claros — sem testar implementação.",
    goal: "Uma suite rápida que falha quando o comportamento importante muda.",
    when: "Quando há lógica com ramificações, datas, dinheiro ou permissões.",
    output: "Testes, lista de casos e nota do que ficou fora.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "unidade", label: "Unidade", placeholder: "ex.: cálculo de preço com descontos", defaultValue: "o cálculo de preço com descontos" },
    ],
    template: `# Testes unitários — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Unidade: {{unidade}}.

## Objetivo
{{objetivo}}.

## Casos obrigatórios
- Caminho normal com números concretos.
- Limites: zero, negativo, máximo permitido.
- Arredondamento e moeda, quando aplicável.
- Entrada inválida e o erro esperado.
- Regra de negócio que não pode regredir.

## Regras
- Testa o resultado público, não detalhes internos.
- Um motivo por teste; nome descreve o cenário.
- Sem mocks do próprio módulo testado.
- Datas fixas e fusos explícitos.
- Sem chamadas de rede.

## Restrições
- {{restricoes}}
- Sem testes que passam sempre por não terem asserção.
- Sem depender da ordem de execução.

## Critérios de aceitação
- [ ] Suite corre em menos de 10 segundos.
- [ ] Falha deliberada produz mensagem útil.
- [ ] Cobertura dos ramos críticos, não apenas das linhas.

## Entregáveis
Testes, tabela de casos e lista do que exige teste de integração.`,
    skills: [{ name: "Test-Driven Development", note: "testes primeiro" }],
    tools: [{ slug: "vitest", name: "Vitest" }],
    tested: false,
  },
  {
    slug: "testes-integracao-endpoint",
    title: "Testar um endpoint de ponta a ponta, incluindo o que falha",
    category: "testing",
    summary: "Base de dados de teste, autenticação real, validação e cenários negativos.",
    goal: "Confiar no endpoint sem o testar à mão em cada alteração.",
    when: "Quando um endpoint escreve dados ou decide permissões.",
    output: "Testes de integração, fixtures e relatório do que cobrem.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "endpoint", label: "Endpoint", placeholder: "ex.: POST /api/projetos", defaultValue: "POST /api/projetos" },
    ],
    template: `# Teste de integração — {{endpoint}}

## Contexto
{{projeto}} ({{stack}}). Endpoint: {{endpoint}}.

## Objetivo
{{objetivo}}.

## Cenários
1. Pedido válido devolve 201 e o recurso criado.
2. Corpo inválido devolve 400 com detalhe do campo.
3. Sem sessão devolve 401.
4. Utilizador B não altera recurso de A (403/404).
5. Conflito ou duplicado devolve 409.
6. Erro interno não expõe stack trace.

## Regras
- Base de dados isolada por execução, criada e limpa em código.
- Sem mocks da camada de dados no teste de integração.
- Assertions sobre status, corpo e efeito persistido.
- Cada teste independente da ordem.

## Restrições
- {{restricoes}}
- Sem apontar para produção ou para dados reais.

## Critérios de aceitação
- [ ] Suite determinística em três execuções.
- [ ] Falhas indicam o cenário e a resposta recebida.
- [ ] Tempo total abaixo de 60 segundos.

## Entregáveis
Testes, fixtures e nota de cobertura.`,
    skills: [{ name: "Playwright", note: "padrões de teste" }],
    tools: [{ slug: "vitest", name: "Vitest" }],
    tested: false,
  },
  {
    slug: "cobertura-com-criterio",
    title: "Usar cobertura para encontrar riscos, não para bater metas",
    category: "testing",
    summary: "Identificar caminhos críticos sem cobertura e decidir o que testar a seguir.",
    goal: "Aumentar a confiança onde importa, sem perseguir percentagens vazias.",
    when: "Quando a equipa discute números de cobertura sem saber o que falta.",
    output: "Mapa de risco, lista priorizada e testes adicionados.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "area", label: "Área", placeholder: "ex.: pagamentos e permissões", defaultValue: "pagamentos e permissões" },
    ],
    template: `# Cobertura — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Área: {{area}}.

## Objetivo
{{objetivo}}.

## Método
1. Gera o relatório atual e lê os ramos, não só as linhas.
2. Marca o código crítico: dinheiro, autenticação, migrações, dados pessoais.
3. Para cada lacuna, decide: teste, revisão manual ou risco aceite.
4. Escreve testes de comportamento para as lacunas críticas.
5. Remove testes frágeis que só cobrem implementação.

## Restrições
- {{restricoes}}
- Sem excluir ficheiros do relatório para subir o número.
- Sem testes sem asserção.

## Critérios de aceitação
- [ ] Lista de lacunas críticas com decisão registada.
- [ ] Cobertura dos caminhos de erro, não só do sucesso.
- [ ] Nenhuma métrica usada como objetivo isolado.

## Entregáveis
Relatório comentado, testes e decisões de risco aceite.`,
    skills: [{ name: "Verification Before Completion", note: "evidência" }],
    tools: [{ slug: "vitest", name: "Vitest" }],
    tested: false,
  },
  {
    slug: "docker-compose-desenvolvimento",
    title: "Preparar um ambiente de desenvolvimento com Docker Compose",
    category: "devops",
    summary: "Serviços reproduzíveis, volumes, healthchecks e um comando para arrancar.",
    goal: "Qualquer pessoa corre o projeto com um comando e os mesmos serviços.",
    when: "Quando a instalação manual depende de cinco passos e de sorte.",
    output: "Compose, README de arranque e verificação de saúde.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "servicos", label: "Serviços", placeholder: "ex.: app, Postgres, Redis", defaultValue: "aplicação, base de dados e cache" },
    ],
    template: `# Docker Compose — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Serviços: {{servicos}}.

## Objetivo
{{objetivo}}.

## Requisitos
- Imagens fixadas por versão, não \`latest\`.
- Volumes nomeados para dados persistentes.
- Healthcheck nos serviços dos quais a app depende.
- Variáveis por \`.env\`, sem segredos reais.
- Portas publicadas só em 127.0.0.1 no desenvolvimento.
- Um comando documentado para subir e outro para limpar.

## Restrições
- {{restricoes}}
- Sem credenciais por omissão apresentadas como seguras.
- Sem executar como root quando há alternativa simples.

## Critérios de aceitação
- [ ] \`docker compose up\` numa máquina limpa deixa tudo saudável.
- [ ] Dados sobrevivem a reiniciar.
- [ ] README testado por outra pessoa.

## Entregáveis
Compose, \`.env.example\`, README e captura do estado saudável.`,
    skills: [{ name: "Security Review", note: "segredos e portas" }],
    tools: [{ slug: "docker", name: "Docker" }],
    tested: false,
  },
  {
    slug: "ci-github-actions",
    title: "Configurar integração contínua que falha por bons motivos",
    category: "devops",
    summary: "Cache correto, passos determinísticos, matriz de versões e artefactos de diagnóstico.",
    goal: "Detetar regressões antes do merge sem tornar o CI lento e instável.",
    when: "Quando o CI demora, falha por acaso ou não corre os testes certos.",
    output: "Workflow, tempos medidos e política de falha.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "passos", label: "Verificações", placeholder: "ex.: tipos, lint, testes, build", defaultValue: "tipos, lint, testes e build" },
    ],
    template: `# CI — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Verificações: {{passos}}.

## Objetivo
{{objetivo}}.

## Regras
- Versões de runtime fixadas com o mesmo ficheiro usado localmente.
- Cache de dependências com chave do lockfile.
- Passos falham com código de saída real; sem \`|| true\`.
- Matriz apenas onde acrescenta informação (versões suportadas).
- Artefactos de falha: logs, capturas, relatório de testes.
- Concorrência cancela execuções antigas do mesmo ramo.

## Restrições
- {{restricoes}}
- Sem segredos em logs; usar o gestor de segredos do CI.
- Sem instalar dependências com versões flutuantes.

## Critérios de aceitação
- [ ] Workflow verde numa alteração válida.
- [ ] Falha esperada reproduzida e visível.
- [ ] Tempo total registado antes/depois.

## Entregáveis
Workflow, tempos e nota de manutenção.`,
    skills: [{ name: "Verification Before Completion", note: "evidência real" }],
    tools: [{ slug: "github-actions", name: "GitHub Actions" }],
    tested: false,
  },
  {
    slug: "logs-observaveis",
    title: "Tornar os logs úteis sem registar dados pessoais",
    category: "devops",
    summary: "Níveis, campos estáveis, IDs de correlação e redacção de segredos.",
    goal: "Diagnosticar um problema em minutos a partir de um pedido real.",
    when: "Quando os logs são uma parede de texto ou não têm contexto.",
    output: "Política de logs, implementação e exemplo de investigação.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "eventos", label: "Eventos", placeholder: "ex.: login, erro de pagamento", defaultValue: "login e falhas de pagamento" },
    ],
    template: `# Logs — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Eventos: {{eventos}}.

## Objetivo
{{objetivo}}.

## Requisitos
- Formato estruturado com campos estáveis: timestamp, nível, evento, requestId, userId opaco.
- Níveis com significado: erro para falhas acionáveis, warn para recuperáveis.
- Nunca registar passwords, tokens, cookies ou corpos completos.
- Mascarar emails e identificadores quando não são necessários.
- Mensagem com contexto suficiente para reproduzir.
- Retenção declarada.

## Restrições
- {{restricoes}}
- Sem \`console.log\` de objetos inteiros em produção.
- Sem stack traces para o cliente.

## Critérios de aceitação
- [ ] Um pedido pode ser seguido do início ao fim por requestId.
- [ ] Verificação automática de padrões proibidos nos logs.
- [ ] Amostra real anexada, sem dados pessoais.

## Entregáveis
Política, código, exemplo de consulta e checklist de redação.`,
    skills: [{ name: "Security Review", note: "privacidade em logs" }],
    tools: [{ slug: "opentelemetry", name: "OpenTelemetry" }],
    tested: false,
  },
  {
    slug: "deploy-com-rollback",
    title: "Publicar com um caminho de rollback testado",
    category: "devops",
    summary: "Verificação pós-deploy, migrações compatíveis e um regresso que não depende de sorte.",
    goal: "Publicar sem medo porque voltar atrás é um passo conhecido.",
    when: "Antes de qualquer alteração que possa partir produção.",
    output: "Checklist de deploy, critérios de abortar e ensaio de rollback.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "ambiente", label: "Ambiente", placeholder: "ex.: preview e produção", defaultValue: "preview e produção" },
    ],
    template: `# Deploy — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Ambientes: {{ambiente}}.

## Objetivo
{{objetivo}}.

## Antes
- Build reproduzida localmente com a mesma versão de runtime.
- Migrações compatíveis com a versão anterior.
- Variáveis e segredos presentes no ambiente alvo.
- Critérios de sucesso definidos (erros, latência, função principal).

## Durante
- Publicar em preview e executar o percurso crítico.
- Promover para produção e observar durante 10 minutos.
- Registar versão, hora e responsável.

## Se falhar
- Reverter para a versão anterior, não corrigir em produção.
- Confirmar que os dados continuam íntegros.
- Escrever a causa antes de tentar de novo.

## Restrições
- {{restricoes}}
- Sem deploy manual de ficheiros soltos.
- Sem migração destrutiva sem backup verificado.

## Critérios de aceitação
- [ ] Rollback ensaiado e cronometrado.
- [ ] Percurso crítico verificado no ambiente publicado.
- [ ] Registo do deploy acessível à equipa.

## Entregáveis
Checklist, resultados do ensaio e nota de incidentes.`,
    skills: [{ name: "Verification Before Completion", note: "evidência pós-deploy" }],
    tools: [{ slug: "vercel", name: "Vercel" }],
    tested: false,
  },
  {
    slug: "csharp-testes-unitarios-net",
    title: "Testar lógica C# com xUnit sem tocar em infraestrutura",
    category: "csharp",
    summary: "Testes rápidos de domínio, casos limite e nomes que explicam o comportamento.",
    goal: "Proteger regras de negócio em .NET antes de ligar base de dados ou HTTP.",
    when: "Quando a lógica C# está dentro de controllers ou métodos estáticos difíceis de testar.",
    output: "Projeto de testes, casos e refactor mínimo para testabilidade.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "regra", label: "Regra de negócio", placeholder: "ex.: desconto máximo de 20%", defaultValue: "um desconto máximo de 20%" },
    ],
    template: `# Testes C# — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Regra: {{regra}}.

## Objetivo
{{objetivo}}.

## Método
1. Extrai a regra para um tipo puro, sem dependências de EF Core ou HTTP.
2. Cria um projeto de testes com xUnit.
3. Casos: valor normal, limite, acima do limite, entrada nula e negativa.
4. Usa nomes no formato Metodo_Cenario_ResultadoEsperado.
5. Corre \`dotnet test\` e confirma a duração.

## Restrições
- {{restricoes}}
- Sem mocks de tipos que não têm comportamento.
- Sem testes que dependem de cultura ou data atual.

## Critérios de aceitação
- [ ] Testes correm sem rede e sem base de dados.
- [ ] Cada ramo da regra tem um teste.
- [ ] Mensagem de falha identifica o cenário.

## Entregáveis
Projeto de testes, refactor mínimo e saída de \`dotnet test\`.`,
    skills: [{ name: "Test-Driven Development", note: "testes antes da extração" }],
    tools: [{ slug: "dotnet", name: ".NET SDK" }, { slug: "xunit", name: "xUnit" }],
    tested: false,
  },
  {
    slug: "csharp-ef-core-consultas",
    title: "Otimizar consultas EF Core sem esconder o SQL",
    category: "csharp",
    summary: "Projeções, AsNoTracking, paginação e leitura do plano real antes de otimizar.",
    goal: "Reduzir consultas e dados transferidos com evidência.",
    when: "Quando uma listagem fica lenta ao crescer ou dispara consultas N+1.",
    output: "Diagnóstico, consultas revistas e medições.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "listagem", label: "Listagem", placeholder: "ex.: projetos com contagem de membros", defaultValue: "projetos com contagem de membros" },
    ],
    template: `# Consultas EF Core — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Alvo: {{listagem}}.

## Objetivo
{{objetivo}}.

## Método
1. Ativa logs de SQL e conta consultas por pedido.
2. Projeta só os campos usados num DTO.
3. Usa \`AsNoTracking()\` em leitura sem alterações.
4. Substitui N+1 por projeção ou \`Include()\` justificado.
5. Paginação por cursor ou chave, não \`ToList()\` grande.
6. Mede antes/depois com dados representativos.

## Restrições
- {{restricoes}}
- Sem \`ToList()\` antes de filtrar.
- Sem carregar entidades completas para mostrar três campos.
- Sem otimizar sem medir.

## Critérios de aceitação
- [ ] Número de consultas por pedido registado.
- [ ] Índices criados com migração.
- [ ] Tempo medido em base com volume realista.

## Entregáveis
Diagnóstico, diff, migração de índice e tabela de medição.`,
    skills: [{ name: "Source-Driven Development", note: "documentação EF Core" }],
    tools: [{ slug: "dotnet", name: ".NET SDK" }, { slug: "postgresql", name: "PostgreSQL" }],
    tested: false,
  },
  {
    slug: "python-limpeza-dados",
    title: "Limpar um dataset sem inventar valores em falta",
    category: "data",
    summary: "Perfil, regras explícitas, relatório de alterações e dados de origem preservados.",
    goal: "Preparar dados para análise com decisões rastreáveis.",
    when: "Quando há duplicados, datas inconsistentes ou colunas por preencher.",
    output: "Script reproduzível, relatório de qualidade e dataset final.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "dataset", label: "Dataset", placeholder: "ex.: vendas.csv com 40 mil linhas", defaultValue: "um CSV de vendas" },
    ],
    template: `# Limpeza de dados — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Dataset: {{dataset}}.

## Objetivo
{{objetivo}}.

## Método
1. Preserva o ficheiro original e trabalha numa cópia.
2. Perfil: tipos, nulos, duplicados, intervalos, valores únicos.
3. Define regras por coluna: converter, remover, manter ou marcar.
4. Nunca preencher nulos com médias sem o declarar como imputação.
5. Registra linhas removidas e motivo.
6. Valida totais antes/depois e amostra manual.

## Restrições
- {{restricoes}}
- Sem \`inplace=True\` que impeça reproduzir.
- Sem apagar outliers sem os reportar.

## Critérios de aceitação
- [ ] Script corre do zero e produz o mesmo resultado.
- [ ] Relatório com contagens por regra.
- [ ] Dataset final com dicionário de colunas.

## Entregáveis
Script, relatório e dataset final com nota de limitações.`,
    skills: [{ name: "Doubt-Driven Development", note: "questionar pressupostos" }],
    tools: [{ slug: "pandas", name: "pandas" }, { slug: "jupyterlab", name: "JupyterLab" }],
    tested: false,
  },
  {
    slug: "python-cli-reproduzivel",
    title: "Transformar um script Python numa CLI reproduzível",
    category: "python",
    summary: "Argumentos validados, ajuda útil, códigos de saída e ambiente fixado.",
    goal: "Uma ferramenta que outra pessoa corre sem ler o código.",
    when: "Quando um script com caminhos fixos passa de mão em mão.",
    output: "CLI, lockfile, testes e exemplos de uso.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "tarefa", label: "Tarefa", placeholder: "ex.: converter imagens em lotes", defaultValue: "converter ficheiros em lotes" },
    ],
    template: `# CLI Python — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Tarefa: {{tarefa}}.

## Objetivo
{{objetivo}}.

## Requisitos
- Argumentos com tipos e ajuda em português.
- \`--dry-run\` para mostrar o que faria sem alterar ficheiros.
- Validação de caminhos antes de processar.
- Códigos de saída: 0 sucesso, 1 erro de utilizador, 2 erro interno.
- Progresso legível e resumo final.
- Sem apagar originais por omissão.

## Restrições
- {{restricoes}}
- Sem caminhos absolutos de uma máquina no código.
- Sem \`except Exception\` que engole erros.

## Critérios de aceitação
- [ ] \`--help\` explica cada opção.
- [ ] Dry-run não altera nada.
- [ ] Teste com pasta temporária.

## Entregáveis
Código, lockfile, testes e exemplos de comandos.`,
    skills: [{ name: "Source-Driven Development", note: "biblioteca padrão" }],
    tools: [{ slug: "python", name: "Python" }, { slug: "uv", name: "uv" }],
    tested: false,
  },
  {
    slug: "documentacao-api-openapi",
    title: "Documentar uma API a partir do contrato real",
    category: "docs",
    summary: "OpenAPI gerado do código, exemplos verificados e erros documentados.",
    goal: "Permitir integração sem ler a implementação.",
    when: "Quando existe API mas a documentação está desatualizada.",
    output: "Contrato, página de referência e exemplos testados.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "api", label: "API", placeholder: "ex.: REST de projetos", defaultValue: "a API de projetos" },
    ],
    template: `# Documentação de API — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). API: {{api}}.

## Objetivo
{{objetivo}}.

## Conteúdo
- Autenticação e como obter credenciais.
- Cada endpoint: método, caminho, parâmetros, corpo, respostas e erros.
- Um exemplo real de pedido e resposta por endpoint.
- Paginação, limites e ordenação.
- Códigos de erro com significado e o que fazer.
- Versão e política de alterações.

## Regras
- Contrato gerado do código ou validado contra ele em CI.
- Exemplos executados; sem valores inventados.
- Distinguir campos obrigatórios de opcionais.

## Restrições
- {{restricoes}}
- Sem exemplos com dados de produção.

## Critérios de aceitação
- [ ] Contrato valida e corresponde às rotas reais.
- [ ] Um cliente consegue integrar só com a documentação.
- [ ] Erros documentados testados.

## Entregáveis
OpenAPI, página publicada e script que valida o contrato.`,
    skills: [{ name: "Documentation", note: "estrutura por tarefas" }],
    tools: [{ slug: "openapi", name: "OpenAPI" }],
    tested: false,
  },
  {
    slug: "changelog-e-release",
    title: "Preparar um changelog e uma release que se entende",
    category: "docs",
    summary: "Agrupar por impacto, indicar breaking changes e ligar a issues reais.",
    goal: "Comunicar alterações sem obrigar ninguém a ler o diff.",
    when: "Antes de uma versão com alterações de comportamento.",
    output: "Changelog revisto, notas de release e checklist de versionamento.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "versao", label: "Versão", placeholder: "ex.: 1.4.0", defaultValue: "a próxima versão" },
    ],
    template: `# Changelog — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Versão: {{versao}}.

## Objetivo
{{objetivo}}.

## Estrutura
- Adicionado, alterado, corrigido, removido, segurança.
- Cada entrada numa frase, com o efeito para quem usa.
- Breaking changes em secção destacada, com passos de migração.
- Links para issues ou PRs quando públicos.
- Data e versão no topo.

## Regras
- Não listar commits internos sem impacto.
- Não prometer correções não verificadas.
- Seguir versionamento semântico quando aplicável.

## Restrições
- {{restricoes}}
- Sem "melhorias diversas" como entrada única.

## Critérios de aceitação
- [ ] Todas as breaking changes têm instrução de migração.
- [ ] Entradas correspondem a alterações reais no diff.
- [ ] Versão coerente com o impacto.

## Entregáveis
Changelog, notas de release e checklist.`,
    skills: [{ name: "Documentation", note: "clareza por impacto" }],
    tools: [{ slug: "git", name: "Git" }],
    tested: false,
  },
  {
    slug: "script-automacao-seguro",
    title: "Escrever um script de automação seguro de executar",
    category: "automation",
    summary: "Modo de simulação, confirmação, cópia de segurança e limites explícitos.",
    goal: "Automatizar tarefas repetitivas sem risco de destruir dados.",
    when: "Quando um comando manual é executado todas as semanas.",
    output: "Script, dry-run, registo e instruções de recuperação.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "tarefa", label: "Tarefa", placeholder: "ex.: renomear ficheiros por data", defaultValue: "organizar ficheiros por data" },
    ],
    template: `# Automação segura — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Tarefa: {{tarefa}}.

## Objetivo
{{objetivo}}.

## Requisitos
- \`--dry-run\` por omissão quando houver alterações em ficheiros.
- Confirmação explícita para operações destrutivas.
- Cópia de segurança ou operação reversível antes de alterar.
- Limite de itens por execução.
- Registo do que mudou, com data e caminho.
- Códigos de saída corretos.

## Restrições
- {{restricoes}}
- Sem \`eval\` com variáveis não validadas.
- Sem credenciais no script; ler do ambiente.
- Sem executar em produção sem revisão.

## Critérios de aceitação
- [ ] Dry-run revisto antes da primeira execução real.
- [ ] Ensaio em pasta de teste com casos estranhos.
- [ ] Procedimento de recuperação escrito.

## Entregáveis
Script, exemplo de saída, registo e guia de recuperação.`,
    skills: [{ name: "Security Review", note: "operações destrutivas" }],
    tools: [{ slug: "python", name: "Python" }],
    tested: false,
  },
  {
    slug: "webhook-idempotente",
    title: "Receber webhooks sem processar o mesmo evento duas vezes",
    category: "automation",
    summary: "Verificação de assinatura, idempotência, resposta rápida e reprocessamento.",
    goal: "Integrar um serviço externo sem duplicar efeitos nem perder eventos.",
    when: "Quando pagamentos, envios ou repositórios enviam eventos.",
    output: "Endpoint, verificação, testes e guia de reprocessamento.",
    level: "avançado",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "servico", label: "Serviço", placeholder: "ex.: Stripe, GitHub", defaultValue: "o serviço externo" },
    ],
    template: `# Webhooks — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Serviço: {{servico}}.

## Objetivo
{{objetivo}}.

## Requisitos
- Verificar a assinatura com o segredo do serviço e comparar em tempo constante.
- Rejeitar pedidos antigos fora da janela declarada.
- Guardar o ID do evento e ignorar repetições.
- Responder 2xx depressa; processar em segundo plano.
- Falhas vão para retry com limite e visibilidade.
- Nunca confiar no corpo para decidir autorização.

## Restrições
- {{restricoes}}
- Sem segredo no cliente.
- Sem processar eventos sem verificação.

## Critérios de aceitação
- [ ] Reenvio do mesmo evento não duplica efeito.
- [ ] Assinatura inválida devolve 400.
- [ ] Evento falhado pode ser reprocessado manualmente.

## Entregáveis
Endpoint, testes, registo e procedimento de reprocessamento.`,
    skills: [{ name: "Security Review", note: "assinaturas e replay" }],
    tools: [{ slug: "stripe", name: "Stripe" }],
    tested: false,
  },
  {
    slug: "skill-para-a-equipa",
    title: "Empacotar o conhecimento da equipa numa skill",
    category: "agents",
    summary: "Convenções reais, gatilhos precisos e limites — sem instruções mágicas.",
    goal: "Evitar repetir as mesmas regras em cada sessão de agente.",
    when: "Quando três pessoas explicam a mesma convenção ao mesmo agente.",
    output: "SKILL.md, exemplos e processo de revisão.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      { key: "dominio", label: "Domínio", placeholder: "ex.: migrações da base de dados", defaultValue: "migrações da base de dados" },
      { key: "fonte", label: "Fonte de verdade", placeholder: "ex.: docs/adr e scripts/migrate", defaultValue: "a documentação interna" },
      { key: "limites", label: "Limites", placeholder: "O que a skill não pode fazer", defaultValue: "não executar em produção" },
    ],
    template: `# Skill da equipa — {{dominio}}

## Contexto
A equipa repete instruções sobre {{dominio}}. Fonte de verdade: {{fonte}}.

## Estrutura
1. \`name\` e \`description\` com quando usar e quando não usar.
2. Procedimento numerado, com comandos reais e resultado esperado.
3. Checklist de verificação.
4. Anti-padrões observados no projeto.
5. Limites: {{limites}}.
6. Como pedir ajuda quando a skill não cobre o caso.

## Regras
- Instruções, não scripts escondidos.
- Sem permissões além do necessário.
- Sem dados internos sensíveis.
- Revisão por outra pessoa antes de partilhar.

## Critérios de aceitação
- [ ] Um agente novo aplica a skill sem contexto adicional.
- [ ] A checklist apanha um erro real.
- [ ] A skill não incentiva saltar testes.

## Entregáveis
SKILL.md, dois exemplos de sessão e nota de revisão.`,
    skills: [{ name: "Skill Security Review", note: "auditar antes de instalar" }],
    tools: [{ slug: "agents-md", name: "AGENTS.md" }],
    tested: false,
  },
  {
    slug: "registar-decisao-arquitetura",
    title: "Registar uma decisão de arquitetura em duas páginas",
    category: "quality",
    summary: "Contexto, opções, decisão, consequências e data de revisão.",
    goal: "Preservar o raciocínio para quem chegar seis meses depois.",
    when: "Quando escolhes uma biblioteca, um padrão ou uma fronteira de sistema.",
    output: "ADR, alternativas rejeitadas e condições de revisão.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "decisao", label: "Decisão", placeholder: "ex.: adotar SQLite local", defaultValue: "adotar uma base de dados local" },
    ],
    template: `# ADR — {{decisao}}

## Contexto
{{projeto}} ({{stack}}). Decisão: {{decisao}}.

## Objetivo
{{objetivo}}.

## Estrutura
- Problema e forças em jogo (prazo, custo, equipa, operação).
- Opções consideradas, pelo menos duas.
- Decisão e razão principal.
- Consequências positivas e negativas.
- Custo de reversão.
- Data e responsável.

## Regras
- Factos verificáveis, não preferências disfarçadas.
- Alternativas rejeitadas com motivo honesto.
- Sem esconder custos operacionais.

## Restrições
- {{restricoes}}
- Sem decisões sem dono.

## Critérios de aceitação
- [ ] Alguém exterior entende por que foi escolhido.
- [ ] Consequências negativas estão escritas.
- [ ] Existe condição para rever.

## Entregáveis
ADR no repositório e link a partir do código relevante.`,
    skills: [{ name: "Doubt-Driven Development", note: "alternativas e reversão" }],
    tools: [{ slug: "git", name: "Git" }],
    tested: false,
  },
  {
    slug: "guia-primeiro-dia",
    title: "Escrever o guia do primeiro dia de um colaborador",
    category: "docs",
    summary: "Do clone ao primeiro commit verificado, com tempos e pontos de bloqueio.",
    goal: "Reduzir a dependência de alguém para configurar o projeto.",
    when: "Quando a instalação só funciona com ajuda verbal.",
    output: "Guia testado, lista de pré-requisitos e pontos de verificação.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "perfil", label: "Perfil", placeholder: "ex.: pessoa nova em backend", defaultValue: "uma pessoa nova na equipa" },
    ],
    template: `# Primeiro dia — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Leitor: {{perfil}}.

## Objetivo
{{objetivo}}.

## Estrutura
1. Pré-requisitos com versões e link oficial.
2. Clonar, instalar e configurar, na ordem exata.
3. Verificação após cada bloco (comando e resultado esperado).
4. Primeiro commit pequeno e seguro.
5. Onde pedir ajuda e o que incluir no pedido.
6. Erros comuns com solução.

## Regras
- Comandos copiáveis e executados numa máquina limpa.
- Sem passos que dependam de acesso privilegiado não documentado.
- Tempo estimado por bloco.

## Restrições
- {{restricoes}}
- Sem credenciais reais no guia.

## Critérios de aceitação
- [ ] Alguém sem contexto chega ao primeiro commit.
- [ ] Cada bloco tem verificação.
- [ ] Nenhuma dúvida fica sem ponto de contacto.

## Entregáveis
Guia, tempos reais e lista de bloqueios encontrados.`,
    skills: [{ name: "Documentation", note: "tarefas e verificação" }],
    tools: [{ slug: "git", name: "Git" }],
    tested: false,
  },
  {
    slug: "escolher-componentes-ui",
    title: "Escolher componentes de UI sem cair numa dependência eterna",
    category: "frontend",
    summary:
      "Compara bibliotecas e componentes por licença, acessibilidade, dependências e custo de saída antes de os integrar.",
    goal: "Escolher o componente certo com uma decisão que podes reverter.",
    when: "Quando precisas de um efeito ou padrão e há cinco bibliotecas a prometer o mesmo.",
    output: "Tabela de decisão, componente escolhido, licença e um plano de remoção.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "efeito", label: "Efeito ou padrão", placeholder: "ex.: cartão com spotlight e tilt", defaultValue: "cartão com spotlight e tilt" },
      { key: "candidatos", label: "Candidatos", placeholder: "ex.: Magic UI, React Bits, Aceternity", defaultValue: "Magic UI, React Bits, Aceternity e shadcn/ui" },
    ],
    template: `# Escolha de componente — {{projeto}}

## Contexto
{{projeto}} ({{stack}}) precisa de: {{efeito}}.

## Objetivo
{{objetivo}}.

## Candidatos
{{candidatos}}. Para cada um, regista: página oficial, licença exata, dependências, suporte a teclado, custo de bundle e se o código fica no repositório.

## Regras
- {{restricoes}}
- “Gratuito” não significa “open source”: lê a licença e verifica se revenda/redistribuição é permitida.
- Prefere copy-in (código teu) a runtime opaco quando o efeito é pequeno.
- Um componente decorativo não pode bloquear o conteúdo nem o foco.

## Método
1. Reproduz o efeito num sandbox com conteúdo real.
2. Testa teclado, prefers-reduced-motion e um fundo claro.
3. Mede o custo: dependências adicionadas, bytes e trabalho por frame.
4. Escolhe e escreve como remover o que escolheste.

## Critérios de aceitação
- [ ] Licença registada e compatível com o uso pretendido.
- [ ] Funciona sem rato e com movimento reduzido.
- [ ] A decisão pode ser revertida num commit.

## Entregáveis
Tabela de decisão, componente integrado e nota de remoção.`,
    skills: [{ name: "Impeccable", note: "contenção e hierarquia" }, { name: "Accessibility", note: "teclado e movimento" }],
    tools: [
      { slug: "magic-ui", name: "Magic UI" },
      { slug: "react-bits", name: "React Bits" },
      { slug: "shadcn-ui", name: "shadcn/ui" },
    ],
    tested: false,
  },
  {
    slug: "auditar-skill-agente",
    title: "Auditar uma skill antes de a dar ao agente",
    category: "agents",
    summary:
      "Lê o SKILL.md, os scripts e as permissões, e decide se a skill é segura e útil para o teu repositório.",
    goal: "Evitar prompt injection, execução inesperada e acesso a segredos.",
    when: "Antes de instalar qualquer skill da comunidade ou de um diretório agregador.",
    output: "Veredito, evidências, alterações necessárias e um teste isolado.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "skill", label: "Skill", placeholder: "nome ou URL", defaultValue: "a skill que quero instalar" },
      { key: "risco", label: "O que protejo", placeholder: "ex.: segredos, migrações, produção", defaultValue: "segredos, migrações e produção" },
    ],
    template: `# Auditoria de skill — {{skill}}

## Contexto
{{projeto}} ({{stack}}). Skill a avaliar: {{skill}}. Protejo: {{risco}}.

## Objetivo
{{objetivo}}.

## O que ler
1. SKILL.md completo, incluindo descrição de ativação.
2. Scripts referenciados e o que escrevem/executam.
3. Ficheiros de configuração, hooks e dependências.
4. Licença e origem do repositório.

## Sinais de risco
- Instruções para ignorar regras, ler segredos ou enviar dados para fora.
- Comandos destrutivos sem confirmação.
- Dependências sem versão fixa ou scripts de instalação remotos.
- Acesso a rede que não é explicado pela função da skill.

## Regras
- {{restricoes}}
- Não executes a skill com credenciais reais.
- Testa num repositório descartável e com aprovação por passo.

## Critérios de aceitação
- [ ] Veredito: usar, usar com alterações ou rejeitar.
- [ ] Cada risco tem linha/ficheiro de prova.
- [ ] Existe um teste isolado documentado.

## Entregáveis
Relatório curto, alterações propostas e recomendação final.`,
    skills: [{ name: "Security Review", note: "permissões e injeção" }, { name: "Doubt-Driven Development", note: "contra-argumentos" }],
    tools: [
      { slug: "anthropic-skills", name: "Anthropic Skills" },
      { slug: "superpowers", name: "Superpowers" },
      { slug: "gitleaks", name: "Gitleaks" },
    ],
    tested: false,
  },
  {
    slug: "documentar-componente",
    title: "Documentar um componente para outra pessoa o usar",
    category: "docs",
    summary:
      "Props, estados, acessibilidade, exemplos e limites — a documentação que evita uso errado.",
    goal: "Um componente que se explica sozinho e não depende de quem o escreveu.",
    when: "Quando um componente passa a ser usado por mais do que um ecrã.",
    output: "Página de documentação com API, exemplos, teclado e limites.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      ...BASE_VARS,
      { key: "componente", label: "Componente", placeholder: "ex.: CartaoProjeto", defaultValue: "o componente que criei" },
    ],
    template: `# Documentação de componente — {{componente}}

## Contexto
{{projeto}} ({{stack}}). Componente: {{componente}}.

## Objetivo
{{objetivo}}.

## Estrutura
1. Uma frase: o que é e quando usar.
2. Exemplo mínimo copiável.
3. API: cada prop, tipo, default e efeito.
4. Estados: vazio, carregando, erro, desativado, foco.
5. Teclado e leitor de ecrã: o que funciona e o que não funciona.
6. Limites: tamanhos, conteúdo longo, temas, movimento reduzido.
7. Alternativas e porquê.

## Regras
- {{restricoes}}
- Documenta o que o componente não faz.
- Exemplos com conteúdo realista, não “foo/bar”.
- Sem capturas que não correspondam ao código atual.

## Critérios de aceitação
- [ ] Alguém consegue usar o componente só com a página.
- [ ] Todos os exemplos compilam.
- [ ] A secção de acessibilidade é verificável.

## Entregáveis
Página de docs, exemplos e uma lista de lacunas conhecidas.`,
    skills: [{ name: "Documentation", note: "estrutura e verificação" }, { name: "React Best Practices", note: "API e estados" }],
    tools: [
      { slug: "react", name: "React" },
      { slug: "shadcn-ui", name: "shadcn/ui" },
    ],
    tested: false,
  },
  {
    slug: "migrar-dependencia",
    title: "Atualizar uma dependência sem quebrar o produto",
    category: "quality",
    summary:
      "Lê o changelog, isola a migração, corre testes e mede o impacto antes de generalizar.",
    goal: "Atualizar com evidência e um caminho de reversão claro.",
    when: "Quando uma versão nova resolve um problema ou uma versão antiga deixa de ser suportada.",
    output: "Diff isolado, testes, medições e nota de reversão.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor"],
    variables: [
      ...BASE_VARS,
      { key: "dependencia", label: "Dependência", placeholder: "ex.: next 15 → 16", defaultValue: "a dependência que quero atualizar" },
      { key: "risco", label: "Risco", placeholder: "ex.: breaking changes em routing", defaultValue: "breaking changes" },
    ],
    template: `# Migração de dependência — {{dependencia}}

## Contexto
{{projeto}} ({{stack}}). Migração: {{dependencia}}. Risco: {{risco}}.

## Objetivo
{{objetivo}}.

## Método
1. Lê o changelog e a guia de migração oficiais; lista breaking changes que te afetam.
2. Cria uma branch e atualiza apenas essa dependência.
3. Corre tipos, lint, testes unitários e E2E.
4. Corrige uma categoria de erro de cada vez, sem refactors de oportunidade.
5. Mede o que pode mudar: build, bundle, LCP.

## Regras
- {{restricoes}}
- Sem atualizar dependências não relacionadas no mesmo diff.
- Sem silenciar erros de tipos para “passar”.
- Se a migração não for segura, documenta o bloqueio e reverte.

## Critérios de aceitação
- [ ] Testes passam e o build de produção funciona.
- [ ] Nenhuma alteração de comportamento não explicada.
- [ ] Existe um commit de reversão óbvio.

## Entregáveis
Diff, resultados de testes, medições antes/depois e nota de risco.`,
    skills: [{ name: "Source-Driven Development", note: "changelog oficial" }, { name: "Verification Before Completion", note: "evidência" }],
    tools: [
      { slug: "npm", name: "npm" },
      { slug: "vitest", name: "Vitest" },
      { slug: "playwright", name: "Playwright" },
    ],
    tested: false,
  },
  {
    slug: "cena-3d-otica-web",
    title: "Cena 3D ótica com fallback honesto",
    category: "glass",
    summary:
      "Constrói uma cena Three.js com vidro, metal e luz controlada, mede o custo por frame e entrega uma alternativa estática quando não há GPU ou o movimento está reduzido.",
    goal: "Criar uma cena 3D visualmente forte que continue utilizável em portáteis modestos, telemóveis e com movimento reduzido.",
    when: "Quando um hero ou uma demonstração precisa de vidro, metal líquido ou shaders sem transformar a página numa armadilha de desempenho.",
    output: "Uma cena parametrizável, um fallback estático, medições de frame e uma lista explícita do que depende de WebGL.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "cena", label: "Cena e materiais", placeholder: "ex.: orbe de vidro sobre metal escovado", defaultValue: "orbe de vidro com transmissão sobre metal escovado" },
      { key: "aparelho", label: "Alvo mínimo", placeholder: "ex.: portátil integrado, iPhone SE", defaultValue: "portátil com gráfica integrada e telemóvel de 2021" },
    ],
    template: `# Cena 3D ótica — {{projeto}}

## Contexto
Projeto {{projeto}}, com {{stack}}. Cena pretendida: {{cena}}. Alvo mínimo: {{aparelho}}.

## Objetivo
{{objetivo}}.

## Método
1. Define a cena em unidades reais e fixa câmara, exposição e environment map antes de adicionar efeitos.
2. Usa transmissão, IOR e espessura para vidro; roughness e anisotropia para metal. Evita empilhar bloom e blur sem medição.
3. Limita DPR a 1.5, pausa o loop fora do viewport e reduz a qualidade em dois degraus antes de remover a cena.
4. Com prefers-reduced-motion ou sem WebGL, mostra uma imagem estática gerada a partir do mesmo enquadramento.
5. Mede tempo de frame, memória de texturas e LCP em produção, não só em desenvolvimento.

## Restrições
- {{restricoes}}
- Sem texturas externas sem licença confirmada; sem bloquear a interação enquanto a cena carrega.
- Sem esconder conteúdo essencial atrás de um canvas.

## Critérios de aceitação
- [ ] A cena mantém 30 fps no alvo mínimo ou desce de qualidade de forma visível e documentada.
- [ ] Existe fallback estático com a mesma composição e texto alternativo.
- [ ] O conteúdo principal é legível antes de o canvas estar pronto.
- [ ] Não há erros de contexto WebGL perdido sem recuperação.

## Entregáveis
Cena, controlos de qualidade, captura com e sem WebGL, tabela de medições e nota de licenças.`,
    skills: [
      { name: "Three.js", note: "materiais físicos e gestão de contexto" },
      { name: "Liquid Glass Web", note: "ótica plausível e limites do browser" },
      { name: "Verification Before Completion", note: "medições reais" },
    ],
    tools: [
      { slug: "three", name: "Three.js" },
      { slug: "playwright", name: "Playwright" },
    ],
    tested: false,
  },
  {
    slug: "motion-graphics-cinetica",
    title: "Motion graphics com tipografia cinética",
    category: "design",
    summary:
      "Desenha uma peça curta com tipografia cinética, lower third e transições, define a timeline em frames e valida o ficheiro exportado.",
    goal: "Produzir uma peça audiovisual coerente e reutilizável, com ritmo, hierarquia e exportação verificada.",
    when: "Quando precisas de uma intro, um lower third ou legendas animadas que não pareçam um template genérico.",
    output: "Uma timeline parametrizável, presets de entrada e saída, ficheiro exportado e checklist de validação.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "peca", label: "Peça", placeholder: "ex.: intro de 6 s com logótipo", defaultValue: "intro de 6 s com logótipo e lower third" },
      { key: "duracao", label: "Duração e formato", placeholder: "ex.: 6 s, 1920×1080, 30 fps", defaultValue: "6 s, 1920×1080, 30 fps" },
    ],
    template: `# Motion graphics — {{peca}}

## Contexto
{{projeto}} ({{stack}}). Peça: {{peca}}. Formato: {{duracao}}.

## Objetivo
{{objetivo}}.

## Método
1. Escreve o guião em frames: entrada, tensão, resolução. Cada elemento tem um propósito narrativo.
2. Define uma escala tipográfica e um só acento cromático; o movimento não substitui hierarquia.
3. Anima transformações e opacidade, evita blur pesado por frame e mantém texto legível em ecrã pequeno.
4. Cria presets de entrada, saída e lower third com parâmetros expostos, não valores escondidos no código.
5. Exporta e inspeciona o ficheiro: duração, resolução, legendas queimadas ou faixa segura, áudio e fotogramas de corte.

## Restrições
- {{restricoes}}
- Sem fontes sem licença para uso comercial; sem depender de um serviço pago para renderizar.
- A versão com movimento reduzido mostra a composição final sem animação.

## Critérios de aceitação
- [ ] A peça lê-se sem áudio e com o som desligado.
- [ ] O ficheiro exportado tem a duração e a resolução declaradas.
- [ ] Nenhum texto sai da área segura em 9:16 e 16:9.
- [ ] Os presets produzem o mesmo resultado em duas execuções.

## Entregáveis
Timeline, presets, ficheiro exportado, capturas de fotogramas-chave e nota de licenças de fontes e música.`,
    skills: [
      { name: "Remotion", note: "timeline em React e render verificável" },
      { name: "Impeccable", note: "hierarquia e ritmo visual" },
      { name: "Apple Design Principles", note: "contenção e clareza" },
    ],
    tools: [
      { slug: "remotion", name: "Remotion" },
      { slug: "ffmpeg", name: "FFmpeg" },
    ],
    tested: false,
  },
  {
    slug: "jogo-loop-deterministico",
    title: "Jogo de navegador com loop determinístico",
    category: "web",
    summary:
      "Implementa um loop de jogo com passo fixo, input previsível, pausa correta e testes que repetem a mesma sessão.",
    goal: "Ter um jogo pequeno que não depende da taxa de refrescamento e cujo estado pode ser reproduzido e testado.",
    when: "Quando queres prototipar uma mecânica jogável sem herdar bugs de física dependentes de frame rate.",
    output: "Loop com passo fixo, separação entre simulação e render, testes de replay e controlos acessíveis.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "mecanica", label: "Mecânica central", placeholder: "ex.: desviar de obstáculos e apanhar energia", defaultValue: "desviar de obstáculos e apanhar energia" },
      { key: "sessao", label: "Duração da sessão", placeholder: "ex.: 60 segundos", defaultValue: "60 segundos" },
    ],
    template: `# Loop de jogo — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Mecânica: {{mecanica}}. Sessão: {{sessao}}.

## Objetivo
{{objetivo}}.

## Método
1. Separa simulação, render e input. A simulação avança em passos fixos com acumulador e limite de catch-up.
2. Torna o input determinístico: regista eventos com timestamp de simulação, não com o estado atual do teclado.
3. Pausa quando o separador perde foco e retoma sem saltos; não simules em background.
4. Escreve um teste que reproduz uma sessão a partir de uma semente e compara o estado final.
5. Oferece teclado, toque e uma alternativa sem reflexos rápidos; documenta a dificuldade e o objetivo.

## Restrições
- {{restricoes}}
- Sem assets externos sem licença; sem áudio automático ao carregar.
- Sem bloquear a página com scroll lock global.

## Critérios de aceitação
- [ ] A mesma semente produz o mesmo estado final em duas execuções.
- [ ] O jogo funciona a 30, 60 e 120 Hz sem alterar a velocidade.
- [ ] Pausa, reinício e perda de foco não corrompem o estado.
- [ ] Todos os controlos são alcançáveis por teclado.

## Entregáveis
Código do loop, testes de replay, captura de uma sessão e nota de acessibilidade.`,
    skills: [
      { name: "React Best Practices", note: "separar estado de render" },
      { name: "Test-Driven Development", note: "replay determinístico" },
      { name: "Apple Design Principles", note: "input previsível" },
    ],
    tools: [
      { slug: "vite", name: "Vite" },
      { slug: "vitest", name: "Vitest" },
    ],
    tested: false,
  },
  {
    slug: "auditoria-seguranca-profunda",
    title: "Auditoria de segurança defensiva",
    category: "security",
    summary:
      "Modela ameaças, revê fronteiras de confiança, segredos, validação e dependências, e entrega correções priorizadas com prova.",
    goal: "Reduzir risco real sem transformar a auditoria numa lista de ferramentas nem expor dados sensíveis no relatório.",
    when: "Antes de publicar uma aplicação com autenticação, dados de utilizadores ou integrações externas.",
    output: "Modelo de ameaças curto, achados com severidade e prova, correções aplicadas e itens aceites com justificação.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "superficie", label: "Superfície exposta", placeholder: "ex.: API pública, upload, webhooks", defaultValue: "API pública com upload e webhooks" },
      { key: "dados", label: "Dados tratados", placeholder: "ex.: email, ficheiros, tokens", defaultValue: "email, ficheiros e tokens de sessão" },
    ],
    template: `# Auditoria defensiva — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Superfície: {{superficie}}. Dados: {{dados}}.

## Objetivo
{{objetivo}}.

## Método
1. Desenha as fronteiras de confiança: browser, servidor, base de dados, storage e serviços externos. Marca quem autentica e quem autoriza.
2. Revê segredos, sessões, controlo de acesso por objeto, validação de entrada, uploads, headers e mensagens de erro.
3. Audita dependências e scripts de instalação; distingue vulnerabilidade explorável de aviso teórico.
4. Confirma cada achado com um teste ou pedido reproduzível, sem usar dados reais de terceiros.
5. Corrige primeiro o que cruza fronteiras; regista o que fica aceite e porquê.

## Restrições
- {{restricoes}}
- Nunca colar chaves, tokens ou dados pessoais no relatório, em issues ou em logs.
- Sem testes de carga agressivos nem exploração fora do teu ambiente.

## Critérios de aceitação
- [ ] Nenhum segredo em código, assets ou histórico do repositório.
- [ ] Cada rota privada valida sessão e propriedade do recurso.
- [ ] Entradas inválidas devolvem erro seguro e útil.
- [ ] Cada achado tem severidade, prova e correção ou aceitação explícita.

## Entregáveis
Modelo de ameaças, tabela de achados, diffs de correção, comandos de verificação e riscos residuais.`,
    skills: [
      { name: "Security & Privacy", note: "fronteiras de confiança e segredos" },
      { name: "Source-Driven Development", note: "correções segundo documentação oficial" },
      { name: "Verification Before Completion", note: "prova por achado" },
    ],
    tools: [
      { slug: "npm", name: "npm audit" },
      { slug: "playwright", name: "Playwright" },
    ],
    tested: false,
  },
  {
    slug: "lcp-custo-gpu",
    title: "Melhorar LCP e custo de GPU com medições",
    category: "quality",
    summary:
      "Define uma linha de base, isola o que atrasa o LCP e o que consome GPU, aplica cortes reversíveis e repete a medição com a mesma metodologia.",
    goal: "Ganhar velocidade real sem remover a identidade visual nem apresentar números de ambientes diferentes como comparação.",
    when: "Quando a página parece lenta, o portátil aquece ou o Lighthouse piora entre versões.",
    output: "Linha de base, hipóteses, alterações mínimas, medições comparáveis e o que ficou por resolver.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "pagina", label: "Página medida", placeholder: "ex.: homepage e /library", defaultValue: "homepage e /library" },
      { key: "orcamento", label: "Orçamento de LCP", placeholder: "ex.: 2,5 s em 4G rápida", defaultValue: "2,5 s em 4G rápida" },
    ],
    template: `# Desempenho medido — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Páginas: {{pagina}}. Orçamento: {{orcamento}}.

## Objetivo
{{objetivo}}.

## Método
1. Regista a linha de base em produção ou numa build de produção, com o mesmo perfil de rede, CPU e GPU. Indica se WebGL corre por software.
2. Identifica o elemento de LCP e o recurso que o atrasa: HTML, CSS crítico, fonte, imagem ou hidratação.
3. Mede o custo dos shaders, partículas e canvas por frame; pausa fora do viewport e reduz DPR antes de remover o efeito.
4. Aplica uma alteração de cada vez e repete a mesma medição; guarda capturas e JSON do relatório.
5. Distingue o que melhorou no laboratório do que melhorou no terreno e regista o que não foi possível medir.

## Restrições
- {{restricoes}}
- Sem remover efeitos de identidade sem dados que o justifiquem.
- Sem comparar SwiftShader com GPU física como se fosse a mesma condição.

## Critérios de aceitação
- [ ] Antes e depois usam a mesma build, página, viewport e perfil.
- [ ] O LCP está dentro do orçamento ou existe uma explicação medida para não estar.
- [ ] Nenhuma animação bloqueia input ou scroll.
- [ ] O relatório indica o que foi medido e o que ficou por medir.

## Entregáveis
Tabela comparativa, relatórios Lighthouse, alterações de código, capturas de filmstrip e lista de riscos.`,
    skills: [
      { name: "Verification Before Completion", note: "medições antes de afirmar ganhos" },
      { name: "Three.js", note: "custo por frame e ciclo de vida" },
      { name: "React Best Practices", note: "hidratação e render" },
    ],
    tools: [
      { slug: "lighthouse", name: "Lighthouse" },
      { slug: "playwright", name: "Playwright" },
    ],
    tested: false,
  },
  {
    slug: "briefing-claude-codex",
    title: "Briefing verificável para Claude Code ou Codex",
    category: "agents",
    summary:
      "Transforma um pedido vago num briefing com contexto do repositório, limites, critérios observáveis e portões de verificação para um agente autónomo.",
    goal: "Obter do agente uma alteração correta e limitada, com prova de execução em vez de uma declaração de conclusão.",
    when: "Antes de entregar uma tarefa não trivial a um agente que pode editar e executar código.",
    output: "Briefing pronto a colar, plano de verificação, política de paragem e definição exata de concluído.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "agente", label: "Agente alvo", placeholder: "ex.: Claude Code", defaultValue: "Claude Code" },
      { key: "prova", label: "Prova exigida", placeholder: "ex.: testes, captura, medição", defaultValue: "testes focados, typecheck e captura do estado final" },
    ],
    template: `# Briefing de agente — {{projeto}}

## Contexto
Projeto {{projeto}}, com {{stack}}. Agente: {{agente}}. Prova exigida: {{prova}}.

## Objetivo
{{objetivo}}.

## Método
1. Lê os ficheiros relevantes e repete o estado atual em factos verificáveis antes de propor alterações.
2. Declara o âmbito: ficheiros que pode tocar, ficheiros proibidos e comportamento que não pode mudar.
3. Trabalha em passos pequenos, com um teste ou inspeção após cada passo; não acumula alterações por validar.
4. Quando bloqueado, pára e explica o bloqueio; não inventa resultados nem enfraquece testes.
5. Termina com a lista de comandos executados, o resultado real e o que ficou sem verificação.

## Restrições
- {{restricoes}}
- Sem push, deploy, migrações ou alterações de dados de produção sem autorização explícita.
- Sem dependências novas sem justificação de custo e licença.

## Critérios de aceitação
- [ ] O comportamento pedido existe e está demonstrado.
- [ ] Os testes e verificações declarados foram executados, não apenas escritos.
- [ ] Não há alterações fora do âmbito acordado.
- [ ] O relatório final distingue o que foi verificado do que não foi.

## Entregáveis
Briefing final, diff, comandos com códigos de saída, prova visual quando aplicável e riscos residuais.`,
    skills: [
      { name: "Executing Plans", note: "passos e critérios explícitos" },
      { name: "Verification Before Completion", note: "evidência antes de concluir" },
      { name: "Context Compression", note: "handoff curto e factual" },
    ],
    tools: [
      { slug: "git", name: "Git" },
      { slug: "npm", name: "npm" },
    ],
    tested: false,
  },
  {
    slug: "documentacao-viva",
    title: "Documentação viva a partir do código real",
    category: "docs",
    summary:
      "Escreve documentação curta e verificável a partir do comportamento atual, com exemplos executados e limites declarados.",
    goal: "Reduzir perguntas repetidas e evitar documentação que descreve uma versão que já não existe.",
    when: "Quando o README, os guias ou os comentários divergiram do comportamento real do produto.",
    output: "Documento revisto, exemplos testados, índice de decisões e lista do que continua por documentar.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "publico", label: "Público", placeholder: "ex.: quem contribui pela primeira vez", defaultValue: "quem contribui pela primeira vez" },
      { key: "fonte", label: "Fonte de verdade", placeholder: "ex.: rotas, testes, schema", defaultValue: "rotas, testes e schema" },
    ],
    template: `# Documentação viva — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Público: {{publico}}. Fonte de verdade: {{fonte}}.

## Objetivo
{{objetivo}}.

## Método
1. Lê o código, as rotas, os testes e o schema antes de escrever; marca cada afirmação com a fonte que a sustenta.
2. Escreve para uma tarefa concreta: instalar, correr, contribuir, resolver um erro. Remove história que não ajuda a decidir.
3. Executa cada comando e cada exemplo numa cópia limpa; corrige o exemplo ou o texto, nunca os dois ao mesmo tempo.
4. Declara limites, requisitos e o que a documentação não cobre.
5. Liga decisões a datas e alternativas consideradas, para que a próxima pessoa entenda o porquê.

## Restrições
- {{restricoes}}
- Sem capturas desatualizadas sem legenda de versão; sem comandos não testados.
- Sem prometer compatibilidade que o código não garante.

## Critérios de aceitação
- [ ] Todos os comandos foram executados na versão atual.
- [ ] Cada caminho descrito aponta para ficheiros que existem.
- [ ] Limitações e requisitos estão explícitos.
- [ ] Uma pessoa nova consegue completar a tarefa sem ajuda externa.

## Entregáveis
Documento revisto, registo de comandos executados, lista de lacunas e data da revisão.`,
    skills: [
      { name: "Source-Driven Development", note: "documentação fiel ao código" },
      { name: "Writing Plans", note: "estrutura antes de escrever" },
      { name: "Verification Before Completion", note: "exemplos executados" },
    ],
    tools: [
      { slug: "git", name: "Git" },
      { slug: "markdown", name: "Markdown" },
    ],
    tested: false,
  },
  {
    slug: "testes-acessibilidade-contrato",
    title: "Testes de acessibilidade e contrato de interface",
    category: "testing",
    summary:
      "Cobre teclado, foco, contraste, texto ampliado e estados vazios com testes que falham por uma razão legível, não por snapshots frágeis.",
    goal: "Impedir regressões de acessibilidade e de contrato sem tornar a suite lenta ou impossível de manter.",
    when: "Quando uma interface cresce e os testes existentes só verificam que a página abre.",
    output: "Testes focados por fluxo, correções de causa, relatório axe e critérios para os testes ignorados.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      ...BASE_VARS,
      { key: "fluxo", label: "Fluxo crítico", placeholder: "ex.: pesquisa, filtro e detalhe", defaultValue: "pesquisa, filtro e detalhe" },
      { key: "norma", label: "Norma ou critério", placeholder: "ex.: WCAG 2.2 AA", defaultValue: "WCAG 2.2 AA" },
    ],
    template: `# Testes de acessibilidade — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Fluxo: {{fluxo}}. Critério: {{norma}}.

## Objetivo
{{objetivo}}.

## Método
1. Lista os estados do fluxo: inicial, carregando, vazio, erro, sucesso e movimento reduzido.
2. Escreve testes por comportamento observável: nome acessível, ordem de foco, Escape, retorno de foco e anúncio de estado.
3. Corre axe na página e em cada estado aberto; trata cada achado como suspeita até verificar o elemento real.
4. Testa texto a 200 por cento e viewport de 320 px antes de declarar responsivo.
5. Marca testes ignorados com motivo, ambiente e condição de reativação.

## Restrições
- {{restricoes}}
- Sem desativar regras de acessibilidade para passar a suite.
- Sem depender de seletores CSS frágeis quando existe papel ou nome acessível.

## Critérios de aceitação
- [ ] O fluxo completo funciona só com teclado.
- [ ] O foco é visível e regressa ao gatilho ao fechar diálogos.
- [ ] Contraste AA no texto normal nos dois temas.
- [ ] Cada teste ignorado tem motivo e condição de reativação.

## Entregáveis
Testes novos, correções de causa, relatório axe antes e depois e lista de exclusões justificadas.`,
    skills: [
      { name: "Test-Driven Development", note: "testes por comportamento" },
      { name: "Security & Privacy", note: "estados e mensagens seguras" },
      { name: "Impeccable", note: "foco, contraste e legibilidade" },
    ],
    tools: [
      { slug: "vitest", name: "Vitest" },
      { slug: "playwright", name: "Playwright" },
      { slug: "axe", name: "axe" },
    ],
    tested: false,
  },
  {
    slug: "video-codigo-remotion",
    title: "Criar vídeo com código, do guião ao ficheiro final",
    category: "design",
    summary: "Composição por frames, tempo determinístico e renderização reproduzível — sem depender de um editor gráfico.",
    goal: "Produzir uma peça de vídeo curta que possa ser regenerada a partir do código, com os parâmetros registados.",
    when: "Quando precisas de intros, lower thirds, demos animadas ou conteúdo recorrente em série.",
    output: "Composição, presets, guião com tempos e um ficheiro renderizado com os parâmetros usados.",
    level: "avançado",
    compat: ["claude-code", "codex", "opencode"],
    variables: [
      { key: "projeto", label: "Projeto", placeholder: "ex.: Norte Studio", defaultValue: "o meu projeto" },
      { key: "stack", label: "Stack de vídeo", placeholder: "ex.: Remotion 4, React, TypeScript", defaultValue: "Remotion com React e TypeScript" },
      { key: "peca", label: "Peça", placeholder: "ex.: intro de 6 s com logótipo e lower third", defaultValue: "intro de 6 s com logótipo e lower third" },
      { key: "duracao", label: "Duração e formato", placeholder: "ex.: 6 s, 1920×1080, 30 fps", defaultValue: "6 s, 1920×1080, 30 fps" },
      { key: "marca", label: "Marca", placeholder: "Cores, tipo e o que não pode ser alterado", defaultValue: "verde de sinal sobre preto, uma só tipografia" },
      { key: "publico", label: "Público", placeholder: "Onde a peça vai aparecer", defaultValue: "abertura de vídeos técnicos" },
      { key: "resultado", label: "Resultado esperado", placeholder: "O que a peça tem de comunicar", defaultValue: "nome do produto e uma frase de apoio legível em telemóvel" },
      { key: "restricoes", label: "Restrições", placeholder: "Licenças, marcas, tempo de render", defaultValue: "sem música com direitos; render abaixo de 60 s numa máquina modesta" },
    ],
    template: `# Vídeo por código — {{projeto}}

## Contexto
{{projeto}} usa {{stack}}. Peça: {{peca}}. Formato: {{duracao}}. Público: {{publico}}.

## Objetivo
{{resultado}}, com movimento que sirva a mensagem e não o contrário.

## Restrições
- {{restricoes}}
- Nada de assets sem licença verificada; declara a origem de cada imagem, som ou tipo.
- O tempo é determinístico: o mesmo frame tem de produzir o mesmo resultado.
- Sem animações que dependam da velocidade real da máquina.

## Guião com tempos
1. 0–1 s: entrada. Uma só ideia visual; sem texto corrido.
2. 1–4 s: mensagem principal. Tipografia grande, contraste medido no pior frame.
3. 4–5 s: apoio (lower third ou detalhe do produto).
4. 5–6 s: saída. Deixa o último frame legível para miniatura.

## Implementação
- Componentes por frame com \`useCurrentFrame\` e \`interpolate\`; nada de \`setTimeout\`.
- Presets de duração e escala num único ficheiro de configuração.
- Marca: {{marca}} aplicada por tokens, não por valores soltos.
- Render de teste em baixa resolução antes do final.

## Critérios de aceitação
- [ ] O vídeo renderiza duas vezes com o mesmo resultado (compara checksum ou frames).
- [ ] Contraste do texto ≥ 4,5:1 em todos os frames em que aparece.
- [ ] Nenhum frame com o logótipo cortado ou fora da área segura.
- [ ] Todos os assets têm origem e licença registadas.

## Validação
Corre o render, extrai três frames (entrada, meio, saída) e verifica-os. Regista resolução, fps, duração real e tempo de render.

## Exemplo de entrada (ilustrativo)
Peça de 6 s para uma ferramenta de design, verde sobre preto, nome e uma frase.

## Exemplo de saída (ilustrativo)
Composição com quatro cenas, guião em tabela, três frames verificados e um MP4 com os parâmetros num README. Os exemplos são ilustrativos, não um resultado medido.`,
    skills: [
      { name: "Remotion Best Practices", note: "composição, tempo e render" },
      { name: "Motion Graphics", note: "ritmo e hierarquia em movimento" },
    ],
    tools: [
      { slug: "remotion", name: "Remotion" },
      { slug: "ffmpeg", name: "FFmpeg" },
    ],
    tested: false,
  },
  {
    slug: "shader-simulacao-fluidos",
    title: "Escrever uma simulação de fluidos em WebGL com orçamento",
    category: "frontend",
    summary: "Simulação em GPU com passes, resolução adaptativa e um fallback que não finge ser o mesmo efeito.",
    goal: "Ter um efeito de fluidos interativo que corra a 60 fps numa máquina modesta e degrade com honestidade.",
    when: "Quando queres um fundo ou visualizador reativo sem importar um motor completo.",
    output: "Shader, passes, controlos de qualidade, medições de frame e fallback declarado.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor"],
    variables: [
      { key: "projeto", label: "Projeto", placeholder: "ex.: Norte Studio", defaultValue: "o meu projeto" },
      { key: "stack", label: "Stack gráfica", placeholder: "ex.: Three.js, GLSL, WebGL2", defaultValue: "Three.js com GLSL sobre WebGL2" },
      { key: "cena", label: "Cena", placeholder: "O que o fluido representa", defaultValue: "tinta verde reagindo ao ponteiro sobre fundo escuro" },
      { key: "alvo", label: "Alvo de desempenho", placeholder: "ex.: 60 fps a 1440×900 numa GPU integrada", defaultValue: "60 fps a 1440×900 numa GPU integrada" },
      { key: "aparelho", label: "Aparelhos a testar", placeholder: "Desktop modesto e telemóvel", defaultValue: "portátil com gráfica integrada e um telemóvel de 2021" },
      { key: "orcamento", label: "Orçamento de GPU", placeholder: "ex.: 4 ms por frame", defaultValue: "4 ms por frame no pior caso" },
      { key: "restricoes", label: "Restrições", placeholder: "Sem dependências pagas, movimento reduzido", defaultValue: "sem bibliotecas pagas; respeitar prefers-reduced-motion" },
    ],
    template: `# Simulação de fluidos — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Cena: {{cena}}.

## Objetivo
Um efeito interativo que cumpra {{alvo}} e continue legível quando não houver GPU dedicada.

## Restrições
- {{restricoes}}
- Sem copiar shaders de terceiros sem licença; se adaptares um, cita a origem e a licença.
- O texto da interface nunca fica por cima da zona de maior ruído sem contraste medido.

## Arquitetura de passes
1. Advecção da velocidade.
2. Divergência e pressão (Jacobi com iterações limitadas).
3. Subtração do gradiente.
4. Advecção da cor e um passe de dissipação.
5. Composição final, com o conteúdo HTML por cima.

## Qualidade adaptativa
- Três níveis: alta, média, baixa. Cada um muda a resolução interna, não o aspeto declarado.
- Mede o tempo de frame com \`performance.now\` numa janela móvel; desce de nível depois de 30 frames acima do orçamento.
- Com movimento reduzido, mostra um gradiente estático e não simula.

## Critérios de aceitação
- [ ] Orçamento de {{orcamento}} respeitado em {{aparelho}}.
- [ ] Sem queda de frames percetível ao rolar a página.
- [ ] Fallback visível e utilizável sem WebGL2.
- [ ] Capturas dos três níveis e um registo dos tempos medidos.

## Validação
Mede em pelo menos dois aparelhos, regista mediana e pior caso, e compara com o orçamento. Se não conseguires medir num deles, di-lo.

## Exemplo de entrada (ilustrativo)
Fundo de tinta que reage ao ponteiro, verde sobre preto, numa landing page.

## Exemplo de saída (ilustrativo)
Quatro passes, três níveis de qualidade, tabela de tempos e uma captura por nível. Os exemplos são ilustrativos.`,
    skills: [
      { name: "Three.js Shaders", note: "GLSL, uniforms e materiais" },
      { name: "Three.js Postprocessing", note: "passes e custo" },
    ],
    tools: [
      { slug: "three-js", name: "Three.js" },
      { slug: "chrome-devtools", name: "Chrome DevTools" },
    ],
    tested: false,
  },
  {
    slug: "refactor-estrutural-com-prova",
    title: "Refatorar uma estrutura sem quebrar comportamento",
    category: "quality",
    summary: "Inventário de comportamento, testes de caracterização e passos reversíveis — em vez de uma reescrita às cegas.",
    goal: "Mudar a forma do código mantendo o comportamento observável e provando-o.",
    when: "Quando um módulo cresceu demais, as fronteiras já não se entendem ou o custo de mudança subiu.",
    output: "Plano por passos, testes de caracterização, diff revisto e critérios de reversão.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      { key: "projeto", label: "Projeto", placeholder: "ex.: Norte Studio", defaultValue: "o meu projeto" },
      { key: "stack", label: "Stack", placeholder: "ex.: Next.js 16, TypeScript", defaultValue: "Next.js, React e TypeScript" },
      { key: "modulo", label: "Módulo", placeholder: "Ficheiros ou diretório a refatorar", defaultValue: "o módulo de pesquisa" },
      { key: "sintoma", label: "Sintoma", placeholder: "O que dói hoje", defaultValue: "alterações pequenas obrigam a tocar em cinco ficheiros" },
      { key: "testes", label: "Testes existentes", placeholder: "O que já está coberto", defaultValue: "testes unitários parciais, sem E2E" },
      { key: "restricoes", label: "Restrições", placeholder: "Compatibilidade, prazos, o que não tocar", defaultValue: "sem alterar a API pública nem o esquema de dados" },
      { key: "prazo", label: "Janela de trabalho", placeholder: "ex.: um dia, em passos", defaultValue: "um dia, em passos reversíveis" },
    ],
    template: `# Refatoração com prova — {{modulo}}

## Contexto
{{projeto}} ({{stack}}). Alvo: {{modulo}}. Sintoma: {{sintoma}}. Cobertura atual: {{testes}}.

## Objetivo
Reduzir o custo de mudança sem alterar comportamento observável, dentro de {{prazo}}.

## Restrições
- {{restricoes}}
- Um passo de cada vez, com o sistema a funcionar entre passos.
- Sem misturar refatoração com funcionalidades novas no mesmo diff.

## Método
1. Lista os comportamentos observáveis do módulo (entradas, saídas, efeitos, erros).
2. Escreve testes de caracterização para os que não estão cobertos.
3. Desenha as fronteiras novas e escreve o porquê numa frase por fronteira.
4. Move código em passos pequenos; corre os testes em cada passo.
5. No fim, mede: ficheiros tocados por alteração típica, linhas por módulo, tempo de teste.

## Critérios de aceitação
- [ ] Testes de caracterização passam antes e depois.
- [ ] Nenhuma alteração de API pública sem nota explícita.
- [ ] Um passo intermédio pode ser revertido sozinho.
- [ ] As métricas antes/depois estão registadas.

## Validação
Corre typecheck, lint e testes no início e no fim. Compara a lista de comportamentos com a lista de testes. Diz o que não ficou coberto.

## Exemplo de entrada (ilustrativo)
Módulo de pesquisa com filtros duplicados em três componentes.

## Exemplo de saída (ilustrativo)
Uma camada de consulta, testes de caracterização e um diff em cinco passos. Os exemplos são ilustrativos.`,
    skills: [
      { name: "Codebase Design", note: "fronteiras e costuras" },
      { name: "Code Review", note: "revisão do diff" },
    ],
    tools: [
      { slug: "vitest", name: "Vitest" },
      { slug: "typescript", name: "TypeScript" },
    ],
    tested: false,
  },
  {
    slug: "preparar-release-honesto",
    title: "Preparar uma release com evidência, não com otimismo",
    category: "quality",
    summary: "Checklist verificável, notas de versão sem promessas e um plano de reversão testado.",
    goal: "Publicar uma versão cujo estado possa ser explicado a quem não esteve no processo.",
    when: "Antes de uma release pública ou de uma mudança que afeta dados de utilizadores.",
    output: "Checklist preenchida, notas de versão, plano de reversão e lista de riscos aceites.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      { key: "projeto", label: "Projeto", placeholder: "ex.: Norte Studio", defaultValue: "o meu projeto" },
      { key: "stack", label: "Stack", placeholder: "ex.: Next.js, Postgres", defaultValue: "Next.js e Postgres" },
      { key: "versao", label: "Versão", placeholder: "ex.: 0.28.0", defaultValue: "a próxima versão" },
      { key: "publico", label: "Quem é afetado", placeholder: "Utilizadores, equipa, API pública", defaultValue: "os utilizadores atuais" },
      { key: "riscos", label: "Riscos", placeholder: "Migrações, dados, integrações", defaultValue: "uma migração de dados e uma alteração de autenticação" },
      { key: "rollback", label: "Reversão", placeholder: "Como voltar atrás", defaultValue: "reverter o deploy e a migração na mesma janela" },
      { key: "restricoes", label: "Restrições", placeholder: "Janela, aprovações, congelamento", defaultValue: "sem deploy na sexta-feira; precisa de revisão humana" },
    ],
    template: `# Release {{versao}} — {{projeto}}

## Contexto
{{projeto}} ({{stack}}). Versão: {{versao}}. Afetados: {{publico}}. Riscos: {{riscos}}.

## Objetivo
Publicar com evidência do que foi verificado e do que ficou em risco aceite.

## Restrições
- {{restricoes}}
- Nenhuma afirmação de sucesso sem saída de comando ou captura datada.
- Notas de versão não prometem o que não foi testado.

## Checklist
1. Build de produção a partir da árvore final; sem avisos ignorados sem explicação.
2. Typecheck, lint e testes: cola o resultado real.
3. Migrações: ensaiadas numa cópia, reversíveis e cronometradas.
4. Variáveis de ambiente e segredos: presentes no destino, ausentes do repositório.
5. Acessibilidade e desempenho: uma medição antes e depois.
6. Observabilidade: erros e latência visíveis; alerta definido.
7. Reversão: {{rollback}} ensaiado, não apenas escrito.

## Critérios de aceitação
- [ ] Cada item tem prova anexada ou está marcado como não verificado.
- [ ] Notas de versão listam alterações, limitações e migração necessária.
- [ ] O plano de reversão foi executado num ambiente de teste.

## Validação
Faz uma segunda passagem pela checklist como se não conhecesses o trabalho. Se um item não tiver prova, falha.

## Exemplo de entrada (ilustrativo)
Release com migração de dados e nova sessão.

## Exemplo de saída (ilustrativo)
Checklist com 7 provas, notas de versão em três secções e um ensaio de reversão cronometrado. Os exemplos são ilustrativos.`,
    skills: [
      { name: "Verification Before Completion", note: "evidência antes de afirmações" },
      { name: "Security Review", note: "segredos e permissões" },
    ],
    tools: [
      { slug: "github", name: "GitHub" },
      { slug: "sentry", name: "Sentry" },
    ],
    tested: false,
  },
  {
    slug: "auditoria-bundle-performance",
    title: "Auditar o bundle e o carregamento com números",
    category: "quality",
    summary: "Separar o que atrasa a primeira vista do que atrasa a interação, e provar o ganho com medições repetidas.",
    goal: "Reduzir o peso enviado ao browser sem degradar funcionalidade nem acessibilidade.",
    when: "Quando o TBT subiu, a primeira vista demora ou uma dependência nova entrou no projeto.",
    output: "Mapa do bundle, gargalos priorizados, alterações medidas e comparação antes/depois.",
    level: "avançado",
    compat: ["any"],
    variables: [
      { key: "projeto", label: "Projeto", placeholder: "ex.: Norte Studio", defaultValue: "o meu projeto" },
      { key: "stack", label: "Stack", placeholder: "ex.: Next.js 16, Tailwind", defaultValue: "Next.js e Tailwind" },
      { key: "pagina", label: "Página", placeholder: "/, /library", defaultValue: "/library" },
      { key: "metrica", label: "Métrica", placeholder: "LCP, INP, TBT, CLS", options: ["LCP", "INP", "TBT", "CLS"], defaultValue: "TBT" },
      { key: "orcamento", label: "Orçamento", placeholder: "ex.: 200 ms de TBT em mobile", defaultValue: "200 ms de TBT em mobile simulado" },
      { key: "aparelho", label: "Ambiente de medição", placeholder: "CPU 4×, rede lenta", defaultValue: "CPU 4× e rede lenta, cinco execuções" },
      { key: "restricoes", label: "Restrições", placeholder: "Sem remover funcionalidades", defaultValue: "sem remover funcionalidades nem mudar o comportamento visível" },
    ],
    template: `# Auditoria de bundle — {{projeto}}

## Contexto
{{projeto}} ({{stack}}), página {{pagina}}. Métrica alvo: {{metrica}}.

## Objetivo
Cumprir {{orcamento}}, medido em {{aparelho}}, sem quebrar o que existe.

## Restrições
- {{restricoes}}
- Sem otimizações sem medição; sem trocar bibliotecas por intuição.
- Mantém acessibilidade e navegação por teclado intactas.

## Método
1. Baseline: cinco execuções, mediana e pior caso. Regista a versão do build.
2. Mapa do bundle: maiores chunks, duplicações, dependências transitivas, código só de servidor no cliente.
3. Prioriza por impacto na métrica, não por tamanho bruto.
4. Uma alteração de cada vez: divisão de código, importação dinâmica, substituição de dependência pesada, adiamento de trabalho não crítico.
5. Mede novamente com o mesmo ambiente e compara.

## Critérios de aceitação
- [ ] Tabela antes/depois com mediana e pior caso.
- [ ] Nenhuma regressão de CLS ou de acessibilidade.
- [ ] Cada dependência removida tem justificação e alternativa.
- [ ] O ganho é reproduzível numa segunda execução.

## Validação
Corre a mesma ferramenta, no mesmo ambiente, duas vezes. Se os números divergirem mais de 10%, investiga antes de concluir.

## Exemplo de entrada (ilustrativo)
Página de biblioteca com 700 KB de JavaScript e TBT de 140 ms.

## Exemplo de saída (ilustrativo)
Dois chunks adiados, uma dependência substituída e TBT mediano de 95 ms em cinco execuções. Os exemplos são ilustrativos.`,
    skills: [
      { name: "React Best Practices", note: "custos de render e divisão" },
      { name: "Optimize Web Animations", note: "trabalho no compositor" },
    ],
    tools: [
      { slug: "lighthouse", name: "Lighthouse" },
      { slug: "chrome-devtools", name: "Chrome DevTools" },
    ],
    tested: false,
  },
  ...PROMPTS_038,
  ...SECURITY_PROMPTS,
];

export const PROMPT_BY_SLUG = new Map(PROMPTS.map((prompt) => [prompt.slug, prompt]));

export const PROMPT_COMPAT_LABELS: Record<PromptCompat, string> = {
  "claude-code": "Claude Code",
  codex: "Codex",
  cursor: "Cursor",
  opencode: "OpenCode",
  any: "Qualquer agente",
};

export function fillPrompt(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => values[key]?.trim() || `{{${key}}}`);
}
