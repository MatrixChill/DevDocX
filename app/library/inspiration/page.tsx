import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bookmark, Compass, Layers, ListChecks, Sparkles } from "lucide-react";
import { SavedButton } from "@/components/saved-button";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";
import { PROMPT_BY_SLUG } from "@/lib/prompts";
import { PROMPT_EN } from "@/lib/prompts-en";
import { INSPIRATION_COLLECTIONS } from "@/lib/inspiration-collections";
import { INSPIRATION_PICKS_EN } from "@/lib/inspiration-collections-en";
import { ReferenceGallery } from "@/components/library/reference-gallery";
import { LIBRARY_ITEMS } from "@/lib/library";
import type { SavedRef } from "@/lib/saved";
import "../library.css";
import "@/app/styles/designlab.css";
import "./inspiration.css";

const ITEMS = new Map(LIBRARY_ITEMS.map((item) => [item.id, item]));

const KIND_LABEL = {
  component: { pt: "Componente", en: "Component" },
  effect: { pt: "Efeito", en: "Effect" },
  video: { pt: "Vídeo", en: "Video" },
  inspiration: { pt: "Fonte", en: "Source" },
  asset3d: { pt: "3D", en: "3D" },
} as const;

const COPY = {
  pt: {
    metadataTitle: "Inspiração com critério",
    metadataDescription:
      "Catorze coleções editoriais de inspiração — portfólios, landing pages, dashboards, mobile, IA, e-commerce, editorial, Liquid Glass, 3D, motion e vídeo — com o que observar e o que evitar em cada referência.",
    kicker: "Biblioteca · Inspiração",
    title: "Referências com uma razão para abrir.",
    accent: "uma razão",
    intro:
      "Não é uma lista de links. Cada coleção declara a pergunta de design que ajuda a responder, o que vale a pena estudar numa referência e o que não deves copiar. Guarda uma referência, abre a ficha para escrever notas e liga-a aos efeitos e prompts que a tornam executável.",
    nav: "Índice das coleções",
    collections: "coleções",
    references: "referências",
    thesis: "A tese",
    avoid: "O que evitar",
    study: "O que observar",
    effects: "Técnicas relacionadas",
    prompt: "Prompt para executar",
    open: "Abrir ficha e notas",
    openDemo: "Abrir demonstração",
    back: "Voltar à biblioteca",
    saveHint: "Guardar não sai desta página; os filtros e a posição de scroll ficam intactos.",
    footnote:
      "As referências externas continuam alojadas nos autores. O DevDocX não copia pré-visualizações nem apresenta uma imagem como demonstração interativa; a modalidade de pré-visualização está em cada ficha.",
  },
  en: {
    metadataTitle: "Inspiration with a criterion",
    metadataDescription:
      "Fourteen editorial inspiration collections — portfolios, landing pages, dashboards, mobile, AI, e-commerce, editorial, Liquid Glass, 3D, motion and video — with what to study and what to avoid in each reference.",
    kicker: "Library · Inspiration",
    title: "References with a reason to open them.",
    accent: "a reason",
    intro:
      "This is not a list of links. Every collection states the design question it helps answer, what is worth studying in a reference and what not to copy. Save a reference, open its record to write notes, and connect it to the effects and prompts that make it executable.",
    nav: "Collection index",
    collections: "collections",
    references: "references",
    thesis: "The thesis",
    avoid: "What to avoid",
    study: "What to observe",
    effects: "Related techniques",
    prompt: "Prompt to execute",
    open: "Open record and notes",
    openDemo: "Open demo",
    back: "Back to the library",
    saveHint: "Saving never leaves this page; filters and scroll position stay intact.",
    footnote:
      "External references remain hosted by their authors. DevDocX does not copy previews or present an image as an interactive demo; each record states its preview mode.",
  },
} as const;

async function localeFromCookie() {
  const value = (await cookies()).get("ddx-locale")?.value;
  return value === "en" ? "en" : "pt";
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await localeFromCookie();
  const copy = COPY[locale];
  return {
    title: copy.metadataTitle,
    description: copy.metadataDescription,
    alternates: { canonical: "/library/inspiration" },
  };
}

