"use client";

import { useSyncExternalStore } from "react";

/**
 * Local, account-free personalisation.
 * Two independent axes:
 *  - level: how much explanation the interface volunteers ("guided" | "direct")
 *  - intent: what the person wants from the catalogue
 * Nothing here is sent to a server.
 */

export type Level = "guided" | "direct";
export type Goal = "learn" | "build" | "explore" | "websites" | "apps" | "ai" | "design" | "tools" | "unknown";

/** How much the visitor already programs. Stored separately from the UI level
 * so the same answer can drive copy, recommendations and AI tone later. */
export type Experience = "never" | "learning" | "projects" | "experienced";
export type Budget = "free" | "mixed" | "any";

export type Profile = {
  level: Level;
  goal: Goal;
  interests: string[];
  freeOnly: boolean;
  experience?: Experience;
  budget?: Budget;
  createdAt: string;
};

const KEY = "ddx-profile";
const EVENT = "ddx-profile-change";

let cached: string | null = null;

export const INTERESTS = [
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "ai", label: "IA" },
  { id: "design", label: "Design" },
  { id: "csharp", label: "C# / .NET" },
  { id: "python", label: "Python" },
  { id: "mobile", label: "Mobile" },
  { id: "games", label: "Jogos" },
  { id: "security", label: "Segurança" },
] as const;

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readRaw(): string {
  if (cached !== null) return cached;
  try {
    cached = localStorage.getItem(KEY) ?? "none";
  } catch {
    cached = "none";
  }
  return cached;
}

/** Server render never guesses a profile; the client hydrates into the real one. */
function getServerSnapshot(): string {
  return "ssr";
}

const GOALS: Goal[] = ["learn", "build", "explore", "websites", "apps", "ai", "design", "tools", "unknown"];
const EXPERIENCES: Experience[] = ["never", "learning", "projects", "experienced"];

export function isGoal(value: unknown): value is Goal {
  return typeof value === "string" && (GOALS as string[]).includes(value);
}

function parse(raw: string): Profile | null {
  if (!raw.startsWith("{")) return null;
  try {
    const value = JSON.parse(raw) as Partial<Profile>;
    if (value.level !== "guided" && value.level !== "direct") return null;
    return {
      level: value.level,
      goal: isGoal(value.goal) ? value.goal : "explore",
      interests: Array.isArray(value.interests) ? value.interests.filter((i): i is string => typeof i === "string") : [],
      freeOnly: value.freeOnly === true,
      experience:
        typeof value.experience === "string" && (EXPERIENCES as string[]).includes(value.experience)
          ? (value.experience as Experience)
          : undefined,
      budget: value.budget === "free" || value.budget === "mixed" || value.budget === "any" ? value.budget : undefined,
      createdAt: typeof value.createdAt === "string" ? value.createdAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function applyLevel(level: Level) {
  document.documentElement.dataset.level = level;
}

export function saveProfile(profile: Profile) {
  const raw = JSON.stringify(profile);
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* private mode: keep the in-memory state for this session */
  }
  cached = raw;
  applyLevel(profile.level);
  window.dispatchEvent(new Event(EVENT));
}

export function setLevel(level: Level) {
  const current = parse(readRaw());
  saveProfile({ ...(current ?? { goal: "explore", interests: [], freeOnly: false, createdAt: new Date().toISOString() }), level });
}

export function resetProfile() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  cached = "none";
  document.documentElement.dataset.level = "guided";
  window.dispatchEvent(new Event(EVENT));
}

export function useProfile(): { profile: Profile | null; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, readRaw, getServerSnapshot);
  return { profile: raw === "ssr" ? null : parse(raw), ready: raw !== "ssr" };
}

const SKIP_KEY = "ddx-onboarding-skip";
let skipCache: string | null = null;

function readSkip(): string {
  if (skipCache !== null) return skipCache;
  try {
    skipCache = localStorage.getItem(SKIP_KEY) === "yes" ? "yes" : "no";
  } catch {
    skipCache = "no";
  }
  return skipCache;
}

function getSkipServerSnapshot(): string {
  return "ssr";
}

export function skipOnboarding() {
  try {
    localStorage.setItem(SKIP_KEY, "yes");
  } catch {
    /* ignore */
  }
  skipCache = "yes";
  window.dispatchEvent(new Event(EVENT));
}

/** Auto-open happens once; skipping is remembered locally. */
export function useOnboardingSkip(): { skipped: boolean; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, readSkip, getSkipServerSnapshot);
  return { skipped: raw === "yes", ready: raw !== "ssr" };
}

/** Homepage recommendations: deterministic, derived only from the profile. */
export function recommend(profile: Profile): { trail: string; pack: string; extra: string } {
  const has = (id: string) => profile.interests.includes(id);
  if (has("csharp")) return { trail: "csharp-do-zero", pack: "csharp-dotnet", extra: "visual-studio-code" };
  if (has("python")) return { trail: "python-primeiro-servico", pack: "python-ai-local", extra: "uv" };
  if (has("design")) return { trail: "design-para-devs", pack: "design-system", extra: "figma" };
  if (has("ai")) return { trail: "ia-no-editor", pack: "ai-agents", extra: "claude-code" };
  if (has("frontend")) return { trail: "frontend-primeiro-site", pack: "frontend-free", extra: "react" };
  if (has("security")) return { trail: "seguranca-essencial", pack: "cyberseguranca-defensiva", extra: "bitwarden" };
  if (profile.goal === "learn") return { trail: "primeira-semana", pack: "zero-budget", extra: "visual-studio-code" };
  if (profile.goal === "build" || profile.goal === "apps") return { trail: "stack-gratuita", pack: "zero-budget", extra: "nextjs" };
  if (profile.goal === "websites") return { trail: "frontend-primeiro-site", pack: "frontend-free", extra: "react" };
  if (profile.goal === "design") return { trail: "design-para-devs", pack: "design-system", extra: "figma" };
  if (profile.goal === "ai") return { trail: "ia-no-editor", pack: "ai-agents", extra: "claude-code" };
  return { trail: "primeira-semana", pack: "frontend-free", extra: "visual-studio-code" };
}
