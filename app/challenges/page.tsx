import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarClock, CircleAlert, Trophy } from "lucide-react";
import { SavedButton } from "@/components/saved-button";
import { getServerLocale } from "@/lib/locale-server";
import { CHALLENGES, type ChallengeKind } from "@/lib/data/ecosystem-036";

const KIND_LABEL: Record<ChallengeKind, { pt: string; en: string }> = {
  hackathon: { pt: "Hackathon", en: "Hackathon" },
  algorithms: { pt: "Algoritmos", en: "Algorithms" },
  frontend: { pt: "Frontend", en: "Frontend" },
  ctf: { pt: "CTF", en: "CTF" },
  "game-jam": { pt: "Game jam", en: "Game jam" },
  ai: { pt: "Inteligência artificial", en: "Artificial intelligence" },
};

const COPY = {
  pt: {
    kicker: "Challenges, Events & Competitions",
    title: "Pratica hoje. Confirma o evento antes de te inscreveres.",
    intro:
      "Plataformas permanentes e diretórios de eventos, com modalidade, preço, dificuldade e disponibilidade. Não listamos um evento datado sem confirmar a fonte oficial.",
    all: "Todos",
    permanent: "Permanentes",
    events: "Eventos",
    free: "Gratuito",
    freemium: "Gratuito + pago",
    languages: "Linguagens",
    availability: "Disponibilidade",
    always: "Sempre disponível",
    scheduled: "Calendário próprio",
    note: "A data de inscrição pertence a cada evento. Uma competição de 2025 não aparece aqui como oportunidade atual.",
    count: "plataformas",
    empty: "Nenhuma plataforma corresponde a estes filtros.",
    emptyHint: "Limpa um filtro. Não preenchemos o calendário com eventos expirados.",
  },
  en: {
    kicker: "Challenges, Events & Competitions",
    title: "Practise today. Confirm the event before you register.",
    intro:
      "Permanent platforms and event directories, with mode, price, difficulty and availability. We do not list a dated event without confirming the official source.",
    all: "All",
    permanent: "Permanent",
    events: "Events",
    free: "Free",
    freemium: "Free + paid",
    languages: "Languages",
    availability: "Availability",
    always: "Always available",
    scheduled: "Own schedule",
    note: "Registration dates belong to each event. A 2025 competition is not shown here as a current opportunity.",
    count: "platforms",
    empty: "No platform matches these filters.",
    emptyHint: "Clear a filter. We do not fill the calendar with expired events.",
  },
} as const;

type Params = { kind?: string; mode?: string; pricing?: string; difficulty?: string };

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  return {
    title: en ? "Challenges & events" : "Desafios e eventos",
    description: en
      ? "Hackathons, algorithm practice, CTFs, game jams and AI competitions, with honest availability."
      : "Hackathons, algoritmos, CTFs, game jams e competições de IA, com disponibilidade honesta.",
    alternates: { canonical: "/challenges" },
  };
}

export default async function ChallengesPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;
  const visible = CHALLENGES.filter((entry) => {
    if (params.kind && params.kind !== "all" && entry.kind !== params.kind) return false;
    if (params.mode && params.mode !== "all" && entry.mode !== params.mode) return false;
    if (params.pricing && params.pricing !== "all" && entry.pricing !== params.pricing) return false;
    if (params.difficulty && params.difficulty !== "all" && entry.difficulty !== params.difficulty) return false;
    return true;
  });

  function href(patch: Partial<Params>) {
    const merged = { ...params, ...patch };
    const search = new URLSearchParams();
    for (const key of ["kind", "mode", "pricing", "difficulty"] as const) {
      const value = merged[key];
      if (value && value !== "all") search.set(key, value);
    }
    return search.size ? `/challenges?${search.toString()}` : "/challenges";
  }

  return (
    <main className="mx-auto max-w-[1180px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><Trophy size={10} /> {copy.kicker}</span>
        <span className="badge">{CHALLENGES.length} {copy.count}</span>
        <span className="badge"><CalendarClock size={10} /> {copy.permanent} + {copy.events}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[26ch] text-[clamp(2rem,4.4vw,3.2rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[72ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
      <p className="mt-2 max-w-[72ch] text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">{copy.note}</p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        <Link href={href({ kind: "all" })} className={`badge ${!params.kind || params.kind === "all" ? "badge--accent" : ""}`}>{copy.all}</Link>
        {(Object.keys(KIND_LABEL) as ChallengeKind[]).map((kind) => (
          <Link key={kind} href={href({ kind })} className={`badge ${params.kind === kind ? "badge--accent" : ""}`}>{KIND_LABEL[kind][locale]}</Link>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[calc(11.5px*var(--ts))]">
        <span className="text-fg-faint">{copy.availability}:</span>
        <Link href={href({ mode: "permanent" })} className={`underline decoration-dotted ${params.mode === "permanent" ? "text-accent" : "text-fg-muted"}`}>{copy.permanent}</Link>
        <Link href={href({ mode: "events" })} className={`underline decoration-dotted ${params.mode === "events" ? "text-accent" : "text-fg-muted"}`}>{copy.events}</Link>
        <span className="ml-2 text-fg-faint">Preço:</span>
        <Link href={href({ pricing: "free" })} className={`underline decoration-dotted ${params.pricing === "free" ? "text-accent" : "text-fg-muted"}`}>{copy.free}</Link>
        <Link href={href({ pricing: "freemium" })} className={`underline decoration-dotted ${params.pricing === "freemium" ? "text-accent" : "text-fg-muted"}`}>{copy.freemium}</Link>
      </div>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-dashed border-line-strong p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/challenges" className="library-cta mt-4 inline-flex">{en ? "Clear filters" : "Limpar filtros"}</Link>
        </section>
      ) : (
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {visible.map((entry) => (
            <li key={entry.id} id={entry.id} className="scroll-mt-24 rounded-xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`badge ${entry.mode === "events" ? "" : "badge--accent"}`}>{entry.mode === "events" ? copy.events : copy.permanent}</span>
                <span className="badge">{KIND_LABEL[entry.kind][locale]}</span>
                <span className="badge">{entry.pricing === "free" ? copy.free : copy.freemium}</span>
                <SavedButton itemRef={`challenge:${entry.id}`} name={entry.name} compact className="ml-auto" />
              </div>
              <h2 className="mt-2 text-[calc(16px*var(--ts))] font-semibold">
                <a href={entry.url} target="_blank" rel="noreferrer noopener" className="hover:text-accent">{entry.name} <ArrowUpRight size={12} className="inline" /></a>
              </h2>
              <p className="mt-1 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{en ? entry.summaryEn : entry.summaryPt}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-[calc(11px*var(--ts))]">
                <div><dt className="text-fg-faint">{copy.languages}</dt><dd>{entry.languages.join(", ")}</dd></div>
                <div><dt className="text-fg-faint">{copy.availability}</dt><dd>{entry.availability === "always" ? copy.always : copy.scheduled}</dd></div>
              </dl>
              <p className="mt-2 flex items-start gap-1.5 text-[calc(10.5px*var(--ts))] leading-snug text-fg-faint">
                <CircleAlert size={11} className="mt-0.5 shrink-0" /> {en ? entry.noteEn : entry.notePt}
              </p>
              <Link href={`/explore?q=${encodeURIComponent(entry.name)}`} className="mt-2 inline-block text-[calc(11px*var(--ts))] text-fg-muted underline decoration-dotted hover:text-fg">
                {en ? "Look for a dated update in the feed" : "Procurar uma atualização datada no feed"}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
