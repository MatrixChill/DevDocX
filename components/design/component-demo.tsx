"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ComponentDemo } from "@/lib/components";
import { ParticleTextDemo, RainDemo, ShaderDemo, SphereDemo, TransitionDemo } from "@/components/design/effect-demos";
import { ConstellationDemo, FlowFieldDemo, GlassCubeDemo } from "@/components/design/effect-demos-extra";
import { DispersionDemo, FluidInkDemo, MagneticFieldDemo, TypeParticlesDemo } from "@/components/design/effect-demos-038";
import { FerrofluidDemo, VolumetricLightDemo } from "@/components/design/effect-demos-039";
import {
  AsciiDemo,
  CausticsDemo,
  DepthDemo,
  GooeyDemo,
  HalftoneDemo,
  IsometricDemo,
  MoireDemo,
  MorphDemo,
  PrismDemo,
  RippleDemo,
  WaveGridDemo,
} from "@/components/design/effect-demos-materials";
import {
  CarouselDemo,
  ChatDemo,
  FormDemo,
  LiquidButtonDemo,
  SearchFieldDemo,
  TooltipDemo,
} from "@/components/design/demos-functional";
import { SpatialDemo } from "@/components/design/spatial-demos";
import { ExpansionDemo } from "@/components/design/expansion-demos";
import { useI18n } from "@/lib/i18n";

/**
 * Original demonstrations of each technique. These are not copies of the
 * upstream components: they are small, dependency-free recreations used to
 * show the behaviour and its cost. Decorative motion stops when the visitor
 * prefers reduced motion (handled in CSS).
 */
function useDemoCopy() {
  const { locale } = useI18n();
  return (pt: string, en: string) => (locale === "en" ? en : pt);
}

