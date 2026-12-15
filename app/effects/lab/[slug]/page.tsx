// i18n-coverage: reviewed — every visible string is in the PT/EN COPY map or the bilingual demo data.
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, Gauge, TriangleAlert } from "lucide-react";
import { COMPONENT_BY_ID, COMPONENT_SOURCES } from "@/lib/components";
import { SIGNATURE_BY_ID, SIGNATURE_DEMOS, relatedSignature } from "@/lib/signature-lab";
import { SignatureStage } from "@/components/signature/signature-stage";
import { Badge } from "@/components/ui";
import "../lab.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return SIGNATURE_DEMOS.map((demo) => ({ slug: demo.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const demo = SIGNATURE_BY_ID.get(slug);
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  if (!demo) return { title: locale === "en" ? "Demonstration not found" : "Demonstração não encontrada" };
  return {
    title: `${locale === "en" ? demo.nameEn : demo.namePt} — Signature Lab`,
    description: locale === "en" ? demo.summaryEn : demo.summaryPt,
    alternates: { canonical: `/effects/lab/${demo.id}` },
  };
}

const COPY = {
  pt: {
    back: "Signature Lab",
    technique: "Como funciona",
    requirements: "Requisitos",
    performance: "Desempenho",
    accessibility: "Acessibilidade",
    sources: "Fontes e licenças",
    recreation:
      "A demonstração é uma implementação original do DevDocX para explicar a técnica. Não é o código do autor original e não é redistribuída. Para usar a biblioteca, segue a ligação e confirma a licença.",
    related: "Efeitos relacionados",
    next: "Próxima demonstração",
    all: "Todas as demonstrações",
    lab: "Abrir laboratório",
  },
  en: {
    back: "Signature Lab",
    technique: "How it works",
    requirements: "Requirements",
    performance: "Performance",
    accessibility: "Accessibility",
    sources: "Sources and licences",
    recreation:
      "The demonstration is an original DevDocX implementation that explains the technique. It is not the original author's code and is not redistributed. To use the library, follow the link and check the licence.",
    related: "Related effects",
    next: "Next demonstration",
    all: "All demonstrations",
    lab: "Open laboratory",
  },
} as const;

const TIER_LABEL = { webgl: "WebGL", canvas: "Canvas 2D", css: "CSS + JS" } as const;

export default async function SignatureDemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const demo = SIGNATURE_BY_ID.get(slug);
  if (!demo) notFound();
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  const copy = COPY[locale];
  const en = locale === "en";
  const name = en ? demo.nameEn : demo.namePt;
  const summary = en ? demo.summaryEn : demo.summaryPt;
  const technique = en ? demo.techniqueEn : demo.techniquePt;
  const requirements = en ? demo.requirementsEn : demo.requirementsPt;
  const performance = en ? demo.performanceEn : demo.performancePt;
  const accessibility = en ? demo.accessibilityEn : demo.accessibilityPt;
  const related = relatedSignature(demo);
  const index = SIGNATURE_DEMOS.findIndex((entry) => entry.id === demo.id);
  const next = SIGNATURE_DEMOS[(index + 1) % SIGNATURE_DEMOS.length]!;
  const components = demo.componentIds
    .map((id) => COMPONENT_BY_ID.get(id))
    .filter((component): component is NonNullable<typeof component> => Boolean(component));
  const sources = [...new Map(components.map((component) => [component.source, component])).values()];

  return (
    <div className="sig-page sig-page--detail">
      <div className="sig-detail__head">
        <div className="sig-detail__inner">
          <Link href="/effects/lab" className="sig-hero__back">
            <ArrowLeft size={12} /> {copy.back}
          </Link>
          <div className="sig-detail__title-row">
            <div>
              <p className="sig-detail__kicker">
                {en ? demo.familyEn : demo.familyPt} · {TIER_LABEL[demo.tier]}
              </p>
              <h1 className="sig-detail__title">{name}</h1>
              <p className="sig-detail__summary">{summary}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone="accent">{copy.lab}</Badge>
                <Badge tone="outline">{TIER_LABEL[demo.tier]}</Badge>
                {demo.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} tone="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
            <Link href={`/effects/lab/${next.id}`} className="sig-detail__next">
              <span>{copy.next}</span>
              <strong>{en ? next.nameEn : next.namePt}</strong>
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      <div className="sig-detail__stage">
        <SignatureStage demo={demo} />
      </div>

      <div className="sig-detail__body">
        <div className="sig-detail__main">
          <section>
            <h2 className="sig-detail__h2">{copy.technique}</h2>
            <p className="sig-detail__text">{technique}</p>
          </section>

          <section>
            <h2 className="sig-detail__h2">{copy.requirements}</h2>
            <ul className="sig-detail__list">
              {requirements.map((item) => (
                <li key={item}>
                  <Check size={12} aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="sig-detail__h2">{copy.performance}</h2>
            <ul className="sig-detail__list sig-detail__list--card">
              {performance.map((item) => (
                <li key={item}>
                  <Gauge size={12} aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="sig-detail__h2">{copy.accessibility}</h2>
            <p className="sig-detail__text sig-detail__text--card">{accessibility}</p>
          </section>

          <section>
            <h2 className="sig-detail__h2">{copy.sources}</h2>
            <div className="sig-detail__sources">
              {sources.map((component) => {
                const source = COMPONENT_SOURCES[component.source];
                return (
                  <div key={component.source} className="sig-source">
                    <div className="sig-source__head">
                      <a href={component.sourceUrl} target="_blank" rel="noreferrer noopener">
                        {source.name} <ArrowUpRight size={12} />
                      </a>
                      <Badge tone={source.license === "MIT" ? "ok" : "copper"}>{source.license}</Badge>
                    </div>
                    <p>{en ? source.licenseNoteEn : source.licenseNote}</p>
                    <div className="sig-source__links">
                      {components
                        .filter((entry) => entry.source === component.source)
                        .map((entry) => (
                          <Link key={entry.id} href={`/design/components/${entry.id}`}>
                            {entry.name}
                          </Link>
                        ))}
                    </div>
                  </div>
                );
              })}
              <div className="sig-source sig-source--warning">
                <TriangleAlert size={14} aria-hidden="true" />
                <p>{copy.recreation}</p>
              </div>
            </div>
          </section>
        </div>

        <aside className="sig-detail__aside">
          {related.length > 0 && (
            <section>
              <h2 className="sig-detail__h2">{copy.related}</h2>
              <div className="sig-detail__related">
                {related.map((entry) => (
                  <Link key={entry.id} href={`/effects/lab/${entry.id}`}>
                    <strong>{en ? entry.nameEn : entry.namePt}</strong>
                    <span>{en ? entry.taglineEn : entry.taglinePt}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          <Link href="/effects/lab" className="sig-detail__all">
            {copy.all} <ArrowUpRight size={13} />
          </Link>
          <Link href={`/effects/lab/${next.id}`} className="sig-detail__next sig-detail__next--stack">
            <span>{copy.next}</span>
            <strong>{en ? next.nameEn : next.namePt}</strong>
          </Link>
        </aside>
      </div>
    </div>
  );
}
