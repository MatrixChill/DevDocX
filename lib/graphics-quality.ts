"use client";

/**
 * Central graphics-quality model for every animated stage.
 *
 * The visitor's display preference (`lib/preferences.ts`) says how much the
 * interface may animate. This model answers a different question: how much GPU
 * and CPU can this specific machine afford for one canvas, and how should that
 * change while the effect runs.
 *
 * - Four profiles: low, medium, high, ultra. Each carries a real budget read by
 *   `useShaderStage` and `startCanvasStage` (DPR, pixel budget, FPS cap,
 *   raymarching steps, particle ceiling).
 * - Automatic detection uses only cheap browser signals: cores, memory, coarse
 *   pointer, save-data, reduced motion and screen size. A software renderer is
 *   reported later by an existing WebGL context, so detection never creates a
 *   context on its own.
 * - An explicit choice is stored in this browser and always wins over the
 *   automatic profile. Nothing is sent anywhere.
 * - The profile is mirrored to `<html data-render-profile>` so CSS can adapt
 *   without JavaScript re-renders.
 */

export type RenderProfileId = "low" | "medium" | "high" | "ultra";
export type RenderQualityChoice = "auto" | RenderProfileId;

export type RenderBudget = {
  id: RenderProfileId;
  /** Ceiling for the canvas backing-store ratio. */
  maxDpr: number;
  /** Upper bound of width × height × dpr² for one stage. */
  pixelBudget: number;
  /** Frame-rate ceiling. The loop never runs faster than this. */
  maxFps: number;
  /** Raymarching steps offered to shaders that declare `uniform float u_steps`. */
  raymarchSteps: number;
  /** Multiplier for particle counts, before the absolute ceiling below. */
  particleScale: number;
  maxParticles: number;
  /** Whether a 2D canvas may request antialiasing (unused by WebGL, kept honest). */
  antialias: boolean;
};

export const RENDER_BUDGETS: Record<RenderProfileId, RenderBudget> = {
  low: {
    id: "low",
    maxDpr: 1,
    pixelBudget: 340_000,
    maxFps: 30,
    raymarchSteps: 36,
    particleScale: 0.4,
    maxParticles: 900,
    antialias: false,
  },
  medium: {
    id: "medium",
    maxDpr: 1.3,
    pixelBudget: 900_000,
    maxFps: 45,
    raymarchSteps: 56,
    particleScale: 0.7,
    maxParticles: 1600,
    antialias: false,
  },
  high: {
    id: "high",
    maxDpr: 1.75,
    pixelBudget: 2_100_000,
    maxFps: 60,
    raymarchSteps: 80,
    particleScale: 1,
    maxParticles: 2400,
    antialias: true,
  },
  ultra: {
    id: "ultra",
    maxDpr: 2,
    pixelBudget: 3_600_000,
    maxFps: 60,
    raymarchSteps: 104,
    particleScale: 1,
    maxParticles: 3200,
    antialias: true,
  },
};

export const RENDER_PROFILES: RenderProfileId[] = ["low", "medium", "high", "ultra"];

export type RenderReason =
  | "software"
  | "reduced-motion"
  | "save-data"
  | "few-cores"
  | "low-memory"
  | "mobile"
  | "capable"
  | "very-capable"
  | "default";

export type DeviceSignals = {
  cores: number;
  /** Device memory in GB when the browser exposes it; null when unknown. */
  memory: number | null;
  mobile: boolean;
  coarse: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  screenPixels: number;
  dpr: number;
  software: boolean;
};

export const SSR_SIGNALS: DeviceSignals = {
  cores: 4,
  memory: null,
  mobile: false,
  coarse: false,
  reducedMotion: false,
  saveData: false,
  screenPixels: 1_440_000,
  dpr: 1,
  software: false,
};

function navigatorWithHints(): Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
} {
  return navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
}

