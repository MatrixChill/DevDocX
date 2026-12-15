"use client";

import { useSyncExternalStore } from "react";
import { savePreferences, usePreferences } from "./preferences";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(callback: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getMotionPreference() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerMotionPreference() {
  return false;
}

/** OS-level preference, independent from the stored quality tier. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeToMotionPreference, getMotionPreference, getServerMotionPreference);
}

/**
 * Compatibility layer over the quality tiers.
 *
 * "reduced effects" is now the same decision as a quality tier of `reduced` or
 * `off`; older component code can keep asking this question without maintaining
 * a second store that could disagree with the settings page. The OS motion
 * preference always wins, even when the stored quality is `full`.
 */
export function setReducedEffects(reduced: boolean) {
  savePreferences({ quality: reduced ? "reduced" : "full" });
}

export function useReducedEffects(): { reduced: boolean; ready: boolean } {
  const { preferences, ready } = usePreferences();
  const motionReduced = usePrefersReducedMotion();
  return {
    reduced: motionReduced || preferences.quality === "reduced" || preferences.quality === "off",
    ready,
  };
}
