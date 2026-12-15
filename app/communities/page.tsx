import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CircleAlert, Globe2, MessageSquare, Users } from "lucide-react";
import { ResourceMark } from "@/components/resource-mark";
import { getServerLocale } from "@/lib/locale-server";
import {
  COMMUNITIES,
  COMMUNITY_AREAS,
  COMMUNITY_AREA_LABEL,
  COMMUNITY_STATS,
  type CommunityArea,
} from "@/lib/data/communities";

const COPY = {
  pt: {
    kicker: "Comunidades",
    title: "Onde a ajuda acontece.",
    intro:
      "Fóruns, Discords, Reddits e sites oficiais. Cada entrada indica a língua, o público, a plataforma e as regras; números de membros não são apresentados porque não foram medidos.",
    all: "Todas",
    language: "Idioma",
    audience: "Público",
    rules: "Regras",
    open: "Aberta",
    check: "Confirmar entrada",
    empty: "Nenhuma comunidade corresponde a este filtro.",
    emptyHint: "Escolhe outra área ou limpa o filtro. Não alterámos a tua pesquisa.",
    clear: "Limpar",
    note: "Um convite de Discord muda de URL com frequência. Quando a entrada é por convite, ligamos a página oficial que o publica, nunca um código copiado.",
  },
  en: {
    kicker: "Communities",
    title: "Where help actually happens.",
    intro:
      "Forums, Discords, Reddits and official sites. Each entry states language, audience, platform and rules; member counts are not shown because they were not measured.",
    all: "All",
    language: "Language",
    audience: "Audience",
    rules: "Rules",
    open: "Open",
    check: "Confirm entry",
    empty: "No community matches this filter.",
    emptyHint: "Pick another area or clear the filter. Your search was not changed.",
    clear: "Clear",
    note: "A Discord invite URL changes often. When entry is by invite, we link the official page that publishes it, never a copied code.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "Developer communities" : "Comunidades de programação",
    description: en
      ? "Forums, chats and open-source communities for frontend, backend, AI, games, security and career, with language and rules stated."
      : "Fóruns, chats e comunidades open source para frontend, backend, IA, jogos, segurança e carreira, com língua e regras indicadas.",
    alternates: { canonical: "/communities" },
  };
}

type Params = { area?: string; platform?: string; language?: string };

function hrefFor(params: Params, patch: Partial<Params>) {
  const merged = { ...params, ...patch };
  const search = new URLSearchParams();
  for (const key of ["area", "platform", "language"] as const) {
    const value = merged[key];
    if (value && value !== "all") search.set(key, value);
  }
  const query = search.toString();
  return query ? `/communities?${query}` : "/communities";
}

const PLATFORM_LABEL = {
  forum: { pt: "Fórum", en: "Forum" },
  discord: { pt: "Discord", en: "Discord" },
  reddit: { pt: "Reddit", en: "Reddit" },
  github: { pt: "GitHub", en: "GitHub" },
  website: { pt: "Website", en: "Website" },
  news: { pt: "Notícias", en: "News" },
} as const;

export default async function CommunitiesPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;

  const languages = [...new Set(COMMUNITIES.map((entry) => entry.language))].sort();
  const visible = COMMUNITIES.filter((entry) => {
    if (params.area && params.area !== "all" && entry.area !== params.area) return false;
    if (params.platform && params.platform !== "all" && entry.platform !== params.platform) return false;
    if (params.language && params.language !== "all" && entry.language !== params.language) return false;
    return true;
  });

  return (
    <main className="mx-auto max-w-[1120px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><Users size={10} /> {copy.kicker}</span>
        <span className="badge">{COMMUNITY_STATS.total} {en ? "communities" : "comunidades"}</span>
        <span className="badge">{COMMUNITY_STATS.languages} {en ? "languages" : "idiomas"}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[22ch] text-[clamp(2rem,4.4vw,3.1rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[70ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        <Link href={hrefFor(params, { area: "all" })} className={`badge ${!params.area || params.area === "all" ? "badge--accent" : ""}`}>
          {copy.all}
        </Link>
        {COMMUNITY_AREAS.map((area: CommunityArea) => (
          <Link key={area} href={hrefFor(params, { area })} className={`badge ${params.area === area ? "badge--accent" : ""}`}>
            {COMMUNITY_AREA_LABEL[area][locale]}
          </Link>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-[12px] text-fg-muted">
        <span className="inline-flex items-center gap-1"><Globe2 size={12} /></span>
        {["all", ...languages].map((language) => (
          <Link
            key={language}
            href={hrefFor(params, { language })}
            className={params.language === language || (!params.language && language === "all") ? "text-accent" : "hover:text-fg"}
          >
            {language === "all" ? copy.all : language}
          </Link>
        ))}
      </div>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-line bg-surface p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/communities" className="library-cta mt-4 inline-flex">{copy.clear}</Link>
        </section>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {visible.map((entry) => (
            <li key={entry.id} className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-start gap-3">
                <ResourceMark slug={`community-${entry.id}`} name={entry.name} size={38} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[calc(15px*var(--ts))] font-semibold">{entry.name}</h2>
                    <span className="badge">{COMMUNITY_AREA_LABEL[entry.area][locale]}</span>
                    <span className="badge"><MessageSquare size={9} /> {PLATFORM_LABEL[entry.platform][locale]}</span>
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-fg-muted">{en ? entry.purposeEn : entry.purposePt}</p>
                  <p className="mt-1 text-[11px] text-fg-faint">{en ? entry.audienceEn : entry.audiencePt} · {entry.language}</p>
                </div>
              </div>
              {entry.note && <p className="mt-2 text-[10px] leading-relaxed text-fg-faint">{entry.note}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[12px]">
                <a href={entry.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-accent">
                  {en ? "Open community" : "Abrir comunidade"} <ArrowUpRight size={11} />
                </a>
                {entry.rulesUrl && (
                  <a href={entry.rulesUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                    {copy.rules} <ArrowUpRight size={10} />
                  </a>
                )}
                <span className={`ml-auto inline-flex items-center gap-1 text-[10px] ${entry.availability === "open" ? "text-ok" : "text-warn"}`}>
                  <CircleAlert size={10} /> {entry.availability === "open" ? copy.open : copy.check}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6 max-w-[80ch] text-[11px] leading-relaxed text-fg-faint">{copy.note}</p>
    </main>
  );
}
