import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { IconStudio } from "@/components/design/icon-studio";
import { ICON_CATEGORIES, ICON_SETS, isIconCategory, isIconSet, parseIconRef } from "@/lib/icon-sets";
import {
  ICON_COUNT,
  ICON_INDEX_DATE,
  lookupIcon,
  sameNameMap,
  searchIcons,
} from "@/lib/icons";
import { getServerLocale } from "@/lib/locale-server";
import { Badge } from "@/components/ui";
import "@/app/styles/icon-studio.css";

const COPY = {
  pt: {
    metadataTitle: "Icon Studio — 45 mil ícones reais de nove conjuntos",
    metadataDescription:
      "Biblioteca de ícones individuais com pesquisa por finalidade, filtros por conjunto e categoria, tamanho, cor, espessura, fundo, comparação, cópia de SVG e React e interfaces reais.",
    back: "Design Explorer",
    kicker: "Icon Studio",
    icons: "ícones individuais",
    sets: "conjuntos",
    categories: "categorias",
    headingA: "Símbolos reais,",
    headingB: "não fichas de bibliotecas.",
    intro:
      "Cada entrada é um ícone individual, servido a partir do conjunto original. Procura por nome ou finalidade, filtra, muda tamanho, cor, espessura e fundo, compara alternativas e leva o SVG ou o componente React.",
    noteTitle: "Licenças e limites",
    note:
      "Os nove conjuntos permitem uso e redistribuição: ISC, MIT, Apache 2.0 e CC0 1.0. Os SVG são servidos pelo DevDocX a partir dos pacotes oficiais; nenhum pedido vai para o site de origem em runtime. Os ícones de marca pertencem aos respetivos titulares: a licença do ficheiro não concede direitos sobre a marca. O índice foi gerado em " +
      ICON_INDEX_DATE +
      " e o carregamento é por ícone, não por biblioteca.",
    related: "Continuar com",
    typography: "Typography Studio",
    color: "Color & Gradient Studio",
    components: "Componentes",
  },
  en: {
    metadataTitle: "Icon Studio — 45 thousand real icons from nine sets",
    metadataDescription:
      "A library of individual icons with search by purpose, filters by set and category, size, colour, stroke, background, comparison, SVG and React copy, and real interfaces.",
    back: "Design Explorer",
    kicker: "Icon Studio",
    icons: "individual icons",
    sets: "sets",
    categories: "categories",
    headingA: "Real symbols,",
    headingB: "not library cards.",
    intro:
      "Every entry is one icon, served from the original set. Search by name or purpose, filter, change size, colour, stroke and background, compare alternatives and take the SVG or React component.",
    noteTitle: "Licences and limits",
    note:
      "All nine sets allow use and redistribution: ISC, MIT, Apache 2.0 and CC0 1.0. DevDocX serves the SVGs from the official packages; no request goes to the source site at runtime. Brand icons belong to their owners: the file licence grants no rights over the mark. The index was generated on " +
      ICON_INDEX_DATE +
      " and loading happens per icon, not per library.",
    related: "Continue with",
    typography: "Typography Studio",
    color: "Color & Gradient Studio",
    components: "Components",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: COPY[locale].metadataTitle,
    description: COPY[locale].metadataDescription,
  };
}

export default async function IconsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; set?: string; category?: string; page?: string; icon?: string }>;
}) {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const params = await searchParams;
  const result = searchIcons({
    q: params.q,
    set: isIconSet(params.set) ? params.set : "all",
    category: isIconCategory(params.category) ? params.category : "all",
    page: Number(params.page ?? 1) || 1,
    perPage: 72,
  });

  const parsed = params.icon ? parseIconRef(`icon:${params.icon}`) : null;
  const initial = parsed ? lookupIcon(parsed.set, parsed.name) : undefined;
  // An unfiltered first visit opens on a familiar symbol, not on the first row
  // of the alphabetical index.
  const defaultEntry =
    !params.q && !params.set && !params.category && !params.page ? lookupIcon("lucide", "house") : undefined;
  const selected = initial ?? defaultEntry ?? result.items[0];

  return (
    <div>
      <section data-route="design" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1280px] px-5 py-8">
          <Link
            href="/design"
            className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg"
          >
            <ArrowLeft size={12} /> {copy.back}
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone="accent">{copy.kicker}</Badge>
            <Badge tone="outline">{ICON_COUNT.toLocaleString(locale === "pt" ? "pt-PT" : "en-GB")} {copy.icons}</Badge>
            <Badge tone="outline">{ICON_SETS.length} {copy.sets}</Badge>
            <Badge tone="outline">{ICON_CATEGORIES.length} {copy.categories}</Badge>
          </div>
          <h1 className="display mt-3 max-w-[28ch] text-[calc(36px*var(--ts))] leading-[1.02] sm:text-[calc(50px*var(--ts))]">
            {copy.headingA} <span className="text-accent">{copy.headingB}</span>
          </h1>
          <p className="mt-3 max-w-[74ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
            {copy.intro}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-6">
        <IconStudio
          results={result.items}
          total={result.total}
          page={result.page}
          pages={result.pages}
          q={params.q ?? ""}
          set={params.set ?? "all"}
          category={params.category ?? "all"}
          initial={selected}
          alternatives={sameNameMap(result.items)}
        />

        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-surface p-4">
          <Info size={14} className="mt-0.5 shrink-0 text-fg-faint" />
          <div>
            <p className="text-[calc(12px*var(--ts))] font-semibold">{copy.noteTitle}</p>
            <p className="mt-1 max-w-[94ch] text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
              {copy.note}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[calc(12px*var(--ts))]">
          <span className="kicker mr-1">{copy.related}</span>
          <Link href="/design/typography" className="rounded-full border border-line px-3 py-1 text-fg-muted hover:text-fg">
            {copy.typography}
          </Link>
          <Link href="/design/color" className="rounded-full border border-line px-3 py-1 text-fg-muted hover:text-fg">
            {copy.color}
          </Link>
          <Link href="/design/components" className="rounded-full border border-line px-3 py-1 text-fg-muted hover:text-fg">
            {copy.components}
          </Link>
        </div>
      </section>
    </div>
  );
}
