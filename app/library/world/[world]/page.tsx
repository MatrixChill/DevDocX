import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Compass, LayoutGrid, Sparkles } from "lucide-react";
import { LibraryBrowser } from "@/components/library/library-browser";
import {
  DEMO_PALETTE_BY_ID,
  LIBRARY_WORLDS,
  LIBRARY_WORLD_BY_ID,
  itemsForWorld,
} from "@/lib/library";
import "../../library.css";
import "../../demo-lab.css";
import "@/app/styles/designlab.css";

type Params = { params: Promise<{ world: string }> };

const SHORTCUTS: Record<string, { pt: string; en: string; href: string }[]> = {
  interfaces: [
    { pt: "Design Explorer", en: "Design Explorer", href: "/design/components" },
    { pt: "Estilos visuais", en: "Visual styles", href: "/design" },
    { pt: "Receitas", en: "Recipes", href: "/design/recipes" },
  ],
  effects: [
    { pt: "Effect Atlas", en: "Effect Atlas", href: "/effects" },
    { pt: "Motion Playground", en: "Motion Playground", href: "/effects/playground" },
    { pt: "Receitas de design", en: "Design recipes", href: "/design/recipes" },
  ],
  glass: [
    { pt: "Glass Lab", en: "Glass Lab", href: "/lab/glass" },
    { pt: "Estilo Liquid Glass", en: "Liquid Glass style", href: "/design/liquid-glass" },
    { pt: "Laboratório", en: "Laboratory", href: "/lab" },
  ],
  orbits: [
    { pt: "Design espacial", en: "Spatial design", href: "/design/spatial" },
    { pt: "Laboratório", en: "Laboratory", href: "/lab" },
    { pt: "Assets 3D", en: "3D assets", href: "/library?kind=asset3d" },
  ],
  motion: [
    { pt: "Video Playground", en: "Video Playground", href: "/video" },
    { pt: "Motion Playground", en: "Motion Playground", href: "/effects/playground" },
    { pt: "Prompts de vídeo", en: "Video prompts", href: "/prompts?category=video" },
  ],
  inspiration: [
    { pt: "Design Explorer", en: "Design Explorer", href: "/design" },
    { pt: "Packs", en: "Packs", href: "/packs" },
    { pt: "Guardados", en: "Saved", href: "/favorites" },
  ],
};

const COPY = {
  pt: {
    back: "Biblioteca",
    kicker: "Área da biblioteca",
    resources: "recursos",
    interactive: "com demonstração local",
    external: "fontes externas",
    gateways: "Continua por aqui",
    shortcuts: "Atalhos desta área",
    browse: "Explorar a área",
    all: "Ver todas as áreas",
  },
  en: {
    back: "Library",
    kicker: "Library area",
    resources: "resources",
    interactive: "with a local demo",
    external: "external sources",
    gateways: "Continue from here",
    shortcuts: "Shortcuts in this area",
    browse: "Explore this area",
    all: "See all areas",
  },
} as const;

async function localeFromCookie() {
  return (await cookies()).get("ddx-locale")?.value === "en" ? ("en" as const) : ("pt" as const);
}

export function generateStaticParams() {
  return LIBRARY_WORLDS.map((world) => ({ world: world.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { world: id } = await params;
  const world = LIBRARY_WORLD_BY_ID.get(id);
  if (!world) return { title: "Library area not found" };
  const locale = await localeFromCookie();
  const title = locale === "en" ? world.titleEn : world.titlePt;
  const description = locale === "en" ? world.introEn : world.introPt;
  return {
    title,
    description,
    alternates: { canonical: `/library/world/${world.id}` },
    openGraph: { title: `${title} · DevDocX`, description, type: "website" },
  };
}

export default async function LibraryWorldPage({ params }: Params) {
  const { world: id } = await params;
  const world = LIBRARY_WORLD_BY_ID.get(id);
  if (!world) notFound();

  const locale = await localeFromCookie();
  const copy = COPY[locale];
  const palette = DEMO_PALETTE_BY_ID.get(world.palette)!;
  const items = itemsForWorld(world);
  const interactive = items.filter((item) => item.preview === "interactive").length;
  const external = items.filter((item) => item.preview === "external").length;
  const shortcuts = SHORTCUTS[world.id] ?? [];
  const tagFilters = world.filter?.tags;

  return (
    <main className="world-page" style={{ ["--world-accent" as string]: palette.accent }}>
      <header className="world-hero">
        <div className="world-hero__inner">
          <div className="world-hero__top">
            <Link href="/library" className="world-hero__back">
              <ArrowLeft size={14} /> {copy.back}
            </Link>
            <Link href="/library" className="world-hero__back">
              {copy.all} <Compass size={13} />
            </Link>
          </div>
          <p className="world-hero__kicker">
            <span aria-hidden="true">{world.glyph}</span> {copy.kicker}
          </p>
          <h1>{locale === "en" ? world.titleEn : world.titlePt}</h1>
          <p>{locale === "en" ? world.introEn : world.introPt}</p>
          <div className="world-hero__meta">
            <span>{items.length} {copy.resources}</span>
            {interactive > 0 && <span>{interactive} {copy.interactive}</span>}
            {external > 0 && <span>{external} {copy.external}</span>}
            {tagFilters && <span>{tagFilters.slice(0, 3).join(" · ")}</span>}
          </div>
        </div>
      </header>

      <div className="world-body">
        {world.gateway ? (
          <section aria-labelledby="world-gateways">
            <h2 id="world-gateways" className="world-shelf" style={{ marginTop: 0, fontSize: "calc(16px * var(--ts))" }}>
              {copy.gateways}
            </h2>
            <div className="world-gateways">
              {world.gateway.map((entry) => (
                <Link key={entry.href} href={entry.href} className="world-gateway">
                  <strong>{locale === "en" ? entry.labelEn : entry.labelPt}</strong>
                  <span>{locale === "en" ? entry.hintEn : entry.hintPt}</span>
                  <em>
                    {locale === "en" ? "Open" : "Abrir"} <ArrowUpRight size={11} />
                  </em>
                </Link>
              ))}
            </div>
          </section>
        ) : (
          <>
            <div id="world-browse" className="world-shelf" style={{ marginTop: 0 }}>
              <h2 className="flex items-center gap-2">
                <LayoutGrid size={14} /> {copy.browse}
              </h2>
            </div>
            <LibraryBrowser
              items={items}
              initialKind={world.filter?.kinds?.length === 1 ? world.filter.kinds[0]! : "all"}
              lockKind={Boolean(world.filter?.kinds?.length === 1)}
            />
          </>
        )}

        {shortcuts.length > 0 && (
          <section className="world-shelf" aria-labelledby="world-shortcuts">
            <h2 id="world-shortcuts" className="flex items-center gap-2">
              <Sparkles size={14} /> {copy.shortcuts}
            </h2>
            <div className="world-shelf__grid">
              {shortcuts.map((entry) => (
                <Link key={entry.href} href={entry.href} className="world-shelf__item">
                  <span>{locale === "en" ? entry.en : entry.pt}</span>
                  <ArrowUpRight size={12} />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
