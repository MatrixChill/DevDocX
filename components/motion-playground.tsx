"use client";

import { startTransition, useEffect, useMemo, useState, ViewTransition } from "react";
import {
  ArrowRight,
  Check,
  Gauge,
  Grid2X2,
  Layers,
  List,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/effects";
import { useI18n } from "@/lib/i18n";

const EFFECTS = [
  {
    id: "shared",
    name: "Shared Element Morph",
    how: "O cartão e o título mantêm um view-transition-name entre dois layouts reais; o browser interpola posição, tamanho e conteúdo.",
    when: "Catálogo → ficha, resultado → detalhe, item que muda de lugar sem perder identidade.",
    tech: "View Transition API + React ViewTransition",
    cost: "Médio",
    support: "Chrome/Edge 111+, Safari 18+, Firefox 144+",
    a11y: "Apenas transforma snapshots; foco e conteúdo não são movidos.",
  },
  {
    id: "layout",
    name: "Layout Reorder",
    how: "Cada cartão tem um nome estável. Quando a grelha muda de posição, os grupos são interpolados em vez de desaparecerem.",
    when: "Filtros, ordenação, mudança de modo cartões/lista, reorganização de um workspace.",
    tech: "View Transition API, nomes por item",
    cost: "Médio",
    support: "Mesma matriz de suporte do View Transition",
    a11y: "A ordem do DOM muda uma vez; a animação não interceta cliques.",
  },
  {
    id: "mask",
    name: "Mask Reveal",
    how: "O novo layout entra por uma máscara diagonal sincronizada com a saída do anterior. O conteúdo já existe antes da animação.",
    when: "Mudança de secção ou de contexto, sem sugerir hierarquia entre as páginas.",
    tech: "CSS clip-path + keyframes",
    cost: "Baixo",
    support: "Universal",
    a11y: "Desativado com prefers-reduced-motion; sem scroll hijacking.",
  },
  {
    id: "matrix",
    name: "Matrix Typography",
    how: "O título descodifica caracteres durante 480 ms. O H1 final existe no DOM e é o nome acessível desde o primeiro frame.",
    when: "Entrada em áreas especiais, não em texto de leitura nem em cada navegação.",
    tech: "Texto progressivo + CSS",
    cost: "Baixo",
    support: "Universal",
    a11y: "aria-label fixo; a versão animada é aria-hidden.",
  },
  {
    id: "depth",
    name: "Depth Transition",
    how: "Uma mudança de perspetiva separa planos próximos e distantes; a superfície principal mantém escala e posição.",
    when: "Entrar num ambiente espacial ou abrir um painel sobre contexto existente.",
    tech: "CSS 3D transforms + View Transition",
    cost: "Médio",
    support: "Universal (perspetiva CSS)",
    a11y: "Sem movimento obrigatório; reduzido para fade estático.",
  },
] as const;

const EFFECT_EN: Record<string, { how: string; when: string; cost: string; support: string; a11y: string }> = {
  shared: {
    how: "The card and title keep a view-transition-name across two real layouts; the browser interpolates position, size and content.",
    when: "Catalogue → detail, result → detail, an item that moves without losing identity.",
    cost: "Medium",
    support: "Chrome/Edge 111+, Safari 18+, Firefox 144+",
    a11y: "Only transforms snapshots; focus and content are not moved.",
  },
  layout: {
    how: "Each card has a stable name. When the grid changes position, groups are interpolated instead of disappearing.",
    when: "Filters, sorting, card/list mode, reordering a workspace.",
    cost: "Medium",
    support: "Same support matrix as View Transitions",
    a11y: "DOM order changes once; the animation does not intercept clicks.",
  },
  mask: {
    how: "The new layout enters through a diagonal mask synced with the previous exit. The content already exists before the animation.",
    when: "A section or context change, without implying hierarchy between pages.",
    cost: "Low",
    support: "Universal",
    a11y: "Disabled with prefers-reduced-motion; no scroll hijacking.",
  },
  matrix: {
    how: "The title decodes characters for 480 ms. The final H1 exists in the DOM and is the accessible name from the first frame.",
    when: "Entry into special areas, not body text or every navigation.",
    cost: "Low",
    support: "Universal",
    a11y: "Fixed aria-label; the animated version is aria-hidden.",
  },
  depth: {
    how: "A perspective change separates near and far planes; the main surface keeps its scale and position.",
    when: "Entering a spatial environment or opening a panel over existing context.",
    cost: "Medium",
    support: "Universal (CSS perspective)",
    a11y: "No forced motion; reduced to a static fade.",
  },
};

const CARD_EN: Record<string, { label: string; meta: string }> = {
  type: { label: "Typography", meta: "scale 16 / 24 / 48" },
  glass: { label: "Glass", meta: "refraction + thickness" },
  space: { label: "Space", meta: "camera + parallax" },
  motion: { label: "Motion", meta: "220–420 ms" },
};

const COPY = {
  pt: {
    effect: "Efeito",
    effectLabel: "Efeito a experimentar",
    duration: "Duração",
    intensity: "Intensidade",
    easing: "Easing",
    easeSmooth: "suave / saída longa",
    switchTo: "Mudar para",
    mural: "mural",
    list: "lista",
    repeat: "Repetir",
    hint: "dois layouts reais, não uma caixa com opacidade",
    heroTitle: "Descobre. Constrói. Evolui.",
    heroBody: "Um projeto real, com catálogo, decisões e um caminho até ao deploy.",
    resources: "6 recursos",
    accessible: "acessível",
    how: "Como funciona",
    when: "Quando usar",
    tech: "Tecnologia",
    cost: "Custo gráfico",
    support: "Compatibilidade",
    a11y: "Acessibilidade",
  },
  en: {
    effect: "Effect",
    effectLabel: "Effect to try",
    duration: "Duration",
    intensity: "Intensity",
    easing: "Easing",
    easeSmooth: "smooth / long exit",
    switchTo: "Switch to",
    mural: "mural",
    list: "list",
    repeat: "Replay",
    hint: "two real layouts, not a box with opacity",
    heroTitle: "Discover. Build. Evolve.",
    heroBody: "A real project, with a catalogue, decisions and a path to deploy.",
    resources: "6 resources",
    accessible: "accessible",
    how: "How it works",
    when: "When to use",
    tech: "Technology",
    cost: "Graphics cost",
    support: "Compatibility",
    a11y: "Accessibility",
  },
} as const;

type EffectId = (typeof EFFECTS)[number]["id"];
type LayoutId = "mural" | "rows";

const CARDS = [
  { id: "type", label: "Tipografia", meta: "escala 16 / 24 / 48", tone: "acento" },
  { id: "glass", label: "Vidro", meta: "refração + espessura", tone: "vidro" },
  { id: "space", label: "Espaço", meta: "câmara + paralaxe", tone: "fundo" },
  { id: "motion", label: "Movimento", meta: "220–420 ms", tone: "linha" },
] as const;

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>_";

function ScrambleTitle({ text, run, reduced }: { text: string; run: number; reduced: boolean }) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduced) return;
    const started = performance.now();
    const id = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - started) / 460);
      const solved = Math.floor(text.length * progress);
      setDisplay(
        text
          .split("")
          .map((char, index) => {
            if (char === " " || index < solved) return char;
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join(""),
      );
      if (progress >= 1) {
        window.clearInterval(id);
        setDisplay(text);
      }
    }, 38);
    return () => window.clearInterval(id);
  }, [reduced, run, text]);

  return (
    <>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}

