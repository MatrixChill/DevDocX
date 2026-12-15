"use client";

import { useSyncExternalStore } from "react";
import { clampNumber, defaultRecipe, isPaletteId, type MixerRecipe } from "@/lib/mixer";
import { readSaved, toggleSaved, type SavedRef } from "@/lib/saved";

/**
 * Saved mixer recipes, kept next to the other local stores.
 *
 * A recipe is ~1 KB of data, so it gets its own list instead of a collection
 * note (notes are capped at 600 characters and would silently cut the recipe).
 */

export type MixerSaved = {
  id: string;
  name: string;
  savedAt: string;
  recipe: MixerRecipe;
};

const KEY = "ddx-mixer-v1";
const EVENT = "ddx-mixer-change";

let cache: MixerSaved[] | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener(EVENT, listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener(EVENT, listener);
  };
}

function persist(next: MixerSaved[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* quota or private mode: the list still lives in memory */
  }
  window.dispatchEvent(new Event(EVENT));
  emit();
}

/** Reject anything that is not a recipe this build can draw. */
function sanitise(value: unknown): MixerRecipe | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<MixerRecipe>;
  if (raw.version !== 1) return null;
  const base = defaultRecipe();
  const palette = typeof raw.palette === "string" && isPaletteId(raw.palette) ? raw.palette : base.palette;
  const scenarios = ["landing", "portfolio", "dashboard", "ai"] as const;
  const backgrounds = ["gradient", "aurora", "mesh", "none"] as const;
  const families = ["display", "sans", "mono"] as const;
  const motions = ["full", "reduced", "off"] as const;
  const pick = <T extends string>(list: readonly T[], candidate: unknown, fallback: T): T =>
    list.includes(candidate as T) ? (candidate as T) : fallback;
  const orb = raw.orb ?? base.orb;
  const aura = raw.aura ?? base.aura;
  const particles = raw.particles ?? base.particles;
  const glass = raw.glass ?? base.glass;
  const type = raw.type ?? base.type;
  const texture = raw.texture ?? base.texture;
  return {
    version: 1,
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name.slice(0, 60) : "Mixer recipe",
    scenario: pick(scenarios, raw.scenario, base.scenario),
    palette,
    headline: typeof raw.headline === "string" ? raw.headline.slice(0, 90) : base.headline,
    sub: typeof raw.sub === "string" ? raw.sub.slice(0, 140) : base.sub,
    background: pick(backgrounds, raw.background, base.background),
    orb: {
      on: Boolean(orb.on),
      size: clampNumber(orb.size, 10, 100, base.orb.size),
      tone: pick(["accent", "cool", "warm"] as const, orb.tone, base.orb.tone),
      glow: clampNumber(orb.glow, 0, 100, base.orb.glow),
    },
    aura: { on: Boolean(aura.on), intensity: clampNumber(aura.intensity, 0, 100, base.aura.intensity) },
    particles: { on: Boolean(particles.on), density: clampNumber(particles.density, 0, 100, base.particles.density) },
    glass: {
      blur: clampNumber(glass.blur, 0, 48, base.glass.blur),
      tint: clampNumber(glass.tint, 0, 60, base.glass.tint),
      border: clampNumber(glass.border, 0, 100, base.glass.border),
      radius: clampNumber(glass.radius, 0, 40, base.glass.radius),
    },
    type: {
      family: pick(families, type.family, base.type.family),
      scale: clampNumber(type.scale, 70, 150, base.type.scale),
      tracking: clampNumber(type.tracking, -8, 4, base.type.tracking),
    },
    texture: {
      type: pick(["none", "grain", "scan", "halftone"] as const, texture.type, base.texture.type),
      amount: clampNumber(texture.amount, 0, 50, base.texture.amount),
    },
    kinetic: pick(["still", "rise", "shimmer"] as const, raw.kinetic, base.kinetic),
    motion: pick(motions, raw.motion, base.motion),
  };
}

export function readMixerSaved(): MixerSaved[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    const items: MixerSaved[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") continue;
      const recipe = sanitise((entry as { recipe?: unknown }).recipe);
      if (!recipe) continue;
      const id = typeof (entry as { id?: unknown }).id === "string" ? (entry as { id: string }).id : "";
      if (!id) continue;
      items.push({
        id,
        name: typeof (entry as { name?: unknown }).name === "string" ? (entry as { name: string }).name : recipe.name,
        savedAt: typeof (entry as { savedAt?: unknown }).savedAt === "string" ? (entry as { savedAt: string }).savedAt : "",
        recipe,
      });
    }
    cache = items.slice(0, 40);
    return cache;
  } catch {
    return [];
  }
}

function newId(): string {
  return `mx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function saveMixerRecipe(recipe: MixerRecipe): MixerSaved {
  const entry: MixerSaved = {
    id: newId(),
    name: recipe.name.trim().slice(0, 60) || "Mixer recipe",
    savedAt: new Date().toISOString(),
    recipe,
  };
  persist([entry, ...readMixerSaved()].slice(0, 40));
  return entry;
}

/**
 * Restores recipes from an exported saved-library file. Only recipes this build
 * can draw are kept; an id that is already taken gets a fresh one so the
 * imported board cannot point at the wrong recipe.
 */
export function importMixerSaved(value: unknown): number {
  if (!Array.isArray(value)) return 0;
  const current = readMixerSaved();
  const taken = new Set(current.map((entry) => entry.id));
  const added: MixerSaved[] = [];
  for (const raw of value.slice(0, 40)) {
    if (!raw || typeof raw !== "object") continue;
    const recipe = sanitise((raw as { recipe?: unknown }).recipe);
    if (!recipe) continue;
    const candidate = typeof (raw as { id?: unknown }).id === "string" ? (raw as { id: string }).id : "";
    const id = /^mx-[a-z0-9-]{1,60}$/.test(candidate) && !taken.has(candidate) ? candidate : newId();
    taken.add(id);
    const name = typeof (raw as { name?: unknown }).name === "string" ? (raw as { name: string }).name : recipe.name;
    const savedAt =
      typeof (raw as { savedAt?: unknown }).savedAt === "string"
        ? (raw as { savedAt: string }).savedAt
        : new Date().toISOString();
    added.push({ id, name: name.trim().slice(0, 60) || recipe.name, savedAt, recipe });
  }
  if (added.length > 0) persist([...added, ...current].slice(0, 40));
  return added.length;
}

export function deleteMixerRecipe(id: string): void {
  persist(readMixerSaved().filter((entry) => entry.id !== id));
  // A recipe that leaves this list must leave every board too, otherwise the
  // board points at data that no longer exists.
  const ref = mixerRef(id);
  if (readSaved().items.some((entry) => entry.ref === ref)) toggleSaved(ref);
}

/** The same ref the saved store and the Creative Boards use. */
export function mixerRef(id: string): SavedRef {
  return `mixer:${id}`;
}

export function findMixerRecipe(id: string): MixerRecipe | null {
  return readMixerSaved().find((entry) => entry.id === id)?.recipe ?? null;
}

const serverSnapshot: MixerSaved[] = [];

export function useMixerSaved(): MixerSaved[] {
  return useSyncExternalStore(subscribe, readMixerSaved, () => serverSnapshot);
}
