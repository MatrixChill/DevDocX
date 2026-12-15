import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, ListChecks, Sparkles, Wrench } from "lucide-react";
import { PROMPTS, PROMPT_BY_SLUG, PROMPT_CATEGORIES, PROMPT_COMPAT_LABELS } from "@/lib/prompts";
import { RESOURCES } from "@/lib/catalog";
import { componentsForTags } from "@/lib/components";
import { TRAILS } from "@/lib/trails";
import { Badge } from "@/components/ui";
import { PromptRunner } from "@/components/prompt-runner";
import { PROMPT_EVIDENCE } from "@/lib/prompt-evidence";
import { getServerLocale } from "@/lib/locale-server";
import {
  PROMPT_CATEGORY_LABELS_EN,
  PROMPT_COMPAT_LABELS_EN,
  PROMPT_LEVEL_LABELS_EN,
  promptFor,
  trailFor,
} from "@/lib/editorial";

export function generateStaticParams() {
  return PROMPTS.map((prompt) => ({ slug: prompt.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const prompt = PROMPT_BY_SLUG.get(slug);
  const locale = await getServerLocale();
  if (!prompt) return { title: "Prompt" };
  const localized = promptFor(prompt, locale);
  return { title: localized.title, description: localized.summary };
}

export default async function PromptPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prompt = PROMPT_BY_SLUG.get(slug);
  if (!prompt) notFound();
  const locale = await getServerLocale();
  const en = locale === "en";
  const localized = promptFor(prompt, locale);

  const evidence = PROMPT_EVIDENCE[prompt.slug];
  const category = PROMPT_CATEGORIES.find((item) => item.id === prompt.category);
  const related = PROMPTS.filter((item) => item.slug !== prompt.slug && item.category === prompt.category)
    .slice(0, 2)
    .map((item) => promptFor(item, locale));
  const bySlug = new Map(RESOURCES.map((resource) => [resource.slug, resource]));
  const toolSlugs = new Set(prompt.tools.map((tool) => tool.slug));
  const toolTags = [...new Set(prompt.tools.flatMap((tool) => bySlug.get(tool.slug)?.tags ?? []))];
  const relatedComponents = componentsForTags(toolTags, 3);
  const relatedTrails = TRAILS.filter((trail) =>
    trail.steps.some((step) => step.resources.some((resource) => toolSlugs.has(resource))),
  )
    .slice(0, 2)
    .map((trail) => trailFor(trail, locale));

  return (
    <div className="mx-auto max-w-[1080px] px-5 py-8">
      <Link href="/prompts" className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg">
        <ArrowLeft size={12} /> {en ? "All prompts" : "Todos os prompts"}
      </Link>

      <header className="mt-5 border-b border-line pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">{en ? PROMPT_CATEGORY_LABELS_EN[prompt.category] ?? category?.label : category?.label ?? prompt.category}</Badge>
          <Badge tone="outline">{en ? PROMPT_LEVEL_LABELS_EN[prompt.level] : prompt.level}</Badge>
          <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {evidence?.model
              ? en
                ? evidence.compiled && evidence.tested
                  ? "edited · model-reviewed · compiled and browser-tested"
                  : "edited · model-reviewed · not compiled or tested"
                : evidence.compiled && evidence.tested
                  ? "revisto · avaliado por modelo · compilado e testado no browser"
                  : "revisto · avaliado por modelo · não compilado nem testado"
              : en
                ? "edited · not model-reviewed"
                : "revisto · não avaliado por modelo"}
          </span>
        </div>
        <h1 className="display mt-3 max-w-[28ch] text-[calc(32px*var(--ts))] leading-[1.04] sm:text-[calc(42px*var(--ts))]">{localized.title}</h1>
        <p className="mt-3 max-w-[68ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">{localized.summary}</p>

        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-surface/40 p-3">
            <dt className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{en ? "Goal" : "Objetivo"}</dt>
            <dd className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{localized.goal}</dd>
          </div>
          <div className="rounded-lg border border-line bg-surface/40 p-3">
            <dt className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{en ? "When to use" : "Quando usar"}</dt>
            <dd className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{localized.when}</dd>
          </div>
          <div className="rounded-lg border border-line bg-surface/40 p-3">
            <dt className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{en ? "Expected result" : "Resultado esperado"}</dt>
            <dd className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{localized.output}</dd>
          </div>
        </dl>
      </header>

      {evidence ? (
        <section className="mt-5 rounded-xl border border-line bg-surface/40 p-4" aria-labelledby="prompt-evidence">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="prompt-evidence" className="text-[calc(13px*var(--ts))] font-semibold">
              {en ? "Quality evidence" : "Evidência de qualidade"}
            </h2>
            <span className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
              {evidence.model?.reviewedAt}
            </span>
          </div>
          <dl className="mt-3 grid gap-2 text-[calc(11.5px*var(--ts))] sm:grid-cols-4">
            <div className="rounded-lg border border-line px-2.5 py-2">
              <dt className="text-fg-faint">{en ? "Editorial review" : "Revisão editorial"}</dt>
              <dd className="mt-0.5 font-medium text-fg">{en ? "Done" : "Feita"}</dd>
            </div>
            <div className="rounded-lg border border-line px-2.5 py-2">
              <dt className="text-fg-faint">{en ? "Model review" : "Avaliação por modelo"}</dt>
              <dd className="mt-0.5 font-medium text-fg">
                {evidence.model ? `${evidence.model.scores.specificity}/5 · ${evidence.model.scores.correctness}/5 · ${evidence.model.scores.depth}/5 · ${evidence.model.scores.goalFit}/5` : en ? "Not done" : "Não feita"}
              </dd>
            </div>
            <div className="rounded-lg border border-line px-2.5 py-2">
              <dt className="text-fg-faint">{en ? "Compiled" : "Compilado"}</dt>
              <dd className="mt-0.5 text-fg-muted">{evidence.compiled ? (en ? "Yes" : "Sim") : en ? "No" : "Não"}</dd>
            </div>
            <div className="rounded-lg border border-line px-2.5 py-2">
              <dt className="text-fg-faint">{en ? "Behaviour tested" : "Comportamento testado"}</dt>
              <dd className="mt-0.5 text-fg-muted">{evidence.tested ? (en ? "Yes" : "Sim") : en ? "No" : "Não"}</dd>
            </div>
          </dl>
          <p className="mt-2 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
            {en ? evidence.noteEn : evidence.notePt}
          </p>
          {evidence.model && evidence.model.issues.length > 0 ? (
            <p className="mt-1.5 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">
              <span className="font-medium text-fg-muted">{en ? "Model found: " : "O modelo apontou: "}</span>
              {evidence.model.issues.join(" ")}
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="mt-6">
        <PromptRunner prompt={localized} />
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface/40 p-4">
          <h2 className="inline-flex items-center gap-1.5 text-[calc(13px*var(--ts))] font-semibold">
            <Sparkles size={12} className="text-accent" /> {en ? "Recommended skills" : "Skills recomendadas"}
          </h2>
          <ul className="mt-2 space-y-2">
            {prompt.skills.map((skill) => (
              <li key={skill.name} className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                <span className="font-medium text-fg">{skill.name}</span> — {skill.note}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-surface/40 p-4">
          <h2 className="inline-flex items-center gap-1.5 text-[calc(13px*var(--ts))] font-semibold">
            <Wrench size={12} className="text-accent" /> {en ? "Tools in the catalogue" : "Ferramentas no catálogo"}
          </h2>
          <ul className="mt-2 space-y-1.5">
            {prompt.tools.map((tool) => {
              const resource = bySlug.get(tool.slug);
              return (
                <li key={tool.slug}>
                  {resource ? (
                    <Link
                      href={`/resources/${resource.slug}`}
                      className="inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent"
                    >
                      {resource.name} <ExternalLink size={10} />
                    </Link>
                  ) : (
                    <span className="text-[calc(12px*var(--ts))] text-fg-muted">{tool.name}</span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 border-t border-line pt-2 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
            {en ? "compatible with" : "compatível com"}: {prompt.compat.map((item) => (en ? PROMPT_COMPAT_LABELS_EN[item] : PROMPT_COMPAT_LABELS[item])).join(" · ")}
          </p>
        </section>
      </div>

      {(relatedComponents.length > 0 || relatedTrails.length > 0) && (
        <section className="mt-4 grid gap-3 sm:grid-cols-2">
          {relatedComponents.length > 0 && (
            <div className="rounded-xl border border-line bg-surface/40 p-4">
              <h2 className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Components that help" : "Componentes que ajudam"}</h2>
              <ul className="mt-2 space-y-1.5">
                {relatedComponents.map((component) => (
                  <li key={component.id}>
                    <Link
                      href={`/design/components/${component.id}`}
                      className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent"
                    >
                      {component.name} <span className="text-fg-faint">· {component.license}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {relatedTrails.length > 0 && (
            <div className="rounded-xl border border-line bg-surface/40 p-4">
              <h2 className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Trails with these tools" : "Trilhas com estas ferramentas"}</h2>
              <ul className="mt-2 space-y-1.5">
                {relatedTrails.map((trail) => (
                  <li key={trail.slug}>
                    <Link href={`/tutorials/${trail.slug}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent">
                      {trail.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="mt-4 rounded-xl border border-line bg-surface/40 p-4">
        <h2 className="inline-flex items-center gap-1.5 text-[calc(13px*var(--ts))] font-semibold">
          <ListChecks size={12} className="text-accent" /> {en ? "How to use it well" : "Como usar bem"}
        </h2>
        <ul className="mt-2 grid gap-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted sm:grid-cols-2">
          {en ? (
            <>
              <li>· Fill the variables with facts from your project, not assumptions.</li>
              <li>· Paste the result into the agent and review the plan before accepting changes.</li>
              <li>· If the agent has no browser access, take the screenshots yourself and attach them.</li>
              <li>· Adjust acceptance criteria to the real risk; remove the ones that do not apply.</li>
            </>
          ) : (
            <>
              <li>· Preenche as variáveis com factos do teu projeto, não com suposições.</li>
              <li>· Cola o resultado no agente e revê o plano antes de aceitar alterações.</li>
              <li>· Se o agente não tiver acesso ao browser, faz tu as capturas e anexa-as.</li>
              <li>· Ajusta critérios de aceitação ao risco real; remove os que não se aplicam.</li>
            </>
          )}
        </ul>
      </section>

      {related.length > 0 && (
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/prompts/${item.slug}`}
              className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/40 p-3 transition hover:border-accent/40"
            >
              <span className="min-w-0">
                <span className="block truncate text-[calc(12.5px*var(--ts))] font-medium">{item.title}</span>
                <span className="mt-0.5 block truncate text-[calc(12px*var(--ts))] text-fg-faint">{item.summary}</span>
              </span>
              <ArrowRight size={13} className="shrink-0 text-fg-faint group-hover:text-accent" />
            </Link>
          ))}
        </div>
      )}

      <p className="mt-6 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
        {en
          ? "A DevDocX editorial prompt. Do not copy instructions from external sources without checking the licence; this text can be adapted to your project. See also "
          : "Prompt editorial do DevDocX. Não copies instruções de fontes externas sem verificar a licença; este texto pode ser adaptado ao teu projeto. Ver também "}
        <Link href="/prompts/studio" className="text-accent underline underline-offset-2">
          Prompt Studio
        </Link>
        .
      </p>
    </div>
  );
}
