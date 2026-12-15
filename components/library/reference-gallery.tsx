"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Expand, ExternalLink, LayoutGrid, Sparkles, X } from "lucide-react";
import { LibraryCardMedia } from "@/components/library/library-card-media";
import { useI18n } from "@/lib/i18n";
import type { LibraryItem } from "@/lib/library";
import { REFERENCE_PURPOSES, purposeMatches } from "@/lib/reference-purposes";
import { captureFor } from "@/lib/preview-captures";

const PAGE_SIZE = 12;

const COPY = {
  pt: {
    kicker: "Galeria por objetivo",
    title: "Explorar referências pelo que estás a construir.",
    intro:
      "Cada categoria filtra as referências individuais pelos tags que já têm. Uma referência pode servir mais do que um objetivo, e o número ao lado de cada categoria é o que existe mesmo — não uma promessa de catálogo completo.",
    all: "Todas",
    technique: "Técnica sugerida",
    techniqueHint: "Uma sugestão para reproduzir o efeito. Não afirmamos a stack do site original.",
    prompt: "Prompt relacionado",
    components: "Componentes com a mesma técnica",
    open: "Abrir ficha e notas",
    visit: "Ver o site original",
    more: "Carregar mais referências",
    shown: "de",
    empty: "Ainda não há referências catalogadas para este objetivo.",
    note: "Uma captura autêntica mostra a data, a fonte e o tamanho real; abre a ficha para a ver inteira, ampliar ou comparar. Quando não existe captura válida, o estudo de composição é nosso e diz “preview pendente”. A stack do site não é afirmada; as técnicas são pontos de partida para estudar o efeito.",
    capture: "Ver captura completa",
    reference: "Referência externa",
    related: "Continuar a explorar",
    library: "Biblioteca completa",
    effects: "Effect Atlas",
    prompts: "Prompts",
  },
  en: {
    kicker: "Gallery by goal",
    title: "Explore references by what you are building.",
    intro:
      "Each category filters individual references by tags they already carry. A reference can serve more than one goal, and the number beside each category is what actually exists — not a promise of complete coverage.",
    all: "All",
    technique: "Suggested technique",
    techniqueHint: "A starting point to reproduce the effect. We do not claim the original site uses this stack.",
    prompt: "Related prompt",
    components: "Components with the same technique",
    open: "Open record and notes",
    visit: "Visit the original site",
    more: "Load more references",
    shown: "of",
    empty: "No references are catalogued for this goal yet.",
    note: "An authentic capture shows its date, source and real size; open the record to see it whole, zoom or compare. When no valid capture exists, the composition study is ours and says “preview pending”. The site's stack is not claimed; techniques are starting points for studying the effect.",
    capture: "View full capture",
    reference: "External reference",
    related: "Keep exploring",
    library: "Full library",
    effects: "Effect Atlas",
    prompts: "Prompts",
  },
} as const;

