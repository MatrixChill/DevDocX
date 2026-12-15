import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, GitBranch, ImageOff, Star } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { SavedButton } from "@/components/saved-button";
import { getServerLocale } from "@/lib/locale-server";
import { REPOSITORIES } from "@/lib/data/ecosystem-036";
import { repoPrompt } from "@/lib/ecosystem-036";

const COPY = {
  pt: {
    kicker: "Open Source Hub",
    title: "Projetos para ler, estudar e melhorar.",
    intro:
      "Repositórios reais com arquitetura resumida, licença, linguagem e uma ligação para contribuir. As estrelas são uma fotografia de 2026-12-10: medem atenção, não qualidade.",
    all: "Todos",
    language: "Linguagem",
    difficulty: "Dificuldade",
    purpose: "Para quê",
    preview: "Pré-visualização",
    pending: "Preview pendente",
    pendingNote: "Os cartões de repositórios de terceiros não são redistribuídos nesta edição pública. Abre o repositório no GitHub para ver o cartão atual.",
    architecture: "Arquitetura em resumo",
    learn: "O que podes aprender",
    contribute: "Ver oportunidades de contribuição",
    contributionNote: "A lista filtrada pode estar vazia. Confirma o guia do repositório antes de abrir um pull request.",
    stars: "estrelas em 2026-12-10",
    license: "Licença",
    prompt: "Copiar prompt de estudo",
    empty: "Nenhum projeto corresponde a estes filtros.",
    emptyHint: "Limpa um filtro. Não adicionamos projetos fictícios.",
    count: "projetos",
    noCode: "Não executamos código destes repositórios.",
  },
  en: {
    kicker: "Open Source Hub",
    title: "Projects to read, study and improve.",
    intro:
      "Real repositories with a short architecture, licence, language and a contribution link. Stars are a 2026-12-10 snapshot: they measure attention, not quality.",
    all: "All",
    language: "Language",
    difficulty: "Difficulty",
    purpose: "Purpose",
    preview: "Preview",
    pending: "Preview pending",
    pendingNote: "Third-party repository cards are not redistributed in this public edition. Open the repository on GitHub to see its current card.",
    architecture: "Architecture in short",
    learn: "What you can learn",
    contribute: "See contribution openings",
    contributionNote: "The filtered list may be empty. Check the repository guide before opening a pull request.",
    stars: "stars on 2026-12-10",
    license: "Licence",
    prompt: "Copy study prompt",
    empty: "No project matches these filters.",
    emptyHint: "Clear a filter. We do not add fictional projects.",
    count: "projects",
    noCode: "We do not run code from these repositories.",
  },
} as const;

type Params = { language?: string; difficulty?: string; purpose?: string; license?: string };

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  return {
    title: en ? "Open Source Hub" : "Open Source Hub",
    description: en
      ? "Real open-source projects with architecture notes, dated stars and contribution links."
      : "Projetos open source reais com notas de arquitetura, estrelas datadas e ligações de contribuição.",
    alternates: { canonical: "/open-source" },
  };
}

