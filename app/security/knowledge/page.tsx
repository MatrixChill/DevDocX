import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, GraduationCap, Microscope } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { categoriesInGroup, categoryLabel } from "@/lib/taxonomy";
import { RESOURCE_BY_SLUG, RESOURCES_BY_CATEGORY } from "@/lib/catalog";
import { ResourceGrid } from "@/components/resource-item";

export const dynamic = "force-dynamic";

const COPY = {
  pt: {
    title: "Biblioteca de conhecimento gratuito",
    description:
      "Livros, cursos, artigos e referências legais: Project Gutenberg, arXiv, DOAJ, OpenStax, Unpaywall, Wikimedia Commons e fundamentos já catalogados.",
    back: "Voltar ao hub",
    eyebrow: "open knowledge // legal access",
    heading: "Estudar sem confundir gratuito com aberto.",
    lede:
      "Uma biblioteca de materiais que podes ler e citar legalmente. Separamos preço, licença e modelo de acesso: gratuito não significa open source, e acesso aberto não significa domínio público.",
    distinctionsTitle: "Quatro eixos, não um só",
    distinctions: [
      { title: "Gratuito", body: "Não exige pagamento para acesso. Pode ter condições, publicidade ou uma versão paga com mais funcionalidades." },
      { title: "Open source", body: "O código tem uma licença que permite usar, estudar, modificar e redistribuir segundo os seus termos." },
      { title: "Acesso aberto", body: "O artigo ou livro pode ser lido sem barreira de subscrição; a licença de reutilização pode variar." },
      { title: "Domínio público", body: "A proteção de direito de autor expirou ou nunca existiu. O prazo varia por país e por obra." },
    ],
    categories: "Áreas",
    resources: "Recursos verificados",
    foundations: "Fundamentos já no catálogo",
    foundationsBody:
      "Estes recursos já fazem parte de outras áreas do DevDocX e não são duplicados aqui. Cada ficha mantém a sua categoria original e a licença declarada.",
    reading: "Como usar uma fonte",
    readingSteps: [
      "Identifica o autor, a instituição, a data e se houve revisão por pares.",
      "Lê a licença antes de copiar, traduzir ou redistribuir.",
      "Confirma a versão: preprint, manuscrito aceite ou versão publicada.",
      "Cita a fonte original e guarda o URL e a data de consulta.",
      "Desconfia de agregadores que não mostram a licença de cada item.",
    ],
  },
  en: {
    title: "Free knowledge library",
    description:
      "Books, courses, papers and lawful references: Project Gutenberg, arXiv, DOAJ, OpenStax, Unpaywall, Wikimedia Commons and catalogued foundations.",
    back: "Back to hub",
    eyebrow: "open knowledge // legal access",
    heading: "Study without confusing free with open.",
    lede:
      "A library of material you can lawfully read and cite. We separate price, licence and access model: free is not open source, and open access is not public domain.",
    distinctionsTitle: "Four axes, not one",
    distinctions: [
      { title: "Free", body: "No payment is required to access it. It may have conditions, advertising or a paid tier with more features." },
      { title: "Open source", body: "The code has a licence allowing use, study, modification and redistribution under its terms." },
      { title: "Open access", body: "The paper or book can be read without a subscription barrier; reuse rights may still vary." },
      { title: "Public domain", body: "Copyright has expired or never existed. The term varies by country and by work." },
    ],
    categories: "Areas",
    resources: "Verified resources",
    foundations: "Foundations already in the catalogue",
    foundationsBody:
      "These resources already belong to other DevDocX areas and are not duplicated here. Each record keeps its original category and declared licence.",
    reading: "How to use a source",
    readingSteps: [
      "Identify the author, institution, date and whether it was peer reviewed.",
      "Read the licence before copying, translating or redistributing.",
      "Check the version: preprint, accepted manuscript or published version.",
      "Cite the original source and keep the URL and access date.",
      "Be wary of aggregators that do not show each item's licence.",
    ],
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function KnowledgePage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const categories = categoriesInGroup("knowledge");
  const all = categories.flatMap((category) => RESOURCES_BY_CATEGORY.get(category.slug) ?? []);
  const foundationSlugs = ["freecodecamp", "cs50", "mit-opencourseware", "the-odin-project", "roadmap-sh", "mdn-web-docs"];
  const foundations = foundationSlugs.flatMap((slug) => {
    const resource = RESOURCE_BY_SLUG.get(slug);
    return resource ? [resource] : [];
  });

  return (
    <div>
      <section className="sec-hero">
        <div className="sec-hero__grid" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1120px] px-5 py-10 sm:py-12">
          <Link href="/security" className="sec-note inline-flex items-center gap-1 hover:text-fg">
            <ArrowLeft size={12} aria-hidden="true" /> {copy.back}
          </Link>
          <p className="sec-eyebrow mt-5">
            <BookOpen size={13} aria-hidden="true" /> {copy.eyebrow}
          </p>
          <h1 className="sec-title mt-3">{copy.heading}</h1>
          <p className="sec-lede mt-4">{copy.lede}</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1120px] px-5">
        <section className="sec-section" aria-labelledby="knowledge-distinctions">
          <p className="sec-kicker">definitions</p>
          <h2 id="knowledge-distinctions" className="sec-h2 mt-1">{copy.distinctionsTitle}</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {copy.distinctions.map((item, index) => (
              <div key={item.title} className="border border-line bg-surface p-4">
                <p className="font-mono text-[calc(10px*var(--ts))] text-accent">{String(index + 1).padStart(2, "0")}</p>
                <p className="mt-1 text-[calc(13px*var(--ts))] font-semibold">{item.title}</p>
                <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="sec-section" aria-labelledby="knowledge-areas">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">{copy.categories}</p>
              <h2 id="knowledge-areas" className="sec-h2 mt-1">{copy.resources}</h2>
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
                    {copy.categories} <ArrowRight size={11} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="mt-6">
            <ResourceGrid resources={all} view="cards" locale={locale} />
          </div>
        </section>

        <section className="sec-section" aria-labelledby="knowledge-foundations">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker"><GraduationCap size={12} className="inline" aria-hidden="true" /> foundations</p>
              <h2 id="knowledge-foundations" className="sec-h2 mt-1">{copy.foundations}</h2>
              <p className="sec-prose mt-2">{copy.foundationsBody}</p>
            </div>
          </div>
          <div className="sec-mini-grid">
            {foundations.map((resource) => (
              <Link key={resource.slug} href={`/resources/${resource.slug}`} className="sec-mini">
                <p className="sec-mini__label">{categoryLabel(resource.category, locale)}</p>
                <p className="sec-mini__value">{resource.name}</p>
                <p className="mt-1 text-[calc(11px*var(--ts))] text-fg-faint">{resource.pricing} · {resource.license}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="sec-section" aria-labelledby="knowledge-reading">
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="sec-kicker"><Microscope size={12} className="inline" aria-hidden="true" /> method</p>
              <h2 id="knowledge-reading" className="sec-h2 mt-1">{copy.reading}</h2>
            </div>
            <ol className="grid gap-2">
              {copy.readingSteps.map((step, index) => (
                <li key={step} className="flex gap-3 border-b border-line pb-2 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
                  <span className="font-mono text-[calc(10px*var(--ts))] text-accent">{String(index + 1).padStart(2, "0")}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
