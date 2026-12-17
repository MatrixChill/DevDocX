"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Images, LayoutGrid, List, Rows3, Search, SlidersHorizontal, X } from "lucide-react";
import clsx from "clsx";
import { buildSearchString, toggleInList, type RawSearchParams } from "@/lib/query";
import type { Query } from "@/lib/search";
import {
  LICENSE_LABELS,
  LICENSE_LABELS_EN,
  PLATFORM_LABELS,
  PRICING_LABELS,
  PRICING_LABELS_EN,
} from "@/lib/types";
import {
  FEATURE_LABELS,
  FEATURE_LABELS_EN,
  STYLE_LABELS,
  STYLE_LABELS_EN,
} from "@/lib/facets";
import { useI18n } from "@/lib/i18n";
import type { ViewMode } from "@/components/resource-item";

const PRICING = ["free", "freemium", "student", "trial", "usage", "paid"] as const;
const LICENSE = ["open", "source-available", "proprietary"] as const;
const PLATFORMS = ["win", "mac", "linux", "web", "android", "ios", "cli"] as const;
const STYLES = Object.keys(STYLE_LABELS);
const FEATURES = Object.keys(FEATURE_LABELS);
const COMPAT = [
  "claude-code",
  "codex",
  "opencode",
  "cursor",
  "vscode",
  "jetbrains",
  "copilot",
  "ollama",
  "github",
];

/** Presets only use filters that exist in the data; none of them promises a ranking. */
const PRESETS: { label: string; labelEn: string; href: string }[] = [
  { label: "Tudo gratuito", labelEn: "All free", href: "/explore?pricing=free" },
  { label: "Open source", labelEn: "Open source", href: "/explore?license=open" },
  { label: "Sem conta obrigatória", labelEn: "No account required", href: "/explore?feature=no-account" },
  { label: "Compatível com Windows", labelEn: "Windows compatible", href: "/explore?platform=win" },
  { label: "Skills para Claude Code", labelEn: "Skills for Claude Code", href: "/explore?compat=claude-code" },
  { label: "Extensões para VS Code", labelEn: "Extensions for VS Code", href: "/explore?compat=vscode" },
  { label: "Liquid Glass com React", labelEn: "Liquid Glass with React", href: "/explore?tag=liquid-glass&q=react" },
];

const SORT_LABELS: Record<string, string> = {
  relevance: "Relevância",
  name: "Alfabética",
  verified: "Verificação recente",
  added: "Curadoria",
};

const SORT_LABELS_EN: Record<string, string> = {
  relevance: "Relevance",
  name: "Alphabetical",
  verified: "Recently verified",
  added: "Curated",
};

