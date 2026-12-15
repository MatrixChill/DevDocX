"use client";

/**
 * Adaptive Engine — the visitor-facing graphics modes.
 *
 * `lib/graphics-quality.ts` answers "how much can this machine afford" with four
 * measured budgets. This module adds the six modes a person understands and one
 * rule that keeps them stable:
 *
 *   Automático → measured profile, lowered only after sustained slowness
 *   Ultra      → ultra budget (large canvases, all decoration)
 *   Alta       → high budget
 *   Equilibrada→ medium budget (the honest default on a laptop)
 *   Económica  → low budget, fewer live previews, smaller canvases
 *   Essencial  → low budget, no live engines; posters and static frames
 *
 * Nothing here reads the model name, the GPU model or a fingerprint. The
 * automatic mode uses the same cheap signals as the render profile and the
 * frame times the stages already measure. Adaptation is downgrade-only and
 * rate-limited, so quality never oscillates between levels.
 */

import {
  STAGE_SLOW_EVENT,
  budgetFor,
  chooseProfile,
  detectDeviceSignals,
  isRenderProfile,
  parseRenderSnapshot,
  getRenderSnapshot,
  setRenderChoice,
  subscribeRenderQuality,
  type RenderBudget,
  type RenderProfileId,
} from "@/lib/graphics-quality";
import { savePreferences, type Quality } from "@/lib/preferences";

export const GRAPHICS_MODES = ["auto", "ultra", "high", "balanced", "economy", "essential"] as const;
export type GraphicsMode = (typeof GRAPHICS_MODES)[number];

export type PreviewFidelity = "live" | "reduced" | "poster";

export type GraphicsModeDefinition = {
  id: GraphicsMode;
  label: { pt: string; en: string };
  hint: { pt: string; en: string };
  /** Explicit budget for a manual mode; null means "use the measured profile". */
  profile: RenderProfileId | null;
  preview: PreviewFidelity;
  /** How many engines may run at the same time on one page. */
  maxLiveStages: number;
  heavyDemos: boolean;
  /** Display preference written alongside the mode, so one policy remains. */
  quality: Quality | null;
};

export const GRAPHICS_MODE_DEFINITIONS: Record<GraphicsMode, GraphicsModeDefinition> = {
  auto: {
    id: "auto",
    label: { pt: "Automático", en: "Automatic" },
    hint: {
      pt: "Mede o equipamento e o desempenho real. Baixa de nível só depois de lentidão sustentada.",
      en: "Measures the device and the real frame rate. Drops a level only after sustained slowness.",
    },
    profile: null,
    preview: "live",
    maxLiveStages: 3,
    heavyDemos: true,
    quality: null,
  },
  ultra: {
    id: "ultra",
    label: { pt: "Ultra", en: "Ultra" },
    hint: {
      pt: "Resolução máxima, partículas e reflexos completos. Para desktop com GPU dedicada.",
      en: "Maximum resolution, particles and reflections. For a desktop with a dedicated GPU.",
    },
    profile: "ultra",
    preview: "live",
    maxLiveStages: 4,
    heavyDemos: true,
    quality: "full",
  },
  high: {
    id: "high",
    label: { pt: "Alta", en: "High" },
    hint: {
      pt: "Tudo visível com limites sensatos. O melhor equilíbrio em portáteis recentes.",
      en: "Everything visible with sensible limits. The best balance on recent laptops.",
    },
    profile: "high",
    preview: "live",
    maxLiveStages: 3,
    heavyDemos: true,
    quality: "full",
  },
  balanced: {
    id: "balanced",
    label: { pt: "Equilibrada", en: "Balanced" },
    hint: {
      pt: "Nexus e chuva ativos, shaders a pedido. Boa escolha para a maioria dos equipamentos.",
      en: "Nexus and rain on, shaders on request. A good choice for most devices.",
    },
    profile: "medium",
    preview: "live",
    maxLiveStages: 2,
    heavyDemos: true,
    quality: "balanced",
  },
  economy: {
    id: "economy",
    label: { pt: "Económica", en: "Economy" },
    hint: {
      pt: "Uma demonstração de cada vez, resolução menor e menos partículas.",
      en: "One demonstration at a time, lower resolution and fewer particles.",
    },
    profile: "low",
    preview: "reduced",
    maxLiveStages: 1,
    heavyDemos: false,
    quality: "reduced",
  },
  essential: {
    id: "essential",
    label: { pt: "Essencial", en: "Essential" },
    hint: {
      pt: "Sem motores gráficos ativos. Posters reais e todo o conteúdo continuam acessíveis.",
      en: "No live graphics engines. Real posters and all content stay accessible.",
    },
    profile: "low",
    preview: "poster",
    maxLiveStages: 0,
    heavyDemos: false,
    quality: "off",
  },
};

