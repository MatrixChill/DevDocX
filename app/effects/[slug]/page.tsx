import type { Metadata } from "next";
import { cookies } from "next/headers";
import "@/app/styles/designlab.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Gauge, TriangleAlert } from "lucide-react";
import { EFFECT_BY_ID, EFFECT_ENTRIES, relatedEffects } from "@/lib/effect-atlas";
import { EFFECT_COPY } from "@/lib/effect-atlas-en";
import { EFFECT_FAMILY_EN } from "@/lib/library";
import { COMPONENT_BY_ID, COMPONENT_SOURCES } from "@/lib/components";
import { STYLE_BY_ID } from "@/lib/styles";
import { resourcesWithTag } from "@/lib/catalog";
import { signatureForEffect } from "@/lib/signature-lab";
import { DemoStage } from "@/components/design/demo-stage";
import { DiscoveryActions } from "@/components/discovery-actions";
import { effectDiscoveryActions } from "@/lib/discovery-actions";
import { Badge } from "@/components/ui";

export const dynamicParams = false;

const TIER_LABEL = { css: "CSS puro", js: "CSS + JavaScript", webgl: "WebGL" } as const;
const TIER_LABEL_EN = { css: "Pure CSS", js: "CSS + JavaScript", webgl: "WebGL" } as const;

const L = {
  pt: {
    notFound: "Efeito não encontrado",
    own: "demonstração própria",
    difficulty: "dificuldade",
    how: "Como é feito",
    requirements: "Requisitos",
    performance: "Desempenho",
    accessibility: "Acessibilidade",
    docs: "Documentação e licença",
    recreation:
      "A demonstração é uma recriação do DevDocX para mostrar o mecanismo; não é o código do autor original e não é redistribuída. Para usar a biblioteca, segue a ligação e a licença acima.",
    related: "Efeitos relacionados",
    components: "Componentes reais",
    allComponents: "Ver todos os componentes",
    style: "Estilo",
    resources: "Recursos relacionados",
    next: "Próximo",
    lab: "Versão avançada",
    labBody: "Esta técnica tem uma demonstração mais profunda no Signature Lab, com parâmetros próprios, presets e comparação A/B.",
    labCta: "Abrir no Signature Lab",
  },
  en: {
    notFound: "Effect not found",
    own: "our own demonstration",
    difficulty: "difficulty",
    how: "How it is built",
    requirements: "Requirements",
    performance: "Performance",
    accessibility: "Accessibility",
    docs: "Documentation and licence",
    recreation:
      "The demonstration is a DevDocX recreation that shows the mechanism; it is not the original author's code and is not redistributed. To use the library, follow the link and licence above.",
    related: "Related effects",
    components: "Real components",
    allComponents: "See all components",
    style: "Style",
    resources: "Related resources",
    next: "Next",
    lab: "Advanced version",
    labBody: "This technique has a deeper demonstration in the Signature Lab, with its own parameters, presets and A/B comparison.",
    labCta: "Open in the Signature Lab",
  },
} as const;

/** The stored difficulty is Portuguese; the English page must not print it raw. */
const DIFFICULTY_EN: Record<string, string> = { baixa: "low", média: "medium", alta: "high" };

