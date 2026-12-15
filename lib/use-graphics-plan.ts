"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  STAGE_SLOW_EVENT,
  getGraphicsSnapshot,
  getServerGraphicsSnapshot,
  parseGraphicsSnapshot,
  planFor,
  setGraphicsMode,
  subscribeGraphicsMode,
  suggestionFromSlow,
  type GraphicsMode,
  type GraphicsPlan,
  type SlowOffer,
} from "@/lib/adaptive";
import { useRenderProfile } from "@/lib/use-render-profile";
import type { RenderProfileId } from "@/lib/graphics-quality";

export type GraphicsPlanState = {
  plan: GraphicsPlan;
  mode: GraphicsMode;
  ready: boolean;
  detected: RenderProfileId;
  software: boolean;
  /** Reasons the detected profile was chosen, for the settings screen. */
  reasons: string[];
  /** A lower level the governor thinks is justified right now. */
  offer: SlowOffer | null;
  applyOffer: () => void;
  dismissOffer: () => void;
  setMode: (mode: GraphicsMode) => void;
};

/**
 * One hook for every stage decision on the page.
 *
 * The plan comes from the stored mode plus the measured profile. In automatic
 * mode the frame governor may lower one level after sustained slowness; the
 * change is local to this session and only ever lowers. An explicit mode is
 * never overridden, and the visitor can accept or ignore the offer.
 */
export function useGraphicsPlan(): GraphicsPlanState {
  const raw = useSyncExternalStore(subscribeGraphicsMode, getGraphicsSnapshot, getServerGraphicsSnapshot);
  const state = parseGraphicsSnapshot(raw);
  const render = useRenderProfile();
  const [downgrade, setDowngrade] = useState<RenderProfileId | null>(null);
  const [offer, setOffer] = useState<SlowOffer | null>(null);

  const plan = useMemo(() => planFor(state.mode, state.detected, downgrade), [state.mode, state.detected, downgrade]);

  useEffect(() => {
    if (state.ready) document.documentElement.dataset.graphicsMode = state.mode;
  }, [state.ready, state.mode]);

  useEffect(() => {
    if (state.mode !== "auto") return;
    const onSlow = (event: Event) => {
      const detail = (event as CustomEvent<{ profile?: RenderProfileId; fps?: number }>).detail;
      if (!detail || typeof detail.fps !== "number") return;
      const next = suggestionFromSlow(plan.profile, detail.fps);
      if (next) setOffer(next);
    };
    window.addEventListener(STAGE_SLOW_EVENT, onSlow);
    return () => window.removeEventListener(STAGE_SLOW_EVENT, onSlow);
  }, [state.mode, plan.profile]);

  const applyOffer = useCallback(() => {
    if (!offer) return;
    setDowngrade(offer.suggestion);
    setOffer(null);
  }, [offer]);

  const dismissOffer = useCallback(() => setOffer(null), []);

  return {
    plan,
    mode: state.mode,
    ready: state.ready,
    detected: state.detected,
    software: state.software,
    reasons: render.reasons,
    // A manual mode never shows an automatic suggestion, even one received earlier.
    offer: state.mode === "auto" ? offer : null,
    applyOffer,
    dismissOffer,
    setMode: setGraphicsMode,
  };
}
