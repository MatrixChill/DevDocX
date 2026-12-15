import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Layers } from "lucide-react";
import { ResourceMark } from "@/components/resource-mark";
import { LIBRARY_SOURCES, librarySourceName } from "@/lib/library-sources";
import { subcategoryLabel } from "@/lib/library";
import { LIBRARY_LICENSE_EN } from "@/lib/library-copy-en";
import { getServerLocale } from "@/lib/locale-server";
import "@/app/library/library.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: locale === "en" ? "Library sources" : "Fontes da biblioteca",
    description:
      locale === "en"
        ? "Every library and ecosystem with a dedicated page in DevDocX, including the number of catalogued entries and licences."
        : "Todas as bibliotecas e ecossistemas com página dedicada no DevDocX, incluindo o número de entradas catalogadas e as licenças.",
    alternates: { canonical: "/library/source" },
  };
}

export default async function LibrarySourcesPage() {
  const locale = await getServerLocale();
  const en = locale === "en";
  const total = LIBRARY_SOURCES.reduce((sum, source) => sum + source.count, 0);

  return (
    <main className="source-page">
      <header className="source-hero">
        <div className="source-hero__inner">
          <Link href="/library" className="world-hero__back">
            <ArrowLeft size={13} /> {en ? "Universal library" : "Biblioteca universal"}
          </Link>
          <h1 className="source-index-title">{en ? "Libraries and ecosystems" : "Bibliotecas e ecossistemas"}</h1>
          <p>
            {en
              ? `${total} catalogued entries across ${LIBRARY_SOURCES.length} sources. Each page states its licence, documentation and the subset actually covered; none claims the upstream library in full.`
              : `${total} entradas catalogadas em ${LIBRARY_SOURCES.length} fontes. Cada página declara a licença, a documentação e o subconjunto realmente coberto; nenhuma reivindica a biblioteca original por inteiro.`}
          </p>
          <dl className="source-stats">
            <div>
              <dt><Layers size={12} /> {en ? "Sources" : "Fontes"}</dt>
              <dd>{LIBRARY_SOURCES.length}</dd>
            </div>
            <div>
              <dt>{en ? "Catalogued entries" : "Entradas catalogadas"}</dt>
              <dd>{total}</dd>
            </div>
            <div>
              <dt>{en ? "With documentation" : "Com documentação"}</dt>
              <dd>{LIBRARY_SOURCES.filter((source) => source.docsUrl).length}</dd>
            </div>
            <div>
              <dt>{en ? "Preview modes" : "Modos de preview"}</dt>
              <dd>{new Set(LIBRARY_SOURCES.flatMap((source) => Object.entries(source.previews).filter(([, count]) => count > 0).map(([mode]) => mode))).size}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="source-body">
        <div className="source-index-grid">
          {LIBRARY_SOURCES.map((source) => (
            <Link key={source.key} href={`/library/source/${source.key}`} className="source-index-card">
              <ResourceMark slug={`source-${source.key}`} name={source.name} size={42} />
              <span className="source-index-card__copy">
                <strong>{librarySourceName(source, locale)}</strong>
                <small>{source.count} {en ? (source.count === 1 ? "entry" : "entries") : source.count === 1 ? "entrada" : "entradas"} · {en ? LIBRARY_LICENSE_EN[source.license] ?? source.license : source.license}</small>
                <em>{source.categories.slice(0, 4).map((category) => subcategoryLabel(category, locale)).join(" · ")}</em>
              </span>
              <ArrowUpRight size={14} />
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
