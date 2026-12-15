import type { Prompt } from "@/lib/prompts";

/**
 * 0.38 premium prompts.
 *
 * Each prompt states context, objective, variables, restrictions, an execution
 * strategy, acceptance criteria, a validation path and an illustrative example.
 * `tested: false` is deliberate: the prompts were edited and checked for
 * structure, but no model output was compiled in this phase.
 */
export const PROMPTS_038: Prompt[] = [
  {
    slug: "desktop-apple-liquid-glass",
    title: "Aplicação desktop com estética Apple e Liquid Glass",
    category: "desktop",
    summary:
      "Planeia uma aplicação desktop nativa ou híbrida com janelas, atalhos, materiais translúcidos e acessibilidade desde o primeiro ecrã.",
    goal: "Entregar uma aplicação desktop funcional cuja superfície pareça um sistema, não uma página web numa moldura.",
    when: "Quando precisas de uma aplicação de desktop com identidade própria e materiais profundos.",
    output: "Plano de arquitetura, componentes de shell, tokens de material, atalhos, estados e testes.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      { key: "projeto", label: "Projeto", placeholder: "ex.: Atlas", defaultValue: "o meu projeto" },
      { key: "stack", label: "Stack desktop", placeholder: "Tauri, Electron, .NET MAUI…", defaultValue: "Tauri com React e TypeScript" },
      { key: "publico", label: "Público", placeholder: "Quem usa e em que contexto", defaultValue: "profissionais que trabalham o dia inteiro na aplicação" },
      { key: "funcao", label: "Função principal", placeholder: "A tarefa central da aplicação", defaultValue: "organizar e pesquisar um arquivo local" },
      { key: "restricoes", label: "Restrições", placeholder: "Plataformas, offline, acessibilidade", defaultValue: "Windows e macOS, funcionamento offline, sem telemetria" },
    ],
    template: `# Aplicação desktop — {{projeto}}

## Contexto
{{projeto}} é uma aplicação desktop para {{publico}}. A stack é {{stack}} e a função central é {{funcao}}.

## Objetivo
Uma aplicação que se comporta como software de sistema: janela própria, atalhos reais, materiais com função e estados claros. Liquid Glass é uma camada de hierarquia, não um filtro aplicado a tudo.

## Restrições
- {{restricoes}}
- Sem dados inventados, sem telemetria escondida e sem pedir permissões que a função não usa.
- O tema claro e o escuro partilham a mesma estrutura; o material muda, o layout não.
- Nenhum blur animado em simultâneo com scroll; o compositor tem de respirar.

## Estratégia
1. Define o shell: barra de título, navegação lateral, área de conteúdo e painel de detalhe.
2. Escolhe três superfícies no máximo: fundo, cartão e material flutuante. Um acento por vista.
3. Implementa atalhos com uma tabela única e um teste de teclado por atalho.
4. Para cada material, define fallback opaco quando transparency ou reduced-motion estão ativos.
5. Mede o arranque, a memória e o tempo até à primeira interação útil.

## Critérios de aceitação
- [ ] A janela abre com foco no conteúdo, não num logotipo.
- [ ] Todos os atalhos aparecem num menu e funcionam sem rato.
- [ ] Contraste AA em texto corrente nos dois temas.
- [ ] O material desliga com transparência reduzida e não muda o layout.
- [ ] Os dados ficam locais e o utilizador consegue exportar e apagar tudo.

## Validação
Testa com teclado apenas, com leitor de ecrã e com a janela a 50% e a 100%. Mede o arranque três vezes e compara. Se um material não tiver uma função, remove-o.

## Exemplo de entrada (ilustrativo)
Aplicação de notas com pesquisa local e Liquid Glass na barra lateral.

## Exemplo de saída (ilustrativo)
Shell com três superfícies, 14 atalhos documentados, fallback opaco e medições de arranque antes/depois. O exemplo é ilustrativo.`,
    skills: [
      { name: "Apple Design Principles", note: "clareza, contenção e materiais com função" },
      { name: "Electron Best Practices", note: "limites entre processos e ciclo de vida" },
    ],
    tools: [
      { slug: "tauri", name: "Tauri" },
      { slug: "playwright", name: "Playwright" },
    ],
    tested: false,
  },
  {
    slug: "jogo-3d-ferramentas-gratuitas",
    title: "Jogo 3D com ferramentas gratuitas",
    category: "games",
    summary:
      "Um plano completo para prototipar, produzir e testar um jogo 3D sem licenças pagas, com assets cuja licença foi confirmada.",
    goal: "Chegar a um vertical slice jogável com ferramentas gratuitas e sem dívida de licenças.",
    when: "Quando queres validar uma ideia de jogo 3D antes de investir em arte ou serviços.",
    output: "Loop de jogo, lista de ferramentas, pipeline de assets, build e testes de desempenho.",
    level: "intermédio",
    compat: ["any"],
    variables: [
      { key: "projeto", label: "Nome do jogo", placeholder: "ex.: Orbital", defaultValue: "o meu jogo" },
      { key: "genero", label: "Género", placeholder: "Exploração, puzzle, ação…", defaultValue: "exploração em primeira pessoa" },
      { key: "motor", label: "Motor", placeholder: "Godot, Unity, three.js…", defaultValue: "Godot 4" },
      { key: "plataforma", label: "Plataforma alvo", placeholder: "Desktop, web, mobile", defaultValue: "desktop" },
      { key: "restricoes", label: "Restrições", placeholder: "Sem orçamento, equipa pequena", defaultValue: "sem assets pagos e sem serviços com subscrição" },
    ],
    template: `# Jogo 3D — {{projeto}}

## Contexto
{{projeto}} é um jogo de {{genero}} em {{motor}}, para {{plataforma}}.

## Objetivo
Um vertical slice de 10 a 15 minutos que prove o loop principal, com ferramentas gratuitas e licenças verificadas.

## Restrições
- {{restricoes}}
- Cada asset declara autor, licença e link. Sem licença confirmada, não entra.
- Sem prometer multijogador, loja ou consola nesta fase.
- O jogo tem de correr a 60 fps no hardware alvo ou degradar qualidade de forma explícita.

## Estratégia
1. Escreve o loop em cinco verbos: mover, observar, escolher, transformar, terminar.
2. Constrói uma cena cinzenta com a geometria mínima e joga-a antes de qualquer textura.
3. Define o pipeline de assets: modelação, rig, textura, importação e orçamento de polígonos.
4. Adiciona UI apenas para o que o jogador não consegue inferir do mundo.
5. Mede frame time, memória e tempo de carregamento em três máquinas ou perfis.

## Critérios de aceitação
- [ ] O loop completa-se sem texto de ajuda externo.
- [ ] Todos os assets têm licença e autor registados.
- [ ] O jogo pausa corretamente e guarda o progresso local.
- [ ] Controlos por teclado e comando; remapeamento disponível.
- [ ] Build reproduzível a partir de uma tag.

## Validação
Joga o slice com alguém que não conhece o projeto. Observa onde pára e porquê. Corrige o loop antes de adicionar conteúdo.

## Exemplo de entrada (ilustrativo)
Exploração de uma estação abandonada com cinco salas.

## Exemplo de saída (ilustrativo)
Slice com cinco salas, assets CC0, build de 420 MB e 58–60 fps no perfil mínimo. O exemplo é ilustrativo.`,
    skills: [
      { name: "Godot", note: "cenas, nós e scripts" },
      { name: "Blender", note: "modelação e exportação" },
    ],
    tools: [
      { slug: "godot", name: "Godot" },
      { slug: "blender", name: "Blender" },
    ],
    tested: false,
  },
  {
    slug: "saas-custos-iniciais-reduzidos",
    title: "SaaS completo com custos iniciais reduzidos",
    category: "fullstack",
    summary:
      "Arquitetura, autenticação, faturação, limites e operação de um SaaS que começa pequeno sem esconder o custo real.",
    goal: "Lançar um SaaS com custo previsível e um caminho claro para escalar.",
    when: "Quando tens uma função de produto validada e precisas de a transformar num serviço.",
    output: "Arquitetura, modelo de dados, planos, limites, observabilidade e orçamento mensal.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      { key: "projeto", label: "Produto", placeholder: "ex.: Relatório", defaultValue: "o meu SaaS" },
      { key: "stack", label: "Stack", placeholder: "Next.js, Postgres, Stripe…", defaultValue: "Next.js, Postgres e Stripe" },
      { key: "publico", label: "Cliente", placeholder: "Quem paga e porquê", defaultValue: "equipas pequenas que precisam de relatórios recorrentes" },
      { key: "orcamento", label: "Orçamento mensal", placeholder: "Quanto podes gastar no início", defaultValue: "30 euros por mês" },
      { key: "restricoes", label: "Restrições", placeholder: "Região, privacidade, equipa", defaultValue: "dados na UE e uma pessoa a operar" },
    ],
    template: `# SaaS — {{projeto}}

## Contexto
{{projeto}} serve {{publico}}. A stack é {{stack}} e o orçamento inicial é {{orcamento}}.

## Objetivo
Um serviço com uma função principal, cobrança clara e operação simples, sem construir uma plataforma inteira antes do primeiro cliente.

## Restrições
- {{restricoes}}
- Preço e limites são hipóteses a validar; não inventes receita, mercado ou conversão.
- Nenhum segredo no cliente. Nenhum painel de administração sem autenticação e registo de ações.
- O custo de cada plano tem de caber no preço com margem explícita.

## Estratégia
1. Modela o cliente, a conta, o recurso principal e os eventos de uso.
2. Define três limites: armazenamento, execuções e membros. Aplica-os no servidor.
3. Implementa autenticação, convite, mudança de plano e cancelamento.
4. Adiciona idempotência à cobrança e um registo de eventos auditável.
5. Mede custo por conta e por execução; define alertas de abuso.

## Critérios de aceitação
- [ ] Um novo cliente consegue pagar, usar e cancelar sem intervenção manual.
- [ ] Os limites são aplicados no servidor e explicados na UI.
- [ ] O utilizador exporta e apaga os seus dados.
- [ ] Existe um plano de falha para o fornecedor de pagamentos.
- [ ] O orçamento mensal tem uma tabela de custos por serviço.

## Validação
Faz um teste de ponta a ponta com um cartão de teste e outro com falha de cobrança. Confirma que o acesso e os dados ficam no estado correto.

## Exemplo de entrada (ilustrativo)
Relatórios semanais por email para equipas de cinco pessoas.

## Exemplo de saída (ilustrativo)
Três planos com limites, custo estimado de 18 euros por mês e um teste de cancelamento. O exemplo é ilustrativo.`,
    skills: [
      { name: "Security Review", note: "limites, segredos e autorização" },
      { name: "Verification Before Completion", note: "provas antes de afirmar" },
    ],
    tools: [
      { slug: "stripe", name: "Stripe" },
      { slug: "supabase", name: "Supabase" },
    ],
    tested: false,
  },
  {
    slug: "aplicacao-ia-sem-cartao",
    title: "Aplicação de IA sem cartão bancário",
    category: "agents",
    summary:
      "Escolhe modelos e serviços com nível gratuito real, protege a chave no servidor e define o que acontece quando a quota acaba.",
    goal: "Lançar uma função de IA útil sem cobrança inicial e sem prometer quota ilimitada.",
    when: "Quando queres validar uma aplicação de IA antes de assumir custos.",
    output: "Escolha de modelo, arquitetura de chaves, limites, fallback, avaliação e custos.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      { key: "projeto", label: "Aplicação", placeholder: "ex.: Resumos", defaultValue: "a minha aplicação de IA" },
      { key: "funcao", label: "Função de IA", placeholder: "Resumir, classificar, gerar…", defaultValue: "resumir documentos curtos" },
      { key: "stack", label: "Stack", placeholder: "Next.js, Python, workers", defaultValue: "Next.js e TypeScript" },
      { key: "limite", label: "Limite gratuito", placeholder: "Pedidos por dia e por utilizador", defaultValue: "20 pedidos por dia por utilizador" },
      { key: "restricoes", label: "Restrições", placeholder: "Sem cartão, dados sensíveis", defaultValue: "sem cartão e sem enviar dados pessoais ao modelo" },
    ],
    template: `# Aplicação de IA — {{projeto}}

## Contexto
{{projeto}} usa IA para {{funcao}}, com {{stack}} e um limite de {{limite}}.

## Objetivo
Uma função de IA fiável com nível gratuito, chave protegida no servidor e comportamento honesto quando a quota termina.

## Restrições
- {{restricoes}}
- A chave vive apenas em variáveis de ambiente do servidor; nunca no bundle nem no repositório.
- Não prometas qualidade, latência ou quota que não mediste.
- O utilizador sabe quando a resposta é gerada por um modelo e o que acontece aos dados.

## Estratégia
1. Define a entrada, a saída e o critério de sucesso antes de escolher o modelo.
2. Cria um adaptador de modelo com timeout, retry limitado e erro tipado.
3. Limita pedidos por utilizador e por IP no servidor; regista apenas metadados.
4. Define um fallback determinístico quando a quota falha.
5. Avalia com um conjunto fixo de entradas, incluindo casos vazios e ambíguos.

## Critérios de aceitação
- [ ] A chave não aparece em nenhum ficheiro do cliente.
- [ ] Um pedido acima do limite recebe uma mensagem clara, sem chamar o modelo.
- [ ] O fallback devolve algo útil e identificado como não gerado.
- [ ] A avaliação fica guardada com data e modelo usados.
- [ ] Existe um botão para apagar o histórico local.

## Validação
Testa com a quota disponível, com quota esgotada e com o fornecedor em erro. Confirma que a UI distingue os três estados.

## Exemplo de entrada (ilustrativo)
Resumo de notas até 2 000 palavras, 20 pedidos por dia.

## Exemplo de saída (ilustrativo)
Adaptador com timeout de 20 s, fallback extractivo e avaliação de 24 casos. O exemplo é ilustrativo.`,
    skills: [
      { name: "Security Review", note: "segredos, limites e dados" },
      { name: "Evaluation", note: "conjunto fixo e critérios" },
    ],
    tools: [
      { slug: "groq", name: "Groq" },
      { slug: "ollama", name: "Ollama" },
    ],
    tested: false,
  },
  {
    slug: "editor-video-por-codigo",
    title: "Editor de vídeo construído por código",
    category: "video",
    summary:
      "Timeline, preview, composição e exportação de vídeo com parâmetros reais, sem inventar codecs ou limites.",
    goal: "Construir um editor que permita compor, pré-visualizar e exportar um clipe curto de forma reproduzível.",
    when: "Quando precisas de vídeo gerado por código ou de uma timeline programável.",
    output: "Modelo de projeto, preview, render, exportação e testes de ficheiro.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      { key: "projeto", label: "Editor", placeholder: "ex.: Reel", defaultValue: "o meu editor" },
      { key: "stack", label: "Stack", placeholder: "Remotion, Canvas, ffmpeg…", defaultValue: "Remotion e TypeScript" },
      { key: "formato", label: "Formato", placeholder: "16:9, 9:16, duração", defaultValue: "16:9, 15 segundos, 30 fps" },
      { key: "conteudo", label: "Conteúdo", placeholder: "Texto, imagens, áudio", defaultValue: "título, três cartões e uma faixa de áudio" },
    ],
    template: `# Editor de vídeo — {{projeto}}

## Contexto
{{projeto}} usa {{stack}} para compor {{conteudo}} em {{formato}}.

## Objetivo
Uma timeline com preview fiel e exportação reproduzível, onde cada parâmetro do projeto aparece no ficheiro final.

## Restrições
- Sem codecs ou limites inventados; usa apenas o que a ferramenta documenta.
- A preview e a exportação partilham o mesmo modelo de projeto.
- O utilizador vê a duração, a resolução e o fps antes de exportar.
- Nenhum ficheiro temporário fica no projeto depois do render.

## Estratégia
1. Define o modelo: cenas, camadas, duração, transições e texto.
2. Implementa uma cena de cada vez e confirma o frame num tempo fixo.
3. Cria preview com seek determinístico; nada depende de wall clock.
4. Exporta e valida o ficheiro: assinatura, duração, resolução e fps.
5. Compara frames em 0%, 50% e 100% da duração.

## Critérios de aceitação
- [ ] O mesmo projeto produz o mesmo frame no mesmo tempo.
- [ ] A exportação tem a duração e a resolução declaradas.
- [ ] Texto e legendas são legíveis no tamanho final.
- [ ] Áudio e vídeo começam sincronizados.
- [ ] Existe um teste que lê o ficheiro exportado.

## Validação
Exporta três vezes e compara tamanho, duração e frames. Se os números mudarem, investiga antes de publicar.

## Exemplo de entrada (ilustrativo)
Intro de 15 s com título, três cartões e música.

## Exemplo de saída (ilustrativo)
MP4 de 15,0 s, 1920×1080, 30 fps, com três frames comparados. O exemplo é ilustrativo.`,
    skills: [
      { name: "Remotion", note: "composições e render" },
      { name: "FFmpeg", note: "validação do ficheiro" },
    ],
    tools: [
      { slug: "remotion", name: "Remotion" },
      { slug: "ffmpeg", name: "FFmpeg" },
    ],
    tested: false,
  },
  {
    slug: "portfolio-primeiro-emprego",
    title: "Portfólio para o primeiro emprego",
    category: "design",
    summary:
      "Três projetos com problema, decisão e resultado, apresentados num site rápido que um recrutador consegue ler em dois minutos.",
    goal: "Conseguir uma entrevista com provas de trabalho, não com uma galeria de ecrãs.",
    when: "Quando estás a entrar no mercado e precisas de mostrar processo e comunicação.",
    output: "Estrutura, seleção de projetos, estudos de caso, site e checklist de candidatura.",
    level: "iniciante",
    compat: ["any"],
    variables: [
      { key: "projeto", label: "Nome", placeholder: "Como assinas", defaultValue: "o meu portfólio" },
      { key: "area", label: "Área", placeholder: "Frontend, design, dados…", defaultValue: "desenvolvimento frontend" },
      { key: "publico", label: "Quem contrata", placeholder: "Empresas e equipas alvo", defaultValue: "equipas de produto pequenas" },
      { key: "provas", label: "Projetos reais", placeholder: "O que fizeste e podes mostrar", defaultValue: "dois projetos pessoais e um trabalho de equipa" },
    ],
    template: `# Portfólio — {{projeto}}

## Contexto
{{projeto}} apresenta trabalho de {{area}} a {{publico}}. As provas disponíveis são {{provas}}.

## Objetivo
Um site curto que responda em dois minutos: quem és, o que sabes fazer, que problema resolveste e como posso contactar-te.

## Restrições
- Sem resultados inventados, métricas fictícias ou empresas que não autorizaram o uso do nome.
- Cada projeto declara o teu papel, o contexto e o que ficou por fazer.
- O site carrega em menos de 2 s numa ligação móvel razoável.
- O currículo em PDF e o site dizem a mesma coisa.

## Estratégia
1. Escolhe três projetos: um técnico, um de produto e um de colaboração.
2. Para cada um, escreve problema, decisão, prova e lição em quatro blocos.
3. Mostra uma imagem ou demo real; se não houver, explica o protótipo.
4. Cria uma página inicial com uma frase concreta, não “apaixonado por tecnologia”.
5. Adiciona contacto direto e uma versão imprimível.

## Critérios de aceitação
- [ ] Um recrutador encontra o CV, o email e dois projetos no primeiro ecrã.
- [ ] Cada estudo de caso tem uma decisão técnica ou de design justificada.
- [ ] Sem overflow a 320 px e contraste AA.
- [ ] Todas as imagens têm alt e dimensões.
- [ ] Nenhum link quebrado na candidatura.

## Validação
Pede a duas pessoas para descreverem o teu perfil depois de 90 segundos no site. Se não coincidir com o que queres, corrige a mensagem.

## Exemplo de entrada (ilustrativo)
Dois projetos pessoais e um trabalho de equipa.

## Exemplo de saída (ilustrativo)
Três estudos de caso com quatro blocos, site de 38 KB e teste móvel. O exemplo é ilustrativo.`,
    skills: [
      { name: "Impeccable", note: "hierarquia, tipografia e contenção" },
      { name: "Apple Design Principles", note: "clareza e progressão" },
    ],
    tools: [
      { slug: "next-js", name: "Next.js" },
      { slug: "figma", name: "Figma" },
    ],
    tested: false,
  },
  {
    slug: "shader-procedural-threejs",
    title: "Shader procedural com three.js",
    category: "design",
    summary:
      "Um shader original com uniforms, fallback, controlos reais e medição de desempenho, sem copiar Shadertoy.",
    goal: "Criar um material ou fundo procedural que explique a técnica e degrade com dignidade.",
    when: "Quando precisas de um efeito visual próprio para um hero, um objeto ou uma cena 3D.",
    output: "Shader, uniforms, controlos, fallback estático, presets e medições.",
    level: "avançado",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      { key: "projeto", label: "Projeto", placeholder: "ex.: Nexus", defaultValue: "a minha cena" },
      { key: "efeito", label: "Efeito", placeholder: "Fluido, dispersão, terreno…", defaultValue: "um campo de fluido com dispersão de cor" },
      { key: "stack", label: "Stack", placeholder: "three.js, React Three Fiber…", defaultValue: "three.js e React" },
      { key: "alvo", label: "Alvo", placeholder: "GPU e resolução mínima", defaultValue: "portáteis de gama média a 1440×900" },
    ],
    template: `# Shader procedural — {{projeto}}

## Contexto
{{projeto}} precisa de {{efeito}} com {{stack}}, em {{alvo}}.

## Objetivo
Um shader original, legível e controlável, com fallback e uma explicação honesta do custo.

## Restrições
- Não copies código de Shadertoy ou de um tutorial sem licença compatível; implementa a técnica.
- DPR limitado a 2 e uma única cena WebGL.
- Com WebGL indisponível ou movimento reduzido, existe um fallback estático.
- Cada uniform corresponde a um controlo visível; não inventes parâmetros.

## Estratégia
1. Escreve a matemática em papel: espaço, normal, tempo, ruído e cor.
2. Implementa um fragment shader mínimo e valida com uma cor constante.
3. Adiciona um parâmetro de cada vez e observa o resultado.
4. Mede frame time em três resoluções e define o limite de qualidade.
5. Expõe presets que mudam uniforms reais e exporta o snippet.

## Critérios de aceitação
- [ ] O shader compila em WebGL 1 e 2, ou declara o requisito.
- [ ] O fallback é visível e não parece um erro.
- [ ] Pausa fora do ecrã e com a aba oculta.
- [ ] Os presets mudam apenas uniforms existentes.
- [ ] A página explica a técnica em linguagem simples.

## Validação
Compara frames em três tempos e três presets. Mede com o GPU profiler ou com frame time, não por impressão.

## Exemplo de entrada (ilustrativo)
Campo de fluido com dispersão verde e azul.

## Exemplo de saída (ilustrativo)
Shader com 6 uniforms, 14,8 ms por frame a 1440×900 e fallback estático. O exemplo é ilustrativo.`,
    skills: [
      { name: "Three.js", note: "materiais, uniforms e ciclo de render" },
      { name: "Optimize Web Animations", note: "custo no compositor" },
    ],
    tools: [
      { slug: "three-js", name: "three.js" },
      { slug: "shadertoy", name: "Shadertoy" },
    ],
    tested: false,
  },
  {
    slug: "refactor-com-provas",
    title: "Refactor seguro com provas",
    category: "quality",
    summary:
      "Um refactor por passos pequenos, com testes que falham antes, comportamento preservado e um diff que se revê.",
    goal: "Melhorar a estrutura sem alterar o comportamento observável.",
    when: "Quando o código funciona mas está difícil de mudar, testar ou explicar.",
    output: "Mapa de dependências, testes de caracterização, série de commits e relatório de regressão.",
    level: "intermédio",
    compat: ["claude-code", "codex", "cursor", "opencode"],
    variables: [
      { key: "projeto", label: "Projeto", placeholder: "ex.: API", defaultValue: "o meu projeto" },
      { key: "modulo", label: "Módulo", placeholder: "Ficheiro ou área", defaultValue: "o módulo de autenticação" },
      { key: "problema", label: "Problema", placeholder: "Duplicação, acoplamento, medo de mudar", defaultValue: "lógica duplicada e testes frágeis" },
      { key: "stack", label: "Stack de testes", placeholder: "Vitest, Playwright, pytest…", defaultValue: "Vitest e Playwright" },
    ],
    template: `# Refactor — {{projeto}}

## Contexto
{{projeto}} precisa de rever {{modulo}}. O problema é {{problema}} e os testes usam {{stack}}.

## Objetivo
Reduzir complexidade sem mudar contratos públicos nem comportamento observável.

## Restrições
- Sem alterar APIs públicas nesta fase.
- Sem desativar testes, regras ou avisos para ficar verde.
- Cada commit compila e passa os testes existentes.
- O diff tem de ser revisto por uma pessoa.

## Estratégia
1. Escreve testes de caracterização para os caminhos que vais tocar.
2. Faz um mapa de dependências e identifica o limite que queres criar.
3. Move uma responsabilidade por commit, com rename e teste na mesma alteração.
4. Corre os testes depois de cada passo, não só no fim.
5. Remove código morto apenas quando não tem chamadas nem testes.

## Critérios de aceitação
- [ ] Os testes novos falham se o comportamento mudar.
- [ ] Nenhuma API pública mudou sem nota de migração.
- [ ] O número de testes aumentou e nenhum foi ignorado.
- [ ] O diff final é menor do que a soma dos commits intermédios, ou está justificado.
- [ ] Existe uma medição simples de complexidade antes/depois.

## Validação
Faz uma revisão como se não conhecesses o código. Se não conseguires explicar um módulo em duas frases, o refactor não terminou.

## Exemplo de entrada (ilustrativo)
Módulo de autenticação com três cópias da validação de sessão.

## Exemplo de saída (ilustrativo)
Cinco commits, uma função partilhada, 12 testes novos e zero alterações de contrato. O exemplo é ilustrativo.`,
    skills: [
      { name: "Code Simplification", note: "clareza sem mudar comportamento" },
      { name: "Test-Driven Development", note: "teste antes da alteração" },
    ],
    tools: [
      { slug: "vitest", name: "Vitest" },
      { slug: "playwright", name: "Playwright" },
    ],
    tested: false,
  },
  {
    slug: "release-acessivel-verificada",
    title: "Release acessível e verificada",
    category: "quality",
    summary:
      "Uma checklist de release com provas de acessibilidade, desempenho, segurança e reversão, sem “done” sem evidência.",
    goal: "Publicar uma versão que se sabe o que contém, o que foi testado e como se reverte.",
    when: "Antes de uma release com alterações de interface, dados ou infraestrutura.",
    output: "Checklist com provas, notas de versão, plano de reversão e relatório de riscos.",
    level: "avançado",
    compat: ["any"],
    variables: [
      { key: "projeto", label: "Projeto", placeholder: "ex.: DevDocX", defaultValue: "o meu projeto" },
      { key: "versao", label: "Versão", placeholder: "ex.: 0.38", defaultValue: "a próxima versão" },
      { key: "ambito", label: "Âmbito", placeholder: "O que muda", defaultValue: "novas páginas, dados e desempenho" },
      { key: "ambiente", label: "Ambiente", placeholder: "Onde foi testado", defaultValue: "produção local e Chromium, Firefox e WebKit" },
      { key: "rollback", label: "Reversão", placeholder: "Como voltar atrás", defaultValue: "reverter o commit e restaurar a base de dados anterior" },
    ],
    template: `# Release — {{projeto}} {{versao}}

## Contexto
{{projeto}} {{versao}} muda {{ambito}}. A validação correu em {{ambiente}}.

## Objetivo
Uma release com provas suficientes para outra pessoa confiar no que foi publicado.

## Restrições
- Sem afirmações sem prova. “Funciona” exige um teste ou uma observação descrita.
- Métricas sem medição ficam “não medidas”.
- Segredos, dados pessoais e links privados ficam fora das notas.
- A reversão é ensaiada, não apenas escrita: {{rollback}}.

## Estratégia
1. Congela o âmbito e lista os riscos por probabilidade e impacto.
2. Corre typecheck, lint, testes, build e os browsers suportados.
3. Verifica acessibilidade, desempenho, i18n e links externos.
4. Escreve notas com alterações, limitações e migração.
5. Ensina a reversão num ambiente de teste e mede o tempo.

## Critérios de aceitação
- [ ] Cada item da checklist tem comando, resultado ou captura.
- [ ] As limitações conhecidas estão nas notas.
- [ ] A reversão foi executada e o tempo registado.
- [ ] Nenhum segredo aparece em artefactos.
- [ ] O preview corresponde ao commit etiquetado.

## Validação
Pede a outra pessoa para seguir as notas sem ajuda. Se falhar, a documentação ainda não está pronta.

## Exemplo de entrada (ilustrativo)
Release com novas rotas e migração de dados.

## Exemplo de saída (ilustrativo)
Checklist com 18 provas, reversão em 4 minutos e notas com três limitações. O exemplo é ilustrativo.`,
    skills: [
      { name: "Verification Before Completion", note: "evidência antes de afirmar" },
      { name: "Security Review", note: "segredos, permissões e dependências" },
    ],
    tools: [
      { slug: "playwright", name: "Playwright" },
      { slug: "lighthouse", name: "Lighthouse" },
    ],
    tested: false,
  },
];
