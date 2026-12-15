import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Archive, ArrowRight, Scale } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { categoriesInGroup } from "@/lib/taxonomy";
import { RESOURCES_BY_CATEGORY } from "@/lib/catalog";
import { RESEARCH_CASES, RESEARCH_CONCEPTS } from "@/lib/digital-research";
import { RESEARCH_CASES_EN, RESEARCH_CONCEPTS_EN } from "@/lib/digital-research-en";
import { ResourceGrid } from "@/components/resource-item";

export const dynamic = "force-dynamic";

const COPY = {
  pt: {
    title: "Investigação e preservação digital",
    description:
      "Preservação, emulação, arquivos, formatos, direitos de autor, Creative Commons e acesso aberto — com casos editoriais e sem índice de downloads.",
    back: "Voltar ao hub",
    eyebrow: "research // preservation // rights",
    heading: "Preservar é diferente de copiar.",
    lede:
      "Esta área estuda como o conhecimento e o software sobrevivem ao tempo: arquivos, formatos, emulação, proveniência, licenças e acesso. Os casos sensíveis são analisados como objetos de investigação, não como catálogos de downloads.",
    principles: "Seis princípios",
    areas: "Áreas de investigação",
    resources: "Recursos verificados",
    cases: "Casos de investigação",
    casesIntro:
      "Quatro casos ajudam a discutir distribuição, preservação e direito de autor. Nenhum é apresentado como recomendação de download; não há ligações, espelhos ou instruções para contornar restrições.",
    legal: "Limite editorial",
    legalBody:
      "A presença de uma obra na internet não prova que seja legal, que esteja em domínio público ou que possa ser redistribuída. Este projeto não fornece acesso a cópias não autorizadas nem orientação para evitar fiscalização.",
    verify: "Verificação individual",
    verdict: "Classificação",
    what: "O que é",
    value: "Valor para preservação",
    risk: "Risco de direitos",
    method: "Como verificar",
    use: "Uso responsável",
  },
  en: {
    title: "Digital research and preservation",
    description:
      "Preservation, emulation, archives, formats, copyright, Creative Commons and open access — with editorial cases and no download index.",
    back: "Back to hub",
    eyebrow: "research // preservation // rights",
    heading: "Preserving is not copying.",
    lede:
      "This area studies how knowledge and software survive over time: archives, formats, emulation, provenance, licences and access. Sensitive cases are analysed as research objects, not download catalogues.",
    principles: "Six principles",
    areas: "Research areas",
    resources: "Verified resources",
    cases: "Research cases",
    casesIntro:
      "Four cases frame questions of distribution, preservation and copyright. None is a download recommendation; there are no links, mirrors or circumvention instructions.",
    legal: "Editorial boundary",
    legalBody:
      "A work being on the internet does not prove it is lawful, in the public domain or redistributable. This project provides no access to unauthorised copies and no guidance on evading enforcement.",
    verify: "Individual verification",
    verdict: "Classification",
    what: "What it is",
    value: "Preservation value",
    risk: "Rights risk",
    method: "How to verify",
    use: "Responsible use",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function ResearchPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const categories = categoriesInGroup("research");
  const all = categories.flatMap((category) => RESOURCES_BY_CATEGORY.get(category.slug) ?? []);
  const cases = RESEARCH_CASES.map((item) => {
    const translation = RESEARCH_CASES_EN[item.slug];
    return translation ? { ...item, ...translation, verdict: locale === "en" ? "Editorial reference" : item.verdict } : item;
  });
  const concepts = locale === "en" ? RESEARCH_CONCEPTS_EN : RESEARCH_CONCEPTS;

  return (
    <div>
      <section className="sec-hero">
        <div className="sec-hero__grid" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1120px] px-5 py-10 sm:py-12">
          <Link href="/security" className="sec-note inline-flex items-center gap-1 hover:text-fg">
            <ArrowLeft size={12} aria-hidden="true" /> {copy.back}
          </Link>
          <p className="sec-eyebrow mt-5">
            <Archive size={13} aria-hidden="true" /> {copy.eyebrow}
          </p>
          <h1 className="sec-title mt-3">{copy.heading}</h1>
          <p className="sec-lede mt-4">{copy.lede}</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1120px] px-5">
        <section className="sec-section" aria-labelledby="research-principles">
          <p className="sec-kicker">{copy.principles}</p>
          <h2 id="research-principles" className="sec-h2 mt-1">{copy.principles}</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {concepts.map((concept) => (
              <div key={concept.title} className="border border-line bg-surface p-4">
                <p className="text-[calc(13px*var(--ts))] font-semibold">{concept.title}</p>
                <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{concept.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="sec-section" aria-labelledby="research-areas">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">{copy.areas}</p>
              <h2 id="research-areas" className="sec-h2 mt-1">{copy.resources}</h2>
            </div>
            <span className="sec-chain__node">{all.length} {locale === "en" ? "resources" : "recursos"}</span>
          </div>
          <div className="sec-category-grid">
            {categories.map((category) => {
              const count = RESOURCES_BY_CATEGORY.get(category.slug)?.length ?? 0;
              return (
                <Link key={category.slug} href={`/explore?category=${category.slug}`} className="sec-cat">
                  <div className="sec-cat__top">
                    <span className="sec-cat__name">{locale === "en" ? category.nameEn : category.name}</span>
                    <span className="sec-cat__count">{count}</span>
                  </div>
                  <span className="sec-cat__blurb">{locale === "en" ? category.blurbEn ?? category.blurb : category.blurb}</span>
                  <span className="mt-auto inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-accent">
                    {copy.areas} <ArrowRight size={11} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="mt-6">
            <ResourceGrid resources={all} view="cards" locale={locale} />
          </div>
        </section>
      </div>

      <section className="sec-section" aria-labelledby="research-cases">
        <div className="mx-auto max-w-[1120px] px-5">
          <p className="sec-kicker">{copy.cases}</p>
          <h2 id="research-cases" className="sec-h2 mt-1">{copy.cases}</h2>
          <p className="sec-prose mt-2">{copy.casesIntro}</p>
          <div className="mt-5 grid gap-3">
            {cases.map((item) => (
              <article key={item.slug} className="sec-case">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-[calc(19px*var(--ts))] tracking-[-0.02em]">{item.name}</h3>
                  <span className="sec-case__verdict">{item.verdict}</span>
                </div>
                <p className="mt-1 font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">{item.kind}</p>
                <div className="sec-case__grid">
                  <div className="sec-case__item"><strong>{copy.what}</strong>{item.whatItIs}</div>
                  <div className="sec-case__item"><strong>{copy.value}</strong>{item.preservationValue}</div>
                  <div className="sec-case__item"><strong>{copy.risk}</strong>{item.rightsRisk}</div>
                  <div className="sec-case__item"><strong>{copy.method}</strong>{item.verification}</div>
                  <div className="sec-case__item sm:col-span-2"><strong>{copy.use}</strong>{item.responsibleUse}</div>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-6 border-l-2 border-warn bg-warn/10 px-4 py-3">
            <p className="flex items-center gap-2 text-[calc(12px*var(--ts))] font-semibold">
              <Scale size={13} aria-hidden="true" /> {copy.legal}
            </p>
            <p className="mt-1 max-w-[85ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.legalBody}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