/** Cheap capabilities only: this never creates a graphics context. */
export function detectDeviceSignals(): DeviceSignals {
  if (typeof window === "undefined" || typeof navigator === "undefined") return SSR_SIGNALS;
  const nav = navigatorWithHints();
  const memory = typeof nav.deviceMemory === "number" ? nav.deviceMemory : null;
  const cores = Number.isFinite(nav.hardwareConcurrency) && nav.hardwareConcurrency > 0 ? nav.hardwareConcurrency : 4;
  const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  const mobile = coarse || /android|iphone|ipad|ipod|mobile/i.test(nav.userAgent);
  const reducedMotion =
    typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    cores,
    memory,
    mobile,
    coarse,
    reducedMotion,
    saveData: Boolean(nav.connection?.saveData),
    screenPixels: Math.max(1, Math.round(window.screen.width * (window.devicePixelRatio || 1) * window.screen.height * (window.devicePixelRatio || 1))),
    dpr: window.devicePixelRatio || 1,
    software: false,
  };
}

/**
 * Chooses a profile from signals. Capable machines keep their quality: the
 * score only falls for a concrete, stated reason, and a single weak signal
 * does not drag an eight-core machine to low.
 */
export function chooseProfile(signals: DeviceSignals): { profile: RenderProfileId; reasons: RenderReason[] } {
  const reasons: RenderReason[] = [];
  if (signals.software) {
    reasons.push("software");
    // Software rasterisation is an order of magnitude slower; stay low even on
    // a fast CPU so the page keeps answering.
    return { profile: "low", reasons };
  }
  let score = 2;
  if (signals.reducedMotion) {
    reasons.push("reduced-motion");
    return { profile: "low", reasons };
  }
  if (signals.saveData) {
    score -= 1;
    reasons.push("save-data");
  }
  if (signals.cores <= 2) {
    score -= 2;
    reasons.push("few-cores");
  } else if (signals.cores <= 4) {
    score -= 1;
    reasons.push("few-cores");
  } else if (signals.cores >= 10) {
    score += 1;
  }
  if (signals.memory !== null) {
    if (signals.memory <= 2) {
      score -= 2;
      reasons.push("low-memory");
    } else if (signals.memory <= 4) {
      score -= 1;
      reasons.push("low-memory");
    } else if (signals.memory >= 8) {
      score += 1;
    }
  }
  if (signals.mobile || signals.coarse) {
    score -= 1;
    reasons.push("mobile");
  }
  if (signals.screenPixels > 6_000_000 && score >= 4) {
    // A very large, high-DPR surface with an uncertain GPU: keep ultra for
    // powerful desktops only, otherwise high is the honest ceiling.
    score -= 1;
  }
  // A coarse pointer is a strong signal of a battery-powered device.
  if (signals.coarse && score > 2) score = 2;

  if (score >= 4) {
    reasons.push("very-capable");
    return { profile: "ultra", reasons };
  }
  if (score === 3) {
    reasons.push("capable");
    return { profile: "high", reasons };
  }
  if (score <= 0) return { profile: "low", reasons };
  if (reasons.length === 0) reasons.push("default");
  return { profile: "medium", reasons };
}

export function budgetFor(profile: RenderProfileId): RenderBudget {
  return RENDER_BUDGETS[profile];
}

export const RENDER_QUALITY_KEY = "ddx-stage-quality-v1";
const EVENT = "ddx-stage-quality-change";

type RenderState = {
  choice: RenderQualityChoice;
  profile: RenderProfileId;
  reasons: RenderReason[];
  signals: DeviceSignals;
  software: boolean;
  ready: boolean;
};

let softwareReported = false;
let cachedChoice: RenderQualityChoice | null = null;
let cachedSnapshot: string | null = null;
const listeners = new Set<() => void>();

export function isRenderProfile(value: unknown): value is RenderProfileId {
  return value === "low" || value === "medium" || value === "high" || value === "ultra";
}

