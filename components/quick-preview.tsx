"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookmarkPlus, Eye, FileText, FolderPlus, Lock, Maximize2, Minimize2, Wand2, X } from "lucide-react";
import clsx from "clsx";
import { ResourcePreview } from "@/components/resource-preview";
import { FavoriteButton } from "@/components/favorite-button";
import { PricingBadge, LicenseBadge, PlatformList } from "@/components/ui";
import { addToCollection, createCollection, useSaved } from "@/lib/saved";
import type { QuickPreviewData } from "@/lib/quick-preview";
import type { PricingModel } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

/**
 * Quick Preview keeps the gallery in place. The native dialog provides the
 * focus trap, Escape handling and focus return; this component only adds the
 * scroll lock, the collection action and the panel layout.
 */
export function QuickPreview({
  data,
  previous,
  next,
  locale,
  variant = "icon",
}: {
  data: QuickPreviewData;
  previous?: QuickPreviewData | null;
  next?: QuickPreviewData | null;
  locale: Locale;
  variant?: "icon" | "button";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<QuickPreviewData>(data);
  const [zoomed, setZoomed] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const [collection, setCollection] = useState("");
  const { collections } = useSaved();
  const en = locale === "en";
  const view = active;

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  function show() {
    setActive(data);
    setAdded(null);
    setOpen(true);
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }

  function close() {
    ref.current?.close();
  }

  function onBackdrop(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) close();
  }

  function add() {
    if (!collection) return;
    addToCollection(collection, `resource:${view.slug}`);
    setAdded(collection);
  }

  function createAndAdd() {
    const name = view.categoryName;
    const nextCollection = createCollection(`${name}: ${view.name}`);
    const target = nextCollection.collections.at(-1);
    if (!target) return;
    addToCollection(target.id, `resource:${view.slug}`);
    setCollection(target.id);
    setAdded(target.id);
  }

  function go(nextView: QuickPreviewData | null | undefined) {
    if (!nextView) return;
    setActive(nextView);
    setAdded(null);
    setZoomed(false);
  }

  // Arrow keys browse the same list without closing the panel. They stay out of
  // the way of text fields, sliders and the demo canvas, which own their keys.
  function onKeyDown(event: React.KeyboardEvent<HTMLDialogElement>) {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select, [contenteditable], canvas, [role='slider'], .sig-lab, .ddx-demo")) return;
    if (event.key === "ArrowRight" && next) {
      event.preventDefault();
      go(next);
    } else if (event.key === "ArrowLeft" && previous) {
      event.preventDefault();
      go(previous);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        aria-label={`${en ? "Quick preview" : "Pré-visualizar"} ${data.name}`}
        title={en ? "Quick preview without leaving the gallery" : "Pré-visualização rápida sem sair da galeria"}
        className={clsx(
          "quick-preview-trigger",
          variant === "icon" ? "quick-preview-trigger--icon" : "quick-preview-trigger--button",
        )}
      >
        <Eye size={13} />
        {variant === "button" && <span>{en ? "Quick preview" : "Pré-visualizar"}</span>}
      </button>

      <dialog
        ref={ref}
        className="quick-preview"
        aria-labelledby={`qp-title-${view.slug}`}
        onClose={() => {
          setOpen(false);
          setZoomed(false);
        }}
        onCancel={() => {
          setOpen(false);
          setZoomed(false);
        }}
        onKeyDown={onKeyDown}
        onClick={onBackdrop}
      >
        {open && (
          <div className="quick-preview__panel">
            <header className="quick-preview__head">
              <span className="quick-preview__mark">
                {view.brand ? (
                  // eslint-disable-next-line @next/next/no-img-element -- trusted local brand SVG; the optimizer only accepts raster sources
                  <img src={view.brand.src} alt="" width={30} height={30} data-tone={view.brand.tone} decoding="async" />
                ) : (
                  <i>{view.name.slice(0, 2).toUpperCase()}</i>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="kicker">{view.categoryName}</p>
                <h2 id={`qp-title-${view.slug}`} className="quick-preview__title">{view.name}</h2>
              </div>
              <button type="button" onClick={close} className="quick-preview__close" aria-label={en ? "Close preview" : "Fechar pré-visualização"}>
                <X size={16} />
              </button>
            </header>

            {(previous || next) && (
              <nav className="quick-preview__nav" aria-label={en ? "Browse results" : "Percorrer resultados"}>
                <button type="button" onClick={() => go(previous)} disabled={!previous}>
                  <ArrowLeft size={13} /> {en ? "Previous" : "Anterior"}
                </button>
                <span>{en ? "← → without closing" : "← → sem fechar"}</span>
                <button type="button" onClick={() => go(next)} disabled={!next}>
                  {en ? "Next" : "Seguinte"} <ArrowRight size={13} />
                </button>
              </nav>
            )}

            <div className="quick-preview__scroll">
              <div className={clsx("quick-preview__stage", zoomed && "is-zoomed")}>
                <ResourcePreview resource={view} spec={view.spec} brand={view.brand} locale={en ? "en" : "pt"} />
                <button
                  type="button"
                  className="quick-preview__zoom"
                  aria-pressed={zoomed}
                  onClick={() => setZoomed((value) => !value)}
                  title={en ? "Enlarge the preview" : "Ampliar a pré-visualização"}
                >
                  {zoomed ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                  {zoomed ? (en ? "Fit" : "Ajustar") : (en ? "Enlarge" : "Ampliar")}
                </button>
              </div>

              <p className="quick-preview__summary">{view.summary}</p>

              <div className="quick-preview__badges">
                <PricingBadge pricing={view.pricing as PricingModel} locale={locale} />
                <LicenseBadge group={view.licenseGroup} license={view.license} locale={locale} />
                <PlatformList platforms={view.platforms} max={5} />
              </div>

              {view.install?.[0] && (
                <div className="quick-preview__command">
                  <span>{view.install[0].label}</span>
                  <code>{view.install[0].command}</code>
                </div>
              )}

              <div className="quick-preview__actions">
                <FavoriteButton slug={view.slug} name={view.name} />
                <Link href={`/resources/${view.slug}`} className="quick-preview__primary">
                  {en ? "Open full entry" : "Abrir ficha completa"} <ArrowUpRight size={13} />
                </Link>
                <a href={view.url} target="_blank" rel="noreferrer noopener" className="quick-preview__ghost">
                  {en ? "Official site" : "Site oficial"} <ArrowUpRight size={12} />
                </a>
                {view.docs && (
                  <a href={view.docs} target="_blank" rel="noreferrer noopener" className="quick-preview__ghost">
                    <FileText size={12} /> {en ? "Docs" : "Documentação"}
                  </a>
                )}
                <Link href={`/prompts?q=${encodeURIComponent(view.name)}`} className="quick-preview__ghost">
                  <Wand2 size={12} /> {en ? "Generate a prompt" : "Gerar um prompt"}
                </Link>
              </div>

              <div className="quick-preview__collections">
                <div className="flex items-center gap-1.5">
                  <BookmarkPlus size={13} className="text-fg-faint" />
                  <span className="text-[calc(12px*var(--ts))] font-medium">
                    {en ? "Add to a collection" : "Adicionar a uma coleção"}
                  </span>
                </div>
                {collections.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      value={collection}
                      onChange={(event) => {
                        setCollection(event.target.value);
                        setAdded(null);
                      }}
                      aria-label={en ? "Choose a collection" : "Escolher uma coleção"}
                      className="h-8 min-w-0 flex-1 rounded-md border border-line bg-surface px-2 text-[calc(12px*var(--ts))] text-fg"
                    >
                      <option value="">{en ? "Choose…" : "Escolher…"}</option>
                      {collections.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </select>
                    <button type="button" onClick={add} disabled={!collection} className="quick-preview__small">
                      {en ? "Add" : "Adicionar"}
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={createAndAdd} className="quick-preview__small inline-flex items-center gap-1">
                    <FolderPlus size={11} /> {en ? "Create a collection with this resource" : "Criar coleção com este recurso"}
                  </button>
                )}
                {added && (
                  <p className="text-[calc(11.5px*var(--ts))] text-ok">
                    {en ? "Added. The collection lives in Favourites." : "Adicionado. A coleção vive nos Favoritos."}{" "}
                    <Link href="/favorites" className="underline underline-offset-2">{en ? "Open" : "Abrir"}</Link>
                  </p>
                )}
              </div>

              {view.related.length > 0 && (
                <div className="quick-preview__related">
                  <p className="kicker">{en ? "Related, with a reason" : "Relacionados, com uma razão"}</p>
                  <ul>
                    {view.related.map((item) => (
                      <li key={item.slug}>
                        <Link href={`/resources/${item.slug}`} className="quick-preview__related-row">
                          <span className="quick-preview__related-mark">
                            {item.brand ? (
                              // eslint-disable-next-line @next/next/no-img-element -- trusted local brand SVG; the optimizer only accepts raster sources
                              <img src={item.brand.src} alt="" width={18} height={18} data-tone={item.brand.tone} loading="lazy" decoding="async" />
                            ) : (
                              <i>{item.name.slice(0, 2).toUpperCase()}</i>
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <b>{item.name}</b>
                            <em>{item.categoryName} · {item.reason}</em>
                          </span>
                          <ArrowUpRight size={12} className="shrink-0 text-fg-faint" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="quick-preview__note">
                <Lock size={11} /> {en
                  ? "Local representation, no third-party embed. The entry states its own verification date."
                  : "Representação local, sem embed de terceiros. A ficha declara a sua própria data de verificação."}
                {" "}<span className="font-mono">{view.verifiedAt}</span>
              </p>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
