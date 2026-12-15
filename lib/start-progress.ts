"use client";

import { useSyncExternalStore } from "react";

/**
 * Progress for the "Começar por aqui" guide. Local only, like every other
 * personal store in DevDocX: no account, no sync, no server round trip.
 */
const KEY = "ddx-start-progress";
const EVENT = "ddx-start-progress-change";

let cache: string | null = null;

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readRaw(): string {
  if (cache !== null) return cache;
  try {
    cache = localStorage.getItem(KEY) ?? "[]";
  } catch {
    cache = "[]";
  }
  return cache;
}

function getServerSnapshot(): string {
  return "ssr";
}

function parse(raw: string): string[] {
  try {
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function write(ids: string[]) {
  const raw = JSON.stringify(ids);
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* private mode: session only */
  }
  cache = raw;
  window.dispatchEvent(new Event(EVENT));
}

export function toggleStartStep(id: string) {
  const current = parse(readRaw());
  write(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
}

export function resetStartProgress() {
  write([]);
}

export function useStartProgress(): { done: string[]; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, readRaw, getServerSnapshot);
  return { done: raw === "ssr" ? [] : parse(raw), ready: raw !== "ssr" };
}
