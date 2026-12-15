import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Code2, Search } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { API_BY_ID } from "@/lib/data/apis";
import {
  SDKS,
  SDK_LANGUAGES,
  SDK_LANGUAGE_LABEL,
  SDK_STATS,
  type SdkLanguage,
} from "@/lib/data/sdks";

const COPY = {
  pt: {
    kicker: "SDKs e clientes",
    title: "A biblioteca que fala a tua linguagem.",
    intro:
      "Clientes oficiais e comunitários, ligados à API que implementam e à documentação do fornecedor. Não há números de versão: mudam e não foram medidos aqui.",
    search: "Filtrar por nome, fornecedor ou pacote",
    official: "Oficial",
    community: "Comunitária",
    officialOnly: "Só oficiais",
    all: "Todas as linguagens",
    api: "API",
    docs: "Documentação",
    empty: "Nenhum SDK corresponde a este filtro.",
    emptyHint: "Limpa o filtro ou escolhe outra linguagem. A pesquisa não foi alterada.",
    clear: "Limpar filtros",
    note: "Um SDK comunitário pode ser excelente e continuar a não ser suportado pelo fornecedor. A etiqueta diz qual é o caso.",
  },
  en: {
    kicker: "SDKs and clients",
    title: "The library that speaks your language.",
    intro:
      "Official and community clients, linked to the API they implement and to the vendor documentation. No version numbers: they change and were not measured here.",
    search: "Filter by name, vendor or package",
    official: "Official",
    community: "Community",
    officialOnly: "Official only",
    all: "All languages",
    api: "API",
    docs: "Documentation",
    empty: "No SDK matches this filter.",
    emptyHint: "Clear the filter or pick another language. Your search was not changed.",
    clear: "Clear filters",
    note: "A community SDK can be excellent and still not supported by the vendor. The label states which case applies.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "SDK library" : "Biblioteca de SDKs",
    description: en
      ? "Official and community SDKs for the catalogued APIs, by language, vendor and package, with documentation links."
      : "SDKs oficiais e comunitários para as APIs catalogadas, por linguagem, fornecedor e pacote, com ligação à documentação.",
    alternates: { canonical: "/sdks" },
  };
}

type Params = { lang?: string; kind?: string; q?: string };

function hrefFor(params: Params, patch: Partial<Params>) {
  const merged = { ...params, ...patch };
  const search = new URLSearchParams();
  for (const key of ["lang", "kind", "q"] as const) {
    const value = merged[key]?.trim();
    if (value && value !== "all") search.set(key, value);
  }
  const query = search.toString();
  return query ? `/sdks?${query}` : "/sdks";
}

export default async function SdksPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;
  const query = params.q?.toLowerCase().trim() ?? "";

  const visible = SDKS.filter((sdk) => {
    if (params.lang && params.lang !== "all" && !sdk.languages.includes(params.lang as SdkLanguage)) return false;
    if (params.kind === "official" && !sdk.official) return false;
    if (params.kind === "community" && sdk.official) return false;
    if (query) {
      const doc = `${sdk.name} ${sdk.vendor} ${sdk.packageName ?? ""} ${sdk.apiId ?? ""}`.toLowerCase();
      if (!doc.includes(query)) return false;
    }
    return true;
  });

  return (
    <main className="mx-auto max-w-[1120px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><Code2 size={10} /> {copy.kicker}</span>
        <span className="badge">{SDK_STATS.total} SDKs</span>
        <span className="badge">{SDK_STATS.languages} {en ? "languages" : "linguagens"}</span>
        <span className="badge">{SDK_STATS.official} {en ? "official" : "oficiais"}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2rem,4.4vw,3.1rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[70ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

      <form action="/sdks" className="mt-6 flex flex-wrap items-center gap-2">
        {params.lang && <input type="hidden" name="lang" value={params.lang} />}
        {params.kind && <input type="hidden" name="kind" value={params.kind} />}
        <label className="flex min-h-10 flex-1 items-center gap-2 rounded-lg border border-line bg-surface px-3">
          <Search size={14} className="text-fg-faint" />
          <span className="sr-only">{copy.search}</span>
          <input
            name="q"
            defaultValue={params.q ?? ""}
            placeholder={copy.search}
            className="w-full bg-transparent py-2 text-[13px] outline-none placeholder:text-fg-faint"
          />
        </label>
        <button type="submit" className="library-cta inline-flex min-h-10 items-center">{en ? "Search" : "Pesquisar"}</button>
      </form>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <Link href={hrefFor(params, { lang: "all" })} className={`badge ${!params.lang || params.lang === "all" ? "badge--accent" : ""}`}>
          {copy.all}
        </Link>
        {SDK_LANGUAGES.map((language) => (
          <Link key={language} href={hrefFor(params, { lang: language })} className={`badge ${params.lang === language ? "badge--accent" : ""}`}>
            {SDK_LANGUAGE_LABEL[language]}
          </Link>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-[12px] text-fg-muted">
        <Link href={hrefFor(params, { kind: "all" })} className={!params.kind ? "text-accent" : "hover:text-fg"}>
          {en ? "All" : "Todas"}
        </Link>
        <Link href={hrefFor(params, { kind: "official" })} className={params.kind === "official" ? "text-accent" : "hover:text-fg"}>
          {copy.officialOnly}
        </Link>
        <Link href={hrefFor(params, { kind: "community" })} className={params.kind === "community" ? "text-accent" : "hover:text-fg"}>
          {copy.community}
        </Link>
      </div>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-line bg-surface p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/sdks" className="library-cta mt-4 inline-flex">{copy.clear}</Link>
        </section>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {visible.map((sdk) => {
            const api = sdk.apiId ? API_BY_ID.get(sdk.apiId) : undefined;
            return (
              <li key={sdk.id} className="rounded-xl border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-[calc(15px*var(--ts))] font-semibold">{sdk.name}</h2>
                    <p className="text-[11px] text-fg-faint">{sdk.vendor} · {sdk.license}</p>
                  </div>
                  <span className={`badge shrink-0 ${sdk.official ? "badge--accent" : ""}`}>
                    {sdk.official ? <><BadgeCheck size={10} /> {copy.official}</> : copy.community}
                  </span>
                </div>
                <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">{en ? sdk.summaryEn : sdk.summaryPt}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {sdk.languages.map((language) => (
                    <span key={language} className="badge">{SDK_LANGUAGE_LABEL[language]}</span>
                  ))}
                  {sdk.packageName && <code className="badge font-mono">{sdk.packageName}</code>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[12px]">
                  <a href={sdk.docsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                    {copy.docs} <ArrowUpRight size={12} />
                  </a>
                  {api && (
                    <Link href={`/apis/${api.id}`} className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                      {copy.api}: {api.name}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 max-w-[80ch] text-[12px] text-fg-faint">{copy.note}</p>
    </main>
  );
}
