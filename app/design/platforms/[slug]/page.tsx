// i18n-coverage: reviewed — every visible string has a PT/EN COPY entry.
import type { Metadata } from "next";
import "@/app/styles/designlab.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Info } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import {
  PLATFORM_GALLERIES,
  PLATFORM_GALLERY_BY_SLUG,
} from "@/lib/platform-galleries";
import { PlatformGalleryView } from "@/components/design/platform-gallery";
import { Badge } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return PLATFORM_GALLERIES.map((gallery) => ({ slug: gallery.slug }));
}

const COPY = {
  pt: {
    notFound: "Galeria não encontrada",
    all: "Todas as galerias",
    backDesign: "Design Explorer",
    dossier: "Abrir dossiê da plataforma",
    source: "Ver fonte oficial",
    howTitle: "Como usar esta galeria",
    steps: [
      "Escolhe uma categoria ou procura pelo nome.",
      "Seleciona um item para ver a demonstração ao vivo.",
      "Personaliza a cor, a velocidade e a densidade.",
      "Guarda no browser e revê a implementação antes de integrar.",
    ],
    license: "Licença",
    demoNote:
      "As demonstrações são do DevDocX; o componente, os nomes e a marca pertencem à plataforma de origem. Confirma a versão e a licença antes de integrar.",
    items: "itens",
    categories: "categorias",
    local: "personalização e guardados neste browser",
  },
  en: {
    notFound: "Gallery not found",
    all: "All galleries",
    backDesign: "Design Explorer",
    dossier: "Open platform dossier",
    source: "View official source",
    howTitle: "How to use this gallery",
    steps: [
      "Pick a category or search by name.",
      "Select an item to see the live demo.",
      "Customise colour, speed and density.",
      "Save it in the browser and review the implementation before integrating.",
    ],
    license: "Licence",
    demoNote:
      "Demos belong to DevDocX; the component, names and brand belong to the original platform. Confirm the version and licence before integrating.",
    items: "items",
    categories: "categories",
    local: "customisation and saved items in this browser",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const gallery = PLATFORM_GALLERY_BY_SLUG.get(slug);
  const locale = await getServerLocale();
  if (!gallery) return { title: COPY[locale].notFound };
  return {
    title: `${gallery.name} — ${locale === "en" ? "gallery" : "galeria"} · DevDocX`,
    description: locale === "en" ? gallery.tagline.en : gallery.tagline.pt,
  };
}

export default async function PlatformGalleryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const gallery = PLATFORM_GALLERY_BY_SLUG.get(slug);
  if (!gallery) notFound();
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const en = locale === "en";

  return (
    <div>
      <div className="border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1280px] px-5 py-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[calc(12px*var(--ts))]">
            <Link href="/design/platforms" className="inline-flex items-center gap-1.5 text-fg-faint hover:text-fg">
              <ArrowLeft size={12} aria-hidden="true" /> {copy.all}
            </Link>
            <Link href="/design" className="text-fg-faint hover:text-fg">
              {copy.backDesign}
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="kicker">{en ? "Platform gallery" : "Galeria da plataforma"}</p>
              <h1 className="display mt-2 text-[calc(34px*var(--ts))] leading-none sm:text-[calc(46px*var(--ts))]">
                {gallery.name}
              </h1>
              <p className="mt-3 max-w-[64ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
                {en ? gallery.tagline.en : gallery.tagline.pt}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone="accent">{gallery.items.length} {copy.items}</Badge>
                <Badge tone="outline">{gallery.categories.length} {copy.categories}</Badge>
                <Badge tone={gallery.license === "MIT" ? "ok" : "copper"}>{copy.license}: {gallery.license}</Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/resources/${gallery.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[calc(12px*var(--ts))] font-medium text-fg transition hover:border-accent hover:text-accent"
              >
                {copy.dossier} <ArrowUpRight size={12} aria-hidden="true" />
              </Link>
              <a
                href={gallery.sourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[calc(12px*var(--ts))] font-medium text-fg-muted transition hover:border-line-strong hover:text-fg"
              >
                {copy.source} <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            </div>
          </div>

          <ol className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[calc(11px*var(--ts))] text-fg-faint">
            {copy.steps.map((step, index) => (
              <li key={step} className="flex items-center gap-1.5">
                <span className="inline-grid h-4 w-4 place-items-center rounded-full border border-line font-mono text-[calc(9px*var(--ts))] text-accent">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-6">
        <PlatformGalleryView gallery={gallery} />

        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-line bg-surface p-3 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
          <Info size={13} className="mt-0.5 shrink-0 text-fg-faint" aria-hidden="true" />
          <div>
            <p>{copy.demoNote}</p>
            <p className="mt-1 font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
              {copy.local}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
