/**
 * Compact threat/defence chains for the local labs.
 *
 * These are diagrams, not evidence: each one names the smallest sequence of
 * concepts a learner must be able to explain. They live apart from the lab prose
 * so both language editions share one structure and cannot drift.
 */
export type LabDiagram = { nodes: string[]; caption: string };

export const SECURITY_LAB_DIAGRAMS: Record<string, Record<"pt" | "en", LabDiagram>> = {
  "email-fraudulento": {
    pt: {
      nodes: ["Remetente falsificado", "Urgência", "Link para outro domínio", "Credencial"],
      caption: "A cadeia quebra-se no domínio. Confirma-o antes de clicar, não depois.",
    },
    en: {
      nodes: ["Forged sender", "Urgency", "Link to another domain", "Credential"],
      caption: "The chain breaks at the domain. Verify it before clicking, not after.",
    },
  },
  "url-suspeito": {
    pt: {
      nodes: ["Texto do subdomínio", "Domínio registável", "Caminho", "Página falsa"],
      caption: "Lê o domínio da direita para a esquerda até à primeira barra.",
    },
    en: {
      nodes: ["Subdomain text", "Registrable domain", "Path", "Fake page"],
      caption: "Read the domain right to left, up to the first slash.",
    },
  },
  passwords: {
    pt: {
      nodes: ["Palavra-passe única", "Gestor", "MFA", "Fuga contida"],
      caption: "A reutilização transforma uma fuga local numa onda de acessos.",
    },
    en: {
      nodes: ["Unique password", "Manager", "MFA", "Contained breach"],
      caption: "Reuse turns one local breach into a wave of account takeovers.",
    },
  },
  hashing: {
    pt: {
      nodes: ["Entrada", "SHA-256", "Resumo fixo", "Efeito avalanche"],
      caption: "O hash prova integridade; não foi desenhado para esconder palavras-passe.",
    },
    en: {
      nodes: ["Input", "SHA-256", "Fixed digest", "Avalanche effect"],
      caption: "A hash proves integrity; it was not designed to hide passwords.",
    },
  },
  encriptacao: {
    pt: {
      nodes: ["Texto", "Chave", "Cifra", "Autenticação da mensagem"],
      caption: "Confidencialidade sem autenticação não deteta alterações.",
    },
    en: {
      nodes: ["Plaintext", "Key", "Cipher", "Message authentication"],
      caption: "Confidentiality without authentication cannot detect tampering.",
    },
  },
  "headers-http": {
    pt: {
      nodes: ["Resposta HTTP", "CSP", "HSTS", "Cookie seguro"],
      caption: "Cabeçalhos reduzem a superfície do browser; não substituem validação no servidor.",
    },
    en: {
      nodes: ["HTTP response", "CSP", "HSTS", "Secure cookie"],
      caption: "Headers shrink the browser surface; they do not replace server validation.",
    },
  },
  "cookies-sessoes": {
    pt: {
      nodes: ["Cookie", "Secure", "HttpOnly", "SameSite"],
      caption: "Cada atributo fecha uma via diferente de exposição da sessão.",
    },
    en: {
      nodes: ["Cookie", "Secure", "HttpOnly", "SameSite"],
      caption: "Each attribute closes a different path of session exposure.",
    },
  },
  mfa: {
    pt: {
      nodes: ["Palavra-passe", "Fator independente", "Domínio", "Sessão"],
      caption: "FIDO2 liga a credencial ao domínio; um código pode ser reencaminhado.",
    },
    en: {
      nodes: ["Password", "Independent factor", "Domain", "Session"],
      caption: "FIDO2 binds the credential to the domain; a code can be relayed.",
    },
  },
  "codigo-vulneravel": {
    pt: {
      nodes: ["Entrada", "Consulta parametrizada", "Base de dados", "Menor privilégio"],
      caption: "Separar código de dados resolve a injeção; limitar permissões reduz o impacto.",
    },
    en: {
      nodes: ["Input", "Parameterised query", "Database", "Least privilege"],
      caption: "Separating code from data fixes injection; limiting permissions reduces impact.",
    },
  },
  permissoes: {
    pt: {
      nodes: ["Pedido", "Identidade", "Recurso", "Ação permitida"],
      caption: "O servidor decide por identidade, recurso e ação — não pela origem do pedido.",
    },
    en: {
      nodes: ["Request", "Identity", "Resource", "Permitted action"],
      caption: "The server decides by identity, resource and action — not by request origin.",
    },
  },
  logs: {
    pt: {
      nodes: ["Evento", "Hora", "Origem", "Sequência"],
      caption: "Um erro isolado é ruído; a sequência com uma ação sensível é o sinal.",
    },
    en: {
      nodes: ["Event", "Time", "Source", "Sequence"],
      caption: "One error is noise; the sequence followed by a sensitive action is the signal.",
    },
  },
  deteccao: {
    pt: {
      nodes: ["Comportamento", "Processo pai", "Contexto", "Regra"],
      caption: "Uma regra útil descreve comportamento observável e aceita revisão.",
    },
    en: {
      nodes: ["Behaviour", "Parent process", "Context", "Rule"],
      caption: "A useful rule describes observable behaviour and accepts revision.",
    },
  },
  "engenharia-social": {
    pt: {
      nodes: ["Autoridade", "Urgência", "Exceção ao processo", "Verificação independente"],
      caption: "A confiança no canal não valida o pedido; o processo sim.",
    },
    en: {
      nodes: ["Authority", "Urgency", "Exception to process", "Independent verification"],
      caption: "Trust in the channel does not validate the request; the process does.",
    },
  },
};

export function securityLabDiagram(id: string, locale: "pt" | "en"): LabDiagram | undefined {
  return SECURITY_LAB_DIAGRAMS[id]?.[locale];
}
