import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { ColorStudio } from "@/components/design/color-studio";
import { PALETTES, PALETTE_BY_ID, GRADIENT_PRESETS } from "@/lib/palettes";
import { getServerLocale } from "@/lib/locale-server";
import { Badge } from "@/components/ui";
import "@/app/styles/color-studio.css";

const COPY = {
  pt: {
    metadataTitle: "Color & Gradient Studio — paletas aplicadas e contraste medido",
    metadataDescription:
      "Oito paletas originais aplicadas a dashboards, landings, cartões, mobile, interfaces de IA, terminal e Liquid Glass, com edição de cores, contraste WCAG, gradientes e exportação CSS.",
    back: "Design Explorer",
    kicker: "Color & Gradient Studio",
    palettes: "paletas",
    gradients: "gradientes",
    themes: "dois temas",
    heading: "Cor aplicada, não uma fila de quadrados.",
    intro:
      "Cada paleta entra numa interface real de demonstração. Edita os tokens, compara tema claro e escuro, lê o contraste calculado, compõe um gradiente e leva o CSS e o prompt.",
    noteTitle: "O que é medido",
    note:
      "Os rácios usam a fórmula WCAG 2.x sobre os valores sRGB que estão no ecrã. Nenhum par é marcado como conforme por aparência. As paletas são originais do DevDocX; não representam marcas nem produtos de terceiros. Os presets ficam neste browser, no mesmo padrão do Signature Lab, e os favoritos usam o armazenamento central de Guardados.",
    type: "Tipografia relacionada",
    components: "Componentes",
  },
  en: {
    metadataTitle: "Color & Gradient Studio — applied palettes and measured contrast",
    metadataDescription:
      "Eight original palettes applied to dashboards, landings, cards, mobile, AI interfaces, terminal and Liquid Glass, with colour editing, WCAG contrast, gradients and CSS export.",
    back: "Design Explorer",
    kicker: "Color & Gradient Studio",
    palettes: "palettes",
    gradients: "gradients",
    themes: "two themes",
    heading: "Colour applied, not a row of squares.",
    intro:
      "Every palette enters a real demo interface. Edit the tokens, compare light and dark, read the calculated contrast, compose a gradient and take the CSS and the prompt.",
    noteTitle: "What is measured",
    note:
      "Ratios use the WCAG 2.x formula on the sRGB values shown on screen. No pair is marked as passing because it looks fine. The palettes are original to DevDocX; they represent no third-party brand or product. Presets stay in this browser, on the same pattern as Signature Lab, and favourites use the central Saved store.",
    type: "Related typography",
    components: "Components",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.metadataTitle, description: copy.metadataDescription };
}

export default async function ColorPage({
  searchParams,
}: {
  searchParams: Promise<{ palette?: string }>;
}) {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const { palette } = await searchParams;
  const initialPaletteId = palette && PALETTE_BY_ID.has(palette) ? palette : undefined;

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
            <Badge tone="outline">{PALETTES.length} {copy.palettes}</Badge>
            <Badge tone="outline">{GRADIENT_PRESETS.length} {copy.gradients}</Badge>
            <Badge tone="outline">{copy.themes}</Badge>
          </div>
          <h1 className="display mt-3 max-w-[26ch] text-[calc(36px*var(--ts))] leading-[1.02] sm:text-[calc(50px*var(--ts))]">
            {locale === "en" ? (
              <>
                Colour applied, not a <span className="text-accent">row of squares</span>.
              </>
            ) : (
              <>
                Cor aplicada, não uma <span className="text-accent">fila de quadrados</span>.
              </>
            )}
          </h1>
          <p className="mt-3 max-w-[70ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
            {copy.intro}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-6">
        <ColorStudio initialPaletteId={initialPaletteId} />
        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-surface p-4">
          <Info size={14} className="mt-0.5 shrink-0 text-fg-faint" />
          <div>
            <p className="text-[calc(12px*var(--ts))] font-semibold">{copy.noteTitle}</p>
            <p className="mt-1 max-w-[88ch] text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
              {copy.note}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