export const GRAPHICS_MODE_KEY = "ddx-graphics-mode-v1";
export const GRAPHICS_MODE_EVENT = "ddx-graphics-mode-change";
/**
 * Who wrote the display preference last: the graphics mode or a person.
 * Without this marker, leaving Essential mode left `quality: "off"` behind and
 * effects stayed disabled for good (D18). A manual choice is never overwritten.
 */
export const GRAPHICS_QUALITY_ORIGIN_KEY = "ddx-quality-origin";

function qualityOrigin(): "mode" | "manual" {
  try {
    return window.localStorage.getItem(GRAPHICS_QUALITY_ORIGIN_KEY) === "manual" ? "manual" : "mode";
  } catch {
    return "mode";
  }
}

function setQualityOrigin(origin: "mode" | "manual" | null) {
  try {
    if (origin === null) window.localStorage.removeItem(GRAPHICS_QUALITY_ORIGIN_KEY);
    else window.localStorage.setItem(GRAPHICS_QUALITY_ORIGIN_KEY, origin);
  } catch {
    /* private mode */
  }
}

/** A deliberate display choice from the visitor, kept across mode changes. */
export function setManualQuality(quality: Quality) {
  setQualityOrigin("manual");
  savePreferences({ quality });
}

const LADDER: RenderProfileId[] = ["low", "medium", "high", "ultra"];

/**
 * The display preference a mode writes, and who owns it afterwards.
 *
 * A mode that declares a quality owns it (`mode`). Automatic declares none: if
 * the previous owner was a mode, the default display level comes back, so
 * effects are never left permanently off (D18). A manual choice is untouched.
 */
export function qualityPatchForMode(
  mode: GraphicsMode,
  origin: "mode" | "manual",
): { quality: Quality | null; origin: "mode" | "manual" | null } {
  const definition = GRAPHICS_MODE_DEFINITIONS[mode];
  if (definition.quality) return { quality: definition.quality, origin: "mode" };
  if (origin === "mode") return { quality: "balanced", origin: null };
  return { quality: null, origin };
}

export function isGraphicsMode(value: unknown): value is GraphicsMode {
  return typeof value === "string" && (GRAPHICS_MODES as readonly string[]).includes(value);
}

export function graphicsModeLabel(mode: GraphicsMode, locale: "pt" | "en"): string {
  return GRAPHICS_MODE_DEFINITIONS[mode].label[locale];
}

/** Plain-language reason for the detected profile, keyed by the stored id. */
const REASON_LABELS: Record<string, { pt: string; en: string }> = {
  software: { pt: "renderizador por software", en: "software renderer" },
  "reduced-motion": { pt: "movimento reduzido", en: "reduced motion" },
  "save-data": { pt: "poupança de dados", en: "data saver" },
  "few-cores": { pt: "poucos núcleos", en: "few cores" },
  "low-memory": { pt: "pouca memória", en: "low memory" },
  mobile: { pt: "dispositivo móvel", en: "mobile device" },
  capable: { pt: "equipamento capaz", en: "capable device" },
  "very-capable": { pt: "equipamento muito capaz", en: "very capable device" },
  default: { pt: "perfil por omissão", en: "default profile" },
};

export function renderReasonLabel(reason: string, locale: "pt" | "en"): string {
  return REASON_LABELS[reason]?.[locale] ?? reason;
}

/** Keeps an old preference meaningful: the four quality levels map to modes. */
export function deriveModeFromQuality(quality: Quality): GraphicsMode {
  if (quality === "full") return "high";
  if (quality === "reduced") return "economy";
  if (quality === "off") return "essential";
  return "auto";
}

/** One level lower, or null at the floor. Never raises quality. */
export function downgradeFrom(profile: RenderProfileId): RenderProfileId | null {
  const index = LADDER.indexOf(profile);
  return index > 0 ? LADDER[index - 1]! : null;
}

