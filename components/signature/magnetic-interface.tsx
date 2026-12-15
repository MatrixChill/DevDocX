"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Heart, Pause, Play, Star } from "lucide-react";
import type { SignatureValues } from "@/lib/signature-lab";

type Spring = { x: number; y: number; vx: number; vy: number };

export function MagneticInterface({
  values,
  colors,
  playing,
  locale,
  label,
}: {
  values: SignatureValues;
  colors: [string, string, string];
  playing: boolean;
  locale: "pt" | "en";
  label: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);
  const [saved, setSaved] = useState(false);
  const [playingDemo, setPlayingDemo] = useState(playing);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = Array.from(stage.querySelectorAll<HTMLElement>("[data-magnet]"));
    if (targets.length === 0) return;
    const springs = new Map<HTMLElement, Spring>();
    for (const target of targets) springs.set(target, { x: 0, y: 0, vx: 0, vy: 0 });
    const pointer = { x: 0, y: 0, active: false };
    let frame = 0;

    const reset = () => {
      for (const target of targets) {
        target.style.transform = "translate3d(0,0,0)";
        target.style.setProperty("--mx", "50%");
        target.style.setProperty("--my", "50%");
      }
    };

    if (reduced) {
      reset();
      return;
    }

    const tick = () => {
      const strength = Number(valuesRef.current.strength ?? 12);
      const radius = Number(valuesRef.current.radius ?? 170);
      const tilt = Number(valuesRef.current.tilt ?? 6);
      const smoothing = Number(valuesRef.current.smoothing ?? 0.12);
      const stageRect = stage.getBoundingClientRect();
      let moving = false;

      for (const target of targets) {
        const spring = springs.get(target)!;
        const rect = target.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2 - stageRect.left;
        const centerY = rect.top + rect.height / 2 - stageRect.top;
        let tx = 0;
        let ty = 0;
        let rotateX = 0;
        let rotateY = 0;
        if (pointer.active) {
          const dx = pointer.x - centerX;
          const dy = pointer.y - centerY;
          const distance = Math.hypot(dx, dy);
          if (distance < radius && distance > 1) {
            const pull = (1 - distance / radius) * strength;
            tx = (dx / distance) * pull;
            ty = (dy / distance) * pull;
            rotateX = (-dy / radius) * tilt;
            rotateY = (dx / radius) * tilt;
          }
          const localX = ((pointer.x - centerX) / Math.max(1, rect.width) + 0.5) * 100;
          const localY = ((pointer.y - centerY) / Math.max(1, rect.height) + 0.5) * 100;
          target.style.setProperty("--mx", `${localX}%`);
          target.style.setProperty("--my", `${localY}%`);
        }

        const ease = Math.min(0.4, Math.max(0.04, smoothing));
        spring.vx = (spring.vx + (tx - spring.x) * ease) * 0.82;
        spring.vy = (spring.vy + (ty - spring.y) * ease) * 0.82;
        spring.x += spring.vx;
        spring.y += spring.vy;
        if (Math.abs(spring.x) + Math.abs(spring.y) + Math.abs(spring.vx) + Math.abs(spring.vy) > 0.04) moving = true;
        target.style.transform = `translate3d(${spring.x.toFixed(2)}px, ${spring.y.toFixed(2)}px, 0) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      }

      frame = moving || pointer.active ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      if (!frame) start();
    };
    const leave = () => {
      pointer.active = false;
      if (!frame) start();
    };

    stage.addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      reset();
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText("magnetic interface — DevDocX");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      ref={stageRef}
      className="magnetic"
      style={{
        ["--mag-a" as string]: colors[0],
        ["--mag-b" as string]: colors[1],
        ["--mag-bg" as string]: colors[2],
      }}
    >
      <div className="magnetic__ambient" aria-hidden="true" />
      <div className="magnetic__toolbar" role="toolbar" aria-label={locale === "en" ? "Magnetic actions" : "Ações magnéticas"}>
        <button type="button" className="magnetic__icon" aria-pressed={playingDemo} onClick={() => setPlayingDemo((value) => !value)}>
          <span className="magnetic__visual" data-magnet aria-hidden="true">
            <span className="magnetic__reflection" />
            {playingDemo ? <Pause size={16} /> : <Play size={16} />}
            <span className="magnetic__tip">{playingDemo ? (locale === "en" ? "Pause" : "Pausar") : locale === "en" ? "Play" : "Reproduzir"}</span>
          </span>
        </button>
        <button type="button" className="magnetic__icon" onClick={() => setSaved((value) => !value)} aria-pressed={saved}>
          <span className="magnetic__visual" data-magnet aria-hidden="true">
            <span className="magnetic__reflection" />
            <Heart size={16} fill={saved ? "currentColor" : "none"} />
            <span className="magnetic__tip">{saved ? (locale === "en" ? "Saved" : "Guardado") : locale === "en" ? "Save" : "Guardar"}</span>
          </span>
        </button>
        <button type="button" className="magnetic__icon" onClick={copy}>
          <span className="magnetic__visual" data-magnet aria-hidden="true">
            <span className="magnetic__reflection" />
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span className="magnetic__tip">{copied ? (locale === "en" ? "Copied" : "Copiado") : locale === "en" ? "Copy" : "Copiar"}</span>
          </span>
        </button>
      </div>

      <div className="magnetic__cards">
        <article className="magnetic__card">
          <div className="magnetic__visual magnetic__visual--card" data-magnet>
            <span className="magnetic__reflection" aria-hidden="true" />
            <div className="magnetic__card-top">
              <span className="magnetic__badge">DEV / 01</span>
              <Star size={14} className="magnetic__star" />
            </div>
            <h3>Atlas Kit</h3>
            <p>{locale === "en" ? "A card that leans toward the pointer while the hit area stays still." : "Um cartão que se inclina para o ponteiro enquanto a área de clique fica parada."}</p>
            <div className="magnetic__card-bottom">
              <span>€24</span>
              <button type="button" className="magnetic__buy">
                {locale === "en" ? "Add" : "Adicionar"} <Download size={12} />
              </button>
            </div>
          </div>
        </article>

        <article className="magnetic__card magnetic__card--alt">
          <div className="magnetic__visual magnetic__visual--card" data-magnet>
            <span className="magnetic__reflection" aria-hidden="true" />
            <div className="magnetic__ring" aria-hidden="true" />
            <div className="magnetic__card-top">
              <span className="magnetic__badge">DEV / 02</span>
            </div>
            <h3>{locale === "en" ? "Depth study" : "Estudo de profundidade"}</h3>
            <p>{locale === "en" ? "Specular light follows the pointer, not the element." : "A luz especular segue o ponteiro, não o elemento."}</p>
            <div className="magnetic__meter" aria-hidden="true">
              <span />
            </div>
          </div>
        </article>
      </div>

      <p className="magnetic__status" role="status" aria-live="polite">
        {saved
          ? locale === "en" ? "Saved in this demonstration." : "Guardado nesta demonstração."
          : locale === "en" ? "Real buttons, stable hit areas, spring return." : "Botões reais, áreas estáveis, regresso com mola."}
      </p>
      <span className="sr-only">{label}</span>
    </div>
  );
}
