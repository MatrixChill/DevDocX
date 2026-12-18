// i18n-coverage: reviewed — every visible string has a PT/EN COPY entry.
import type { Metadata } from "next";
import "@/app/styles/designlab.css";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Info } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { ReferenceAnalyzer } from "@/components/design/reference-analyzer";
import { Badge } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return locale === "en"
    ? {
        title: "Reference image analysis — palette, style, type and components",
        description:
          "Load a reference image and get a local analysis: measured palette, estimated visual style, typeface candidates, materials, effects, equivalent components and implementation suggestions.",
      }
    : {
        title: "Análise de imagem de referência — paleta, estilo, tipografia e componentes",
        description:
          "Carrega uma imagem de referência e obtém uma análise local: paleta medida, estilo visual estimado, tipografias candidatas, materiais, efeitos, componentes equivalentes e sugestões de implementação.",
      };
}

const COPY = {
  pt: {
    back: "Voltar ao Design Explorer",
    kicker: "Design Explorer · referência",
    title: "Lê uma imagem de referência sem a enviar para lado nenhum.",
    lede:
      "Carrega uma imagem e vê a paleta medida, uma estimativa de estilo visual, tipografias semelhantes, materiais e efeitos do catálogo, componentes equivalentes e passos de implementação. Tudo corre no browser.",
    note:
      "As estimativas são calculadas a partir de cor e luminância. A ferramenta não afirma que tecnologia, biblioteca ou fonte foi usada na imagem; mostra candidatos reais do catálogo para validares.",
    gallery: "Ver galerias por plataforma",
    components: "Ver todos os componentes",
    privacy: "sem upload · processamento local",
  },
  en: {
    back: "Back to Design Explorer",
    kicker: "Design Explorer · reference",
    title: "Read a reference image without sending it anywhere.",
    lede:
      "Load an image and see the measured palette, a visual style estimate, similar typefaces, materials and effects from the catalogue, equivalent components and implementation steps. Everything runs in the browser.",
    note:
      "Estimates are calculated from colour and luminance. The tool does not claim which technology, library or font was used in the image; it shows real catalogue candidates for you to validate.",
    gallery: "See platform galleries",
    components: "See all components",
    privacy: "no upload · local processing",
  },
} as const;

export default async function ReferenceImagePage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <div>
      <div className="border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-8">
          <Link href="/design" className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg">
            <ArrowLeft size={12} aria-hidden="true" /> {copy.back}
          </Link>
          <p className="kicker mt-4">{copy.kicker}</p>
          <h1 className="display mt-2 max-w-[24ch] text-[calc(34px*var(--ts))] leading-[1.04] sm:text-[calc(46px*var(--ts))]">
            {copy.title}
          </h1>
          <p className="mt-3 max-w-[68ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.lede}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="accent">{copy.privacy}</Badge>
            <Link
              href="/design/platforms"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-[calc(11px*var(--ts))] text-fg-muted transition hover:border-accent hover:text-accent"
            >
              {copy.gallery} <ArrowUpRight size={11} aria-hidden="true" />
            </Link>
            <Link
              href="/design/components"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-[calc(11px*var(--ts))] text-fg-muted transition hover:border-accent hover:text-accent"
            >
              {copy.components} <ArrowUpRight size={11} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 py-8">
        <ReferenceAnalyzer />
        <p className="mt-5 flex items-start gap-2 rounded-lg border border-line bg-surface p-3 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
          <Info size={13} className="mt-0.5 shrink-0 text-fg-faint" aria-hidden="true" />
          <span>{copy.note}</span>
        </p>
      </div>
    </div>
  );
}
