import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Layers, ListChecks, TriangleAlert } from "lucide-react";
import { RESOURCES } from "@/lib/catalog";
import { TRAILS, TRAIL_BY_SLUG } from "@/lib/trails";
import { trailExamplesFor, trailNotesFor, trailPracticeFor } from "@/lib/support-editorial";
import { componentsForTags } from "@/lib/components";
import { PROMPTS } from "@/lib/prompts";
import { Badge } from "@/components/ui";
import { TrailWalkthrough } from "@/components/trail-walkthrough";
import { TrailActions } from "@/components/trail-actions";
import { Gloss } from "@/components/gloss";
import { getServerLocale } from "@/lib/locale-server";
import { TRAIL_LEVEL_LABELS_EN, promptFor, trailFor } from "@/lib/editorial";
import { summaryFor } from "@/lib/localized";

export function generateStaticParams() {
  return TRAILS.map((trail) => ({ slug: trail.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const trail = TRAIL_BY_SLUG.get(slug);
  const locale = await getServerLocale();
  if (!trail) return { title: locale === "en" ? "Trail" : "Trilha" };
  const localized = trailFor(trail, locale);
  return {
    title: localized.title,
    description: localized.summary,
  };
}

export default async function TrailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const baseTrail = TRAIL_BY_SLUG.get(slug);
  if (!baseTrail) notFound();
  const locale = await getServerLocale();
  const en = locale === "en";
  const trail = trailFor(baseTrail, locale);

  const index = TRAILS.findIndex((t) => t.slug === trail.slug);
  const nextBase = TRAILS[(index + 1) % TRAILS.length];
  const next = nextBase ? trailFor(nextBase, locale) : undefined;
  const notes = trailNotesFor(trail.slug, locale);
  const bySlug = new Map(RESOURCES.map((r) => [r.slug, r]));
  const examples = trailExamplesFor(trail.slug, locale);
  const practice = trailPracticeFor(trail.slug, locale);

  const trailSlugs = new Set(trail.steps.flatMap((step) => step.resources));
  const trailTags = [...new Set(trail.steps.flatMap((step) => step.resources.flatMap((slug) => bySlug.get(slug)?.tags ?? [])))].filter(
    (tag) => tag !== "skills" && !trailSlugs.has(tag),
  );
  const relatedSkills = RESOURCES.filter(
    (resource) =>
      resource.category === "integrations/skills" &&
      resource.tags.some((tag) => trailTags.includes(tag)),
  ).slice(0, 4);
  const relatedComponents = componentsForTags(trailTags, 4);
  const relatedPrompts = PROMPTS.filter((prompt) => prompt.tools.some((tool) => trailSlugs.has(tool.slug)))
    .slice(0, 3)
    .map((prompt) => promptFor(prompt, locale));

  const trailResources = [...new Map(
    trail.steps
      .flatMap((step) => step.resources)
      .flatMap((resourceSlug) => {
        const resource = bySlug.get(resourceSlug);
        return resource ? [[resource.slug, resource] as const] : [];
      }),
  ).values()];

  const steps = trail.steps.map((step, index) => ({
    title: step.title,
    body: step.body,
    example: examples[index],
    resources: step.resources.flatMap((resourceSlug) => {
      const resource = bySlug.get(resourceSlug);
      if (!resource) return [];
      return [
        {
          slug: resource.slug,
          name: resource.name,
          pricing: resource.pricing,
          license: resource.license,
          licenseGroup: resource.licenseGroup,
          why: summaryFor(resource, locale),
        },
      ];
    }),
  }));

  return (
    <div>
      <div className="mx-auto max-w-[1080px] px-5 py-8">
        <Link href="/tutorials" className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg">
          <ArrowLeft size={12} /> {en ? "All trails" : "Todas as trilhas"}
        </Link>

        <header className="mt-5 border-b border-line pb-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{trail.kicker}</Badge>
            <Badge tone="outline">{en ? TRAIL_LEVEL_LABELS_EN[trail.level] : trail.level}</Badge>
            <span className="inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-faint">
              <Clock size={11} /> {trail.minutes} min
            </span>
            <span className="inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-faint">
              <Layers size={11} /> {en ? `${trail.steps.length} steps` : `${trail.steps.length} passos`}
            </span>
          </div>
          <h1 className="display mt-3 max-w-[26ch] text-[calc(34px*var(--ts))] leading-[1.02] sm:text-[calc(44px*var(--ts))]">{trail.title}</h1>
          <p className="mt-3 max-w-[62ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">{trail.summary}</p>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface/50 p-3">
              <dt className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{en ? "Who it is for" : "Para quem"}</dt>
              <dd className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">{trail.audience}</dd>
            </div>
            <div className="rounded-xl border border-line bg-surface/50 p-3">
              <dt className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{en ? "By the end" : "No fim"}</dt>
              <dd className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">{trail.outcome}</dd>
            </div>
          </dl>

          {notes && (
            <div className="mt-3 grid gap-3 rounded-xl border border-line bg-surface/30 p-3 sm:grid-cols-[1fr_1.4fr]">
              <div>
                <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{en ? "Before you start" : "Antes de começar"}</p>
                <ul className="mt-1.5 space-y-1">
                  {notes.prerequisites.map((item) => (
                    <li key={item} className="flex items-start gap-1.5 text-[calc(12px*var(--ts))] leading-snug text-fg-muted">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
                  <ListChecks size={10} /> {en ? "Trail exercise" : "Exercício da trilha"}
                </p>
                <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{notes.exercise}</p>
              </div>
            </div>
          )}
          {notes?.completion && notes.completion.length > 0 && (
            <div className="mt-3 rounded-xl border border-accent/25 bg-accent/[0.04] p-3">
              <p className="inline-flex items-center gap-1 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-accent">
                <ListChecks size={10} /> {en ? "You complete this trail when" : "Concluis esta trilha quando"}
              </p>
              <ul className="mt-1.5 grid gap-1 sm:grid-cols-2">
                {notes.completion.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-[calc(12px*var(--ts))] leading-snug text-fg-muted">
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <TrailActions
            slug={trail.slug}
            title={trail.title}
            outcome={trail.outcome}
            resources={trailResources.map((resource) => ({
              slug: resource.slug,
              name: resource.name,
              url: resource.url,
              category: resource.category,
            }))}
          />
        </header>

        <TrailWalkthrough slug={trail.slug} title={trail.title} steps={steps} />

        {practice.length > 0 && (
          <section className="mt-8">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <h2 className="display text-[calc(20px*var(--ts))]">{en ? "Exercises with a completion criterion" : "Exercícios, com critério de conclusão"}</h2>
              <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? `${practice.length} exercises` : `${practice.length} exercícios`}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {practice.map((item, index) => (
                <article key={item.title} className="rounded-xl border border-line bg-surface/50 p-4">
                  <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-accent">
                    {en ? "Exercise" : "Exercício"} {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-1.5 text-[calc(13.5px*var(--ts))] font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{item.brief}</p>
                  <p className="mt-2.5 border-t border-line pt-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
                    <span className="font-medium text-fg-muted">{en ? "Complete when:" : "Concluído quando:"}</span> {item.check}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {(relatedSkills.length > 0 || relatedComponents.length > 0 || relatedPrompts.length > 0) && (
          <section className="mt-8 rounded-2xl border border-line bg-surface/30 p-4 sm:p-5">
            <h2 className="text-[calc(14px*var(--ts))] font-semibold">{en ? "Links from this trail" : "Ligações desta trilha"}</h2>
            <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
              {en ? "Skills, components and prompts that use the same tools or techniques." : "Skills, componentes e prompts que usam as mesmas ferramentas ou técnicas."}
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {relatedSkills.length > 0 && (
                <div>
                  <p className="kicker mb-1.5">Skills</p>
                  <ul className="space-y-1.5">
                    {relatedSkills.map((skill) => (
                      <li key={skill.slug}>
                        <Link href={`/resources/${skill.slug}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent">
                          {skill.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {relatedComponents.length > 0 && (
                <div>
                  <p className="kicker mb-1.5">{en ? "Components" : "Componentes"}</p>
                  <ul className="space-y-1.5">
                    {relatedComponents.map((component) => (
                      <li key={component.id}>
                        <Link href={`/design/components/${component.id}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent">
                          {component.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {relatedPrompts.length > 0 && (
                <div>
                  <p className="kicker mb-1.5">Prompts</p>
                  <ul className="space-y-1.5">
                    {relatedPrompts.map((prompt) => (
                      <li key={prompt.slug}>
                        <Link href={`/prompts/${prompt.slug}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent">
                          {prompt.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {notes && (
          <section className="mt-8 rounded-2xl border border-line bg-surface/30 p-4 sm:p-5">
            <h2 className="inline-flex items-center gap-2 text-[calc(14px*var(--ts))] font-semibold">
              <TriangleAlert size={13} className="text-copper" /> {en ? "Common mistakes, with a fix" : "Erros comuns, com correção"}
            </h2>
            <dl className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {notes.pitfalls.map((pitfall) => (
                <div key={pitfall.problem} className="rounded-xl border border-line bg-surface/50 p-3">
                  <dt className="text-[calc(12px*var(--ts))] font-medium">{pitfall.problem}</dt>
                  <dd className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{pitfall.fix}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
              {en ? "If the error is not here, ask the " : "Se o erro não estiver aqui, pergunta no "}<Link href="/assistant" className="text-accent underline underline-offset-2">{en ? "assistant" : "assistente"}</Link>{en ? " and paste the full message. Vocabulary questions: " : " e cola a mensagem completa. Dúvidas de vocabulário: "}<Gloss term="cli">CLI</Gloss>,{" "}
              <Gloss term="runtime">runtime</Gloss>, <Gloss term="sdk">SDK</Gloss>.
            </p>
          </section>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/40 p-4">
          <div>
            <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{en ? "Next" : "A seguir"}</p>
            <p className="mt-1 text-[calc(13px*var(--ts))] font-medium">{next?.title}</p>
          </div>
          {next && (
            <Link
              href={`/tutorials/${next.slug}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong px-3.5 text-[calc(12px*var(--ts))] text-fg transition hover:border-accent/50"
            >
              {en ? "Open trail" : "Abrir trilha"} <ArrowRight size={12} />
            </Link>
          )}
        </div>

        <p className="mt-5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
          Os recursos desta trilha vêm do catálogo e têm o estado de verificação visível em cada
          ficha. As descrições, exercícios e erros comuns são editoriais; os comandos de instalação
          são os oficiais. O progresso fica apenas neste browser.
        </p>
      </div>
    </div>
  );
}