export function isRenderChoice(value: unknown): value is RenderQualityChoice {
  return value === "auto" || isRenderProfile(value);
}

function readChoice(): RenderQualityChoice {
  if (cachedChoice !== null) return cachedChoice;
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(RENDER_QUALITY_KEY);
    cachedChoice = isRenderChoice(raw) ? raw : "auto";
  } catch {
    cachedChoice = "auto";
  }
  return cachedChoice;
}

function computeState(): RenderState {
  const signals = { ...detectDeviceSignals(), software: softwareReported };
  const detected = chooseProfile(signals);
  const choice = readChoice();
  const profile = choice === "auto" ? detected.profile : choice;
  return {
    choice,
    profile,
    reasons: detected.reasons,
    signals,
    software: softwareReported,
    ready: typeof window !== "undefined",
  };
}

function serialise(state: RenderState) {
  return JSON.stringify(state);
}

export function getRenderSnapshot(): string {
  if (cachedSnapshot === null) cachedSnapshot = serialise(computeState());
  return cachedSnapshot;
}

export function getServerRenderSnapshot(): string {
  return "ssr";
}

export function parseRenderSnapshot(raw: string): RenderState {
  if (raw === "ssr" || !raw) {
    return {
      choice: "auto",
      profile: "medium",
      reasons: ["default"],
      signals: SSR_SIGNALS,
      software: false,
      ready: false,
    };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<RenderState>;
    if (!parsed || !isRenderProfile(parsed.profile)) throw new Error("invalid");
    return {
      choice: isRenderChoice(parsed.choice) ? parsed.choice : "auto",
      profile: parsed.profile,
      reasons: Array.isArray(parsed.reasons) ? (parsed.reasons as RenderReason[]) : ["default"],
      signals: parsed.signals ?? SSR_SIGNALS,
      software: Boolean(parsed.software),
      ready: Boolean(parsed.ready),
    };
  } catch {
    return computeState();
  }
}

function emit() {
  cachedSnapshot = null;
  if (typeof document !== "undefined") {
    const state = parseRenderSnapshot(getRenderSnapshot());
    document.documentElement.dataset.renderProfile = state.profile;
  }
  listeners.forEach((listener) => listener());
}

/** Applies the profile attribute before the first animated frame. */
export function applyRenderProfile(): RenderState {
  const state = parseRenderSnapshot(getRenderSnapshot());
  if (typeof document !== "undefined") document.documentElement.dataset.renderProfile = state.profile;
  return state;
}

export function setRenderChoice(choice: RenderQualityChoice): RenderState {
  cachedChoice = isRenderChoice(choice) ? choice : "auto";
  try {
    if (cachedChoice === "auto") window.localStorage.removeItem(RENDER_QUALITY_KEY);
    else window.localStorage.setItem(RENDER_QUALITY_KEY, cachedChoice);
  } catch {
    /* private mode: the choice lasts for this session */
  }
  emit();
  return parseRenderSnapshot(getRenderSnapshot());
}

/** Called by an existing context; never creates one just to detect a renderer. */
export function reportSoftwareRenderer(software: boolean) {
  if (software === softwareReported) return;
  softwareReported = software;
  emit();
}

export function subscribeRenderQuality(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") return () => listeners.delete(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== RENDER_QUALITY_KEY) return;
    cachedChoice = null;
    emit();
  };
  const onEvent = () => emit();
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, onEvent);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, onEvent);
  };
}

/** Snapshot helpers for code that is not a React component (effects, loops). */
export function readRenderBudget(): RenderBudget {
  return budgetFor(parseRenderSnapshot(getRenderSnapshot()).profile);
}

/* ------------------------------------------------------------------ policy */