export function Demo({ kind }: { kind: ComponentDemo }) {
  const { locale } = useI18n();
  const tr = (pt: string, en: string) => (locale === "en" ? en : pt);
  switch (kind) {
    case "aurora":
      return (
        <div className="ddx-demo ddx-demo-aurora">
          <span className="ddx-aurora-blob a" />
          <span className="ddx-aurora-blob b" />
          <span className="ddx-aurora-blob c" />
          <span className="ddx-demo-label">{tr("aurora · gradientes radiais", "aurora · radial gradients")}</span>
        </div>
      );
    case "beams":
      return (
        <div className="ddx-demo ddx-demo-beams">
          <svg viewBox="0 0 200 120" aria-hidden="true">
            {[20, 50, 80, 110].map((x, i) => (
              <path
                key={x}
                d={`M${x} 120 C ${x + 20} 70, ${140 - i * 18} 60, ${180 - i * 8} 10`}
                className={`ddx-beam b${i}`}
              />
            ))}
          </svg>
          <span className="ddx-demo-label">beams · paths SVG</span>
        </div>
      );
    case "grid":
      return (
        <div className="ddx-demo ddx-demo-grid">
          <span className="ddx-demo-label">grid · SVG pattern</span>
        </div>
      );
    case "marquee":
      return (
        <div className="ddx-demo ddx-demo-marquee">
          <div className="ddx-marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="ddx-marquee-set" aria-hidden={copy === 1}>
                {["React", "Next.js", "Rust", "Postgres", "Playwright", "Neon"].map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      );
    case "shimmer":
      // A Shimmer Button is a button. A word in a highlighted font is not it.
      return (
        <div className="ddx-demo ddx-demo-center">
          {/* Decorative inside previews and aria-hidden posters: keep it a
              button for the demo, out of the tab order for the page. */}
          <button type="button" tabIndex={-1} className="ddx-shimmer-button">
            {tr("Começar", "Get started")}
          </button>
          <span className="ddx-demo-label">shimmer · gradiente animado</span>
        </div>
      );
    case "shiny-text":
      return (
        <div className="ddx-demo ddx-demo-center">
          <span className="ddx-shimmer-text">{tr("Novo", "New")}</span>
          <span className="ddx-demo-label">shiny text · background-clip</span>
        </div>
      );
    case "split-text":
      return <SplitTextDemo />;
    case "decrypted":
      return <DecryptedDemo />;
    case "streaming":
      return (
        <div className="ddx-demo ddx-demo-center">
          <div className="ddx-stream">
            <span className="ddx-stream__dot" aria-hidden="true" />
            <p>{tr("A resposta chega enquanto é gerada, com a fonte à vista…", "The answer arrives as it is generated, with its source…")}</p>
            <span className="ddx-stream__caret" aria-hidden="true" />
          </div>
          <span className="ddx-demo-label">streaming · cursor de geração</span>
        </div>
      );
    case "ghost":
      return (
        <div className="ddx-demo ddx-demo-center">
          <div className="ddx-ghost">
            {[0, 1, 2].map((index) => (
              <span key={index} className="ddx-ghost__tile" style={{ animationDelay: `${index * 160}ms` }} aria-hidden="true" />
            ))}
            <span className="ddx-ghost__tile ddx-ghost__tile--live" />
          </div>
          <span className="ddx-demo-label">ghost trails · cópias escalonadas</span>
        </div>
      );
    case "page-transition":
      return (
        <div className="ddx-demo ddx-demo-center">
          <div className="ddx-pages">
            <span className="ddx-pages__layer ddx-pages__layer--a">A</span>
            <span className="ddx-pages__layer ddx-pages__layer--b">B</span>
          </div>
          <span className="ddx-demo-label">page transition · duas camadas</span>
        </div>
      );
    case "scroll-layout":
      return (
        <div className="ddx-demo ddx-demo-center">
          <div className="ddx-scroll-layout">
            {[0, 1, 2, 3].map((index) => (
              <span key={index} className="ddx-scroll-layout__tile" style={{ animationDelay: `${index * 140}ms` }} aria-hidden="true" />
            ))}
          </div>
          <span className="ddx-demo-label">on-scroll · composição que muda</span>
        </div>
      );
    case "prompt-box":
      return (
        <div className="ddx-demo ddx-demo-center">
          <div className="ddx-prompt-box">
            <span className="ddx-prompt-box__chip">Sketch</span>
            <p>{tr("Descreve a interface que queres…", "Describe the interface you want…")}</p>
            <span className="ddx-prompt-box__send" aria-hidden="true">↵</span>
          </div>
          <span className="ddx-demo-label">prompt box · anexos e modelo</span>
        </div>
      );
    case "toast-stack":
      return (
        <div className="ddx-demo ddx-demo-center">
          <div className="ddx-toasts">
            {[
              tr("Guardado", "Saved"),
              tr("Sincronizado", "Synced"),
              tr("Erro ao enviar", "Send failed"),
            ].map((label, index) => (
              <span
                key={label}
                className={`ddx-toast${index === 2 ? " ddx-toast--error" : ""}`}
                style={{ animationDelay: `${index * 130}ms` }}
              >
                {label}
              </span>
            ))}
          </div>
          <span className="ddx-demo-label">toasts · fila com pausa</span>
        </div>
      );
    case "table":
      return (
        <div className="ddx-demo ddx-demo-center">
          <table className="ddx-table">
            <thead>
              <tr>
                <th scope="col">
                  {tr("Nome", "Name")} <span aria-hidden="true">▲</span>
                </th>
                <th scope="col">{tr("Estado", "State")}</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["BRUNO", "ok"],
                ["YARA", "ok"],
                ["CLAMAV", "ok"],
              ].map(([name, state]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{state}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <span className="ddx-demo-label">data table · ordenação e filtros</span>
        </div>
      );
    case "magnetic":
      return <MagneticDemo />;
    case "dock":
      return <DockDemo />;
    case "ticker":
      return <TickerDemo />;
    case "tilt":
      return <TiltDemo />;
    case "depth":
      return <DepthDemo />;
    case "cursor":
      return <CursorDemo />;
    case "typing":
      return <TypingDemo />;
    case "accordion":
      return <AccordionDemo />;
    case "tabs":
      return <TabsDemo />;
    case "toast":
      return <ToastDemo />;
    case "skeleton":
      return (
        <div className="ddx-demo ddx-demo-skeleton" aria-hidden="true">
          <span className="w-2/3" />
          <span className="w-full" />
          <span className="w-5/6" />
          <span className="w-1/2" />
        </div>
      );
    case "command":
      return <CommandDemo />;
    case "orb":
      return (
        <div className="ddx-demo ddx-demo-orb">
          <span className="ddx-orb-core" />
          <span className="ddx-orb-ring a" />
          <span className="ddx-orb-ring b" />
          <span className="ddx-demo-label">orb · blobs + blur</span>
        </div>
      );
    case "compare":
      return <CompareDemo />;
    case "particles":
      return (
        <div className="ddx-demo ddx-demo-particles">
          {Array.from({ length: 22 }, (_, i) => (
            <span
              key={i}
              style={{
                left: `${(i * 37) % 96 + 2}%`,
                top: `${(i * 53) % 88 + 4}%`,
                animationDelay: `${(i % 7) * -0.7}s`,
              }}
            />
          ))}
          <span className="ddx-demo-label">particles · canvas/CSS</span>
        </div>
      );
    case "spotlight":
      return <SpotlightDemo />;
    case "border":
      return (
        <div className="ddx-demo ddx-demo-center">
          <span className="ddx-border-pill">border beam</span>
          <span className="ddx-demo-label">border · conic gradient</span>
        </div>
      );
    case "reveal":
      return (
        <div className="ddx-demo ddx-demo-center">
          <p className="ddx-reveal-copy">
            {locale === "en" ? <>Read the code <em>before</em> you trust it.</> : <>Ler o código <em>antes</em> de confiar.</>}
          </p>
          <span className="ddx-demo-label">{tr("reveal · stagger por palavra", "reveal · per-word stagger")}</span>
        </div>
      );
    case "orbit":
      return (
        <div className="ddx-demo ddx-demo-orbit">
          <span className="ddx-orbit-core">[ / ]</span>
          <span className="ddx-orbit-path a"><i /></span>
          <span className="ddx-orbit-path b"><i /></span>
          <span className="ddx-orbit-path c"><i /></span>
          <span className="ddx-demo-label">orbit · transforms</span>
        </div>
      );
    case "noise":
      return (
        <div className="ddx-demo ddx-demo-noise">
          <span className="ddx-noise-layer" />
          <span className="ddx-demo-label">noise · feTurbulence</span>
        </div>
      );
    case "glass":
      return (
        <div className="ddx-demo ddx-demo-glass">
          <span className="ddx-glass-backdrop" aria-hidden="true" />
          <div className="ddx-glass-panel">
            <strong>{tr("Vidro líquido", "Liquid glass")}</strong>
            <span>{tr("blur · saturação · aro", "blur · saturation · rim")}</span>
          </div>
          <span className="ddx-demo-label">glass · backdrop-filter</span>
        </div>
      );
    case "refraction":
      return (
        <div className="ddx-demo ddx-demo-refraction">
          <svg className="ddx-refract-defs" aria-hidden="true" width="0" height="0">
            <filter id="ddx-demo-refract">
              <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </svg>
          <span className="ddx-refract-stripes" aria-hidden="true" />
          <span className="ddx-refract-lens" aria-hidden="true" />
          <span className="ddx-demo-label">refraction · SVG filter</span>
        </div>
      );
    case "rain":
      return <RainDemo />;
    case "shader":
      return <ShaderDemo />;
    case "transition":
      return <TransitionDemo />;
    case "particle-text":
      return <ParticleTextDemo />;
    case "sphere":
      return <SphereDemo />;
    case "constellation":
      return <ConstellationDemo />;
    case "flow-field":
      return <FlowFieldDemo />;
    case "glass-cube":
      return <GlassCubeDemo />;
    case "liquid-metal":
      return (
        <div className="ddx-demo ddx-demo-metal">
          <svg className="ddx-metal-defs" aria-hidden="true" width="0" height="0">
            <filter id="ddx-metal-warp">
              <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="2" seed="11" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="24" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </svg>
          <span className="ddx-metal-blob" aria-hidden="true" />
          <span className="ddx-metal-sheen" aria-hidden="true" />
          <span className="ddx-demo-label">{tr("liquid metal · turbulência + gradiente", "liquid metal · turbulence + gradient")}</span>
        </div>
      );
    case "holo":
      return <HoloDemo />;
    case "glitch":
      return (
        <div className="ddx-demo ddx-demo-glitch">
          <p className="ddx-glitch-text" data-text="SIGNAL LOST">
            SIGNAL LOST
          </p>
          <span className="ddx-demo-label">{tr("glitch · canais RGB", "glitch · RGB channels")}</span>
        </div>
      );
    case "kinetic":
      return (
        <div className="ddx-demo ddx-demo-kinetic" aria-hidden="true">
          <div className="ddx-kinetic-row a"><span>TYPE · MOTION · TYPE · MOTION ·</span></div>
          <div className="ddx-kinetic-row b"><span>DESIGN · CODE · DESIGN · CODE ·</span></div>
          <div className="ddx-kinetic-row c"><span>DEVDOCX · LIBRARY · DEVDOCX ·</span></div>
          <span className="sr-only">Kinetic typography: three rows of type moving at different speeds.</span>
        </div>
      );
    case "gooey":
      return <GooeyDemo />;
    case "moire":
      return <MoireDemo />;
    case "halftone":
      return <HalftoneDemo />;
    case "caustics":
      return <CausticsDemo />;
    case "ripple":
      return <RippleDemo />;
    case "isometric":
      return <IsometricDemo />;
    case "wave-grid":
      return <WaveGridDemo />;
    case "morph":
      return <MorphDemo />;
    case "prism":
      return <PrismDemo />;
    case "ascii":
      return <AsciiDemo />;
    case "liquid-button":
      return <LiquidButtonDemo />;
    case "tooltip":
      return <TooltipDemo />;
    case "search":
      return <SearchFieldDemo />;
    case "carousel":
      return <CarouselDemo />;
    case "chat":
      return <ChatDemo />;
    case "form":
      return <FormDemo />;
    case "crystal":
      return <SpatialDemo scene="crystal" />;
    case "planet":
      return <SpatialDemo scene="planet" />;
    case "terrain":
      return <SpatialDemo scene="terrain" />;
    case "knot":
      return <SpatialDemo scene="knot" />;
    case "fluid-ink":
      return <FluidInkDemo />;
    case "dispersion":
      return <DispersionDemo />;
    case "magnetic-field":
      return <MagneticFieldDemo />;
    case "type-particles":
      return <TypeParticlesDemo />;
    case "ferrofluid":
      return <FerrofluidDemo />;
    case "volumetric-light":
      return <VolumetricLightDemo />;
    default:
      return <ExpansionDemo kind={kind} />;
  }
}

function SplitTextDemo() {
  const { locale } = useI18n();
  const text = locale === "en" ? "Read the code" : "Lê o código";
  return (
    <div className="ddx-demo ddx-demo-center">
      <p className="ddx-split-text" aria-label={text}>
        {Array.from(text).map((char, index) => (
          <span key={index} aria-hidden="true" style={{ animationDelay: `${index * 55}ms` }}>
            {char === " " ? "\u00a0" : char}
          </span>
        ))}
      </p>
      <span className="ddx-demo-label">{locale === "en" ? "split text · per character" : "split text · por caractere"}</span>
    </div>
  );
}

function DecryptedDemo() {
  const { locale } = useI18n();
  const final = locale === "en" ? "SIGNAL FOUND" : "SINAL ENCONTRADO";
  const [output, setOutput] = useState(final);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const glyphs = "ABCDEF0123456789#$%&";
    let revealed = 0;
    const timer = window.setInterval(() => {
      revealed += 1;
      setOutput(
        Array.from(final)
          .map((char, index) => (index < revealed ? char : glyphs[(index * 7 + revealed * 13) % glyphs.length] ?? char))
          .join(""),
      );
      if (revealed >= final.length) window.clearInterval(timer);
    }, 65);
    return () => window.clearInterval(timer);
  }, [final]);
  return (
    <div className="ddx-demo ddx-demo-center">
      <code className="ddx-decrypted" aria-label={final}>
        {output}
      </code>
      <span className="ddx-demo-label">{locale === "en" ? "decrypted · glyph swap" : "decrypted · troca de glifos"}</span>
    </div>
  );
}

