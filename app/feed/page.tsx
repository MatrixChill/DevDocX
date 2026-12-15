import type { Metadata } from "next";
import { DatabaseZap } from "lucide-react";
import { FeedExplorer } from "@/components/ecosystem/feed-explorer";
import { ECOSYSTEM_STATS, FEED_ITEMS, FEED_SOURCES } from "@/lib/data/ecosystem-036";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    kicker: "Developer Feed",
    title: "Novidades datadas. Nunca notícias inventadas.",
    intro:
      "Uma seleção de feeds oficiais de engenharia, frameworks, linguagens, segurança e jogos. Cada item mantém o título, a data e a ligação da fonte; o resumo é escrito pelo DevDocX.",
    badge: "12 fontes aprovadas",
    second: "Instantâneo lido em 2026-12-10",
    third: "Artigos recentes e históricos separados",
    note: "Sem atualização em tempo real. A app não aceita URLs arbitrários.",
  },
  en: {
    kicker: "Developer Feed",
    title: "Dated updates. Never invented news.",
    intro:
      "A selection of official engineering, framework, language, security and game feeds. Every item keeps its source title, date and link; the summary is written by DevDocX.",
    badge: "12 approved sources",
    second: "Snapshot read on 2026-12-10",
    third: "Recent and historical items kept apart",
    note: "No real-time refresh. The app does not accept arbitrary URLs.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  return {
    title: en ? "Developer Feed" : "Developer Feed",
    description: en
      ? "Dated updates from approved engineering feeds, with original links and DevDocX summaries."
      : "Novidades datadas de feeds de engenharia aprovados, com ligações originais e resumos DevDocX.",
    alternates: { canonical: "/feed" },
  };
}

export default async function FeedPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <main className="mx-auto max-w-[1180px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><DatabaseZap size={10} /> {copy.kicker}</span>
        <span className="badge">{copy.badge}</span>
        <span className="badge">{copy.second}</span>
        <span className="badge">{copy.third}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2rem,4.4vw,3.2rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[72ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
      <p className="mt-2 text-[calc(11.5px*var(--ts))] text-fg-faint">
        {ECOSYSTEM_STATS.feedItems} {locale === "en" ? "items" : "itens"} · {ECOSYSTEM_STATS.feeds} {locale === "en" ? "sources" : "fontes"} · {copy.note}
      </p>
      <FeedExplorer items={FEED_ITEMS} sources={FEED_SOURCES} />
    </main>
  );
}
