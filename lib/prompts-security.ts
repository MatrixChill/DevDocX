import type { Prompt } from "@/lib/prompts";

const VARS = [
  { key: "projeto", label: "Projeto ou sistema", placeholder: "ex.: API de faturação", defaultValue: "o meu projeto" },
  { key: "stack", label: "Stack e versões", placeholder: "ex.: Next.js 16, PostgreSQL 17, Node 22", defaultValue: "a stack documentada no repositório" },
  { key: "objetivo", label: "Resultado pretendido", placeholder: "O que deve estar verificado no fim", defaultValue: "reduzir risco com evidência e sem quebrar o produto" },
  { key: "ambito", label: "Âmbito autorizado", placeholder: "Repositório, ambiente ou laboratório e limites", defaultValue: "apenas o repositório local e dados sintéticos" },
  { key: "restricoes", label: "Restrições", placeholder: "O que não tocar, prazo, compliance", defaultValue: "sem alterar produção, sem expor segredos e sem novas dependências pagas" },
];

function prompt(
  slug: string,
  title: string,
  summary: string,
  goal: string,
  when: string,
  output: string,
  template: string,
  level: Prompt["level"] = "intermédio",
): Prompt {
  return {
    slug,
    title,
    category: "security",
    summary,
    goal,
    when,
    output,
    level,
    compat: ["any"],
    variables: VARS,
    template,
    skills: [],
    tools: [],
    tested: false,
  };
}