function MagneticDemo() {
  const tr = useDemoCopy();
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  return (
    <div
      className="ddx-demo ddx-demo-center"
      onPointerMove={(event) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        const x = event.clientX - (rect.left + rect.width / 2);
        const y = event.clientY - (rect.top + rect.height / 2);
        setOffset({ x: Math.max(-18, Math.min(18, x * 0.18)), y: Math.max(-12, Math.min(12, y * 0.18)) });
      }}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
    >
      <button
        ref={ref}
        type="button"
        className="ddx-magnet-button"
        style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      >
        {tr("Magnético", "Magnetic")}
      </button>
      <span className="ddx-demo-label">magnet · spring</span>
    </div>
  );
}

function DockDemo() {
  const tr = useDemoCopy();
  const [active, setActive] = useState<number | null>(null);
  const icons = ["⌂", "⌕", "◈", "◎", "✦"];
  return (
    <div className="ddx-demo ddx-demo-center">
      <div className="ddx-dock" role="presentation">
        {icons.map((icon, index) => (
          <span
            key={icon}
            className="ddx-dock-item"
            style={{ transform: `scale(${active === index ? 1.35 : active !== null && Math.abs(active - index) === 1 ? 1.15 : 1})` }}
            onPointerEnter={() => setActive(index)}
            onPointerLeave={() => setActive(null)}
            aria-hidden="true"
          >
            {icon}
          </span>
        ))}
      </div>
      <span className="ddx-demo-label">{tr("dock · escala por distância", "dock · distance scale")}</span>
    </div>
  );
}