export default async function InspirationPage() {
  const locale = await localeFromCookie();
  const copy = COPY[locale];
  const total = INSPIRATION_COLLECTIONS.reduce((sum, collection) => sum + collection.picks.length, 0);

  return (
    <main className="inspiration-page">
      <header className="inspiration-hero">
        <div className="inspiration-hero__grid" aria-hidden="true" />
        <div className="inspiration-hero__inner">
          <p className="kicker">{copy.kicker}</p>
          <h1>
            {copy.title.split(copy.accent).map((part, index, parts) => (
              <span key={`${part}-${index}`}>
                {part}
                {index < parts.length - 1 && <em>{copy.accent}</em>}
              </span>
            ))}
          </h1>
          <p className="inspiration-hero__intro">{copy.intro}</p>
          <div className="inspiration-hero__actions">
            <Link href="/library" className="inspiration-cta">
              {copy.back} <ArrowRight size={14} />
            </Link>
            <Link href="/collections" className="inspiration-cta inspiration-cta--ghost">
              <Layers size={14} /> {locale === "en" ? "Editorial selections" : "Seleções editoriais"}
            </Link>
          </div>
          <dl className="inspiration-stats">
            <div>
              <dt><Compass size={13} /> {copy.collections}</dt>
              <dd>{INSPIRATION_COLLECTIONS.length}</dd>
            </div>
            <div>
              <dt><Bookmark size={13} /> {copy.references}</dt>
              <dd>{total}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="inspiration-body">
        <ReferenceGallery items={LIBRARY_ITEMS.filter((item) => item.kind === "inspiration")} />

        <nav aria-label={copy.nav} className="inspiration-index">
          {INSPIRATION_COLLECTIONS.map((collection) => (
            <a key={collection.id} href={`#${collection.id}`}>
              {locale === "en" ? collection.kickerEn : collection.kickerPt}
            </a>
          ))}
        </nav>

        <p className="inspiration-save-hint">
          <ListChecks size={12} /> {copy.saveHint}
        </p>

        <div className="inspiration-collections">
          {INSPIRATION_COLLECTIONS.map((collection, index) => {
            const prompt = PROMPT_BY_SLUG.get(collection.promptSlug);
            const promptTitle =
              locale === "en" ? (PROMPT_EN[collection.promptSlug]?.title ?? prompt?.title) : prompt?.title;

            return (
              <section
                id={collection.id}
                key={collection.id}
                className="inspiration-collection"
                aria-labelledby={`${collection.id}-title`}
              >
                <div className="inspiration-collection__head">
                  <div className="inspiration-collection__index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <p className="inspiration-collection__kicker">
                      {locale === "en" ? collection.kickerEn : collection.kickerPt}
                    </p>
                    <h2 id={`${collection.id}-title`}>
                      {locale === "en" ? collection.titleEn : collection.titlePt}
                    </h2>
                  </div>
                  <span className="inspiration-collection__count">
                    {collection.picks.length} {copy.references}
                  </span>
                </div>

                <div className="inspiration-thesis">
                  <p>{locale === "en" ? collection.thesisEn : collection.thesisPt}</p>
                  <p className="inspiration-thesis__avoid">
                    <strong>{copy.avoid}.</strong> {locale === "en" ? collection.avoidEn : collection.avoidPt}
                  </p>
                </div>

                <div className="inspiration-grid">
                  {collection.picks.map((pick) => {
                    const item = ITEMS.get(pick.itemId);
                    if (!item) return null;
                    const english = INSPIRATION_PICKS_EN[`${collection.id}:${pick.itemId}`];
                    const interactive = item.preview === "interactive";
                    return (
                      <article key={pick.itemId} className="inspiration-card">
                        <div className="inspiration-card__top">
                          <span className="inspiration-card__kind">
                            {KIND_LABEL[item.kind][locale]}
                          </span>
                          <SavedButton itemRef={`library:${item.id}` as SavedRef} name={item.name} compact />
                        </div>
                        <h3>
                          <Link href={item.href}>{item.name}</Link>
                        </h3>
                        <p className="inspiration-card__note">
                          {locale === "en" ? english?.note ?? item.descriptionEn ?? pick.note : pick.note}
                        </p>
                        <p className="inspiration-card__study">
                          <span>{copy.study}</span>
                          {locale === "en" ? english?.study ?? pick.study : pick.study}
                        </p>
                        <div className="inspiration-card__foot">
                          <Link href={item.href}>
                            {interactive ? copy.openDemo : copy.open} <ArrowUpRight size={11} />
                          </Link>
                          <span>{item.license}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="inspiration-links">
                  <div>
                    <span className="inspiration-links__label">
                      <Sparkles size={11} /> {copy.effects}
                    </span>
                    <div className="inspiration-chips">
                      {collection.effectIds.map((id) => {
                        const effect = EFFECT_BY_ID.get(id);
                        if (!effect) return null;
                        return (
                          <Link key={id} href={`/effects/${id}`}>
                            {effect.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                  {prompt ? (
                    <Link href={`/prompts/${prompt.slug}`} className="inspiration-prompt">
                      <span>{copy.prompt}</span>
                      <strong>{promptTitle}</strong>
                      <ArrowUpRight size={12} />
                    </Link>
                  ) : null}
                </div>
              </section>
            );
          })}
        </div>

        <p className="inspiration-footnote">{copy.footnote}</p>
      </div>
    </main>
  );
}
