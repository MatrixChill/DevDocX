import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { TextureStudio } from "@/components/design/texture-studio";
import { TEXTURES, TEXTURE_BY_ID } from "@/lib/textures";
import { getServerLocale } from "@/lib/locale-server";
import { Badge } from "@/components/ui";
import "@/app/styles/texture-studio.css";

const COPY = {
  pt: {
    metadataTitle: "Texture Studio — superfícies procedurais com mapas reais",
    metadataDescription:
      "Treze superfícies originais — madeira, pedra, mármore, metal, betão, tecido, couro, areia, água, gelo e padrões futuristas — com mapas de cor, altura, normal e rugosidade, aplicadas a objetos 3D.",
    back: "Design Explorer",
    kicker: "Texture Studio",
    textures: "superfícies",
    maps: "mapas por superfície",
    families: "famílias",
    headingA: "Superfícies com",
    headingB: "mapas que existem.",
    intro:
      "Cada superfície é pintada no browser e dela derivam cor base, altura, normal e rugosidade. Vê os mapas em tamanho real, aplica-os a uma esfera, um plano ou um cubo, ajusta repetição, rotação, escala e luz, e leva a configuração.",
    noteTitle: "Procedural, não fotográfico",
    note:
      "Estas não são fotografias nem digitalizações de terceiros. São pinturas determinísticas originais do DevDocX; os mapas são derivados da mesma pintura. A galeria não descarrega ficheiros pesados: cada superfície é gerada quando a selecionas. Para scans reais com licença CC0, o Poly Haven e o ambientCG são as fontes indicadas; os ficheiros não são espelhados nesta página. O ambiente 3D é o RoomEnvironment do three.js, não um HDRI fotográfico.",
    related: "Continuar com",
    materials: "Material Studio",
    icons: "Icon Studio",
    effects: "Effect Atlas",
  },
  en: {
    metadataTitle: "Texture Studio — procedural surfaces with real maps",
    metadataDescription:
      "Thirteen original surfaces — wood, stone, marble, metal, concrete, fabric, leather, sand, water, ice and futuristic patterns — with base, height, normal and roughness maps applied to 3D objects.",
    back: "Design Explorer",
    kicker: "Texture Studio",
    textures: "surfaces",
    maps: "maps per surface",
    families: "families",
    headingA: "Surfaces with",
    headingB: "maps that exist.",
    intro:
      "Every surface is painted in the browser, and base colour, height, normal and roughness derive from it. See the maps at full size, apply them to a sphere, plane or cube, adjust tiling, rotation, scale and light, and take the configuration.",
    noteTitle: "Procedural, not photographic",
    note:
      "These are not photographs or third-party scans. They are original deterministic paints by DevDocX; the maps derive from the same paint. The gallery downloads no heavy file: each surface is generated when you select it. For real CC0 scans, Poly Haven and ambientCG are the named sources; their files are not mirrored on this page. The 3D environment is three.js RoomEnvironment, not a photographic HDRI.",
    related: "Continue with",
    materials: "Material Studio",
    icons: "Icon Studio",
    effects: "Effect Atlas",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.metadataTitle, description: copy.metadataDescription };
}

export default async function TexturesPage({
  searchParams,
}: {
  searchParams: Promise<{ texture?: string }>;
}) {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const params = await searchParams;
  const initial = params.texture && TEXTURE_BY_ID.has(params.texture) ? params.texture : undefined;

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
            <Badge tone="outline">{TEXTURES.length} {copy.textures}</Badge>
            <Badge tone="outline">4 {copy.maps}</Badge>
            <Badge tone="outline">13 {copy.families}</Badge>
          </div>
          <h1 className="display mt-3 max-w-[26ch] text-[calc(36px*var(--ts))] leading-[1.02] sm:text-[calc(50px*var(--ts))]">
            {copy.headingA} <span className="text-accent">{copy.headingB}</span>
          </h1>
          <p className="mt-3 max-w-[74ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-6">
        <TextureStudio initialId={initial} />

        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-surface p-4">
          <Info size={14} className="mt-0.5 shrink-0 text-fg-faint" />
          <div>
            <p className="text-[calc(12px*var(--ts))] font-semibold">{copy.noteTitle}</p>
            <p className="mt-1 max-w-[94ch] text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">{copy.note}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[calc(12px*var(--ts))]">
          <span className="kicker mr-1">{copy.related}</span>
          <Link href="/design/materials" className="rounded-full border border-line px-3 py-1 text-fg-muted hover:text-fg">
            {copy.materials}
          </Link>
          <Link href="/design/icons" className="rounded-full border border-line px-3 py-1 text-fg-muted hover:text-fg">
            {copy.icons}
          </Link>
          <Link href="/effects" className="rounded-full border border-line px-3 py-1 text-fg-muted hover:text-fg">
            {copy.effects}
          </Link>
        </div>
      </section>
    </div>
  );
}
