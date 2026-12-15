import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Lightbulb } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { IDEAS, IDEA_STATS, type IdeaDifficulty } from "@/lib/data/ideas";
import { API_BY_ID } from "@/lib/data/apis";

const COPY = {
  pt: {
    kicker: "Ideias de projeto",
    title: "Uma ideia, um plano que podes executar.",
    intro:
      "Cada ideia lista funcionalidades, APIs, serviços, componentes, comunidades e passos. Nenhuma está a correr nesta página: o estado do preview está declarado em cada ficha.",
    all: "Todas",
    beginner: "Iniciante",
    intermediate: "Intermédio",
    advanced: "Avançado",
    apis: "APIs",
    open: "Abrir especificação",
    empty: "Nenhuma ideia corresponde a este filtro.",
    emptyHint: "Escolhe outro nível ou volta a todas as ideias.",
    count: "ideias",
  },
  en: {
    kicker: "Project ideas",
    title: "One idea, a plan you can execute.",
    intro:
      "Each idea lists features, APIs, services, components, communities and steps. None runs on this page: the preview state is stated on every page.",
    all: "All",
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
    apis: "APIs",
    open: "Open the spec",
    empty: "No idea matches this filter.",
    emptyHint: "Pick another level or return to every idea.",
    count: "ideas",
  },
} as const;

const LEVEL_LABEL: Record<IdeaDifficulty, { pt: string; en: string }> = {
  iniciante: { pt: "Iniciante", en: "Beginner" },
  intermédio: { pt: "Intermédio", en: "Intermediate" },
  avançado: { pt: "Avançado", en: "Advanced" },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "Project ideas" : "Ideias de projeto",
    description: en
      ? "Project specs with features, APIs, services, UI components, communities, a prompt and an implementation plan."
      : "Especificações de projetos com funcionalidades, APIs, serviços, componentes, comunidades, prompt e plano de implementação.",
    alternates: { canonical: "/ideas" },
  };
}

type Params = { level?: string };

export default async function IdeasPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;
  const visible = IDEAS.filter((idea) => !params.level || params.level === "all" || idea.difficulty === params.level);

  return (
    <main className="mx-auto max-w-[1120px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><Lightbulb size={10} /> {copy.kicker}</span>
        <span className="badge">{IDEA_STATS.total} {copy.count}</span>
        <span className="badge">{IDEA_STATS.apis} {copy.apis.toLowerCase()}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2rem,4.4vw,3.1rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[70ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        <Link href="/ideas" className={`badge ${!params.level || params.level === "all" ? "badge--accent" : ""}`}>{copy.all}</Link>
        {(["iniciante", "intermédio", "avançado"] as const).map((level) => (
          <Link key={level} href={`/ideas?level=${level}`} className={`badge ${params.level === level ? "badge--accent" : ""}`}>
            {LEVEL_LABEL[level][locale]}
          </Link>
        ))}
      </div>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-line bg-surface p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/ideas" className="library-cta mt-4 inline-flex">{en ? "Clear filter" : "Limpar filtro"}</Link>
        </section>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {visible.map((idea) => {
            const apis = idea.apis.map((id) => API_BY_ID.get(id)).filter((api) => Boolean(api));
            return (
              <li key={idea.slug} className="rounded-xl border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[calc(16px*var(--ts))] font-semibold">{en ? idea.titleEn : idea.titlePt}</h2>
                  <span className="badge shrink-0">{LEVEL_LABEL[idea.difficulty][locale]}</span>
                </div>
                <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">{en ? idea.summaryEn : idea.summaryPt}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {apis.slice(0, 3).map((api) => (
                    <span key={api!.id} className="badge">{api!.name}</span>
                  ))}
                </div>
                <p className="mt-2 text-[11.5px] text-fg-faint">
                  {en ? "Preview" : "Preview"}: {idea.preview === "conceptual" ? (en ? "conceptual plan" : "plano conceptual") : (en ? "functional" : "funcional")}
                </p>
                <Link href={`/ideas/${idea.slug}`} className="mt-3 inline-flex items-center gap-1 text-[12.5px] text-accent hover:underline">
                  {copy.open} <ArrowUpRight size={12} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
