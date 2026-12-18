"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Clipboard,
  Download,
  FileText,
  FolderPlus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { importLimitMessage, importTooLarge } from "@/lib/import-guard";
import type { PublicResource } from "@/lib/public";
import {
  addToCollection,
  createCollection,
  deleteCollection,
  exportSaved,
  importSaved,
  moveCollectionItem,
  pruneRefs,
  renameCollection,
  setCollectionNote,
  setCollectionTags,
  toggleSaved,
  useSaved,
  type SavedRef,
} from "@/lib/saved";
import { buildBoardExports, buildBoardPrompt, buildBoardSpec, groupForKind, type BoardGroup } from "@/lib/creative-board";
import { ResourceMark } from "@/components/resource-mark";
import { SIGNATURE_BY_ID, readSignaturePresets, signatureSummary } from "@/lib/signature-lab";
import { TYPEFACE_BY_ID } from "@/lib/typefaces";
import { PALETTE_BY_ID } from "@/lib/palettes";
import { ICON_SET_BY_ID, iconNameLabel, parseIconRef } from "@/lib/icon-sets";
import { MATERIAL_BY_ID } from "@/lib/materials";
import { TEXTURE_BY_ID } from "@/lib/textures";
import { MOTION_PRESETS } from "@/lib/video-lab";
import { readStudioSelection } from "@/lib/studio-selections";
import {
  BACKGROUND_LABELS,
  MIXER_PALETTE_BY_ID,
  MOTION_LABELS,
  SCENARIO_LABELS,
  TEXTURE_LABELS,
  TYPE_LABELS,
  buildMixerHtml,
  buildMixerJson,
  buildMixerPrompt,
  buildMixerTokensCss,
  mixerFilename,
} from "@/lib/mixer";
import { importMixerSaved, mixerRef, readMixerSaved, useMixerSaved } from "@/lib/mixer-store";
import { addItem, commitWorkspace, createProject, readWorkspace } from "@/lib/workspace";
import { resolveGalleryRef } from "@/lib/gallery-integration";

type SavedUniversalItem = {
  ref: string;
  kind: "api" | "sdk" | "service" | "community" | "idea" | "feed" | "package" | "repo" | "challenge" | "career" | "doc";
  name: string;
  source: string;
  descriptionPt: string;
  descriptionEn: string;
  href: string;
  metaPt: string;
  metaEn: string;
};

type SavedLibraryItem = {
  id: string;
  kind: string;
  name: string;
  sourceName: string;
  description: string;
  license: string;
  href: string;
};

type Row = {
  ref: SavedRef;
  name: string;
  source: string;
  description: string;
  href: string;
  meta: string;
  kind: string;
  group: BoardGroup;
  markName: string;
};

