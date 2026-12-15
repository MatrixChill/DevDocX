import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { MaterialStudio } from "@/components/design/material-studio";
import { MATERIALS, MATERIAL_BY_ID } from "@/lib/materials";
import { getServerLocale } from "@/lib/locale-server";
import { Badge } from "@/components/ui";
import "@/app/styles/material-studio.css";

const COPY = {
  pt: {
    metadataTitle: "Material Studio — 18 materiais PBR com parâmetros reais",
    metadataDescription:
      "Laboratório de materiais com vidro, metal, cristal, cerâmica, madeira, tecido, holográfico e emissivo. Controlos reais, miniaturas renderizadas, presets, comparação e exportação.",
    back: "Design Explorer",
    kicker: "Material Studio",
    materials: "materiais",
    geometries: "objetos",
    headingA: "Matéria com",
    headingB: "parâmetros reais.",
    intro:
      "Dezoito materiais construídos com MeshPhysicalMaterial e renderizados no mesmo motor three.js do DevDocX. Muda cor, rugosidade, metalicidade, transmissão, IOR, espessura, clearcoat, emissão, luzes, rotação e zoom. Cada controlo existe porque o material o usa.",
    noteTitle: "O que é real",
    note:
      "O objeto é geometria three.js e o material é um MeshPhysicalMaterial com os valores que vês nos controlos. O ambiente é o RoomEnvironment do three.js; não é um HDRI fotográfico. As texturas de madeira, mármore e metal escovado são padrões procedurais gerados no browser. As miniaturas são renderizações do mesmo material, produzidas uma vez na tua máquina. Não há modelos nem imagens de terceiros nesta página.",
    related: "Continuar com",
    textures: "Texture Studio",
    icons: "Icon Studio",
    effects: "Effect Atlas",
  },
  en: {
    metadataTitle: "Material Studio — 18 PBR materials with real parameters",
    metadataDescription:
      "A material laboratory with glass, metal, crystal, ceramic, wood, fabric, holographic and emissive surfaces. Real controls, rendered thumbnails, presets, comparison and export.",
    back: "Design Explorer",
    kicker: "Material Studio",
    materials: "materials",
    geometries: "objects",
    headingA: "Matter with",
    headingB: "real parameters.",
    intro:
      "Eighteen materials built with MeshPhysicalMaterial and rendered by DevDocX's existing three.js engine. Change colour, roughness, metalness, transmission, IOR, thickness, clearcoat, emission, lights, rotation and zoom. Every control exists because the material uses it.",
    noteTitle: "What is real",
    note:
      "The object is three.js geometry and the material is a MeshPhysicalMaterial with the values shown in the controls. The environment is three.js RoomEnvironment; it is not a photographic HDRI. Wood, marble and brushed-metal textures are procedural patterns generated in the browser. Thumbnails are renders of the same material, produced once on your machine. No third-party model or image is used on this page.",
    related: "Continue with",
    textures: "Texture Studio",
    icons: "Icon Studio",
    effects: "Effect Atlas",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.metadataTitle, description: copy.metadataDescription };
}

export default async function MaterialsPage({
  searchParams,
}: {
  searchParams: Promise<{ material?: string }>;
}) {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const params = await searchParams;
  const initial = params.material && MATERIAL_BY_ID.has(params.material) ? params.material : undefined;
  const initialMaterial = (initial ? MATERIAL_BY_ID.get(initial) : undefined) ?? MATERIALS[0]!;

  return (
    <div>
      <link rel="preload" as="image" type="image/webp" href={`/materials/posters/${initialMaterial.id}.webp`} fetchPriority="high" />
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
            <Badge tone="outline">{MATERIALS.length} {copy.materials}</Badge>
            <Badge tone="outline">6 {copy.geometries}</Badge>
          </div>
          <h1 className="display mt-3 max-w-[26ch] text-[calc(36px*var(--ts))] leading-[1.02] sm:text-[calc(50px*var(--ts))]">
            {copy.headingA} <span className="text-accent">{copy.headingB}</span>
          </h1>
          <p className="mt-3 max-w-[74ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
            {copy.intro}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-6">
        <MaterialStudio initialId={initial} />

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
          <Link href="/design/textures" className="rounded-full border border-line px-3 py-1 text-fg-muted hover:text-fg">
            {copy.textures}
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
