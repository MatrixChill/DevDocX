import type { Metadata } from "next";
import "@/app/styles/designlab.css";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import {
  COMPONENT_CATEGORIES,
  COMPONENT_SOURCES,
  DESIGN_COMPONENTS,
  type ComponentSource,
} from "@/lib/components";
import { COMPONENT_CATEGORY_LABELS_EN, COMPONENT_DESC_EN } from "@/lib/components-en";
import { LazyDemo } from "@/components/design/lazy-demo";
import { Badge } from "@/components/ui";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    metadataTitle: "Componentes — demonstrações, licenças e código",
    metadataDescription:
      "Componentes reais de vinte plataformas de design — shadcn/ui, Motion, Figma, Framer, Penpot, Blender, Spline, Rive, GSAP, Three.js, Babylon.js, Uiverse, 21st.dev, Codrops, Tailwind Plus, HyperUI, Magic UI, React Bits, Aceternity e Rare UI: demonstração ao vivo, técnica, dependências, acessibilidade e licença.",
    explorer: "Design Explorer · componentes",
    count: (count: number) => `${count} componentes reais`,
    demos: "demonstrações originais",
    heading: "O efeito, a técnica e a",
    accent: "licença",
    headingTail: ".",
    intro:
      "Cada componente liga para a documentação oficial e explica como o efeito é construído, quanto custa e o que exige em acessibilidade. As demonstrações são recriações originais do DevDocX — não redistribuímos código de terceiros, porque as licenças não são todas iguais.",
    search: "Procurar componente ou técnica…",
    searchLabel: "Procurar componente",
    filter: "Filtrar",
    clear: "limpar",
    allSources: "Todas as origens",
    allCategories: "Todas as categorias",
    origin: "Filtrar por origem",
    category: "Filtrar por categoria",
    entries: (count: number) => `${count} ${count === 1 ? "componente" : "componentes"}`,
    empty: "Nenhum componente com estes filtros.",
    seeAll: "Ver todos os componentes",
    noteTitle: "Sobre as demonstrações",
    note:
      "Cada demonstração reproduz o mecanismo descrito — perspective, conic-gradient, canvas, SVG, estado de teclado — e não o código do autor original. Serve para decidir se a técnica encaixa; para a usar, segue a ligação da fonte e a licença indicada. As bibliotecas continuam a pertencer aos respetivos autores.",
    licence: "licenças",
  },
  en: {
    metadataTitle: "Components — demos, licences and code",
    metadataDescription:
      "Real components from twenty design platforms — shadcn/ui, Motion, Figma, Framer, Penpot, Blender, Spline, Rive, GSAP, Three.js, Babylon.js, Uiverse, 21st.dev, Codrops, Tailwind Plus, HyperUI, Magic UI, React Bits, Aceternity and Rare UI: live demo, technique, dependencies, accessibility and licence.",
    explorer: "Design Explorer · components",
    count: (count: number) => `${count} real components`,
    demos: "original demos",
    heading: "The effect, the technique and the",
    accent: "licence",
    headingTail: ".",
    intro:
      "Every component links to the official documentation and explains how the effect is built, what it costs and what it requires in accessibility. The demos are original DevDocX recreations — we do not redistribute third-party code, because the licences are not all the same.",
    search: "Search component or technique…",
    searchLabel: "Search components",
    filter: "Filter",
    clear: "clear",
    allSources: "All sources",
    allCategories: "All categories",
    origin: "Filter by source",
    category: "Filter by category",
    entries: (count: number) => `${count} ${count === 1 ? "component" : "components"}`,
    empty: "No component matches these filters.",
    seeAll: "See all components",
    noteTitle: "About the demos",
    note:
      "Each demo reproduces the described mechanism — perspective, conic-gradient, canvas, SVG, keyboard state — not the original author's code. It exists to decide whether the technique fits; to use it, follow the source link and the stated licence. The libraries still belong to their authors.",
    licence: "licences",
  },
} as const;

const SOURCES = Object.keys(COMPONENT_SOURCES) as ComponentSource[];

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.metadataTitle, description: copy.metadataDescription };
}