export function MotionPlayground() {
  const { locale } = useI18n();
  const en = locale === "en";
  const copy = COPY[locale];
  const reduced = usePrefersReducedMotion();
  const [demo, setDemo] = useState<EffectId>("shared");
  const [layout, setLayout] = useState<LayoutId>("mural");
  const [run, setRun] = useState(0);
  const [duration, setDuration] = useState(420);
  const [easing, setEasing] = useState("cubic-bezier(0.22, 1, 0.36, 1)");
  const [intensity, setIntensity] = useState(70);

  const active = useMemo(() => EFFECTS.find((effect) => effect.id === demo) ?? EFFECTS[0], [demo]);
  const facts = en ? EFFECT_EN[active.id] ?? active : active;
  const nextLayout = layout === "mural" ? "rows" : "mural";

  function toggle(next: LayoutId = nextLayout) {
    if (next === layout) return;
    setRun((value) => value + 1);
    if (reduced) {
      setLayout(next);
      return;
    }
    startTransition(() => setLayout(next));
  }

  function chooseEffect(id: EffectId) {
    setDemo(id);
    setRun((value) => value + 1);
  }

  return (
    <div className="playground">
      <div className="playground__controls">
        <div>
          <p className="kicker">{copy.effect}</p>
          <div className="mt-2 flex flex-wrap gap-1.5" role="tablist" aria-label={copy.effectLabel}>
            {EFFECTS.map((effect) => (
              <button
                key={effect.id}
                type="button"
                role="tab"
                aria-selected={demo === effect.id}
                onClick={() => chooseEffect(effect.id)}
                className={`playground__tab ${demo === effect.id ? "playground__tab--active" : ""}`}
              >
                {effect.name}
              </button>
            ))}
          </div>
        </div>

        <div className="playground__row">
          <label className="playground__field">
            <span>{copy.duration} <strong>{duration} ms</strong></span>
            <input
              type="range"
              min={180}
              max={650}
              step={20}
              value={duration}
              onChange={(event) => setDuration(Number(event.target.value))}
            />
          </label>
          <label className="playground__field">
            <span>{copy.intensity} <strong>{intensity}%</strong></span>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={intensity}
              onChange={(event) => setIntensity(Number(event.target.value))}
            />
          </label>
          <label className="playground__field">
            <span>{copy.easing}</span>
            <select value={easing} onChange={(event) => setEasing(event.target.value)}>
              <option value="cubic-bezier(0.22, 1, 0.36, 1)">{copy.easeSmooth}</option>
              <option value="cubic-bezier(0.4, 0, 0.2, 1)">material</option>
              <option value="linear">linear</option>
            </select>
          </label>
        </div>

        <div className="playground__actions">
          <button type="button" onClick={() => toggle()} className="playground__primary">
            {layout === "mural" ? <List size={14} /> : <Grid2X2 size={14} />}
            {copy.switchTo} {nextLayout === "mural" ? copy.mural : copy.list}
          </button>
          <button type="button" onClick={() => setRun((value) => value + 1)} className="playground__ghost">
            <RotateCcw size={13} /> {copy.repeat}
          </button>
          <span className="playground__hint">
            <Play size={11} /> {copy.hint}
          </span>
        </div>
      </div>

      <div
        className="playground__stage"
        data-demo={demo}
        data-layout={layout}
        data-run={run}
        style={{
          ["--pg-duration" as string]: `${duration}ms`,
          ["--pg-ease" as string]: easing,
          ["--pg-intensity" as string]: intensity / 100,
        }}
      >
        <div className="playground__browser" aria-hidden="true">
          <span className="playground__dots" />
          <span className="playground__url">devdocx.local / playground / {layout}</span>
          <span className="playground__badge"><ShieldCheck size={10} /> local</span>
        </div>

        <div className={`playground__layout playground__layout--${layout}`}>
          <ViewTransition name={demo === "shared" || demo === "depth" ? "pg-surface" : undefined} share={demo === "shared" ? "morph" : "none"} default="none">
            <section className="pg-hero">
              <p className="pg-hero__kicker">Creative workspace</p>
              <h3 className="pg-hero__title">
                <ScrambleTitle text={copy.heroTitle} run={run} reduced={reduced} />
              </h3>
              <p className="pg-hero__body">
                {copy.heroBody}
              </p>
              <div className="pg-hero__meta">
                <span><Layers size={11} /> {copy.resources}</span>
                <span><Gauge size={11} /> 38 ms frame</span>
                <span><Check size={11} /> {copy.accessible}</span>
              </div>
            </section>
          </ViewTransition>

          <div className="pg-cards">
            {CARDS.map((card, index) => (
              <ViewTransition
                key={card.id}
                name={demo === "shared" || demo === "layout" ? `pg-${card.id}` : undefined}
                share="morph"
                default="none"
              >
                <article className={`pg-card pg-card--${card.tone}`} style={{ ["--pg-index" as string]: index }}>
                  <div className="pg-card__top">
                    <span className="pg-card__index">0{index + 1}</span>
                    <ArrowRight size={12} />
                  </div>
                  <p className="pg-card__title">{en ? CARD_EN[card.id]?.label ?? card.label : card.label}</p>
                  <p className="pg-card__meta">{en ? CARD_EN[card.id]?.meta ?? card.meta : card.meta}</p>
                  <div className="pg-card__bar" />
                </article>
              </ViewTransition>
            ))}
          </div>

          {demo === "mask" && <div key={run} className="pg-mask" aria-hidden="true" />}
          {demo === "matrix" && (
            <div key={run} className="pg-matrix" aria-hidden="true">
              <span>01001101 01000001 01010100 01010010 01001001 01011000</span>
            </div>
          )}
        </div>
      </div>

      <div className="playground__notes">
        <div>
          <p className="kicker flex items-center gap-1.5"><Sparkles size={11} className="text-accent" /> {copy.how}</p>
          <p className="mt-1.5 text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{facts.how}</p>
        </div>
        <dl className="playground__facts">
          <div><dt>{copy.when}</dt><dd>{facts.when}</dd></div>
          <div><dt>{copy.tech}</dt><dd>{active.tech}</dd></div>
          <div><dt>{copy.cost}</dt><dd>{facts.cost}</dd></div>
          <div><dt>{copy.support}</dt><dd>{facts.support}</dd></div>
          <div><dt>{copy.a11y}</dt><dd>{facts.a11y}</dd></div>
        </dl>
      </div>
    </div>
  );
}
