import type { Metadata } from "next";
import Link from "next/link";
import { Boxes } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import {
  LIBRARY_ITEMS,
  libraryPreviewModeLabel,
  nameFor,
  previewLabel,
  subcategoryFor,
  type LibraryItem,
} from "@/lib/library";
import { LibraryCardMedia } from "@/components/library/library-card-media";
import "../library.css";
// The cards run the real demonstrations; without their stylesheet a route shows
// an empty dark box instead of the demo (the 0.47 audit caught this here).
import "@/app/styles/designlab.css";

/**
 * A gallery of 3D entries, not a list of engines. It reuses the same records and
 * the same card media as the universal library, so a model is never duplicated
 * and its preview state stays identical.
 *
 * Engines (Three.js, Babylon, Blender) remain related resources and are reachable
 * through the search link at the bottom.
 */
const COPY = {
  pt: {
    kicker: "Galeria 3D",
    title: "Objetos, materiais e cenas reais.",
    intro:
      "Elementos 3D catalogados: orbs, vidro, metal, partículas, modelos, texturas e recursos. Cada cartão mostra o preview que existe — demonstração própria ou preview pendente. Os motores ficam nas recomendações, não ocupam a galeria.",
    all: "Tudo",
    empty: "Nenhum elemento corresponde a este grupo.",
    emptyHint: "Limpa o grupo ou pesquisa na biblioteca completa.",
    clear: "Ver tudo",
    engines: "Procurar motores e bibliotecas (Three.js, Babylon, Blender)",
    note: "As demonstrações 3D correm a pedido, uma de cada vez, e param com movimento reduzido. Nenhum modelo externo é carregado sem interação.",
    page: "Página",
    previous: "Anterior",
    next: "Seguinte",
  },
  en: {
    kicker: "3D gallery",
    title: "Objects, materials and real scenes.",
    intro:
      "Catalogued 3D entries: orbs, glass, metal, particles, models, textures and assets. Each card shows the preview that exists — our own demo or a pending preview. Engines stay in the recommendations, not in the gallery.",
    all: "All",
    empty: "No element matches this group.",
    emptyHint: "Clear the group or search the full library.",
    clear: "Show all",
    engines: "Search engines and libraries (Three.js, Babylon, Blender)",
    note: "3D demos run on request, one at a time, and stop under reduced motion. No external model loads without interaction.",
    page: "Page",
    previous: "Previous",
    next: "Next",
  },
} as const;

const PER_PAGE = 24;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "3D gallery" : "Galeria 3D",
    description: en
      ? "Orbs, glass, metal, particles, procedural geometry, models and textures with honest preview states."
      : "Orbs, vidro, metal, partículas, geometria procedural, modelos e texturas com estados de preview honestos.",
    alternates: { canonical: "/library/3d" },
  };
}

/** Curated spatial demos: each one renders geometry, material or depth. */
const THREE_D_DEMOS = new Set([
  "effect-orbs",
  "effect-depth-3d",
  "effect-shaders",
  "effect-liquid-glass",
  "effect-glass-cards",
  "effect-particle-sphere",
  "effect-holographic-card",
  "effect-liquid-metal",
  "effect-particles",
  "effect-refraction",
  // 0.33 — real WebGL objects built with three.js.
  "effect-crystal-lattice",
  "effect-ringed-planet",
  "effect-procedural-terrain",
  "effect-torus-knot",
]);

/** Asset families that are actually spatial. Fonts and palettes use the same
 * kind in the catalogue but have no geometry, so they stay out. */
const THREE_D_ASSET_FAMILIES = new Set([
  "models-textures",
  "hdr-models-textures",
  "models",
  "textures",
  "materials",
  "lighting",
  "geometry",
  "environments",
  "3d-assets",
]);

function in3d(item: LibraryItem): boolean {
  if (item.kind === "asset3d") return THREE_D_ASSET_FAMILIES.has(item.subcategory);
  return THREE_D_DEMOS.has(item.id);
}

type Params = { group?: string; page?: string };

