export type LabOption = {
  label: string;
  correct: boolean;
  why: string;
};

export type SecurityLab = {
  id: string;
  number: string;
  title: string;
  kicker: string;
  concept: string;
  problem: string;
  impact: string;
  prevention: string;
  instructions: string;
  /** Fictional evidence shown before the question. Never real credentials. */
  sample: string[];
  sampleLabel: string;
  question: string;
  options: LabOption[];
  /** A lab with a dedicated local widget instead of a multiple-choice question. */
  widget?: "password" | "hash" | "cipher" | "mfa";
  /** Compact threat/defence chain, filled by lib/security-i18n.ts. */
  diagram?: { nodes: string[]; caption: string };
};

export const SECURITY_LABS: SecurityLab[] = [
  {
    id: "email-fraudulento",
    number: "01",
    title: "Identificar um email fraudulento",
    kicker: "Phishing",
    concept:
      "Phishing combina urgência, autoridade e um link que não corresponde ao serviço que diz representar. O objetivo é obter uma ação rápida, não uma conversa.",
    problem:
      "O email abaixo imita um serviço de faturação. O domínio, o tom e o pedido de confirmação de dados não são coerentes com o serviço real.",
    impact:
      "Uma credencial entregue permite acesso à conta; um pagamento redirecionado é difícil de reverter. O custo recai sobre a pessoa e a organização.",
    prevention:
      "Confirma o domínio, não cliques no link, abre o serviço por um marcador e verifica pedidos de pagamento por um canal independente. Ativa MFA resistente a phishing quando disponível.",
    instructions: "Lê o email fictício e escolhe o sinal mais forte de fraude.",
    sampleLabel: "Email fictício",
    sample: [
      "De: Faturação Segura <faturacao@pagamentos-seguros.example>",
      "Para: ana@empresa-ficticia.example",
      "Assunto: URGENTE — regularize o pagamento em 2 horas",
      "",
      "Estimada cliente,",
      "Detetámos um problema na sua conta. Para evitar a suspensão,",
      "confirme os dados do cartão em: https://portal-pagamentos.example/verificar",
      "",
      "O link expira hoje. Não responda a este email.",
    ],
    question: "Qual é o sinal mais forte de que este email é fraudulento?",
    options: [
      {
        label: "O domínio do remetente não pertence à empresa que diz representar e o link leva a outro domínio.",
        correct: true,
        why: "Correto. O domínio é a âncora de confiança; a urgência serve para impedir que o verifiques. O link também não deve ser aberto.",
      },
      {
        label: "O email tem um assunto em maiúsculas.",
        correct: false,
        why: "Maiúsculas são um sinal de estilo, não uma prova. Muitos emails legítimos também as usam.",
      },
      {
        label: "O email pede para não responder.",
        correct: false,
        why: "É um detalhe, mas não identifica a fraude por si. O domínio e o destino do link são a evidência principal.",
      },
    ],
  },
  {
    id: "url-suspeito",
    number: "02",
    title: "Analisar um URL suspeito",
    kicker: "Phishing",
    concept:
      "Um URL tem esquema, subdomínio, domínio registável, caminho e parâmetros. O olho humano lê o início; o browser decide pelo domínio registável.",
    problem:
      "Os três endereços abaixo usam a palavra 'banco' para parecer familiares. Só um deles pertence realmente ao domínio esperado.",
    impact:
      "Uma página de aspeto legítimo pode recolher credenciais ou instalar software. O certificado HTTPS apenas prova que a ligação é cifrada, não que o destino é honesto.",
    prevention:
      "Lê o domínio da direita para a esquerda até à primeira barra, desconfia de subdomínios com marcas e abre o serviço por um marcador. Nunca introduzas credenciais a partir de um link recebido.",
    instructions: "Compara os URLs e escolhe o que tenta personificar um banco.",
    sampleLabel: "URLs fictícios",
    sample: [
      "A. https://www.banco-exemplo.example/login",
      "B. https://banco-exemplo.example.seguranca-cliente.example/entrar",
      "C. https://apoio.banco-exemplo.example/faq",
    ],
    question: "Qual URL tenta personificar o banco?",
    options: [
      {
        label: "B — o domínio registável é seguranca-cliente.example; 'banco-exemplo.example' é apenas um subdomínio.",
        correct: true,
        why: "Correto. O browser liga a seguranca-cliente.example. O texto antes disso é decorativo para quem lê depressa.",
      },
      {
        label: "A — usa www, que é sempre inseguro.",
        correct: false,
        why: "www é uma convenção, não um sinal de insegurança. O domínio é banco-exemplo.example.",
      },
      {
        label: "C — tem um subdomínio de apoio.",
        correct: false,
        why: "Subdomínios são normais. O domínio registável continua a ser banco-exemplo.example e o certificado deve ser confirmado.",
      },
    ],
  },
  {
    id: "passwords",
    number: "03",
    title: "Palavras-passe fracas e fortes",
    kicker: "Autenticação",
    concept:
      "O comprimento e a imprevisibilidade contam mais do que a substituição de letras por símbolos. Uma frase longa e única é mais difícil de adivinhar do que 'P@ssw0rd!'.",
    problem:
      "Muitas pessoas reutilizam a mesma palavra-passe porque é fácil de memorizar. Quando um serviço é comprometido, a reutilização transforma uma fuga numa onda de acessos.",
    impact:
      "Credenciais reutilizadas permitem credential stuffing. O atacante não precisa de adivinhar: usa listas de fugas anteriores.",
    prevention:
      "Usa um gestor de palavras-passe, uma palavra-passe única por serviço, MFA e verificação de fugas. Compara entropia, não a aparência.",
    instructions:
      "Escreve uma palavra-passe fictícia. O cálculo é local; nada é enviado nem guardado.",
    sampleLabel: "Como ler o resultado",
    sample: [
      "Menos de 12 caracteres: curta para uma conta importante.",
      "12–19 caracteres: razoável se for única e aleatória.",
      "20+ caracteres: boa base para uma frase-passe.",
      "O medidor é educativo: não prova que a palavra-passe não apareceu numa fuga.",
    ],
    question: "Qual padrão é mais seguro para uma conta importante?",
    options: [
      {
        label: "Uma frase longa e única, gerada ou guardada num gestor, com MFA ativo.",
        correct: true,
        why: "Correto. Comprimento, unicidade e um segundo fator reduzem o impacto de uma fuga.",
      },
      {
        label: "Trocar 'a' por '@' na mesma palavra que usas noutros serviços.",
        correct: false,
        why: "As substituições previsíveis são testadas por ferramentas automáticas; a reutilização continua a ser o problema.",
      },
      {
        label: "Uma palavra-passe curta, mas mudada todos os meses.",
        correct: false,
        why: "Mudanças frequentes levam a variações previsíveis. Prefere comprimento, unicidade e MFA.",
      },
    ],
    widget: "password",
  },
  {
    id: "hashing",
    number: "04",
    title: "Demonstração de hashing",
    kicker: "Criptografia",
    concept:
      "Uma função de hash transforma uma entrada num resumo de tamanho fixo. É determinística e deve ser resistente a colisões e a pré-imagem.",
    problem:
      "Guardar palavras-passe em texto simples ou com um hash rápido e sem salt permite que uma fuga se transforme em credenciais utilizáveis.",
    impact:
      "Tabelas pré-calculadas e ataques de dicionário recuperam palavras-passe fracas. O dano espalha-se a outros serviços onde a mesma palavra-passe foi reutilizada.",
    prevention:
      "Para palavras-passe usa funções lentas e com salt (Argon2id, scrypt, bcrypt ou PBKDF2 com parâmetros atuais). SHA-256 é útil para integridade, não para armazenar palavras-passe.",
    instructions:
      "Escreve um texto fictício e compara o resumo. Muda uma letra e observa o efeito avalanche.",
    sampleLabel: "O que observar",
    sample: [
      "O mesmo texto produz sempre o mesmo SHA-256.",
      "Uma alteração mínima produz um resumo completamente diferente.",
      "SHA-256 não tem salt e é rápido: não é adequado para palavras-passe.",
    ],
    question: "Para que serve o SHA-256 neste laboratório?",
    options: [
      {
        label: "Para demonstrar integridade e efeito avalanche, não para armazenar palavras-passe.",
        correct: true,
        why: "Correto. Hash criptográfico verifica integridade; armazenamento de palavras-passe exige uma função lenta com salt.",
      },
      {
        label: "Para cifrar o texto e permitir revertê-lo com uma chave.",
        correct: false,
        why: "Hash não é cifra: não foi feito para reverter. Cifra e hash resolvem problemas diferentes.",
      },
      {
        label: "Para tornar qualquer palavra-passe impossível de adivinhar.",
        correct: false,
        why: "Nenhum hash torna uma palavra-passe fraca forte. A entropia da entrada e a função escolhida importam.",
      },
    ],
    widget: "hash",
  },
  {
    id: "encriptacao",
    number: "05",
    title: "Explicação de encriptação",
    kicker: "Criptografia",
    concept:
      "Cifrar protege confidencialidade com uma chave. Autenticação da mensagem protege integridade e origem. Sem autenticação, a cifra pode ser alterada sem deteção.",
    problem:
      "Uma cifra histórica como César é trivial de quebrar. Mesmo uma cifra moderna sem autenticação pode permitir alterações e confundir a integridade com confidencialidade.",
    impact:
      "Dados confidenciais ficam legíveis e mensagens alteradas podem ser aceites como válidas. A gestão de chaves é tantas vezes o elo mais fraco como o algoritmo.",
    prevention:
      "Usa AES-GCM ou ChaCha20-Poly1305 com nonces únicos e chaves geridas corretamente. Prefere bibliotecas auditadas a implementações caseiras.",
    instructions:
      "Desloca as letras para ver a cifra de César. Isto é uma demonstração histórica, não uma recomendação.",
    sampleLabel: "Aviso",
    sample: [
      "César tem 25 chaves possíveis: é um puzzle, não segurança.",
      "Cifra sem autenticação não deteta alterações.",
      "Em produção, usa AEAD e não inventes o protocolo.",
    ],
    question: "Porque não deves usar César numa aplicação real?",
    options: [
      {
        label: "Porque o espaço de chaves é minúsculo e não há autenticação da mensagem.",
        correct: true,
        why: "Correto. Basta experimentar as 25 hipóteses e não há forma de detetar manipulação.",
      },
      {
        label: "Porque o browser não consegue executar deslocamentos de letras.",
        correct: false,
        why: "Consegue; o problema é a segurança, não a capacidade técnica.",
      },
      {
        label: "Porque todas as cifras são inseguras.",
        correct: false,
        why: "Cifras modernas com AEAD e chaves bem geridas resolvem confidencialidade e integridade.",
      },
    ],
    widget: "cipher",
  },
  {
    id: "headers-http",
    number: "06",
    title: "Cabeçalhos HTTP fictícios",
    kicker: "Segurança web",
    concept:
      "Cabeçalhos de resposta definem políticas do browser: transporte, conteúdo, enquadramento, referrer e permissões. Não substituem validação no servidor.",
    problem:
      "Uma resposta sem HSTS, CSP ou X-Content-Type-Options deixa o browser com menos defesas contra downgrade, injeção e interpretação errada de tipos.",
    impact:
      "Uma falha de XSS pode executar scripts, um iframe pode sobrepor-se à interface e uma ligação HTTP pode ser intercetada.",
    prevention:
      "Define HSTS, CSP restritiva, X-Content-Type-Options: nosniff, Referrer-Policy e Permissions-Policy. Testa a política em report-only antes de bloquear.",
    instructions: "Lê a resposta fictícia e escolhe o cabeçalho em falta mais crítico.",
    sampleLabel: "Resposta HTTP fictícia",
    sample: [
      "HTTP/1.1 200 OK",
      "Content-Type: text/html; charset=utf-8",
      "Cache-Control: no-store",
      "Set-Cookie: sessao=abc123; Path=/",
      "X-Frame-Options: DENY",
    ],
    question: "Qual conjunto de cabeçalhos falta nesta resposta?",
    options: [
      {
        label: "Content-Security-Policy e Strict-Transport-Security.",
        correct: true,
        why: "Correto. Falta uma política de conteúdo e a exigência de HTTPS; o cookie também devia ser Secure, HttpOnly e SameSite.",
      },
      {
        label: "Content-Type e Cache-Control.",
        correct: false,
        why: "Ambos estão presentes. O problema está nas políticas de transporte, conteúdo e cookie.",
      },
      {
        label: "X-Frame-Options, que já está presente.",
        correct: false,
        why: "Está presente. Precisas de identificar o que falta, não o que já existe.",
      },
    ],
  },
  {
    id: "cookies-sessoes",
    number: "07",
    title: "Cookies e sessões",
    kicker: "Segurança web",
    concept:
      "Um cookie de sessão identifica uma sessão no servidor. Os atributos Secure, HttpOnly e SameSite limitam exposição a HTTP, JavaScript e pedidos cruzados.",
    problem:
      "Um cookie sem HttpOnly pode ser lido por XSS; sem Secure pode viajar por HTTP; sem SameSite fica mais exposto a CSRF.",
    impact:
      "O roubo de um cookie de sessão pode permitir entrar sem palavra-passe. A sessão é a credencial enquanto durar.",
    prevention:
      "Usa cookies de sessão com Secure, HttpOnly e SameSite=Lax ou Strict, expiração curta, rotação após login e proteção CSRF quando aplicável.",
    instructions: "Compara os cookies fictícios e escolhe o mais seguro.",
    sampleLabel: "Set-Cookie fictícios",
    sample: [
      "A. sessao=abc; Path=/",
      "B. sessao=def; Path=/; Secure; HttpOnly; SameSite=Lax",
      "C. sessao=ghi; Path=/; SameSite=None",
    ],
    question: "Qual cookie segue as boas práticas?",
    options: [
      {
        label: "B — Secure, HttpOnly e SameSite=Lax.",
        correct: true,
        why: "Correto. Limita transporte inseguro, acesso por JavaScript e envio cruzado. A expiração e rotação continuam necessárias.",
      },
      {
        label: "C — SameSite=None permite mais compatibilidade.",
        correct: false,
        why: "None exige Secure e aumenta a exposição cruzada; não é uma escolha padrão mais segura.",
      },
      {
        label: "A — Path=/ mantém o cookie disponível em todo o site.",
        correct: false,
        why: "Path não é um controlo de segurança suficiente e faltam os atributos essenciais.",
      },
    ],
  },
  {
    id: "mfa",
    number: "08",
    title: "Autenticação multifator",
    kicker: "Autenticação",
    concept:
      "MFA combina fatores de categorias diferentes: algo que sabes, algo que tens, algo que és. Dois códigos por SMS são o mesmo tipo de fator e não são MFA forte.",
    problem:
      "Códigos podem ser interceptados, reutilizados em tempo real ou substituídos por fadiga de notificações. O segundo fator precisa de resistir a phishing.",
    impact:
      "Uma conta com MFA fraco ainda pode ser tomada. A recuperação de conta é frequentemente o caminho mais fácil para o atacante.",
    prevention:
      "Prefere chaves de segurança FIDO2/WebAuthn ou passkeys, mantém códigos de recuperação offline e revê dispositivos e sessões ativas.",
    instructions:
      "Simula um login fictício. O código de demonstração é 246810; não uses códigos reais.",
    sampleLabel: "Passo a passo",
    sample: [
      "1. Palavra-passe correta não é suficiente.",
      "2. O segundo fator deve ser independente.",
      "3. A recuperação também precisa de proteção.",
      "4. Um código válido pode ser pedido por engano a uma pessoa.",
    ],
    question: "Qual segundo fator resiste melhor a phishing?",
    options: [
      {
        label: "Uma chave FIDO2/passkey ligada ao domínio.",
        correct: true,
        why: "Correto. A credencial é vinculada ao domínio e não pode ser replayada num site falso.",
      },
      {
        label: "Um código de 6 dígitos enviado por SMS.",
        correct: false,
        why: "SMS pode ser intercetado e o código pode ser introduzido numa página falsa em tempo real.",
      },
      {
        label: "Uma segunda palavra-passe diferente.",
        correct: false,
        why: "Continua a ser algo que sabes; não é um fator independente.",
      },
    ],
    widget: "mfa",
  },
  {
    id: "codigo-vulneravel",
    number: "09",
    title: "Código vulnerável e corrigido",
    kicker: "Desenvolvimento seguro",
    concept:
      "A maior parte das falhas vem de confiar em entrada, juntar strings em consultas ou esquecer autorização. A correção deve ser estrutural, não cosmética.",
    problem:
      "O exemplo abaixo interpola o parâmetro diretamente numa consulta SQL. Um valor como ' OR 1=1 -- altera a lógica.",
    impact:
      "Injeção SQL pode expor, alterar ou apagar dados. O impacto depende das permissões da conta que executa a consulta.",
    prevention:
      "Usa consultas parametrizadas, valida entradas no limite, aplica o menor privilégio à base de dados e testa com entradas hostis em ambiente seguro.",
    instructions: "Compara as duas versões fictícias e escolhe a correção real.",
    sampleLabel: "Código fictício",
    sample: [
      "// Vulnerável",
      "const sql = `SELECT * FROM contas WHERE email = '${email}'`;",
      "",
      "// Correção",
      "const sql = 'SELECT * FROM contas WHERE email = $1';",
      "await db.query(sql, [email]);",
    ],
    question: "Porque a segunda versão é mais segura?",
    options: [
      {
        label: "O valor é enviado como parâmetro e nunca é interpretado como SQL.",
        correct: true,
        why: "Correto. Consultas parametrizadas separam código de dados; a validação de entrada continua a ser útil, mas não substitui isto.",
      },
      {
        label: "Porque usa aspas em vez de backticks.",
        correct: false,
        why: "A sintaxe não resolve injeção. O problema é a concatenação de dados na consulta.",
      },
      {
        label: "Porque o email já foi validado no formulário.",
        correct: false,
        why: "Validação no cliente é contornável e não impede injeção no servidor.",
      },
    ],
  },
  {
    id: "permissoes",
    number: "10",
    title: "Permissões e autorização",
    kicker: "Controlo de acesso",
    concept:
      "Autenticação diz quem és; autorização diz o que podes fazer. A decisão deve ocorrer no servidor e com base no recurso concreto.",
    problem:
      "A tabela abaixo permite que qualquer pessoa autenticada altere o papel de outra. O identificador do recurso vem do cliente sem verificação de pertença.",
    impact:
      "Escalada de privilégios: um utilizador comum pode tornar-se administrador ou aceder a dados de outra organização.",
    prevention:
      "Aplica controlo de acesso por recurso e por ação, verifica a pertença no servidor, nega por omissão e regista alterações de privilégios.",
    instructions: "Lê a matriz fictícia e escolhe a ação que deve ser negada.",
    sampleLabel: "Matriz fictícia",
    sample: [
      "Papel        | Ler projeto | Editar projeto | Alterar papéis",
      "Visitante    | sim         | não            | não",
      "Membro       | sim         | sim            | não",
      "Administrador| sim         | sim            | sim",
      "",
      "Pedido: PATCH /projetos/123/papeis { userId: 42, role: 'admin' }",
      "O pedido chega de um membro do projeto 123.",
    ],
    question: "Qual é a decisão correta do servidor?",
    options: [
      {
        label: "Negar: um membro não pode alterar papéis, mesmo sendo membro do projeto.",
        correct: true,
        why: "Correto. A autorização é por ação e papel; a pertença ao projeto não concede administração.",
      },
      {
        label: "Permitir: o utilizador está autenticado e pertence ao projeto.",
        correct: false,
        why: "Autenticação e pertença não equivalem a permissão para alterar privilégios.",
      },
      {
        label: "Permitir apenas se o pedido vier do browser da organização.",
        correct: false,
        why: "A origem do pedido não é uma decisão de autorização. O servidor deve verificar o papel e o recurso.",
      },
    ],
  },
  {
    id: "logs",
    number: "11",
    title: "Análise de logs sintéticos",
    kicker: "Blue Team",
    concept:
      "Logs contam eventos, não intenções. Correlaciona hora, origem, identidade, recurso e resultado para construir uma linha temporal.",
    problem:
      "Um único 401 é ruído. Muitos 401 seguidos de um 200 na mesma conta, de uma origem nova, é um sinal que merece investigação.",
    impact:
      "Sem correlação, um ataque bem-sucedido fica escondido entre erros normais. Sem relógios sincronizados, a linha temporal engana.",
    prevention:
      "Centraliza logs, sincroniza relógios, define retenção, alerta sobre sequências e preserva evidência antes de remediar.",
    instructions: "Lê os eventos fictícios e escolhe o que investigar primeiro.",
    sampleLabel: "Eventos fictícios",
    sample: [
      "10:01:02 auth  user=ana  src=198.51.100.10  result=401",
      "10:01:04 auth  user=ana  src=198.51.100.10  result=401",
      "10:01:06 auth  user=ana  src=198.51.100.10  result=401",
      "10:01:09 auth  user=ana  src=198.51.100.10  result=200",
      "10:01:12 admin user=ana  src=198.51.100.10  action=create_api_key",
    ],
    question: "Qual é a sequência mais relevante?",
    options: [
      {
        label: "Falhas repetidas seguidas de sucesso e criação de chave a partir da mesma origem nova.",
        correct: true,
        why: "Correto. A combinação sugere acesso obtido e ação sensível; preserva logs e verifica a origem com a pessoa.",
      },
      {
        label: "Os três 401, porque qualquer erro é um ataque.",
        correct: false,
        why: "Erros isolados são comuns. O que importa é a sequência e a ação que se segue.",
      },
      {
        label: "A criação da chave, porque é a única ação de administração.",
        correct: false,
        why: "É relevante, mas sem o contexto das falhas e do sucesso perdes a hipótese de compromisso.",
      },
    ],
  },
  {
    id: "deteccao",
    number: "12",
    title: "Simulação de deteção de ameaças",
    kicker: "Blue Team",
    concept:
      "Uma regra de deteção descreve um comportamento observável, não uma intenção. Precisa de contexto, testes e tratamento de falsos positivos.",
    problem:
      "Uma regra demasiado ampla dispara em todos os processos; demasiado estreita não vê a variante. O equilíbrio obtém-se com dados reais do ambiente.",
    impact:
      "Excesso de alertas leva à fadiga e a alertas ignorados. Regras sem teste deixam lacunas silenciosas.",
    prevention:
      "Mapeia para ATT&CK, testa com Atomic Red Team em laboratório, revê falsos positivos e versiona a regra com dono e data.",
    instructions: "Escolhe a regra que descreve melhor o comportamento suspeito.",
    sampleLabel: "Eventos fictícios",
    sample: [
      "powershell.exe -NoProfile -EncodedCommand SQBFAFgA...",
      "parent: winword.exe",
      "user: utilizador-ficticio",
      "host: LAB-01",
    ],
    question: "Qual deteção é mais específica e acionável?",
    options: [
      {
        label: "PowerShell com comando codificado lançado por um processador de texto, no mesmo host e utilizador.",
        correct: true,
        why: "Correto. Combina comportamento, processo pai e contexto; continua a exigir validação e tratamento de falsos positivos.",
      },
      {
        label: "Qualquer execução de powershell.exe.",
        correct: false,
        why: "Demasiado ampla: administração legítima usa PowerShell constantemente.",
      },
      {
        label: "Qualquer processo com o utilizador utilizador-ficticio.",
        correct: false,
        why: "Não descreve o comportamento suspeito e gera ruído.",
      },
    ],
  },
  {
    id: "engenharia-social",
    number: "13",
    title: "Reconhecer engenharia social",
    kicker: "Fatores humanos",
    concept:
      "Engenharia social explora autoridade, urgência, reciprocidade e medo de consequências. O objetivo é obter uma ação, não informação.",
    problem:
      "Uma mensagem pode vir de um canal legítimo, mas pedir uma exceção ao processo. A confiança no canal não valida o pedido.",
    impact:
      "Pagamentos fraudulentos, divulgação de dados e alteração de acessos acontecem muitas vezes sem qualquer malware.",
    prevention:
      "Define processos de verificação independentes para pagamentos e acessos, treina equipas e cria um canal simples para reportar suspeitas sem vergonha.",
    instructions: "Lê a mensagem fictícia e escolhe a resposta mais segura.",
    sampleLabel: "Mensagem fictícia",
    sample: [
      "Olá, sou o novo diretor financeiro.",
      "Estou numa reunião e não consigo aceder ao email antigo.",
      "Preciso que aprove o pagamento urgente ao fornecedor habitual.",
      "Não ligues agora; responde com o IBAN confirmado. Obrigado.",
    ],
    question: "Qual é a resposta mais segura?",
    options: [
      {
        label: "Não executar o pedido e confirmar por um canal independente, seguindo o processo de pagamentos.",
        correct: true,
        why: "Correto. A urgência e a exceção ao processo são o ataque; a verificação independente é o controlo.",
      },
      {
        label: "Responder com o IBAN, porque o pedido vem de um diretor.",
        correct: false,
        why: "A autoridade alegada não é prova de identidade. Nunca envies dados financeiros por um canal não verificado.",
      },
      {
        label: "Ignorar a mensagem sem a reportar.",
        correct: false,
        why: "Ignorar protege-te, mas não protege a organização. Reporta para que outras pessoas sejam avisadas.",
      },
    ],
  },
];