export function SavedClient() {
  const { locale, t } = useI18n();
  const { state: savedState, items, collections } = useSaved();
  const mixerRecipes = useMixerSaved();
  const [resources, setResources] = useState<Record<string, PublicResource>>({});
  const [library, setLibrary] = useState<Record<string, SavedLibraryItem>>({});
  const [universal, setUniversal] = useState<Record<string, SavedUniversalItem>>({});
  const [active, setActive] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [boardNote, setBoardNote] = useState("");
  const [boardTags, setBoardTags] = useState("");
  const [boardStatus, setBoardStatus] = useState<string | null>(null);
  const [workspaceMixer, setWorkspaceMixer] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeCollection = collections.find((collection) => collection.id === active);

  function selectCollection(collectionId: string) {
    setActive(collectionId);
    const collection = collections.find((entry) => entry.id === collectionId);
    setBoardNote(collection?.note ?? "");
    setBoardTags((collection?.tags ?? []).join(", "));
    setBoardStatus(null);
  }

  // The mixer links to /favorites?board=<id>. The store hydrates after the
  // first paint, so wait for the collection instead of giving up on it.
  const [deepLinkApplied, setDeepLinkApplied] = useState(false);
  useEffect(() => {
    if (deepLinkApplied) return;
    const id = new URLSearchParams(window.location.search).get("board");
    if (!id) return;
    const collection = collections.find((entry) => entry.id === id);
    if (!collection) return;
    const timer = window.setTimeout(() => {
      setActive(collection.id);
      setBoardNote(collection.note ?? "");
      setBoardTags((collection.tags ?? []).join(", "));
      setDeepLinkApplied(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [collections, deepLinkApplied]);

  // A board can own references that are not in the global saved list (the
  // Signature Lab adds a library item straight to a collection). Resolve the
  // union, otherwise the board renders zero rows and drops its presets.
  const ownedRefs = useMemo(() => {
    const refs = new Set(items.map((entry) => entry.ref));
    for (const collection of collections) {
      for (const ref of collection.items) refs.add(ref);
    }
    return Array.from(refs);
  }, [items, collections]);

  const libraryIds = ownedRefs
    .filter((ref) => ref.startsWith("library:"))
    .map((ref) => ref.slice("library:".length))
    .sort()
    .join(",");
  const universalRefs = ownedRefs
    .filter((ref) => /^(api|sdk|service|community|idea|feed|package|repo|challenge|career|doc):/.test(ref))
    .sort()
    .join(",");
  const resourceSlugs = ownedRefs
    .filter((ref) => ref.startsWith("resource:"))
    .map((ref) => ref.slice("resource:".length))
    .sort()
    .join(",");

  useEffect(() => {
    if (!libraryIds) return;
    const controller = new AbortController();
    fetch(`/api/library?ids=${encodeURIComponent(libraryIds)}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { items: SavedLibraryItem[] }) => {
        setLibrary(Object.fromEntries(data.items.map((item) => [item.id, item])));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [libraryIds]);

  useEffect(() => {
    if (!universalRefs) return;
    const controller = new AbortController();
    fetch(`/api/universal?refs=${encodeURIComponent(universalRefs)}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { items: SavedUniversalItem[] }) => {
        setUniversal(Object.fromEntries(data.items.map((item) => [item.ref, item])));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [universalRefs]);

  useEffect(() => {
    if (!resourceSlugs) return;
    const controller = new AbortController();
    const query = resourceSlugs
      .split(",")
      .map((slug) => `slug=${encodeURIComponent(slug)}`)
      .join("&");
    fetch(`/api/resources?${query}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { items: PublicResource[] }) => {
        setResources(Object.fromEntries(data.items.map((item) => [item.slug, item])));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [resourceSlugs]);

  const rows = useMemo<Row[]>(() => {
    const visibleRefs = active === "all"
      ? items.map((entry) => entry.ref)
      : collections.find((collection) => collection.id === active)?.items ?? [];
    return visibleRefs
      .map((ref): Row | null => {
        if (ref.startsWith("gallery:")) {
          const hit = resolveGalleryRef(ref);
          if (!hit) return null;
          const config = savedState.gallery[hit.item.id];
          return {
            ref,
            name: locale === "en" ? hit.item.title.en : hit.item.title.pt,
            source: hit.gallery.name,
            description: locale === "en" ? hit.item.summary.en : hit.item.summary.pt,
            href: `/design/platforms/${hit.gallery.slug}?item=${encodeURIComponent(hit.item.id)}`,
            meta: `${hit.item.kind === "experience" ? (locale === "en" ? "experience" : "experiência") : locale === "en" ? "component" : "componente"} · ${hit.gallery.license}${config ? ` · ${config.accent} · ${config.speed}× · ${config.density}` : ""}`,
            kind: "component",
            group: "demo",
            markName: hit.gallery.name,
          };
        }
        if (ref.startsWith("library:")) {
          const item = library[ref.slice("library:".length)];
          if (!item) return null;
          return {
            ref,
            name: item.name,
            source: item.sourceName,
            description: item.description,
            href: item.href,
            meta: `${item.kind} · ${item.license}`,
            kind: item.kind,
            group: groupForKind(item.kind),
            markName: item.sourceName,
          };
        }
        if (ref.startsWith("mixer:")) {
          const id = ref.slice("mixer:".length);
          const entry = mixerRecipes.find((item) => item.id === id);
          if (!entry) return null;
          return {
            ref,
            name: entry.recipe.name,
            source: "Creative Mixer",
            description: entry.recipe.headline,
            href: `/mixer?recipe=${id}`,
            meta: `${SCENARIO_LABELS[entry.recipe.scenario][locale]} · ${entry.recipe.palette} · ${entry.recipe.motion}`,
            kind: "mixer",
            group: "visual",
            markName: entry.recipe.name,
          };
        }
        if (/^(api|sdk|service|community|idea|feed|package|repo|challenge|career|doc):/.test(ref)) {
          const item = universal[ref];
          if (!item) return null;
          return {
            ref,
            name: item.name,
            source: item.source,
            description: locale === "en" ? item.descriptionEn : item.descriptionPt,
            href: item.href,
            meta: locale === "en" ? item.metaEn : item.metaPt,
            kind: item.kind,
            group: "technical",
            markName: item.name,
          };
        }
        if (ref.startsWith("font:")) {
          const face = TYPEFACE_BY_ID.get(ref.slice("font:".length));
          if (!face) return null;
          return {
            ref,
            name: face.name,
            source: "Google Fonts",
            description: locale === "en" ? face.noteEn : face.notePt,
            href: `/design/typography?font=${face.id}`,
            meta: `${face.category} · OFL-1.1`,
            kind: "font",
            group: "visual",
            markName: face.name,
          };
        }
        if (ref.startsWith("palette:")) {
          const palette = PALETTE_BY_ID.get(ref.slice("palette:".length));
          if (!palette) return null;
          return {
            ref,
            name: palette.name,
            source: "Color & Gradient Studio",
            description: locale === "en" ? palette.noteEn : palette.notePt,
            href: `/design/color?palette=${palette.id}`,
            meta: `${palette.tags.join(" · ")} · light + dark`,
            kind: "palette",
            group: "visual",
            markName: palette.name,
          };
        }
        if (ref.startsWith("video:")) {
          const preset = MOTION_PRESETS.find((entry) => entry.id === ref.slice("video:".length));
          if (!preset) return null;
          return {
            ref,
            name: locale === "en" ? preset.en : preset.pt,
            source: "Motion Studio",
            description: locale === "en" ? preset.hintEn : preset.hintPt,
            href: `/video?preset=${preset.id}`,
            meta: `canvas 2D · ${preset.duration}s · 16:9 / 9:16 / 1:1`,
            kind: "animation",
            group: "demo",
            markName: preset.id,
          };
        }
        if (ref.startsWith("texture:")) {
          const texture = TEXTURE_BY_ID.get(ref.slice("texture:".length));
          if (!texture) return null;
          return {
            ref,
            name: locale === "en" ? texture.en : texture.pt,
            source: "Texture Studio",
            description: locale === "en" ? texture.noteEn : texture.notePt,
            href: `/design/textures?texture=${texture.id}`,
            meta: `procedural · 4 maps · ${texture.family}`,
            kind: "texture",
            group: "visual",
            markName: texture.id,
          };
        }
        if (ref.startsWith("material:")) {
          const material = MATERIAL_BY_ID.get(ref.slice("material:".length));
          if (!material) return null;
          return {
            ref,
            name: locale === "en" ? material.en : material.pt,
            source: "Material Studio",
            description: locale === "en" ? material.noteEn : material.notePt,
            href: `/design/materials?material=${material.id}`,
            meta: `three.js · MeshPhysicalMaterial · ${material.family}`,
            kind: "material",
            group: "visual",
            markName: material.id,
          };
        }
        if (ref.startsWith("icon:")) {
          const parsed = parseIconRef(ref);
          const set = parsed ? ICON_SET_BY_ID.get(parsed.set) : undefined;
          if (!parsed || !set) return null;
          return {
            ref,
            name: iconNameLabel(parsed.name),
            source: set.name,
            description:
              locale === "en"
                ? `Individual icon from ${set.name}. Licence: ${set.license}.`
                : `Ícone individual de ${set.name}. Licença: ${set.license}.`,
            href: `/design/icons?icon=${parsed.set}-${parsed.name}`,
            meta: `${set.name} · ${set.license}`,
            kind: "icon",
            group: "visual",
            markName: parsed.name,
          };
        }
        const slug = ref.slice("resource:".length);
        const item = resources[slug];
        if (!item) return null;
        return {
          ref,
          name: item.name,
          source: "DevDocX",
          description: item.summary,
          href: `/resources/${item.slug}`,
          meta: item.category,
          kind: item.category,
          group: groupForKind(item.category),
          markName: item.name,
        };
      })
      .filter((row): row is Row => Boolean(row))
      .filter((row) => {
        if (!query.trim()) return true;
        const haystack = `${row.name} ${row.source} ${row.description} ${row.meta}`.toLowerCase();
        return query
          .toLowerCase()
          .split(/\s+/)
          .filter(Boolean)
          .every((term) => haystack.includes(term));
      });
  }, [items, collections, active, library, universal, resources, query, locale, mixerRecipes, savedState.gallery]);

  function boardInput() {
    // Custom Signature Lab presets travel with the board when their library
    // item is part of it. The parameters are copied verbatim, never summarised
    // into a rounded value.
    const presets = readSignaturePresets()
      .map((preset) => ({ preset, demo: SIGNATURE_BY_ID.get(preset.demoId) }))
      .filter((entry) => Boolean(entry.demo))
      .filter((entry) => rows.some((row) => row.ref === `library:${entry.demo!.libraryItemId}`))
      .slice(0, 12)
      .map((entry) => {
        const demo = entry.demo!;
        return {
          name: entry.preset.name,
          demo: locale === "en" ? demo.nameEn : demo.namePt,
          detail: signatureSummary(demo, entry.preset.values, locale),
          values: entry.preset.values,
        };
      });
    // The last complete configuration of each studio item travels with the
    // board, keyed by the same ref. A font is never reduced to its id.
    const studioPresets = rows.flatMap((row) => {
      const values = readStudioSelection(row.ref);
      if (!values) return [];
      return [
        {
          name: row.name,
          demo: row.source,
          detail: locale === "en" ? "Current studio configuration" : "Configuração atual do estúdio",
          values,
        },
      ];
    });
    const galleryPresets = rows.flatMap((row) => {
      if (!row.ref.startsWith("gallery:")) return [];
      const hit = resolveGalleryRef(row.ref);
      const config = hit ? savedState.gallery[hit.item.id] : undefined;
      if (!hit || !config) return [];
      return [
        {
          name: row.name,
          demo: `${hit.gallery.name} · gallery`,
          detail:
            locale === "en"
              ? `Accent ${config.accent}, speed ${config.speed}×, density ${config.density}`
              : `Destaque ${config.accent}, velocidade ${config.speed}×, densidade ${config.density}`,
          values: { accent: config.accent, speed: config.speed, density: config.density },
        },
      ];
    });
    return {
      name: activeCollection?.name ?? (locale === "en" ? "Saved board" : "Board guardado"),
      note: boardNote,
      tags: boardTags.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 12),
      items: rows.map((row) => ({
        name: row.name,
        source: row.source,
        href: row.href,
        meta: row.meta,
        description: row.description,
        group: row.group,
      })),
      presets: [...presets, ...studioPresets, ...galleryPresets].slice(0, 20),
      mixers: rows.flatMap((row) => {
        if (!row.ref.startsWith("mixer:")) return [];
        const entry = mixerRecipes.find((item) => item.id === row.ref.slice("mixer:".length));
        return entry ? [{ name: entry.recipe.name, recipe: entry.recipe }] : [];
      }),
    };
  }

  const boardMixers = useMemo(
    () =>
      rows.flatMap((row) => {
        if (!row.ref.startsWith("mixer:")) return [];
        const entry = mixerRecipes.find((item) => item.id === row.ref.slice("mixer:".length));
        return entry ? [entry] : [];
      }),
    [mixerRecipes, rows],
  );

  function downloadText(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
    setBoardStatus(locale === "en" ? `${filename} downloaded.` : `${filename} transferido.`);
  }

  async function copyMixerPrompt(entry: (typeof mixerRecipes)[number]) {
    try {
      await navigator.clipboard.writeText(buildMixerPrompt(entry.recipe, locale));
      setBoardStatus(locale === "en" ? "Mixer prompt copied." : "Prompt do Mixer copiado.");
    } catch {
      setBoardStatus(locale === "en" ? "Could not copy the prompt." : "Não foi possível copiar o prompt.");
    }
  }

  function sendMixerToWorkspace(entry: (typeof mixerRecipes)[number]) {
    try {
      let state = createProject(readWorkspace(), {
        name: entry.recipe.name,
        summary:
          locale === "en"
            ? `Creative Mixer composition · ${SCENARIO_LABELS[entry.recipe.scenario].en}`
            : `Composição do Creative Mixer · ${SCENARIO_LABELS[entry.recipe.scenario].pt}`,
      });
      const projectId = state.projects[state.projects.length - 1]?.id;
      if (!projectId) return;
      state = addItem(state, projectId, {
        kind: "recipe",
        title: entry.recipe.name,
        note: `${SCENARIO_LABELS[entry.recipe.scenario][locale]} · ${entry.recipe.palette}`,
        url: `/mixer?recipe=${encodeURIComponent(entry.id)}`,
      });
      commitWorkspace(state);
      setWorkspaceMixer(entry.id);
      setBoardStatus(locale === "en" ? "Composition added to a Workspace project." : "Composição adicionada a um projeto do Workspace.");
    } catch {
      setBoardStatus(locale === "en" ? "Storage is unavailable; nothing was saved." : "O armazenamento não está disponível; nada foi guardado.");
    }
  }

  async function copyBoard(kind: "spec" | "prompt") {
    const text = kind === "spec" ? buildBoardSpec(boardInput(), locale) : buildBoardPrompt(boardInput(), locale);
    try {
      await navigator.clipboard.writeText(text);
      setBoardStatus(
        kind === "spec"
          ? locale === "en" ? "Specification copied." : "Especificação copiada."
          : locale === "en" ? "Implementation prompt copied." : "Prompt de implementação copiado.",
      );
    } catch {
      setBoardStatus(locale === "en" ? "Clipboard unavailable in this browser." : "A área de transferência não está disponível neste browser.");
    }
  }

  async function copyBoardFile(id: "claude" | "codex") {
    const file = buildBoardExports(boardInput(), locale).find((entry) => entry.id === id);
    if (!file) return;
    try {
      await navigator.clipboard.writeText(file.content);
      setBoardStatus(locale === "en" ? `${file.label} copied.` : `${file.label} copiado.`);
    } catch {
      setBoardStatus(locale === "en" ? "The clipboard is not available." : "A área de transferência não está disponível.");
    }
  }

  function downloadBoardFile(id: "tokens" | "css" | "json") {
    const file = buildBoardExports(boardInput(), locale).find((entry) => entry.id === id);
    if (!file) return;
    const blob = new Blob([file.content], { type: file.mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBoardStatus(locale === "en" ? `${file.label} downloaded.` : `${file.label} descarregado.`);
  }

  function visionLink() {
    const idea = `${activeCollection?.name ?? "DevDocX board"}: ${rows
      .slice(0, 8)
      .map((row) => `${row.name} (${row.source})`)
      .join(", ")}`;
    return `/vision?idea=${encodeURIComponent(idea)}&project=web&goal=prototype&style=none`;
  }

  function exportBoard() {
    const text = `${buildBoardSpec(boardInput(), locale)}\n\n---\n\n${buildBoardPrompt(boardInput(), locale)}\n`;
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `devdocx-board-${(activeCollection?.name ?? "board").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
    setBoardStatus(locale === "en" ? "Markdown exported." : "Markdown exportado.");
  }

  function download() {
    // Recipes travel inside the file, so a board that points at one still has
    // it on another browser instead of a dead `mixer:` row.
    const blob = new Blob([exportSaved(undefined, { mixers: readMixerSaved() })], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "devdocx-saved.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function upload(file: File | undefined) {
    if (!file) return;
    if (importTooLarge(file)) {
      setMessage(importLimitMessage(locale));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = importSaved(String(reader.result ?? ""));
      if (result.error) {
        setMessage(`${t("saved.importError")} ${result.error}`);
        return;
      }
      const restored = importMixerSaved(result.mixers);
      const available = new Set(readMixerSaved().map((entry) => mixerRef(entry.id)));
      const orphan = (ref: SavedRef) => ref.startsWith("mixer:") && !available.has(ref);
      const removed =
        result.state.items.filter((entry) => orphan(entry.ref)).length +
        result.state.collections.reduce(
          (total, collection) => total + collection.items.filter((item) => orphan(item)).length,
          0,
        );
      // A file exported before recipes travelled with it, or edited by hand,
      // may name a recipe that does not exist here. Drop those refs rather than
      // render a board row that opens nothing.
      pruneRefs((ref) => !orphan(ref));
      const extra = [
        restored > 0
          ? locale === "en"
            ? `${restored} mixer recipe${restored === 1 ? "" : "s"} restored.`
            : `${restored} receita${restored === 1 ? "" : "s"} do mixer restaurada${restored === 1 ? "" : "s"}.`
          : null,
        removed > 0
          ? locale === "en"
            ? `${removed} reference${removed === 1 ? "" : "s"} without a recipe ignored.`
            : `${removed} referência${removed === 1 ? "" : "s"} sem receita ignorada${removed === 1 ? "" : "s"}.`
          : null,
      ].filter(Boolean);
      setMessage([t("saved.imported"), ...extra].join(" "));
    };
    reader.readAsText(file);
  }

  return (
    <div className="saved-page">
      <div className="saved-toolbar">
        <label className="saved-search">
          <Search size={15} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={locale === "en" ? "Search saved resources…" : "Pesquisar nos guardados…"}
            aria-label={locale === "en" ? "Search saved resources" : "Pesquisar nos guardados"}
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label={t("common.clear")}>
              <X size={13} />
            </button>
          )}
        </label>
        <div className="saved-toolbar__actions">
          <button type="button" onClick={download} className="saved-action">
            <Download size={13} /> {t("saved.export")}
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className="saved-action">
            <Upload size={13} /> {t("saved.import")}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(event) => upload(event.target.files?.[0])}
          />
          <Link href="/library" className="saved-action saved-action--primary">
            {t("nav.library")} <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>

      {message && (
        <p className="saved-message" role="status">
          {message}
          <button type="button" onClick={() => setMessage(null)} aria-label={t("common.close")}>
            <X size={12} />
          </button>
        </p>
      )}

      <div className="saved-layout">
        <aside className="saved-collections">
          <p className="saved-collections__title">{t("saved.collections")}</p>
          <button
            type="button"
            className={`saved-collection ${active === "all" ? "is-active" : ""}`}
            onClick={() => selectCollection("all")}
          >
            <span>{t("saved.title")}</span>
            <em>{items.length}</em>
          </button>
          {collections.map((collection) => (
            <div key={collection.id} className={`saved-collection ${active === collection.id ? "is-active" : ""}`}>
              {editing === collection.id ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    renameCollection(collection.id, editName);
                    setEditing(null);
                  }}
                >
                  <input
                    autoFocus
                    value={editName}
                    onChange={(event) => setEditName(event.target.value)}
                    maxLength={120}
                    aria-label={t("saved.collectionName")}
                  />
                  <button type="submit">{t("common.save")}</button>
                </form>
              ) : (
                <>
                  <button type="button" onClick={() => selectCollection(collection.id)}>
                    <span>{collection.name}</span>
                    <em>{collection.items.length}</em>
                  </button>
                  <span className="saved-collection__tools">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(collection.id);
                        setEditName(collection.name);
                      }}
                      aria-label={`${t("saved.rename")} ${collection.name}`}
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteCollection(collection.id);
                        if (active === collection.id) selectCollection("all");
                      }}
                      aria-label={`${t("saved.delete")} ${collection.name}`}
                    >
                      <Trash2 size={11} />
                    </button>
                  </span>
                </>
              )}
            </div>
          ))}
          <form
            className="saved-new"
            onSubmit={(event) => {
              event.preventDefault();
              if (!newName.trim()) return;
              createCollection(newName);
              setNewName("");
            }}
          >
            <FolderPlus size={13} />
            <input
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder={t("saved.newCollection")}
              aria-label={t("saved.collectionName")}
              maxLength={120}
            />
            <button type="submit" disabled={!newName.trim()}>{t("saved.create")}</button>
          </form>
        </aside>

        <section className="saved-results">
          <div className="saved-results__head">
            <p>{rows.length === 1 ? (locale === "en" ? "1 saved item" : "1 guardado") : t("saved.count", { count: rows.length })}</p>
            <span>{t("saved.migrated")}</span>
          </div>

          {activeCollection && (
            <section className="saved-board" aria-label={locale === "en" ? "Creative board" : "Creative board"}>
              <div className="saved-board__head">
                <span>{locale === "en" ? "Creative Board" : "Creative Board"}</span>
                <em>
                  {rows.length === 1
                    ? locale === "en"
                      ? "1 item"
                      : "1 item"
                    : `${rows.length} ${locale === "en" ? "items" : "itens"}`}
                </em>
              </div>
              <label className="saved-board__note">
                <span>{locale === "en" ? "Project note" : "Nota do projeto"}</span>
                <textarea
                  value={boardNote}
                  onChange={(event) => setBoardNote(event.target.value)}
                  onBlur={() => setCollectionNote(activeCollection.id, boardNote)}
                  rows={3}
                  maxLength={600}
                  placeholder={locale === "en" ? "What should this board become?" : "O que deve este board tornar-se?"}
                />
              </label>
              <label className="saved-board__note">
                <span>{locale === "en" ? "Tags (comma separated)" : "Tags (separadas por vírgulas)"}</span>
                <input
                  value={boardTags}
                  onChange={(event) => setBoardTags(event.target.value)}
                  onBlur={() => setCollectionTags(activeCollection.id, boardTags)}
                  maxLength={240}
                  placeholder="liquid glass, editorial, 3d"
                />
              </label>
              <div className="saved-board__actions">
                <button type="button" onClick={() => copyBoard("spec")}>
                  <Clipboard size={12} /> {locale === "en" ? "Copy spec" : "Copiar especificação"}
                </button>
                <button type="button" onClick={() => copyBoard("prompt")}>
                  <Check size={12} /> {locale === "en" ? "Copy prompt" : "Copiar prompt"}
                </button>
                <button type="button" onClick={() => copyBoardFile("claude")}>
                  <Clipboard size={12} /> Claude Code
                </button>
                <button type="button" onClick={() => copyBoardFile("codex")}>
                  <Clipboard size={12} /> Codex
                </button>
                <button type="button" onClick={() => downloadBoardFile("tokens")}>
                  <Download size={12} /> Tokens JSON
                </button>
                <button type="button" onClick={() => downloadBoardFile("css")}>
                  <Download size={12} /> CSS
                </button>
                <button type="button" onClick={() => downloadBoardFile("json")}>
                  <Download size={12} /> JSON
                </button>
                <button type="button" onClick={exportBoard}>
                  <FileText size={12} /> {locale === "en" ? "Export .md" : "Exportar .md"}
                </button>
                <Link href={visionLink()} className="saved-board__vision">
                  {locale === "en" ? "Plan the idea" : "Planear a ideia"} <ArrowUpRight size={12} />
                </Link>
              </div>
              {boardStatus && <p className="saved-board__status" role="status">{boardStatus}</p>}

              {boardMixers.length > 0 && (
                <div className="saved-mixers">
                  <h3>{locale === "en" ? "Creative Mixer compositions" : "Composições do Creative Mixer"}</h3>
                  <div className="saved-mixer-grid">
                    {boardMixers.map((entry) => {
                      const recipe = entry.recipe;
                      const palette = MIXER_PALETTE_BY_ID.get(recipe.palette);
                      const prompt = buildMixerPrompt(recipe, locale);
                      return (
                        <article key={entry.id} className="saved-mixer">
                          <div
                            className="saved-mixer__thumb"
                            style={{
                              background: palette?.background ?? "var(--bg-deep)",
                              color: palette?.text ?? "var(--fg)",
                            }}
                          >
                            {recipe.aura.on && (
                              <span
                                className="saved-mixer__thumb-aura"
                                style={{ background: palette?.accentAlt ?? "var(--accent)" }}
                                aria-hidden="true"
                              />
                            )}
                            {recipe.orb.on && (
                              <span
                                className="saved-mixer__thumb-orb"
                                style={{ background: palette?.accent ?? "var(--accent)" }}
                                aria-hidden="true"
                              />
                            )}
                            <strong>{recipe.headline || recipe.name}</strong>
                            <em>{SCENARIO_LABELS[recipe.scenario][locale]}</em>
                          </div>
                          <div className="saved-mixer__body">
                            <strong className="saved-mixer__name">{recipe.name}</strong>
                            <dl className="saved-mixer__facts">
                              <div>
                                <dt>{locale === "en" ? "Palette" : "Paleta"}</dt>
                                <dd>
                                  {palette?.name[locale] ?? recipe.palette}
                                  {palette && (
                                    <span className="saved-mixer__swatches" aria-hidden="true">
                                      {[palette.background, palette.surface, palette.accent, palette.accentAlt].map((colour) => (
                                        <i key={colour} style={{ background: colour }} />
                                      ))}
                                    </span>
                                  )}
                                </dd>
                              </div>
                              <div>
                                <dt>{locale === "en" ? "Material" : "Material"}</dt>
                                <dd>
                                  {TEXTURE_LABELS[recipe.texture.type][locale]} · {recipe.texture.amount}%
                                </dd>
                              </div>
                              <div>
                                <dt>{locale === "en" ? "Scenario and motion" : "Cenário e movimento"}</dt>
                                <dd>
                                  {BACKGROUND_LABELS[recipe.background][locale]} · {MOTION_LABELS[recipe.motion][locale]}
                                </dd>
                              </div>
                              <div>
                                <dt>{locale === "en" ? "Main parameters" : "Principais parâmetros"}</dt>
                                <dd>
                                  {locale === "en" ? "Orb" : "Orbe"} {recipe.orb.size}% / {recipe.orb.glow}% · {locale === "en" ? "glass" : "vidro"} {recipe.glass.blur}px / {recipe.glass.radius}px · {TYPE_LABELS[recipe.type.family][locale]} {recipe.type.scale}%
                                </dd>
                              </div>
                            </dl>
                            <details className="saved-mixer__prompt">
                              <summary>{locale === "en" ? "Prompt preview" : "Pré-visualizar prompt"}</summary>
                              <pre>{prompt}</pre>
                            </details>
                            <div className="saved-mixer__actions">
                              <Link href={`/mixer?recipe=${encodeURIComponent(entry.id)}`} className="saved-mixer__open">
                                {locale === "en" ? "Open in Mixer" : "Abrir no Mixer"} <ArrowUpRight size={12} />
                              </Link>
                              <button type="button" onClick={() => copyMixerPrompt(entry)}>
                                <Clipboard size={12} /> Prompt
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  downloadText(
                                    mixerFilename(recipe, "html"),
                                    buildMixerHtml(recipe, locale),
                                    "text/html",
                                  )
                                }
                              >
                                <Download size={12} /> HTML
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  downloadText(
                                    mixerFilename(recipe, "css"),
                                    buildMixerTokensCss(recipe),
                                    "text/css",
                                  )
                                }
                              >
                                <Download size={12} /> CSS
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  downloadText(
                                    mixerFilename(recipe, "json"),
                                    buildMixerJson(recipe),
                                    "application/json",
                                  )
                                }
                              >
                                <Download size={12} /> JSON
                              </button>
                              <button
                                type="button"
                                onClick={() => sendMixerToWorkspace(entry)}
                                disabled={workspaceMixer === entry.id}
                              >
                                <FolderPlus size={12} />
                                {workspaceMixer === entry.id
                                  ? locale === "en"
                                    ? "In Workspace"
                                    : "No Workspace"
                                  : locale === "en"
                                    ? "Add to Workspace"
                                    : "Adicionar ao Workspace"}
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}

          {rows.length === 0 ? (
            <div className="saved-empty">
              <p>{t("saved.empty")}</p>
              <p>{t("saved.emptyHint")}</p>
              <Link href="/library" className="saved-action saved-action--primary">
                {t("library.title")} <ArrowUpRight size={13} />
              </Link>
            </div>
          ) : (
            <ul className="saved-list">
              {rows.map((row, index) => (
                <li key={row.ref}>
                  <Link href={row.href} className="saved-row">
                    <ResourceMark slug={`saved-${row.ref}`} name={row.markName} size={30} className="saved-row__mark" />
                    <div>
                      <strong>{row.name}</strong>
                      <p>{row.description}</p>
                      <span>{row.source} · {row.meta}</span>
                    </div>
                    <ArrowUpRight size={14} />
                  </Link>
                  {collections.length > 0 && (
                    <select
                      className="saved-add-collection"
                      aria-label={`${locale === "en" ? "Add to collection" : "Adicionar à coleção"}: ${row.name}`}
                      value=""
                      onChange={(event) => {
                        if (!event.target.value) return;
                        addToCollection(event.target.value, row.ref);
                        setMessage(locale === "en" ? `${row.name} added to the collection.` : `${row.name} adicionado à coleção.`);
                      }}
                    >
                      <option value="">{locale === "en" ? "Add to collection" : "Adicionar à coleção"}</option>
                      {collections.map((collection) => (
                        <option key={collection.id} value={collection.id}>{collection.name}</option>
                      ))}
                    </select>
                  )}
                  {activeCollection && (
                    <span className="saved-move">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveCollectionItem(activeCollection.id, row.ref, -1)}
                        aria-label={`${locale === "en" ? "Move up" : "Subir"}: ${row.name}`}
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        disabled={index === rows.length - 1}
                        onClick={() => moveCollectionItem(activeCollection.id, row.ref, 1)}
                        aria-label={`${locale === "en" ? "Move down" : "Descer"}: ${row.name}`}
                      >
                        <ArrowDown size={12} />
                      </button>
                    </span>
                  )}
                  <button
                    type="button"
                    className="saved-remove"
                    onClick={() => toggleSaved(row.ref)}
                    aria-label={`${t("saved.remove")}: ${row.name}`}
                  >
                    <X size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
