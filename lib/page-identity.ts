"use client";

import { useSyncExternalStore } from "react";

/**
 * The real name of the resource on screen, for the breadcrumb.
 *
 * The shell renders the breadcrumb above the page tree, so it cannot receive a
 * prop from a detail page. A detail page publishes its display name here; the
 * shell reads it and stops showing a raw id. The snapshot is a string so
 * `useSyncExternalStore` can compare it, and the server snapshot is empty, so
 * hydration never disagrees.
 */
type Identity = { path: string; label: string };

let current: Identity | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function setPageIdentity(path: string, label: string) {
  if (current?.path === path && current.label === label) return;
  current = { path, label };
  emit();
}

export function clearPageIdentity(path: string) {
  if (current?.path !== path) return;
  current = null;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function snapshot(): string {
  return current ? `${current.path}\u0001${current.label}` : "";
}

export function usePageIdentityLabel(path: string): string | undefined {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  if (!raw) return undefined;
  const separator = raw.indexOf("\u0001");
  if (separator < 0) return undefined;
  return raw.slice(0, separator) === path ? raw.slice(separator + 1) : undefined;
}