export function ReferenceGallery({ items }: { items: LibraryItem[] }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const [purpose, setPurpose] = useState<string>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Platforms curate other people's work; a card here must be a concrete site.
  const references = useMemo(() => items.filter((item) => item.source !== "inspiration"), [items]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of REFERENCE_PURPOSES) {
      map.set(entry.id, references.filter((item) => purposeMatches(entry, item)).length);
    }
    return map;
  }, [references]);

  const active = REFERENCE_PURPOSES.find((entry) => entry.id === purpose);
  const filtered = useMemo(
    () =>
      (active ? references.filter((item) => purposeMatches(active, item)) : references)
        .slice()
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.name.localeCompare(b.name, locale)),
    [active, references, locale],
  );

  return (
    <section className="reference-gallery" aria-labelledby="reference-gallery-title">
      <div className="reference-gallery__head">
        <p className="kicker">{copy.kicker}</p>
        <h2 id="reference-gallery-title">{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>

      <div className="reference-gallery__chips" role="group" aria-label={copy.kicker}>
        <button
          type="button"
          className={purpose === "all" ? "is-active" : ""}
          aria-pressed={purpose === "all"}
          onClick={() => {
            setPurpose("all");
            setVisible(PAGE_SIZE);
          }}
        >
          <Sparkles size={12} /> {copy.all}
          <span>{references.length}</span>
        </button>
        {REFERENCE_PURPOSES.map((entry) => {
          const count = counts.get(entry.id) ?? 0;
          if (count === 0) return null;
          return (
            <button
              key={entry.id}
              type="button"
              className={purpose === entry.id ? "is-active" : ""}
              aria-pressed={purpose === entry.id}
              onClick={() => {
                setPurpose(entry.id);
                setVisible(PAGE_SIZE);
              }}
            >
              {locale === "en" ? entry.en : entry.pt}
              <span>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="reference-gallery__meta">
        <p aria-live="polite">
          <strong>{filtered.length}</strong> {copy.shown} {references.length}
          {active ? ` · ${locale === "en" ? active.en : active.pt}` : ""}
        </p>
        {active && (
          <button type="button" className="reference-gallery__reset" onClick={() => setPurpose("all")}>
            <X size={12} /> {copy.all}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="reference-gallery__empty">{copy.empty}</p>
      ) : (
        <div className="reference-gallery__grid">
          {filtered.slice(0, visible).map((item) => {
            const matched = REFERENCE_PURPOSES.filter((entry) => purposeMatches(entry, item)).slice(0, 3);
            const technique = active?.technique ?? matched.find((entry) => entry.technique)?.technique;
            const prompt = active?.prompt ?? matched.find((entry) => entry.prompt)?.prompt;
            return (
              <article key={item.id} className="reference-card" data-purpose={matched[0]?.id ?? "reference"}>
                <div className="reference-card__art">
                  <LibraryCardMedia item={item} locale={locale} />
                  <span className="reference-card__kind">{copy.reference}</span>
                  {captureFor(item.sourceUrl) && (
                    <Link href={item.href} className="reference-card__zoom" aria-label={`${copy.capture}: ${item.name}`}>
                      <Expand size={11} /> {copy.capture}
                    </Link>
                  )}
                </div>
                <div className="reference-card__body">
                  <h3>
                    <Link href={item.href}>{item.name}</Link>
                  </h3>
                  <p className="reference-card__description">
                    {locale === "en" ? item.descriptionEn ?? item.descriptionPt : item.descriptionPt}
                  </p>
                  <div className="reference-card__tags">
                    {matched.map((entry) => (
                      <span key={entry.id}>{locale === "en" ? entry.en : entry.pt}</span>
                    ))}
                  </div>
                  <div className="reference-card__links">
                    {technique && (
                      <Link href={`/effects/${technique}`} className="reference-card__technique" title={copy.techniqueHint}>
                        <Sparkles size={11} /> {copy.technique}
                      </Link>
                    )}
                    {prompt && (
                      <Link href={`/prompts/${prompt}`} className="reference-card__prompt">
                        {copy.prompt}
                      </Link>
                    )}
                    <Link
                      href={`/library?q=${encodeURIComponent(item.tags.find((tag) => tag !== "reference") ?? item.name)}`}
                      className="reference-card__prompt"
                    >
                      {copy.components}
                    </Link>
                  </div>
                  <div className="reference-card__footer">
                    <Link href={item.href}>{copy.open} <ArrowUpRight size={11} /></Link>
                    <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={11} /> {copy.visit}
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {filtered.length > visible && (
        <div className="reference-gallery__more">
          <button type="button" onClick={() => setVisible((current) => current + PAGE_SIZE)}>
            <LayoutGrid size={13} /> {copy.more}
            <span>{filtered.length - visible}</span>
          </button>
          <p>
            {Math.min(visible, filtered.length)} {copy.shown} {filtered.length}
          </p>
        </div>
      )}

      <p className="reference-gallery__note">{copy.note}</p>

      <div className="reference-gallery__related">
        <span>{copy.related}</span>
        <Link href="/library">{copy.library} <ArrowUpRight size={11} /></Link>
        <Link href="/effects">{copy.effects} <ArrowUpRight size={11} /></Link>
        <Link href="/prompts">{copy.prompts} <ArrowUpRight size={11} /></Link>
      </div>
    </section>
  );
}