export default async function ThreeDGallery({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;

  const pool = LIBRARY_ITEMS.filter(in3d);
  const groups = [...new Set(pool.map((item) => item.subcategory))].sort((a, b) => a.localeCompare(b, locale));
  const filtered = params.group ? pool.filter((item) => item.subcategory === params.group) : pool;
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(pages, Math.max(1, Number(params.page) || 1));
  const pageItems = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const hrefFor = (patch: { group?: string; page?: number }) => {
    const group = patch.group === undefined ? params.group : patch.group;
    const page = patch.page ?? 1;
    const search = new URLSearchParams();
    if (group) search.set("group", group);
    if (page > 1) search.set("page", String(page));
    const query = search.toString();
    return query ? `/library/3d?${query}` : "/library/3d";
  };

  return (
    <main className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><Boxes size={10} /> {copy.kicker}</span>
        <span className="badge">{pool.length} {en ? (pool.length === 1 ? "entry" : "entries") : pool.length === 1 ? "entrada" : "entradas"}</span>
        <span className="badge">{groups.length} {en ? "families" : "famílias"}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2rem,4.4vw,3.1rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[74ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        <Link href={hrefFor({ group: undefined })} className={`badge ${!params.group ? "badge--accent" : ""}`}>{copy.all}</Link>
        {groups.map((group) => (
          <Link key={group} href={hrefFor({ group })} className={`badge ${params.group === group ? "badge--accent" : ""}`}>
            {group}
          </Link>
        ))}
      </div>

      {pageItems.length === 0 ? (
        <section className="mt-8 rounded-xl border border-line bg-surface p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/library/3d" className="library-cta mt-4 inline-flex">{copy.clear}</Link>
        </section>
      ) : (
        <>
        <h2 className="sr-only">{en ? "3D entries" : "Entradas 3D"}</h2>
        <div className="library-grid mt-6">
          {pageItems.map((item) => (
            <article key={item.id} className="library-card library-card--asset3d">
              <Link href={`/library/item/${item.id}`} className="library-card__link">
                <div className="library-card__media">
                  <LibraryCardMedia item={item} locale={locale} />
                </div>
                <div className="library-card__body">
                  <div className="library-card__heading">
                    <div className="min-w-0">
                      <h3>{nameFor(item, locale)}</h3>
                      <p className="library-card__source-line">
                        {item.sourceName} <span aria-hidden="true">·</span> {subcategoryFor(item, locale)}
                      </p>
                    </div>
                  </div>
                  <p className="library-card__description">{en && item.descriptionEn ? item.descriptionEn : item.descriptionPt}</p>
                  <div className="library-card__footer">
                    <span className={`library-badge library-badge--${item.preview}`}>{previewLabel(item.preview, locale)}</span>
                    <span className="library-card__license">{item.license}</span>
                    <span className="library-card__external">{libraryPreviewModeLabel(item.preview, locale)}</span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
        </>
      )}

      {pages > 1 && (
        <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label={copy.page}>
          <Link
            href={hrefFor({ page: Math.max(1, current - 1) })}
            aria-disabled={current === 1}
            className={`inline-flex min-h-9 items-center rounded-full border border-line px-3 text-[11px] ${current === 1 ? "pointer-events-none opacity-40" : "hover:border-line-strong"}`}
          >
            {copy.previous}
          </Link>
          {Array.from({ length: pages }, (_, index) => index + 1).map((page) => (
            <Link
              key={page}
              href={hrefFor({ page })}
              aria-current={page === current ? "page" : undefined}
              className={`inline-flex min-h-9 min-w-9 items-center justify-center rounded-full border px-3 text-[11px] ${page === current ? "border-accent bg-accent/10 text-accent" : "border-line hover:border-line-strong"}`}
            >
              {page}
            </Link>
          ))}
          <Link
            href={hrefFor({ page: Math.min(pages, current + 1) })}
            aria-disabled={current === pages}
            className={`inline-flex min-h-9 items-center rounded-full border border-line px-3 text-[11px] ${current === pages ? "pointer-events-none opacity-40" : "hover:border-line-strong"}`}
          >
            {copy.next}
          </Link>
        </nav>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <Link href="/library?q=three.js" className="text-[12.5px] text-accent hover:underline">{copy.engines}</Link>
        <p className="max-w-[70ch] text-[12px] text-fg-faint">{copy.note}</p>
      </div>
    </main>
  );
}
