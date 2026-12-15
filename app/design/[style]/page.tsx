// i18n-coverage: reviewed — every visible string has a PT/EN COPY entry.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Info, TriangleAlert } from "lucide-react";
import { STYLE_BY_ID, VISUAL_STYLES } from "@/lib/styles";
import { styleForLocale } from "@/lib/style-copy-en";
import { getServerLocale } from "@/lib/locale-server";
import { RESOURCE_BY_SLUG, resourcesWithTag } from "@/lib/catalog";
import { StyleSwatch } from "@/components/style-swatch";
import { Badge } from "@/components/ui";
import { CopyButton } from "@/components/copy-button";

export const dynamicParams = false;

export function generateStaticParams() {
  return VISUAL_STYLES.map((s) => ({ style: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ style: string }> }): Promise<Metadata> {
  const { style } = await params;
  const locale = await getServerLocale();
  const raw = STYLE_BY_ID.get(style);
  if (!raw) return { title: locale === "en" ? "Style not found" : "Estilo não encontrado" };
  const s = styleForLocale(raw, locale);
  return {
    title: locale === "en" ? `${s.name} — technique, limits and resources` : `${s.name} — técnica, limitações e recursos`,
    description: `${s.tagline} ${s.description.slice(0, 120)}`,
  };
}

const STATUS_TEXT = {
  "native-material": {
    pt: "Material nativo de plataforma",
    en: "Platform-native material",
  },
  "css-native": {
    pt: "Alcançável com CSS padrão",
    en: "Achievable with standard CSS",
  },
  approximation: {
    pt: "Aproximação web de um material nativo",
    en: "Web approximation of a native material",
  },
};

const COPY = {
  pt: {
    back: "Design Explorer",
    traits: "Características",
    implementation: "Como se implementa",
    caveats: "Limitações e custos",
    prompt: "Prompt sugerido",
    promptNote: "Escrito pelo DevDocX, não copiado de outro prompt.",
    copyPrompt: "Copiar prompt",
    libraries: "Bibliotecas e referências",
    filter: "filtrar catálogo →",
    empty: "Ainda sem recursos ligados a este estilo. Aceita sugestões via GitHub.",
    licenseOwned: "proprietário",
    next: "Próximo estilo",
    nativeTitle: "Nativo vs web",
    nativeMaterial:
      "Este estilo é definido por uma plataforma. Na web, a implementação segue uma especificação equivalente, mas não é o mesmo material.",
    nativeCss:
      "Este estilo é reproduzível com propriedades CSS padrão, sem shaders nem dependências.",
    nativeApprox:
      "Não existe implementação nativa na web. O que encontras são aproximações com desfoque, gradientes e, por vezes, shaders — com custo de GPU.",
    accessibility: "Acessibilidade",
    a11yItems: [
      "Verifica o contraste do texto sobre superfícies translúcidas.",
      "Garante foco visível mesmo sobre blur.",
      "Respeita prefers-reduced-motion em qualquer parallax.",
    ],
    a11yTools: "Ferramentas de acessibilidade →",
    relatedSkills: "Skills relacionadas",
    editorial:
      "Este texto é editorial do DevDocX. As bibliotecas ligadas pertencem aos respetivos autores e mantêm as suas licenças.",
    open: (name: string) => `Abrir ${name}`,
    traitsCount: (count: number) => `${count} características`,
    resourcesCount: (count: number) => `${count} recursos ligados`,
    approximation: "aproximação",
    native: "nativo",
    css: "CSS nativo",
  },
  en: {
    back: "Design Explorer",
    traits: "Traits",
    implementation: "How it is implemented",
    caveats: "Limits and costs",
    prompt: "Suggested prompt",
    promptNote: "Written by DevDocX, not copied from another prompt.",
    copyPrompt: "Copy prompt",
    libraries: "Libraries and references",
    filter: "filter the catalogue →",
    empty: "No resources linked to this style yet. Suggestions are welcome via GitHub.",
    licenseOwned: "proprietary",
    next: "Next style",
    nativeTitle: "Native vs web",
    nativeMaterial:
      "This style is defined by a platform. On the web, the implementation follows an equivalent specification, but it is not the same material.",
    nativeCss:
      "This style can be reproduced with standard CSS properties, without shaders or dependencies.",
    nativeApprox:
      "There is no native web implementation. What you find are approximations with blur, gradients and sometimes shaders — with a GPU cost.",
    accessibility: "Accessibility",
    a11yItems: [
      "Check text contrast over translucent surfaces.",
      "Keep focus visible even over blur.",
      "Respect prefers-reduced-motion in any parallax.",
    ],
    a11yTools: "Accessibility tools →",
    relatedSkills: "Related skills",
    editorial:
      "This is DevDocX editorial copy. Linked libraries belong to their authors and keep their own licences.",
    open: (name: string) => `Open ${name}`,
    traitsCount: (count: number) => `${count} traits`,
    resourcesCount: (count: number) => `${count} linked resources`,
    approximation: "approximation",
    native: "native",
    css: "Native CSS",
  },
} as const;

export default async function StylePage({ params }: { params: Promise<{ style: string }> }) {
  const { style } = await params;
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const raw = STYLE_BY_ID.get(style);
  if (!raw) notFound();
  const s = styleForLocale(raw, locale);

  const index = VISUAL_STYLES.findIndex((x) => x.id === s.id);
  const next = styleForLocale(VISUAL_STYLES[(index + 1) % VISUAL_STYLES.length]!, locale);

  const curated = s.related.map((slug) => RESOURCE_BY_SLUG.get(slug)).filter((r) => r !== undefined);
  const byTag = resourcesWithTag(s.id).filter((r) => !curated.some((c) => c.slug === r.slug));
  const resources = [...curated, ...byTag].slice(0, 12);
  const skills = resources.filter((r) => r.category === "integrations/skills");

  const prompt =
    locale === "en"
      ? `Design a ${s.name} interface for a development product.
Keep: ${s.traits.slice(0, 2).join("; ")}.
Use: ${s.techniques[0]}.
Avoid: ${s.caveats[0]}.
Deliver: components with visible focus states, AA text contrast and a fallback for browsers without support.`
      : `Desenha uma interface ${s.name} para um produto de desenvolvimento.
Mantém: ${s.traits.slice(0, 2).join("; ")}.
Usa: ${s.techniques[0]}.
Evita: ${s.caveats[0]}.
Entrega: componentes com estados de foco visíveis, contraste AA no texto e um fallback para browsers sem suporte.`;

  return (
    <div>
      <div className="border-b border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-6">
          <Link href="/design" className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg">
            <ArrowLeft size={12} /> {copy.back}
          </Link>
          <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_360px]">
            <div>
              <p className="kicker">{STATUS_TEXT[s.status][locale]}</p>
              <h1 className="display mt-2 text-[calc(40px*var(--ts))] leading-none sm:text-[calc(54px*var(--ts))]">{s.name}</h1>
              <p className="mt-3 max-w-[56ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{s.description}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <Badge tone={s.status === "approximation" ? "copper" : s.status === "native-material" ? "accent" : "ok"}>
                  {s.status === "approximation" ? copy.approximation : s.status === "native-material" ? copy.native : copy.css}
                </Badge>
                <Badge tone="outline">{copy.traitsCount(s.traits.length)}</Badge>
                <Badge tone="outline">{copy.resourcesCount(resources.length)}</Badge>
              </div>
            </div>
            <div className="h-[210px] overflow-hidden rounded-lg border border-line">
              <StyleSwatch id={s.id} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1120px] gap-8 px-5 py-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <section>
            <h2 className="kicker mb-3">{copy.traits}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {s.traits.map((t) => (
                <li key={t} className="flex gap-2 rounded-md border border-line bg-surface px-3 py-2 text-[calc(12px*var(--ts))] text-fg-muted">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {t}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="kicker mb-3">{copy.implementation}</h2>
            <ol className="space-y-2">
              {s.techniques.map((t, i) => (
                <li key={t} className="flex gap-3 rounded-md border border-line bg-surface px-3 py-2.5">
                  <span className="font-mono text-[calc(12px*var(--ts))] text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <code className="font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{t}</code>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="kicker mb-3">{copy.caveats}</h2>
            <ul className="space-y-2">
              {s.caveats.map((c) => (
                <li key={c} className="flex gap-2 rounded-md border border-warn/20 bg-warn/[0.05] px-3 py-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  <TriangleAlert size={13} className="mt-0.5 shrink-0 text-warn" />
                  {c}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="kicker mb-3">{copy.prompt}</h2>
            <div className="rounded-lg border border-line bg-surface p-3">
              <pre className="whitespace-pre-wrap font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{prompt}</pre>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                <span className="text-[calc(12px*var(--ts))] text-fg-faint">{copy.promptNote}</span>
                <CopyButton value={prompt} label={copy.copyPrompt} />
              </div>
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-end justify-between gap-3">
              <h2 className="kicker">{copy.libraries}</h2>
              <Link href={`/explore?tag=${s.id}`} className="text-[calc(12px*var(--ts))] text-accent hover:underline">
                {copy.filter}
              </Link>
            </div>
            {resources.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line-strong p-4 text-[calc(12px*var(--ts))] text-fg-muted">
                {copy.empty}
              </p>
            ) : (
              <ul className="divide-y divide-line rounded-lg border border-line">
                {resources.map((r) => (
                  <li key={r.slug} className="flex items-center gap-3 px-3 py-2.5">
                    <Link href={`/resources/${r.slug}`} className="min-w-0 flex-1">
                      <span className="text-[calc(12.5px*var(--ts))] font-medium hover:text-accent">{r.name}</span>
                      <span className="ml-2 text-[calc(12px*var(--ts))] text-fg-faint">{r.licenseGroup === "open" ? r.license : copy.licenseOwned}</span>
                    </Link>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-fg-faint hover:text-fg"
                      aria-label={copy.open(r.name)}
                    >
                      <ArrowUpRight size={13} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg border border-line bg-surface p-4">
            <h2 className="kicker mb-2">{copy.nativeTitle}</h2>
            <p className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {s.status === "native-material"
                ? copy.nativeMaterial
                : s.status === "css-native"
                  ? copy.nativeCss
                  : copy.nativeApprox}
            </p>
          </div>

          <div className="rounded-lg border border-line bg-surface p-4">
            <h2 className="kicker mb-2">{copy.accessibility}</h2>
            <ul className="space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {copy.a11yItems.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
            <Link href="/quality/accessibility" className="mt-2 inline-block text-[calc(12px*var(--ts))] text-accent hover:underline">
              {copy.a11yTools}
            </Link>
          </div>

          {skills.length > 0 && (
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="kicker mb-2">{copy.relatedSkills}</h2>
              <ul className="space-y-1.5 text-[calc(12px*var(--ts))]">
                {skills.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/resources/${r.slug}`} className="text-fg-muted hover:text-fg">
                      {r.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            href={`/design/${next.id}`}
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
            <span>{copy.editorial}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