function TickerDemo() {
  const tr = useDemoCopy();
  const [value, setValue] = useState(0);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // Defer to the next frame: setting state synchronously inside an effect
      // forces a second render pass before paint.
      const frame = requestAnimationFrame(() => setValue(221));
      return () => cancelAnimationFrame(frame);
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1100);
      setValue(Math.round(221 * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="ddx-demo ddx-demo-center">
      <span className="ddx-ticker">{value}</span>
      <span className="ddx-demo-label">{tr("skills verificadas", "verified skills")}</span>
    </div>
  );
}

function TiltDemo() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  return (
    <div className="ddx-demo ddx-demo-center">
      <div
        className="ddx-tilt-card"
        style={{ transform: `perspective(500px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)` }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          setTilt({ x: x * 14, y: -y * 14 });
        }}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      >
        <span>3D</span>
        <small>perspective</small>
      </div>
      <span className="ddx-demo-label">tilt · rotateX/Y</span>
    </div>
  );
}

function CursorDemo() {
  const tr = useDemoCopy();
  const [pos, setPos] = useState({ x: 60, y: 50 });
  return (
    <div
      className="ddx-demo ddx-demo-cursor"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPos({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 });
      }}
      onPointerLeave={() => setPos({ x: 60, y: 50 })}
    >
      <span className="ddx-cursor-glow" style={{ left: `${pos.x}%`, top: `${pos.y}%` }} />
      <span className="ddx-cursor-dot" style={{ left: `${pos.x}%`, top: `${pos.y}%` }} />
      <span className="ddx-demo-label">{tr("cursor · luz radial", "cursor · radial light")}</span>
    </div>
  );
}

