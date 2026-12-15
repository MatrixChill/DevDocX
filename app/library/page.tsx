import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Boxes, Clapperboard, Compass, MousePointerClick, ShieldCheck, Sparkles } from "lucide-react";
import { LibraryBrowser } from "@/components/library/library-browser";
import { ResourceMark } from "@/components/resource-mark";
import { DEMO_PALETTE_BY_ID, LIBRARY_ITEMS, LIBRARY_WORLDS, itemsForWorld } from "@/lib/library";
import { LIBRARY_SOURCES, librarySourceName } from "@/lib/library-sources";
import { LIBRARY_LICENSE_EN } from "@/lib/library-copy-en";
import "./library.css";
import "@/app/styles/designlab.css";

const COPY = {
  pt: {
    kicker: "Biblioteca universal",
    title: "Tudo o que podes experimentar.",
    intro:
      "Componentes, efeitos, vídeo, inspiração e recursos 3D com a origem, a licença e a modalidade de pré-visualização à vista. Guarda, compara e leva para um projeto.",
    interactive: "demonstrações interativas",
    external: "fontes externas verificadas",
    free: "recursos gratuitos ou com plano gratuito",
    areas: "áreas de descoberta",
    note: "As fichas distinguem demonstração própria, autorizada, audiovisual e externa. Não apresentamos uma imagem como demo interativa.",
    saved: "Ver guardados",
    inspiration: "Coleções de inspiração",
    effects: "Abrir Effect Atlas",
    worlds: "Áreas da biblioteca",
    worldsHint: "Cada área tem a sua galeria, os seus filtros e a sua paleta.",
    resources: "recursos",
    security: "Segurança e investigação",
    securityHint: "O catálogo alimenta também o hub de cibersegurança, os laboratórios e a biblioteca de conhecimento aberto.",
    securityHub: "Cybersecurity Hub",
    securityLab: "Security Lab",
    securityResearch: "Investigação digital",
    securityKnowledge: "Conhecimento gratuito",
    securityHubHint: "20 áreas · 12 percursos",
    securityLabHint: "13 laboratórios locais",
    securityResearchHint: "Arquivos · formatos · direitos",
    securityKnowledgeHint: "Livros · cursos · artigos",
  },
  en: {
    kicker: "Universal library",
    title: "Everything you can try.",
    intro:
      "Components, effects, video, inspiration and 3D resources with their source, licence and preview mode in plain sight. Save, compare and take them into a project.",
    interactive: "interactive demos",
    external: "verified external sources",
    free: "free or free-tier resources",
    areas: "discovery areas",
    note: "Detail pages separate our own demo, an authorised demo, an audiovisual preview and an external source. We never present an image as an interactive demo.",
    saved: "View saved",
    inspiration: "Inspiration collections",
    effects: "Open Effect Atlas",
    worlds: "Library areas",
    worldsHint: "Each area has its own gallery, filters and palette.",
    resources: "resources",
    security: "Security and research",
    securityHint: "The catalogue also powers the cybersecurity hub, the labs and the open knowledge library.",
    securityHub: "Cybersecurity Hub",
    securityLab: "Security Lab",
    securityResearch: "Digital research",
    securityKnowledge: "Free knowledge",
    securityHubHint: "20 areas · 12 trails",
    securityLabHint: "13 local labs",
    securityResearchHint: "Archives · formats · rights",
    securityKnowledgeHint: "Books · courses · papers",
  },
} as const;