export type GraphicsPlan = {
  mode: GraphicsMode;
  /** Budget the stages actually receive. */
  profile: RenderProfileId;
  budget: RenderBudget;
  preview: PreviewFidelity;
  maxLiveStages: number;
  heavyDemos: boolean;
  /** Profile the device reported before any observation. */
  detected: RenderProfileId;
  /** True when a measured slowdown, not a person, lowered the profile. */
  measured: boolean;
};

/**
 * Resolves a mode into what the page may do. `downgrade` comes from the
 * governor and applies to the automatic mode only: an explicit choice is the
 * visitor's decision, not a statistic.
 */
export function planFor(
  mode: GraphicsMode,
  detected: RenderProfileId,
  downgrade: RenderProfileId | null = null,
): GraphicsPlan {
  const definition = GRAPHICS_MODE_DEFINITIONS[mode] ?? GRAPHICS_MODE_DEFINITIONS.auto;
  if (definition.profile) {
    return {
      mode: definition.id,
      profile: definition.profile,
      budget: budgetFor(definition.profile),
      preview: definition.preview,
      maxLiveStages: definition.maxLiveStages,
      heavyDemos: definition.heavyDemos,
      detected,
      measured: false,
    };
  }

  let profile = detected;
  if (downgrade && isRenderProfile(downgrade) && LADDER.indexOf(downgrade) < LADDER.indexOf(detected)) {
    profile = downgrade;
  }
  const preview: PreviewFidelity = profile === "low" ? "reduced" : "live";
  const maxLiveStages = profile === "ultra" ? 4 : profile === "high" ? 3 : profile === "medium" ? 2 : 1;
  return {
    mode: "auto",
    profile,
    budget: budgetFor(profile),
    preview,
    maxLiveStages,
    heavyDemos: profile !== "low",
    detected,
    measured: profile !== detected,
  };
}

/* ---------------------------------------------------------- frame governor */

export type GovernorVerdict = {
  /** Smoothed frames per second. */
  fps: number;
  /** The current stretch is fast enough to keep the level. */
  steady: boolean;
  /** Enough evidence accumulated to offer a lower level. */
  canSuggest: boolean;
};

export type PerformanceGovernor = {
  push: (deltaMs: number, now?: number) => GovernorVerdict;
  reset: () => void;
};

/**
 * Small, testable frame-rate governor. It never changes a level: it reports
 * that a lower level is justified. The interface or the automatic mode decides.
 *
 * - an exponential moving average ignores a single long frame;
 * - at least `minSamples` frames are needed before any verdict counts;
 * - a suggestion needs `sustainedMs` of slow frames and respects a cooldown,
 *   so a page that stutters while loading does not permanently lose quality.
 */
export function createPerformanceGovernor(options?: {
  thresholdFps?: number;
  minSamples?: number;
  sustainedMs?: number;
  cooldownMs?: number;
  alpha?: number;
}): PerformanceGovernor {
  const thresholdFps = options?.thresholdFps ?? 42;
  const minSamples = options?.minSamples ?? 60;
  const sustainedMs = options?.sustainedMs ?? 2_500;
  const cooldownMs = options?.cooldownMs ?? 20_000;
  const alpha = options?.alpha ?? 0.12;

  let average = 0;
  let samples = 0;
  let slowSince = 0;
  let lastSuggestion = -Infinity;

  const reset = () => {
    average = 0;
    samples = 0;
    slowSince = 0;
  };

  return {
    reset,
    push(deltaMs, now = Date.now()) {
      const delta = Number.isFinite(deltaMs) && deltaMs > 0 ? Math.min(200, deltaMs) : 16.7;
      const instant = 1000 / delta;
      average = samples === 0 ? instant : average + alpha * (instant - average);
      samples += 1;

      const slow = average < thresholdFps;
      if (!slow) {
        slowSince = 0;
        return { fps: average, steady: samples >= minSamples, canSuggest: false };
      }
      if (samples < minSamples) return { fps: average, steady: false, canSuggest: false };
      if (slowSince === 0) slowSince = now;
      const sustained = now - slowSince >= sustainedMs;
      const cooled = now - lastSuggestion >= cooldownMs;
      if (sustained && cooled) {
        lastSuggestion = now;
        slowSince = now;
        return { fps: average, steady: false, canSuggest: true };
      }
      return { fps: average, steady: false, canSuggest: false };
    },
  };
}

/* -------------------------------------------------------------- persistence */

