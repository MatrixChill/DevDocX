import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, Boxes, Layers, ScrollText, Wand2 } from "lucide-react";
import { LibraryBrowser } from "@/components/library/library-browser";
import { ResourceMark } from "@/components/resource-mark";
import { brandForName } from "@/lib/brand";
import {
  LIBRARY_SOURCE_ALIASES,
  LIBRARY_SOURCES,
  librarySourceFor,
  librarySourceKey,
  librarySourceName,
  relatedLibrarySources,
} from "@/lib/library-sources";
import { LIBRARY_LICENSE_EN } from "@/lib/library-copy-en";
import { getServerLocale } from "@/lib/locale-server";
import "@/app/library/library.css";
import "@/app/styles/designlab.css";

type Params = Promise<{ source: string }>;

export function generateStaticParams() {
  const aliases = LIBRARY_SOURCE_ALIASES.filter((alias) => LIBRARY_SOURCES.some((source) => source.key === librarySourceKey(alias)));
  return [...LIBRARY_SOURCES.map((source) => ({ source: source.key })), ...aliases.map((alias) => ({ source: alias }))];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { source: key } = await params;
  const source = librarySourceFor(key);
  if (!source) return { title: "Library source" };
  const locale = await getServerLocale();
  const description = locale === "en" ? source.descriptionEn : source.descriptionPt;
  const name = librarySourceName(source, locale);
  return {
    title: name,
    description,
    alternates: { canonical: `/library/source/${source.key}` },
    openGraph: { title: `${name} · DevDocX`, description, type: "website" },
  };
}

