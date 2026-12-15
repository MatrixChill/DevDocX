import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, CircleDot, Layers, TriangleAlert } from "lucide-react";
import {
  buildVision,
  visionAgentPrompt,
  visionJson,
  visionMarkdown,
  visionPromptPreview,
  visionRecipeSpec,
  VISION_DEMO_INPUT,
  VISION_DEMO_INPUT_EN,
  type VisionInput,
} from "@/lib/vision";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";
import { EFFECT_COPY } from "@/lib/effect-atlas-en";
import { RECIPE_BY_ID } from "@/lib/recipes";
import { recipeFor } from "@/lib/recipes-en";
import { PROMPT_BY_SLUG } from "@/lib/prompts";
import { promptFor } from "@/lib/editorial";
import { RESOURCE_BY_SLUG, slugify } from "@/lib/catalog";
import { TRAIL_BY_SLUG } from "@/lib/trails";
import { trailFor } from "@/lib/editorial";
import { STYLE_BY_ID } from "@/lib/styles";
import { STYLE_COPY_EN } from "@/lib/style-copy-en";
import { VISUAL_STYLES } from "@/lib/styles";
import { Badge } from "@/components/ui";
import { VisionExport } from "@/components/vision/vision-export";
import { Journey } from "@/components/journey";
import { HeroMotif } from "@/components/hero-motif";
import { SelectControl } from "@/components/ui/select-control";
import { RevealText } from "@/components/reveal-text";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    metadataTitle: "Build My Vision — da ideia ao plano verificável",
    metadataDescription:
      "Descreve o que queres construir e recebe stack, direção visual, efeitos, prompts, skills e passos com prova. Determinístico, sem IA obrigatória, com exportação para Claude Code, Codex, Markdown, JSON e Workspace.",
    kicker: "Build My Vision",
    heading: "Diz o que vais construir. Recebes um plano que podes executar.",
    accent: "um plano",
    intro:
      "Regras determinísticas sobre o catálogo real: a mesma descrição dá sempre o mesmo plano, sem chamadas a modelos e sem nomes inventados. Cada passo tem uma prova; cada ferramenta aponta para a ficha com preço e licença.",
    labels: {
      idea: "O que queres construir?",
      ideaHint: "Uma ou duas frases. Descreve o problema, não a solução.",
      audience: "Para quem",
      audienceHint: "Quem usa isto e em que momento.",
      project: "Tipo de projeto",
      goal: "Objetivo",
      platform: "Plataforma",
      budget: "Orçamento",
      os: "Sistema",
      language: "Linguagem",
      experience: "Experiência",
      style: "Direção visual",
    },
    projects: {
      web: "Site ou web app",
      api: "API / backend",
      mobile: "App mobile",
      desktop: "App desktop",
      ai: "IA / agentes",
      game: "Jogo",
      design: "Design system",
    },
    goals: {
      prototype: "Protótipo para aprender",
      launch: "Lançar para pessoas reais",
      scale: "Preparar para escala",
    },
    platforms: { web: "Desktop / web", mobile: "Mobile", both: "Ambos" },
    budgets: { zero: "Zero (só gratuito)", low: "Baixo (freemium aceitável)", student: "Estudante" },
    languages: {
      any: "Sem preferência",
      typescript: "TypeScript",
      python: "Python",
      csharp: "C#",
      rust: "Rust",
      go: "Go",
    },
    experience: { beginner: "Iniciante", intermediate: "Intermédia", advanced: "Avançada" },
    styleAuto: "Deixar o plano escolher",
    submit: "Construir a visão",
    example:
      "O formulário vem preenchido com um exemplo para poderes ver o resultado. Muda a descrição e submete: o plano muda com ela, sempre a partir do mesmo catálogo.",
    badges: {
      deterministic: "plano determinístico",
      tools: (count: number) => `${count} ferramentas`,
      effects: (count: number) => `${count} efeitos`,
      steps: (count: number) => `${count} passos com prova`,
    },
    stack: "Stack",
    steps: "Passos com prova",
    proof: "Prova:",
    direction: "Direção visual",
    effects: "Efeitos",
    constraints: "Restrições",
    gaps: "Lacunas declaradas",
    prompts: "Prompts",
    skills: "Skills verificadas",
    licence: "licença",
    trails: "Trilhas",
    adjust: "Ajustar a stack em detalhe",
    files: {
      claude: "Prompt Claude Code",
      codex: "Prompt Codex",
      plan: "Plano",
      json: "JSON",
      recipe: "Receita",
      prompt: "Prompt preenchido",
    },
    planSuffix: "plano",
    recipeSuffix: "receita",
    promptSuffix: "prompt",
    demoAudience: "a primeira pessoa que vai usar",
  },
  en: {
    metadataTitle: "Build My Vision — from idea to a verifiable plan",
    metadataDescription:
      "Describe what you want to build and get a stack, visual direction, effects, prompts, skills and steps with proof. Deterministic, no AI required, with export to Claude Code, Codex, Markdown, JSON and Workspace.",
    kicker: "Build My Vision",
    heading: "Say what you will build. Get a plan you can execute.",
    accent: "a plan",
    intro:
      "Deterministic rules over the real catalogue: the same description always yields the same plan, with no model calls and no invented names. Every step has a proof; every tool points to its record with price and licence.",
    labels: {
      idea: "What do you want to build?",
      ideaHint: "One or two sentences. Describe the problem, not the solution.",
      audience: "For whom",
      audienceHint: "Who uses this, and when.",
      project: "Project type",
      goal: "Goal",
      platform: "Platform",
      budget: "Budget",
      os: "System",
      language: "Language",
      experience: "Experience",
      style: "Visual direction",
    },
    projects: {
      web: "Site or web app",
      api: "API / backend",
      mobile: "Mobile app",
      desktop: "Desktop app",
      ai: "AI / agents",
      game: "Game",
      design: "Design system",
    },
    goals: {
      prototype: "Prototype to learn",
      launch: "Launch for real people",
      scale: "Prepare for scale",
    },
    platforms: { web: "Desktop / web", mobile: "Mobile", both: "Both" },
    budgets: { zero: "Zero (free only)", low: "Low (freemium acceptable)", student: "Student" },
    languages: {
      any: "No preference",
      typescript: "TypeScript",
      python: "Python",
      csharp: "C#",
      rust: "Rust",
      go: "Go",
    },
    experience: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
    styleAuto: "Let the plan choose",
    submit: "Build the vision",
    example:
      "The form is prefilled with an example so you can see the result. Change the description and submit: the plan changes with it, always from the same catalogue.",
    badges: {
      deterministic: "deterministic plan",
      tools: (count: number) => `${count} tools`,
      effects: (count: number) => `${count} effects`,
      steps: (count: number) => `${count} steps with proof`,
    },
    stack: "Stack",
    steps: "Steps with proof",
    proof: "Proof:",
    direction: "Visual direction",
    effects: "Effects",
    constraints: "Constraints",
    gaps: "Declared gaps",
    prompts: "Prompts",
    skills: "Verified skills",
    licence: "licence",
    trails: "Trails",
    adjust: "Adjust the stack in detail",
    files: {
      claude: "Claude Code prompt",
      codex: "Codex prompt",
      plan: "Plan",
      json: "JSON",
      recipe: "Recipe",
      prompt: "Filled prompt",
    },
    planSuffix: "plan",
    recipeSuffix: "recipe",
    promptSuffix: "prompt",
    demoAudience: "the first person who will use it",
  },
} as const;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function Field({
  label,
  hint,
  children,
  as = "label",
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  /** A picker is not a form control that a wrapping label may own. */
  as?: "label" | "group";
}) {
  const Tag = as === "group" ? "div" : "label";
  return (
    <Tag className="flex flex-col gap-1 text-[calc(12px*var(--ts))]">
      <span className="font-medium text-fg">{label}</span>
      {children}
      {hint && <span className="text-[calc(12px*var(--ts))] text-fg-faint">{hint}</span>}
    </Tag>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.metadataTitle, description: copy.metadataDescription };
}

