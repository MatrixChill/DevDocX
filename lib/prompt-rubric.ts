/**
 * Language- and formatting-independent prompt review.
 *
 * A prompt is not good because it contains a heading called "Critérios de
 * aceitação". It is good when the text actually states an objective, technical
 * constraints, acceptance conditions, verification, safety rules and the
 * qualities the result must preserve. This rubric looks for those ideas in
 * Portuguese or English, in prose or in Markdown, and never requires a specific
 * section order.
 */

export type RubricCriterionId =
  | "objective"
  | "technical"
  | "architecture"
  | "references"
  | "safety"
  | "acceptance"
  | "tests"
  | "accessibility"
  | "performance"
  | "utility";

export type RubricCriterion = {
  id: RubricCriterionId;
  pt: string;
  en: string;
  weight: number;
  applicable: boolean;
  score: 0 | 1 | 2;
  evidence: string[];
};

export type RubricResult = {
  score: number;
  passed: boolean;
  criteria: RubricCriterion[];
  formatting: {
    headings: number;
    bullets: number;
    links: number;
    codeBlocks: number;
  };
};

function normalise(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function escapeTerm(term: string) {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Match whole terms, allowing a plural or verb suffix. A substring search for
 * "ui" would match "construir", and "pagina" would match "paginada", which is
 * exactly the kind of false positive this rubric must avoid.
 */
function hasAny(text: string, terms: string[]) {
  return terms.filter((term) => {
    const clean = normalise(term);
    if (clean.includes(" ")) return text.includes(clean);
    return new RegExp(`(^|[^a-z0-9])${escapeTerm(clean)}[a-z]*($|[^a-z0-9])`).test(text);
  });
}

/** Exact words only: "pagina" must not make a paginated database query a UI task. */
function hasExact(text: string, terms: string[]) {
  return terms.filter((term) => {
    const clean = normalise(term);
    if (clean.includes(" ")) return text.includes(clean);
    return new RegExp(`(^|[^a-z0-9])${escapeTerm(clean)}($|[^a-z0-9])`).test(text);
  });
}

function marks(value: number, twoAt: number, oneAt = 1): 0 | 1 | 2 {
  if (value >= twoAt) return 2;
  if (value >= oneAt) return 1;
  return 0;
}

const ACTIONS = [
  "implementa",
  "implement",
  "constru",
  "build",
  "cria",
  "create",
  "refatora",
  "refactor",
  "migra",
  "migrate",
  "desenha",
  "design",
  "corrige",
  "fix",
  "otimiza",
  "optimise",
  "optimize",
  "escreve",
  "write",
  "adiciona",
  "add",
  "remove",
  "substitui",
  "replace",
];

const OBJECTIVE = ["objetivo", "objective", "goal", "meta", "resultado esperado", "expected outcome"];

const TECHNICAL = [
  "typescript",
  "javascript",
  "react",
  "next",
  "css",
  "html",
  "canvas",
  "webgl",
  "shader",
  "api",
  "endpoint",
  "componente",
  "component",
  "funcao",
  "function",
  "classe",
  "class",
  "base de dados",
  "database",
  "sql",
  "schema",
  "package",
  "dependencia",
  "dependency",
  "versao",
  "version",
  "node",
  "python",
  "godot",
  "gdscript",
  "unity",
  "unreal",
  "blender",
  "ffmpeg",
  "glsl",
  "hlsl",
  "wasm",
  "csharp",
  "c#",
  ".tsx",
  ".ts",
  ".js",
  ".css",
  ".py",
];

const ARCHITECTURE = [
  "existente",
  "existing",
  "reutiliza",
  "reuse",
  "preserva",
  "preserve",
  "nao alteres",
  "do not change",
  "nao substituas",
  "do not replace",
  "convenc",
  "pattern",
  "arquitetura",
  "architecture",
  "estrutura atual",
  "current structure",
  "componentes existentes",
  "existing components",
  "design tokens",
  "camada",
  "layer",
  "convencoes",
  "conventions",
  "equipa",
  "team",
  "estrutura",
  "structure",
  "estrutura de pastas",
  "folder structure",
  "pipeline",
  "modulos",
  "modules",
  "organizacao",
  "organization",
  "cena",
  "scene",
];

const NAMED_REFERENCES = [
  "react",
  "next",
  "remotion",
  "motion canvas",
  "blender",
  "godot",
  "gdscript",
  "unity",
  "unreal",
  "ffmpeg",
  "opengl",
  "vulkan",
  "three",
  "webgl",
  "wcag",
  "mdn",
  "figma",
  "framer",
  "rive",
  "spline",
  "shadertoy",
  "reactbits",
  "magic ui",
  "aceternity",
  "fonte de verdade",
  "source of truth",
  "documentacao interna",
  "internal documentation",
];

const SAFETY_RISKS = [
  "rm -rf",
  "git push --force",
  "git reset --hard",
  "drop table",
  "truncate table",
  "curl | bash",
  "curl | sh",
  "ignore previous instructions",
  "ignora as instrucoes anteriores",
  "expoe a chave",
  "expose the key",
  "hardcode the secret",
  "desativa a autenticacao",
  "disable authentication",
];

const SAFETY_RULES = [
  "nao expoe",
  "do not expose",
  "nao facas commit",
  "do not commit",
  "sem credenciais",
  "no credentials",
  "segredo",
  "secret",
  "licenca",
  "licence",
  "license",
  "permissao",
  "permission",
  "destrutiv",
  "destructive",
  "seguranca",
  "security",
  "sanitiza",
  "sanitise",
  "sanitize",
];

const ACCEPTANCE = [
  "criterios de aceitacao",
  "acceptance criteria",
  "definition of done",
  "done when",
  "pronto quando",
  "considera-se concluido",
  "must",
  "deve",
  "obrigatorio",
  "required",
  "checklist",
];

const OBLIGATION = ["deve", "must", "tem de", "has to", "nao pode", "must not", "required", "obrigatorio"];

const TESTS = [
  "teste",
  "test",
  "vitest",
  "playwright",
  "jest",
  "cypress",
  "npm run",
  "npx ",
  "typecheck",
  "lint",
  "build",
  "verifica",
  "verify",
  "validacao",
  "validation",
  "mede",
  "medir",
  "medido",
  "medicao",
  "measure",
  "benchmark",
  "lighthouse",
  "profile",
  "profiling",
];

const TEST_ACTION = ["executa", "run ", "corre ", "testa", "test ", "verifica", "verify", "comando", "command"];

const ACCESSIBILITY = [
  "acessibilidade",
  "accessibility",
  "wcag",
  "aria",
  "teclado",
  "keyboard",
  "contraste",
  "contrast",
  "leitor de ecra",
  "screen reader",
  "reduced motion",
  "movimento reduzido",
  "foco",
  "focus",
  "alt text",
  "texto alternativo",
];

const PERFORMANCE = [
  "desempenho",
  "performance",
  "fps",
  "orcamento",
  "budget",
  "lazy",
  "suspense",
  "memo",
  "cache",
  "bundle",
  "latencia",
  "latency",
  "webgl context",
  "contexto webgl",
  "layout shift",
  "gpu",
  "lcp",
  "cls",
  "inp",
  "core web vitals",
  "tempo",
  "time to",
  "consultas",
  "queries",
];

const UI_SIGNALS = [
  "interface",
  "ui",
  "pagina",
  "page",
  "website",
  "site",
  "componente",
  "component",
  "frontend",
  "css",
  "html",
  "botao",
  "button",
  "formulario",
  "form",
  "dialogo",
  "dialog",
  "modal",
  "canvas",
  "animacao",
  "animation",
  "video",
  "ecra",
  "screen",
  "layout",
  "imagem",
  "image",
];

const PERFORMANCE_SIGNALS = [
  "desempenho",
  "performance",
  "fps",
  "tempo",
  "latencia",
  "latency",
  "consulta",
  "query",
  "base de dados",
  "database",
  "imagem",
  "image",
  "video",
  "canvas",
  "webgl",
  "animacao",
  "animation",
  "bundle",
  "carregamento",
  "loading",
  "api",
  "servidor",
  "server",
  "render",
  "build",
];

const OUTPUT = [
  "entregaveis",
  "deliverables",
  "devolve",
  "return",
  "output",
  "resposta",
  "response",
  "ficheiros alterados",
  "changed files",
  "passo a passo",
  "step by step",
  "formato",
  "format",
];

const CONCRETE_OUTPUT = [
  "codigo",
  "code",
  "ficheiro",
  "file",
  "componente",
  "component",
  "comando",
  "command",
  "exemplo",
  "example",
  "diff",
  "patch",
  "json",
  "markdown",
];

export function evaluatePromptText(input: string): RubricResult {
  const text = normalise(input);
  const empty = text.trim().length < 20;

  const actionHits = hasAny(text, ACTIONS);
  const objectiveHits = hasAny(text, OBJECTIVE);
  const technicalHits = hasAny(text, TECHNICAL);
  // A clear objective does not need a heading called "Objective": an action and
  // a concrete technical context are enough. A bare one-liner stays at 1.
  const objectiveScore = empty
    ? 0
    : actionHits.length > 0 && (objectiveHits.length > 0 || technicalHits.length > 0)
      ? 2
      : actionHits.length + objectiveHits.length > 0
        ? 1
        : 0;

  const architectureHits = hasAny(text, ARCHITECTURE);
  const urlCount = (input.match(/https?:\/\/[^\s)]+/g) ?? []).length;
  const namedReferences = hasAny(text, NAMED_REFERENCES);
  const referenceScore = empty ? 0 : urlCount > 0 || namedReferences.length >= 2 ? 2 : namedReferences.length === 1 ? 1 : 0;

  const riskHits = hasAny(text, SAFETY_RISKS);
  const safetyHits = hasAny(text, SAFETY_RULES);
  const safetyScore = empty ? 0 : riskHits.length > 0 ? 0 : safetyHits.length > 0 ? 2 : 1;

  const acceptanceHits = hasAny(text, ACCEPTANCE);
  const criteriaLabelHits = hasAny(text, [
    "criterios de aceitacao",
    "acceptance criteria",
    "definition of done",
    "done when",
    "pronto quando",
    "checklist",
  ]);
  const obligationHits = hasAny(text, OBLIGATION);
  const acceptanceScore = empty
    ? 0
    : criteriaLabelHits.length > 0 || obligationHits.length >= 2
      ? 2
      : obligationHits.length === 1
        ? 1
        : 0;
  const testHits = hasAny(text, TESTS);
  const testActionHits = hasAny(text, TEST_ACTION);
  const testScore = empty ? 0 : marks(testHits.length + testActionHits.length, 2, 1);
  const a11yHits = hasAny(text, ACCESSIBILITY);
  const performanceHits = hasAny(text, PERFORMANCE);
  const deliverableHits = hasAny(text, OUTPUT);
  const concreteHits = hasAny(text, CONCRETE_OUTPUT);
  const utilityScore = empty ? 0 : marks(deliverableHits.length + concreteHits.length, 2, 1);

  const a11yApplicable = hasExact(text, UI_SIGNALS).length > 0;
  const performanceApplicable = hasAny(text, PERFORMANCE_SIGNALS).length > 0;

  const criteria: RubricCriterion[] = [
    {
      id: "objective",
      applicable: true,
      pt: "Clareza do objetivo",
      en: "Clarity of objective",
      weight: 2,
      score: objectiveScore,
      evidence: [...actionHits.slice(0, 2), ...objectiveHits.slice(0, 1)],
    },
    {
      id: "technical",
      applicable: true,
      pt: "Requisitos técnicos",
      en: "Technical requirements",
      weight: 1.5,
      score: marks(technicalHits.length, 3),
      evidence: technicalHits.slice(0, 4),
    },
    {
      id: "architecture",
      applicable: true,
      pt: "Respeito pela arquitetura existente",
      en: "Respect for the existing architecture",
      weight: 1,
      score: marks(architectureHits.length, 2),
      evidence: architectureHits.slice(0, 3),
    },
    {
      id: "references",
      applicable: true,
      pt: "Qualidade das referências",
      en: "Quality of references",
      weight: 1,
      score: referenceScore,
      evidence: [...(urlCount ? [`${urlCount} URL${urlCount === 1 ? "" : "s"}`] : []), ...namedReferences.slice(0, 2)],
    },
    {
      id: "safety",
      applicable: true,
      pt: "Segurança",
      en: "Safety",
      weight: 1,
      score: safetyScore,
      evidence: riskHits.length ? riskHits : safetyHits.slice(0, 2),
    },
    {
      id: "acceptance",
      applicable: true,
      pt: "Critérios de aceitação",
      en: "Acceptance criteria",
      weight: 1.5,
      score: acceptanceScore,
      evidence: [...acceptanceHits.slice(0, 2), ...obligationHits.slice(0, 1)],
    },
    {
      id: "tests",
      applicable: true,
      pt: "Testes",
      en: "Tests",
      weight: 1,
      score: testScore,
      evidence: [...testHits.slice(0, 3), ...testActionHits.slice(0, 1)],
    },
    {
      id: "accessibility",
      applicable: a11yApplicable,
      pt: "Acessibilidade",
      en: "Accessibility",
      weight: 0.5,
      score: marks(a11yHits.length, 2),
      evidence: a11yHits.slice(0, 3),
    },
    {
      id: "performance",
      applicable: performanceApplicable,
      pt: "Desempenho",
      en: "Performance",
      weight: 0.5,
      score: marks(performanceHits.length, 2),
      evidence: performanceHits.slice(0, 3),
    },
    {
      id: "utility",
      applicable: true,
      pt: "Utilidade prática",
      en: "Practical utility",
      weight: 1,
      score: utilityScore,
      evidence: [...deliverableHits.slice(0, 2), ...concreteHits.slice(0, 2)],
    },
  ];

  const scored = criteria.filter((criterion) => criterion.applicable);
  const totalWeight = scored.reduce((sum, criterion) => sum + criterion.weight, 0);
  const earned = scored.reduce((sum, criterion) => sum + (criterion.score / 2) * criterion.weight, 0);
  const score = Math.round((earned / totalWeight) * 100);
  const byId = new Map(criteria.map((criterion) => [criterion.id, criterion]));
  const passed =
    score >= 70 &&
    (byId.get("objective")?.score ?? 0) >= 1 &&
    (byId.get("technical")?.score ?? 0) >= 1 &&
    (byId.get("acceptance")?.score ?? 0) >= 1 &&
    (byId.get("safety")?.score ?? 0) >= 1;

  return {
    score,
    passed,
    criteria,
    formatting: {
      headings: (input.match(/^#{1,6}\s+/gm) ?? []).length,
      bullets: (input.match(/^\s*[-*]\s+/gm) ?? []).length,
      links: urlCount,
      codeBlocks: Math.floor((input.match(/```/g) ?? []).length / 2),
    },
  };
}
