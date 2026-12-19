"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, ViewTransition } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  FlaskConical,
  MessageSquare,
  Package,
  Search,
  Sparkles,
  SwatchBook,
} from "lucide-react";
import clsx from "clsx";
import { Icon } from "@/components/icon";
import { ResourceMark } from "@/components/resource-mark";
import { NAV_AREAS, NAV_SEARCH_ALIASES } from "@/lib/navigation";
import { dedupePaletteGroups, type PaletteResult } from "@/lib/palette-contract";
import { useI18n } from "@/lib/i18n";
import type { CommandEntry, NavGroup } from "@/components/shell";

type PaletteRow = { href: string; label: string; hint: string; kind: string; exact?: boolean };
type PaletteGroup = { label: string; note?: string; rows: PaletteRow[] };

const RECENTS_KEY = "ddx-recent-searches";
let recentsCache: string | null = null;
const recentsListeners = new Set<() => void>();

function subscribeRecents(callback: () => void) {
  recentsListeners.add(callback);
  return () => {
    recentsListeners.delete(callback);
  };
}

function readRecents(): string {
  if (recentsCache !== null) return recentsCache;
  try {
    recentsCache = localStorage.getItem(RECENTS_KEY) ?? "[]";
  } catch {
    recentsCache = "[]";
  }
  return recentsCache;
}

function writeRecents(next: string[]) {
  recentsCache = JSON.stringify(next);
  try {
    localStorage.setItem(RECENTS_KEY, recentsCache);
  } catch {
    /* session only */
  }
  for (const listener of recentsListeners) listener();
}

function parseRecents(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}