export default async function OpenSourcePage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;
  const languages = Array.from(new Set(REPOSITORIES.map((entry) => entry.language))).sort();
  const purposes = Array.from(new Set(REPOSITORIES.flatMap((entry) => entry.purposes))).sort();
  const licenses = Array.from(new Set(REPOSITORIES.map((entry) => entry.license))).sort();
  const visible = REPOSITORIES.filter((entry) => {
    if (params.language && params.language !== "all" && entry.language !== params.language) return false;
    if (params.difficulty && params.difficulty !== "all" && entry.difficulty !== params.difficulty) return false;
    if (params.license && params.license !== "all" && entry.license !== params.license) return false;
    if (params.purpose && params.purpose !== "all" && !entry.purposes.includes(params.purpose)) return false;
    return true;
  });

  function href(patch: Partial<Params>) {
    const merged = { ...params, ...patch };
    const search = new URLSearchParams();
    for (const key of ["language", "difficulty", "purpose", "license"] as const) {
      const value = merged[key];
      if (value && value !== "all") search.set(key, value);
    }
    return search.size ? `/open-source?${search.toString()}` : "/open-source";
  }

  return (
    <main className="mx-auto max-w-[1180px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><GitBranch size={10} /> {copy.kicker}</span>
        <span className="badge">{REPOSITORIES.length} {copy.count}</span>
        <span className="badge">{copy.noCode}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2rem,4.4vw,3.2rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[72ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        <Link href={href({ purpose: "all" })} className={`badge ${!params.purpose || params.purpose === "all" ? "badge--accent" : ""}`}>{copy.all}</Link>
        {purposes.map((entry) => <Link key={entry} href={href({ purpose: entry })} className={`badge ${params.purpose === entry ? "badge--accent" : ""}`}>{entry}</Link>)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[calc(11.5px*var(--ts))]">
        <span className="text-fg-faint">{copy.language}:</span>
        <Link href={href({ language: "all" })} className={`underline decoration-dotted ${!params.language || params.language === "all" ? "text-accent" : "text-fg-muted"}`}>{copy.all}</Link>
        {languages.map((entry) => <Link key={entry} href={href({ language: entry })} className={`underline decoration-dotted ${params.language === entry ? "text-accent" : "text-fg-muted hover:text-fg"}`}>{entry}</Link>)}
        <span className="ml-2 text-fg-faint">{copy.difficulty}:</span>
        {["iniciante", "intermédio", "avançado"].map((entry) => <Link key={entry} href={href({ difficulty: entry })} className={`underline decoration-dotted ${params.difficulty === entry ? "text-accent" : "text-fg-muted hover:text-fg"}`}>{entry}</Link>)}
      </div>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-dashed border-line-strong p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/open-source" className="library-cta mt-4 inline-flex">{en ? "Clear filters" : "Limpar filtros"}</Link>
        </section>
      ) : (
        <ul className="mt-8 grid gap-4 lg:grid-cols-2">
          {visible.map((entry) => (
            <li key={entry.id} id={entry.id} className="scroll-mt-24 overflow-hidden rounded-xl border border-line bg-surface">
              <div className="relative aspect-[2/1] border-b border-line bg-bg">
                <div className="flex h-full flex-col items-center justify-center gap-2 px-5 text-center">
                  <ImageOff size={20} className="text-fg-faint" />
                  <p className="text-[calc(12px*var(--ts))] font-medium">{copy.pending}</p>
                  <p className="max-w-[42ch] text-[calc(10.5px*var(--ts))] leading-snug text-fg-faint">{copy.pendingNote}</p>
                </div>
              </div>
              <div className="p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[calc(16px*var(--ts))] font-semibold">{entry.name}</h2>
                  <span className="badge">{entry.language}</span>
                  <span className="badge">{entry.license}</span>
                  <SavedButton itemRef={`repo:${entry.id}`} name={entry.name} compact className="ml-auto" />
                </div>
                <p className="mt-1 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{en ? entry.summaryEn : entry.summaryPt}</p>
                <p className="mt-2 flex items-center gap-1 font-mono text-[calc(10.5px*var(--ts))] text-fg-faint">
                  <Star size={10} /> {entry.stars.toLocaleString("en-GB")} {copy.stars}
                </p>
                {entry.licenseNote && <p className="mt-1 text-[calc(10.5px*var(--ts))] leading-snug text-warn">{entry.licenseNote}</p>}
                <div className="mt-3">
                  <p className="kicker">{copy.architecture}</p>
                  <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">{en ? entry.architectureEn : entry.architecturePt}</p>
                </div>
                <div className="mt-2">
                  <p className="kicker">{copy.learn}</p>
                  <ul className="mt-1 grid gap-1 text-[calc(11.5px*var(--ts))] text-fg-muted sm:grid-cols-2">
                    {(en ? entry.learningEn : entry.learningPt).map((item) => <li key={item}>— {item}</li>)}
                  </ul>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[calc(12px*var(--ts))]">
                  <a href={entry.contributionUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-accent">{copy.contribute} <ArrowUpRight size={11} /></a>
                  <a href={`https://github.com/${entry.repo}`} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">GitHub <ArrowUpRight size={11} /></a>
                  <CopyButton value={repoPrompt(entry, locale)} label={copy.prompt} compact />
                </div>
                <p className="mt-2 text-[calc(10px*var(--ts))] leading-snug text-fg-faint">{copy.contributionNote}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
