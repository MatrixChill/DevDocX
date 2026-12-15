export type SecurityTrailStep = {
  title: string;
  body: string;
  resources: string[];
};

export type SecurityTrail = {
  slug: string;
  title: string;
  kicker: string;
  level: "Iniciação" | "Intermédio" | "Avançado";
  summary: string;
  prerequisites: string[];
  steps: SecurityTrailStep[];
  exercises: string[];
  labs: string[];
  project: { title: string; body: string; resources: string[] };
  /** Beginner orientation and self-assessment, filled by lib/security-i18n.ts. */
  guide?: {
    start: string;
    time: string;
    practice: string;
    assessment: string[];
  };
};

/**
 * Security learning paths.
 *
 * They deliberately reuse catalogue resources and Security Lab ids. A trail is
 * a sequence of study and practice, never a licence to test third parties.
 */
export const SECURITY_TRAILS: SecurityTrail[] = [
  {
    slug: "iniciacao-ciberseguranca",
    title: "Iniciação à cibersegurança",
    kicker: "Fundamentos",
    level: "Iniciação",
    summary:
      "Começa pelo modelo de ameaça, pela ética e pelos fundamentos de sistemas e redes. O objetivo é saber o que estás a proteger antes de tocar numa ferramenta.",
    prerequisites: ["Ler e escrever em português ou inglês", "Terminal básico", "Vontade de documentar o que fazes"],
    steps: [
      { title: "Ética, âmbito e autorização", body: "Distingue teste autorizado, investigação e crime. Aprende a ler um âmbito, a pedir permissão e a parar quando algo sai do previsto.", resources: ["owasp-cheat-sheet-series", "portswigger-web-security-academy"] },
      { title: "Sistemas, redes e HTTP", body: "Percebe processos, permissões, portas, DNS, TCP/IP e o ciclo de um pedido HTTP. Sem este mapa, as ferramentas produzem ruído.", resources: ["overthewire", "wireshark"] },
      { title: "Modelo de ameaça e defesa", body: "Identifica ativos, atores, superfícies e impactos. Escolhe controlos proporcionais em vez de acumular produtos.", resources: ["mitre-att-ck", "owasp-asvs"] },
      { title: "Prática guiada", body: "Resolve laboratórios introdutórios e escreve o que observaste, o que falhou e o que farias diferente.", resources: ["tryhackme", "owasp-juice-shop"] },
    ],
    exercises: ["Escreve um modelo de ameaça de uma aplicação fictícia em uma página.", "Explica a diferença entre autenticação, autorização e auditoria.", "Documenta três sinais de um email de phishing."],
    labs: ["email-fraudulento", "url-suspeito", "passwords"],
    project: { title: "Mapa pessoal de aprendizagem", body: "Publica um mapa com os ativos que queres proteger, três riscos e um controlo para cada. Não inclui dados reais.", resources: ["owasp-asvs", "portswigger-web-security-academy"] },
  },
  {
    slug: "hacking-etico",
    title: "Hacking ético",
    kicker: "Metodologia",
    level: "Intermédio",
    summary:
      "Aprende o ciclo de uma avaliação autorizada: âmbito, reconhecimento, validação, evidência e relatório. A ferramenta é a parte menor.",
    prerequisites: ["Redes e Linux", "HTTP e aplicações web", "Leitura de um âmbito escrito"],
    steps: [
      { title: "Contrato, âmbito e regras", body: "Define alvos, janelas, exclusões, contactos de emergência e critérios de paragem antes de qualquer pedido.", resources: ["owasp-web-security-testing-guide"] },
      { title: "Reconhecimento e enumeração", body: "Inventaria serviços e superfícies com ferramentas e limites acordados. Registra cada comando e resultado.", resources: ["nmap", "hacktricks"] },
      { title: "Validação de falhas", body: "Confirma uma hipótese com a menor prova possível. Não causes dano nem acedas a dados além do necessário.", resources: ["burp-suite-community-edition", "owasp-juice-shop"] },
      { title: "Evidência e relatório", body: "Escreve impacto, reprodução, evidência e correção. Um achado sem contexto é ruído.", resources: ["owasp-web-security-testing-guide", "owasp-asvs"] },
    ],
    exercises: ["Escreve um âmbito de teste para uma aplicação fictícia.", "Faz um relatório de uma falha de laboratório com severidade justificada.", "Lista cinco perguntas de paragem antes de um teste."],
    labs: ["headers-http", "permissoes", "codigo-vulneravel"],
    project: { title: "Relatório de avaliação", body: "Produz um relatório de uma aplicação vulnerável local, com metodologia, evidência e recomendações priorizadas.", resources: ["owasp-web-security-testing-guide", "owasp-juice-shop", "owasp-asvs"] },
  },
  {
    slug: "seguranca-aplicacoes-web",
    title: "Segurança de aplicações web",
    kicker: "Web",
    level: "Intermédio",
    summary:
      "Constrói e revê aplicações web com validação, sessões, autorização e cabeçalhos defensivos. O foco é prevenir, não apenas encontrar.",
    prerequisites: ["HTML, CSS e JavaScript", "HTTP e cookies", "Noções de base de dados"],
    steps: [
      { title: "Entradas e saídas", body: "Valida no servidor, codifica no contexto certo e usa consultas parametrizadas. Nunca confies no cliente.", resources: ["owasp-cheat-sheet-series", "owasp-asvs"] },
      { title: "Sessões e autenticação", body: "Protege cookies, roda sessões após login e implementa recuperação de conta com cuidado.", resources: ["owasp-cheat-sheet-series", "portswigger-web-security-academy"] },
      { title: "Autorização por recurso", body: "Verifica a pertença e a ação no servidor. Testa IDOR, funções administrativas e papéis.", resources: ["owasp-web-security-testing-guide", "owasp-juice-shop"] },
      { title: "Cabeçalhos e defesa em profundidade", body: "Aplica CSP, HSTS e políticas de conteúdo, mas mantém a validação e a autorização no servidor.", resources: ["owasp-zap", "owasp-cheat-sheet-series"] },
    ],
    exercises: ["Corrige uma consulta concatenada num exercício local.", "Desenha uma matriz de autorização para três papéis.", "Configura uma CSP em report-only e interpreta violações."],
    labs: ["cookies-sessoes", "codigo-vulneravel", "headers-http"],
    project: { title: "Checklist de segurança web", body: "Cria uma checklist verificável para uma aplicação própria, com critérios de aceitação e evidência.", resources: ["owasp-asvs", "owasp-cheat-sheet-series"] },
  },
  {
    slug: "bug-bounty",
    title: "Bug Bounty",
    kicker: "Divulgação",
    level: "Intermédio",
    summary:
      "Aprende a escolher programas, ler o âmbito e comunicar uma vulnerabilidade sem causar dano. Reputação constrói-se com relatórios claros.",
    prerequisites: ["Segurança web ou mobile", "Escrita técnica", "Capacidade de respeitar regras"],
    steps: [
      { title: "Escolher programa e ler o âmbito", body: "Verifica ativos, exclusões, testes permitidos e canal de reporte. Em caso de dúvida, pergunta antes.", resources: ["hackerone", "bugcrowd"] },
      { title: "Testar com o menor impacto", body: "Usa contas próprias, evita dados de terceiros e não executa ações destrutivas. Documenta cada passo.", resources: ["owasp-web-security-testing-guide", "burp-suite-community-edition"] },
      { title: "Escrever o relatório", body: "Resume impacto, reprodução mínima, evidência e correção sugerida. Remove dados sensíveis.", resources: ["intigriti", "yeswehack"] },
      { title: "Divulgação responsável", body: "Respeita prazos e o canal do programa. Não publicas antes de autorização.", resources: ["hackerone", "owasp-cheat-sheet-series"] },
    ],
    exercises: ["Lê três políticas de programa e lista o que está fora do âmbito.", "Escreve um relatório fictício com impacto e reprodução.", "Redige uma pergunta de esclarecimento ao programa."],
    labs: ["url-suspeito", "headers-http", "logs"],
    project: { title: "Relatório pronto para triagem", body: "Cria um modelo de relatório com título, impacto, passos, evidência, correção e divulgação.", resources: ["hackerone", "bugcrowd", "owasp-web-security-testing-guide"] },
  },
  {
    slug: "blue-team",
    title: "Blue Team",
    kicker: "Defesa",
    level: "Intermédio",
    summary:
      "Constrói visibilidade, deteta comportamento e responde com evidência. A defesa começa nos logs e no inventário, não no alerta.",
    prerequisites: ["Redes e sistemas", "Leitura de logs", "Noções de resposta a incidentes"],
    steps: [
      { title: "Inventário e superfície", body: "Sabe o que existe, quem lhe acede e qual o comportamento normal. Sem linha de base, não há anomalia.", resources: ["wazuh", "mitre-att-ck"] },
      { title: "Telemetria e deteção", body: "Centraliza logs, sincroniza relógios e escreve regras específicas com dono e revisão.", resources: ["sigma", "suricata"] },
      { title: "Triagem e resposta", body: "Preserva evidência, contém o impacto, erradica a causa e aprende com o incidente.", resources: ["cyberdefenders", "letsdefend"] },
      { title: "Medir cobertura", body: "Mapeia deteções para técnicas e testa-as com exercícios controlados.", resources: ["atomic-red-team", "mitre-att-ck"] },
    ],
    exercises: ["Escreve uma regra Sigma para um evento fictício.", "Constrói uma linha temporal a partir de cinco logs.", "Define critérios de escalonamento para um alerta."],
    labs: ["logs", "deteccao", "mfa"],
    project: { title: "Runbook de deteção", body: "Cria um runbook para uma técnica, com sinal, contexto, validação, contenção e falso positivo.", resources: ["sigma", "mitre-att-ck", "wazuh"] },
  },
  {
    slug: "red-team",
    title: "Red Team",
    kicker: "Emulação",
    level: "Avançado",
    summary:
      "Planeia exercícios de emulação de adversário com regras de empenho, segurança e medição de deteção. O produto é a melhoria da defesa.",
    prerequisites: ["Hacking ético", "Blue Team básico", "Experiência em laboratório isolado"],
    steps: [
      { title: "Regras de empenho", body: "Define objetivos, alvos, proibições, janelas e contactos. Nada começa sem aprovação escrita.", resources: ["mitre-att-ck"] },
      { title: "Perfil de ameaça", body: "Escolhe técnicas relevantes para o setor e mapeia-as para deteções esperadas.", resources: ["mitre-att-ck", "mitre-d3fend"] },
      { title: "Emulação controlada", body: "Executa apenas no laboratório ou âmbito aprovado, com registo e possibilidade de paragem.", resources: ["atomic-red-team", "mitre-caldera"] },
      { title: "Debrief e correção", body: "Compara o que foi detetado com o que era esperado. Prioriza lacunas e valida correções.", resources: ["mitre-d3fend", "sigma"] },
    ],
    exercises: ["Escreve regras de empenho para um exercício fictício.", "Mapeia três técnicas para duas deteções.", "Prepara um debrief de 10 minutos."],
    labs: ["deteccao", "logs", "engenharia-social"],
    project: { title: "Plano de exercício purple", body: "Desenha um exercício que ligue uma técnica, uma deteção e uma correção verificável.", resources: ["mitre-att-ck", "mitre-d3fend", "atomic-red-team"] },
  },
  {
    slug: "engenharia-inversa",
    title: "Engenharia inversa",
    kicker: "Binários",
    level: "Avançado",
    summary:
      "Aprende a ler binários e firmware que tens autorização para examinar. Começa pela estática e só depois avança para o debugger.",
    prerequisites: ["Assembler básico", "Memória e processos", "Formatos PE/ELF"],
    steps: [
      { title: "Formato e metadados", body: "Identifica arquitetura, secções, imports e empacotamento antes de desassemblar.", resources: ["detect-it-easy", "imhex"] },
      { title: "Análise estática", body: "Lê funções, strings e fluxo com um descompilador. Escreve hipóteses e verifica-as.", resources: ["ghidra", "cutter"] },
      { title: "Debug controlado", body: "Observa memória e registos em software próprio ou autorizado, num ambiente isolado.", resources: ["x64dbg", "radare2"] },
      { title: "Documentar conclusões", body: "Distingue observação de inferência. Inclui hashes, versões e limitações.", resources: ["ghidra", "imhex"] },
    ],
    exercises: ["Identifica a arquitetura e as secções de um binário de treino.", "Explica uma função em pseudocódigo.", "Compara duas versões de um ficheiro e lista diferenças."],
    labs: ["codigo-vulneravel", "hashing"],
    project: { title: "Relatório de análise", body: "Analisa um binário de treino fornecido e escreve um relatório com método, evidência e limites.", resources: ["ghidra", "cutter", "imhex"] },
  },
  {
    slug: "analise-forense",
    title: "Análise forense",
    kicker: "Forense",
    level: "Intermédio",
    summary:
      "Preserva prova, constrói linhas temporais e distingue artefacto de interpretação. A integridade começa antes da ferramenta.",
    prerequisites: ["Sistemas de ficheiros", "Linha de comandos", "Cadeia de custódia"],
    steps: [
      { title: "Preservação e hashes", body: "Documenta a origem, calcula hashes e trabalha sobre cópias. Nunca alteras o original.", resources: ["autopsy", "cyberchef"] },
      { title: "Disco e ficheiros", body: "Analisa imagens, sistema de ficheiros e artefactos. Regista a hora e o fuso usados.", resources: ["autopsy", "exiftool"] },
      { title: "Memória e rede", body: "Extrai processos e ligações de uma captura autorizada e correlaciona com o disco.", resources: ["volatility", "wireshark"] },
      { title: "Linha temporal e relatório", body: "Combina eventos, explica lacunas e separa factos de hipóteses.", resources: ["cyberchef", "autopsy"] },
    ],
    exercises: ["Calcula o hash de um ficheiro fictício e registra-o.", "Constrói uma linha temporal de cinco eventos.", "Escreve uma limitação da análise."],
    labs: ["logs", "hashing", "email-fraudulento"],
    project: { title: "Relatório forense", body: "Analisa um conjunto sintético, preserva evidência e apresenta conclusões com limitações.", resources: ["autopsy", "volatility", "cyberchef"] },
  },
  {
    slug: "seguranca-redes",
    title: "Segurança de redes",
    kicker: "Rede",
    level: "Intermédio",
    summary:
      "Compreende protocolos, segmentação, captura e deteção. Só analisa tráfego que podes capturar legalmente.",
    prerequisites: ["TCP/IP", "DNS e HTTP", "Linha de comandos"],
    steps: [
      { title: "Modelo e inventário", body: "Mapeia segmentos, serviços e fronteiras. Define o que é normal antes de procurar anomalias.", resources: ["nmap", "wireshark"] },
      { title: "Captura e leitura", body: "Captura tráfego autorizado e aprende a ler handshakes, TLS e DNS sem decifrar o que não podes.", resources: ["wireshark", "zeek"] },
      { title: "Deteção de intrusões", body: "Escreve regras e testa falsos positivos num laboratório com tráfego sintético.", resources: ["suricata", "snort"] },
      { title: "Segmentação e resposta", body: "Reduz movimento lateral com segmentação e monitoriza os pontos de fronteira.", resources: ["zeek", "wazuh"] },
    ],
    exercises: ["Desenha uma rede com três segmentos e justifica as regras.", "Identifica um handshake numa captura de treino.", "Escreve uma regra para tráfego DNS invulgar."],
    labs: ["logs", "deteccao", "url-suspeito"],
    project: { title: "Plano de visibilidade", body: "Propõe captura, retenção e deteção para uma rede fictícia, com limites legais.", resources: ["wireshark", "zeek", "suricata"] },
  },
  {
    slug: "devsecops",
    title: "DevSecOps",
    kicker: "Pipeline",
    level: "Intermédio",
    summary:
      "Integra segurança no fluxo de desenvolvimento com segredos, dependências, IaC e análise estática — sem transformar o CI num bloqueio cego.",
    prerequisites: ["Git e CI", "Docker", "Noções de cloud/IaC"],
    steps: [
      { title: "Segredos fora do histórico", body: "Previne commits com segredos, roda verificações e define resposta a exposição.", resources: ["gitleaks"] },
      { title: "Código e dependências", body: "Adiciona SAST e atualizações com revisão. Não silencies achados sem análise.", resources: ["semgrep-cli", "dependabot"] },
      { title: "Artefactos e IaC", body: "Faz scan de imagens e configurações antes do deploy. Define limites e exceções com prazo.", resources: ["trivy", "checkov"] },
      { title: "Supply chain e medição", body: "Avalia práticas de projetos e mede tempo até correção, não apenas número de alertas.", resources: ["openssf-scorecard", "trivy"] },
    ],
    exercises: ["Adiciona um scan de segredos a um repositório fictício.", "Escreve uma política de exceções com prazo.", "Compara dois relatórios de dependências."],
    labs: ["codigo-vulneravel", "hashing", "permissoes"],
    project: { title: "Pipeline seguro", body: "Desenha um pipeline com verificações, donos e critérios de bloqueio justificados.", resources: ["gitleaks", "semgrep-cli", "trivy", "checkov"] },
  },
  {
    slug: "osint",
    title: "OSINT",
    kicker: "Investigação",
    level: "Intermédio",
    summary:
      "Investiga com fontes públicas, método e limites. OSINT não é vigilância nem justifica invadir a privacidade de alguém.",
    prerequisites: ["Pesquisa avançada", "Avaliação de fontes", "Noções de privacidade e direito"],
    steps: [
      { title: "Pergunta e limites", body: "Define o objetivo, o que não vais procurar e como guardas evidência. Considera o impacto em pessoas.", resources: ["osint-framework"] },
      { title: "Fontes e proveniência", body: "Registra URL, data, autor e contexto. Distingue fonte primária de agregador.", resources: ["osint-framework", "wayback-machine"] },
      { title: "Metadados e verificação", body: "Confirma datas, localizações e identidades com múltiplas fontes. Remove dados pessoais dos teus registos.", resources: ["exiftool", "wikimedia-commons"] },
      { title: "Ética e relatório", body: "Não publicas dados pessoais, não inferes identidades frágeis e explicas incerteza.", resources: ["privacy-guides", "creative-commons"] },
    ],
    exercises: ["Verifica a data de uma página usando um arquivo.", "Compara duas fontes e registra a incerteza.", "Escreve uma política de tratamento de dados pessoais."],
    labs: ["url-suspeito", "email-fraudulento", "engenharia-social"],
    project: { title: "Dossier com limites", body: "Investiga um tema fictício, cita fontes públicas e documenta o que decidiste não recolher.", resources: ["osint-framework", "wayback-machine", "privacy-guides"] },
  },
  {
    slug: "criptografia",
    title: "Criptografia",
    kicker: "Primitivas",
    level: "Avançado",
    summary:
      "Compreende hashing, cifra autenticada, chaves e protocolos. Aprende onde as implementações falham e porque não deves inventar.",
    prerequisites: ["Álgebra básica", "Python", "Noções de protocolos"],
    steps: [
      { title: "Hash e integridade", body: "Distingue hash de cifra e percebe colisões, salts e funções lentas para palavras-passe.", resources: ["cryptohack", "cyberchef"] },
      { title: "Cifra autenticada", body: "Estuda AES-GCM/ChaCha20-Poly1305, nonces e o custo de reutilizar um nonce.", resources: ["cryptohack", "openssl"] },
      { title: "Chaves e TLS", body: "Lê certificados, entende rotação e verifica configurações TLS próprias.", resources: ["openssl", "owasp-cheat-sheet-series"] },
      { title: "Erros comuns", body: "Analisa padding, modo ECB, aleatoriedade fraca e gestão de chaves em exercícios.", resources: ["cryptohack", "owasp-asvs"] },
    ],
    exercises: ["Explica por que ECB revela padrões.", "Compara bcrypt e SHA-256 para palavras-passe.", "Inspeciona um certificado com OpenSSL."],
    labs: ["hashing", "encriptacao", "passwords"],
    project: { title: "Guia de decisão criptográfica", body: "Escreve um guia para a tua stack: o que usar para palavras-passe, dados em repouso e transporte.", resources: ["cryptohack", "openssl", "owasp-cheat-sheet-series"] },
  },
];
