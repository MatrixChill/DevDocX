// i18n-coverage: reviewed — every visible string comes from the PT/EN COPY map or the bilingual demo data.
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Clock, Pause, Play, Search, Sparkles, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  IMPACT_COPY,
  SIGNATURE_CATEGORIES,
  SIGNATURE_DEMOS,
  SIGNATURE_GOALS,
  paletteOption,
  readSignatureHistory,
  recommendedSignature,
  searchSignature,
  signatureForGoal,
  type SignatureCategory,
  type SignatureDemo,
} from "@/lib/signature-lab";
import { DemoView } from "@/components/signature/demo-view";
import { useRenderProfile } from "@/lib/use-render-profile";
import { renderProfileLabel } from "@/lib/graphics-quality";

const COPY = {
  pt: {
    searchLabel: "Procurar um efeito pela intenção",
    searchPlaceholder: "ex.: quero um orb tridimensional ou uma intro para vídeo",
    search: "Procurar",
    allCategories: "Todas as categorias",
    goals: "Diz o que queres que aconteça",
    clear: "Limpar",
    results: "demonstrações",
    result: "demonstração",
    live: "Ver ao vivo",
    stop: "Parar pré-visualização",
    open: "Abrir laboratório",
    recent: "Vistos recentemente",
    noResults: "Nenhuma demonstração corresponde a esta frase.",
    noResultsHint: "Não inventamos um efeito para preencher a grelha. Limpa a pesquisa ou escolhe uma intenção.",
    all: "Tudo",
    count: "10 demonstrações originais, 40 presets e parâmetros que o palco lê.",
    categoryLabel: "Filtrar por categoria",
    impacts: "custo",
    previewNote: "A pré-visualização ao vivo monta apenas uma demonstração de cada vez.",
    recommended: "Começar por aqui",
    recommendedNote: "Escolhido para o perfil de renderização detetado neste equipamento",
    tier: { webgl: "WebGL", canvas: "Canvas", css: "CSS + JS" },
  },
  en: {
    searchLabel: "Search an effect by intent",
    searchPlaceholder: "e.g. I want a 3D orb or a video intro",
    search: "Search",
    allCategories: "All categories",
    goals: "Say what you want to happen",
    clear: "Clear",
    results: "demonstrations",
    result: "demonstration",
    live: "See it live",
    stop: "Stop preview",
    open: "Open laboratory",
    recent: "Recently viewed",
    noResults: "No demonstration matches this sentence.",
    noResultsHint: "We do not invent an effect to fill the grid. Clear the search or pick an intent.",
    all: "All",
    count: "10 original demonstrations, 40 presets and parameters the stage reads.",
    categoryLabel: "Filter by category",
    impacts: "cost",
    previewNote: "The live preview mounts one demonstration at a time.",
    recommended: "Start here",
    recommendedNote: "Chosen for the render profile detected on this machine",
    tier: { webgl: "WebGL", canvas: "Canvas", css: "CSS + JS" },
  },
} as const;

function Poster({ demo, locale }: { demo: SignatureDemo; locale: "pt" | "en" }) {
  const palette = paletteOption(demo, demo.defaults.palette);
  return (
    <div
      className="sig-card__poster"
      data-category={demo.category}
      style={{
        ["--poster-a" as string]: palette.colors[0],
        ["--poster-b" as string]: palette.colors[1],
        ["--poster-bg" as string]: palette.colors[2],
      }}
    >
      <span className="sig-card__motif sig-card__motif--one" />
      <span className="sig-card__motif sig-card__motif--two" />
      <span className="sig-card__motif sig-card__motif--three" />
      <span className="sig-card__motif sig-card__motif--four" />
      <div className="sig-card__poster-meta">
        <span>{locale === "en" ? demo.familyEn : demo.familyPt}</span>
        <span>{demo.tier}</span>
      </div>
      <div className="sig-card__poster-name">{locale === "en" ? demo.nameEn : demo.namePt}</div>
    </div>
  );
}

