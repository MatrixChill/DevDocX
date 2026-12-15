"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePreferences } from "@/lib/preferences";
import { usePrefersReducedMotion } from "@/lib/effects";
import { useI18n } from "@/lib/i18n";
import { ParticleWord } from "@/components/particle-word";

const Scene = dynamic(() => import("@/components/spatial/devdocx-scene"), {
  ssr: false,
  loading: () => null,
});

const LINKS = [
  { href: "/library?kind=component", label: "Componentes", labelEn: "Components", mark: "UI" },
  { href: "/library?kind=effect", label: "Efeitos", labelEn: "Effects", mark: "FX" },
  { href: "/library?kind=video", label: "Vídeo", labelEn: "Video", mark: "▶" },
  { href: "/library?kind=asset3d", label: "3D", labelEn: "3D", mark: "◇" },
] as const;

function SpatialPoster() {
  return (
    <div className="spatial-poster" aria-hidden="true">
      {[
        { label: "interface.tsx", lines: true },
        { label: "camera / depth", lines: true },
        { label: "skills / agent", lines: true },
        { label: "build --verify", lines: true },
      ].map((panel) => (
        <div key={panel.label} className="spatial-poster__panel">
          <p className="spatial-poster__label">{panel.label}</p>
          <div className="spatial-poster__line" />
          <div className="spatial-poster__line" />
          <div className="spatial-poster__line" />
        </div>
      ))}
      <span className="spatial-poster__monogram">DX</span>
    </div>
  );
}

/**
 * Real 3D is a progressive layer: the server renders a spatial poster, the
 * Three.js chunk loads after idle and only on wide, high-quality contexts.
 * Pointer, keyboard and no-WebGL users always get the same real links.
 */
export function SpatialHero() {
  const { preferences, ready } = usePreferences();
  const { locale } = useI18n();
  const motionReduced = usePrefersReducedMotion();
  const [wide, setWide] = useState(false);
  const [roomy, setRoomy] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [word, setWord] = useState(0);
  const idleRef = useRef<number | null>(null);
  const words = locale === "en"
    ? ["glass", "particles", "shaders", "3D", "motion"]
    : ["vidro", "partículas", "shaders", "3D", "movimento"];

  useEffect(() => {
    if (motionReduced) return;
    const timer = window.setInterval(() => setWord((value) => (value + 1) % words.length), 2600);
    return () => window.clearInterval(timer);
  }, [motionReduced, words.length]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 900px)");
    const update = () => setWide(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1180px)");
    const update = () => setRoomy(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!ready || !wide || motionReduced || preferences.focus || (preferences.quality !== "full" && preferences.quality !== "balanced")) {
      return;
    }
    const schedule = window.requestIdleCallback
      ? window.requestIdleCallback(() => setMounted(true), { timeout: 1400 })
      : window.setTimeout(() => setMounted(true), 600);
    idleRef.current = schedule;
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(schedule);
      else window.clearTimeout(schedule);
      idleRef.current = null;
    };
  }, [motionReduced, preferences.focus, preferences.quality, ready, wide]);

  const sceneLive =
    mounted &&
    ready &&
    wide &&
    !motionReduced &&
    !preferences.focus &&
    (preferences.quality === "full" || preferences.quality === "balanced");

  return (
    <div className="spatial-stage" data-scene={sceneLive ? "interactive" : "poster"}>
      <SpatialPoster />
      {sceneLive && (
        <div className="spatial-scene-host">
          <Scene />
        </div>
      )}

      <div className="spatial-hud" aria-hidden="true">
        <span className="spatial-hud__status"><i /> {mounted ? (locale === "en" ? "optical core · live" : "núcleo ótico") : "poster · css"}</span>
        <span className="spatial-hud__legend">
          <span><i data-tone="metal" /> liquid metal</span>
          <span><i data-tone="glass" /> optical glass</span>
          <span><i data-tone="holo" /> hologram</span>
        </span>
      </div>

      <div className="spatial-overlay">
        <div className="spatial-overlay__copy">
          <p className="spatial-overline"><span aria-hidden="true" /> {locale === "en" ? "Real library · live preview" : "Biblioteca real · em execução"}</p>
          <p className="spatial-title">
            {locale === "en" ? "Objects made of" : "Objetos feitos de"}
            <span className="spatial-title__word" key={word}>{words[word]}</span>
          </p>
          <div className="spatial-links">
            <Link href="/effects/liquid-glass"><span>01</span> Liquid Glass <em>{locale === "en" ? "material" : "material"}</em></Link>
            <Link href="/effects/particle-sphere"><span>02</span> Particle Sphere <em>canvas</em></Link>
            <Link href="/video"><span>03</span> Motion / WebM <em>{locale === "en" ? "video" : "vídeo"}</em></Link>
            <Link href="/effects/matrix-rain"><span>04</span> Matrix Rain <em>{locale === "en" ? "shader" : "shader"}</em></Link>
          </div>
          {roomy && <ParticleWord />}
        </div>

        <Link href="/effects/liquid-glass" className="spatial-material">
          <span className="spatial-material__glyph" aria-hidden="true">DX</span>
          <span className="spatial-material__shine" aria-hidden="true" />
          <span className="spatial-material__label">liquid glass · css</span>
          <span className="sr-only">{locale === "en" ? "— open the effect" : "— abrir o efeito"}</span>
        </Link>

        <Link href="/effects/liquid-glass" className="spatial-code-card">
          <span className="spatial-code-card__head">
            <i aria-hidden="true" /> glass.css · 01
          </span>
          <code>backdrop-filter: blur(24px) saturate(160%);</code>
          <code>border: 1px solid rgba(255,255,255,.28);</code>
          <code>box-shadow: inset 0 1px 0 rgba(255,255,255,.42);</code>
          <span className="spatial-code-card__cta">{locale === "en" ? "Open the effect" : "Abrir o efeito"} →</span>
        </Link>
      </div>

      <nav aria-label={locale === "en" ? "Explore the library" : "Explorar a biblioteca"} className="spatial-index">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="spatial-chip" transitionTypes={["library-open"]}>
            <span className="font-mono text-[9px] tracking-[0.08em] text-accent">{link.mark}</span>
            {locale === "en" ? link.labelEn : link.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
