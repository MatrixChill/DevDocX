// i18n-coverage: reviewed — every visible string has a PT/EN COPY entry.
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { GLOSSARY } from "@/lib/glossary";
import { glossaryForLocale } from "@/lib/glossary-copy-en";
import { getServerLocale } from "@/lib/locale-server";
import { TRAILS } from "@/lib/trails";

const COPY = {
  pt: {
    metaTitle: "Glossário",
    metaDescription:
      "Termos de programação explicados em português simples: CLI, IDE, SDK, MCP, framework, runtime, repositório e self-hosted.",
    kicker: "Aprender",
    title: "Palavras que toda a gente usa, explicadas sem pressa.",
    intro: (count: number) =>
      `${count} termos que aparecem em quase todas as fichas do catálogo. Cada definição tem uma versão curta e uma explicação maior, para não obrigar ninguém a abrir outra aba.`,
    learn: "Aprender a usar estes termos é mais fácil dentro de um percurso com passos.",
    start: "Começar a primeira trilha",
    note: (count: number) =>
      `${count} trilhas usam estes termos com exemplos práticos. Definições são editoriais e não substituem a documentação oficial de cada ferramenta.`,
  },
  en: {
    metaTitle: "Glossary",
    metaDescription:
      "Programming terms explained in plain English: CLI, IDE, SDK, MCP, framework, runtime, repository, self-hosted and more.",
    kicker: "Learn",
    title: "Words everyone uses, explained without rushing.",
    intro: (count: number) =>
      `${count} terms that appear in almost every catalogue page. Each definition has a short version and a longer explanation, so nobody has to open another tab.`,
    learn: "These terms are easier to learn inside a trail with concrete steps.",
    start: "Start the first trail",
    note: (count: number) =>
      `${count} trails use these terms with practical examples. Definitions are editorial and do not replace each tool's official documentation.`,
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: COPY[locale].metaTitle,
    description: COPY[locale].metaDescription,
  };
}

export default async function GlossaryPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const terms = Object.entries(GLOSSARY).map(([id, term]) => ({
    id,
    ...glossaryForLocale(term, locale),
  }));

  return (
    <div>
      <section className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[900px] px-5 py-10 sm:py-12">
          <p className="kicker flex items-center gap-1.5">
            <BookOpen size={11} className="text-accent" /> {copy.kicker}
          </p>
          <h1 className="display mt-3 max-w-[24ch] text-[calc(36px*var(--ts))] leading-[1.03] sm:text-[calc(48px*var(--ts))]">
            {copy.title}
          </h1>
          <p className="mt-4 max-w-[62ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
            {copy.intro(terms.length)}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[900px] px-5 py-8">
        <dl className="grid gap-3 sm:grid-cols-2">
          {terms.map((term) => (
            <div
              key={term.id}
              id={term.id}
              className="scroll-mt-24 rounded-xl border border-line bg-surface/50 p-4"
            >
              <dt className="font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.16em] text-accent">{term.term}</dt>
              <dd className="mt-1.5 text-[calc(13px*var(--ts))] font-medium leading-snug">{term.short}</dd>
              <dd className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{term.long}</dd>
              {term.example && (
                <dd className="mt-2 rounded bg-surface-2 px-2 py-1 font-mono text-[calc(12px*var(--ts))] text-fg-muted">
                  {term.example}
                </dd>
              )}
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface/40 p-4">
          <p className="text-[calc(12.5px*var(--ts))] text-fg-muted">{copy.learn}</p>
          <Link
            href="/tutorials/primeira-semana"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong px-3.5 text-[calc(12px*var(--ts))] transition hover:border-accent/50"
          >
            {copy.start} <ArrowRight size={12} />
          </Link>
        </div>

        <p className="mt-4 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
          {copy.note(TRAILS.length)}
        </p>
      </div>
    </div>
  );
}