const TYPING_PHRASES = ["npm run dev", "skills verificadas", "sem inventar URLs"];

function TypingDemo() {
  const { locale } = useI18n();
  const phrases = useMemo(
    () =>
      locale === "en"
        ? ["npm run dev", "verified skills", "no invented URLs"]
        : TYPING_PHRASES,
    [locale],
  );
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const frame = requestAnimationFrame(() => setText(phrases[0]!));
      return () => cancelAnimationFrame(frame);
    }
    const target = phrases[index % phrases.length]!;
    let cancelled = false;
    let i = 0;
    const reset = requestAnimationFrame(() => setText(""));
    const timer = setInterval(() => {
      if (cancelled) return;
      i++;
      setText(target.slice(0, i));
      if (i >= target.length) {
        clearInterval(timer);
        setTimeout(() => !cancelled &&       setIndex((value) => value + 1), 1400);
      }
    }, 55);
    return () => {
      cancelled = true;
      cancelAnimationFrame(reset);
      clearInterval(timer);
    };
  }, [index, phrases]);
  return (
    <div className="ddx-demo ddx-demo-center">
      <code className="ddx-typing">
        {text}
        <span className="ddx-caret" />
      </code>
      <span className="ddx-demo-label">{locale === "en" ? "typing · interval" : "typing · intervalo"}</span>
    </div>
  );
}

function AccordionDemo() {
  const { locale } = useI18n();
  const [open, setOpen] = useState(0);
  const items =
    locale === "en"
      ? [
          ["Technique", "CSS and local state, no library."],
          ["Cost", "Almost none; only the height is animated."],
          ["Accessibility", "Real buttons and aria-expanded."],
        ]
      : [
          ["Técnica", "CSS + estado local, sem biblioteca."],
          ["Custo", "Praticamente nulo; só altura animada."],
          ["Acessibilidade", "Botões reais e aria-expanded."],
        ];
  return (
    <div className="ddx-demo ddx-demo-stack">
      {items.map(([title, body], index) => (
        <div key={title} className="ddx-accordion-item">
          <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)}>
            {title}
            <span aria-hidden="true">{open === index ? "−" : "+"}</span>
          </button>
          {open === index && <p>{body}</p>}
        </div>
      ))}
    </div>
  );
}

