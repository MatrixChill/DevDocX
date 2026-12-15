import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, CircleAlert } from "lucide-react";
import { SavedButton } from "@/components/saved-button";
import { getServerLocale } from "@/lib/locale-server";
import { CAREER } from "@/lib/data/ecosystem-036";

const COPY = {
  pt: {
    kicker: "Career Hub",
    title: "Carreira com prática, provas e contexto.",
    intro:
      "Recursos reconhecidos para o primeiro emprego, entrevistas, portfólio, open source e trabalho independente. Não inventamos vagas, salários nem promessas de contratação.",
    all: "Todos",
    beginner: "Primeiro emprego",
    experienced: "Experiente",
    freelance: "Freelance",
    free: "Gratuito",
    freemium: "Gratuito + pago",
    paid: "Pago",
    topics: "Temas",
    count: "recursos",
    noOffers: "Este hub não lista ofertas de emprego nem salários. Abre o recurso original e confirma as condições.",
    empty: "Nenhum recurso corresponde a estes filtros.",
    emptyHint: "Limpa um filtro ou escolhe outra fase da carreira.",
    related: "Continuar",
  },
  en: {
    kicker: "Career Hub",
    title: "A career with practice, evidence and context.",
    intro:
      "Recognised resources for a first job, interviews, portfolio, open source and independent work. We do not invent vacancies, salaries or hiring promises.",
    all: "All",
    beginner: "First job",
    experienced: "Experienced",
    freelance: "Freelance",
    free: "Free",
    freemium: "Free + paid",
    paid: "Paid",
    topics: "Topics",
    count: "resources",
    noOffers: "This hub lists no job offers or salaries. Open the original resource and confirm the terms.",
    empty: "No resource matches these filters.",
    emptyHint: "Clear a filter or choose another career stage.",
    related: "Continue",
  },
} as const;

type Params = { audience?: string; topic?: string; pricing?: string };

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  return {
    title: en ? "Career Hub" : "Career Hub",
    description: en
      ? "Portfolio, interviews, open source, certifications and freelance resources, with no invented offers."
      : "Portfólio, entrevistas, open source, certificações e freelance, sem ofertas inventadas.",
    alternates: { canonical: "/career" },
  };
}

export default async function CareerPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;
  const topics = Array.from(new Set(CAREER.flatMap((entry) => entry.topics))).sort();
  const visible = CAREER.filter((entry) => {
    if (params.audience && params.audience !== "all" && entry.audience !== params.audience) return false;
    if (params.pricing && params.pricing !== "all" && entry.pricing !== params.pricing) return false;
    if (params.topic && params.topic !== "all" && !entry.topics.includes(params.topic)) return false;
    return true;
  });

  function href(patch: Partial<Params>) {
    const merged = { ...params, ...patch };
    const search = new URLSearchParams();
    for (const key of ["audience", "topic", "pricing"] as const) {
      const value = merged[key];
      if (value && value !== "all") search.set(key, value);
    }
    return search.size ? `/career?${search.toString()}` : "/career";
  }

  return (
    <main className="mx-auto max-w-[1180px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><BriefcaseBusiness size={10} /> {copy.kicker}</span>
        <span className="badge">{CAREER.length} {copy.count}</span>
        <span className="badge">{en ? "No invented offers" : "Sem ofertas inventadas"}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[25ch] text-[clamp(2rem,4.4vw,3.2rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[72ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
      <p className="mt-2 max-w-[72ch] text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">{copy.noOffers}</p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        <Link href={href({ audience: "all" })} className={`badge ${!params.audience || params.audience === "all" ? "badge--accent" : ""}`}>{copy.all}</Link>
        {(["iniciante", "experiente", "freelance"] as const).map((audience) => (
          <Link key={audience} href={href({ audience })} className={`badge ${params.audience === audience ? "badge--accent" : ""}`}>
            {audience === "iniciante" ? copy.beginner : audience === "experiente" ? copy.experienced : copy.freelance}
          </Link>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[calc(11.5px*var(--ts))]">
        <span className="text-fg-faint">{copy.topics}:</span>
        <Link href={href({ topic: "all" })} className={`underline decoration-dotted ${!params.topic || params.topic === "all" ? "text-accent" : "text-fg-muted"}`}>{copy.all}</Link>
        {topics.map((topic) => (
          <Link key={topic} href={href({ topic })} className={`underline decoration-dotted ${params.topic === topic ? "text-accent" : "text-fg-muted hover:text-fg"}`}>{topic}</Link>
        ))}
      </div>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-dashed border-line-strong p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/career" className="library-cta mt-4 inline-flex">{en ? "Clear filters" : "Limpar filtros"}</Link>
        </section>
      ) : (
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {visible.map((entry) => (
            <li key={entry.id} id={entry.id} className="scroll-mt-24 rounded-xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="badge badge--accent">
                  {entry.audience === "iniciante" ? copy.beginner : entry.audience === "experiente" ? copy.experienced : copy.freelance}
                </span>
                <span className="badge">{entry.pricing === "free" ? copy.free : entry.pricing === "freemium" ? copy.freemium : copy.paid}</span>
                <SavedButton itemRef={`career:${entry.id}`} name={entry.name} compact className="ml-auto" />
              </div>
              <h2 className="mt-2 text-[calc(16px*var(--ts))] font-semibold">
                <a href={entry.url} target="_blank" rel="noreferrer noopener" className="hover:text-accent">{entry.name} <ArrowUpRight size={12} className="inline" /></a>
              </h2>
              <p className="mt-1 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{en ? entry.summaryEn : entry.summaryPt}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {entry.topics.map((topic) => <span key={topic} className="badge">{topic}</span>)}
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-[calc(10.5px*var(--ts))] leading-snug text-fg-faint">
                <CircleAlert size={11} className="mt-0.5 shrink-0" /> {en ? entry.noteEn : entry.notePt}
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-[calc(11.5px*var(--ts))]">
                <Link href="/tutorials" className="text-fg-muted underline decoration-dotted hover:text-fg">{en ? "Learning trails" : "Percursos"}</Link>
                <Link href="/prompts/studio" className="text-fg-muted underline decoration-dotted hover:text-fg">Prompt Studio</Link>
                <Link href="/communities" className="text-fg-muted underline decoration-dotted hover:text-fg">{en ? "Communities" : "Comunidades"}</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
