import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Layers, Sparkles } from "lucide-react";
import { GOALS, goalEffects, goalResources, goalStyles, goalTrails } from "@/lib/goals";
import { getServerLocale } from "@/lib/locale-server";
import { Badge } from "@/components/ui";
import { Icon } from "@/components/icon";
import { ResourceMark } from "@/components/resource-mark";
import { IntentPhrases } from "@/components/intent-phrases";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "Discover by goal" : "Descobrir por objetivo",
    description: en
      ? "Start from what you want to build: a website, a game, a video, a secure app or a new skill. Each path is a selection of real DevDocX resources."
      : "Começa pelo que queres construir: um website, um jogo, um vídeo, uma aplicação segura ou uma nova competência. Cada caminho é uma seleção de recursos reais do DevDocX.",
  };
}

export default async function GoalsPage() {
  const locale = await getServerLocale();
  const en = locale === "en";

  return (
    <div>
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-10 sm:py-14">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              <Compass size={10} /> {en ? "outcome-first discovery" : "descoberta por objetivo"}
            </Badge>
            <Badge tone="outline">{en ? `${GOALS.length} paths` : `${GOALS.length} caminhos`}</Badge>
          </div>
          <h1 className="hero-type mt-4 max-w-[26ch] text-[clamp(2.1rem,4.6vw,3.4rem)]">
            {en ? "Start from what you want to make." : "Começa pelo que queres criar."}
          </h1>
          <p className="mt-4 max-w-[58ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? "You do not need to know the name of the tool first. Pick an outcome and DevDocX assembles real resources, trails, effects, styles and prompts around it — with the reason each one appears."
              : "Não precisas de saber o nome da ferramenta à partida. Escolhe um resultado e o DevDocX reúne recursos reais, percursos, efeitos, estilos e prompts à volta dele — com a razão pela qual cada um aparece."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 py-8">
        <div className="mb-8">
          <IntentPhrases locale={locale} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GOALS.map((goal) => {
            const picks = goalResources(goal, 24);
            const marks = picks.slice(0, 5);
            const resources = picks.length;
            const trails = goalTrails(goal).length;
            const effects = goalEffects(goal).length;
            const styles = goalStyles(goal).length;
            return (
              <Link
                key={goal.id}
                href={`/goals/${goal.id}`}
                className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-line bg-surface/50 p-5 transition hover:border-accent/40 hover:bg-surface"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                      <Icon name={goal.icon} size={17} />
                    </span>
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {marks.map((resource) => (
                        <span
                          key={resource.slug}
                          title={resource.name}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-2/60"
                        >
                          <ResourceMark slug={resource.slug} name={resource.name} size={24} />
                        </span>
                      ))}
                    </div>
                  </div>
                  <ArrowRight size={15} className="mt-1 shrink-0 text-fg-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>
                <div>
                  <h2 className="text-[calc(17px*var(--ts))] font-semibold leading-snug">{goal.title[locale]}</h2>
                  <p className="mt-1.5 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
                    {goal.summary[locale]}
                  </p>
                </div>
                <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-3 font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                  <span className="inline-flex items-center gap-1">
                    <Layers size={10} /> {resources} {en ? "resources" : "recursos"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Compass size={10} /> {trails} {en ? "trails" : "percursos"}
                  </span>
                  {effects > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Sparkles size={10} /> {effects} {en ? "effects" : "efeitos"}
                    </span>
                  )}
                  {styles > 0 && <span>{styles} {en ? "styles" : "estilos"}</span>}
                </div>
              </Link>
            );
          })}
        </div>

        <p className="mt-8 border-t border-line pt-4 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
          {en
            ? "A goal is a lens, not a separate catalogue. Every resource shown is a real catalogue row; effects, styles, trails and prompts are resolved from their own verified modules. Nothing is generated by a model."
            : "Um objetivo é uma lente, não um catálogo separado. Cada recurso mostrado é uma linha real do catálogo; efeitos, estilos, percursos e prompts são resolvidos pelos seus próprios módulos verificados. Nada é gerado por um modelo."}
        </p>
      </section>
    </div>
  );
}
