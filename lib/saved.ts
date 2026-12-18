"use client";

import { useSyncExternalStore } from "react";

/**
 * One local store for everything the visitor saves.
 *
 * A ref is `resource:<slug>` for catalogue rows and `library:<id>` for the
 * universal library. The old `ddx-favorites` array is migrated on first read;
 * it is never deleted, so a downgrade cannot lose the original list.
 */
export type SavedRef =
  | `resource:${string}`
  | `library:${string}`
  | `api:${string}`
  | `sdk:${string}`
  | `service:${string}`
  | `community:${string}`
  | `idea:${string}`
  | `font:${string}`
  | `palette:${string}`
  | `icon:${string}`
  | `material:${string}`
  | `texture:${string}`
  | `video:${string}`
  | `feed:${string}`
  | `package:${string}`
  | `repo:${string}`
  | `challenge:${string}`
  | `career:${string}`
  | `doc:${string}`
  | `mixer:${string}`
  | `gallery:${string}`;

export type SavedEntry = {
  ref: SavedRef;
  addedAt: string;
};

export type SavedCollection = {
  id: string;
  name: string;
  items: SavedRef[];
  note?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
};

export type SavedGalleryConfig = {
  accent: string;
  speed: number;
  density: number;
  label: string;
};

export type SavedState = {
  version: 1;
  items: SavedEntry[];
  collections: SavedCollection[];
  /** Gallery experience settings saved with their `gallery:<id>` ref. */
  gallery: Record<string, SavedGalleryConfig>;
};

export const SAVED_KEY = "ddx-saved-v1";
export const LEGACY_FAVORITES_KEY = "ddx-favorites";
const LEGACY_GALLERY_KEY = "ddx-gallery-saved-v1";
const EVENT = "ddx-saved-change";

export const EMPTY_SAVED: SavedState = { version: 1, items: [], collections: [], gallery: {} };

let cache: SavedState | null = null;
const listeners = new Set<() => void>();

function now() {
  return new Date().toISOString();
}

function isRef(value: unknown): value is SavedRef {
  return (
    typeof value === "string" &&
    /^(resource|library|api|sdk|service|community|idea|font|palette|icon|material|texture|video|feed|package|repo|challenge|career|doc|mixer|gallery):[a-z0-9][a-z0-9-]{0,119}$/.test(value)
  );
}

export function resourceRef(slug: string): SavedRef {
  return `resource:${slug}`;
}

export function libraryRef(id: string): SavedRef {
  return `library:${id}`;
}

export function universalSavedRef(
  kind: "api" | "sdk" | "service" | "community" | "idea",
  id: string,
): SavedRef {
  return `${kind}:${id}` as SavedRef;
}

export function galleryRef(id: string): SavedRef {
  return `gallery:${id}`;
}

function normaliseGalleryConfig(value: unknown): SavedGalleryConfig | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<SavedGalleryConfig>;
  if (typeof raw.accent !== "string" || !/^#[0-9a-f]{6}$/i.test(raw.accent)) return null;
  const speed = Number(raw.speed);
  const density = Number(raw.density);
  if (!Number.isFinite(speed) || speed < 0.5 || speed > 2) return null;
  if (!Number.isFinite(density) || density < 1 || density > 3) return null;
  return {
    accent: raw.accent.toLowerCase(),
    speed: Math.round(speed * 10) / 10,
    density: Math.round(density),
    label: typeof raw.label === "string" ? raw.label.slice(0, 120) : "",
  };
}

function parseGallery(value: unknown): Record<string, SavedGalleryConfig> {
  if (!value || typeof value !== "object") return {};
  const out: Record<string, SavedGalleryConfig> = {};
  for (const [id, config] of Object.entries(value as Record<string, unknown>).slice(0, 500)) {
    if (!/^[a-z0-9][a-z0-9-]{0,119}$/.test(id)) continue;
    const clean = normaliseGalleryConfig(config);
    if (clean) out[id] = clean;
  }
  return out;
}

