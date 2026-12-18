"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderPlus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Demo } from "@/components/design/component-demo";
import { GalleryExperienceDemo } from "@/components/design/gallery-experience";
import { COMPONENT_BY_ID } from "@/lib/components";
import { COMPONENT_DETAIL_EN } from "@/lib/component-detail-en";
import { useI18n } from "@/lib/i18n";
import type { GalleryConfig, GalleryItem, PlatformGallery } from "@/lib/platform-galleries";
import {
  galleryItemCss,
  galleryItemPrompt,
  galleryRecipeFromItem,
  relatedGalleryItems,
  relatedPlatforms,
} from "@/lib/gallery-integration";
import { useSaved, toggleGallerySaved, updateGalleryConfig, galleryRef, addToCollection, toggleSaved } from "@/lib/saved";
import { saveMixerRecipe, mixerRef } from "@/lib/mixer-store";
import { readWorkspace, createProject, addItem, commitWorkspace } from "@/lib/workspace";

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function PlatformGalleryView({ gallery }: { gallery: PlatformGallery }) {
  const { locale } = useI18n();
  const router = useRouter();
  const en = locale === "en";
  const { state, items, collections } = useSaved();
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(gallery.items[0]?.id ?? "");
  const [draft, setDraft] = useState<GalleryConfig | null>(null);
  const [notice, setNotice] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const asideRef = useRef<HTMLElement>(null);

  // Deep links from the reference analyser, palette and assistant: ?item=<id>.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("item");
    if (!id) return;
    if (gallery.items.some((item) => item.id === id)) {
      const timer = window.setTimeout(() => {
        setSelectedId(id);
        if (window.matchMedia("(max-width: 1023px)").matches) {
          window.setTimeout(() => asideRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
        }
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [gallery.items]);

  const savedMap = useMemo(() => {
    const map: Record<string, GalleryConfig> = {};
    for (const entry of items) {
      if (!entry.ref.startsWith("gallery:")) continue;
      const id = entry.ref.slice("gallery:".length);
      const config = state.gallery[id];
      if (config) map[id] = config;
    }
    return map;
  }, [items, state.gallery]);

  const selected = useMemo(
    () => gallery.items.find((item) => item.id === selectedId) ?? gallery.items[0],
    [gallery.items, selectedId],
  );

  const defaultConfig: GalleryConfig = selected?.config ?? {
    accent: gallery.accent,
    speed: 1,
    density: 2,
    label: selected?.id ?? gallery.slug,
  };
  const activeConfig: GalleryConfig = draft ?? (selected ? savedMap[selected.id] : undefined) ?? defaultConfig;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return gallery.items.filter((item) => {
      if (category === "saved") {
        if (!savedMap[item.id]) return false;
      } else if (category !== "all" && item.category !== category) {
        return false;
      }
      if (!needle) return true;
      return (
        item.title.pt.toLowerCase().includes(needle) ||
        item.title.en.toLowerCase().includes(needle) ||
        item.summary.pt.toLowerCase().includes(needle) ||
        item.summary.en.toLowerCase().includes(needle)
      );
    });
  }, [category, gallery.items, query, savedMap]);

  const grouped = useMemo(() => {
    if (category !== "all" || query.trim()) return null;
    return gallery.categories
      .map((cat) => ({ category: cat, items: filtered.filter((item) => item.category === cat.id) }))
      .filter((group) => group.items.length > 0);
  }, [category, filtered, gallery.categories, query]);

  const savedCount = Object.keys(savedMap).length;
  const isSaved = Boolean(selected && savedMap[selected.id]);
  const selectedComponent = selected?.componentId ? COMPONENT_BY_ID.get(selected.componentId) : undefined;
  const related = selected ? relatedGalleryItems(selected, gallery, 3) : [];
  const otherPlatforms = relatedPlatforms(gallery, 3);

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2200);
  }

  function updateConfig(patch: Partial<GalleryConfig>) {
    if (!selected) return;
    const next = { ...activeConfig, ...patch };
    setDraft(next);
    if (isSaved) updateGalleryConfig(selected.id, next);
  }

  function toggleSave() {
    if (!selected) return;
    if (isSaved) {
      toggleGallerySaved(selected.id, activeConfig);
      flash(en ? "Removed from saved items." : "Removido dos itens guardados.");
    } else {
      toggleGallerySaved(selected.id, activeConfig);
      setDraft(null);
      flash(en ? "Saved in Favorites and Collections." : "Guardado em Favoritos e Coleções.");
    }
  }

  function resetConfig() {
    if (!selected) return;
    if (isSaved) {
      updateGalleryConfig(selected.id, defaultConfig);
      setDraft(defaultConfig);
    } else {
      setDraft(null);
    }
    flash(en ? "Values restored." : "Valores repostos.");
  }

  function selectItem(id: string) {
    setSelectedId(id);
    setDraft(null);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
      window.setTimeout(() => asideRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
    }
  }

  async function copyText(text: string, message: string) {
    try {
      await navigator.clipboard.writeText(text);
      flash(message);
    } catch {
      flash(en ? "Clipboard unavailable in this browser." : "Área de transferência indisponível neste browser.");
    }
  }

  function addToBoard() {
    if (!selected || !collectionId) return;
    if (!isSaved) toggleGallerySaved(selected.id, activeConfig);
    addToCollection(collectionId, galleryRef(selected.id));
    const target = collections.find((collection) => collection.id === collectionId);
    flash(en ? `Added to “${target?.name ?? "board"}”.` : `Adicionado a “${target?.name ?? "board"}”.`);
  }

  function composeInMixer() {
    if (!selected) return;
    const recipe = galleryRecipeFromItem(gallery, selected, activeConfig, locale);
    const entry = saveMixerRecipe(recipe);
    const ref = mixerRef(entry.id);
    if (!items.some((item) => item.ref === ref)) toggleSaved(ref);
    router.push(`/mixer?recipe=${encodeURIComponent(entry.id)}`);
  }

  function addToWorkspace() {
    if (!selected) return;
    try {
      const title = en ? selected.title.en : selected.title.pt;
      let workspace = createProject(readWorkspace(), {
        name: `${gallery.name} · ${title}`.slice(0, 80),
        summary: (en ? selected.summary.en : selected.summary.pt).slice(0, 180),
      });
      const projectId = workspace.projects[workspace.projects.length - 1]?.id;
      if (!projectId) return;
      workspace = addItem(workspace, projectId, {
        kind: selected.kind === "experience" ? "experience" : "reference",
        title,
        slug: selected.id,
        url: `/design/platforms/${gallery.slug}?item=${encodeURIComponent(selected.id)}`,
        note: `${en ? "Accent" : "Destaque"} ${activeConfig.accent} · ${activeConfig.speed}× · ${en ? "density" : "densidade"} ${activeConfig.density}`,
      });
      commitWorkspace(workspace);
      flash(en ? "Added to a Workspace project." : "Adicionado a um projeto do Workspace.");
    } catch {
      flash(en ? "Storage is unavailable; nothing was saved." : "Armazenamento indisponível; nada foi guardado.");
    }
  }

  const slug = selected?.id ?? gallery.slug;
  const promptText = selected ? galleryItemPrompt(gallery, selected, activeConfig, locale) : "";
  const cssText = selected ? galleryItemCss(selected, activeConfig) : "";

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-faint" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={en ? "Search this gallery…" : "Procurar nesta galeria…"}
              aria-label={en ? "Search this gallery" : "Procurar nesta galeria"}
              className="w-full rounded-lg border border-line bg-surface py-2 pl-8 pr-3 text-[calc(12px*var(--ts))] text-fg placeholder:text-fg-faint focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>
          <span className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {filtered.length}/{gallery.items.length} {en ? "items" : "itens"}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={en ? "Categories" : "Categorias"}>
          <button
            type="button"
            onClick={() => setCategory("all")}
            aria-pressed={category === "all"}
            className={clsx(
              "rounded-full border px-2.5 py-1 text-[calc(11px*var(--ts))] transition",
              category === "all" ? "border-accent bg-accent text-accent-ink" : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
            )}
          >
            {en ? "All" : "Todos"} ({gallery.items.length})
          </button>
          {gallery.categories.map((cat) => {
            const count = gallery.items.filter((item) => item.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                aria-pressed={category === cat.id}
                className={clsx(
                  "rounded-full border px-2.5 py-1 text-[calc(11px*var(--ts))] transition",
                  category === cat.id ? "border-accent bg-accent text-accent-ink" : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
                )}
              >
                {en ? cat.label.en : cat.label.pt} ({count})
              </button>
            );
          })}
          {savedCount > 0 && (
            <button
              type="button"
              onClick={() => setCategory("saved")}
              aria-pressed={category === "saved"}
              className={clsx(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[calc(11px*var(--ts))] transition",
                category === "saved" ? "border-accent bg-accent text-accent-ink" : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
              )}
            >
              <BookmarkCheck size={11} aria-hidden="true" />
              {en ? "Saved" : "Guardados"} ({savedCount})
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <p className="mt-6 rounded-lg border border-line bg-surface p-4 text-[calc(12px*var(--ts))] text-fg-muted">
            {category === "saved"
              ? en
                ? "No saved items yet. Open an item and press Save."
                : "Ainda não há itens guardados. Abre um item e prime Guardar."
              : en
                ? "No items match this search."
                : "Nenhum item corresponde a esta procura."}
          </p>
        ) : grouped ? (
          <div className="mt-5 space-y-6">
            {grouped.map((group) => (
              <section key={group.category.id} aria-labelledby={`gallery-cat-${group.category.id}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 id={`gallery-cat-${group.category.id}`} className="display text-[calc(16px*var(--ts))]">
                    {en ? group.category.label.en : group.category.label.pt}
                    <span className="ml-2 font-mono text-[calc(10px*var(--ts))] font-normal uppercase tracking-[0.12em] text-fg-faint">
                      {group.items.length}
                    </span>
                  </h2>
                  <p className="text-[calc(11px*var(--ts))] text-fg-faint">
                    {en ? group.category.description.en : group.category.description.pt}
                  </p>
                </div>
                <ItemGrid items={group.items} selectedId={selected?.id} onSelect={selectItem} saved={savedMap} en={en} />
              </section>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <ItemGrid items={filtered} selectedId={selected?.id} onSelect={selectItem} saved={savedMap} en={en} />
          </div>
        )}

        <section className="mt-7 rounded-xl border border-line bg-surface p-4" aria-labelledby="related-platforms-title">
          <h2 id="related-platforms-title" className="text-[calc(13px*var(--ts))] font-semibold">
            {en ? "Other platforms to compare" : "Outras plataformas para comparar"}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {otherPlatforms.map((platform) => (
              <Link
                key={platform.slug}
                href={`/design/platforms/${platform.slug}`}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[calc(11px*var(--ts))] text-fg-muted transition hover:border-accent hover:text-accent"
              >
                {platform.name} <ArrowUpRight size={11} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </div>

      {selected && (
        <aside ref={asideRef} className="min-w-0 scroll-mt-20 lg:sticky lg:top-20 lg:self-start" aria-label={en ? "Selected item" : "Item selecionado"}>
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="border-b border-line p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.12em] text-accent">
                    {selected.kind === "component" ? (en ? "Component" : "Componente") : en ? "Experience" : "Experiência"}
                  </span>
                  <h2 className="display mt-0.5 text-[calc(17px*var(--ts))] leading-tight">{en ? selected.title.en : selected.title.pt}</h2>
                </div>
                {isSaved && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-accent/40 bg-accent/10 px-2 py-1 text-[calc(10px*var(--ts))] font-medium text-accent">
                    <BookmarkCheck size={11} aria-hidden="true" />
                    {en ? "Saved" : "Guardado"}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                {en ? selected.summary.en : selected.summary.pt}
              </p>
            </div>

            <div className="border-b border-line" style={{ "--accent": activeConfig.accent } as CSSProperties}>
              {selected.kind === "component" && selectedComponent ? (
                <Demo kind={selectedComponent.demo} />
              ) : selected.experience ? (
                <GalleryExperienceDemo
                  engine={selected.experience}
                  config={activeConfig}
                  params={selected.params}
                  en={en}
                  label={en ? selected.title.en : selected.title.pt}
                />
              ) : null}
            </div>

            <div className="border-b border-line p-3">
              <p className="flex items-center gap-1.5 font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                <SlidersHorizontal size={11} aria-hidden="true" />
                {en ? "Customise" : "Personalizar"}
              </p>
              <div className="mt-2 grid gap-2.5">
                {selected.controls.includes("accent") && (
                  <label className="flex items-center justify-between gap-2 text-[calc(11px*var(--ts))] text-fg-muted">
                    <span>{en ? "Accent colour" : "Cor de destaque"}</span>
                    <span className="flex items-center gap-2">
                      <code className="font-mono text-[calc(10px*var(--ts))] text-fg-faint">{activeConfig.accent}</code>
                      <input
                        type="color"
                        value={activeConfig.accent}
                        onChange={(event) => updateConfig({ accent: event.target.value })}
                        aria-label={en ? "Accent colour" : "Cor de destaque"}
                        className="h-6 w-8 cursor-pointer rounded border border-line bg-transparent"
                      />
                    </span>
                  </label>
                )}
                {selected.controls.includes("speed") && (
                  <label className="grid gap-1 text-[calc(11px*var(--ts))] text-fg-muted">
                    <span className="flex justify-between">
                      <span>{en ? "Speed" : "Velocidade"}</span>
                      <span className="font-mono text-fg-faint">{activeConfig.speed}×</span>
                    </span>
                    <input
                      type="range"
                      min={0.5}
                      max={2}
                      step={0.1}
                      value={activeConfig.speed}
                      onChange={(event) => updateConfig({ speed: Number(event.target.value) })}
                      className="accent-[var(--accent)]"
                    />
                  </label>
                )}
                {selected.controls.includes("density") && (
                  <label className="grid gap-1 text-[calc(11px*var(--ts))] text-fg-muted">
                    <span className="flex justify-between">
                      <span>{en ? "Density" : "Densidade"}</span>
                      <span className="font-mono text-fg-faint">{activeConfig.density}</span>
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={3}
                      step={1}
                      value={activeConfig.density}
                      onChange={(event) => updateConfig({ density: Number(event.target.value) })}
                      className="accent-[var(--accent)]"
                    />
                  </label>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleSave}
                  className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1.5 text-[calc(11px*var(--ts))] font-semibold text-accent-ink transition hover:opacity-90"
                >
                  {isSaved ? <Check size={11} aria-hidden="true" /> : <Bookmark size={11} aria-hidden="true" />}
                  {isSaved ? (en ? "Saved locally" : "Guardado localmente") : en ? "Save configuration" : "Guardar configuração"}
                </button>
                <button
                  type="button"
                  onClick={resetConfig}
                  className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-[calc(11px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
                >
                  <RotateCcw size={11} aria-hidden="true" />
                  {en ? "Reset" : "Repor"}
                </button>
              </div>
              <p className="mt-2 text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-faint">
                {en
                  ? "Saved in this browser only, with your favorites and boards. Nothing is sent to a server."
                  : "Guardado apenas neste browser, com os teus favoritos e boards. Nada é enviado para um servidor."}
              </p>
              {notice && (
                <p role="status" className="mt-2 rounded-md border border-accent/40 bg-accent/10 px-2 py-1.5 text-[calc(10.5px*var(--ts))] text-accent">
                  {notice}
                </p>
              )}
            </div>

            <div className="border-b border-line p-3">
              <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? "Use it elsewhere" : "Usar noutro sítio"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button type="button" onClick={composeInMixer} className="inline-flex items-center gap-1 rounded-md border border-accent/50 px-2 py-1.5 text-[calc(10.5px*var(--ts))] font-medium text-accent transition hover:bg-accent/10">
                  <Sparkles size={11} aria-hidden="true" /> {en ? "Compose in Creative Mixer" : "Compor no Creative Mixer"}
                </button>
                <button type="button" onClick={addToWorkspace} className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1.5 text-[calc(10.5px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg">
                  <FolderPlus size={11} aria-hidden="true" /> {en ? "Add to Workspace" : "Adicionar ao Workspace"}
                </button>
              </div>
              <details className="mt-2 rounded-md border border-line px-2 py-1.5">
                <summary className="cursor-pointer text-[calc(10.5px*var(--ts))] font-medium text-fg-muted">
                  {en ? "Export prompt and tokens" : "Exportar prompt e tokens"}
                </summary>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => void copyText(promptText, en ? "Prompt copied." : "Prompt copiado.")} className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1.5 text-[calc(10.5px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg">
                    <Copy size={11} aria-hidden="true" /> {en ? "Copy prompt" : "Copiar prompt"}
                  </button>
                  <button type="button" onClick={() => downloadFile(`${slug}-prompt.md`, promptText, "text/markdown")} className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1.5 text-[calc(10.5px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg">
                    <Download size={11} aria-hidden="true" /> .md
                  </button>
                  <button type="button" onClick={() => void copyText(cssText, en ? "CSS copied." : "CSS copiado.")} className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1.5 text-[calc(10.5px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg">
                    <Copy size={11} aria-hidden="true" /> {en ? "Copy CSS" : "Copiar CSS"}
                  </button>
                  <button type="button" onClick={() => downloadFile(`${slug}-tokens.css`, cssText, "text/css")} className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1.5 text-[calc(10.5px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg">
                    <Download size={11} aria-hidden="true" /> .css
                  </button>
                </div>
              </details>
              {collections.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <select
                    value={collectionId}
                    onChange={(event) => setCollectionId(event.target.value)}
                    aria-label={en ? "Collection or board" : "Coleção ou board"}
                    className="rounded-md border border-line bg-surface px-2 py-1.5 text-[calc(10.5px*var(--ts))] text-fg-muted"
                  >
                    <option value="">{en ? "Choose a board…" : "Escolher board…"}</option>
                    {collections.map((collection) => (
                      <option key={collection.id} value={collection.id}>{collection.name}</option>
                    ))}
                  </select>
                  <button type="button" onClick={addToBoard} disabled={!collectionId} className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1.5 text-[calc(10.5px*var(--ts))] text-fg-muted transition enabled:hover:border-accent enabled:hover:text-accent disabled:opacity-40">
                    <FolderPlus size={11} aria-hidden="true" /> {en ? "Add to board" : "Adicionar ao board"}
                  </button>
                </div>
              )}
            </div>

            <div className="p-3">
              <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? "How to implement" : "Como implementar"}
              </p>
              <p className="mt-1.5 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                {en ? selected.implementation.en : selected.implementation.pt}
              </p>
              {selectedComponent && (
                <div className="mt-2 space-y-1 text-[calc(11px*var(--ts))] text-fg-muted">
                  <p>
                    <span className="text-fg-faint">{en ? "Dependency: " : "Dependência: "}</span>
                    {selectedComponent.dependency}
                  </p>
                  <p>
                    <span className="text-fg-faint">{en ? "Accessibility: " : "Acessibilidade: "}</span>
                    {en ? COMPONENT_DETAIL_EN[selectedComponent.id]?.a11y ?? selectedComponent.a11y : selectedComponent.a11y}
                  </p>
                  {selectedComponent.install && (
                    <pre className="mt-1 overflow-x-auto rounded-md border border-line bg-surface-2 p-2 font-mono text-[calc(10px*var(--ts))] text-fg">
                      <code>{selectedComponent.install}</code>
                    </pre>
                  )}
                  <Link
                    href={`/design/components/${selectedComponent.id}`}
                    className="mt-1 inline-flex items-center gap-1 font-medium text-accent hover:underline"
                  >
                    {en ? "Open component page" : "Abrir página do componente"}
                    <ExternalLink size={10} aria-hidden="true" />
                  </Link>
                </div>
              )}
              <p className="mt-2 text-[calc(10.5px*var(--ts))] text-fg-faint">
                {en ? "Licence: " : "Licença: "}
                {gallery.license} · <a href={gallery.sourceUrl} target="_blank" rel="noreferrer noopener" className="underline hover:text-fg">{en ? "official source" : "fonte oficial"}</a>
              </p>
              {related.length > 0 && (
                <div className="mt-3 border-t border-line pt-2">
                  <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                    {en ? "Related in this gallery" : "Relacionados nesta galeria"}
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {related.map((hit) => (
                      <li key={hit.item.id}>
                        <button type="button" onClick={() => selectItem(hit.item.id)} className="flex w-full items-center justify-between gap-2 rounded-md px-1.5 py-1 text-left text-[calc(11px*var(--ts))] text-fg-muted transition hover:bg-surface-2 hover:text-accent">
                          <span>{en ? hit.item.title.en : hit.item.title.pt}</span>
                          <ArrowUpRight size={10} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

function ItemGrid({
  items,
  selectedId,
  onSelect,
  saved,
  en,
}: {
  items: GalleryItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
  saved: Record<string, GalleryConfig>;
  en: boolean;
}) {
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const active = item.id === selectedId;
        const isSaved = Boolean(saved[item.id]);
        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={active}
              className={clsx(
                "group flex h-full w-full flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition",
                active ? "border-accent bg-accent/[0.08]" : "border-line bg-surface hover:border-line-strong hover:bg-surface-2",
              )}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                  {item.kind === "component" ? (en ? "Component" : "Componente") : en ? "Experience" : "Experiência"}
                </span>
                {isSaved && <BookmarkCheck size={11} className="shrink-0 text-accent" aria-label={en ? "Saved" : "Guardado"} />}
              </span>
              <span className="text-[calc(12px*var(--ts))] font-semibold leading-snug text-fg group-hover:text-accent">
                {en ? item.title.en : item.title.pt}
              </span>
              <span className="line-clamp-2 text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-muted">
                {en ? item.summary.en : item.summary.pt}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
