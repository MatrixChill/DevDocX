"use client";

import { useSyncExternalStore } from "react";

/**
 * Display preferences that are independent from the learning profile.
 *
 * - textSize scales type through the `--ts` token, never spacing.
 * - transparency swaps glass for solid surfaces on weak GPUs or by choice.
 * - focus hides decorative layers (atmosphere, rain, sheen) and calms motion.
 * - quality picks how much rendering the browser is allowed to do:
 *     full     → WebGL shader backdrop, 3D Nexus, three rain planes
 *     balanced → interactive Nexus + rain, no continuous shader
 *     reduced  → static scene, short transitions, no canvas loop
 *     off      → no decorative motion at all
 *
 * `data-quality` is applied to <html> before paint by `preferencesScript`, so
 * the first frame already matches the choice. Nothing leaves the browser.
 */

export type TextSize = "normal" | "comfortable" | "large";
export type Transparency = "full" | "reduced";
export type Quality = "full" | "balanced" | "reduced" | "off";

export type Preferences = {
  textSize: TextSize;
  transparency: Transparency;
  focus: boolean;
  quality: Quality;
};

export const DEFAULT_PREFERENCES: Preferences = {
  textSize: "normal",
  transparency: "full",
  focus: false,
  quality: "balanced",
};

const KEY = "ddx-preferences";
const EVENT = "ddx-preferences-change";

let cache: string | null = null;

function isTextSize(value: unknown): value is TextSize {
  return value === "normal" || value === "comfortable" || value === "large";
}

function isTransparency(value: unknown): value is Transparency {
  return value === "full" || value === "reduced";
}

export function isQuality(value: unknown): value is Quality {
  return value === "full" || value === "balanced" || value === "reduced" || value === "off";
}

export function parsePreferences(raw: string | null): Preferences {
  if (!raw) return DEFAULT_PREFERENCES;
  try {
    const value = JSON.parse(raw) as Partial<Preferences>;
    return {
      textSize: isTextSize(value.textSize) ? value.textSize : DEFAULT_PREFERENCES.textSize,
      transparency: isTransparency(value.transparency) ? value.transparency : DEFAULT_PREFERENCES.transparency,
      focus: value.focus === true,
      quality: isQuality(value.quality) ? value.quality : DEFAULT_PREFERENCES.quality,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function readRaw(): string {
  if (cache !== null) return cache;
  try {
    cache = localStorage.getItem(KEY) ?? "";
  } catch {
    cache = "";
  }
  return cache;
}

function getServerSnapshot(): string {
  return "ssr";
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function applyPreferences(preferences: Preferences) {
  const root = document.documentElement;
  root.dataset.textsize = preferences.textSize;
  root.dataset.transparency = preferences.transparency;
  root.dataset.focus = preferences.focus ? "on" : "off";
  root.dataset.quality = preferences.quality;
  // Kept for the CSS that predates the quality tiers.
  root.dataset.effects = preferences.quality === "reduced" || preferences.quality === "off" ? "reduced" : "full";
}

export function savePreferences(patch: Partial<Preferences>) {
  const next = { ...parsePreferences(readRaw() || null), ...patch };
  const raw = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* private mode: keep the in-memory value for this session */
  }
  cache = raw;
  // Quality is a superset of the old effects switch; keep both in sync.
  try {
    localStorage.setItem("ddx-effects", next.quality === "reduced" || next.quality === "off" ? "reduced" : "full");
  } catch {
    /* ignore */
  }
  applyPreferences(next);
  window.dispatchEvent(new Event(EVENT));
}

export function resetPreferences() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem("ddx-effects");
  } catch {
    /* ignore */
  }
  cache = "";
  applyPreferences(DEFAULT_PREFERENCES);
  window.dispatchEvent(new Event(EVENT));
}

export function usePreferences(): { preferences: Preferences; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, readRaw, getServerSnapshot);
  if (raw === "ssr") return { preferences: DEFAULT_PREFERENCES, ready: false };
  return { preferences: parsePreferences(raw || null), ready: true };
}

/** Runs before paint; keeps every attribute in sync with storage. */
export const preferencesScript = `(function(){try{
var D=${JSON.stringify(DEFAULT_PREFERENCES)};
var p=D;
try{var s=JSON.parse(localStorage.getItem('ddx-preferences')||'null');
if(s&&typeof s==='object'){
  p={textSize:['normal','comfortable','large'].indexOf(s.textSize)>=0?s.textSize:'normal',
     transparency:s.transparency==='reduced'?'reduced':'full',
     focus:s.focus===true,
     quality:['full','balanced','reduced','off'].indexOf(s.quality)>=0?s.quality:null};
  if(!p.quality){var e=localStorage.getItem('ddx-effects');
    p.quality=e==='reduced'?'reduced':'balanced';}
}}catch(e){
  p.quality=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':'balanced';
}
if(!p.quality){p.quality=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':'balanced';}
var r=document.documentElement;
r.dataset.textsize=p.textSize;r.dataset.transparency=p.transparency;
r.dataset.focus=p.focus?'on':'off';r.dataset.quality=p.quality;
r.dataset.effects=(p.quality==='reduced'||p.quality==='off')?'reduced':'full';
}catch(e){}})();`;