export function generateStaticParams() {
  return EFFECT_ENTRIES.map((effect) => ({ slug: effect.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  const effect = EFFECT_BY_ID.get(slug);
  if (!effect) return { title: locale === "en" ? L.en.notFound : L.pt.notFound };
  const localized = EFFECT_COPY[effect.id];
  return {
    title: `${localized?.name ?? effect.name} — Effect Atlas`,
    description: locale === "en" ? localized?.summary ?? effect.summary : effect.summary,
  };
}

export default async function EffectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  const en = locale === "en";
  const labels = L[locale];

  const effect = EFFECT_BY_ID.get(slug);
  if (!effect) notFound();
  const copy = EFFECT_COPY[effect.id];
  const name = en ? copy?.name ?? effect.name : effect.name;
  const summary = en ? copy?.summary ?? effect.summary : effect.summary;
  const technique = en ? copy?.technique ?? effect.technique : effect.technique;
  const requirements = en ? copy?.requirements ?? effect.requirements : effect.requirements;
  const performance = en ? copy?.performance ?? effect.performance : effect.performance;
  const accessibility = en ? copy?.accessibility ?? effect.accessibility : effect.accessibility;
  const tierLabel = en ? TIER_LABEL_EN[effect.tier] : TIER_LABEL[effect.tier];
  const family = en ? EFFECT_FAMILY_EN[effect.family] ?? effect.family : effect.family;

  const components = effect.componentIds
    .map((id) => COMPONENT_BY_ID.get(id))
    .filter((component): component is NonNullable<typeof component> => Boolean(component));
  const sources = [...new Map(components.map((component) => [component.source, component])).values()];
  const style = effect.styleId ? STYLE_BY_ID.get(effect.styleId) : undefined;
  const signature = signatureForEffect(effect.id);
  const related = relatedEffects(effect);
  const resources = effect.tags
    .flatMap((tag) => resourcesWithTag(tag))
    .filter((resource, index, list) => list.findIndex((item) => item.slug === resource.slug) === index)
    .slice(0, 5);
  const index = EFFECT_ENTRIES.findIndex((entry) => entry.id === effect.id);
  const next = EFFECT_ENTRIES[(index + 1) % EFFECT_ENTRIES.length]!;
  const discoveryActions = effectDiscoveryActions(effect.id, locale);

  return (
    <div>
      <div className="border-b border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-6">
          <Link
            href="/effects"
            className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg"
          >
            <ArrowLeft size={12} /> Effect Atlas
          </Link>

          <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_380px]">
            <div>
              <p className="kicker">
                {family} · {tierLabel}
              </p>
              <h1 className="display mt-2 text-[calc(38px*var(--ts))] leading-none sm:text-[calc(52px*var(--ts))]">
                {name}
              </h1>
              <p className="mt-3 max-w-[58ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
                {summary}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <Badge tone="accent">{labels.own}</Badge>
                <Badge tone="outline">
                  {labels.difficulty} {en ? (DIFFICULTY_EN[effect.difficulty] ?? effect.difficulty) : effect.difficulty}
                </Badge>
                {style && <Badge tone="outline">{style.name}</Badge>}
              </div>
            </div>
            <div id="demo" className="h-[360px] scroll-mt-24 overflow-hidden rounded-lg border border-line">
              <DemoStage kind={effect.demo} name={name} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1120px] gap-8 px-5 py-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <section>
            <h2 className="kicker mb-3">{labels.how}</h2>
            <p className="rounded-lg border border-line bg-surface p-4 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
              {technique}
            </p>
          </section>

          <section>
            <h2 className="kicker mb-3">{labels.requirements}</h2>
            <ul className="space-y-1.5">
              {requirements.map((item) => (
                <li key={item} className="flex gap-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  <Check size={12} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="kicker mb-3">{labels.performance}</h2>
            <ul className="space-y-1.5 rounded-lg border border-line bg-surface p-4">
              {performance.map((item) => (
                <li key={item} className="flex gap-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  <Gauge size={12} className="mt-1 shrink-0 text-copper" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="kicker mb-3">{labels.accessibility}</h2>
            <div className="flex items-start gap-2.5 rounded-lg border border-line bg-surface p-4">
              <Check size={14} className="mt-0.5 shrink-0 text-accent" />
              <p className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{accessibility}</p>
            </div>
          </section>

          <DiscoveryActions items={discoveryActions} locale={locale} />

          <section>
            <h2 className="kicker mb-3">{labels.docs}</h2>
            <div className="space-y-2">
              {sources.map((component) => {
                const source = COMPONENT_SOURCES[component.source];
                return (
                  <div key={component.source} className="rounded-lg border border-line bg-surface p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={component.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1.5 text-[calc(12.5px*var(--ts))] font-medium text-accent underline underline-offset-2 hover:no-underline"
                      >
                        {source.name} <ArrowUpRight size={12} />
                      </a>
                      <Badge tone={source.license === "MIT" ? "ok" : "copper"}>{source.license}</Badge>
                    </div>
                    <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                      {en ? source.licenseNoteEn : source.licenseNote}
                    </p>
                  </div>
                );
              })}
              <div className="flex items-start gap-2.5 rounded-lg border border-warn/25 bg-warn/[0.05] p-4">
                <TriangleAlert size={14} className="mt-0.5 shrink-0 text-warn" />
                <p className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {labels.recreation}
                </p>
              </div>
            </div>
          </section>

          {related.length > 0 && (
            <section>
              <h2 className="kicker mb-3">{labels.related}</h2>
              <div className="grid gap-2 sm:grid-cols-3">
                {related.map((entry) => (
                  <Link
                    key={entry.id}
                    href={`/effects/${entry.id}`}
                    className="group rounded-lg border border-line bg-surface p-3 transition hover:border-accent/40"
                  >
                    <p className="text-[calc(12px*var(--ts))] font-medium">
                      {en ? EFFECT_COPY[entry.id]?.name ?? entry.name : entry.name}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[calc(12px*var(--ts))] text-fg-muted">
                      {en ? EFFECT_COPY[entry.id]?.summary ?? entry.summary : entry.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg border border-line bg-surface p-4">
            <h2 className="kicker mb-2">{labels.components}</h2>
            <ul className="space-y-1.5">
              {components.map((component) => (
                <li key={component.id}>
                  <Link
                    href={`/design/components/${component.id}`}
                    className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
                  >
                    {component.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/design/components" className="mt-2 inline-block text-[calc(12px*var(--ts))] text-accent hover:underline">
              {labels.allComponents} →
            </Link>
          </div>

          {style && (
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="kicker mb-2">{labels.style}</h2>
              <Link
                href={`/design/${style.id}`}
                className="text-[calc(12px*var(--ts))] font-medium hover:text-accent"
              >
                {style.name}
              </Link>
              {!en && (
                <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {style.tagline}
                </p>
              )}
            </div>
          )}

          {resources.length > 0 && (
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="kicker mb-2">{labels.resources}</h2>
              <ul className="space-y-1.5">
                {resources.map((resource) => (
                  <li key={resource.slug}>
                    <Link
                      href={`/resources/${resource.slug}`}
                      className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
                    >
                      {resource.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {signature && (
            <div className="rounded-lg border border-accent/35 bg-accent/[0.06] p-4">
              <p className="kicker">{labels.lab}</p>
              <p className="mt-1.5 text-[calc(13px*var(--ts))] font-medium">
                {en ? signature.nameEn : signature.namePt}
              </p>
              <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {labels.labBody}
              </p>
              <Link
                href={`/effects/lab/${signature.id}`}
                className="mt-2.5 inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] font-medium text-accent hover:underline"
              >
                {labels.labCta} <ArrowUpRight size={12} />
              </Link>
            </div>
          )}

          <Link
            href={`/effects/${next.id}`}
            className="group flex items-center justify-between rounded-lg border border-line bg-surface p-4 hover:border-line-strong"
          >
            <div>
              <p className="kicker">{labels.next}</p>
              <p className="mt-1 text-[calc(13px*var(--ts))] font-medium">
                {en ? EFFECT_COPY[next.id]?.name ?? next.name : next.name}
              </p>
            </div>
            <ArrowRight size={15} className="text-fg-faint group-hover:text-accent" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
