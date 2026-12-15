"use client";

import { Moon, Sun, Circle } from "lucide-react";
import { useSyncExternalStore, type MouseEvent } from "react";
import { useI18n } from "@/lib/i18n";

const THEMES = ["ink", "paper", "amoled"] as const;
type Theme = (typeof THEMES)[number];

const LABELS = {
  pt: { ink: "Matrix Dark", paper: "Matrix Light", amoled: "AMOLED" },
  en: { ink: "Matrix Dark", paper: "Matrix Light", amoled: "AMOLED" },
} as const;
const EVENT = "ddx-theme-change";

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

function getSnapshot(): Theme {
  const value = document.documentElement.dataset.theme;
  return value === "paper" || value === "amoled" ? value : "ink";
}

function getServerSnapshot(): Theme {
  return "ink";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const { locale } = useI18n();
  const label = LABELS[locale][theme];

  function cycle(event: MouseEvent<HTMLButtonElement>) {
    const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length] as Theme;
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("ddx-theme", next);
      } catch {
        /* preference stays in memory only */
      }
      window.dispatchEvent(new Event(EVENT));
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const quality = document.documentElement.dataset.quality;
    const transitionDocument = document as Document & {
      startViewTransition?: (callback: () => void) => { finished: Promise<void> };
    };

    if (reduced || quality === "off" || !transitionDocument.startViewTransition) {
      apply();
      return;
    }

    // The new theme is revealed from the button itself, like a light front.
    const rect = event.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty("--theme-x", `${((rect.left + rect.width / 2) / window.innerWidth) * 100}%`);
    document.documentElement.style.setProperty("--theme-y", `${((rect.top + rect.height / 2) / window.innerHeight) * 100}%`);
    document.documentElement.dataset.themeTransition = "on";
    try {
      const transition = transitionDocument.startViewTransition(apply);
      transition.finished.finally(() => {
        delete document.documentElement.dataset.themeTransition;
      });
    } catch {
      delete document.documentElement.dataset.themeTransition;
      apply();
    }
  }

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={locale === "en" ? `Theme: ${label}. Toggle theme` : `Tema: ${label}. Alternar tema`}
      title={locale === "en" ? `Theme: ${label}` : `Tema: ${label}`}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-fg-muted transition hover:border-line-strong hover:text-fg"
    >
      {theme === "paper" ? <Sun size={15} /> : theme === "amoled" ? <Circle size={14} /> : <Moon size={15} />}
    </button>
  );
}