function parse(raw: string | null): SavedState {
  if (!raw) return EMPTY_SAVED;
  try {
    const value = JSON.parse(raw) as Partial<SavedState>;
    if (value.version !== 1 || !Array.isArray(value.items)) return EMPTY_SAVED;
    const items = value.items
      .filter((entry): entry is SavedEntry => Boolean(entry) && isRef((entry as SavedEntry).ref))
      .slice(0, 500);
    const collections = Array.isArray(value.collections)
      ? value.collections
          .filter((collection): collection is SavedCollection => {
            if (!collection || typeof collection.id !== "string" || typeof collection.name !== "string") return false;
            return true;
          })
          .slice(0, 100)
          .map((collection) => ({
            id: collection.id.slice(0, 120),
            name: collection.name.slice(0, 120),
            items: Array.isArray(collection.items) ? collection.items.filter(isRef).slice(0, 500) : [],
            note: typeof collection.note === "string" ? collection.note.slice(0, 600) : "",
            tags: Array.isArray(collection.tags)
              ? Array.from(new Set(collection.tags.filter((tag): tag is string => typeof tag === "string")))
                  .map((tag) => tag.trim().slice(0, 24))
                  .filter(Boolean)
                  .slice(0, 12)
              : [],
            createdAt: typeof collection.createdAt === "string" ? collection.createdAt : now(),
            updatedAt: typeof collection.updatedAt === "string" ? collection.updatedAt : now(),
          }))
      : [];
    return { version: 1, items, collections, gallery: parseGallery(value.gallery) };
  } catch {
    return EMPTY_SAVED;
  }
}

function migrateLegacy(): SavedState {
  try {
    const raw = localStorage.getItem(LEGACY_FAVORITES_KEY);
    if (!raw) return EMPTY_SAVED;
    const slugs = JSON.parse(raw) as unknown;
    if (!Array.isArray(slugs)) return EMPTY_SAVED;
    const at = now();
    return {
      version: 1,
      items: slugs
        .filter((slug): slug is string => typeof slug === "string" && /^[a-z0-9][a-z0-9-]{0,80}$/.test(slug))
        .map((slug) => ({ ref: resourceRef(slug), addedAt: at })),
      collections: [],
      gallery: {},
    };
  } catch {
    return EMPTY_SAVED;
  }
}

/** Moves the old gallery-only map into the single saved store, then drops it. */
function migrateLegacyGallery(state: SavedState): SavedState {
  try {
    const raw = localStorage.getItem(LEGACY_GALLERY_KEY);
    if (!raw) return state;
    const legacy = parseGallery(JSON.parse(raw) as unknown);
    const at = now();
    const next: SavedState = {
      ...state,
      items: [...state.items],
      gallery: { ...state.gallery },
    };
    for (const [id, config] of Object.entries(legacy)) {
      next.gallery[id] = config;
      const ref = galleryRef(id);
      if (!next.items.some((entry) => entry.ref === ref)) next.items.push({ ref, addedAt: at });
    }
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    localStorage.removeItem(LEGACY_GALLERY_KEY);
    return next;
  } catch {
    return state;
  }
}

export function readSaved(): SavedState {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY_SAVED;
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (raw) {
      cache = migrateLegacyGallery(parse(raw));
      return cache;
    }
    cache = migrateLegacy();
    if (cache.items.length > 0) localStorage.setItem(SAVED_KEY, JSON.stringify(cache));
    cache = migrateLegacyGallery(cache);
    return cache;
  } catch {
    cache = EMPTY_SAVED;
    return cache;
  }
}

