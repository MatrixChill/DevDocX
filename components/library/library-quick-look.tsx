"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Eye, FolderPlus, Maximize2, Minimize2, Wand2, X } from "lucide-react";
import clsx from "clsx";
import { LibraryCardMedia } from "@/components/library/library-card-media";
import { SavedButton } from "@/components/saved-button";
import type { Locale } from "@/lib/i18n";
import { type LibraryItem, previewLabel, subcategoryFor } from "@/lib/library";
import { LIBRARY_LICENSE_EN } from "@/lib/library-copy-en";
import { addToCollection, createCollection, libraryRef, useSaved } from "@/lib/saved";

/**
 * Quick Look keeps the gallery in place. It is deliberately smaller than the
 * catalogue's Quick Preview: the library has no per-row install command, so the
 * panel shows the real preview mode, the source, the licence, and the two
 * actions that matter — save it, or open the full record.
 */
export function LibraryQuickLook({
  items,
  locale,
  activeId,
  onActiveChange,
}: {
  items: LibraryItem[];
  locale: Locale;
  activeId: string | null;
  onActiveChange: (id: string | null) => void;
}) {
  const en = locale === "en";
  const dialog = useRef<HTMLDialogElement>(null);
  const { collections } = useSaved();
  const [zoomed, setZoomed] = useState(false);
  const [addedTo, setAddedTo] = useState<string | null>(null);
  const [newCollection, setNewCollection] = useState("");
  const index = activeId ? items.findIndex((item) => item.id === activeId) : -1;
  const item = index >= 0 ? items[index] : null;
  const related = item
    ? items
        .filter((row) => row.id !== item.id)
        .map((row) => ({
          row,
          sameFamily: row.subcategory === item.subcategory,
          shared: row.tags.filter((tag) => item.tags.includes(tag)).length,
        }))
        .filter((entry) => entry.sameFamily || entry.shared > 0)
        .sort((a, b) => Number(b.sameFamily) - Number(a.sameFamily) || b.shared - a.shared)
        .slice(0, 3)
    : [];

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (item && !node.open) node.showModal();
    if (!item && node.open) node.close();
  }, [item]);

  // A modal dialog makes the page inert but lets the wheel scroll it in some
  // browsers. Lock it, then put the reader back exactly where they were: the
  // gallery, its filters and its page all stay in place (D16).
  const openId = item?.id ?? null;
  useEffect(() => {
    if (!openId) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const offset = window.scrollY;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previousOverflow;
      if (Math.abs(window.scrollY - offset) > 1) window.scrollTo(0, offset);
    };
  }, [openId]);

  function close() {
    onActiveChange(null);
    setZoomed(false);
  }

  function move(step: number) {
    if (index < 0) return;
    const next = index + step;
    if (next < 0 || next >= items.length) return;
    setZoomed(false);
    onActiveChange(items[next]!.id);
  }

  useEffect(() => {
    if (!item) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], .ddx-demo")) return;
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (step === 0) return;
      event.preventDefault();
      const nextIndex = index + step;
      if (nextIndex < 0 || nextIndex >= items.length) return;
      setZoomed(false);
      onActiveChange(items[nextIndex]!.id);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, index, items, onActiveChange]);

  return (
    <dialog
      ref={dialog}
      className="library-look"
      aria-labelledby="library-look-title"
      onClose={close}
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      {item && (
        <div className="library-look__panel">
          <header className="library-look__head">
            <div className="min-w-0 flex-1">
              <span className="library-look__counter">
                {index + 1} / {items.length}
              </span>
              <h2 id="library-look-title">{en && item.nameEn ? item.nameEn : item.name}</h2>
              <p>
                {item.sourceName} · {subcategoryFor(item, locale)} · {previewLabel(item.preview, locale)}
              </p>
            </div>
            <button type="button" onClick={close} aria-label={en ? "Close quick look" : "Fechar pré-visualização"} className="library-look__close">
              <X size={16} />
            </button>
          </header>

          <div className={clsx("library-look__media", zoomed && "is-zoomed")}>
            <LibraryCardMedia item={item} locale={locale} expanded />
          </div>

          <div className="library-look__body">
            <p>{en && item.descriptionEn ? item.descriptionEn : item.descriptionPt}</p>
            <div className="library-look__tags">
              {item.tags.slice(0, 6).map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <div className="library-look__actions">
              <button
                type="button"
                className="library-look__ghost"
                onClick={() => setZoomed((value) => !value)}
                aria-pressed={zoomed}
              >
                {zoomed ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                {zoomed ? (en ? "Fit" : "Ajustar") : (en ? "Enlarge" : "Ampliar")}
              </button>
              <SavedButton itemRef={libraryRef(item.id)} name={item.name} />
              <details className="library-look__collection">
                <summary className="library-look__ghost">
                  <FolderPlus size={13} /> {en ? "Collection" : "Coleção"}
                </summary>
                <div className="library-look__collection-menu">
                  {collections.length === 0 ? (
                    <p>{en ? "No personal collections yet." : "Ainda não tens coleções pessoais."}</p>
                  ) : (
                    collections.map((collection) => (
                      <button
                        key={collection.id}
                        type="button"
                        onClick={(event) => {
                          addToCollection(collection.id, libraryRef(item.id));
                          setAddedTo(collection.name);
                          event.currentTarget.closest("details")?.removeAttribute("open");
                          setTimeout(() => setAddedTo(null), 2200);
                        }}
                      >
                        {collection.name}
                        <span>{collection.items.length}</span>
                      </button>
                    ))
                  )}
                  <form
                    className="library-look__collection-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const name = newCollection.trim();
                      if (!name) return;
                      const before = new Set(collections.map((collection) => collection.id));
                      const next = createCollection(name);
                      const created = next.collections.find((collection) => !before.has(collection.id));
                      if (created) {
                        addToCollection(created.id, libraryRef(item.id));
                        setAddedTo(created.name);
                        setTimeout(() => setAddedTo(null), 2200);
                      }
                      setNewCollection("");
                      event.currentTarget.closest("details")?.removeAttribute("open");
                    }}
                  >
                    <input
                      value={newCollection}
                      onChange={(event) => setNewCollection(event.target.value)}
                      maxLength={60}
                      placeholder={en ? "New collection" : "Nova coleção"}
                      aria-label={en ? "Name for a new collection" : "Nome da nova coleção"}
                    />
                    <button type="submit" disabled={!newCollection.trim()}>
                      <FolderPlus size={12} /> {en ? "Create" : "Criar"}
                    </button>
                  </form>
                  <Link href="/favorites">{en ? "Manage collections" : "Gerir coleções"}</Link>
                </div>
              </details>
              {addedTo && (
                <span className="library-look__added" role="status">
                  {en ? `Added to ${addedTo}` : `Adicionado a ${addedTo}`}
                </span>
              )}
              <Link href={item.href} className="library-look__primary">
                {en ? "Full record" : "Ficha completa"} <ArrowUpRight size={13} />
              </Link>
              <Link href={`/prompts?q=${encodeURIComponent(item.name)}`} className="library-look__ghost">
                <Wand2 size={12} /> {en ? "Prompt" : "Prompt"}
              </Link>
              <a href={item.docsUrl ?? item.sourceUrl} target="_blank" rel="noreferrer noopener" className="library-look__ghost">
                <ExternalLink size={12} /> {en ? "Docs / source" : "Docs / fonte"}
              </a>
            </div>
            {related.length > 0 && (
              <div className="library-look__related">
                <span>{en ? "Because they share a family or technique" : "Porque partilham família ou técnica"}</span>
                <ul>
                  {related.map(({ row, sameFamily }) => (
                    <li key={row.id}>
                      <button type="button" onClick={() => onActiveChange(row.id)}>
                        <b>{en && row.nameEn ? row.nameEn : row.name}</b>
                        <em>{sameFamily ? (en ? "same family" : "mesma família") : (en ? "shared tags" : "tags em comum")}</em>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="library-look__foot">
              {locale === "en" ? LIBRARY_LICENSE_EN[item.license] ?? item.license : item.license}
              {item.licenseNote ? ` · ${item.licenseNote}` : ""}
            </p>
          </div>

          <footer className="library-look__nav">
            <button type="button" onClick={() => move(-1)} disabled={index <= 0}>
              <ArrowLeft size={13} /> {en ? "Previous" : "Anterior"}
            </button>
            <span>{en ? "← → to browse" : "← → para percorrer"}</span>
            <button type="button" onClick={() => move(1)} disabled={index >= items.length - 1}>
              {en ? "Next" : "Seguinte"} <ArrowRight size={13} />
            </button>
          </footer>
        </div>
      )}
    </dialog>
  );
}

/** The per-card trigger. Kept separate so the dialog lives once per grid. */
export function QuickLookButton({ name, onOpen, locale }: { name: string; onOpen: () => void; locale: Locale }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="library-card__quick"
      aria-haspopup="dialog"
      aria-label={`${locale === "en" ? "Quick look" : "Pré-visualizar"} ${name}`}
      title={locale === "en" ? "Quick look without leaving the gallery" : "Pré-visualizar sem sair da galeria"}
    >
      <Eye size={13} />
    </button>
  );
}