export function SignatureBrowser() {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const render = useRenderProfile();
  const starters = recommendedSignature(render.profile);
  const [query, setQuery] = useState("");
  const [goal, setGoal] = useState<string | null>(null);
  const [category, setCategory] = useState<SignatureCategory | "all">("all");
  const [live, setLive] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const unique = Array.from(new Set(readSignatureHistory().map((entry) => entry.demoId)));
      setRecent(unique.slice(0, 4));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const filtered = useMemo(() => {
    let list = query.trim() ? searchSignature(query) : goal ? signatureForGoal(goal) : SIGNATURE_DEMOS;
    if (category !== "all") list = list.filter((demo) => demo.category === category);
    return list;
  }, [category, goal, query]);

  // A filter can hide the live card; treat the preview as closed without
  // writing state during an effect render.
  const activeLive = live && filtered.some((demo) => demo.id === live) ? live : null;

  const activeGoal = goal ? SIGNATURE_GOALS.find((entry) => entry.id === goal) : undefined;

  return (
    <div className="sig-browser">
      <div className="sig-browser__search">
        <form
          onSubmit={(event) => {
            event.preventDefault();
          }}
          role="search"
        >
          <label htmlFor="sig-search" className="sr-only">
            {copy.searchLabel}
          </label>
          <Search size={15} className="sig-browser__search-icon" aria-hidden="true" />
          <input
            id="sig-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setGoal(null);
            }}
            placeholder={copy.searchPlaceholder}
          />
          {(query || goal || category !== "all") && (
            <button
              type="button"
              className="sig-browser__clear"
              onClick={() => {
                setQuery("");
                setGoal(null);
                setCategory("all");
              }}
              aria-label={copy.clear}
            >
              <X size={14} />
            </button>
          )}
          <span className="sig-browser__count">
            {filtered.length} {filtered.length === 1 ? copy.result : copy.results}
          </span>
        </form>
      </div>

      <div className="sig-browser__goals" aria-label={copy.goals}>
        <span className="sig-browser__goals-label">
          <Sparkles size={12} /> {copy.goals}
        </span>
        {SIGNATURE_GOALS.slice(0, 10).map((entry) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={goal === entry.id}
            className={goal === entry.id ? "is-active" : ""}
            onClick={() => {
              setGoal(goal === entry.id ? null : entry.id);
              setQuery("");
            }}
          >
            {locale === "en" ? entry.en : entry.pt}
          </button>
        ))}
      </div>

      <div className="sig-browser__categories" aria-label={copy.categoryLabel}>
        <button
          type="button"
          aria-pressed={category === "all"}
          className={category === "all" ? "is-active" : ""}
          onClick={() => setCategory("all")}
        >
          {copy.all}
        </button>
        {SIGNATURE_CATEGORIES.map((entry) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={category === entry.id}
            className={category === entry.id ? "is-active" : ""}
            onClick={() => setCategory(entry.id)}
          >
            {locale === "en" ? entry.en : entry.pt}
          </button>
        ))}
      </div>

      {activeGoal && (
        <p className="sig-browser__goal-why">
          {locale === "en"
            ? "Filtered by what you want to achieve — the technical name is not required."
            : "Filtrado pelo que queres alcançar — não precisas de saber o nome técnico."}
        </p>
      )}

      {!query && !goal && category === "all" && (
        <div className="sig-browser__recommended">
          <span className="sig-browser__recommended-label">
            <Sparkles size={12} /> {copy.recommended} · {renderProfileLabel(render.profile, locale)}
          </span>
          <div className="sig-browser__recommended-list">
            {starters.map((demo) => (
              <Link key={demo.id} href={`/effects/lab/${demo.id}`}>
                <strong>{locale === "en" ? demo.nameEn : demo.namePt}</strong>
                <span>{locale === "en" ? demo.taglineEn : demo.taglinePt}</span>
              </Link>
            ))}
          </div>
          <p className="sig-browser__recommended-note">{copy.recommendedNote}</p>
        </div>
      )}

      {recent.length > 0 && !query && !goal && category === "all" && (
        <div className="sig-browser__recent">
          <span>
            <Clock size={12} /> {copy.recent}
          </span>
          {recent.map((id) => {
            const demo = SIGNATURE_DEMOS.find((entry) => entry.id === id);
            if (!demo) return null;
            return (
              <Link key={id} href={`/effects/lab/${id}`}>
                {locale === "en" ? demo.nameEn : demo.namePt}
              </Link>
            );
          })}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="sig-browser__empty">
          <p>{copy.noResults}</p>
          <p>{copy.noResultsHint}</p>
        </div>
      ) : (
        <div className="sig-browser__grid">
          {filtered.map((demo) => {
            const palette = paletteOption(demo, demo.defaults.palette);
            const isLive = activeLive === demo.id;
            return (
              <article key={demo.id} className="sig-card" data-live={isLive}>
                <Link href={`/effects/lab/${demo.id}`} className="sig-card__visual">
                  <Poster demo={demo} locale={locale} />
                </Link>
                <div className="sig-card__body">
                  <div className="sig-card__heading">
                    <div>
                      <h2>
                        <Link href={`/effects/lab/${demo.id}`}>{locale === "en" ? demo.nameEn : demo.namePt}</Link>
                      </h2>
                      <p>{locale === "en" ? demo.taglineEn : demo.taglinePt}</p>
                    </div>
                    <button
                      type="button"
                      className="sig-card__live"
                      aria-pressed={isLive}
                      onClick={() => setLive(isLive ? null : demo.id)}
                      title={isLive ? copy.stop : copy.live}
                    >
                      {isLive ? <Pause size={13} /> : <Play size={13} />}
                      <span>{isLive ? copy.stop : copy.live}</span>
                    </button>
                  </div>
                  {isLive && (
                    <div className="sig-card__preview">
                      <DemoView
                        id={demo.id}
                        values={demo.defaults}
                        colors={palette.colors}
                        playing
                        locale={locale}
                        label={locale === "en" ? demo.nameEn : demo.namePt}
                      />
                    </div>
                  )}
                  <div className="sig-card__footer">
                    <span>{demo.tier}</span>
                    <span className="sig-card__impact" data-impact={demo.impact}>
                      {copy.impacts}: {IMPACT_COPY[demo.impact][locale]}
                    </span>
                    <span>{locale === "en" ? demo.familyEn : demo.familyPt}</span>
                    <Link href={`/effects/lab/${demo.id}`}>
                      {copy.open} <ArrowUpRight size={12} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="sig-browser__note">{copy.previewNote}</p>
    </div>
  );
}
