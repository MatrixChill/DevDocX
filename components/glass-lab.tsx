"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Gauge, Layers, ScanEye } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const ShaderGlass = dynamic(() => import("@/components/glass/shader-glass"), { ssr: false });
const TransmissionGlass = dynamic(() => import("@/components/glass/transmission-glass"), { ssr: false });

const METHODS = [
  {
    id: "blur",
    name: "Backdrop blur",
    badge: "baseline",
    note: "É o que quase toda a web chama “liquid glass”. Desfoca, mas não desloca a luz: não existe refração.",
    support: "Universal com backdrop-filter",
  },
  {
    id: "thickness",
    name: "Espessura + reflexos",
    badge: "CSS",
    note: "Bordas em gradiente, sombras internas e um reflexo especular direcional. Simula volume sem distorcer o fundo.",
    support: "Universal; custo de pintura médio",
  },
  {
    id: "svg",
    name: "Refração SVG",
    badge: "feDisplacementMap",
    note: "Uma cópia real do fundo é deslocada por ruído SVG. A distorção é verdadeira, mas local ao laboratório.",
    support: "Chromium/Safari/Firefox; filtro SVG",
  },
  {
    id: "shader",
    name: "Refração com shader",
    badge: "WebGL",
    note: "Shader calcula a normal da aresta e amostra a textura com deslocamento, realce especular e aberração subtil.",
    support: "WebGL 1+; carregado sob procura",
  },
  {
    id: "transmission",
    name: "Transmissão 3D",
    badge: "Three.js",
    note: "MeshPhysicalMaterial com transmission, IOR, espessura e environment map. É ótica de cena, não CSS.",
    support: "WebGL; mais caro (geometria + env map)",
  },
  {
    id: "hybrid",
    name: "Híbrido",
    badge: "CSS + SVG",
    note: "Refração SVG, espessura, granulado e realce especular na mesma superfície. O compromisso mais próximo sem shader.",
    support: "Universal com SVG; medir pintura",
  },
] as const;

const METHODS_EN: Record<string, { name: string; note: string; support: string }> = {
  blur: {
    name: "Backdrop blur",
    note: "This is what almost the whole web calls “liquid glass”. It blurs but does not bend the light: there is no refraction.",
    support: "Universal with backdrop-filter",
  },
  thickness: {
    name: "Thickness + reflections",
    note: "Gradient borders, inner shadows and a directional specular highlight. It simulates volume without distorting the background.",
    support: "Universal; medium paint cost",
  },
  svg: {
    name: "SVG refraction",
    note: "A real copy of the background is displaced by SVG noise. The distortion is genuine, but local to the laboratory.",
    support: "Chromium/Safari/Firefox; SVG filter",
  },
  shader: {
    name: "Shader refraction",
    note: "A shader computes the edge normal and samples the texture with displacement, specular highlight and subtle chromatic aberration.",
    support: "WebGL 1+; loaded on demand",
  },
  transmission: {
    name: "3D transmission",
    note: "MeshPhysicalMaterial with transmission, IOR, thickness and an environment map. This is scene optics, not CSS.",
    support: "WebGL; more expensive (geometry + env map)",
  },
  hybrid: {
    name: "Hybrid",
    note: "SVG refraction, thickness, grain and specular highlight on the same surface. The closest compromise without a shader.",
    support: "Universal with SVG; measure paint",
  },
};

const COPY = {
  pt: {
    loading: "a preparar shader…",
    testBg: "Fundo de teste",
    backgrounds: { texto: "texto", grelha: "grelha", formas: "formas" },
    blur: "Desfoque",
    thickness: "Espessura",
    refraction: "Refração",
    tint: "Tinta",
    simulation: "simulação",
    note: "Olha para a palavra e para as linhas atrás de cada amostra. Só as amostras 3–6 deslocam o fundo; as restantes mudam luminosidade, contraste e aresta. É essa diferença que separa refração de blur.",
    six: "seis métodos",
    lazy: "shaders só quando visíveis",
    sheet: "ficha do estilo",
  },
  en: {
    loading: "preparing shader…",
    testBg: "Test background",
    backgrounds: { texto: "text", grelha: "grid", formas: "shapes" },
    blur: "Blur",
    thickness: "Thickness",
    refraction: "Refraction",
    tint: "Tint",
    simulation: "simulation",
    note: "Look at the word and the lines behind each sample. Only samples 3–6 displace the background; the others change luminance, contrast and edge. That difference is what separates refraction from blur.",
    six: "six methods",
    lazy: "shaders only when visible",
    sheet: "style sheet",
  },
} as const;

function TestBackground({ variant }: { variant: "texto" | "grelha" | "formas" }) {
  return (
    <div className={`glass-testbg glass-testbg--${variant}`} aria-hidden="true">
      <div className="glass-testbg__grid" />
      <span className="glass-testbg__word">LIQUID</span>
      <span className="glass-testbg__meta">GLASS / LIGHT / 2026</span>
      <span className="glass-testbg__circle glass-testbg__circle--a" />
      <span className="glass-testbg__circle glass-testbg__circle--b" />
    </div>
  );
}

