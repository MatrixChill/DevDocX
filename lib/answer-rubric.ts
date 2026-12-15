/**
 * Structural review of a model answer.
 *
 * The previous validator accepted a reply only when a raw keyword list happened
 * to appear. The real Groq sample showed why that is wrong: every answer
 * finished normally, but the checker missed the section because the model wrote
 * "verificação" instead of "critério". This rubric asks whether the answer
 * contains the work: a plan, concrete files or code, parameter values,
 * verification and stated limits. It is independent of headings, language and
 * Markdown formatting.
 */

export type AnswerCheckId = "plan" | "code" | "parameters" | "verification" | "limits" | "structure";

export type AnswerCheck = {
  id: AnswerCheckId;
  pt: string;
  en: string;
  weight: number;
  score: 0 | 1 | 2;
  evidence: string[];
};

export type AnswerResult = {
  score: number;
  passed: boolean;
  checks: AnswerCheck[];
  characters: number;
  codeBlocks: number;
  bullets: number;
};

function normalise(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function hits(text: string, terms: string[]) {
  return terms.filter((term) => text.includes(normalise(term)));
}

const PLAN = [
  "passo",
  "steps",
  "plano",
  "plan",
  "primeiro",
  "first",
  "depois",
  "then",
  "1.",
  "2.",
  "1)",
  "2)",
];

const CODE = [
  "```",
  ".tsx",
  ".ts",
  ".css",
  ".js",
  "componente",
  "component",
  "funcao",
  "function",
  "classe",
  "class",
  "const ",
  "import ",
  "npm ",
  "npx ",
  "git ",
  "diff --git",
  "shader",
  "uniform ",
  "canvas",
  "endpoint",
  "schema",
];

const PARAMETERS = [
  "parametro",
  "parameter",
  "prop ",
  "props",
  "valor",
  "value",
  "opcao",
  "option",
  "configura",
  "configure",
  "variavel",
  "variable",
  "token",
  "unidade",
  "unit",
  "intervalo",
  "range",
];

const VERIFICATION = [
  "teste",
  "test",
  "verifica",
  "verify",
  "valid",
  "executa",
  "run ",
  "npm run",
  "npx ",
  "mede",
  "measure",
  "lighthouse",
  "playwright",
  "vitest",
  "build",
  "typecheck",
  "lint",
  "confirma",
  "confirm",
  "revisao",
  "review",
];

const LIMITS = [
  "limit",
  "nao foi possivel",
  "not possible",
  "nao verificado",
  "not verified",
  "nao testado",
  "not tested",
  "risco",
  "risk",
  "depende",
  "depends",
  "assume",
  "assumption",
  "sem gpu",
  "without gpu",
  "fora do ambito",
  "out of scope",
  "limitation",
  "ressalva",
  "caveat",
  "nao garante",
  "does not guarantee",
];

function marks(value: number, twoAt: number, oneAt = 1): 0 | 1 | 2 {
  if (value >= twoAt) return 2;
  if (value >= oneAt) return 1;
  return 0;
}

/**
 * `locale` is not used to demand one language: an English answer to a
 * Portuguese brief is still an answer. It is accepted for future callers that
 * want to report the detected language.
 */
export function evaluateAnswer(text: string): AnswerResult {
  const clean = normalise(text);
  const characters = text.trim().length;
  const codeBlocks = Math.floor((text.match(/```/g) ?? []).length / 2);
  const bullets = (text.match(/^\s*(?:[-*]|\d+[.)])\s+/gm) ?? []).length;
  const headings = (text.match(/^#{1,6}\s+/gm) ?? []).length;

  const planHits = hits(clean, PLAN);
  const codeHits = hits(clean, CODE);
  const parameterHits = hits(clean, PARAMETERS);
  const verificationHits = hits(clean, VERIFICATION);
  const limitHits = hits(clean, LIMITS);

  const checks: AnswerCheck[] = [
    {
      id: "plan",
      pt: "Plano ou passos ordenados",
      en: "Plan or ordered steps",
      weight: 1.2,
      score: marks(planHits.length + (bullets >= 3 ? 1 : 0), 3, 1),
      evidence: [...planHits.slice(0, 3), ...(bullets >= 3 ? [`${bullets} itens`] : [])],
    },
    {
      id: "code",
      pt: "Código, ficheiros ou comandos concretos",
      en: "Concrete code, files or commands",
      weight: 1.6,
      score: marks(codeHits.length + codeBlocks, 3, 1),
      evidence: [...(codeBlocks ? [`${codeBlocks} blocos de código`] : []), ...codeHits.slice(0, 3)],
    },
    {
      id: "parameters",
      pt: "Parâmetros e valores explicados",
      en: "Parameters and values explained",
      weight: 1,
      score: marks(parameterHits.length, 2, 1),
      evidence: parameterHits.slice(0, 3),
    },
    {
      id: "verification",
      pt: "Verificação executável",
      en: "Executable verification",
      weight: 1.2,
      score: marks(verificationHits.length, 2, 1),
      evidence: verificationHits.slice(0, 3),
    },
    {
      id: "limits",
      pt: "Limites declarados",
      en: "Stated limits",
      weight: 0.8,
      score: marks(limitHits.length, 2, 1),
      evidence: limitHits.slice(0, 3),
    },
    {
      id: "structure",
      pt: "Estrutura legível",
      en: "Readable structure",
      weight: 0.6,
      score: marks(headings + (bullets >= 4 ? 2 : bullets >= 2 ? 1 : 0), 3, 1),
      evidence: [
        ...(headings ? [`${headings} títulos`] : []),
        ...(bullets ? [`${bullets} itens`] : []),
      ],
    },
  ];

  const totalWeight = checks.reduce((sum, check) => sum + check.weight, 0);
  const earned = checks.reduce((sum, check) => sum + (check.score / 2) * check.weight, 0);
  const score = Math.round((earned / totalWeight) * 100);
  const byId = new Map(checks.map((check) => [check.id, check]));
  const passed =
    characters >= 400 &&
    score >= 65 &&
    (byId.get("plan")?.score ?? 0) >= 1 &&
    (byId.get("code")?.score ?? 0) >= 1 &&
    (byId.get("verification")?.score ?? 0) >= 1;

  return { score, passed, checks, characters, codeBlocks, bullets };
}
