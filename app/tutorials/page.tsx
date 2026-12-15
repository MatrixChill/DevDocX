import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Compass, Layers } from "lucide-react";
import { TRAILS } from "@/lib/trails";
import { PACKS } from "@/lib/packs";
import { getServerLocale } from "@/lib/locale-server";
import { TRAIL_LEVEL_LABELS_EN, trailFor } from "@/lib/editorial";
import { packFor } from "@/lib/support-editorial";
import { Badge } from "@/components/ui";
import { TrailResume } from "@/components/trail-resume";
import { TrailCardProgress } from "@/components/trail-card-progress";
import { RevealText } from "@/components/reveal-text";

export const dynamic = "force-dynamic";

const LEVEL_EN: Record<string, string> = {
  iniciado: "beginner",
  intermédio: "intermediate",
  avançado: "advanced",
};

const COPY = {
  pt: {
    title: "Tutoriais e trilhas",
    description:
      "Trilhas guiadas, por objetivo e por stack, construídas apenas com recursos verificados do catálogo DevDocX.",
    badge: "trilhas abertas",
    count: (count: number) => `${count} percursos`,
    heading: "Aprender na ordem certa.",
    intro:
      "Cada trilha encadeia recursos reais do catálogo, com o porquê de cada passo. Sem vídeos intermináveis e sem progresso inventado: o que fizeres fica no teu browser.",
    steps: (count: number) => `${count} passos`,
    packsTitle: "Preferes um ambiente inteiro?",
    packsBody:
      "Os packs são o resultado final de uma trilha: ferramentas, comandos e justificação num ficheiro exportável.",

  },
  en: {
    title: "Tutorials and trails",
    description:
      "Guided trails by goal and by stack, built only from verified resources in the DevDocX catalogue.",
    badge: "open trails",
    count: (count: number) => `${count} paths`,
    heading: "Learn in the right order.",
    intro:
      "Every trail chains real catalogue resources and explains why each step exists. No endless videos and no invented progress: what you complete stays in your browser.",
    steps: (count: number) => `${count} steps`,
    packsTitle: "Would you rather start with a whole environment?",
    packsBody:
      "Packs are the end result of a trail: tools, commands and the reasoning in one exportable file.",

  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function TutorialsPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const trails = TRAILS.map((trail) => trailFor(trail, locale));
  return (
    <div>
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-10 sm:py-14">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              <Compass size={10} /> {copy.badge}
            </Badge>
            <Badge tone="outline">{copy.count(TRAILS.length)}</Badge>
          </div>
          <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2.1rem,4.6vw,3.4rem)]">
            <RevealText text={copy.heading} />
          </h1>
          <p className="mt-4 max-w-[54ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 py-10">
        <div className="mb-3">
          <TrailResume />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {trails.map((trail) => (
            <Link
              key={trail.slug}
              href={`/tutorials/${trail.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface/50 p-5 transition hover:border-accent/40 hover:bg-surface"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.16em] text-fg-faint">
                  {trail.kicker}
                </span>
                <span className="text-fg-faint">·</span>
                <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                  {locale === "en" ? TRAIL_LEVEL_LABELS_EN[trail.level] ?? LEVEL_EN[trail.level] : trail.level}
                </span>
              </div>
              <h2 className="mt-2 text-[calc(18px*var(--ts))] font-semibold leading-snug">
                {trail.title}
              </h2>
              <p className="mt-1.5 flex-1 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
                {trail.summary}
              </p>
              <TrailCardProgress slug={trail.slug} total={trail.steps.length} />
              <p className="mt-4 flex items-center gap-3 border-t border-line pt-3 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                <span className="inline-flex items-center gap-1">
                  <Layers size={10} /> {copy.steps(trail.steps.length)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={10} /> {trail.minutes} min
                </span>
                <ArrowRight size={12} className="ml-auto transition group-hover:translate-x-0.5 group-hover:text-accent" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-surface/25">
        <div className="mx-auto max-w-[1120px] px-5 py-10">
          <h2 className="display text-[calc(24px*var(--ts))]">{copy.packsTitle}</h2>
          <p className="mt-1.5 max-w-[52ch] text-[calc(12.5px*var(--ts))] text-fg-muted">{copy.packsBody}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {PACKS.map((pack) => (
              <Link
                key={pack.slug}
                href={`/packs/${pack.slug}`}
                className="rounded-full border border-line bg-surface/50 px-3 py-1.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
              >
                {packFor(pack, locale).name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