let cachedMode: GraphicsMode | null = null;
let cachedSnapshot: string | null = null;
const listeners = new Set<() => void>();

export function readStoredMode(): GraphicsMode {
  if (cachedMode !== null) return cachedMode;
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(GRAPHICS_MODE_KEY);
    cachedMode = isGraphicsMode(raw) ? raw : "auto";
  } catch {
    cachedMode = "auto";
  }
  return cachedMode;
}

function stateSnapshot(): string {
  if (typeof window === "undefined") return "ssr";
  const mode = readStoredMode();
  const render = parseRenderSnapshot(getRenderSnapshot());
  // `profile` already includes the stored choice; detection is measured from the
  // device signals so the panel can say what the machine offers, not what the
  // visitor selected.
  const detected = chooseProfile({ ...detectDeviceSignals(), software: render.software }).profile;
  return JSON.stringify({ mode, detected, software: render.software, ready: render.ready });
}

export function getGraphicsSnapshot(): string {
  if (cachedSnapshot === null) cachedSnapshot = stateSnapshot();
  return cachedSnapshot;
}

export function getServerGraphicsSnapshot(): string {
  return "ssr";
}

export type GraphicsState = {
  mode: GraphicsMode;
  detected: RenderProfileId;
  software: boolean;
  ready: boolean;
};

export function parseGraphicsSnapshot(raw: string): GraphicsState {
  if (!raw || raw === "ssr") {
    return { mode: "auto", detected: "medium", software: false, ready: false };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<GraphicsState>;
    return {
      mode: isGraphicsMode(parsed.mode) ? parsed.mode : "auto",
      detected: isRenderProfile(parsed.detected) ? parsed.detected : "medium",
      software: Boolean(parsed.software),
      ready: Boolean(parsed.ready),
    };
  } catch {
    return { mode: "auto", detected: "medium", software: false, ready: false };
  }
}

function publish() {
  cachedSnapshot = null;
  if (typeof document !== "undefined") {
    document.documentElement.dataset.graphicsMode = readStoredMode();
  }
  listeners.forEach((listener) => listener());
}

export function subscribeGraphicsMode(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") return () => listeners.delete(listener);
  const onEvent = () => {
    cachedMode = null;
    publish();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== GRAPHICS_MODE_KEY && event.key !== null) return;
    cachedMode = null;
    publish();
  };
  window.addEventListener(GRAPHICS_MODE_EVENT, onEvent);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener(GRAPHICS_MODE_EVENT, onEvent);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Stores the mode and keeps the older policies truthful: the manual profile
 * wins over detection and the display preference receives the matching level.
 * Local storage only; nothing leaves the browser.
 */
export function setGraphicsMode(mode: GraphicsMode): GraphicsState {
  const next = isGraphicsMode(mode) ? mode : "auto";
  cachedMode = next;
  try {
    window.localStorage.setItem(GRAPHICS_MODE_KEY, next);
  } catch {
    /* private mode: the mode lasts for this session */
  }
  const definition = GRAPHICS_MODE_DEFINITIONS[next];
  if (definition.profile) setRenderChoice(definition.profile);
  else setRenderChoice("auto");
  const patch = qualityPatchForMode(next, qualityOrigin());
  // Leaving a manual mode (Essential, Economy) restores the default display
  // level instead of keeping effects off. A manual quality choice survives.
  if (patch.quality) savePreferences({ quality: patch.quality });
  if (patch.origin !== "mode") setQualityOrigin(patch.origin);
  publish();
  window.dispatchEvent(new Event(GRAPHICS_MODE_EVENT));
  return parseGraphicsSnapshot(getGraphicsSnapshot());
}

/** Called once at start-up so the attribute exists before the first stage. */
export function applyGraphicsMode(): GraphicsMode {
  const mode = readStoredMode();
  if (typeof document !== "undefined") document.documentElement.dataset.graphicsMode = mode;
  return mode;
}

/* ------------------------------------------------- measured stage-slow offers */

export type SlowOffer = { profile: RenderProfileId; fps: number; suggestion: RenderProfileId };

export function suggestionFromSlow(profile: RenderProfileId, fps: number): SlowOffer | null {
  const suggestion = downgradeFrom(profile);
  if (!suggestion) return null;
  return { profile, fps: Math.round(fps), suggestion };
}

export { STAGE_SLOW_EVENT };