function normalise(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function CommandPalette({
  onClose,
  nav,
  commands,
  initialQuery = "",
}: {
  onClose: () => void;
  nav: NavGroup[];
  commands: CommandEntry[];
  initialQuery?: string;
}) {
  const { locale, t } = useI18n();
  const [q, setQ] = useState(initialQuery);
  const [palette, setPalette] = useState<PaletteResult | null>(null);
  const [index, setIndex] = useState(0);
  // Every response carries the request id it belongs to. A slow answer for an
  // older query is dropped instead of replacing rows for the new one.
  const requestId = useRef(0);
  const recentsRaw = useSyncExternalStore(subscribeRecents, readRecents, () => "[]");
  const recents = parseRecents(recentsRaw);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    document.documentElement.classList.add("ddx-palette-open");
    return () => {
      document.documentElement.classList.remove("ddx-palette-open");
      // WebKit does not focus a button clicked with a pointer, so the previous
      // focus can be <body>. Fall back to the search trigger that opens the palette.
      const fallback = document.querySelector<HTMLElement>("button.search-trigger");
      const target =
        previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected
          ? previousFocus
          : fallback;
      target?.focus();
    };
  }, []);

  const remember = useCallback((value: string) => {
    const term = value.trim();
    if (term.length < 2) return;
    const previous = parseRecents(readRecents());
    writeRecents([term, ...previous.filter((item) => normalise(item) !== normalise(term))].slice(0, 6));
  }, []);

  // Close the palette inside the navigation transition. Closing it first would
  // remove the preview before its card/logo/title exist in the old snapshot.
  const go = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, href: string, types: string[]) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      remember(q);
      startTransition(() => {
        onClose();
        router.push(href, { transitionTypes: types });
      });
    },
    [onClose, q, remember, router],
  );

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const id = ++requestId.current;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/palette?q=${encodeURIComponent(term)}&limit=8`, {
          signal: controller.signal,
          headers: { "x-ddx-locale": locale },
        });
        if (!response.ok) throw new Error("palette failed");
        const data = (await response.json()) as PaletteResult;
        if (requestId.current !== id) return;
        setPalette(data);
        setIndex(0);
      } catch {
        /* aborted or offline: no rows from an older query are kept */
      }
    }, 110);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [locale, q]);

  const query = normalise(q);
  const matchingCommands = useMemo(() => {
    if (!query) return [];
    return commands.filter((entry) => {
      const haystack = normalise(`${entry.label} ${entry.hint ?? ""}`);
      return haystack.includes(query);
    });
  }, [commands, query]);

  const matchingPages = useMemo(() => {
    const pages = NAV_AREAS.flatMap((area) => [
      { href: area.href, label: area.label, hint: area.description },
      ...area.items.map((item) => ({ href: item.href, label: item.label, hint: item.hint })),
    ]);
    const unique = Array.from(new Map(pages.map((page) => [page.href, page])).values());
    if (!query) return unique.slice(0, 5);
    return unique.filter((page) => {
      const haystack = normalise(
        `${page.label} ${page.hint} ${(NAV_SEARCH_ALIASES[page.href] ?? []).join(" ")}`,
      );
      return haystack.includes(query);
    });
  }, [query]);

  const groups = useMemo(() => {
    // The server has already ordered direct matches before alternatives and
    // removed duplicate hrefs. Pages and commands stay local because they come
    // from the same navigation configuration the rail uses.
    const list: PaletteGroup[] = [];
    const pageGroup: PaletteGroup | null = matchingPages.length > 0
      ? {
          label: query ? t("palette.pages") : t("palette.goTo"),
          rows: matchingPages.map((page) => ({ ...page, kind: "page" })),
        }
      : null;
    // A destination named in full ("sistemas operativos") is the answer, not
    // the tenth row after records that share one word. Put pages first only in
    // that case; guidance rows still lead ordinary catalogue queries.
    const pageFirst = Boolean(
      pageGroup &&
        matchingPages.some((page) =>
          [page.label, page.hint, ...(NAV_SEARCH_ALIASES[page.href] ?? [])].some(
            (value) => normalise(value).includes(query),
          ),
        ),
    );
    if (pageFirst && pageGroup) list.push(pageGroup);
    if (palette) list.push(...palette.groups.map((group) => ({ ...group })));
    if (!pageFirst && pageGroup) list.push(pageGroup);
    for (const [kind, label] of [
      ["style", t("palette.styles")],
      ["prompt", t("palette.prompts")],
      ["trail", t("palette.trails")],
    ] as const) {
      const rows = matchingCommands
        .filter((entry) => entry.kind === kind)
        .slice(0, 5)
        .map((entry) => ({ href: entry.href, label: entry.label, hint: entry.hint ?? "", kind }));
      if (rows.length > 0) list.push({ label, rows });
    }
    if (query.length > 1) {
      list.push({
        label: t("palette.ai"),
        rows: [
          {
            href: `/assistant?q=${encodeURIComponent(q)}`,
            label: `${t("palette.askAi")} “${q}”`,
            hint: t("palette.answerHint"),
            kind: "ai",
          },
        ],
      });
    }
    return dedupePaletteGroups(list);
  }, [matchingCommands, matchingPages, palette, q, query, t]);

  const rows = groups.flatMap((group) => group.rows);
  const selected = rows[index];
  const selectedResource = selected?.kind === "resource"
    ? palette?.resources.find((resource) => `/resources/${resource.slug}` === selected.href)
    : undefined;

  // Warm the destination while the preview is on screen so the incoming card
  // can be part of the same morph instead of arriving after the transition.
  useEffect(() => {
    if (selected?.href?.startsWith("/")) router.prefetch(selected.href);
  }, [router, selected?.href]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        const root = shellRef.current;
        if (!root) return;
        const focusable = [...root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        )].filter((node) => node.offsetParent !== null);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      } else if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setIndex((i) => Math.min(i + 1, Math.max(rows.length - 1, 0)));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setIndex((i) => Math.max(i - 1, 0));
      } else if (event.key === "Enter") {
        event.preventDefault();
        const target = document.querySelector<HTMLElement>(`[data-cmd-index="${index}"]`);
        if (target) {
          remember(q);
          target.click();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, rows.length, onClose, q, remember]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-cmd-index="${index}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [index]);

  let cursor = 0;

  return (
    <div className="fixed inset-0 z-100 flex items-start justify-center px-3 pt-[11vh]">
      <button className="palette-backdrop absolute inset-0 bg-bg-deep/80 backdrop-blur-md" aria-label={t("palette.close")} onClick={onClose} tabIndex={-1} />
      <div
        ref={shellRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("palette.title")}
        className="palette-shell palette-shell--wide ddx-glass relative w-full overflow-hidden rounded-2xl shadow-2xl"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3.5">
          <Search size={17} className="text-fg-faint" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setIndex(0);
              setPalette(null);
            }}
            placeholder={t("palette.placeholder")}
            aria-label={t("palette.search")}
            className="w-full bg-transparent text-[calc(15px*var(--ts))] outline-none placeholder:text-fg-faint"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[calc(12px*var(--ts))] text-fg-faint">ESC</kbd>
        </div>

        <div className="palette-body">
        <div ref={listRef} className="max-h-[58vh] overflow-y-auto p-2">
          {query.length === 0 && recents.length > 0 && (
            <div className="mb-1">
              <p className="px-2 pb-1 pt-1.5 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
                {t("palette.recent")}
              </p>
              <div className="flex flex-wrap gap-1 px-1 pb-2">
                {recents.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setPalette(null);
                      setIndex(0);
                      setQ(term);
                      inputRef.current?.focus();
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-2 pb-1 pt-2 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
                {group.label}
              </p>
              {group.note && (
                <p className="px-2 pb-1 text-[calc(11px*var(--ts))] leading-snug text-fg-faint">{group.note}</p>
              )}
              {group.rows.map((row) => {
                const rowIndex = cursor++;
                const active = index === rowIndex;
                return (
                  <Link
                    key={`${row.kind}-${row.href}-${rowIndex}`}
                    href={row.href}
                    data-cmd-index={rowIndex}
                    data-query={q}
                    onMouseEnter={() => setIndex(rowIndex)}
                    onClick={(event) =>
                      go(
                        event,
                        row.href,
                                                  row.kind === "resource"
                            ? ["search-result", "resource-open"]
                            : row.kind === "library"
                              ? ["search-result", "library-open"]
                              : ["search-result"],
                      )
                    }
                    className={clsx(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-[calc(14px*var(--ts))]",
                      active ? "bg-accent/10 text-fg" : "text-fg-muted hover:bg-surface-2",
                    )}
                  >
                    <KindIcon kind={row.kind} />
                    <span className="min-w-0 flex-1 truncate font-medium">{row.label}</span>
                    <span className="hidden truncate text-[calc(12px*var(--ts))] text-fg-faint sm:block">{row.hint}</span>
                    <ArrowUpRight size={12} className="shrink-0 text-fg-faint" />
                  </Link>
                );
              })}
            </div>
          ))}

          {query.length > 0 && palette?.empty && (
            <div className="px-2 py-6 text-center text-[calc(13.5px*var(--ts))] text-fg-muted">
              {t("palette.noResults")} “{q}”.{" "}
              <Link href={`/library?q=${encodeURIComponent(q)}`} className="text-accent hover:underline">
                {t("palette.seeCatalogue")}
              </Link>
            </div>
          )}

          {query.length === 0 && (
            <>
              <p className="px-2 pb-1 pt-3 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
                {t("palette.quick")}
              </p>
              <div className="grid grid-cols-2 gap-1 px-1 pb-1">
                {[
                  { href: "/assistant", label: t("palette.ask"), hint: t("palette.withSources") },
                  { href: "/collections", label: t("palette.editorial"), hint: t("palette.withCriteria") },
                  { href: "/build", label: locale === "en" ? "Build project" : "Criar projeto", hint: locale === "en" ? "idea → tasks" : "ideia → tarefas" },
                  { href: "/vision", label: "Build My Vision", hint: "gerar plano" },
                  { href: "/workspace", label: "Workspace", hint: "projetos locais" },
                ].map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-[calc(13px*var(--ts))] text-fg-muted hover:bg-surface-2 hover:text-fg"
                  >
                    <Sparkles size={12} className="text-accent" />
                    <span className="truncate">{action.label}</span>
                    <span className="ml-auto hidden font-mono text-[calc(11px*var(--ts))] text-fg-faint sm:block">{action.hint}</span>
                  </Link>
                ))}
              </div>
              <p className="px-2 pb-1 pt-3 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
                Categorias
              </p>
              <div className="grid grid-cols-2 gap-1 px-1 pb-1">
                {nav
                  .flatMap((g) => g.categories.filter((c) => c.count > 0).slice(0, 3))
                  .slice(0, 8)
                  .map((c) => (
                    <Link
                      key={c.slug}
                      href={`/explore?category=${encodeURIComponent(c.slug)}`}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-[calc(13px*var(--ts))] text-fg-muted hover:bg-surface-2 hover:text-fg"
                    >
                      <Icon name={c.icon} size={12} className="text-fg-faint" />
                      <span className="truncate">{c.name}</span>
                    </Link>
                  ))}
              </div>
            </>
          )}
        </div>

        <aside className="palette-preview" aria-live="polite">
          {selectedResource ? (
            <ViewTransition name={`resource-card-${selectedResource.slug}`} share="morph" default="none">
              <div className="rounded-xl border border-line bg-surface/70 p-3">
                <div className="palette-preview__mark flex items-center justify-between">
                  <ViewTransition name={`resource-logo-${selectedResource.slug}`} share="morph" default="none">
                    <ResourceMark slug={selectedResource.slug} name={selectedResource.name} size={38} />
                  </ViewTransition>
                  <span className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">{locale === "en" ? "preview" : "pré-visualização"}</span>
                </div>
                <p className="mt-3 font-display text-[calc(20px*var(--ts))] font-semibold leading-tight text-fg">
                  <ViewTransition name={`resource-title-${selectedResource.slug}`} share="text-morph" default="none">
                    <span>{selectedResource.name}</span>
                  </ViewTransition>
                </p>
                <p className="mt-1.5 line-clamp-4 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{locale === "en" ? selectedResource.summaryEn : selectedResource.summary}</p>
                <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-[calc(11.5px*var(--ts))]">
                  <div><dt className="text-fg-faint">{locale === "en" ? "Price" : "Preço"}</dt><dd className="mt-0.5 text-fg-muted">{selectedResource.pricing}</dd></div>
                  <div><dt className="text-fg-faint">{locale === "en" ? "Licence" : "Licença"}</dt><dd className="mt-0.5 truncate text-fg-muted">{selectedResource.license}</dd></div>
                  <div className="col-span-2"><dt className="text-fg-faint">{locale === "en" ? "Platforms" : "Plataformas"}</dt><dd className="mt-0.5 text-fg-muted">{selectedResource.platforms.join(" · ")}</dd></div>
                </dl>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <Link
                    href={selected?.href ?? "/explore"}
                    data-query={q}
                    onClick={(event) => go(event, selected?.href ?? "/explore", ["search-result", "resource-open"])}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-accent px-3 text-[calc(12px*var(--ts))] font-semibold text-accent-ink"
                  >
                    {locale === "en" ? "Open entry" : "Abrir ficha"} <ArrowRight size={12} />
                  </Link>
                  <a
                    href={selectedResource.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
                  >
                    site <ArrowUpRight size={11} />
                  </a>
                </div>
              </div>
            </ViewTransition>
          ) : (
            <div className="rounded-xl border border-line bg-surface/50 p-4">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-accent">
                <KindIcon kind={selected?.kind ?? "page"} />
              </span>
              <p className="mt-3 text-[calc(14px*var(--ts))] font-semibold text-fg">{selected?.label ?? "Pesquisa universal"}</p>
              <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {selected?.hint ?? "Procura por objetivo, em português ou inglês. Ferramentas, skills, efeitos, percursos e páginas no mesmo lugar."}
              </p>
              {selected && (
                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
                  <Link
                    href={selected.href}
                    onClick={() => remember(q)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-accent px-3 text-[calc(12px*var(--ts))] font-semibold text-accent-ink"
                  >
                    {selected.kind === "effect" ? "Abrir demonstração" : selected.kind === "page" ? "Abrir página" : "Abrir resultado"}
                    <ArrowRight size={12} />
                  </Link>
                  <Link
                    href={`/explore?q=${encodeURIComponent(q || selected.label)}`}
                    onClick={() => remember(q)}
                    className="inline-flex min-h-9 items-center rounded-lg border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
                  >
                    Ver no catálogo
                  </Link>
                </div>
              )}
              <p className="mt-4 border-t border-line pt-3 font-mono text-[calc(10.5px*var(--ts))] uppercase leading-relaxed tracking-[0.08em] text-fg-faint">
                ↑ ↓ percorrer<br />↵ abrir<br />esc fechar
              </p>
            </div>
          )}
        </aside>
        </div>

        <div className="flex items-center justify-between border-t border-line px-3.5 py-2 text-[calc(12px*var(--ts))] text-fg-faint">
          <span>↑↓ navegar · ↵ abrir · esc fechar</span>
          <span className="font-mono">{rows.length} {rows.length === 1 ? "resultado" : "resultados"}</span>
        </div>
      </div>
    </div>
  );
}

function KindIcon({ kind }: { kind: string }) {
  const size = 13;
  if (kind === "style") return <SwatchBook size={size} className="text-fg-faint" />;
  if (kind === "prompt") return <MessageSquare size={size} className="text-fg-faint" />;
  if (kind === "trail") return <BookOpen size={size} className="text-fg-faint" />;
  if (kind === "resource") return <Package size={size} className="text-fg-faint" />;
  if (kind === "ai") return <Sparkles size={size} className="text-accent" />;
  if (kind === "effect") return <FlaskConical size={size} className="text-fg-faint" />;
  return <Compass size={size} className="text-fg-faint" />;
}