async function localeFromCookie() {
  const value = (await cookies()).get("ddx-locale")?.value;
  return value === "en" ? "en" : "pt";
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await localeFromCookie();
  const title = locale === "en" ? "Universal creative library" : "Biblioteca universal criativa";
  const description =
    locale === "en"
      ? "Discover components, effects, video, 3D and design inspiration with source, licence and honest preview modes."
      : "Descobre componentes, efeitos, vídeo, 3D e inspiração de design com origem, licença e modalidades de pré-visualização honestas.";
  return {
    title,
    description,
    alternates: { canonical: "/library" },
    openGraph: { title: `${title} · DevDocX`, description, type: "website" },
  };
}

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ q?: string; kind?: string; sub?: string }> }) {
  const locale = await localeFromCookie();
  const params = await searchParams;
  const initialSub = LIBRARY_ITEMS.some((item) => item.subcategory === params.sub) ? params.sub! : "all";
  const initialQuery = params.q?.slice(0, 160) ?? "";
  const initialKind = ["component", "effect", "video", "inspiration", "asset3d"].includes(params.kind ?? "")
    ? (params.kind as "component" | "effect" | "video" | "inspiration" | "asset3d")
    : "all";
  const copy = COPY[locale];
  const interactive = LIBRARY_ITEMS.filter((item) => item.preview === "interactive").length;
  const external = LIBRARY_ITEMS.filter((item) => item.preview === "external").length;
  const free = LIBRARY_ITEMS.filter((item) => item.pricing === "free" || item.pricing === "freemium").length;
  const areas = new Set(LIBRARY_ITEMS.map((item) => item.area)).size;

  return (
    <main className="library-page">
      <header className="library-hero">
        <div className="library-hero__grid" aria-hidden="true" />
        <div className="library-hero__inner">
          <div>
            <p className="kicker">{copy.kicker}</p>
            <h1>{copy.title}</h1>
            <p className="library-hero__intro">{copy.intro}</p>
            <div className="library-hero__actions">
              <Link href="/favorites" className="library-cta">
                {copy.saved} <ArrowRight size={14} />
              </Link>
              <Link href="/library/inspiration" className="library-cta library-cta--ghost">
                {copy.inspiration} <Compass size={14} />
              </Link>
              <Link href="/effects" className="library-cta library-cta--ghost">
                {copy.effects} <Sparkles size={14} />
              </Link>
              <Link href="/library/coverage" className="library-cta library-cta--ghost">
                {locale === "en" ? "Coverage" : "Cobertura"} <ShieldCheck size={14} />
              </Link>
            </div>
          </div>
          <dl className="library-stats">
            <div>
              <dt><MousePointerClick size={14} /> {copy.interactive}</dt>
              <dd>{interactive}</dd>
            </div>
            <div>
              <dt><Compass size={14} /> {copy.external}</dt>
              <dd>{external}</dd>
            </div>
            <div>
              <dt><Boxes size={14} /> {copy.free}</dt>
              <dd>{free}</dd>
            </div>
            <div>
              <dt><Clapperboard size={14} /> {copy.areas}</dt>
              <dd>{areas}</dd>
            </div>
          </dl>
        </div>
        <p className="library-hero__note">{copy.note}</p>
      </header>

      <div className="library-page__body">
        <section className="library-worlds-section" aria-labelledby="library-worlds-title">
          <div className="library-worlds-head">
            <div>
              <h2 id="library-worlds-title" className="library-worlds-title">{copy.worlds}</h2>
              <p className="library-worlds-hint">{copy.worldsHint}</p>
            </div>
            <Link href="/library/world/prompts" className="library-worlds-all">
              {locale === "en" ? "Browse by area" : "Explorar por área"} <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="library-worlds">
            {LIBRARY_WORLDS.map((world) => {
              const count = world.gateway ? null : itemsForWorld(world).length;
              const accent = DEMO_PALETTE_BY_ID.get(world.palette)!;
              return (
                <Link
                  key={world.id}
                  href={world.href}
                  className="library-world"
                  style={{ ["--world-accent" as string]: accent.accent }}
                >
                  <span className="library-world__glyph" aria-hidden="true">{world.glyph}</span>
                  <span className="library-world__title">{locale === "en" ? world.titleEn : world.titlePt}</span>
                  <span className="library-world__intro">{locale === "en" ? world.introEn : world.introPt}</span>
                  <span className="library-world__count">
                    <strong>{count === null ? (locale === "en" ? "Open" : "Abrir") : `${count} ${copy.resources}`}</strong>
                    <ArrowUpRight size={12} />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="library-worlds-section" aria-labelledby="library-sources-title">
          <div className="library-worlds-head">
            <div>
              <h2 id="library-sources-title" className="library-worlds-title">
                {locale === "en" ? "Libraries and ecosystems" : "Bibliotecas e ecossistemas"}
              </h2>
              <p className="library-worlds-hint">
                {locale === "en"
                  ? "Open a source and explore its catalogued components, licence and documentation."
                  : "Abre uma fonte e explora os componentes catalogados, a licença e a documentação."}
              </p>
            </div>
            <Link href="/library/source" className="library-worlds-all">
              {locale === "en" ? "All sources" : "Todas as fontes"} <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="library-sources">
            {LIBRARY_SOURCES.map((source) => (
              <Link key={source.key} href={`/library/source/${source.key}`} className="library-source">
                <ResourceMark slug={`source-${source.key}`} name={source.name} size={34} />
                <span className="library-source__copy">
                  <strong>{librarySourceName(source, locale)}</strong>
                  <small>
                    {source.count} {locale === "en" ? (source.count === 1 ? "entry" : "entries") : source.count === 1 ? "entrada" : "entradas"} · {locale === "en" ? LIBRARY_LICENSE_EN[source.license] ?? source.license : source.license}
                  </small>
                </span>
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </section>
        <section className="library-worlds-section" aria-labelledby="library-security-title">
          <div className="library-worlds-head">
            <div>
              <h2 id="library-security-title" className="library-worlds-title">{copy.security}</h2>
              <p className="library-worlds-hint">{copy.securityHint}</p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/security", label: copy.securityHub, hint: copy.securityHubHint },
              { href: "/security/lab", label: copy.securityLab, hint: copy.securityLabHint },
              { href: "/security/research", label: copy.securityResearch, hint: copy.securityResearchHint },
              { href: "/security/knowledge", label: copy.securityKnowledge, hint: copy.securityKnowledgeHint },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="library-world">
                <span className="library-world__title">{item.label}</span>
                <span className="library-world__intro">{item.hint}</span>
                <span className="library-world__count"><strong>{locale === "en" ? "Open" : "Abrir"}</strong> <ArrowUpRight size={12} /></span>
              </Link>
            ))}
          </div>
        </section>
        <LibraryBrowser items={LIBRARY_ITEMS} initialQuery={initialQuery} initialKind={initialKind} initialSub={initialSub} />
      </div>
    </main>
  );
}