/**
 * The display preference and the render profile are two axes, not two systems.
 *
 * - The preference (`data-quality`) says what the visitor allows the interface
 *   to do: full, balanced, reduced or off.
 * - The profile says how much this machine can afford: low, medium, high, ultra.
 *
 * The preference is the ceiling, the profile is the capacity. Reduced caps the
 * stage at the low budget, off allows none, balanced and full accept whatever
 * the device was measured to support. The manual profile choice still wins over
 * detection; it can lower or raise capacity, never override `off`.
 */
export type QualityPreference = "full" | "balanced" | "reduced" | "off";

export type StagePolicy = {
  preference: QualityPreference;
  /** A stage may draw at all. */
  allowed: boolean;
  /** Frames may advance. False means one static composition. */
  animated: boolean;
  /** Hardest profile the preference permits; null means no ceiling. */
  ceiling: RenderProfileId | null;
};

export function readQualityPreference(): QualityPreference {
  if (typeof document === "undefined") return "balanced";
  const value = document.documentElement.dataset.quality;
  return value === "full" || value === "balanced" || value === "reduced" || value === "off" ? value : "balanced";
}

export function stagePolicy(preference: QualityPreference = readQualityPreference()): StagePolicy {
  if (preference === "off") return { preference, allowed: false, animated: false, ceiling: "low" };
  if (preference === "reduced") return { preference, allowed: true, animated: false, ceiling: "low" };
  return { preference, allowed: true, animated: true, ceiling: null };
}

/** Applies the preference ceiling to a detected or chosen profile. */
export function policyBudget(profile: RenderProfileId, preference: QualityPreference = readQualityPreference()): RenderBudget {
  const { ceiling } = stagePolicy(preference);
  const base = budgetFor(profile);
  if (!ceiling) return base;
  const cap = budgetFor(ceiling);
  return {
    ...base,
    maxDpr: Math.min(base.maxDpr, cap.maxDpr),
    pixelBudget: Math.min(base.pixelBudget, cap.pixelBudget),
    maxFps: Math.min(base.maxFps, cap.maxFps),
    raymarchSteps: Math.min(base.raymarchSteps, cap.raymarchSteps),
    particleScale: Math.min(base.particleScale, cap.particleScale),
    maxParticles: Math.min(base.maxParticles, cap.maxParticles),
  };
}

/** Budget for a stage: measured profile, capped by the display preference. */
export function readStageBudget(): RenderBudget {
  return policyBudget(parseRenderSnapshot(getRenderSnapshot()).profile, readQualityPreference());
}

export const PREFERENCE_EVENT = "ddx-preferences-change";

/** Listens to the preference attributes without re-reading storage. */
export function subscribeStagePolicy(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onStorage = (event: StorageEvent) => {
    if (event.key === "ddx-preferences" || event.key === "ddx-effects" || event.key === null) listener();
  };
  window.addEventListener(PREFERENCE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PREFERENCE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

/* --------------------------------------------------------- measured slowness */

export const STAGE_SLOW_EVENT = "ddx-stage-slow";
let lastSlowReport = 0;

/**
 * Reports sustained slowness without forcing a profile change. The panel offers
 * a lower profile; the visitor keeps the final decision, so the interface never
 * oscillates between levels on its own.
 */
export function reportStageSlow(profile: RenderProfileId, fps: number) {
  if (typeof window === "undefined") return;
  const now = Date.now();
  if (now - lastSlowReport < 20_000) return;
  lastSlowReport = now;
  window.dispatchEvent(new CustomEvent(STAGE_SLOW_EVENT, { detail: { profile, fps: Math.round(fps) } }));
}

export function renderProfileLabel(profile: RenderProfileId, locale: "pt" | "en"): string {
  const labels: Record<RenderProfileId, { pt: string; en: string }> = {
    low: { pt: "Baixa", en: "Low" },
    medium: { pt: "Média", en: "Medium" },
    high: { pt: "Alta", en: "High" },
    ultra: { pt: "Ultra", en: "Ultra" },
  };
  return labels[profile][locale];
}