export const SECURITY_PROMPTS: Prompt[] = [
  prompt(
    "auditoria-defensiva-codigo",
    "Auditoria defensiva de código",
    "Revê um repositório autorizado, encontra riscos concretos e propõe correções pequenas com testes.",
    "Produzir uma auditoria defensiva priorizada, baseada em evidência do código, sem reescrever a aplicação.",
    "Antes de uma revisão de segurança, de um lançamento ou de uma alteração sensível.",
    "Uma lista priorizada de achados, diffs mínimos e verificações executadas.",
    `# Auditoria defensiva — {{projeto}}

## Objetivo
Analisa {{projeto}} para {{objetivo}}. Procura falhas reais no código e na configuração, não uma lista genérica de boas práticas.

## Contexto e âmbito
Stack: {{stack}}. Âmbito autorizado: {{ambito}}. Se o âmbito não estiver claro, para e pede confirmação.

## Requisitos
1. Lê a estrutura, o modelo de dados, a autenticação e os pontos de entrada antes de propor alterações.
2. Classifica cada achado por impacto, probabilidade, evidência e facilidade de correção.
3. Distingue confirmado de suspeita; não apresentes uma hipótese como vulnerabilidade provada.
4. Propõe a correção mínima e um teste que falharia antes e passa depois.
5. Verifica validação de entrada, autorização por recurso, segredos, dependências e exposição de erros.

## Restrições
{{restricoes}}. Não executes ferramentas ofensivas contra sistemas externos, não uses dados reais e não alteres produção. Não silencies achados para fazer o relatório parecer limpo.

## Critérios de aceitação
- Cada achado tem ficheiro, linha ou configuração, impacto e correção proposta.
- As correções preservam contratos públicos e não introduzem dependências sem justificação.
- Os testes cobrem o caso negativo relevante, não apenas o caminho feliz.
- O relatório separa factos, inferências e trabalho futuro.

## Verificações
Executa typecheck, lint e os testes afetados. Se possível, reproduz o problema num teste local antes de corrigir. Indica o que não conseguiste verificar.

## Entregáveis
Relatório curto, diffs, comandos executados e lista de riscos residuais.`,
  ),
  prompt(
    "revisao-seguranca-apis",
    "Revisão de segurança de APIs",
    "Audita contratos, autenticação, autorização, limites e erros de uma API autorizada.",
    "Encontrar falhas de API que afetem confidencialidade, integridade ou disponibilidade, com correções verificáveis.",
    "Antes de expor uma API, ao rever um endpoint ou após uma alteração de permissões.",
    "Um relatório de API com pedidos de teste, achados e correções.",
    `# Revisão de segurança de API — {{projeto}}

## Objetivo
Revê {{projeto}} para {{objetivo}}. Assume que o cliente é hostil e que cada endpoint precisa de autenticação e autorização próprias.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Usa apenas contas e dados sintéticos fornecidos para o teste.

## Requisitos
1. Inventaria endpoints, métodos, papéis e dados devolvidos.
2. Verifica autenticação, autorização por objeto, validação de schema, limites de taxa e idempotência.
3. Revê exposição de erros, CORS, cabeçalhos, paginação, uploads e webhooks.
4. Testa acesso horizontal e vertical com duas contas fictícias.
5. Propõe correções no servidor; nunca confies em validação apenas no cliente.

## Restrições
{{restricoes}}. Não faças fuzzing agressivo, não testes terceiros e não publiques dados de teste. Não uses credenciais reais.

## Critérios de aceitação
- Cada endpoint sensível tem uma decisão de autorização explícita.
- Um pedido de outra conta devolve 403/404 sem revelar dados.
- Entradas inválidas falham com erro seguro e sem stack trace.
- Os limites e o custo de abuso estão declarados.

## Verificações
Corre testes de contrato e integração; inclui casos sem token, token expirado, papel errado e objeto de outro utilizador. Regista os comandos e os resultados.

## Entregáveis
Matriz de endpoints e papéis, achados priorizados, diffs e testes.`,
  ),
  prompt(
    "threat-modeling",
    "Threat modeling de uma funcionalidade",
    "Constrói um modelo de ameaças proporcional, com ativos, fronteiras, cenários e controlos.",
    "Identificar riscos antes de implementar e escolher controlos proporcionais ao impacto.",
    "No início de uma funcionalidade, integração ou migração.",
    "Um documento de threat model com diagrama, cenários e decisões.",
    `# Threat model — {{projeto}}

## Objetivo
Modela as ameaças de {{projeto}} para {{objetivo}}. Quero um modelo legível por engenharia e produto, não uma checklist de 200 linhas.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Identifica utilizadores, administradores, serviços e dados que atravessam a fronteira.

## Requisitos
1. Lista ativos, atores, entradas, saídas, trust boundaries e dependências externas.
2. Descreve cenários com ator, pré-condição, ação, impacto e deteção.
3. Distingue ameaças plausíveis de cenários especulativos.
4. Mapeia cada controlo para prevenção, deteção ou recuperação.
5. Propõe decisões de arquitetura e o que fica explicitamente fora do âmbito.

## Restrições
{{restricoes}}. Não inventes atores ou dados que não estejam no contexto. Não uses táticas de medo; justifica o risco com o impacto no produto.

## Critérios de aceitação
- O diagrama mostra fronteiras e fluxos de dados.
- Cada cenário tem um controlo e um critério de verificação.
- As decisões aceites e os riscos residuais estão registados.
- O modelo pode ser revisto por outra pessoa sem conhecer a conversa.

## Verificações
Revê o modelo com quem implementa e com quem opera. Confirma que os controlos propostos são testáveis e que não degradam acessibilidade ou disponibilidade sem justificação.

## Entregáveis
Diagrama textual ou Mermaid, tabela de cenários, decisões e próximos passos.`,
  ),
  prompt(
    "analise-logs",
    "Análise de logs e linha temporal",
    "Constrói uma linha temporal defensiva a partir de logs sintéticos ou autorizados, sem saltar para conclusões.",
    "Separar eventos normais de uma sequência que merece investigação e preservar evidência.",
    "Durante uma triagem, um alerta ou um exercício de blue team.",
    "Uma linha temporal, hipóteses, evidência em falta e próximos passos.",
    `# Análise de logs — {{projeto}}

## Objetivo
Analisa os logs de {{projeto}} para {{objetivo}}. Quero factos e incerteza, não uma narrativa de ataque inventada.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Os logs fornecidos são sintéticos ou autorizados; não procures dados pessoais desnecessários.

## Requisitos
1. Normaliza data, fuso, origem, identidade, recurso e resultado.
2. Constrói uma linha temporal e destaca sequências: falhas repetidas, sucesso, alteração de privilégios e exfiltração.
3. Distingue o que o log prova do que apenas sugere.
4. Identifica lacunas de telemetria e relógios dessincronizados.
5. Propõe deteções, retenção e passos de resposta proporcionais.

## Restrições
{{restricoes}}. Não alteres os logs originais; trabalha sobre cópias. Não atribuas autoria sem evidência e não publiques indicadores sensíveis.

## Critérios de aceitação
- A linha temporal tem fontes e horas explícitas.
- Cada hipótese tem evidência a favor, contra e o que falta.
- As deteções propostas têm contexto e tratamento de falsos positivos.
- As ações de resposta preservam prova.

## Verificações
Confirma a origem de cada evento, testa a consulta com um período de controlo e revê o resultado com outra pessoa. Indica o que não foi possível confirmar.

## Entregáveis
Linha temporal, tabela de hipóteses, consultas, lacunas e recomendações.`,
  ),
  prompt(
    "vulnerabilidades-laboratorio-autorizado",
    "Investigação de vulnerabilidades em laboratório autorizado",
    "Investiga uma hipótese de vulnerabilidade num ambiente local, com prova mínima e relatório responsável.",
    "Confirmar ou refutar uma falha sem causar dano e sem sair do âmbito autorizado.",
    "Num laboratório, CTF ou programa com regras explícitas.",
    "Uma reprodução mínima, impacto, correção e limitações.",
    `# Investigação autorizada — {{projeto}}

## Objetivo
Investiga {{projeto}} para {{objetivo}}. A hipótese inicial é uma suspeita, não um facto.

## Contexto e âmbito
Stack: {{stack}}. Âmbito autorizado: {{ambito}}. Confirma que o alvo, a janela e as ações permitidas estão escritos. Se não estiverem, não executes nada.

## Requisitos
1. Formula a hipótese e o teste mais pequeno que a pode refutar.
2. Usa dados sintéticos e a conta mínima necessária.
3. Registra pedidos, respostas, versões e hashes.
4. Demonstra impacto sem aceder a dados de terceiros nem causar indisponibilidade.
5. Propõe correção, teste de regressão e divulgação responsável.

## Restrições
{{restricoes}}. Não uses ferramentas de captura de credenciais, não faças persistência, não apagues dados e não testes alvos fora do âmbito. Para quando houver risco para pessoas ou serviços.

## Critérios de aceitação
- A reprodução é mínima e repetível no laboratório.
- O impacto é demonstrado, não exagerado.
- A correção fecha a causa e não apenas o sintoma.
- O relatório remove segredos e dados pessoais.

## Verificações
Repete a reprodução numa cópia limpa, testa a correção e regista os comandos. Pede revisão independente antes de comunicar.

## Entregáveis
Relatório com resumo, impacto, reprodução, evidência, correção e cronologia de divulgação.`,
    "avançado",
  ),
  prompt(
    "seguranca-autenticacao",
    "Segurança de autenticação e sessões",
    "Revê login, recuperação, MFA e sessões para reduzir tomada de conta.",
    "Tornar autenticação e recuperação resistentes a phishing, reutilização e fixação de sessão.",
    "Ao implementar login, passkeys, MFA ou recuperação de conta.",
    "Um desenho de autenticação com ameaças, decisões e testes.",
    `# Autenticação e sessões — {{projeto}}

## Objetivo
Revê {{projeto}} para {{objetivo}}. Considera o roubo de sessão e a recuperação de conta como parte do sistema de autenticação.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Não uses contas reais nem envies códigos para terceiros.

## Requisitos
1. Mapeia login, logout, registo, recuperação, alteração de email/palavra-passe e dispositivos.
2. Verifica hashing de palavras-passe, política de comprimento, rate limits e mensagens de erro.
3. Revê cookies (Secure, HttpOnly, SameSite), rotação de sessão e expiração.
4. Propõe MFA resistente a phishing e códigos de recuperação offline.
5. Define testes para fixação, CSRF, replay e tomada de conta.

## Restrições
{{restricoes}}. Não enfraqueças MFA para conveniência, não guardes segredos em logs e não implementes criptografia caseira.

## Critérios de aceitação
- Sessões são rotadas após autenticação e privilégio elevado.
- Recuperação não revela se uma conta existe.
- O fluxo funciona com teclado e leitor de ecrã.
- Os testes negativos cobrem código errado, expirado e reutilizado.

## Verificações
Testa o fluxo completo em laboratório, incluindo logout de todas as sessões e recuperação. Mede o impacto de um segundo fator perdido.

## Entregáveis
Diagrama de fluxo, decisões, diffs e matriz de testes.`,
  ),
  prompt(
    "revisao-permissoes",
    "Revisão de permissões e autorização",
    "Audita papéis, pertença e ações para eliminar escalada de privilégios.",
    "Garantir que cada ação é autorizada no servidor por recurso e por papel.",
    "Ao adicionar papéis, partilhas, equipas ou endpoints administrativos.",
    "Uma matriz de autorização, lacunas e testes de acesso.",
    `# Permissões — {{projeto}}

## Objetivo
Revê {{projeto}} para {{objetivo}}. Autenticação não é autorização: procura decisões em falta no servidor.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Usa organizações e utilizadores fictícios.

## Requisitos
1. Lista recursos, ações, papéis e relações de pertença.
2. Identifica endpoints que confiam em IDs enviados pelo cliente.
3. Verifica acesso horizontal, vertical e funções administrativas.
4. Define negação por omissão e registo de alterações de privilégio.
5. Propõe testes com duas contas e um administrador.

## Restrições
{{restricoes}}. Não alteres papéis em produção, não uses dados de clientes e não ocultes botões como substituto de autorização no servidor.

## Critérios de aceitação
- Cada ação sensível tem uma verificação no servidor.
- Um utilizador de outra organização recebe 403/404.
- A elevação de privilégio exige uma ação explícita e auditada.
- A matriz é legível por produto e engenharia.

## Verificações
Corre testes de integração para cada célula crítica da matriz. Inclui pedidos diretos que ignoram a UI.

## Entregáveis
Matriz, achados, diffs e testes de regressão.`,
  ),
  prompt(
    "devsecops-pipeline",
    "DevSecOps no pipeline",
    "Integra verificações de segurança no CI com critérios, exceções e resposta a falhas.",
    "Adicionar segurança verificável ao pipeline sem criar bloqueios cegos.",
    "Ao criar CI/CD, rever dependências ou preparar um lançamento.",
    "Um desenho de pipeline com gates, donos e política de exceções.",
    `# DevSecOps — {{projeto}}

## Objetivo
Desenha a segurança de {{projeto}} para {{objetivo}}. Quero gates que ajudem a decidir, não uma parede de alertas.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Não envies código ou segredos para serviços externos sem aprovação.

## Requisitos
1. Mapeia o pipeline: pré-commit, pull request, build, artefacto e deploy.
2. Propõe verificação de segredos, SAST, dependências, imagens e IaC.
3. Define severidade, bloqueio, exceção com prazo e responsável.
4. Garante que os relatórios não expõem segredos e que os artefactos são reproduzíveis.
5. Mede tempo até correção, não apenas número de achados.

## Restrições
{{restricoes}}. Não ignores achados críticos, não uses credenciais de produção no CI e não tornes o pipeline dependente de um fornecedor sem plano de saída.

## Critérios de aceitação
- Cada gate tem comando, saída e critério de falha.
- As exceções são explícitas, datadas e revistas.
- O pipeline falha de forma segura e não publica artefactos não verificados.
- Há um plano para rotação de segredos expostos.

## Verificações
Corre o pipeline numa branch de teste, força uma falha controlada e confirma que o deploy é bloqueado. Revê os logs para garantir que não contêm segredos.

## Entregáveis
Diagrama do pipeline, ficheiros de configuração, política de exceções e resultados.`,
  ),
  prompt(
    "analise-dependencias",
    "Análise de dependências e supply chain",
    "Avalia risco, manutenção e alternativas de dependências antes de as adotar.",
    "Reduzir superfície de supply chain com evidência, não com popularidade inventada.",
    "Ao adicionar uma biblioteca, atualizar versões ou responder a um CVE.",
    "Uma avaliação por dependência e uma decisão registada.",
    `# Dependências — {{projeto}}

## Objetivo
Avalia as dependências de {{projeto}} para {{objetivo}}. Cada recomendação precisa de uma fonte verificável.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Não instales pacotes desconhecidos nem executes scripts de pós-instalação sem revisão.

## Requisitos
1. Identifica versão, licença, mantenedores, frequência de releases e histórico de segurança.
2. Distingue popularidade de manutenção; não inventes números.
3. Verifica assinaturas, lockfile, origem e scripts de instalação.
4. Procura alternativas na biblioteca padrão ou em dependências já presentes.
5. Define critério de atualização e resposta a vulnerabilidades.

## Restrições
{{restricoes}}. Não atualizes major sem testes, não fixe versões sem razão e não adiciones um pacote para uma função trivial.

## Critérios de aceitação
- Cada dependência tem dono, razão e risco residual.
- O lockfile é preservado e revisto.
- A licença é compatível com o projeto.
- Existe um plano para CVE crítico.

## Verificações
Corre o audit do gestor de pacotes e uma ferramenta de análise de composição. Confirma os resultados na fonte oficial e testa a atualização.

## Entregáveis
Tabela de decisão, diff do lockfile, resultados e próximos passos.`,
  ),
  prompt(
    "seguranca-react-next",
    "Segurança em React e Next.js",
    "Revê fronteiras entre servidor e cliente, dados, sessões e cabeçalhos numa aplicação React/Next.",
    "Evitar fugas de segredos, XSS, CSRF e autorização apenas no cliente.",
    "Antes de lançar uma aplicação React/Next ou ao adicionar Server Actions e rotas.",
    "Uma auditoria específica da stack com correções testadas.",
    `# React e Next.js — {{projeto}}

## Objetivo
Revê {{projeto}} para {{objetivo}}. Trata o browser como não confiável e o servidor como a fronteira de autorização.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Não uses dados de produção nem exposes variáveis privadas no cliente.

## Requisitos
1. Distingue componentes de servidor e cliente, variáveis públicas e privadas, e pontos de hidratação.
2. Revê XSS em HTML perigoso, URLs, SVG e conteúdo gerado por utilizadores.
3. Verifica Server Actions, rotas API, CSRF, origem e autorização por recurso.
4. Revê caching, revalidação e fugas de dados entre utilizadores.
5. Propõe CSP, cabeçalhos e testes de regressão.

## Restrições
{{restricoes}}. Não confies em hidden inputs, não uses \`dangerouslySetInnerHTML\` sem sanitização e não coloques segredos em \`NEXT_PUBLIC_*\`.

## Critérios de aceitação
- Nenhum segredo chega ao bundle do cliente.
- Cada mutação valida sessão, permissão e entrada no servidor.
- Conteúdo não confiável é escapado ou sanitizado.
- O comportamento mantém acessibilidade e navegação por teclado.

## Verificações
Corre build, typecheck e testes. Verifica o bundle à procura de segredos e testa um pedido direto a uma rota protegida.

## Entregáveis
Mapa de fronteiras, achados, diffs e comandos executados.`,
  ),
  prompt(
    "regras-deteccao",
    "Criação e revisão de regras de deteção",
    "Escreve regras específicas, mapeadas para comportamento observável e testadas contra falsos positivos.",
    "Detetar uma técnica com contexto suficiente para ser acionável.",
    "Ao criar uma regra Sigma, YARA, Suricata ou consulta de SIEM.",
    "Uma regra versionada, casos de teste e notas de operação.",
    `# Regra de deteção — {{projeto}}

## Objetivo
Cria ou revê uma regra para {{projeto}} com o objetivo {{objetivo}}. A regra descreve comportamento, não intenção.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Usa apenas logs ou amostras sintéticas/autorizadas.

## Requisitos
1. Descreve o comportamento, o processo pai, o utilizador e o contexto temporal.
2. Mapeia para uma técnica ATT&CK quando aplicável.
3. Explica a lógica, os campos usados e o que a regra não vê.
4. Inclui casos positivos, negativos e um falso positivo esperado.
5. Define severidade, dono, retenção e resposta.

## Restrições
{{restricoes}}. Não uses indicadores que caduquem rapidamente como única condição, não bloques produção sem validação e não cries regras que recolham dados pessoais desnecessários.

## Critérios de aceitação
- A regra dispara no caso de teste positivo e não no negativo.
- A documentação permite a outra pessoa operá-la.
- O impacto de falsos positivos está descrito.
- A regra está versionada e tem data de revisão.

## Verificações
Testa com eventos sintéticos, mede falsos positivos numa janela de controlo e revê a conversão para o SIEM alvo.

## Entregáveis
Regra, testes, mapeamento, notas de operação e limitações.`,
  ),
  prompt(
    "resposta-incidentes",
    "Resposta a incidentes",
    "Organiza contenção, evidência e comunicação durante um incidente, sem destruir prova.",
    "Reduzir impacto e aprender com o incidente mantendo uma cronologia verificável.",
    "Quando há suspeita de compromisso, fuga ou indisponibilidade.",
    "Um plano de resposta com papéis, decisões e registo.",
    `# Resposta a incidentes — {{projeto}}

## Objetivo
Apoia a resposta de {{projeto}} para {{objetivo}}. Prioriza segurança das pessoas, contenção do impacto e preservação de evidência.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Não executes ações destrutivas nem contactes terceiros sem autorização.

## Requisitos
1. Estabelece severidade, comandante, canais e cadência de atualizações.
2. Separa observação, hipótese e decisão; registra horas e responsáveis.
3. Preserva logs e hashes antes de remediar.
4. Define contenção proporcional, erradicação, recuperação e monitorização.
5. Prepara comunicação interna, legal e com clientes, se aplicável.

## Restrições
{{restricoes}}. Não apagues sistemas, não resetes contas em massa e não publiques detalhes sem revisão jurídica e de segurança.

## Critérios de aceitação
- Existe uma cronologia única e auditável.
- Cada ação tem dono, justificação e resultado.
- A recuperação inclui verificação e monitorização reforçada.
- O relatório pós-incidente distingue causa, impacto e lacunas.

## Verificações
Confirma backups e canais alternativos, testa o plano numa simulação e revê o relatório com as partes envolvidas.

## Entregáveis
Registo de incidente, cronologia, decisões, comunicação e ações de melhoria.`,
  ),
  prompt(
    "engenharia-inversa-autorizada",
    "Engenharia inversa de software autorizado",
    "Analisa um binário ou firmware que tens autorização para examinar, com método e limites claros.",
    "Compreender comportamento e documentar conclusões sem executar software malicioso.",
    "Em software próprio, de investigação ou com autorização escrita.",
    "Um relatório de análise estática e dinâmica com evidência e limites.",
    `# Engenharia inversa — {{projeto}}

## Objetivo
Analisa {{projeto}} para {{objetivo}}. Confirma a autorização e o estatuto do ficheiro antes de o abrir.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Não executes amostras desconhecidas fora de um sandbox isolado e sem rede.

## Requisitos
1. Registra hash, tamanho, formato, arquitetura e proveniência.
2. Começa pela análise estática: cabeçalhos, secções, imports, strings e entropia.
3. Formula hipóteses e verifica-as com desassemblagem ou debug controlado.
4. Distingue observação de inferência e documenta incerteza.
5. Propõe indicadores defensivos sem os tornar públicos sem revisão.

## Restrições
{{restricoes}}. Não analises software de terceiros sem autorização, não contornes licenças ou DRM e não executes malware no teu sistema principal.

## Critérios de aceitação
- Cada conclusão tem evidência reproduzível.
- O ambiente está isolado e a rede está desligada quando necessário.
- Hashes e versões acompanham o relatório.
- As limitações e o que não foi analisado estão explícitos.

## Verificações
Repete a análise numa cópia, confirma hashes e revê o relatório com outra pessoa. Não executes o ficheiro sem justificação e isolamento.

## Entregáveis
Relatório, hashes, diagramas, indicadores e limitações.`,
    "avançado",
  ),
  prompt(
    "osint-privacidade",
    "OSINT respeitador da privacidade",
    "Planeia uma investigação com fontes públicas, minimização de dados e limites éticos.",
    "Responder a uma pergunta de interesse público sem vigiar pessoas nem publicar dados desnecessários.",
    "Em investigação, jornalismo, due diligence ou exercícios educativos.",
    "Um plano e um registo com fontes, incerteza e decisões de minimização.",
    `# OSINT e privacidade — {{projeto}}

## Objetivo
Investiga {{projeto}} para {{objetivo}} usando fontes públicas e legais. A pergunta deve ter interesse legítimo e limites claros.

## Contexto e âmbito
Stack: {{stack}}. Âmbito: {{ambito}}. Não procures dados de menores, credenciais, localização em tempo real ou informação íntima.

## Requisitos
1. Formula a pergunta, o que não vais recolher e o critério de paragem.
2. Privilegia fontes primárias e registra URL, autor, data e contexto.
3. Confirma com fontes independentes e distingue facto de inferência.
4. Minimiza dados pessoais: recolhe só o necessário e define retenção.
5. Revê o impacto antes de publicar e ouve a pessoa se for identificável.

## Restrições
{{restricoes}}. Não faças doxxing, não contactes terceiros sob pretexto falso e não contornes autenticação ou paywalls. Respeita termos de serviço e direito aplicável.

## Critérios de aceitação
- Cada afirmação tem fonte e nível de confiança.
- Nenhum dado pessoal desnecessário é guardado.
- O relatório explica o que não foi possível verificar.
- A publicação não expõe vítimas ou terceiros.

## Verificações
Revê os URLs no arquivo, confirma datas e procura a fonte original. Pede revisão editorial e jurídica quando houver pessoas identificáveis.

## Entregáveis
Nota metodológica, tabela de fontes, achados com incerteza e registo de minimização.`,
  ),
];