export default async function ComponentsPage({
  searchParams,
}: {
  searchParams: Promise<{ fonte?: string; categoria?: string; q?: string }>;
}) {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const { fonte, categoria, q } = await searchParams;
  const query = (q ?? "").trim().toLowerCase();
  const filtered = DESIGN_COMPONENTS.filter((component) => {
    if (fonte && component.source !== fonte) return false;
    if (categoria && component.category !== categoria) return false;
    if (!query) return true;
    const english = COMPONENT_DESC_EN[component.id] ?? "";
    return `${component.name} ${component.description} ${english} ${component.tags.join(" ")}`
      .toLowerCase()
      .includes(query);
  });

  const link = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const next = { fonte, categoria, q, ...patch };
    for (const [key, value] of Object.entries(next)) if (value) params.set(key, value);
    const search = params.toString();
    return `/design/components${search ? `?${search}` : ""}`;
  };

  return (
    <div>
      <section data-route="design" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{copy.explorer}</Badge>
            <Badge tone="outline">{copy.count(DESIGN_COMPONENTS.length)}</Badge>
            <Badge tone="outline">{copy.demos}</Badge>
          </div>
          <h1 className="display mt-4 max-w-[24ch] text-[calc(38px*var(--ts))] leading-[1.02] sm:text-[calc(52px*var(--ts))]">
            {copy.heading} <span className="text-accent">{copy.accent}</span>{copy.headingTail}
          </h1>
          <p className="mt-4 max-w-[68ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

          <form action="/design/components" className="mt-6 flex flex-wrap items-center gap-2">
            {fonte && <input type="hidden" name="fonte" value={fonte} />}
            {categoria && <input type="hidden" name="categoria" value={categoria} />}
            <div className="relative">
              <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-faint" />
              <input
                type="search"
                name="q"
                defaultValue={q ?? ""}
                placeholder={copy.search}
                aria-label={copy.searchLabel}
                className="h-9 w-[290px] rounded-lg border border-line bg-surface pl-8 pr-3 text-[calc(12px*var(--ts))] outline-none placeholder:text-fg-faint focus:border-accent/50"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
            >
              <SlidersHorizontal size={12} /> {copy.filter}
            </button>
            {(fonte || categoria || q) && (
              <Link href="/design/components" className="text-[calc(12px*var(--ts))] text-accent hover:underline">
                {copy.clear}
              </Link>
            )}
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 py-8">
        <div className="flex flex-wrap gap-1.5" aria-label={copy.origin}>
          <Link
            href={link({ fonte: undefined })}
            className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
              !fonte ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg"
            }`}
          >
            {copy.allSources}
          </Link>
          {SOURCES.map((source) => (
            <Link
              key={source}
              href={link({ fonte: source })}
              className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                fonte === source ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg"
              }`}
            >
              {COMPONENT_SOURCES[source].name}
            </Link>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5" aria-label={copy.category}>
          <Link
            href={link({ categoria: undefined })}
            className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
              !categoria ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg"
            }`}
          >
            {copy.allCategories}
          </Link>
          {COMPONENT_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={link({ categoria: category.id })}
              className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                categoria === category.id
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-line text-fg-muted hover:text-fg"
              }`}
            >
              {locale === "en" ? COMPONENT_CATEGORY_LABELS_EN[category.id] : category.label}
            </Link>
          ))}
        </div>

        <p className="mt-5 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
          {copy.entries(filtered.length)}
        </p>

        <div className="stagger-in mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((component, index) => (
            <Link
              key={component.id}
              href={`/design/components/${component.id}`}
              style={{ "--i": Math.min(index, 12) } as CSSProperties}
              className="living-card group flex flex-col overflow-hidden rounded-xl border border-line bg-surface/60 transition hover:border-accent/40 hover:bg-surface"
            >
              <div className="h-[168px] border-b border-line">
                <LazyDemo kind={component.demo} />
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-[calc(13.5px*var(--ts))] font-semibold leading-snug">{component.name}</h2>
                    <p className="mt-0.5 text-[calc(12px*var(--ts))] text-fg-faint">
                      {COMPONENT_SOURCES[component.source].name}
                    </p>
                  </div>
                  <ArrowUpRight size={12} className="mt-0.5 shrink-0 text-fg-faint transition group-hover:text-accent" />
                </div>
                <p className="mt-2 line-clamp-2 flex-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {locale === "en" ? COMPONENT_DESC_EN[component.id] ?? component.description : component.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-2.5">
                  <Badge tone="outline">
                    {locale === "en" ? COMPONENT_CATEGORY_LABELS_EN[component.category] : COMPONENT_CATEGORIES.find((item) => item.id === component.category)?.label}
                  </Badge>
                  <Badge tone={component.license === "MIT" ? "ok" : "neutral"}>{component.license}</Badge>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="mt-4 rounded-xl border border-line bg-surface/40 p-8 text-center">
            <p className="text-[calc(13px*var(--ts))] font-medium">{copy.empty}</p>
            <Link href="/design/components" className="mt-2 inline-flex text-[calc(12px*var(--ts))] text-accent hover:underline">
              {copy.seeAll}
            </Link>
          </div>
        )}

        <div className="mt-8 rounded-lg border border-line bg-surface p-4">
          <h2 className="text-[calc(12px*var(--ts))] font-semibold">{copy.noteTitle}</h2>
          <p className="mt-1.5 max-w-[74ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.note}</p>
        </div>
      </section>
    </div>
  );
}
