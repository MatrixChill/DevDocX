import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Compass, Layers, Sparkles, Wand2 } from "lucide-react";
import {
  GOALS,
  GOAL_BY_ID,
  goalEffects,
  goalPrompts,
  goalResources,
  goalStyles,
  goalTrails,
} from "@/lib/goals";
import { getServerLocale } from "@/lib/locale-server";
import { promptFor, trailFor } from "@/lib/editorial";
import { STYLE_COPY_EN } from "@/lib/style-copy-en";
import { Badge } from "@/components/ui";
import { Icon } from "@/components/icon";
import { ResourceGrid } from "@/components/resource-item";
import { StyleSwatch } from "@/components/style-swatch";
import { SaveGoalButton } from "@/components/save-goal-button";

type Params = Promise<{ id: string }>;

export function generateStaticParams() {
  return GOALS.map((goal) => ({ id: goal.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const goal = GOAL_BY_ID.get(id);
  if (!goal) return { title: "Goal" };
  const locale = await getServerLocale();
  return {
    title: goal.title[locale],
    description: goal.summary[locale],
  };
}

export default async function GoalPage({ params }: { params: Params }) {
  const { id } = await params;
  const goal = GOAL_BY_ID.get(id);
  if (!goal) notFound();
  const locale = await getServerLocale();
  const en = locale === "en";
  const resources = goalResources(goal, 12);
  const trails = goalTrails(goal).map((trail) => trailFor(trail, locale));
  // Effect entries only have reviewed Portuguese copy today; showing them in the
  // English edition would leak untranslated text, so they stay in PT only.
  const effects = en ? [] : goalEffects(goal);
  const styles = goalStyles(goal);
  const prompts = goalPrompts(goal).map((prompt) => promptFor(prompt, locale));

  return (
    <div>
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-8 sm:py-12">
          <nav className="mb-4 flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint" aria-label="Breadcrumb">
            <Link href="/goals" className="hover:text-fg">
              {en ? "Goals" : "Objetivos"}
            </Link>
            <span>/</span>
            <span className="text-fg-muted">{goal.title[locale]}</span>
          </nav>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                <Icon name={goal.icon} size={19} />
              </span>
              <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2rem,4.4vw,3.2rem)]">{goal.title[locale]}</h1>
              <p className="mt-3 max-w-[58ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{goal.summary[locale]}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <SaveGoalButton name={goal.title[locale]} slugs={resources.map((resource) => resource.slug)} locale={locale} />
                <Link
                  href={`/prompts/studio?goal=${goal.id}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
                >
                  <Wand2 size={13} /> {en ? "Open Prompt Studio" : "Abrir Prompt Studio"}
                </Link>
                <Link
                  href={`/explore?category=${encodeURIComponent(goal.categories[0] ?? "")}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
                >
                  <Layers size={13} /> {en ? "Browse the category" : "Explorar a categoria"}
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface/50 p-4">
              <p className="kicker">{en ? "The plan" : "O plano"}</p>
              <ol className="mt-3 space-y-3">
                {goal.steps.map((step, index) => (
                  <li key={step.pt} className="flex gap-3">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 font-mono text-[calc(10px*var(--ts))] text-accent">
                      {index + 1}
                    </span>
                    <p className="text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{step[locale]}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 py-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">{en ? "Selected for this outcome" : "Selecionado para este resultado"}</p>
            <h2 className="display mt-1 text-[calc(22px*var(--ts))]">
              {en ? "Real resources, with a reason to be here" : "Recursos reais, com uma razão para estarem aqui"}
            </h2>
          </div>
          <Link href={`/explore?category=${encodeURIComponent(goal.categories[0] ?? "")}`} className="text-[calc(12px*var(--ts))] text-accent hover:underline">
            {en ? "see the full category →" : "ver a categoria completa →"}
          </Link>
        </div>
        <ResourceGrid resources={resources} view="gallery" locale={locale} />
      </section>

      {(trails.length > 0 || effects.length > 0 || styles.length > 0 || prompts.length > 0) && (
        <section className="border-t border-line bg-surface/25">
          <div className="mx-auto grid max-w-[1120px] gap-8 px-5 py-8 lg:grid-cols-2">
            {trails.length > 0 && (
              <div>
                <h2 className="flex items-center gap-2 text-[calc(16px*var(--ts))] font-semibold">
                  <Compass size={15} className="text-accent" /> {en ? "Trails in the right order" : "Percursos na ordem certa"}
                </h2>
                <div className="mt-3 space-y-2">
                  {trails.map((trail) => (
                    <Link
                      key={trail.slug}
                      href={`/tutorials/${trail.slug}`}
                      className="group flex items-start justify-between gap-3 rounded-lg border border-line bg-surface/60 p-3 transition hover:border-accent/40"
                    >
                      <div>
                        <p className="text-[calc(13px*var(--ts))] font-medium">{trail.title}</p>
                        <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">{trail.summary}</p>
                        <p className="mt-1.5 inline-flex items-center gap-1 font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                          <Clock size={9} /> {trail.steps.length} {en ? "steps" : "passos"} · {trail.minutes} min
                        </p>
                      </div>
                      <ArrowRight size={13} className="mt-1 shrink-0 text-fg-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {effects.length > 0 && (
              <div>
                <h2 className="flex items-center gap-2 text-[calc(16px*var(--ts))] font-semibold">
                  <Sparkles size={15} className="text-accent" /> {en ? "Effects to try" : "Efeitos para experimentar"}
                </h2>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {effects.map((effect) => (
                    <Link
                      key={effect.id}
                      href={`/effects/${effect.id}`}
                      className="group rounded-lg border border-line bg-surface/60 p-3 transition hover:border-accent/40"
                    >
                      <p className="text-[calc(12.5px*var(--ts))] font-medium">{effect.name}</p>
                      <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">{effect.summary}</p>
                      <p className="mt-1.5 font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                        {effect.family} · {effect.difficulty}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {styles.length > 0 && (
              <div>
                <h2 className="text-[calc(16px*var(--ts))] font-semibold">{en ? "Visual languages" : "Linguagens visuais"}</h2>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {styles.map((style) => (
                    <Link
                      key={style.id}
                      href={`/design/${style.id}`}
                      className="group overflow-hidden rounded-lg border border-line bg-surface/60 transition hover:border-accent/40"
                    >
                      <div className="h-20">
                        <StyleSwatch id={style.id} />
                      </div>
                      <div className="p-2.5">
                        <p className="text-[calc(12px*var(--ts))] font-medium">{style.name}</p>
                        <p className="mt-0.5 line-clamp-2 text-[calc(10.5px*var(--ts))] leading-snug text-fg-faint">
                          {(en ? STYLE_COPY_EN[style.id]?.tagline : undefined) ?? style.tagline}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {prompts.length > 0 && (
              <div>
                <h2 className="flex items-center gap-2 text-[calc(16px*var(--ts))] font-semibold">
                  <Wand2 size={15} className="text-accent" /> {en ? "Prompts to adapt" : "Prompts para adaptar"}
                </h2>
                <div className="mt-3 space-y-2">
                  {prompts.map((prompt) => (
                    <Link
                      key={prompt.slug}
                      href={`/prompts/${prompt.slug}`}
                      className="block rounded-lg border border-line bg-surface/60 p-3 transition hover:border-accent/40"
                    >
                      <p className="text-[calc(12.5px*var(--ts))] font-medium">{prompt.title}</p>
                      <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">{prompt.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1120px] px-5 py-8">
        <p className="rounded-lg border border-dashed border-line-strong p-4 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
          <strong className="text-fg">{en ? "Why these?" : "Porque estes?"}</strong>{" "}
          {en
            ? "The first entries are curated anchors for this outcome. The rest are ranked by the goal's real categories and tags in the catalogue; trails, effects, styles and prompts come from their own modules. No compatibility is claimed beyond the fields each resource declares."
            : "As primeiras entradas são âncoras curadas para este resultado. As restantes são ordenadas pelas categorias e tags reais do objetivo no catálogo; percursos, efeitos, estilos e prompts vêm dos seus próprios módulos. Nenhuma compatibilidade é afirmada além dos campos que cada recurso declara."}
        </p>
      </section>
    </div>
  );
}