function LazyHeavy({ children }: { children: React.ReactNode }) {
  const { locale } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || show) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "120px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [show]);

  return (
    <div ref={ref} className="absolute inset-0">
      {show ? children : <div className="glass-loading">{COPY[locale].loading}</div>}
    </div>
  );
}

export function GlassLab() {
  const { locale } = useI18n();
  const t = COPY[locale];
  const [blur, setBlur] = useState(16);
  const [thickness, setThickness] = useState(56);
  const [refraction, setRefraction] = useState(54);
  const [tint, setTint] = useState(38);
  const [background, setBackground] = useState<"texto" | "grelha" | "formas">("texto");

  return (
    <div
      className="glass-lab"
      style={{
        ["--lg-blur" as string]: `${blur}px`,
        ["--lg-thick" as string]: `${thickness / 100}`,
        ["--lg-refract" as string]: refraction / 100,
        ["--lg-tint" as string]: tint,
      }}
    >
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="lg-refract" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.022" numOctaves="2" seed="8" result="noise">
            <animate attributeName="seed" values="8;9;10;8" dur="18s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={18 + refraction * 0.22} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <div className="glass-lab__controls">
        <div>
          <p className="kicker">{t.testBg}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(["texto", "grelha", "formas"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setBackground(option)}
                aria-pressed={background === option}
                className={`playground__tab ${background === option ? "playground__tab--active" : ""}`}
              >
                {t.backgrounds[option]}
              </button>
            ))}
          </div>
        </div>
        <div className="glass-lab__sliders">
          <label>
            <span>{t.blur} <strong>{blur}px</strong></span>
            <input type="range" min={0} max={32} value={blur} onChange={(e) => setBlur(Number(e.target.value))} />
          </label>
          <label>
            <span>{t.thickness} <strong>{thickness}%</strong></span>
            <input type="range" min={0} max={100} value={thickness} onChange={(e) => setThickness(Number(e.target.value))} />
          </label>
          <label>
            <span>{t.refraction} <strong>{refraction}%</strong></span>
            <input type="range" min={0} max={100} value={refraction} onChange={(e) => setRefraction(Number(e.target.value))} />
          </label>
          <label>
            <span>{t.tint} <strong>{tint}</strong></span>
            <input type="range" min={0} max={100} value={tint} onChange={(e) => setTint(Number(e.target.value))} />
          </label>
        </div>
      </div>

      {/* The cards below use h3; the grid needs an h2 so the outline descends. */}
      <h2 className="sr-only">{locale === "en" ? "Glass methods" : "Métodos de vidro"}</h2>
      <div className="glass-grid">
        {METHODS.map((method) => (
          <article key={method.id} className="glass-card">
            <div className="glass-sample">
              {method.id === "blur" || method.id === "thickness" ? (
                <TestBackground variant={background} />
              ) : method.id === "shader" || method.id === "transmission" ? (
                <TestBackground variant={background} />
              ) : (
                <div className="glass-refracted-bg">
                  <TestBackground variant={background} />
                </div>
              )}

              {method.id === "blur" && <div className="glass-layer glass-layer--blur" />}
              {method.id === "thickness" && <div className="glass-layer glass-layer--thickness" />}
              {method.id === "svg" && <div className="glass-layer glass-layer--svg" />}
              {method.id === "hybrid" && <div className="glass-layer glass-layer--hybrid" />}

              {method.id === "shader" && (
                <LazyHeavy>
                  <ShaderGlass refraction={refraction / 100} tint={tint} />
                </LazyHeavy>
              )}
              {method.id === "transmission" && (
                <LazyHeavy>
                  <TransmissionGlass thickness={thickness / 100} refraction={refraction / 100} />
                </LazyHeavy>
              )}

              <span className="glass-sample__badge">{method.badge}</span>
            </div>
            <div className="glass-card__body">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[calc(16px*var(--ts))] font-semibold text-fg">
                  {locale === "en" ? METHODS_EN[method.id]?.name ?? method.name : method.name}
                </h3>
                <span className="font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
                  {method.id === "shader" || method.id === "transmission" ? "real" : t.simulation}
                </span>
              </div>
              <p className="mt-1.5 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
                {locale === "en" ? METHODS_EN[method.id]?.note ?? method.note : method.note}
              </p>
              <p className="mt-2.5 border-t border-line pt-2 font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.06em] text-fg-faint">
                {locale === "en" ? METHODS_EN[method.id]?.support ?? method.support : method.support}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="glass-lab__notes">
        <div className="flex items-start gap-2">
          <ScanEye size={15} className="mt-0.5 shrink-0 text-accent" />
          <p className="text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
            {t.note}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[calc(11.5px*var(--ts))] text-fg-faint">
          <span className="inline-flex items-center gap-1"><Layers size={11} /> {t.six}</span>
          <span className="inline-flex items-center gap-1"><Gauge size={11} /> {t.lazy}</span>
          <Link href="/design/liquid-glass" className="inline-flex items-center gap-1 text-accent hover:underline">
            {t.sheet} <ArrowUpRight size={11} />
          </Link>
        </div>
      </div>
    </div>
  );
}
