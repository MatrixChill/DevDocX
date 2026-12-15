"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Play, RotateCcw } from "lucide-react";
import type { SignatureValues } from "@/lib/signature-lab";

type Direction = "left" | "right" | "up" | "down";
type Easing = "smooth" | "snap" | "linear";

function ease(kind: Easing, value: number) {
  if (kind === "linear") return value;
  if (kind === "snap") return value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
  return 1 - Math.pow(1 - value, 3);
}

function hash(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const PARTICLE_COUNT = 320;

export function PageTransition({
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
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);
  const [showingB, setShowingB] = useState(false);
  const showingRef = useRef(false);
  const animationRef = useRef(0);
  const autoRef = useRef<number | null>(null);
  const [auto, setAuto] = useState(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
  };

  const apply = (progress: number) => {
    const root = frameRef.current;
    if (!root) return;
    const mode = String(valuesRef.current.mode ?? "mask");
    const direction = String(valuesRef.current.direction ?? "left") as Direction;
    const layoutB = root.querySelector<HTMLElement>(".ptrans__layout--b");
    const layoutA = root.querySelector<HTMLElement>(".ptrans__layout--a");
    const edge = root.querySelector<HTMLElement>(".ptrans__edge");
    if (!layoutA || !layoutB) return;

    if (mode === "spatial") {
      layoutB.style.clipPath = "none";
      layoutA.style.clipPath = "none";
      const sign = direction === "right" || direction === "down" ? -1 : 1;
      layoutA.style.opacity = String(1 - progress * 0.95);
      layoutA.style.transform = `translate3d(${sign * progress * 6}%, ${progress * 2}%, ${-progress * 180}px) rotateY(${sign * progress * 16}deg) scale(${1 - progress * 0.08})`;
      layoutA.style.filter = `blur(${progress * 5}px)`;
      layoutB.style.opacity = String(0.15 + progress * 0.85);
      layoutB.style.transform = `translate3d(${-sign * (1 - progress) * 8}%, 0, ${(1 - progress) * 40}px) rotateY(${-sign * (1 - progress) * 13}deg) scale(${1.04 - progress * 0.04})`;
      layoutB.style.filter = `blur(${(1 - progress) * 4}px)`;
      if (edge) edge.style.opacity = "0";
      return;
    }

    layoutA.style.opacity = String(1 - progress * 0.35);
    layoutA.style.transform = `scale(${1 - progress * 0.02})`;
    layoutA.style.filter = "none";
    layoutB.style.opacity = "1";
    layoutB.style.transform = "none";
    layoutB.style.filter = "none";

    let clip = "inset(0 0 0 0)";
    let edgeStyle = "";
    if (direction === "left") {
      clip = `inset(0 ${(1 - progress) * 100}% 0 0)`;
      edgeStyle = `left:${progress * 100}%; top:0; bottom:0; width:2px;`;
    } else if (direction === "right") {
      clip = `inset(0 0 0 ${(1 - progress) * 100}%)`;
      edgeStyle = `right:${progress * 100}%; top:0; bottom:0; width:2px;`;
    } else if (direction === "up") {
      clip = `inset(${(1 - progress) * 100}% 0 0 0)`;
      edgeStyle = `top:${progress * 100}%; left:0; right:0; height:2px;`;
    } else {
      clip = `inset(0 0 ${(1 - progress) * 100}% 0)`;
      edgeStyle = `bottom:${progress * 100}%; left:0; right:0; height:2px;`;
    }

    if (mode === "particles" && progress > 0.01 && progress < 0.99) {
      const torn = direction === "left" || direction === "right";
      const points: string[] = [];
      const steps = 14;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const noise = (hash(i + progress * 31) - 0.5) * 4.5 * Math.sin(progress * Math.PI);
        if (torn) {
          points.push(`${progress * 100 + noise}% ${t * 100}%`);
        } else {
          points.push(`${t * 100}% ${progress * 100 + noise}%`);
        }
      }
      if (direction === "left") points.push("0% 100%", "0% 0%");
      else if (direction === "right") points.push("100% 100%", "100% 0%");
      else if (direction === "up") points.push("100% 0%", "0% 0%");
      else points.push("100% 100%", "0% 100%");
      if (torn) {
        clip = direction === "left" ? `polygon(0% 0%, ${points.join(", ")})` : `polygon(100% 0%, ${points.join(", ")})`;
      } else {
        clip = direction === "up" ? `polygon(0% 0%, ${points.join(", ")})` : `polygon(0% 100%, ${points.join(", ")})`;
      }
    }

    layoutB.style.clipPath = clip;
    if (edge) {
      edge.style.opacity = progress > 0.02 && progress < 0.98 ? "1" : "0";
      edge.style.cssText = `${edgeStyle} opacity:${progress > 0.02 && progress < 0.98 ? 1 : 0};`;
    }
  };

  const drawParticles = (progress: number) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const frame = frameRef.current;
    if (!canvas || !context || !frame) return;
    const rect = frame.getBoundingClientRect();
    const dpr = Math.min(1.6, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);
    if (progress <= 0.01 || progress >= 0.99) return;
    const mode = String(valuesRef.current.mode ?? "mask");
    if (mode !== "particles") return;
    const direction = String(valuesRef.current.direction ?? "left") as Direction;
    const horizontal = direction === "left" || direction === "right";
    const glow = Math.sin(progress * Math.PI);
    const [primary, secondary] = colors;
    context.globalCompositeOperation = "lighter";
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const t = hash(i * 3.1) * 100;
      const jitter = (hash(i * 7.7 + progress * 9) - 0.5) * 9;
      const drift = (hash(i * 2.3) - 0.5) * 60 * glow;
      const edge = progress * 100 + (hash(i * 5.9) - 0.5) * 3;
      const x = horizontal ? (edge / 100) * rect.width : (t / 100) * rect.width + drift;
      const y = horizontal ? (t / 100) * rect.height + drift : (edge / 100) * rect.height;
      const size = 0.5 + hash(i) * 2.2;
      context.fillStyle = i % 3 === 0 ? secondary : primary;
      context.globalAlpha = 0.18 + glow * 0.6 * hash(i * 1.7);
      context.fillRect(x + jitter, y + jitter, size, size);
    }
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
  };

  const run = () => {
    const root = frameRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = Number(valuesRef.current.duration ?? 900);
    const easing = String(valuesRef.current.easing ?? "smooth") as Easing;
    const target = showingRef.current ? 0 : 1;
    cancelAnimationFrame(animationRef.current);

    if (reduced) {
      apply(target);
      showingRef.current = !showingRef.current;
      setShowingB(showingRef.current);
      return;
    }

    const start = showingRef.current ? 1 : 0;
    const startTime = performance.now();
    const step = (now: number) => {
      const raw = Math.min(1, (now - startTime) / Math.max(200, duration));
      const eased = ease(easing, raw);
      const progress = start + (target - start) * eased;
      apply(progress);
      drawParticles(progress);
      if (raw < 1) {
        animationRef.current = requestAnimationFrame(step);
      } else {
        showingRef.current = !showingRef.current;
        setShowingB(showingRef.current);
        drawParticles(0);
      }
    };
    animationRef.current = requestAnimationFrame(step);
  };

  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  });

  useEffect(() => {
    apply(showingB ? 1 : 0);
    return () => cancelAnimationFrame(animationRef.current);
  }, [showingB]);

  useEffect(() => {
    if (!auto || !playing) {
      if (autoRef.current) window.clearInterval(autoRef.current);
      autoRef.current = null;
      return;
    }
    autoRef.current = window.setInterval(() => runRef.current(), Math.min(2600, Number(valuesRef.current.duration ?? 900) + 1200));
    return () => {
      if (autoRef.current) window.clearInterval(autoRef.current);
      autoRef.current = null;
    };
  }, [auto, playing]);

  useEffect(() => {
    const onResize = () => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const mode = String(values.mode ?? "mask");
  const direction = String(values.direction ?? "left");

  return (
    <div
      ref={stageRef}
      className="ptrans"
      data-mode={mode}
      data-direction={direction}
      style={{
        ["--ptrans-a" as string]: colors[0],
        ["--ptrans-b" as string]: colors[1],
        ["--ptrans-bg" as string]: colors[2],
      }}
    >
      <div ref={frameRef} className="ptrans__frame">
        <article className={`ptrans__layout ptrans__layout--a ${showingB ? "is-hidden" : ""}`} inert={showingB} aria-hidden={showingB}>
          <div className="ptrans__editorial">
            <div className="ptrans__issue">ISSUE 04 · {locale === "en" ? "SPACE AND MATTER" : "ESPAÇO E MATÉRIA"}</div>
            <h2 className="ptrans__serif">
              {locale === "en" ? "The quiet" : "A quietude"}<br />
              <em>{locale === "en" ? "architecture" : "da arquitetura"}</em>
            </h2>
            <p>
              {locale === "en"
                ? "A study of light, weight and the space between objects. Two layouts, three different ways of moving between them."
                : "Um estudo de luz, peso e do espaço entre objetos. Dois layouts, três formas de os ligar."}
            </p>
            <div className="ptrans__index">
              {[
                ["01", locale === "en" ? "Form and silence" : "Forma e silêncio"],
                ["02", locale === "en" ? "Light as material" : "A luz como material"],
                ["03", locale === "en" ? "The in-between" : "O intervalo"],
              ].map(([number, title]) => (
                <div key={number} className="ptrans__row">
                  <span>{number}</span>
                  <strong>{title}</strong>
                  <ArrowRight size={12} />
                </div>
              ))}
            </div>
          </div>
          <div className="ptrans__plate" aria-hidden="true">
            <span className="ptrans__disc" />
            <span className="ptrans__rule" />
            <span className="ptrans__plate-label">DEV / ARCHIVE</span>
          </div>
        </article>

        <article className={`ptrans__layout ptrans__layout--b ${showingB ? "" : "is-hidden"}`} inert={!showingB} aria-hidden={!showingB}>
          <div className="ptrans__product-head">
            <span className="ptrans__brand">AURA®</span>
            <span className="ptrans__nav">{locale === "en" ? "SHOP / STUDIO / INFO" : "LOJA / ESTÚDIO / INFO"}</span>
          </div>
          <div className="ptrans__product">
            <div className="ptrans__product-copy">
              <span className="ptrans__eyebrow">OBJECT 002 — LIGHT</span>
              <h2>
                {locale === "en" ? "A lamp for" : "Uma lâmpada para"}<br />
                <em>{locale === "en" ? "slow evenings." : "noites lentas."}</em>
              </h2>
              <p>
                {locale === "en"
                  ? "Bent aluminium, warm glass and a weighted base. Built to be repaired, not replaced."
                  : "Alumínio dobrado, vidro quente e uma base com peso. Feita para ser reparada, não substituída."}
              </p>
              <div className="ptrans__buy-row">
                <button type="button" className="ptrans__buy">{locale === "en" ? "View object" : "Ver objeto"} <ArrowRight size={13} /></button>
                <span>€ 240</span>
              </div>
            </div>
            <div className="ptrans__object" aria-hidden="true">
              <span className="ptrans__object-halo" />
              <span className="ptrans__object-body" />
              <span className="ptrans__object-base" />
            </div>
          </div>
          <div className="ptrans__specs">
            {[
              [locale === "en" ? "Height" : "Altura", "42 cm"],
              [locale === "en" ? "Material" : "Material", "Al / glass"],
              [locale === "en" ? "Edition" : "Edição", "120"],
            ].map(([label, value]) => (
              <div key={label}><span>{label}</span><strong>{value}</strong></div>
            ))}
          </div>
        </article>

        <canvas ref={canvasRef} className="ptrans__particles" aria-hidden="true" />
        <span className="ptrans__edge" aria-hidden="true" />
      </div>

      <div className="ptrans__controls">
        <button type="button" onClick={run} className="ptrans__run">
          <Play size={13} /> {locale === "en" ? "Run transition" : "Executar transição"} <ArrowRight size={12} />
        </button>
        <button type="button" onClick={() => { autoRef.current && window.clearInterval(autoRef.current); animationRef.current && cancelAnimationFrame(animationRef.current); showingRef.current = false; setShowingB(false); apply(0); clearCanvas(); }} className="ptrans__reset" aria-label={locale === "en" ? "Reset to layout A" : "Repor no layout A"}>
          <RotateCcw size={13} />
        </button>
        <label className="ptrans__auto">
          <input type="checkbox" checked={auto} onChange={(event) => setAuto(event.target.checked)} />
          {locale === "en" ? "Auto" : "Automático"}
        </label>
        <span className="ptrans__status" role="status" aria-live="polite">
          {showingB ? "B" : "A"} · {mode} · {String(values.duration ?? 900)} ms · {String(values.easing ?? "smooth")} · {direction}
        </span>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
