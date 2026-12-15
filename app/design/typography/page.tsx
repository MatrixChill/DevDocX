import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Info } from "lucide-react";
import { TypographyStudio } from "@/components/design/typography-studio";
import { TYPEFACES, PAIRINGS, TYPEFACE_BY_ID } from "@/lib/typefaces";
import { getServerLocale } from "@/lib/locale-server";
import { Badge } from "@/components/ui";
import "@/app/styles/typography.css";

const COPY = {
  pt: {
    metadataTitle: "Typography Studio — 12 famílias reais com controlos",
    metadataDescription:
      "Experimenta doze famílias tipográficas reais servidas localmente: texto, tamanho, peso, espaçamento, eixos variáveis, comparação lado a lado, combinações e exportação CSS.",
    back: "Design Explorer",
    kicker: "Typography Studio",
    files: "16 ficheiros WOFF2",
    license: "SIL OFL 1.1",
    real: "ficheiros reais",
    noteTitle: "O que é verificado aqui",
    note:
      "Cada família é um ficheiro WOFF2 real, servido em /fonts e carregado pelo browser só quando é usado. Os eixos mostrados são os que o ficheiro expõe: a galeria não inventa pesos nem larguras. As licenças são OFL 1.1, que permite uso, incorporação e redistribuição com o aviso mantido; confirma sempre a versão no espécime oficial antes de publicar.",
    backLink: "Ver todos os componentes",
    pairs: (count: number) => `${count} combinações com razão declarada`,
  },
  en: {
    metadataTitle: "Typography Studio — 12 real families with controls",
    metadataDescription:
      "Try twelve real typefaces served locally: text, size, weight, tracking, variable axes, side-by-side comparison, pairings and CSS export.",
    back: "Design Explorer",
    kicker: "Typography Studio",
    files: "16 WOFF2 files",
    license: "SIL OFL 1.1",
    real: "real files",
    noteTitle: "What is verified here",
    note:
      "Every family is a real WOFF2 file served from /fonts and loaded by the browser only when used. The axes shown are the ones the file exposes: the gallery invents no weights or widths. The licences are OFL 1.1, which allows use, embedding and redistribution with the notice kept; always confirm the version on the official specimen before publishing.",
    backLink: "See all components",
    pairs: (count: number) => `${count} pairings with a stated reason`,
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.metadataTitle, description: copy.metadataDescription };
}

export default async function TypographyPage({
  searchParams,
}: {
  searchParams: Promise<{ font?: string }>;
}) {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const { font } = await searchParams;
  const initialFaceId = font && TYPEFACE_BY_ID.has(font) ? font : undefined;

  return (
    <div>
      <section data-route="design" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1240px] px-5 py-8">
          <Link
            href="/design"
            className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg"
          >
            <ArrowLeft size={12} /> {copy.back}
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone="accent">{copy.kicker}</Badge>
            <Badge tone="outline">{TYPEFACES.length} {locale === "en" ? "families" : "famílias"}</Badge>
            <Badge tone="outline">{copy.files}</Badge>
            <Badge tone="outline">{copy.license}</Badge>
          </div>
          <h1 className="display mt-3 max-w-[26ch] text-[calc(36px*var(--ts))] leading-[1.02] sm:text-[calc(50px*var(--ts))]">
            {locale === "en" ? (
              <>
                Real type, <span className="text-accent">live controls</span>, no screenshots.
              </>
            ) : (
              <>
                Tipografia real, <span className="text-accent">controlos ao vivo</span>, sem capturas.
              </>
            )}
          </h1>
          <p className="mt-3 max-w-[68ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
            {locale === "en"
              ? "Change the text, size, weight, tracking, line height, colour, alignment and the variation axes of each family. Compare two faces side by side, load a curated pairing, save it and take the CSS."
              : "Muda o texto, o tamanho, o peso, o espaçamento, a altura de linha, a cor, o alinhamento e os eixos variáveis de cada família. Compara duas famílias lado a lado, carrega uma combinação curada, guarda-a e leva o CSS."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[calc(11.5px*var(--ts))] text-fg-faint">
            <span className="inline-flex items-center gap-1">
              <Info size={12} /> {PAIRINGS.length} {locale === "en" ? "pairings" : "combinações"}
            </span>
            <Link href="/design/components" className="inline-flex items-center gap-1 text-accent hover:underline">
              {copy.backLink} <ArrowUpRight size={11} />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-6">
        <TypographyStudio initialFaceId={initialFaceId} />
        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-surface p-4">
          <Info size={14} className="mt-0.5 shrink-0 text-fg-faint" />
          <div>
            <p className="text-[calc(12px*var(--ts))] font-semibold">{copy.noteTitle}</p>
            <p className="mt-1 max-w-[86ch] text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
              {copy.note}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