export function FilterBar({ query, view, total }: { query: Query; view: ViewMode; total: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const [openFacet, setOpenFacet] = useState<string | null>(null);
  /** Position to restore when a filter navigation swaps a shorter grid in. */
  const pendingScroll = useRef<number | null>(null);
  const [more, setMore] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { locale } = useI18n();
  const en = locale === "en";
  const pricingLabels = en ? PRICING_LABELS_EN : PRICING_LABELS;
  const licenseLabels = en ? LICENSE_LABELS_EN : LICENSE_LABELS;
  const featureLabels = en ? FEATURE_LABELS_EN : FEATURE_LABELS;
  const styleLabels = en ? STYLE_LABELS_EN : STYLE_LABELS;
  const sortLabels = en ? SORT_LABELS_EN : SORT_LABELS;

  const raw: RawSearchParams = useMemo(() => Object.fromEntries(params.entries()), [params]);
  const essentialActive = query.pricing.length + query.license.length + query.platform.length;
  const extraActive = query.tag.length + query.feature.length + query.compat.length;

  const go = useCallback(
    (patch: Record<string, string | string[] | null>) => {
      // The grid can shrink while the new results arrive, and the browser then
      // clamps the position to zero. Remember it before the navigation so the
      // visitor stays where they were reading.
      pendingScroll.current = typeof window === "undefined" ? null : window.scrollY;
      const qs = buildSearchString(raw, { ...patch, page: null });
      router.push(`/explore${qs}`, { scroll: false });
    },
    [raw, router],
  );

  useEffect(() => {
    const target = pendingScroll.current;
    if (target === null || target === 0) return;
    pendingScroll.current = null;
    const frame = window.requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - target) > 4) window.scrollTo({ top: target, behavior: "instant" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [params]);

  function removeOne(kind: string, value: string) {
    const current = (raw[kind] as string | undefined)?.split(",").filter(Boolean) ?? [];
    go({ [kind]: toggleInList(current, value) });
  }

  const removals: { kind: string; value: string; label: string }[] = [
    ...query.pricing.map((v) => ({ kind: "pricing", value: v, label: pricingLabels[v as never] ?? v })),
    ...query.license.map((v) => ({ kind: "license", value: v, label: licenseLabels[v as never] ?? v })),
    ...query.platform.map((v) => ({ kind: "platform", value: v, label: PLATFORM_LABELS[v as never] ?? v })),
    ...query.tag.map((v) => ({ kind: "tag", value: v, label: styleLabels[v] ?? v })),
    ...query.feature.map((v) => ({ kind: "feature", value: v, label: featureLabels[v] ?? v })),
    ...query.compat.map((v) => ({ kind: "compat", value: v, label: v })),
  ];

  const facetProps = { go, openFacet, setOpenFacet, en };

  const content = (
    <>
      <div className="flex flex-wrap items-center gap-1.5">
        <Facet {...facetProps} id="pricing" label={en ? "Price" : "Preço"} count={query.pricing.length}>
          {PRICING.map((p) => (
            <Toggle key={p} active={query.pricing.includes(p)} onClick={() => go({ pricing: toggleInList(query.pricing, p) })}>
              {pricingLabels[p]}
            </Toggle>
          ))}
        </Facet>
        <Facet {...facetProps} id="license" label={en ? "Licence" : "Licença"} count={query.license.length}>
          {LICENSE.map((l) => (
            <Toggle key={l} active={query.license.includes(l)} onClick={() => go({ license: toggleInList(query.license, l) })}>
              {licenseLabels[l]}
            </Toggle>
          ))}
        </Facet>
        <Facet {...facetProps} id="platform" label={en ? "System" : "Sistema"} count={query.platform.length}>
          {PLATFORMS.map((p) => (
            <Toggle key={p} active={query.platform.includes(p)} onClick={() => go({ platform: toggleInList(query.platform, p) })}>
              {PLATFORM_LABELS[p]}
            </Toggle>
          ))}
        </Facet>

        <button
          type="button"
          onClick={() => setMore((value) => !value)}
          aria-expanded={more}
          className={clsx(
            "inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[calc(13px*var(--ts))] transition",
            extraActive > 0
              ? "border-accent/40 bg-accent/10 text-accent"
              : "border-line bg-surface text-fg-muted hover:text-fg",
          )}
        >
          <SlidersHorizontal size={13} />
          {en ? "More filters" : "Mais filtros"}
          {extraActive > 0 && <span className="font-mono text-[calc(12px*var(--ts))]">({extraActive})</span>}
          <ChevronDown size={12} className={clsx("transition", more && "rotate-180")} />
        </button>

        {essentialActive + extraActive > 0 && (
          <button
            type="button"
            onClick={() => go({ pricing: null, license: null, platform: null, tag: null, feature: null, compat: null })}
            className="ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-2 text-[calc(12.5px*var(--ts))] text-fg-faint hover:text-danger"
          >
            <X size={12} /> {en ? "clear all" : "limpar tudo"}
          </button>
        )}
      </div>

      {more && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-surface/50 p-2">
          <Facet {...facetProps} id="tag" label={en ? "Style" : "Estilo"} count={query.tag.length}>
            {STYLES.map((s) => (
              <Toggle key={s} active={query.tag.includes(s)} onClick={() => go({ tag: toggleInList(query.tag, s) })}>
                {styleLabels[s]}
              </Toggle>
            ))}
          </Facet>
          <Facet {...facetProps} id="feature" label={en ? "Feature" : "Funcionalidade"} count={query.feature.length}>
            {FEATURES.map((f) => (
              <Toggle key={f} active={query.feature.includes(f)} onClick={() => go({ feature: toggleInList(query.feature, f) })}>
                {featureLabels[f]}
              </Toggle>
            ))}
          </Facet>
          <Facet {...facetProps} id="compat" label={en ? "Ecosystem" : "Ecossistema"} count={query.compat.length}>
            {COMPAT.map((c) => (
              <Toggle key={c} active={query.compat.includes(c)} onClick={() => go({ compat: toggleInList(query.compat, c) })}>
                {c}
              </Toggle>
            ))}
          </Facet>
        </div>
      )}
    </>
  );

  return (
    <div className="sticky top-16 z-30 -mx-5 border-b border-line bg-bg/92 px-5 py-2.5 backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <form action="/explore" className="relative min-w-0 flex-1 sm:max-w-[340px]">
          <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-faint" />
          <input
            type="search"
            name="q"
            defaultValue={query.q}
            placeholder={en ? "Name, category or goal…" : "Nome, categoria ou objetivo…"}
            aria-label={en ? "Search the catalogue" : "Pesquisar no catálogo"}
            className="h-9 w-full rounded-lg border border-line bg-surface pl-8 pr-2.5 text-[calc(13.5px*var(--ts))] outline-none placeholder:text-fg-faint focus:border-accent/50"
          />
          {query.category && <input type="hidden" name="category" value={query.category} />}
        </form>

        <select
          aria-label={en ? "Sort" : "Ordenar"}
          value={query.sort}
          onChange={(e) => go({ sort: e.target.value })}
          className="hidden h-9 rounded-lg border border-line bg-surface px-2 text-[calc(13px*var(--ts))] text-fg-muted outline-none sm:block"
        >
          {Object.entries(sortLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <div className="flex h-9 items-center rounded-lg border border-line bg-surface p-0.5">
          <ViewButton view={view} value="list" label={en ? "List" : "Lista"}>
            <List size={14} />
          </ViewButton>
          <ViewButton view={view} value="compact" label={en ? "Compact" : "Compacta"}>
            <Rows3 size={14} />
          </ViewButton>
          <ViewButton view={view} value="cards" label={en ? "Cards" : "Cartões"}>
            <LayoutGrid size={14} />
          </ViewButton>
          <ViewButton view={view} value="gallery" label={en ? "Gallery" : "Galeria"}>
            <Images size={14} />
          </ViewButton>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-[calc(13px*var(--ts))] text-fg-muted lg:hidden"
        >
          <SlidersHorizontal size={14} />
          {en ? "Filters" : "Filtros"}
          {essentialActive + extraActive > 0 && (
            <span className="rounded-full bg-accent px-1.5 text-[calc(12px*var(--ts))] font-semibold text-accent-ink">
              {essentialActive + extraActive}
            </span>
          )}
        </button>

        <span className="ml-auto hidden font-mono text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint sm:block">
          {total} {en ? (total === 1 ? "result" : "results") : total === 1 ? "resultado" : "resultados"}
        </span>
      </div>

      <div className="mt-2 hidden lg:block">{content}</div>
      {mobileOpen && <div className="mt-2 lg:hidden">{content}</div>}

      {removals.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1">
          {removals.map((r) => (
            <button
              key={`${r.kind}-${r.value}`}
              type="button"
              onClick={() => removeOne(r.kind, r.value)}
              className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[calc(12px*var(--ts))] text-accent"
            >
              {r.label}
              <X size={10} />
            </button>
          ))}
        </div>
      )}

      <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto">
        <span className="shrink-0 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
          {en ? "Suggestions" : "Sugestões"}
        </span>
        {PRESETS.map((preset) => (
          <Link
            key={preset.href}
            href={preset.href}
            className="shrink-0 rounded-full border border-line bg-surface/60 px-2.5 py-1 text-[calc(12.5px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
          >
            {en ? preset.labelEn : preset.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function Facet({
  id,
  label,
  count,
  children,
  openFacet,
  setOpenFacet,
  en,
}: {
  id: string;
  label: string;
  count: number;
  children: React.ReactNode;
  go: unknown;
  openFacet: string | null;
  setOpenFacet: (v: string | null) => void;
  en: boolean;
}) {
  const open = openFacet === id;
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // A popover that ignores Escape traps the keyboard: close it and put the
  // focus back on the control that opened it.
  useEffect(() => {
    if (!open) return;
    // Opening a facet must not scroll the sticky filter row or the page.
    panel.current?.focus({ preventScroll: true });
  }, [open]);

  const close = () => {
    setOpenFacet(null);
    // Keep the page where the visitor was reading: focus must not scroll the
    // sticky filter row back to the top of the document.
    trigger.current?.focus({ preventScroll: true });
  };

  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.preventDefault();
        event.stopPropagation();
        close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpenFacet(open ? null : id)}
        aria-expanded={open}
        className={clsx(
          "inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-[calc(13px*var(--ts))] transition",
          count > 0 ? "border-accent/40 bg-accent/10 text-accent" : "border-line bg-surface text-fg-muted hover:text-fg",
        )}
      >
        {label}
        {count > 0 && <span className="font-mono text-[calc(12px*var(--ts))]">({count})</span>}
        <ChevronDown size={12} className={clsx("transition", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <button className="fixed inset-0 z-30 cursor-default" aria-label={en ? "Close" : "Fechar"} onClick={close} tabIndex={-1} />
          <div
            ref={panel}
            tabIndex={-1}
            role="group"
            aria-label={label}
            className="absolute left-0 top-10 z-40 max-h-[60vh] w-[280px] overflow-y-auto rounded-xl border border-line bg-surface p-3 shadow-xl outline-none"
          >
            <div className="flex flex-wrap gap-1.5">{children}</div>
            <button
              onClick={close}
              className="mt-2.5 w-full rounded-lg border border-line px-2 py-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg"
            >
              {en ? "close" : "fechar"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        "rounded-lg border px-2.5 py-1.5 text-[calc(12.5px*var(--ts))] transition",
        active ? "border-accent/50 bg-accent/15 text-accent" : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

function ViewButton({
  view,
  value,
  label,
  children,
}: {
  view: ViewMode;
  value: ViewMode;
  label: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const { locale } = useI18n();
  const en = locale === "en";
  const active = view === value;
  return (
    <button
      type="button"
      aria-label={en ? `${label} view` : `Vista ${label}`}
      aria-pressed={active}
      title={en ? `${label} view` : `Vista ${label}`}
      onClick={() => {
        const raw: RawSearchParams = Object.fromEntries(params.entries());
        const qs = buildSearchString(raw, { view: value });
        router.push(`/explore${qs}`, { scroll: false });
      }}
      className={clsx(
        "inline-flex h-8 w-8 items-center justify-center rounded transition",
        active ? "bg-surface-3 text-fg" : "text-fg-faint hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}