function persist(next: SavedState) {
  cache = next;
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  } catch {
    /* private mode: in-memory state still works */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  if (typeof window === "undefined") return () => listeners.delete(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== SAVED_KEY && event.key !== LEGACY_FAVORITES_KEY) return;
    cache = null;
    listeners.forEach((listener) => listener());
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function serverSnapshot(): SavedState {
  return EMPTY_SAVED;
}

export function useSaved() {
  const state = useSyncExternalStore(subscribe, readSaved, serverSnapshot);
  return { state, items: state.items, collections: state.collections };
}

export function isSaved(ref: SavedRef): boolean {
  return readSaved().items.some((entry) => entry.ref === ref);
}

export function toggleSaved(ref: SavedRef): SavedState {
  const current = readSaved();
  const exists = current.items.some((entry) => entry.ref === ref);
  const gallery = { ...current.gallery };
  if (exists && ref.startsWith("gallery:")) delete gallery[ref.slice("gallery:".length)];
  const next: SavedState = {
    ...current,
    gallery,
    items: exists
      ? current.items.filter((entry) => entry.ref !== ref)
      : [...current.items, { ref, addedAt: now() }],
    collections: exists
      ? current.collections.map((collection) => ({
          ...collection,
          items: collection.items.filter((item) => item !== ref),
        }))
      : current.collections,
  };
  persist(next);
  return next;
}

/** Saves or removes a gallery item together with its configuration. */
export function toggleGallerySaved(id: string, config: SavedGalleryConfig): SavedState {
  const clean = normaliseGalleryConfig(config);
  if (!clean) return readSaved();
  const ref = galleryRef(id);
  const current = readSaved();
  if (current.items.some((entry) => entry.ref === ref)) return toggleSaved(ref);
  const next: SavedState = {
    ...current,
    items: [...current.items, { ref, addedAt: now() }],
    gallery: { ...current.gallery, [id]: clean },
  };
  persist(next);
  return next;
}

/** Updates the live preview saved in the single store; nothing is stored twice. */
export function updateGalleryConfig(id: string, config: SavedGalleryConfig): SavedState {
  const clean = normaliseGalleryConfig(config);
  const current = readSaved();
  if (!clean || !current.items.some((entry) => entry.ref === galleryRef(id))) return current;
  const next: SavedState = { ...current, gallery: { ...current.gallery, [id]: clean } };
  persist(next);
  return next;
}

export function readGalleryConfig(id: string): SavedGalleryConfig | undefined {
  return readSaved().gallery[id];
}

function id(prefix: string) {
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${random}`;
}

export function setResourceFavorites(slugs: string[]): SavedState {
  const current = readSaved();
  const at = now();
  // Only catalogue refs are replaced; library, API, SDK and service saves stay.
  const keptItems = current.items.filter((entry) => !entry.ref.startsWith("resource:"));
  const next: SavedState = {
    ...current,
    items: [
      ...keptItems,
      ...Array.from(new Set(slugs))
        .filter((slug) => /^[a-z0-9][a-z0-9-]{0,80}$/.test(slug))
        .map((slug) => ({ ref: resourceRef(slug), addedAt: at })),
    ],
  };
  persist(next);
  return next;
}

export function createCollection(name: string): SavedState {
  const clean = name.trim().slice(0, 120);
  if (!clean) return readSaved();
  const current = readSaved();
  const next: SavedState = {
    ...current,
    collections: [
      ...current.collections,
      { id: id("c"), name: clean, items: [], createdAt: now(), updatedAt: now() },
    ],
  };
  persist(next);
  return next;
}

export function renameCollection(collectionId: string, name: string): SavedState {
  const clean = name.trim().slice(0, 120);
  if (!clean) return readSaved();
  const next = {
    ...readSaved(),
    collections: readSaved().collections.map((collection) =>
      collection.id === collectionId ? { ...collection, name: clean, updatedAt: now() } : collection,
    ),
  };
  persist(next);
  return next;
}

export function deleteCollection(collectionId: string): SavedState {
  const next = {
    ...readSaved(),
    collections: readSaved().collections.filter((collection) => collection.id !== collectionId),
  };
  persist(next);
  return next;
}

export function setCollectionNote(collectionId: string, note: string): SavedState {
  const clean = note.slice(0, 600);
  const next = {
    ...readSaved(),
    collections: readSaved().collections.map((collection) =>
      collection.id === collectionId ? { ...collection, note: clean, updatedAt: now() } : collection,
    ),
  };
  persist(next);
  return next;
}

export function setCollectionTags(collectionId: string, raw: string): SavedState {
  const tags = Array.from(
    new Set(
      raw
        .split(",")
        .map((tag) => tag.trim().slice(0, 24))
        .filter(Boolean),
    ),
  ).slice(0, 12);
  const next = {
    ...readSaved(),
    collections: readSaved().collections.map((collection) =>
      collection.id === collectionId ? { ...collection, tags, updatedAt: now() } : collection,
    ),
  };
  persist(next);
  return next;
}

/** Moves an item one position inside a board; no other collection changes. */
export function moveCollectionItem(collectionId: string, ref: SavedRef, direction: -1 | 1): SavedState {
  const collection = readSaved().collections.find((entry) => entry.id === collectionId);
  if (!collection) return readSaved();
  const index = collection.items.indexOf(ref);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= collection.items.length) return readSaved();
  const items = [...collection.items];
  [items[index], items[target]] = [items[target]!, items[index]!];
  return setCollectionItems(collectionId, items);
}

export function setCollectionItems(collectionId: string, items: SavedRef[]): SavedState {
  const unique = Array.from(new Set(items)).filter(isRef).slice(0, 500);
  const next = {
    ...readSaved(),
    collections: readSaved().collections.map((collection) =>
      collection.id === collectionId ? { ...collection, items: unique, updatedAt: now() } : collection,
    ),
  };
  persist(next);
  return next;
}

export function addToCollection(collectionId: string, ref: SavedRef): SavedState {
  const collection = readSaved().collections.find((entry) => entry.id === collectionId);
  if (!collection) return readSaved();
  if (!readSaved().items.some((entry) => entry.ref === ref)) toggleSaved(ref);
  return setCollectionItems(collectionId, [...collection.items, ref]);
}

/**
 * The file carries the mixer recipes that the boards point at. Without them a
 * `mixer:<id>` ref would arrive with no recipe behind it, which is an orphan.
 * The extra data stays opaque here: `lib/mixer-store.ts` owns its validation.
 */
export function exportSaved(state: SavedState = readSaved(), extra: { mixers?: unknown[] } = {}) {
  return JSON.stringify(
    {
      format: "devdocx-saved-library",
      version: 1,
      exportedAt: now(),
      items: state.items,
      collections: state.collections,
      gallery: state.gallery,
      mixers: extra.mixers ?? [],
    },
    null,
    2,
  );
}

/** Imports only refs that still follow the stable id grammar. */
export function importSaved(raw: string): { state: SavedState; mixers: unknown[]; error?: string } {
  if (raw.length > 2_000_000) return { state: readSaved(), mixers: [], error: "File too large." };
  try {
    const parsed = JSON.parse(raw) as Partial<SavedState> & { mixers?: unknown };
    if (parsed.version !== 1) return { state: readSaved(), mixers: [], error: "Unsupported file version." };
    const state = parse(JSON.stringify(parsed));
    persist(state);
    return { state, mixers: Array.isArray(parsed.mixers) ? parsed.mixers : [] };
  } catch {
    return { state: readSaved(), mixers: [], error: "Invalid JSON." };
  }
}

/**
 * Drops refs that no longer resolve, from the saved list and from every board,
 * so an import of an incomplete file cannot leave a board with a dead row.
 */
export function pruneRefs(keep: (ref: SavedRef) => boolean): SavedState {
  const current = readSaved();
  const items = current.items.filter((entry) => keep(entry.ref));
  const collections = current.collections.map((collection) => ({
    ...collection,
    items: collection.items.filter(keep),
  }));
  const gallery = Object.fromEntries(
    Object.entries(current.gallery).filter(([id]) => items.some((entry) => entry.ref === galleryRef(id))),
  );
  const unchanged =
    items.length === current.items.length &&
    collections.every((collection, index) => collection.items.length === current.collections[index]?.items.length) &&
    Object.keys(gallery).length === Object.keys(current.gallery).length;
  if (unchanged) return current;
  const next: SavedState = { ...current, items, collections, gallery };
  persist(next);
  return next;
}