function TabsDemo() {
  const { locale } = useI18n();
  const [active, setActive] = useState("css");
  return (
    <div className="ddx-demo ddx-demo-stack">
      <div className="ddx-tabs" role="tablist" aria-label={locale === "en" ? "Technique" : "Técnica"}>
        {["css", "js", "webgl"].map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === tab}
            onClick={() => setActive(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <p className="ddx-tab-panel">
        {active === "css" &&
          (locale === "en"
            ? "No per-frame JavaScript; the browser composites."
            : "Sem JavaScript por frame; o browser compõe.")}
        {active === "js" &&
          (locale === "en"
            ? "One rAF loop per scene, paused off screen."
            : "Um loop rAF por cena, com pausa fora do ecrã.")}
        {active === "webgl" &&
          (locale === "en"
            ? "One context, capped DPR and a static fallback."
            : "Contexto único, DPR limitado e fallback estático.")}
      </p>
    </div>
  );
}

function ToastDemo() {
  const { locale } = useI18n();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setVisible(false), 3500);
    return () => clearTimeout(timer);
  }, [visible]);
  return (
    <div className="ddx-demo ddx-demo-center">
      <button type="button" className="ddx-toast-trigger" onClick={() => setVisible(true)}>
        {locale === "en" ? "Show notification" : "Mostrar notificação"}
      </button>
      <div className="ddx-toast-slot" aria-live="polite">
        {visible && (
          <div className="ddx-toast">
            <strong>{locale === "en" ? "Saved locally" : "Guardado localmente"}</strong>
            <span>{locale === "en" ? "Nothing left the browser." : "Nada saiu do browser."}</span>
            <button
              type="button"
              onClick={() => setVisible(false)}
              aria-label={locale === "en" ? "Close notification" : "Fechar notificação"}
            >
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function CommandDemo() {
  const { locale } = useI18n();
  const en = locale === "en";
  const [query, setQuery] = useState("");
  const items = en
    ? [
        { label: "Search resources", hint: "/" },
        { label: "Open Design Explorer", hint: "D" },
        { label: "View a trail", hint: "T" },
        { label: "Read a prompt", hint: "P" },
      ]
    : [
        { label: "Pesquisar recursos", hint: "/" },
        { label: "Abrir Design Explorer", hint: "D" },
        { label: "Ver uma trilha", hint: "T" },
        { label: "Ler um prompt", hint: "P" },
      ];
  const filtered = items.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="ddx-demo ddx-demo-stack">
      <div className="ddx-command">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={en ? "Type a command…" : "Escreve um comando…"}
          aria-label={en ? "Filter commands" : "Filtrar comandos"}
        />
        <ul>
          {filtered.length === 0 && <li className="ddx-command-empty">{en ? "No results" : "Sem resultados"}</li>}
          {filtered.map((item) => (
            <li key={item.label}>
              <span>{item.label}</span>
              <kbd>{item.hint}</kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CompareDemo() {
  const { locale } = useI18n();
  const [value, setValue] = useState(52);
  return (
    <div className="ddx-demo ddx-demo-compare">
      <div className="ddx-compare-layer after" aria-hidden="true">
        <span>{locale === "en" ? "after" : "depois"}</span>
      </div>
      <div className="ddx-compare-layer before" style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}>
        <span>{locale === "en" ? "before" : "antes"}</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => setValue(Number(event.target.value))}
        aria-label={locale === "en" ? "Compare before and after" : "Comparar antes e depois"}
      />
    </div>
  );
}

function SpotlightDemo() {
  const { locale } = useI18n();
  const [point, setPoint] = useState({ x: 50, y: 40 });
  return (
    <div
      className="ddx-demo ddx-demo-spotlight"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPoint({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 });
      }}
    >
      <span className="ddx-spotlight-light" style={{ left: `${point.x}%`, top: `${point.y}%` }} />
      <span className="ddx-spotlight-card">{locale === "en" ? "Lit card" : "Cartão iluminado"}</span>
      <span className="ddx-demo-label">spotlight · radial-gradient</span>
    </div>
  );
}

function HoloDemo() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 30 });
  return (
    <div className="ddx-demo ddx-demo-holo">
      <div
        className="ddx-holo-card"
        style={{ transform: `perspective(620px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)` }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          setTilt({ x: x * 16, y: -y * 16 });
          setGlare({ x: (x + 0.5) * 100, y: (y + 0.5) * 100 });
        }}
        onPointerLeave={() => {
          setTilt({ x: 0, y: 0 });
          setGlare({ x: 50, y: 30 });
        }}
      >
        <span className="ddx-holo-rainbow" aria-hidden="true" />
        <span className="ddx-holo-glare" style={{ left: `${glare.x}%`, top: `${glare.y}%` }} aria-hidden="true" />
        <strong>HOLO</strong>
        <small>foil · conic gradient</small>
      </div>
      <span className="ddx-demo-label">holographic · tilt + iridescence</span>
    </div>
  );
}