export default async function LibrarySourcePage({ params }: { params: Params }) {
  const { source: key } = await params;
  const source = librarySourceFor(key);
  if (!source) notFound();
  const locale = await getServerLocale();
  const en = locale === "en";
  const name = librarySourceName(source, locale);
  const description = en ? source.descriptionEn : source.descriptionPt;
  const licenseNote = en ? source.licenseNoteEn : source.licenseNotePt;
  const related = relatedLibrarySources(source);
  const hasMark = Boolean(brandForName(source.name));
  const official = source.siteUrl.startsWith("http");
  const external = official ? source.siteUrl : `/library?q=${encodeURIComponent(name)}`;

  return (
    <main className="source-page">
      <header className="source-hero">
        <div className="source-hero__inner">
          <div className="source-hero__top">
            <Link href="/library" className="world-hero__back">
              <ArrowLeft size={13} /> {en ? "Universal library" : "Biblioteca universal"}
            </Link>
            <span className="world-hero__meta">
              <span>{en ? "Source page" : "Página de fonte"}</span>
              <span>{source.count} {en ? "catalogued" : "catalogados"}</span>
            </span>
          </div>

          <div className="source-hero__identity">
            <ResourceMark slug={`source-${source.key}`} name={source.name} size={64} priority />
            <div>
              <p className="world-hero__kicker">{en ? "Library and ecosystem" : "Biblioteca e ecossistema"}</p>
              <h1>{name}</h1>
              {!hasMark && (
                <p className="source-mark-note">
                  {en ? "No authorised official mark located; an identifying monogram is shown." : "Marca oficial autorizada não localizada; é mostrado um monograma identificativo."}
                </p>
              )}
            </div>
          </div>
          <p className="source-hero__description">{description}</p>

          <div className="source-hero__actions">
            <a href={external} target={official ? "_blank" : undefined} rel={official ? "noreferrer noopener" : undefined} className="library-cta">
              {official ? (en ? "Official site" : "Site oficial") : en ? "Open in library" : "Abrir na biblioteca"} <ArrowUpRight size={13} />
            </a>
            {source.docsUrl && (
              <a href={source.docsUrl} target="_blank" rel="noreferrer noopener" className="library-cta library-cta--ghost">
                <BookOpen size={13} /> {en ? "Documentation" : "Documentação"}
              </a>
            )}
            <Link href={`/prompts?q=${encodeURIComponent(name)}`} className="library-cta library-cta--ghost">
              <Wand2 size={13} /> {en ? "Related prompts" : "Prompts relacionados"}
            </Link>
          </div>

          <dl className="source-stats">
            <div>
              <dt><Boxes size={12} /> {en ? "Catalogued here" : "Catalogados aqui"}</dt>
              <dd>{source.count}</dd>
            </div>
            <div>
              <dt><Layers size={12} /> {en ? "Categories" : "Categorias"}</dt>
              <dd>{source.categories.length}</dd>
            </div>
            <div>
              <dt><ScrollText size={12} /> {en ? "Licence" : "Licença"}</dt>
              <dd className="is-text">{en ? LIBRARY_LICENSE_EN[source.license] ?? source.license : source.license}</dd>
            </div>
            <div>
              <dt>{en ? "Interactive / external" : "Interativos / externos"}</dt>
              <dd className="is-text">{source.previews.interactive} / {source.previews.external}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="source-body">
        <section className="source-note" aria-label={en ? "Coverage and licence" : "Cobertura e licença"}>
          <div>
            <h2>{en ? "What this page covers" : "O que esta página cobre"}</h2>
            <p>
              {en
                ? `This is the ${source.count}-item subset of ${name} that DevDocX has catalogued and checked. It is not the upstream library's full component list, and a missing component is not a claim that it does not exist.`
                : `Este é o subconjunto de ${source.count} ${source.count === 1 ? "entrada" : "entradas"} de ${name} que o DevDocX catalogou e verificou. Não é a lista integral de componentes da biblioteca original, e a ausência de um componente não significa que ele não exista.`}
            </p>
          </div>
          <div>
            <h2>{en ? "Licence and reuse" : "Licença e reutilização"}</h2>
            <p>{licenseNote}</p>
            {source.author && <p className="source-author">{en ? "Maintained by" : "Mantido por"} {source.author}</p>}
          </div>
        </section>

        <section className="source-compat" aria-label={en ? "Technologies" : "Tecnologias"}>
          <p className="kicker">{en ? "Compatibility declared by the entries" : "Compatibilidade declarada pelas entradas"}</p>
          <div>
            {source.technologies.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
          <p>
            {en
              ? "Technologies come from the catalogue fields, not from an inferred compatibility matrix."
              : "As tecnologias vêm dos campos do catálogo, não de uma matriz de compatibilidade inferida."}
          </p>
        </section>

        <section className="source-catalogue" aria-labelledby="source-catalogue-title">
          <div className="library-worlds-head">
            <div>
              <h2 id="source-catalogue-title" className="library-worlds-title">
                {en ? "Components and entries" : "Componentes e entradas"}
              </h2>
              <p className="library-worlds-hint">
                {en
                  ? "Search, filter and open a preview without leaving this source."
                  : "Pesquisa, filtra e abre um preview sem sair desta fonte."}
              </p>
            </div>
            <Link href={`/tutorials?q=${encodeURIComponent(name)}`} className="library-worlds-all">
              {en ? "Tutorials" : "Tutoriais"} <ArrowUpRight size={12} />
            </Link>
          </div>
          <LibraryBrowser items={source.items} />
        </section>

        {related.length > 0 && (
          <section className="source-related" aria-labelledby="source-related-title">
            <div className="library-worlds-head">
              <div>
                <h2 id="source-related-title" className="library-worlds-title">
                  {en ? "Other libraries and ecosystems" : "Outras bibliotecas e ecossistemas"}
                </h2>
                <p className="library-worlds-hint">
                  {en ? "Chosen for shared declared technologies." : "Escolhidas por tecnologias declaradas em comum."}
                </p>
              </div>
            </div>
            <div className="source-related__grid">
              {related.map((entry) => (
                <Link key={entry.key} href={`/library/source/${entry.key}`} className="source-related__card">
                  <ResourceMark slug={`source-${entry.key}`} name={entry.name} size={36} />
                  <span>
                    <strong>{librarySourceName(entry, locale)}</strong>
                    <small>{entry.count} {en ? (entry.count === 1 ? "entry" : "entries") : entry.count === 1 ? "entrada" : "entradas"} · {entry.technologies.slice(0, 3).join(" · ")}</small>
                  </span>
                  <ArrowUpRight size={13} />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
