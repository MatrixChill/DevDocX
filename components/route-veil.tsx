"use client";

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";

/**
 * A click-origin route reveal.
 *
 * The navigation is never delayed: Next starts it on the same click and this
 * overlay only covers the transition for ~640 ms. It layers a stepped digital
 * mask, a widening aperture, a scan distortion, particles and the destination
 * code over the page swap. It is skipped entirely under reduced motion or a
 * reduced/off graphics level, and never intercepts a click.
 */

const TONES: Record<string, string> = {
  effects: "atlas",
  design: "copper",
  vision: "lime",
  skills: "emerald",
  workspace: "teal",
  nexus: "cyan",
  assistant: "matrix",
  tutorials: "leaf",
  collections: "gold",
  library: "matrix",
  explore: "matrix",
  prompts: "lime",
  video: "cyan",
};

const DESTINATIONS: Record<string, { code: string; word: string }> = {
  "": { code: "ROOT // SIGNAL", word: "SIGNAL" },
  library: { code: "LIBRARY // OBJECTS", word: "LIBRARY" },
  explore: { code: "EXPLORE // CATALOG", word: "EXPLORE" },
  effects: { code: "ATLAS // RENDER", word: "ATLAS" },
  design: { code: "DESIGN // SYSTEM", word: "DESIGN" },
  video: { code: "MOTION // WEBM", word: "MOTION" },
  prompts: { code: "PROMPTS // LOCAL", word: "PROMPTS" },
  assistant: { code: "AI // RETRIEVAL", word: "ASSISTANT" },
  tutorials: { code: "TRAILS // LEARNING", word: "TRAILS" },
  favorites: { code: "BOARD // SAVED", word: "BOARD" },
  skills: { code: "SKILLS // CURATED", word: "SKILLS" },
  lab: { code: "LAB // PARAMETERS", word: "LAB" },
};

const PARTICLES = Array.from({ length: 11 }, (_, index) => ({
  x: ((index * 37) % 100) - 50,
  y: ((index * 61) % 100) - 50,
  delay: index * 22,
}));

type Veil = { x: number; y: number; tone: string; key: number; section: string };

export function RouteVeil() {
  const [veil, setVeil] = useState<Veil | null>(null);

  useEffect(() => {
    let timer = 0;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if (anchor.dataset.noVeil === "true") return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || document.documentElement.dataset.effects !== "full") return;
      if (document.documentElement.dataset.focus === "on") return;

      const section = url.pathname.split("/")[1] ?? "";
      setVeil({ x: event.clientX, y: event.clientY, tone: TONES[section] ?? "matrix", key: Date.now(), section });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVeil(null), 660);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(timer);
    };
  }, []);

  if (!veil) return null;

  const destination = DESTINATIONS[veil.section] ?? {
    code: `${veil.section.toUpperCase()} // PAGE`,
    word: veil.section.toUpperCase() || "SIGNAL",
  };
  const style = {
    "--veil-x": `${veil.x}px`,
    "--veil-y": `${veil.y}px`,
  } as CSSProperties;

  return (
    <div key={veil.key} className="route-veil" data-tone={veil.tone} style={style} aria-hidden="true">
      <span className="route-veil__wash" />
      <span className="route-veil__mask">
        {Array.from({ length: 12 }, (_, index) => (
          <i key={index} style={{ "--slat": index } as CSSProperties} />
        ))}
      </span>
      <span className="route-veil__scan" />
      <span className="route-veil__ring" />
      <span className="route-veil__particles">
        {PARTICLES.map((particle, index) => (
          <i
            key={index}
            style={
              {
                "--px": `${particle.x}px`,
                "--py": `${particle.y}px`,
                "--p-delay": `${particle.delay}ms`,
              } as CSSProperties
            }
          />
        ))}
      </span>
      <span className="route-veil__type">
        <b>{destination.code}</b>
        <em>{destination.word}</em>
      </span>
    </div>
  );
}
