"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  budgetFor,
  getRenderSnapshot,
  getServerRenderSnapshot,
  parseRenderSnapshot,
  subscribeRenderQuality,
  type RenderBudget,
  type RenderProfileId,
  type RenderQualityChoice,
  type RenderReason,
  type DeviceSignals,
} from "@/lib/graphics-quality";

export type RenderProfileState = {
  ready: boolean;
  choice: RenderQualityChoice;
  profile: RenderProfileId;
  budget: RenderBudget;
  reasons: RenderReason[];
  signals: DeviceSignals;
  software: boolean;
};

/**
 * Subscribes a component to the current render profile. The server snapshot is
 * "ssr", so hydration renders the neutral profile until the client snapshot is
 * available; no markup depends on an unknown GPU before mount.
 */
export function useRenderProfile(): RenderProfileState {
  const raw = useSyncExternalStore(subscribeRenderQuality, getRenderSnapshot, getServerRenderSnapshot);
  const state = parseRenderSnapshot(raw);
  // The attribute is read by CSS and by code that has no React tree (loops,
  // export). It is refreshed whenever the profile actually changes.
  useEffect(() => {
    if (state.ready) document.documentElement.dataset.renderProfile = state.profile;
  }, [state.ready, state.profile]);
  return {
    ready: state.ready,
    choice: state.choice,
    profile: state.profile,
    budget: budgetFor(state.profile),
    reasons: state.reasons,
    signals: state.signals,
    software: state.software,
  };
}
