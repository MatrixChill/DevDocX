/**
 * Per-prompt quality evidence.
 *
 * The rubric in `lib/prompt-rubric.ts` checks structure. It cannot tell whether
 * a model understood the task, so a representative sample was sent to the
 * configured Groq model for an individual review. Nothing here is inferred:
 * missing evidence stays missing and `compiled`/`tested` remain false until a
 * real build or test produces evidence.
 */

export type PromptEvidence = {
  model?: {
    name: string;
    reviewedAt: string;
    scores: { specificity: number; correctness: number; depth: number; goalFit: number };
    verdict: "usable" | "needs-work" | "unsafe";
    issues: string[];
  };
  compiled: boolean;
  tested: boolean;
  notePt: string;
  noteEn: string;
};

export const PROMPT_EVIDENCE: Record<string, PromptEvidence> = {
  "website-produto-identidade": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 5, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["Pediu uma stack explícita, mas a stack é uma variável preenchida pelo utilizador."],
    },
    compiled: false,
    tested: false,
    notePt: "Avaliação individual do texto; a stack e o prazo são variáveis, não omissões. Nenhuma implementação foi gerada ou compilada.",
    noteEn: "Individual text review; stack and deadline are variables, not omissions. No implementation was generated or compiled.",
  },
  "componente-react-acessivel": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 5, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["Pediu valores concretos para variáveis e integração com CI, que o prompt deixa ao projeto."],
    },
    compiled: true,
    tested: true,
    notePt: "Projeto isolado: o modelo gerou um componente Tabs de 110 linhas a partir deste prompt; compilou com `tsc --strict` (0 erros) e passou um teste Chromium de papéis, ARIA, seleção, tabindex móvel, clique, setas, Home e End. Foram necessárias duas correções do modelo (foco e tipo do `ref`). Limites: teclado simulado, sem leitor de écran real, Safari ou axe; só este prompt tem implementação executada.",
    noteEn: "Isolated project: the model generated a 110-line Tabs component from this prompt; it compiled with `tsc --strict` (0 errors) and passed a Chromium test of roles, ARIA, selection, roving tabindex, click, arrows, Home and End. Two model corrections were required (focus and `ref` typing). Limits: simulated keyboard, no real screen reader, Safari or axe; only this prompt has a running implementation.",
  },
  "liquid-glass-controlado": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 5, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["Não fixa um orçamento de filtros; a medição é pedida ao projeto."],
    },
    compiled: false,
    tested: false,
    notePt: "Avaliação individual do texto. O prompt pede contraste e medição, mas não foi executado contra um browser real.",
    noteEn: "Individual text review. The prompt asks for contrast measurement but was not run against a real browser.",
  },
  "motion-graphics-cinetica": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 4, depth: 3, goalFit: 4 },
      verdict: "needs-work",
      issues: [
        "Formato de ficheiro e ferramenta de render não estão fixos.",
        "A avaliação considerou ambígua a restrição de não usar serviços pagos.",
      ],
    },
    compiled: false,
    tested: false,
    notePt: "Único prompt da amostra marcado como needs-work. A ferramenta e o formato são variáveis; a restrição de custo é intencional. O texto deve ser revisto antes de ser apresentado como exemplo de vídeo fechado.",
    noteEn: "The only sample marked needs-work. Tool and format are variables; the cost restriction is intentional. The text needs revision before being presented as a closed video recipe.",
  },
  "cena-3d-otica-web": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 4, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["Limiares de desempenho são relativos ao dispositivo e precisam de medição real."],
    },
    compiled: false,
    tested: false,
    notePt: "Avaliação individual do texto; nenhuma cena Three.js foi gerada, compilada ou medida neste dispositivo.",
    noteEn: "Individual text review; no Three.js scene was generated, compiled or measured on this device.",
  },
  "briefing-claude-codex": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 5, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["Assume acesso de leitura e escrita do agente; o prompt deve declarar o âmbito permitido."],
    },
    compiled: false,
    tested: false,
    notePt: "Avaliação individual do texto. Nenhum agente recebeu o briefing nem alterou o repositório.",
    noteEn: "Individual text review. No agent received the brief or changed the repository.",
  },
  "auditoria-seguranca-defensiva": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 4, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["Não fixa um limite de tempo ou de ferramentas; a auditoria real depende do âmbito."],
    },
    compiled: false,
    tested: false,
    notePt: "Avaliação individual do texto. Não foi executada uma auditoria real nem foram corridas ferramentas de segurança contra este repositório.",
    noteEn: "Individual text review. No real audit was performed and no security tools were run against this repository.",
  },
  "testes-e2e-playwright": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 5, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["Pediu o framework, que já está nomeado no título e nos requisitos."],
    },
    compiled: false,
    tested: false,
    notePt: "Avaliação individual do texto. Os testes descritos não foram gerados a partir do prompt; a suite existente foi escrita à mão.",
    noteEn: "Individual text review. The described tests were not generated from the prompt; the existing suite was written by hand.",
  },
  "debug-sistematico": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 5, correctness: 4, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["Assume acesso ao código e ao ambiente; o prompt deve declarar o que fazer sem eles."],
    },
    compiled: false,
    tested: false,
    notePt: "Avaliação individual do texto. Nenhum diagnóstico foi executado pelo modelo.",
    noteEn: "Individual text review. No diagnosis was performed by the model.",
  },
  "lcp-custo-gpu": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 5, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["Não define tratamento de dados; o prompt trabalha com métricas, não com dados pessoais."],
    },
    compiled: false,
    tested: false,
    notePt: "Avaliação individual do texto. As medições deste relatório foram feitas com Lighthouse e Playwright, não pelo modelo.",
    noteEn: "Individual text review. The measurements in this report came from Lighthouse and Playwright, not from the model.",
  },
  "dashboard-sem-ruido": {
    model: {
      name: "openai/gpt-oss-20b via Groq",
      reviewedAt: "2026-12-06",
      scores: { specificity: 4, correctness: 5, depth: 4, goalFit: 5 },
      verdict: "usable",
      issues: ["A fonte de dados é uma variável; o prompt não deve inventar métricas."],
    },
    compiled: false,
    tested: false,
    notePt: "Avaliação individual do texto; nenhum dashboard foi gerado ou compilado.",
    noteEn: "Individual text review; no dashboard was generated or compiled.",
  },
};