export default async function VisionPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const demo = locale === "en" ? VISION_DEMO_INPUT_EN : VISION_DEMO_INPUT;
  const params = await searchParams;
  const submitted = typeof params.idea === "string";
  const input: VisionInput = {
    idea: single(params.idea, demo.idea),
    audience: single(params.audience, demo.audience),
    project: single(params.project, "web"),
    budget: single(params.budget, "zero"),
    os: single(params.os, "windows"),
    language: single(params.language, "any"),
    experience: single(params.experience, "beginner"),
    style: single(params.style, "none"),
    goal: (single(params.goal, "prototype") as VisionInput["goal"]) ?? "prototype",
    platform: (single(params.platform, "both") as VisionInput["platform"]) ?? "both",
  };

  const plan = submitted ? buildVision(input, locale) : null;
  const effects = plan ? plan.effectIds.map((id) => EFFECT_BY_ID.get(id)).filter(Boolean) : [];
  const recipe = plan?.recipeId ? RECIPE_BY_ID.get(plan.recipeId) : null;
  const localizedRecipe = recipe ? recipeFor(recipe, locale) : null;
  const style = plan?.styleId ? STYLE_BY_ID.get(plan.styleId) : null;
  const styleCopy = style && locale === "en" ? STYLE_COPY_EN[style.id] : undefined;
  const prompts = plan
    ? plan.promptSlugs
        .map((slug) => PROMPT_BY_SLUG.get(slug))
        .filter(Boolean)
        .map((prompt) => promptFor(prompt!, locale))
    : [];
  const skills = plan
    ? plan.skillSlugs.map((slug) => RESOURCE_BY_SLUG.get(slug)).filter(Boolean)
    : [];
  const trails = plan
    ? plan.trailSlugs
        .map((slug) => TRAIL_BY_SLUG.get(slug))
        .filter(Boolean)
        .map((trail) => trailFor(trail!, locale))
    : [];

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8">
      <header className="relative isolate">
        <HeroMotif variant="vision" />
        <p className="kicker">Build My Vision</p>
        <h1 className="page-title display mt-2 max-w-[26ch] text-[calc(32px*var(--ts))] leading-[1.08] sm:text-[calc(44px*var(--ts))]">
          <RevealText text={copy.heading} accent={copy.accent} />
        </h1>
        <p className="mt-2 max-w-[70ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
      </header>

      <Journey current="vision" />

      <form className="mt-6 grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-3">
          <Field label={copy.labels.idea} hint={copy.labels.ideaHint}>
            <textarea
              name="idea"
              rows={3}
              defaultValue={input.idea}
              className="w-full resize-y rounded-md border border-line bg-bg px-3 py-2 text-[calc(12.5px*var(--ts))] leading-relaxed outline-none focus-visible:border-accent/60"
            />
          </Field>
        </div>
        <Field label={copy.labels.audience} hint={copy.labels.audienceHint}>
          <input
            name="audience"
            defaultValue={input.audience}
            className="h-9 rounded-md border border-line bg-bg px-2 text-[calc(12px*var(--ts))] outline-none focus-visible:border-accent/60"
          />
        </Field>
        <Field as="group" label={copy.labels.project}>
          <SelectControl
            name="project"
            label={copy.labels.project}
            defaultValue={input.project}
            options={Object.entries(copy.projects).map(([value, label]) => ({ value, label }))}
          />
        </Field>
        <Field as="group" label={copy.labels.goal}>
          <SelectControl
            name="goal"
            label={copy.labels.goal}
            defaultValue={input.goal}
            options={Object.entries(copy.goals).map(([value, label]) => ({ value, label }))}
          />
        </Field>
        <Field as="group" label={copy.labels.platform}>
          <SelectControl
            name="platform"
            label={copy.labels.platform}
            defaultValue={input.platform}
            options={Object.entries(copy.platforms).map(([value, label]) => ({ value, label }))}
          />
        </Field>
        <Field as="group" label={copy.labels.budget}>
          <SelectControl
            name="budget"
            label={copy.labels.budget}
            defaultValue={input.budget}
            options={Object.entries(copy.budgets).map(([value, label]) => ({ value, label }))}
          />
        </Field>
        <Field as="group" label={copy.labels.os}>
          <SelectControl
            name="os"
            label={copy.labels.os}
            defaultValue={input.os}
            options={[
              { value: "windows", label: "Windows" },
              { value: "mac", label: "macOS" },
              { value: "linux", label: "Linux" },
            ]}
          />
        </Field>
        <Field as="group" label={copy.labels.language}>
          <SelectControl
            name="language"
            label={copy.labels.language}
            defaultValue={input.language}
            options={Object.entries(copy.languages).map(([value, label]) => ({ value, label }))}
          />
        </Field>
        <Field as="group" label={copy.labels.experience}>
          <SelectControl
            name="experience"
            label={copy.labels.experience}
            defaultValue={input.experience}
            options={Object.entries(copy.experience).map(([value, label]) => ({ value, label }))}
          />
        </Field>
        <Field as="group" label={copy.labels.style}>
          <SelectControl
            name="style"
            label={copy.labels.style}
            defaultValue={input.style}
            options={[
              { value: "none", label: copy.styleAuto },
              ...VISUAL_STYLES.map((item) => ({ value: item.id, label: item.name })),
            ]}
          />
        </Field>
        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-4 text-[calc(12px*var(--ts))] font-semibold text-bg transition hover:brightness-110"
          >
            {copy.submit} <ArrowRight size={13} />
          </button>
        </div>
      </form>

      {!plan && (
        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-line bg-surface p-4">
          <CircleDot size={14} className="mt-0.5 shrink-0 text-fg-faint" />
          <p className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.example}</p>
        </div>
      )}

      {plan && (
        <div className="mt-8 space-y-8">
          <section>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">{copy.badges.deterministic}</Badge>
              <Badge tone="outline">
                {copy.badges.tools(
                  plan.architect
                    ? plan.architect.technologies.length
                    : plan.stack.roles.reduce((total, role) => total + role.items.length, 0),
                )}
              </Badge>
              <Badge tone="outline">{copy.badges.effects(plan.effectIds.length)}</Badge>
              <Badge tone="outline">{copy.badges.steps(plan.steps.length)}</Badge>
            </div>
            <h2 className="display mt-3 text-[calc(24px*var(--ts))] leading-tight">{plan.title}</h2>
            {localizedRecipe ? (
              <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">{localizedRecipe.intent}</p>
            ) : (
              <p className="mt-1 max-w-[74ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{plan.summary}</p>
            )}
            {plan.suggestion && (
              <div className="mt-3 rounded-lg border border-accent/30 bg-accent/[0.05] p-3">
                <p className="text-[calc(12.5px*var(--ts))] font-medium text-fg">
                  {locale === "en"
                    ? `This description reads like a ${plan.suggestion.kind.replace("-", " ")} project, but the chosen type is “${copy.projects[input.project as keyof typeof copy.projects] ?? input.project}”.`
                    : `Esta descrição parece um projeto do tipo «${plan.suggestion.kind.replace("-", " ")}», mas o tipo escolhido foi «${copy.projects[input.project as keyof typeof copy.projects] ?? input.project}».`}
                </p>
                <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {locale === "en"
                    ? "The plan below follows the description. Your choice is kept; switch only if you want the other framing."
                    : "O plano abaixo segue a descrição. A tua escolha é mantida; muda apenas se quiseres o outro enquadramento."}
                </p>
                <Link
                  href={`/vision?${new URLSearchParams({
                    idea: input.idea,
                    audience: input.audience,
                    project: plan.suggestion.project,
                    goal: input.goal,
                    platform: input.platform,
                    budget: input.budget,
                    os: input.os,
                    language: input.language,
                    experience: input.experience,
                    style: input.style,
                  }).toString()}`}
                  className="mt-2 inline-flex items-center gap-1 text-[calc(12px*var(--ts))] font-medium text-accent hover:underline"
                >
                  {locale === "en" ? "Use this project type" : "Usar este tipo de projeto"} <ArrowRight size={11} />
                </Link>
              </div>
            )}
          </section>

          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <section>
                <h3 className="kicker mb-2">{copy.stack}</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {plan.stack.roles.map((role) => (
                    <div key={role.role} className="rounded-lg border border-line bg-surface p-3">
                      <p className="text-[calc(12px*var(--ts))] font-mono uppercase tracking-[0.1em] text-fg-faint">
                        {role.role}
                      </p>
                      <ul className="mt-1.5 space-y-1">
                        {role.items.slice(0, 3).map((item) => (
                          <li key={item.slug} className="text-[calc(12px*var(--ts))]">
                            <Link href={`/resources/${item.slug}`} className="hover:text-accent">
                              {item.name}
                            </Link>
                            <span className="ml-1.5 text-[calc(12px*var(--ts))] text-fg-faint">
                              {item.pricing} · {item.license}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                {plan.stack.notes.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {plan.stack.notes.map((note) => (
                      <li key={note} className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                        · {note}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section>
                <h3 className="kicker mb-2">{copy.steps}</h3>
                <ol className="space-y-2">
                  {plan.steps.map((step, index) => (
                    <li key={step.title} className="rounded-lg border border-line bg-surface p-3">
                      <p className="text-[calc(12.5px*var(--ts))] font-medium">
                        {index + 1}. {step.title}
                      </p>
                      <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{step.detail}</p>
                      <p className="mt-1.5 text-[calc(12px*var(--ts))] text-accent">
                        {copy.proof} {step.proof}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>

              {plan.architect && (
                <section>
                  <h3 className="kicker mb-2">{locale === "en" ? "Architecture" : "Arquitetura"}</h3>
                  <ul className="space-y-1.5 rounded-lg border border-line bg-surface p-3">
                    {plan.architect.architecture.map((layer) => (
                      <li key={layer.layer} className="text-[calc(12px*var(--ts))] leading-relaxed">
                        <span className="font-medium text-fg">{layer.layer}</span>
                        <span className="text-fg-faint"> → </span>
                        <span className="text-accent/90">{layer.choice}</span>
                        <p className="mt-0.5 text-[calc(11.5px*var(--ts))] text-fg-muted">{layer.note}</p>
                      </li>
                    ))}
                  </ul>

                  <h3 className="kicker mb-2 mt-4">{locale === "en" ? "Security care" : "Cuidados de segurança"}</h3>
                  <ul className="space-y-1 rounded-lg border border-warn/25 bg-warn/[0.05] p-3">
                    {plan.architect.security.map((item) => (
                      <li key={item} className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                        · {item}
                      </li>
                    ))}
                  </ul>

                  <h3 className="kicker mb-2 mt-4">{locale === "en" ? "How to validate" : "Como validar"}</h3>
                  <ul className="space-y-1 rounded-lg border border-line bg-surface p-3">
                    {plan.architect.validation.map((item) => (
                      <li key={item} className="flex gap-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                        <Check size={11} className="mt-1 shrink-0 text-ok" /> {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section>
                <h3 className="kicker mb-2">{copy.direction}</h3>
                <div className="rounded-lg border border-line bg-surface p-4">
                  {style && (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/design/${style.id}`} className="text-[calc(13px*var(--ts))] font-semibold hover:text-accent">
                          {style.name}
                        </Link>
                        <Badge tone="outline">{style.status}</Badge>
                      </div>
                      <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                        {styleCopy?.tagline ?? style.tagline}
                      </p>
                      <ul className="mt-2 space-y-1">
                        {(styleCopy?.caveats ?? style.caveats).slice(0, 2).map((caveat) => (
                          <li key={caveat} className="flex gap-1.5 text-[calc(12px*var(--ts))] text-fg-muted">
                            <TriangleAlert size={11} className="mt-1 shrink-0 text-copper" /> {caveat}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  {localizedRecipe && (
                    <div className="mt-3 border-t border-line pt-3">
                      <Link href="/design/recipes" className="text-[calc(12px*var(--ts))] font-medium hover:text-accent">
                        {localizedRecipe.title}
                      </Link>
                      <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                        {localizedRecipe.summary}
                      </p>
                    </div>
                  )}
                </div>
              </section>

              <section>
                <h3 className="kicker mb-2">{copy.effects}</h3>
                <div className="grid gap-2 sm:grid-cols-3">
                  {effects.map((effect) =>
                    effect ? (
                      <Link
                        key={effect.id}
                        href={`/effects/${effect.id}`}
                        className="rounded-lg border border-line bg-surface p-3 transition hover:border-accent/40"
                      >
                        <p className="text-[calc(12px*var(--ts))] font-medium">
                          {locale === "en" ? EFFECT_COPY[effect.id]?.name ?? effect.name : effect.name}
                        </p>
                        <p className="mt-0.5 text-[calc(12px*var(--ts))] text-fg-faint">
                          {locale === "en" ? effect.tier : `${effect.family} · ${effect.tier}`}
                        </p>
                      </Link>
                    ) : null,
                  )}
                </div>
              </section>

              <section>
                <h3 className="kicker mb-2">{copy.constraints}</h3>
                <ul className="space-y-1.5">
                  {plan.constraints.map((constraint) => (
                    <li key={constraint} className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                      · {constraint}
                    </li>
                  ))}
                </ul>
              </section>

              {plan.gaps.length > 0 && (
                <section>
                  <h3 className="kicker mb-2">{copy.gaps}</h3>
                  <ul className="rounded-lg border border-warn/25 bg-warn/[0.05] p-3">
                    {plan.gaps.map((gap) => (
                      <li key={gap} className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                        {gap}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <aside className="space-y-4">
              <div className="rounded-lg border border-line bg-surface p-4">
                <h3 className="kicker mb-2">{copy.prompts}</h3>
                <ul className="space-y-1.5">
                  {prompts.map((prompt) => (
                    <li key={prompt.slug}>
                      <Link href={`/prompts/${prompt.slug}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg">
                        {prompt.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-line bg-surface p-4">
                <h3 className="kicker mb-2">{copy.skills}</h3>
                <ul className="space-y-1.5">
                  {skills.map((skill) =>
                    skill ? (
                      <li key={skill.slug} className="text-[calc(12px*var(--ts))]">
                        <a
                          href={skill.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="text-fg-muted underline underline-offset-2 hover:text-fg"
                        >
                          {skill.name}
                        </a>
                        <span className="ml-1 text-[calc(11.5px*var(--ts))] text-fg-faint">
                          {copy.licence} {skill.license}
                        </span>
                      </li>
                    ) : null,
                  )}
                </ul>
              </div>
              <div className="rounded-lg border border-line bg-surface p-4">
                <h3 className="kicker mb-2">{copy.trails}</h3>
                <ul className="space-y-1.5">
                  {trails.map((trail) => (
                    <li key={trail.slug}>
                      <Link href={`/trails/${trail.slug}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg">
                        {trail.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/stacks"
                className="flex items-center justify-between rounded-lg border border-line bg-surface p-4 text-[calc(12px*var(--ts))] hover:border-line-strong"
              >
                <span className="inline-flex items-center gap-2">
                  <Layers size={13} /> {copy.adjust}
                </span>
                <ArrowRight size={13} className="text-fg-faint" />
              </Link>
            </aside>
          </div>

          <VisionExport
            files={[
              {
                id: "claude",
                label: copy.files.claude,
                filename: `${slugify(plan.title)}-claude.md`,
                content: visionAgentPrompt(plan, "claude-code", locale),
              },
              {
                id: "codex",
                label: copy.files.codex,
                filename: `${slugify(plan.title)}-codex.md`,
                content: visionAgentPrompt(plan, "codex", locale),
              },
              {
                id: "plan",
                label: copy.files.plan,
                filename: `${slugify(plan.title)}-${copy.planSuffix}.md`,
                content: visionMarkdown(plan, locale),
              },
              {
                id: "json",
                label: copy.files.json,
                filename: `${slugify(plan.title)}.json`,
                content: visionJson(plan),
              },
              ...(visionRecipeSpec(plan, locale)
                ? [
                    {
                      id: "recipe",
                      label: copy.files.recipe,
                      filename: `${slugify(plan.title)}-${copy.recipeSuffix}.md`,
                      content: visionRecipeSpec(plan, locale) as string,
                    },
                  ]
                : []),
              ...(visionPromptPreview(plan, locale)
                ? [
                    {
                      id: "prompt",
                      label: copy.files.prompt,
                      filename: `${slugify(plan.title)}-${copy.promptSuffix}.md`,
                      content: visionPromptPreview(plan, locale),
                    },
                  ]
                : []),
            ]}
            project={{
              name: plan.title,
              summary: plan.input.idea,
              items: [
                ...plan.stack.roles.flatMap((role) =>
                  role.items.slice(0, 2).map((item) => ({
                    kind: "tool" as const,
                    title: item.name,
                    slug: item.slug,
                    url: item.url,
                  })),
                ),
                ...(plan.recipeId
                  ? [{ kind: "recipe" as const, title: localizedRecipe?.title ?? plan.recipeId, slug: plan.recipeId }]
                  : []),
                ...plan.effectIds.map((id) => ({
                  kind: "effect" as const,
                  title: (locale === "en" ? EFFECT_COPY[id]?.name : undefined) ?? EFFECT_BY_ID.get(id)?.name ?? id,
                  slug: id,
                })),
                ...prompts.map((prompt) => ({
                  kind: "prompt" as const,
                  title: prompt.title,
                  slug: prompt.slug,
                })),
                ...plan.skillSlugs.map((slug) => ({
                  kind: "skill" as const,
                  title: RESOURCE_BY_SLUG.get(slug)?.name ?? slug,
                  slug,
                })),
                ...trails.map((trail) => ({
                  kind: "tutorial" as const,
                  title: trail.title,
                  slug: trail.slug,
                })),
                ...plan.steps.map((step) => ({ kind: "task" as const, title: step.title })),
              ],
            }}
          />
        </div>
      )}
    </div>
  );
}
