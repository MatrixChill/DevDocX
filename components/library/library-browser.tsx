"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  Grid2X2,
  LayoutList,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { LibraryCardMedia } from "@/components/library/library-card-media";
import { LibraryQuickLook, QuickLookButton } from "@/components/library/library-quick-look";
import { ResourceMark } from "@/components/resource-mark";
import { SavedButton } from "@/components/saved-button";
import { SelectControl } from "@/components/ui/select-control";
import { formatNumber, useI18n } from "@/lib/i18n";
import {
  nameFor,
  paletteForItem,
  subcategoryFor,
  type LibraryArea,
  type LibraryItem,
  type LibraryKind,
  type PreviewMode,
} from "@/lib/library";

const LIBRARY_KINDS: LibraryKind[] = ["component", "effect", "video", "inspiration", "asset3d"];
const LIBRARY_AREAS: LibraryArea[] = ["interface", "effects", "video", "3d", "development", "ai", "learning"];
import { libraryRef } from "@/lib/saved";
import { LIBRARY_LICENSE_EN } from "@/lib/library-copy-en";

const PAGE_SIZE = 24;

const RESUME_KEY = "ddx-library-browse-v1";

// The saved browse state is an external store, read through useSyncExternalStore:
// the server snapshot is empty, so hydration stays identical, and a dismissal is
// a store event rather than a state write inside an effect.
let resumeDismissed = false;
const resumeListeners = new Set<() => void>();

function subscribeResume(listener: () => void) {
  resumeListeners.add(listener);
  return () => {
    resumeListeners.delete(listener);
  };
}

function readResume(): string {
  if (resumeDismissed) return "";
  try {
    return sessionStorage.getItem(RESUME_KEY) ?? "";
  } catch {
    return "";
  }
}

function readResumeServer(): string {
  return "";
}

function dismissResume() {
  resumeDismissed = true;
  for (const listener of resumeListeners) listener();
}

function filterKeyOf(state: Pick<BrowseState, "query" | "kind" | "area" | "preview" | "intent" | "sort">) {
  return [state.query, state.kind, state.area, state.preview, state.intent ?? "", state.sort].join("\u0001");
}

type BrowseState = {
  query: string;
  kind: LibraryKind | "all";
  area: LibraryArea | "all";
  preview: PreviewMode | "all";
  intent: string | null;
  sort: "featured" | "name";
  view: "grid" | "compact" | "list";
  page: number;
};

function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, index) => index);
  for (let column = 1; column <= b.length; column += 1) {
    let previous = rows[0]!;
    rows[0] = column;
    for (let row = 1; row <= a.length; row += 1) {
      const saved = rows[row]!;
      rows[row] = Math.min(
        rows[row]! + 1,
        rows[row - 1]! + 1,
        previous + (a[row - 1] === b[column - 1] ? 0 : 1),
      );
      previous = saved;
    }
  }
  return rows[a.length]!;
}

