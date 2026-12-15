import type { Metadata } from "next";
import "@/app/styles/designlab.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Info, TriangleAlert } from "lucide-react";
import {
  COMPONENT_BY_ID,
  COMPONENT_CATEGORIES,
  COMPONENT_SOURCES,
  DESIGN_COMPONENTS,
} from "@/lib/components";
import { COMPONENT_DESC_EN, COMPONENT_CATEGORY_LABELS_EN } from "@/lib/components-en";
import { COMPONENT_DETAIL_EN } from "@/lib/component-detail-en";
import { RESOURCES_BY_CATEGORY, resourcesWithTag } from "@/lib/catalog";
import { STYLE_BY_ID } from "@/lib/styles";
import { STYLE_COPY_EN } from "@/lib/style-copy-en";
import { DemoStage } from "@/components/design/demo-stage";
import { Badge } from "@/components/ui";
import { CopyButton } from "@/components/copy-button";
import { getServerLocale } from "@/lib/locale-server";

export const dynamicParams = false;

export function generateStaticParams() {
  return DESIGN_COMPONENTS.map((component) => ({ slug: component.id }));
}

const COPY = {
  pt: {
    notFound: "Componente não encontrado",
    all: "Todos os componentes",
    how: "Como funciona",
    install: "Instalação e uso",
    installNote: "A fonte documenta a instalação. O DevDocX mostra apenas o padrão de uso.",
    usageNote: "Exemplo de uso, não código do autor.",
    whenToUse: "Quando usar",
    copy: "Copiar",
    copyExample: "Copiar exemplo",
    a11y: "Acessibilidade",
    limits: "Limitações e licença",
    demoNote:
      "Demonstração e texto são do DevDocX. O componente original, os nomes e a marca pertencem a",
    relatedStyle: "Estilo relacionado",
    prompt: "Prompt para implementar",
    promptNote: "Escrito pelo DevDocX.",
    copyPrompt: "Copiar prompt",
    source: "Ver na fonte",
    sourceNote:
      "A página oficial mostra o código e os props reais. Confirma sempre a versão e a licença antes de integrar.",
    skills: "Skills relacionadas",
    allSkills: "Ver todas as skills →",
    styleResources: "Recursos do estilo",
    sameGroup: "No mesmo grupo",
    next: "Próximo",
    demoInfo:
      "As demonstrações usam o tema e a qualidade gráfica atuais. Com movimento reduzido, todas ficam estáticas e continuam legíveis.",
    tier: { css: "CSS puro", js: "CSS + JavaScript", webgl: "WebGL" },
    promptBody: (name: string, technique: string, dependency: string) =>
      `Implementa o padrão "${name}" numa interface que já existe.\nTécnica: ${technique}\nDependência: ${dependency === "Nenhuma" ? "nenhuma" : dependency}\nEntrega: o componente, um exemplo de uso, estados de foco e uma versão estática para prefers-reduced-motion.\nVerifica: contraste AA, navegação por teclado e custo de GPU ao rolar.`,
  },
  en: {
    notFound: "Component not found",
    all: "All components",
    how: "How it works",
    install: "Installation and usage",
    installNote: "The source documents installation. DevDocX only shows the usage pattern.",
    usageNote: "Usage example, not the author's code.",
    whenToUse: "When to use it",
    copy: "Copy",
    copyExample: "Copy example",
    a11y: "Accessibility",
    limits: "Limitations and licence",
    demoNote:
      "The demo and text belong to DevDocX. The original component, names and brand belong to",
    relatedStyle: "Related style",
    prompt: "Prompt to implement it",
    promptNote: "Written by DevDocX.",
    copyPrompt: "Copy prompt",
    source: "View the source",
    sourceNote:
      "The official page shows the real code and props. Always confirm the version and licence before integrating.",
    skills: "Related skills",
    allSkills: "See all skills →",
    styleResources: "Style resources",
    sameGroup: "In the same group",
    next: "Next",
    demoInfo:
      "The demos use the current theme and graphics quality. With reduced motion they all become static and stay readable.",
    tier: { css: "Pure CSS", js: "CSS + JavaScript", webgl: "WebGL" },
    promptBody: (name: string, technique: string, dependency: string) =>
      `Implement the "${name}" pattern in an existing interface.\nTechnique: ${technique}\nDependency: ${dependency === "Nenhuma" ? "none" : dependency}\nDeliver: the component, a usage example, focus states and a static version for prefers-reduced-motion.\nVerify: AA contrast, keyboard navigation and GPU cost while scrolling.`,
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const component = COMPONENT_BY_ID.get(slug);
  const locale = await getServerLocale();
  const copy = COPY[locale];
  if (!component) return { title: copy.notFound };
  return {
    title: `${component.name} — ${COMPONENT_SOURCES[component.source].name}`,
    description: locale === "en" ? COMPONENT_DESC_EN[component.id] ?? component.description : component.description,
  };
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const component = COMPONENT_BY_ID.get(slug);
  if (!component) notFound();

  const source = COMPONENT_SOURCES[component.source];
  const category = COMPONENT_CATEGORIES.find((item) => item.id === component.category);
  const style = STYLE_BY_ID.get(component.style);
  const styleCopy = locale === "en" && style ? STYLE_COPY_EN[style.id] : undefined;
  const styleResources = resourcesWithTag(component.style).slice(0, 5);
  const skillPool = RESOURCES_BY_CATEGORY.get("integrations/skills") ?? [];
  const skills = skillPool
    .map((skill) => ({
      skill,
      score: component.tags.filter(
        (tag) => skill.tags.includes(tag) || skill.name.toLowerCase().includes(tag),
      ).length,
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((entry) => entry.skill);
  const siblings = DESIGN_COMPONENTS.filter(
    (item) => item.category === component.category && item.id !== component.id,
  ).slice(0, 3);
  const index = DESIGN_COMPONENTS.findIndex((item) => item.id === component.id);
  const next = DESIGN_COMPONENTS[(index + 1) % DESIGN_COMPONENTS.length]!;
  const description = locale === "en" ? COMPONENT_DESC_EN[component.id] ?? component.description : component.description;
  const detail = locale === "en" ? COMPONENT_DETAIL_EN[component.id] : undefined;
  const technique = detail?.technique ?? component.technique;
  const a11y = detail?.a11y ?? component.a11y;
  const prompt = copy.promptBody(component.name, technique, component.dependency);

  return (
    <div>
      <div className="border-b border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-6">
          <Link
            href="/design/components"
            className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg"
          >
            <ArrowLeft size={12} /> {copy.all}
          </Link>

          <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0">
              <p className="kicker">
                {source.name} · {locale === "en" && category ? COMPONENT_CATEGORY_LABELS_EN[category.id] : category?.label}
              </p>
              <h1 className="display mt-2 text-[calc(38px*var(--ts))] leading-none sm:text-[calc(52px*var(--ts))]">
                {component.name}
              </h1>
              <p className="mt-3 max-w-[58ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
                {description}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <Badge tone={component.license === "MIT" ? "ok" : "copper"}>{component.license}</Badge>
                <Badge tone="outline">{copy.tier[component.tier]}</Badge>
                <Badge tone="outline">{component.dependency}</Badge>
              </div>
            </div>
            <div className="h-[320px] overflow-hidden rounded-lg border border-line">
              <DemoStage kind={component.demo} name={component.name} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-8 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className="kicker mb-3">{copy.how}</h2>
            <p className="rounded-lg border border-line bg-surface p-4 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
              {technique}
            </p>
          </section>

          <section>
            <h2 className="kicker mb-3">{copy.install}</h2>
            {component.install ? (
              <div className="mb-2 flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-[calc(12px*var(--ts))]">
                  {component.install}
                </code>
                <CopyButton value={component.install} label={copy.copy} />
              </div>
            ) : (
              <p className="mb-2 text-[calc(12px*var(--ts))] text-fg-faint">{copy.installNote}</p>
            )}
            {detail && (
              <p className="mb-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                <span className="font-semibold text-fg">{copy.whenToUse}: </span>
                {detail.usage}
              </p>
            )}
            <div className="rounded-lg border border-line bg-surface">
              <pre className="overflow-x-auto whitespace-pre p-4 font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {component.usage}
              </pre>
              <div className="flex items-center justify-between border-t border-line px-3 py-2">
                <span className="text-[calc(12px*var(--ts))] text-fg-faint">{copy.usageNote}</span>
                <CopyButton value={component.usage} label={copy.copyExample} />
              </div>
            </div>
          </section>

          <section>
            <h2 className="kicker mb-3">{copy.a11y}</h2>
            <div className="flex items-start gap-2.5 rounded-lg border border-line bg-surface p-4">
              <Check size={14} className="mt-0.5 shrink-0 text-accent" />
              <p className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{a11y}</p>
            </div>
          </section>

          <section>
            <h2 className="kicker mb-3">{copy.limits}</h2>
            <div className="flex items-start gap-2.5 rounded-lg border border-warn/25 bg-warn/[0.05] p-4">
              <TriangleAlert size={14} className="mt-0.5 shrink-0 text-warn" />
              <div className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                <p>{locale === "en" ? component.licenseNoteEn : component.licenseNote}</p>
                <p className="mt-1.5">
                  {copy.demoNote}{" "}
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-accent underline underline-offset-2 hover:no-underline"
                  >
                    {source.name}
                  </a>
                  .
                </p>
              </div>
            </div>
          </section>

          {style && (
            <section>
              <h2 className="kicker mb-3">{copy.relatedStyle}</h2>
              <Link
                href={`/design/${style.id}`}
                className="flex items-center justify-between rounded-lg border border-line bg-surface p-4 transition hover:border-line-strong"
              >
                <div>
                  <p className="text-[calc(13px*var(--ts))] font-medium">{style.name}</p>
                  <p className="mt-0.5 line-clamp-1 text-[calc(12px*var(--ts))] text-fg-muted">
                    {styleCopy?.tagline ?? style.tagline}
                  </p>
                </div>
                <ArrowRight size={14} className="text-fg-faint" />
              </Link>
            </section>
          )}

          <section>
            <h2 className="kicker mb-3">{copy.prompt}</h2>
            <div className="rounded-lg border border-line bg-surface p-3">
              <pre className="whitespace-pre-wrap font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {prompt}
              </pre>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                <span className="text-[calc(12px*var(--ts))] text-fg-faint">{copy.promptNote}</span>
                <CopyButton value={prompt} label={copy.copyPrompt} />
              </div>
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-4">
          <div className="rounded-lg border border-line bg-surface p-4">
            <h2 className="kicker mb-2">{copy.source}</h2>
            <a
              href={component.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] font-medium text-accent hover:underline"
            >
              {source.name} <ArrowUpRight size={12} />
            </a>
            <p className="mt-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">{copy.sourceNote}</p>
          </div>

          {skills.length > 0 && (
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="kicker mb-2">{copy.skills}</h2>
              <ul className="space-y-1.5">
                {skills.map((skill) => (
                  <li key={skill.slug}>
                    <Link
                      href={`/resources/${skill.slug}`}
                      className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
                    >
                      {skill.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/skills" className="mt-2 inline-block text-[calc(12px*var(--ts))] text-accent hover:underline">
                {copy.allSkills}
              </Link>
            </div>
          )}

          {styleResources.length > 0 && (
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="kicker mb-2">{copy.styleResources}</h2>
              <ul className="space-y-1.5">
                {styleResources.map((resource) => (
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

          {siblings.length > 0 && (
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="kicker mb-2">{copy.sameGroup}</h2>
              <ul className="space-y-1.5">
                {siblings.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/design/components/${item.id}`}
                      className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            href={`/design/components/${next.id}`}
            className="group flex items-center justify-between rounded-lg border border-line bg-surface p-4 hover:border-line-strong"
          >
            <div>
              <p className="kicker">{copy.next}</p>
              <p className="mt-1 text-[calc(13px*var(--ts))] font-medium">{next.name}</p>
            </div>
            <ArrowRight size={15} className="text-fg-faint group-hover:text-accent" />
          </Link>

          <div className="flex items-start gap-2 rounded-lg border border-line bg-surface p-3 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
            <Info size={12} className="mt-0.5 shrink-0" />
            <span>{copy.demoInfo}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
