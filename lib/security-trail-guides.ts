import type { SecurityTrail } from "@/lib/security-trails";

export type SecurityTrailGuide = {
  /** The literal first action for someone who has never done this. */
  start: string;
  /** Realistic study time for the trail as written, not for mastery. */
  time: string;
  /** Where the practice is lawful and controlled. */
  practice: string;
  /** Questions the learner can answer without a tool to prove understanding. */
  assessment: string[];
};

/**
 * Per-trail orientation for beginners. Kept separate from the trail prose so a
 * translation cannot silently drop the practical instructions, and so the
 * integrity test can require every trail to have both editions.
 */
export const SECURITY_TRAIL_GUIDES: Record<string, Record<"pt" | "en", SecurityTrailGuide>> = {
  "iniciacao-ciberseguranca": {
    pt: {
      start: "Começa pela ética e pelo modelo de ameaça, não por uma ferramenta. Lê a primeira etapa e resolve os três primeiros laboratórios antes de avançar para redes.",
      time: "6–8 horas",
      practice: "Security Lab e percursos gratuitos introdutórios do OverTheWire e TryHackMe, sempre em ambientes de treino.",
      assessment: [
        "Explicas a diferença entre autenticação, autorização e auditoria?",
        "Identificas o domínio registável num URL com vários subdomínios?",
        "Consegues escrever um modelo de ameaça de uma página sem dados reais?",
      ],
    },
    en: {
      start: "Start with ethics and the threat model, not a tool. Read the first stage and complete the first three labs before moving on to networks.",
      time: "6–8 hours",
      practice: "Security Lab and free introductory OverTheWire and TryHackMe paths, always in training environments.",
      assessment: [
        "Can you explain authentication, authorisation and auditing?",
        "Can you find the registrable domain in a URL with several subdomains?",
        "Can you write a one-page threat model with no real data?",
      ],
    },
  },
  "hacking-etico": {
    pt: {
      start: "Só comeces aqui depois de saberes ler HTTP e navegar num terminal Linux. A primeira tarefa é escrever um âmbito, não correr um scanner.",
      time: "10–14 horas",
      practice: "Aplicações vulneráveis que executas localmente (Juice Shop) e máquinas de treino com âmbito explícito.",
      assessment: [
        "Listas os alvos, exclusões e critérios de paragem de um teste?",
        "Justificas a severidade de uma falha com impacto, não com fama?",
        "Sabes o que fazer quando encontras dados de terceiros?",
      ],
    },
    en: {
      start: "Only start once you can read HTTP and navigate a Linux terminal. The first task is writing a scope, not running a scanner.",
      time: "10–14 hours",
      practice: "Vulnerable applications you run locally (Juice Shop) and training machines with an explicit scope.",
      assessment: [
        "Can you list targets, exclusions and stop criteria for an assessment?",
        "Can you justify severity by impact, not by reputation?",
        "Do you know what to do if you encounter third-party data?",
      ],
    },
  },
  "seguranca-aplicacoes-web": {
    pt: {
      start: "Parte de uma aplicação que já consegues executar. Antes de atacar, identifica entradas, sessões e decisões de autorização no código.",
      time: "8–12 horas",
      practice: "OWASP Juice Shop local e laboratórios do PortSwigger Web Security Academy.",
      assessment: [
        "Corriges uma consulta concatenada sem mudar o comportamento funcional?",
        "Desenhas uma matriz de autorização para três papéis?",
        "Interpretas violações de uma CSP em report-only?",
      ],
    },
    en: {
      start: "Start from an application you can already run. Before attacking it, identify inputs, sessions and authorisation decisions in the code.",
      time: "8–12 hours",
      practice: "Local OWASP Juice Shop and PortSwigger Web Security Academy labs.",
      assessment: [
        "Can you fix a concatenated query without changing functional behaviour?",
        "Can you design an authorisation matrix for three roles?",
        "Can you interpret report-only CSP violations?",
      ],
    },
  },
  "bug-bounty": {
    pt: {
      start: "Lê três políticas de programa antes de tocar em qualquer alvo. Se o âmbito não for claro, pergunta; a resposta faz parte do trabalho.",
      time: "6–10 horas",
      practice: "Programas com âmbito público, contas próprias e dados de teste. Nunca dados de outros utilizadores.",
      assessment: [
        "Identificas o que está fora do âmbito num programa real?",
        "Escreves uma reprodução mínima sem dados sensíveis?",
        "Sabes quando parar e escalar em vez de continuar a testar?",
      ],
    },
    en: {
      start: "Read three programme policies before touching any target. If the scope is unclear, ask; the answer is part of the work.",
      time: "6–10 hours",
      practice: "Programmes with a public scope, your own accounts and test data. Never other users' data.",
      assessment: [
        "Can you identify what is out of scope in a real programme?",
        "Can you write a minimal reproduction without sensitive data?",
        "Do you know when to stop and escalate instead of testing further?",
      ],
    },
  },
  "blue-team": {
    pt: {
      start: "Começa pelo inventário e pelos logs. Sem linha de base, um alerta é apenas um evento com boa publicidade.",
      time: "8–12 horas",
      practice: "Security Lab (logs e deteção), conjuntos de dados sintéticos e o teu próprio laboratório.",
      assessment: [
        "Constróis uma linha temporal a partir de cinco eventos?",
        "Escreves uma regra com dono, data e tratamento de falsos positivos?",
        "Distinguishes um erro isolado de uma sequência suspeita?",
      ],
    },
    en: {
      start: "Start with inventory and logs. Without a baseline, an alert is just an event with good publicity.",
      time: "8–12 hours",
      practice: "Security Lab (logs and detection), synthetic datasets and your own lab.",
      assessment: [
        "Can you build a timeline from five events?",
        "Can you write a rule with an owner, a date and false-positive handling?",
        "Can you distinguish one error from a suspicious sequence?",
      ],
    },
  },
  "red-team": {
    pt: {
      start: "Não comeces aqui. Este percurso exige hacking ético e Blue Team básico; a primeira entrega é um conjunto de regras de empenho aprovadas.",
      time: "12–20 horas",
      practice: "Laboratório isolado e autorizado, com técnicas mapeadas e deteções esperadas. Nunca sistemas de terceiros.",
      assessment: [
        "Escreves regras de empenho com proibições e contactos de paragem?",
        "Mapeias uma técnica para uma deteção e uma correção?",
        "Explicas o resultado à defesa sem expor dados sensíveis?",
      ],
    },
    en: {
      start: "Do not start here. This trail requires ethical hacking and basic Blue Team; the first deliverable is an approved set of rules of engagement.",
      time: "12–20 hours",
      practice: "An isolated, authorised lab with mapped techniques and expected detections. Never third-party systems.",
      assessment: [
        "Can you write rules of engagement with prohibitions and stop contacts?",
        "Can you map a technique to a detection and a fix?",
        "Can you brief the defence team without exposing sensitive data?",
      ],
    },
  },
  "engenharia-inversa": {
    pt: {
      start: "Começa pelo formato do ficheiro e pela análise estática. Um debugger só faz sentido depois de saberes o que estás a observar.",
      time: "10–16 horas",
      practice: "Binários de treino, software próprio e firmware que tens autorização para examinar, num ambiente isolado.",
      assessment: [
        "Identificas arquitetura, secções e imports de um binário?",
        "Explicas uma função em pseudocódigo e o que não conseguiste provar?",
        "Preservas hashes e versões no relatório?",
      ],
    },
    en: {
      start: "Start with the file format and static analysis. A debugger only makes sense once you know what you are observing.",
      time: "10–16 hours",
      practice: "Training binaries, your own software and firmware you are authorised to examine, in an isolated environment.",
      assessment: [
        "Can you identify a binary's architecture, sections and imports?",
        "Can you explain a function in pseudocode and what you could not prove?",
        "Do you preserve hashes and versions in the report?",
      ],
    },
  },
  "analise-forense": {
    pt: {
      start: "Começa pela preservação: origem, hash e cópia de trabalho. Nenhuma ferramenta corrige uma prova que já alteraste.",
      time: "8–12 horas",
      practice: "Imagens de disco e capturas sintéticas, ou material para o qual tens autorização escrita.",
      assessment: [
        "Registas a cadeia de custódia e o fuso horário usado?",
        "Separas artefacto observado de interpretação?",
        "Indicas pelo menos uma limitação da análise?",
      ],
    },
    en: {
      start: "Start with preservation: provenance, hash and a working copy. No tool repairs evidence you already altered.",
      time: "8–12 hours",
      practice: "Synthetic disk images and captures, or material for which you have written authorisation.",
      assessment: [
        "Do you record the chain of custody and the time zone used?",
        "Do you separate an observed artefact from an interpretation?",
        "Do you state at least one limitation of the analysis?",
      ],
    },
  },
  "seguranca-redes": {
    pt: {
      start: "Começa por TCP/IP, DNS e HTTP. Só depois captura tráfego de uma rede que controlas ou para a qual tens autorização.",
      time: "8–12 horas",
      practice: "A tua própria rede, capturas de treino e tráfego sintético; nunca Wi-Fi de terceiros.",
      assessment: [
        "Explicas um handshake e um pedido DNS numa captura?",
        "Justificas a segmentação de uma rede fictícia?",
        "Reconheces os limites legais de uma captura?",
      ],
    },
    en: {
      start: "Start with TCP/IP, DNS and HTTP. Only then capture traffic on a network you control or are authorised to observe.",
      time: "8–12 hours",
      practice: "Your own network, training captures and synthetic traffic; never someone else's Wi-Fi.",
      assessment: [
        "Can you explain a handshake and a DNS request in a capture?",
        "Can you justify the segmentation of a fictional network?",
        "Do you recognise the legal limits of a capture?",
      ],
    },
  },
  devsecops: {
    pt: {
      start: "Começa por impedir segredos no histórico e por perceber as dependências que já usas. O pipeline vem depois do inventário.",
      time: "6–10 horas",
      practice: "Um repositório fictício, imagens locais e um pipeline que podes executar sem tocar em produção.",
      assessment: [
        "Adicionas um scan de segredos sem bloquear todos os commits?",
        "Escreves uma exceção com dono, justificação e prazo?",
        "Distinguishes um alerta de dependência de uma vulnerabilidade explorável?",
      ],
    },
    en: {
      start: "Start by keeping secrets out of history and understanding the dependencies you already use. The pipeline comes after the inventory.",
      time: "6–10 hours",
      practice: "A fictional repository, local images and a pipeline you can run without touching production.",
      assessment: [
        "Can you add a secret scan without blocking every commit?",
        "Can you write an exception with an owner, a justification and an expiry?",
        "Can you distinguish a dependency alert from an exploitable vulnerability?",
      ],
    },
  },
  osint: {
    pt: {
      start: "Começa pela pergunta e pelos limites: o que não vais procurar e como guardas evidência. OSINT não é vigilância.",
      time: "6–8 horas",
      practice: "Fontes públicas, casos fictícios e os teus próprios dados; não investigues pessoas sem base legal.",
      assessment: [
        "Distinguishes fonte primária de agregador?",
        "Confirmas uma data e um local com mais do que uma fonte?",
        "Removes dados pessoais dos teus registos?",
      ],
    },
    en: {
      start: "Start with the question and the limits: what you will not look for and how you store evidence. OSINT is not surveillance.",
      time: "6–8 hours",
      practice: "Public sources, fictional cases and your own data; do not investigate people without a legal basis.",
      assessment: [
        "Can you distinguish a primary source from an aggregator?",
        "Can you confirm a date and place with more than one source?",
        "Do you remove personal data from your notes?",
      ],
    },
  },
  criptografia: {
    pt: {
      start: "Começa por hashing e por cifra autenticada. Não implementes primitivas: aprende a escolher, configurar e verificar bibliotecas auditadas.",
      time: "8–12 horas",
      practice: "Security Lab e exercícios locais com bibliotecas auditadas; nunca dados reais em demonstrações.",
      assessment: [
        "Distinguishes hash, cifra e assinatura?",
        "Explicas porque um nonce repetido quebra AES-GCM?",
        "Sabes onde guardar e como rodar uma chave?",
      ],
    },
    en: {
      start: "Start with hashing and authenticated encryption. Do not implement primitives: learn to choose, configure and verify audited libraries.",
      time: "8–12 hours",
      practice: "Security Lab and local exercises with audited libraries; never real data in demonstrations.",
      assessment: [
        "Can you distinguish a hash, a cipher and a signature?",
        "Can you explain why a repeated nonce breaks AES-GCM?",
        "Do you know where to store and how to rotate a key?",
      ],
    },
  },
};

export function securityTrailGuide(
  slug: string,
  locale: "pt" | "en",
): SecurityTrailGuide | undefined {
  return SECURITY_TRAIL_GUIDES[slug]?.[locale];
}

/** Catalogue slugs referenced by a trail, deduplicated in first-seen order. */
export function trailToolSlugs(trail: SecurityTrail): string[] {
  const seen = new Set<string>();
  for (const step of trail.steps) {
    for (const slug of step.resources) seen.add(slug);
  }
  for (const slug of trail.project.resources) seen.add(slug);
  return [...seen];
}