/** A typo should lead somewhere: nearest names and tags, never silent rewriting. */
function nearMatches(items: LibraryItem[], query: string, limit = 4): LibraryItem[] {
  const needle = normalise(query);
  if (needle.length < 3) return [];
  const tolerance = Math.max(2, Math.floor(needle.length * 0.34));
  return items
    .map((item) => {
      const candidates = [normalise(item.name), ...item.tags.map(normalise)];
      return { item, distance: Math.min(...candidates.map((candidate) => editDistance(needle, candidate))) };
    })
    .filter((entry) => entry.distance <= tolerance)
    .sort((a, b) => a.distance - b.distance || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map((entry) => entry.item);
}

function pageWindow(page: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set([1, total, page, page - 1, page + 1]);
  const list = [...pages].filter((value) => value >= 1 && value <= total).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  for (const value of list) {
    const last = out[out.length - 1];
    if (typeof last === "number" && value - last > 1) out.push("gap");
    out.push(value);
  }
  return out;
}

const KIND_LABEL_KEY = {
  component: "library.components",
  effect: "library.effects",
  video: "library.video",
  inspiration: "library.inspiration",
  asset3d: "library.assets3d",
} as const;

const AREA_LABEL: Record<LibraryArea, { pt: string; en: string }> = {
  interface: { pt: "Interfaces", en: "Interfaces" },
  effects: { pt: "Efeitos", en: "Effects" },
  video: { pt: "Vídeo", en: "Video" },
  "3d": { pt: "3D", en: "3D" },
  development: { pt: "Desenvolvimento", en: "Development" },
  ai: { pt: "Inteligência artificial", en: "Artificial intelligence" },
  learning: { pt: "Aprendizagem", en: "Learning" },
};

const PREVIEW_LABEL_KEY: Record<PreviewMode, "library.interactive" | "library.authorized" | "library.audiovisual" | "library.external"> = {
  interactive: "library.interactive",
  authorized: "library.authorized",
  audiovisual: "library.audiovisual",
  external: "library.external",
};

const INTENT_ITEMS: Record<string, string[]> = {
  text: ["effect-text-animations", "component-split-text", "component-decrypted-text", "effect-kinetic-type"],
  background: ["effect-aurora", "effect-matrix-rain", "effect-interactive-backgrounds", "effect-particles"],
  particles: ["effect-particles", "effect-particle-text", "effect-particle-sphere", "effect-flow-field"],
  glass: ["effect-liquid-glass", "effect-refraction", "effect-glass-cards", "component-fluid-orb"],
  orb: ["component-fluid-orb", "effect-orbs", "effect-glass-cube", "component-matrix-orb"],
  "3d": ["effect-depth-3d", "effect-orbs", "component-3d-globe", "effect-glass-cube"],
  transition: ["effect-transitions", "component-codrops-page-transitions", "component-codrops-scroll-layout", "effect-liquid-navigation"],
  video: ["video-remotion", "video-motion-canvas", "video-rive", "video-after-effects"],
  cursor: ["effect-pointer-follow", "effect-magnetic", "component-blob-cursor", "component-image-trail"],
  logo: ["component-logo-loop", "effect-kinetic-type", "effect-text-animations", "component-split-text"],
  showpiece: ["component-fluid-orb", "effect-shaders", "effect-orbs", "effect-holographic-card", "effect-flow-field"],
  intro: ["effect-kinetic-type", "effect-transitions", "video-remotion", "component-logo-loop"],
  cinematic: ["effect-transitions", "component-codrops-page-transitions", "effect-shaders", "effect-depth-3d"],
  glass3d: ["effect-glass-cube", "effect-liquid-glass", "effect-refraction", "component-fluid-orb"],
  portfolio: ["inspiration-awwwards", "inspiration-behance", "component-scroll-expand", "effect-transitions"],
  inspiration: ["inspiration-awwwards", "inspiration-godly", "inspiration-siteinspire", "inspiration-mobbin"],
};

const INTENTS = [
  { id: "text", query: "text typography letters", pt: "Quero letras animadas", en: "I want animated letters" },
  { id: "background", query: "background gradient particles", pt: "Quero um fundo bonito", en: "I want a beautiful background" },
  { id: "particles", query: "particles particle field", pt: "Quero partículas", en: "I want particles" },
  { id: "glass", query: "glass liquid refraction", pt: "Quero um efeito de vidro", en: "I want a glass effect" },
  { id: "orb", query: "orb sphere 3d", pt: "Quero um orb", en: "I want an orb" },
  { id: "3d", query: "3d three.js shader", pt: "Quero uma animação 3D", en: "I want a 3D animation" },
  { id: "transition", query: "transition page morph", pt: "Quero uma transição de página", en: "I want a page transition" },
  { id: "video", query: "video motion remotion", pt: "Quero criar vídeos", en: "I want to create video" },
  { id: "cursor", query: "cursor pointer magnetic", pt: "Quero algo que acompanhe o rato", en: "I want something that follows the pointer" },
  { id: "logo", query: "logo intro reveal title", pt: "Quero animar um logótipo", en: "I want to animate a logo" },
  { id: "showpiece", query: "shader holographic orb aurora", pt: "Quero efeitos impressionantes", en: "I want impressive effects" },
  { id: "intro", query: "kinetic logo video transition", pt: "Quero criar uma intro", en: "I want to create an intro" },
  { id: "cinematic", query: "transition depth shader", pt: "Quero uma transição cinematográfica", en: "I want a cinematic transition" },
  { id: "glass3d", query: "glass 3d refraction cube", pt: "Quero vidro em 3D", en: "I want 3D glass" },
  { id: "portfolio", query: "portfolio landing inspiration", pt: "Quero inspiração para portfólio", en: "I want portfolio inspiration" },
  { id: "inspiration", query: "inspiration websites portfolio", pt: "Quero referências visuais", en: "I want visual references" },
] as const;

function normalise(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function haystack(item: LibraryItem) {
  return normalise(
    [
      item.name,
      item.descriptionPt,
      item.descriptionEn ?? "",
      item.sourceName,
      item.category,
      item.subcategory,
      ...item.tags,
      ...item.intents,
      ...item.technologies,
    ].join(" "),
  );
}

function score(item: LibraryItem, terms: string[]) {
  const name = normalise(item.name);
  const all = haystack(item);
  let total = item.featured ? 2 : 0;
  let matched = 0;
  for (const term of terms) {
    // Natural-language phrases ("cinematic transition", "3D glass object")
    // rarely occur verbatim in a record. Require most useful terms, not all of
    // them, and rank by how many matched; unknown words never invent a row.
    if (!all.includes(term)) continue;
    matched += 1;
    if (name === term) total += 12;
    else if (name.startsWith(term)) total += 7;
    else if (name.includes(term)) total += 5;
    else total += 2;
  }
  if (matched === 0) return -1;
  if (matched < Math.max(1, Math.ceil(terms.length * 0.6))) return -1;
  return total + matched * 3;
}

export function LibraryBrowser({
  items,
  initialQuery = "",
  initialKind = "all",
  initialArea = "all",
  initialSub = "all",
  lockKind = false,
}: {
  items: LibraryItem[];
  initialQuery?: string;
  initialKind?: LibraryKind | "all";
  initialArea?: LibraryArea | "all";
  /** A category link lands here: filtered by subcategory, with a shareable URL. */
  initialSub?: string;
  /** A world page filters by kind already; do not offer a filter that undoes it. */
  lockKind?: boolean;
}) {
  const { locale, t } = useI18n();
  const [query, setQuery] = useState(initialQuery);
  const [kind, setKind] = useState<LibraryKind | "all">(initialKind);
  const [area, setArea] = useState<LibraryArea | "all">(initialArea);
  const [sub, setSub] = useState<string>(initialSub);
  const [preview, setPreview] = useState<PreviewMode | "all">("all");
  const [intent, setIntent] = useState<string | null>(null);
  const [sort, setSort] = useState<"featured" | "name">("featured");
  const [view, setView] = useState<BrowseState["view"]>("grid");
  const [quickId, setQuickId] = useState<string | null>(null);
  // Page and page size carry the filter set they belong to. A new filter set
  // reads page 1 without an effect that writes state after every keystroke.
  const [paging, setPaging] = useState<{ key: string; page: number; size: number }>({
    key: "",
    page: 1,
    size: PAGE_SIZE,
  });
  const deferredQuery = useDeferredValue(query);
  const savedResume = useSyncExternalStore(subscribeResume, readResume, readResumeServer);
  const resume = useMemo<BrowseState | null>(() => {
    if (!savedResume) return null;
    try {
      const parsed = JSON.parse(savedResume) as BrowseState;
      if (!parsed || typeof parsed.page !== "number") return null;
      const same = parsed.query === initialQuery && parsed.kind === initialKind && parsed.area === initialArea;
      return same ? null : parsed;
    } catch {
      return null;
    }
  }, [savedResume, initialArea, initialKind, initialQuery]);

  // Server HTML is interactive-looking before React attaches; WebKit can type
  // into the input while it is still uncontrolled. Expose a hydration signal so
  // the e2e suite waits for the real control instead of racing the hydration.
  useEffect(() => {
    document.documentElement.dataset.library = "ready";
    return () => {
      delete document.documentElement.dataset.library;
    };
  }, []);

  const activeIntent = INTENTS.find((entry) => entry.id === intent);
  const activeIntentId = activeIntent?.id ?? null;
  // Chips are curated answers, not keyword bags. The typed query still narrows
  // the curated set; clearing it restores the full, ordered answer.
  const searchText = deferredQuery.trim();
  const terms = useMemo(() => normalise(searchText).split(/\s+/).filter(Boolean), [searchText]);

  const filtered = useMemo(() => {
    const intentItems = activeIntentId ? INTENT_ITEMS[activeIntentId] ?? [] : null;
    const intentRank = new Map(intentItems?.map((id, index) => [id, index]) ?? []);
    const rows = items
      .filter((item) => (kind === "all" ? true : item.kind === kind))
      .filter((item) => (area === "all" ? true : item.area === area))
      .filter((item) => (sub === "all" ? true : item.subcategory === sub))
      .filter((item) => (preview === "all" ? true : item.preview === preview))
      .filter((item) => (intentItems ? intentItems.includes(item.id) : true))
      .map((item) => ({
        item,
        // With no query, lead with things we can actually run here. A library
        // that opens on external placeholders undersells the demos.
        score:
          terms.length === 0
            ? (item.featured ? 2 : 0) + (item.preview === "interactive" ? 3 : item.preview === "authorized" ? 2 : 0)
            : score(item, terms) + (intentItems ? 20 : 0),
        rank: intentRank.get(item.id) ?? 999,
      }))
      .filter((row) => row.score >= 0);
    rows.sort((a, b) => {
      if (sort === "name") return a.item.name.localeCompare(b.item.name, locale);
      if (intentItems && a.rank !== b.rank) return a.rank - b.rank;
      if (b.score !== a.score) return b.score - a.score;
      return a.item.name.localeCompare(b.item.name, locale);
    });
    return rows.map((row) => row.item);
  }, [items, kind, area, sub, preview, terms, sort, locale, activeIntentId]);

  const activeFilters =
    (kind !== "all" ? 1 : 0) + (area !== "all" ? 1 : 0) + (sub !== "all" ? 1 : 0) + (preview !== "all" ? 1 : 0) + (intent ? 1 : 0) + (query ? 1 : 0);

  const nearest = filtered.length === 0 && searchText ? nearMatches(items, searchText) : [];
  const filterKey = `${filterKeyOf({ query, kind, area, preview, intent, sort })}|${sub}`;
  const pageSize = paging.key === filterKey ? paging.size : PAGE_SIZE;
  const page = paging.key === filterKey ? paging.page : 1;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Local browsing history: filters and page survive a detour through an item.
  // It is offered, never applied silently, so the visitor keeps control. The
  // write stays in an effect; it never calls setState.
  useEffect(() => {
    try {
      const state: BrowseState = { query, kind, area, preview, intent, sort, view, page: currentPage };
      sessionStorage.setItem(RESUME_KEY, JSON.stringify(state));
    } catch {
      /* private mode */
    }
  }, [query, kind, area, preview, intent, sort, view, currentPage]);

  function goToPage(next: number) {
    setPaging({ key: filterKey, page: next, size: pageSize });
  }

  function growPage() {
    setPaging({ key: filterKey, page: 1, size: pageSize + PAGE_SIZE });
  }

  function reset() {
    setQuery("");
    setKind("all");
    setArea("all");
    setSub("all");
    setPreview("all");
    setIntent(null);
    setPaging({ key: "", page: 1, size: PAGE_SIZE });
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("sub");
      window.history.replaceState(null, "", url.toString());
    }
  }

  /** Category chips are real destinations: the URL keeps the choice. */
  function chooseSub(next: string) {
    setSub(next);
    setPaging({ key: "", page: 1, size: PAGE_SIZE });
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("sub");
    else url.searchParams.set("sub", next);
    window.history.replaceState(null, "", url.toString());
  }

  const subcategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      if (kind !== "all" && item.kind !== kind) continue;
      if (area !== "all" && item.area !== area) continue;
      counts.set(item.subcategory, (counts.get(item.subcategory) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 18);
  }, [items, kind, area]);

  const subLabel = (slug: string) => {
    const sample = items.find((item) => item.subcategory === slug);
    return sample ? subcategoryFor(sample, locale) : slug.replaceAll("-", " ");
  };

  function applyResume() {
    if (!resume) return;
    setQuery(resume.query);
    setKind(resume.kind);
    setArea(resume.area);
    setPreview(resume.preview);
    setIntent(resume.intent);
    setSort(resume.sort);
    setView(resume.view);
    setPaging({ key: filterKeyOf(resume), page: resume.page, size: PAGE_SIZE });
    dismissResume();
  }

  return (
    <div className="library-browser">
      {resume && (
        <div className="library-resume" role="status">
          <RotateCcw size={13} />
          <p>
            {locale === "en" ? "Continue where you left off:" : "Continua de onde paraste:"}{" "}
            <strong>
              {resume.query
                ? `“${resume.query}”`
                : resume.intent
                  ? resume.intent
                  : locale === "en"
                    ? "all resources"
                    : "todos os recursos"}
            </strong>{" "}
            <span>
              {locale === "en" ? "page" : "página"} {resume.page}
            </span>
          </p>
          <button type="button" onClick={applyResume}>{locale === "en" ? "Resume" : "Retomar"}</button>
          <button type="button" className="library-resume__dismiss" onClick={dismissResume} aria-label={locale === "en" ? "Dismiss" : "Dispensar"}>
            <X size={12} />
          </button>
        </div>
      )}
      <div className="library-intents" aria-label={locale === "en" ? "Start from an intent" : "Começar por uma intenção"}>
        {INTENTS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`library-intent ${intent === entry.id ? "is-active" : ""}`}
            aria-pressed={intent === entry.id}
            onClick={() => {
              setIntent(intent === entry.id ? null : entry.id);
            }}
          >
            <Sparkles size={12} />
            {locale === "en" ? entry.en : entry.pt}
          </button>
        ))}
      </div>

      <div className="library-controls">
        <label className="library-search">
          <Search size={16} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder={t("library.search")}
            aria-label={t("library.search")}
            type="search"
          />
          {query && (
            <button type="button" onClick={() => { setQuery(""); }} aria-label={t("common.clear")}>
              <X size={14} />
            </button>
          )}
        </label>

        {!lockKind && (
          <div className="library-select">
            <SelectControl
              label={t("library.kind")}
              value={kind}
              onChange={(next) => setKind(next as LibraryKind | "all")}
              options={[
                { value: "all", label: t("library.allKinds") },
                ...LIBRARY_KINDS.map((entry) => ({ value: entry, label: t(KIND_LABEL_KEY[entry]) })),
              ]}
            />
          </div>
        )}

        <div className="library-select">
          <SelectControl
            label={t("library.area")}
            value={area}
            onChange={(next) => setArea(next as LibraryArea | "all")}
            options={[
              { value: "all", label: t("library.allAreas") },
              ...LIBRARY_AREAS.map((entry) => ({ value: entry, label: AREA_LABEL[entry][locale] })),
            ]}
          />
        </div>

        <div className="library-select">
          <SelectControl
            label={t("library.previewFilter")}
            value={preview}
            onChange={(next) => setPreview(next as PreviewMode | "all")}
            options={[
              { value: "all", label: t("library.allPreviews") },
              ...(Object.keys(PREVIEW_LABEL_KEY) as PreviewMode[]).map((entry) => ({
                value: entry,
                label: t(PREVIEW_LABEL_KEY[entry]),
              })),
            ]}
          />
        </div>

        <div className="library-view-toggle" role="group" aria-label={t("library.view")}>
          {([
            ["grid", Grid2X2, t("library.view")],
            ["compact", LayoutList, t("library.compact")],
            ["list", List, locale === "en" ? "List" : "Lista"],
          ] as const).map(([mode, Icon, label]) => (
            <button
              key={mode}
              type="button"
              className={view === mode ? "is-active" : ""}
              onClick={() => setView(mode)}
              aria-pressed={view === mode}
              title={label}
            >
              <Icon size={15} />
            </button>
          ))}
        </div>
      </div>

      <div className="library-meta">
        <p aria-live="polite">
          <strong>{formatNumber(filtered.length, locale)}</strong> {t("library.count")}
          {activeIntent && <span className="library-meta__intent"> · {locale === "en" ? activeIntent.en : activeIntent.pt}</span>}
        </p>
        <div className="library-meta__actions">
          {activeFilters > 0 && (
            <button type="button" onClick={reset} className="library-reset">
              <X size={12} /> {t("library.reset")} ({activeFilters})
            </button>
          )}
          <div className="library-sort items-center gap-1.5">
            <SlidersHorizontal size={12} aria-hidden="true" />
            <SelectControl
              label={t("library.sort")}
              value={sort}
              onChange={(next) => setSort(next as "featured" | "name")}
              buttonClassName="min-w-[9.5rem]"
              options={[
                { value: "featured", label: t("library.featured") },
                { value: "name", label: t("library.name") },
              ]}
            />
          </div>
          <Link href="/favorites" className="library-reset">
            <Check size={12} /> {t("saved.title")}
          </Link>
        </div>
      </div>

      <div className="library-subs" role="group" aria-label={locale === "en" ? "Categories" : "Categorias"}>
        <button type="button" className={sub === "all" ? "is-active" : ""} onClick={() => chooseSub("all")} aria-pressed={sub === "all"}>
          {locale === "en" ? "All categories" : "Todas as categorias"}
        </button>
        {subcategories.map(([slug, count]) => (
          <button
            key={slug}
            type="button"
            className={sub === slug ? "is-active" : ""}
            onClick={() => chooseSub(slug)}
            aria-pressed={sub === slug}
          >
            {subLabel(slug)} <em>{count}</em>
          </button>
        ))}
      </div>
      {sub !== "all" && (
        <nav className="library-subs-breadcrumb" aria-label="Breadcrumb">
          <Link href="/library">{locale === "en" ? "Library" : "Biblioteca"}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{subLabel(sub)}</span>
          <button type="button" onClick={() => chooseSub("all")}>{locale === "en" ? "Clear" : "Limpar"}</button>
        </nav>
      )}

      {filtered.length === 0 ? (
        <div className="library-empty">
          <p>{t("library.noResults")}</p>
          <p>{t("library.noResultsHint")}</p>
          {nearest.length > 0 && (
            <div className="library-empty__near">
              <span>{locale === "en" ? "Did you mean" : "Quiseste dizer"}</span>
              {nearest.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setQuery(nameFor(item, locale))}
                >
                  {nameFor(item, locale)}
                </button>
              ))}
            </div>
          )}
          <button type="button" onClick={reset} className="library-reset">
            {t("library.reset")}
          </button>
          {activeFilters > 0 && (
            <p className="library-empty__filters">
              {locale === "en"
                ? "Your filters are still active. Remove them one at a time, or reset all above."
                : "Os teus filtros continuam ativos. Remove-os um a um, ou repõe tudo acima."}
            </p>
          )}
          <div className="library-empty__paths">
            <span>{locale === "en" ? "Or start from a narrower path" : "Ou começa por um caminho mais estreito"}</span>
            <Link href="/library?q=glass">{locale === "en" ? "Glass effects" : "Efeitos de vidro"}</Link>
            <Link href="/library?q=animation">{locale === "en" ? "Animation" : "Animação"}</Link>
            <Link href="/library/inspiration">{locale === "en" ? "Visual references" : "Referências visuais"}</Link>
          </div>
        </div>
      ) : (
        <div className={`library-grid ${view === "grid" ? "" : view === "compact" ? "is-compact" : "is-list"}`}>
          {pageItems.map((item) => {
            const description = locale === "en" && item.descriptionEn ? item.descriptionEn : item.descriptionPt;
            const displayName = nameFor(item, locale);
            return (
              <article key={item.id} className={`library-card library-card--${item.kind}`}>
                <Link href={`/library/item/${item.id}`} className="library-card__link">
                  <div
                    className="library-card__media"
                    data-palette={paletteForItem(item.id)}
                  >
                    <LibraryCardMedia item={item} locale={locale} layout={view} />
                  </div>
                  <div className="library-card__body">
                    <div className="library-card__heading">
                      <div className="library-card__title-row">
                        <ResourceMark slug={`source-${item.source}`} name={item.sourceName} size={24} className="shrink-0" />
                        <div className="min-w-0">
                          <h3>{displayName}</h3>
                          <p className="library-card__source-line">
                            {item.sourceName} <span aria-hidden="true">·</span> {subcategoryFor(item, locale)}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight size={16} className="library-card__arrow" />
                    </div>
                    <p className="library-card__description">
                      {description}
                      {locale === "en" && !item.descriptionEn && (
                        <span className="library-card__original"> · PT</span>
                      )}
                    </p>
                    <div className="library-card__footer">
                      <span className={`library-badge library-badge--${item.preview}`}>
                        {t(PREVIEW_LABEL_KEY[item.preview])}
                      </span>
                      <span className="library-card__license">{locale === "en" ? LIBRARY_LICENSE_EN[item.license] ?? item.license : item.license}</span>
                      {item.sourceUrl && (
                        <span className="library-card__external" title={item.sourceUrl}>
                          <ExternalLink size={10} /> {item.sourceName}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
                <div className="library-card__save">
                  <QuickLookButton name={displayName} locale={locale} onOpen={() => setQuickId(item.id)} />
                  <SavedButton itemRef={libraryRef(item.id)} name={displayName} compact />
                </div>
              </article>
            );
          })}
        </div>
      )}
      <LibraryQuickLook
        items={filtered}
        locale={locale}
        activeId={quickId}
        onActiveChange={setQuickId}
      />

      {filtered.length > 0 && (
        <div className="library-pagination-wrap">
          <nav className="library-pagination" aria-label={locale === "en" ? "Results pages" : "Páginas de resultados"}>
            <button
              type="button"
              onClick={() => goToPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              aria-label={locale === "en" ? "Previous page" : "Página anterior"}
            >
              <ArrowLeft size={13} />
            </button>
            {pageWindow(currentPage, pageCount).map((entry, index) =>
              entry === "gap" ? (
                <span key={`gap-${index}`} className="library-pagination__gap" aria-hidden="true">…</span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  className={entry === currentPage ? "is-active" : ""}
                  onClick={() => goToPage(entry)}
                  aria-current={entry === currentPage ? "page" : undefined}
                  aria-label={locale === "en" ? `Page ${entry}` : `Página ${entry}`}
                >
                  {entry}
                </button>
              ),
            )}
            <button
              type="button"
              onClick={() => goToPage(Math.min(pageCount, currentPage + 1))}
              disabled={currentPage === pageCount}
              aria-label={locale === "en" ? "Next page" : "Página seguinte"}
            >
              <ArrowRight size={13} />
            </button>
          </nav>
          <p className="library-pagination__meta" aria-live="polite">
            {locale === "en" ? "Page" : "Página"} <strong>{currentPage}</strong> / {pageCount}
            <span> · {formatNumber(filtered.length, locale)} {t("library.count")}</span>
          </p>
          {pageSize < filtered.length && (
            <button
              type="button"
              className="library-cta library-pagination__more"
              onClick={growPage}
            >
              {locale === "en" ? "Load more" : "Carregar mais"}
              <span>{Math.min(PAGE_SIZE, filtered.length - pageSize)}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
