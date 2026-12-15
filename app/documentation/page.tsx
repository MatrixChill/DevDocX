import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookMarked } from "lucide-react";
import { SavedButton } from "@/components/saved-button";
import { getServerLocale } from "@/lib/locale-server";
import { DOCUMENTATION, type DocumentationEntry } from "@/lib/data/ecosystem-036";

const PURPOSE_LABEL: Record<DocumentationEntry["purpose"], { pt: string; en: string }> = {
  linguagem: { pt: "Linguagem", en: "Language" },
  framework: { pt: "Framework", en: "Framework" },
  dados: { pt: "Dados", en: "Data" },
  api: { pt: "API", en: "API" },
  cloud: { pt: "Cloud", en: "Cloud" },
  seguranca: { pt: "Segurança", en: "Security" },
  graficos: { pt: "Gráficos", en: "Graphics" },
  jogos: { pt: "Jogos", en: "Games" },
  ferramentas: { pt: "Ferramentas", en: "Tooling" },
};

const COPY = {
  pt: {
    kicker: "Documentation Hub",
    title: "A documentação certa, por tecnologia e nível.",
    intro:
      "Referências oficiais para linguagens, frameworks, dados, cloud e gráficos. Cada ficha liga à fonte e diz o que cobre; nenhuma documentação protegida é copiada.",
    all: "Todas",
    beginner: "Iniciante",
    intermediate: "Intermédio",
    advanced: "Avançado",
    technology: "Tecnologia",
    level: "Nível",
    purpose: "Finalidade",
    related: "Relacionado",
    count: "referências",
    empty: "Nenhuma referência corresponde a estes filtros.",
    emptyHint: "Limpa o nível ou a finalidade. Os links não foram substituídos por páginas inventadas.",
  },
  en: {
    kicker: "Documentation Hub",
    title: "The right documentation, by technology and level.",
    intro:
      "Official references for languages, frameworks, data, cloud and graphics. Every card links to the source and says what it covers; no protected documentation is copied.",
    all: "All",
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
    technology: "Technology",
    level: "Level",
    purpose: "Purpose",
    related: "Related",
    count: "references",
    empty: "No reference matches these filters.",
    emptyHint: "Clear the level or purpose. Links were not replaced by invented pages.",
  },
} as const;

type Params = { level?: string; purpose?: string; q?: string };

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  return {
    title: en ? "Documentation Hub" : "Documentation Hub",
    description: en
      ? "Official technical documentation by technology, level and purpose."
      : "Documentação técnica oficial por tecnologia, nível e finalidade.",
    alternates: { canonical: "/documentation" },
  };
}

export default async function DocumentationPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;
  const q = params.q?.trim().toLowerCase() ?? "";
  const visible = DOCUMENTATION.filter((entry) => {
    if (params.level && params.level !== "all" && entry.level !== params.level) return false;
    if (params.purpose && params.purpose !== "all" && entry.purpose !== params.purpose) return false;
    if (q && !`${entry.name} ${entry.technology} ${entry.language} ${entry.summaryPt} ${entry.summaryEn}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const technologies = Array.from(new Set(DOCUMENTATION.map((entry) => entry.technology))).sort();

  function href(patch: Partial<Params>) {
    const merged = { ...params, ...patch };
    const search = new URLSearchParams();
    for (const key of ["level", "purpose", "q"] as const) {
      const value = merged[key];
      if (value && value !== "all") search.set(key, value);
    }
    return search.size ? `/documentation?${search.toString()}` : "/documentation";
  }

  return (
    <main className="mx-auto max-w-[1180px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><BookMarked size={10} /> {copy.kicker}</span>
        <span className="badge">{DOCUMENTATION.length} {copy.count}</span>
        <span className="badge">{technologies.length} {copy.technology.toLowerCase()}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[25ch] text-[clamp(2rem,4.4vw,3.2rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[72ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

      <form action="/documentation" method="get" className="mt-6 rounded-xl border border-line bg-surface p-4">
        <div className="grid gap-3 lg:grid-cols-[1.8fr_1fr_1fr_auto]">
          <input name="q" defaultValue={params.q ?? ""} placeholder={`${copy.technology}…`} aria-label={copy.technology} className="rounded-lg border border-line bg-bg px-3 py-2 text-[13px] outline-none focus:border-accent/50" />
          <select name="level" defaultValue={params.level ?? "all"} aria-label={copy.level} className="rounded-lg border border-line bg-bg px-3 py-2 text-[13px]">
            <option value="all">{copy.level}: {copy.all}</option>
            <option value="iniciante">{copy.beginner}</option>
            <option value="intermédio">{copy.intermediate}</option>
            <option value="avançado">{copy.advanced}</option>
          </select>
          <select name="purpose" defaultValue={params.purpose ?? "all"} aria-label={copy.purpose} className="rounded-lg border border-line bg-bg px-3 py-2 text-[13px]">
            <option value="all">{copy.purpose}: {copy.all}</option>
            {(Object.keys(PURPOSE_LABEL) as DocumentationEntry["purpose"][]).map((purpose) => <option key={purpose} value={purpose}>{PURPOSE_LABEL[purpose][locale]}</option>)}
          </select>
          <button type="submit" className="library-cta justify-center">{en ? "Search" : "Pesquisar"}</button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Link href={href({ purpose: "all" })} className={`badge ${!params.purpose || params.purpose === "all" ? "badge--accent" : ""}`}>{copy.all}</Link>
        {(Object.keys(PURPOSE_LABEL) as DocumentationEntry["purpose"][]).map((purpose) => (
          <Link key={purpose} href={href({ purpose })} className={`badge ${params.purpose === purpose ? "badge--accent" : ""}`}>{PURPOSE_LABEL[purpose][locale]}</Link>
        ))}
      </div>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-dashed border-line-strong p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/documentation" className="library-cta mt-4 inline-flex">{en ? "Clear filters" : "Limpar filtros"}</Link>
        </section>
      ) : (
        <ul className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((entry) => (
            <li key={entry.id} id={entry.id} className="scroll-mt-24 rounded-xl border border-line bg-surface p-4">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge">{entry.technology}</span>
                    <span className="badge">{entry.level}</span>
                  </div>
                  <h2 className="mt-2 text-[calc(15px*var(--ts))] font-semibold leading-snug">{entry.name}</h2>
                </div>
                <SavedButton itemRef={`doc:${entry.id}`} name={entry.name} compact />
              </div>
              <p className="mt-1 text-[calc(11.5px*var(--ts))] text-fg-faint">{entry.language}</p>
              <p className="mt-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{en ? entry.summaryEn : entry.summaryPt}</p>
              <p className="mt-2 text-[calc(10.5px*var(--ts))] text-fg-faint">{PURPOSE_LABEL[entry.purpose][locale]} · {copy.related}: {entry.related.join(", ")}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[calc(12px*var(--ts))]">
                <a href={entry.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-accent">{copy.kicker.split(" ")[0]} <ArrowUpRight size={11} /></a>
                <Link href={`/packages?q=${encodeURIComponent(entry.technology)}`} className="text-fg-muted hover:text-fg">{en ? "Packages" : "Pacotes"}</Link>
                <Link href={`/explore?q=${encodeURIComponent(entry.technology)}`} className="text-fg-muted hover:text-fg">{en ? "Catalogue" : "Catálogo"}</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
