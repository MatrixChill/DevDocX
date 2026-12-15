import type { Locale } from "@/lib/i18n";
import { withPromptContract, type Prompt } from "@/lib/prompts";
import type { Trail } from "@/lib/trails";
import type { PromptCompat } from "@/lib/prompts";
import { PROMPT_EN } from "@/lib/prompts-en";
import { TRAIL_EN } from "@/lib/trails-en";

/** Example values shown in the English runner. Specific prompts may override
 * them in `PROMPT_EN`; otherwise these keep the editable prompt from starting
 * with Portuguese example text. */
const EN_DEFAULT: Record<string, string> = {
  projeto: "my project",
  stack: "Next.js, React and TypeScript",
  objetivo: "improve the experience without rewriting the application",
  restricoes: "no new paid dependencies; keep the existing routes",
  publico: "first-time contributors",
  agente: "Claude Code",
  prova: "focused tests, typecheck and a capture of the final state",
  cena: "a glass orb on brushed metal",
  aparelho: "an integrated-graphics laptop and a 2021 phone",
  peca: "a 6 s intro with a logo and lower third",
  duracao: "6 s, 1920×1080, 30 fps",
  mecanica: "dodge obstacles and collect energy",
  sessao: "60 seconds",
  superficie: "a public API with uploads and webhooks",
  dados: "email, files and session tokens",
  pagina: "the homepage and /library",
  orcamento: "2.5 s on fast 4G",
  fonte: "routes, tests and schema",
  fluxo: "search, filter and detail",
  norma: "WCAG 2.2 AA",
};

/**
 * The English editions are checked in next to the source. A missing entry is a
 * build error, not a silent fallback to Portuguese: tests cover both maps and
 * production pages throw rather than presenting the wrong language.
 */
export function promptFor(prompt: Prompt, locale: Locale): Prompt {
  // The minimum contract travels with the text, not with the page: copy, fill
  // and preview all receive the same complete prompt.
  if (locale === "pt") return { ...prompt, template: withPromptContract(prompt.template, "pt") };
  const translation = PROMPT_EN[prompt.slug];
  if (!translation) throw new Error(`Missing English prompt: ${prompt.slug}`);
  return {
    ...prompt,
    title: translation.title,
    summary: translation.summary,
    goal: translation.goal,
    when: translation.when,
    output: translation.output,
    variables: prompt.variables.map((variable) => {
      const translated = translation.variables[variable.key];
      if (!translated) throw new Error(`Missing English variable ${variable.key} in ${prompt.slug}`);
      return {
        ...variable,
        label: translated.label,
        placeholder: translated.placeholder,
        ...(variable.defaultValue
          ? { defaultValue: translated.defaultValue ?? EN_DEFAULT[variable.key] ?? variable.defaultValue }
          : {}),
        ...(variable.options ? { options: translated.options ?? variable.options } : {}),
      };
    }),
    template: withPromptContract(translation.template, "en"),
    skills: prompt.skills.map((skill) => ({
      ...skill,
      note: translation.skills[skill.name] ?? skill.note,
    })),
  };
}

export function trailFor(trail: Trail, locale: Locale): Trail {
  if (locale === "pt") return trail;
  const translation = TRAIL_EN[trail.slug];
  if (!translation) throw new Error(`Missing English trail: ${trail.slug}`);
  if (translation.steps.length !== trail.steps.length) {
    throw new Error(`English trail ${trail.slug} has a different number of steps`);
  }
  return {
    ...trail,
    title: translation.title,
    kicker: translation.kicker,
    summary: translation.summary,
    audience: translation.audience,
    outcome: translation.outcome,
    steps: trail.steps.map((step, index) => ({
      ...step,
      title: translation.steps[index]?.title ?? step.title,
      body: translation.steps[index]?.body ?? step.body,
    })),
  };
}

export const PROMPT_CATEGORY_LABELS_EN: Record<string, string> = {
  web: "Websites",
  design: "Design",
  glass: "Liquid Glass",
  frontend: "Frontend",
  backend: "Backend",
  fullstack: "Full stack",
  mobile: "Mobile",
  csharp: "C# / .NET",
  python: "Python",
  agents: "Agents",
  quality: "Quality",
  testing: "Testing",
  security: "Defensive security",
  devops: "DevOps",
  docs: "Documentation",
  automation: "Automation",
  data: "Data",
  learn: "Learning",
};

export const PROMPT_LEVEL_LABELS_EN: Record<Prompt["level"], string> = {
  iniciante: "beginner",
  intermédio: "intermediate",
  avançado: "advanced",
};

export const TRAIL_LEVEL_LABELS_EN: Record<Trail["level"], string> = {
  iniciado: "starter",
  intermédio: "intermediate",
  avançado: "advanced",
};

export const PROMPT_COMPAT_LABELS_EN: Record<PromptCompat, string> = {
  "claude-code": "Claude Code",
  codex: "Codex",
  cursor: "Cursor",
  opencode: "OpenCode",
  any: "Any agent",
};
