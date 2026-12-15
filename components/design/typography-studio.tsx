"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Check, RotateCcw, Search, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { SavedButton } from "@/components/saved-button";
import { useI18n } from "@/lib/i18n";
import type { SavedRef } from "@/lib/saved";
import { saveStudioSelection } from "@/lib/studio-selections";
import {
  PAIRINGS,
  TYPEFACES,
  TYPEFACE_BY_ID,
  TYPE_CATEGORIES,
  buildFontCss,
  buildTypographyPrompt,
  type TypeCategory,
  type Typeface,
} from "@/lib/typefaces";

type Mode = "display" | "paragraph" | "ui" | "code" | "portfolio" | "landing";
type Align = "left" | "center" | "right";

const COPY = {
  pt: {
    kicker: "Typography Studio",
    title: "A fonte verdadeira, com os controlos na mão.",
    intro:
      "Doze famílias reais, servidas localmente a partir dos subconjuntos latin da Google Fonts. Muda texto, tamanho, peso, espaçamento, altura de linha, cor, fundo, alinhamento e os eixos variáveis que cada família expõe. A pré-visualização usa o ficheiro real — não uma imagem.",
    faces: "famílias",
    files: "ficheiros WOFF2",
    license: "licença OFL 1.1",
    modes: "Modos de demonstração",
    modesHint: "Títulos, parágrafo, interface, código, portfólio e landing page.",
    modeLabels: {
      display: "Títulos",
      paragraph: "Parágrafo",
      ui: "Interface",
      code: "Código",
      portfolio: "Portfólio",
      landing: "Landing page",
    },
    answer: "Texto de demonstração",
    answerPlaceholder: "Escreve o teu texto…",
    controls: "Controlos",
    size: "Tamanho",
    weight: "Peso",
    tracking: "Entre letras",
    leading: "Altura de linha",
    align: "Alinhamento",
    alignLeft: "Esquerda",
    alignCenter: "Centro",
    alignRight: "Direita",
    textColor: "Cor do texto",
    bgColor: "Fundo",
    italic: "Itálico",
    italicUnavailable: "Esta família não tem itálico servido.",
    axes: "Eixos variáveis",
    noAxes: "Esta família tem um único desenho: sem eixos para variar.",
    compare: "Comparar lado a lado",
    compareWith: "Segunda família",
    reset: "Repor",
    css: "CSS para copiar",
    copyCss: "Copiar CSS",
    prompt: "Prompt de implementação",
    copyPrompt: "Copiar prompt",
    save: "Guardar",
    source: "Espécime oficial",
    fontsource: "Pacote Fontsource",
    licenceNote:
      "Todas as famílias usam a SIL Open Font License 1.1: podes usá-las, incorporá-las e redistribuí-las, mantendo o aviso de licença. Os ficheiros são servidos pelo DevDocX; nenhum pedido vai para a Google em runtime.",
    gallery: "Galeria",
    search: "Procurar família, técnica ou função…",
    searchLabel: "Procurar famílias tipográficas",
    all: "Todas",
    results: (count: number) => `${count} de ${TYPEFACES.length} famílias`,
    empty: "Nenhuma família com estes filtros.",
    clear: "Limpar filtros",
    pairs: "Combinações com uma razão",
    pairsHint: "Cada par junta uma voz de título e uma voz de leitura. Clica para o carregar na pré-visualização.",
    pairUse: "Usar este par",
    heading: "Título",
    body: "Texto",
    selected: "selecionada",
    of: "de",
    fontLoaded: "Fonte carregada",
    fontPending: "A carregar fonte…",
    glyphs: "Glifos e acentos",
    specs: (face: Typeface) =>
      face.weight.min === face.weight.max
        ? `${face.weight.min} · peso único`
        : `${face.weight.min}–${face.weight.max} · variável`,
    roles: { heading: "títulos", body: "texto", ui: "interface", code: "código" },
    previewNote:
      "Esta amostra é o ficheiro real da família. O peso, o eixo e a cor mudam o desenho, por isso o que vês é o que o browser vai compor.",
    sampleHeadline: "Construir com fontes que existem.",
    sampleBody:
      "Uma boa combinação tipográfica não é uma lista de nomes. É uma hierarquia: uma voz para o título, outra para o texto, e espaço suficiente para as duas respirarem.",
    codeLines: [
      "// o mesmo texto, com a fonte selecionada",
      "const face = await loadTypeface(\"fraunces\", {",
      "  axes: { opsz: 72, SOFT: 30, WONK: 1 },",
      "  subsets: [\"latin\"],",
      "});",
    ],
  },
  en: {
    kicker: "Typography Studio",
    title: "The real typeface, with the controls in your hand.",
    intro:
      "Twelve real families, served locally from Google Fonts' latin subsets. Change text, size, weight, tracking, line height, colour, background, alignment and the variation axes each family exposes. The preview uses the actual file — not an image.",
    faces: "families",
    files: "WOFF2 files",
    license: "OFL 1.1 licence",
    modes: "Demo modes",
    modesHint: "Headlines, paragraph, interface, code, portfolio and landing page.",
    modeLabels: {
      display: "Headlines",
      paragraph: "Paragraph",
      ui: "Interface",
      code: "Code",
      portfolio: "Portfolio",
      landing: "Landing page",
    },
    answer: "Demo text",
    answerPlaceholder: "Write your text…",
    controls: "Controls",
    size: "Size",
    weight: "Weight",
    tracking: "Letter spacing",
    leading: "Line height",
    align: "Alignment",
    alignLeft: "Left",
    alignCenter: "Centre",
    alignRight: "Right",
    textColor: "Text colour",
    bgColor: "Background",
    italic: "Italic",
    italicUnavailable: "This family has no italic file here.",
    axes: "Variable axes",
    noAxes: "This family has a single drawing: no axes to vary.",
    compare: "Compare side by side",
    compareWith: "Second family",
    reset: "Reset",
    css: "CSS to copy",
    copyCss: "Copy CSS",
    prompt: "Implementation prompt",
    copyPrompt: "Copy prompt",
    save: "Save",
    source: "Official specimen",
    fontsource: "Fontsource package",
    licenceNote:
      "Every family uses the SIL Open Font License 1.1: you may use, embed and redistribute it while keeping the licence notice. The files are served by DevDocX; no request goes to Google at runtime.",
    gallery: "Gallery",
    search: "Search family, technique or role…",
    searchLabel: "Search typefaces",
    all: "All",
    results: (count: number) => `${count} of ${TYPEFACES.length} families`,
    empty: "No family matches these filters.",
    clear: "Clear filters",
    pairs: "Pairings with a reason",
    pairsHint: "Each pair joins a heading voice with a reading voice. Click to load it into the preview.",
    pairUse: "Use this pair",
    heading: "Heading",
    body: "Body",
    selected: "selected",
    of: "of",
    fontLoaded: "Font loaded",
    fontPending: "Loading font…",
    glyphs: "Glyphs and accents",
    specs: (face: Typeface) =>
      face.weight.min === face.weight.max
        ? `${face.weight.min} · single weight`
        : `${face.weight.min}–${face.weight.max} · variable`,
    roles: { heading: "headings", body: "body", ui: "interface", code: "code" },
    previewNote:
      "This sample is the family's real file. Weight, axis and colour change the drawing, so what you see is what the browser will set.",
    sampleHeadline: "Build with typefaces that exist.",
    sampleBody:
      "A good type pairing is not a list of names. It is a hierarchy: one voice for the heading, another for the body, and enough space for both to breathe.",
    codeLines: [
      "// the same text, in the selected face",
      "const face = await loadTypeface(\"fraunces\", {",
      "  axes: { opsz: 72, SOFT: 30, WONK: 1 },",
      "  subsets: [\"latin\"],",
      "});",
    ],
  },
} as const;

function stack(face: Typeface) {
  return face.category === "mono"
    ? `"${face.name}", ui-monospace, monospace`
    : `"${face.name}", system-ui, sans-serif`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function defaultWeight(face: Typeface) {
  return clamp(400, face.weight.min, face.weight.max);
}

export function TypographyStudio({ initialFaceId }: { initialFaceId?: string }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const [category, setCategory] = useState<TypeCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [faceId, setFaceId] = useState(initialFaceId ?? "fraunces");
  const [text, setText] = useState<string>(copy.sampleHeadline);
  const [mode, setMode] = useState<Mode>("display");
  const [size, setSize] = useState(64);
  const [weight, setWeight] = useState(() =>
    TYPEFACE_BY_ID.get(initialFaceId ?? "fraunces") ? defaultWeight(TYPEFACE_BY_ID.get(initialFaceId ?? "fraunces")!) : 600,
  );
  const [tracking, setTracking] = useState(-0.02);
  const [leading, setLeading] = useState(1.04);
  const [color, setColor] = useState("#e6f5ea");
  const [bg, setBg] = useState("#0b1410");
  const [align, setAlign] = useState<Align>("left");
  const [italic, setItalic] = useState(false);
  const [axes, setAxes] = useState<Record<string, number>>(() => {
    const initial = TYPEFACE_BY_ID.get(initialFaceId ?? "");
    return Object.fromEntries(initial?.axes.map((axis) => [axis.tag, axis.value]) ?? []);
  });
  const [compare, setCompare] = useState(false);
  const [compareId, setCompareId] = useState("inter");
  const [copied, setCopied] = useState<string | null>(null);
  const [fontStatus, setFontStatus] = useState<{ id: string; ready: boolean }>({ id: "", ready: false });

  const face = TYPEFACE_BY_ID.get(faceId) ?? TYPEFACES[0]!;
  const compareFace = TYPEFACE_BY_ID.get(compareId) ?? TYPEFACES[0]!;

  const fontReady = fontStatus.id === face.id && fontStatus.ready;

  useEffect(() => {
    let alive = true;
    document.fonts
      .load(`600 16px "${face.name}"`)
      .then(() => {
        if (alive) setFontStatus({ id: face.id, ready: document.fonts.check(`600 16px "${face.name}"`) });
      })
      .catch(() => {
        if (alive) setFontStatus({ id: face.id, ready: false });
      });
    return () => {
      alive = false;
    };
  }, [face.id, face.name]);

  function selectFace(next: Typeface) {
    setFaceId(next.id);
    setWeight(defaultWeight(next));
    setItalic(false);
    setAxes(Object.fromEntries(next.axes.map((axis) => [axis.tag, axis.value])));
  }

  function reset() {
    selectFace(face);
    setText(copy.sampleHeadline);
    setSize(64);
    setTracking(-0.02);
    setLeading(1.04);
    setColor("#e6f5ea");
    setBg("#0b1410");
    setAlign("left");
  }

  const settings = { size, weight, tracking, leading, italic, axes };
  const variation = face.axes
    .map((axis) => `"${axis.tag}" ${axes[axis.tag] ?? axis.value}`)
    .join(", ");

  const sampleStyle: CSSProperties = {
    fontFamily: stack(face),
    fontSize: size,
    fontWeight: weight,
    letterSpacing: `${tracking}em`,
    lineHeight: leading,
    textAlign: align,
    color,
    fontStyle: italic && face.files.italic ? "italic" : "normal",
    ...(variation ? { fontVariationSettings: variation } : {}),
  };

  const compareVariation = compareFace.axes
    .map((axis) => `"${axis.tag}" ${axis.value}`)
    .join(", ");
  const compareStyle: CSSProperties = {
    fontFamily: stack(compareFace),
    fontSize: Math.round(size * 0.62),
    fontWeight: defaultWeight(compareFace),
    letterSpacing: `${tracking}em`,
    lineHeight: 1.12,
    color,
    ...(compareVariation ? { fontVariationSettings: compareVariation } : {}),
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return TYPEFACES.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!needle) return true;
      const haystack = [
        item.name,
        item.category,
        item.notePt,
        item.noteEn,
        ...item.tags,
        ...item.roles,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [category, query]);

  useEffect(() => {
    saveStudioSelection(`font:${face.id}`, {
      font: face.id,
      family: face.name,
      mode,
      size,
      weight,
      tracking,
      leading,
      italic: italic && Boolean(face.files.italic),
      color,
      background: bg,
      align,
      axes: Object.entries(axes).map(([tag, value]) => `${tag}=${value}`).join(", "),
      sample: text.slice(0, 160),
    });
  }, [face, mode, size, weight, tracking, leading, italic, color, bg, align, axes, text]);

  const css = buildFontCss(face, settings);
  const prompt = buildTypographyPrompt(face, settings, locale);
  const categoryLabel = (id: TypeCategory) =>
    TYPE_CATEGORIES.find((entry) => entry.id === id)?.[locale] ?? id;

  function announce(label: string) {
    setCopied(label);
    window.setTimeout(() => setCopied(null), 1800);
  }

  return (
    <div className="ts-studio">
      <div className="min-w-0">
        <section className="ts-panel" aria-labelledby="ts-preview-title">
          <div className="ts-preview__bar">
            <div className="ts-tabs" role="tablist" aria-label={copy.modes}>
              {(Object.keys(copy.modeLabels) as Mode[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={mode === item}
                  className="ts-tab"
                  onClick={() => setMode(item)}
                >
                  {copy.modeLabels[item]}
                </button>
              ))}
            </div>
            <div className="ts-preview__meta">
              <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {face.name} · {copy.specs(face)}
              </p>
              <span className={`ts-font-status ${fontReady ? "is-ok" : ""}`} role="status">
                {fontReady ? copy.fontLoaded : copy.fontPending}
              </span>
            </div>
          </div>

          <div className="ts-preview">
            <div
              className="ts-preview__stage"
              style={{ background: bg }}
              data-mode={mode}
              id="ts-preview-title"
            >
              {mode === "display" && (
                <div className="ts-sample ts-sample--display" style={sampleStyle}>
                  <small>{copy.modesHint}</small>
                  <div>{text}</div>
                </div>
              )}

              {mode === "paragraph" && (
                <div className="ts-sample ts-sample--para" style={sampleStyle}>
                  <p style={{ fontSize: "0.52em", lineHeight: 1.08, letterSpacing: "-0.02em" }}>
                    {text}
                  </p>
                  <p>{copy.sampleBody}</p>
                  <p>
                    {locale === "en"
                      ? "The measure stays under 75 characters. The heading is larger, but it uses the same family and the same axes, so the page reads as one system."
                      : "A medida fica abaixo de 75 caracteres. O título é maior, mas usa a mesma família e os mesmos eixos, por isso a página lê-se como um sistema."}
                  </p>
                </div>
              )}

              {mode === "ui" && (
                <div className="ts-sample ts-sample--ui" style={sampleStyle}>
                  <div className="ts-mock">
                    <div className="ts-mock__row">
                      <span>{copy.kicker}</span>
                      <span>v0.34</span>
                    </div>
                    <p className="ts-mock__title" style={{ fontSize: "0.44em" }}>{text}</p>
                    <p>{copy.sampleBody}</p>
                    <div className="ts-mock__actions">
                      <b>{locale === "en" ? "Open studio" : "Abrir estúdio"}</b>
                      <i>{locale === "en" ? "Compare" : "Comparar"}</i>
                    </div>
                  </div>
                  <div className="ts-mock">
                    <div className="ts-mock__row">
                      <span>{face.name}</span>
                      <span>{copy.specs(face)}</span>
                    </div>
                  </div>
                </div>
              )}

              {mode === "code" && (
                <div className="ts-sample ts-sample--code" style={sampleStyle}>
                  <span>{locale === "en" ? "editor — typeface.ts" : "editor — typeface.ts"}</span>
                  {copy.codeLines.map((line, index) => (
                    <span key={line} className={index === 2 ? "ts-c3" : index === 3 ? "ts-c2" : "ts-c1"}>
                      {line}
                    </span>
                  ))}
                </div>
              )}

              {mode === "portfolio" && (
                <div className="ts-sample ts-sample--portfolio" style={sampleStyle}>
                  <header>
                    <strong>{text}</strong>
                    <span>{locale === "en" ? "Design · code" : "Design · código"}</span>
                  </header>
                  <ul>
                    <li>
                      <span>{locale === "en" ? "Selected work" : "Trabalho selecionado"}</span>
                      <span>2026</span>
                    </li>
                    <li>{locale === "en" ? "Type system for a developer catalogue" : "Sistema tipográfico para um catálogo de programador"}</li>
                    <li>{locale === "en" ? "Interface study, 320–1440 px" : "Estudo de interface, 320–1440 px"}</li>
                  </ul>
                </div>
              )}

              {mode === "landing" && (
                <div className="ts-sample ts-sample--landing" style={sampleStyle}>
                  <nav>
                    <span>{text.split(" ").slice(0, 2).join(" ")}</span>
                    <span>{locale === "en" ? "Work · Notes · Contact" : "Trabalho · Notas · Contacto"}</span>
                  </nav>
                  <h4>{text}</h4>
                  <p>{copy.sampleBody}</p>
                  <div className="ts-sample--landing__grid">
                    <div>{locale === "en" ? "Real type, loaded on demand." : "Tipografia real, carregada a pedido."}</div>
                    <div>{locale === "en" ? "One pairing, with a stated reason." : "Um par, com uma razão declarada."}</div>
                    <div>{locale === "en" ? "CSS you can copy and verify." : "CSS que podes copiar e verificar."}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="ts-glyphs" aria-label={copy.glyphs}>
              <span>{copy.glyphs}</span>
              <p style={{ fontFamily: stack(face) }}>Aa Áá Ââ Ãã Àà Çç Éé Êê Íí Óó Ôô Õõ Úú Üü · “aspas” — travessão · 0123456789 · &amp;@€£$%#*</p>
              <p style={{ fontFamily: stack(face) }}>The quick brown fox jumps over the lazy dog.</p>
            </div>

            {compare && (
              <div className="ts-compare">
                <div className="ts-compare__side">
                  <header>
                    <span>{copy.heading}</span>
                    <span>{face.name}</span>
                  </header>
                  <div className="ts-compare__sample" style={{ ...sampleStyle, textAlign: "left" }}>
                    {text}
                  </div>
                </div>
                <div className="ts-compare__side" style={{ background: bg }}>
                  <header>
                    <span>{copy.body}</span>
                    <span>{compareFace.name}</span>
                  </header>
                  <div className="ts-compare__sample" style={compareStyle}>
                    {copy.sampleBody}
                    <p
                      style={{
                        marginTop: 12,
                        fontFamily: stack(face),
                        fontSize: Math.round(size * 0.4),
                        fontWeight: defaultWeight(face),
                        lineHeight: 1.35,
                      }}
                    >
                      {text}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="ts-preview__bar">
            <p className="max-w-[62ch] text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">
              {copy.previewNote}
            </p>
            <SavedButton itemRef={`font:${face.id}` as SavedRef} name={face.name} compact />
          </div>
        </section>

        <section className="ts-panel mt-3" aria-labelledby="ts-gallery-title">
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 pt-3">
            <h2 id="ts-gallery-title" className="kicker">
              {copy.gallery}
            </h2>
            <p aria-live="polite" className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
              {copy.results(filtered.length)}
            </p>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 px-3.5">
            <button
              type="button"
              onClick={() => setCategory("all")}
              aria-pressed={category === "all"}
              className={`rounded-full border px-2.5 py-1 text-[calc(11.5px*var(--ts))] ${
                category === "all"
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-line text-fg-muted hover:text-fg"
              }`}
            >
              {copy.all}
            </button>
            {TYPE_CATEGORIES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setCategory(entry.id)}
                aria-pressed={category === entry.id}
                className={`rounded-full border px-2.5 py-1 text-[calc(11.5px*var(--ts))] ${
                  category === entry.id
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-line text-fg-muted hover:text-fg"
                }`}
              >
                {entry[locale]}
              </button>
            ))}
            <label className="relative ml-auto">
              <Search
                size={12}
                className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-fg-faint"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={copy.search}
                aria-label={copy.searchLabel}
                className="h-8 w-[220px] max-w-full rounded-lg border border-line bg-surface-2 pl-7 pr-2 text-[calc(11.5px*var(--ts))] outline-none placeholder:text-fg-faint focus:border-accent/50"
              />
            </label>
          </div>

          <div className="ts-grid px-3.5 pb-3.5">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ts-card"
                aria-pressed={item.id === face.id}
                onClick={() => selectFace(item)}
              >
                <div
                  className="ts-card__specimen"
                  style={{ fontFamily: stack(item), fontWeight: defaultWeight(item) }}
                >
                  Aa
                  <small style={{ textTransform: "none" }}>
                    {copy.sampleHeadline}
                  </small>
                </div>
                <div className="ts-card__meta">
                  <strong>{item.name}</strong>
                  <span>{categoryLabel(item.category)}</span>
                </div>
                <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">
                  {locale === "en" ? item.noteEn : item.notePt}
                </p>
                <span className="font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                  {copy.specs(item)}
                </span>
              </button>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="px-3.5 pb-3.5">
              <div className="ts-empty">
                <p>{copy.empty}</p>
                <button
                  type="button"
                  className="mt-2 text-[calc(12px*var(--ts))] text-accent hover:underline"
                  onClick={() => {
                    setCategory("all");
                    setQuery("");
                  }}
                >
                  {copy.clear}
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="ts-panel mt-3 p-3.5" aria-labelledby="ts-pairs-title">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="ts-pairs-title" className="kicker">
              {copy.pairs}
            </h2>
            <p className="max-w-[52ch] text-[calc(11px*var(--ts))] text-fg-faint">{copy.pairsHint}</p>
          </div>
          <div className="ts-pairs">
            {PAIRINGS.map((pair) => {
              const heading = TYPEFACE_BY_ID.get(pair.heading);
              const body = TYPEFACE_BY_ID.get(pair.body);
              if (!heading || !body) return null;
              return (
                <button
                  key={`${pair.heading}-${pair.body}`}
                  type="button"
                  className="ts-pair"
                  onClick={() => {
                    selectFace(heading);
                    setCompareId(body.id);
                    setCompare(true);
                  }}
                >
                  <div
                    className="ts-pair__heading"
                    style={{ fontFamily: stack(heading), fontWeight: defaultWeight(heading) }}
                  >
                    {heading.name}
                  </div>
                  <div className="ts-pair__body" style={{ fontFamily: stack(body) }}>
                    {body.name} — {copy.pairUse}
                  </div>
                  <p>{locale === "en" ? pair.rationaleEn : pair.rationalePt}</p>
                  <span>
                    {copy.heading}: {heading.name} · {copy.body}: {body.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="ts-controls" aria-labelledby="ts-controls-title">
        <div className="ts-controls__head">
          <strong id="ts-controls-title">
            {copy.controls} · {face.name}
          </strong>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 text-[calc(11.5px*var(--ts))] text-fg-muted hover:text-fg"
          >
            <RotateCcw size={11} /> {copy.reset}
          </button>
        </div>

        <div className="ts-controls__body">
          <label className="ts-field">
            <span>{copy.answer}</span>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={copy.answerPlaceholder}
              rows={3}
            />
          </label>

          <label className="ts-field">
            <span className="ts-field__row">
              {copy.size} <output>{size}px</output>
            </span>
            <input
              type="range"
              min={16}
              max={160}
              step={1}
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
            />
          </label>

          <label className="ts-field">
            <span className="ts-field__row">
              {copy.weight} <output>{weight}</output>
            </span>
            <input
              type="range"
              min={face.weight.min}
              max={face.weight.max}
              step={10}
              value={weight}
              onChange={(event) => setWeight(Number(event.target.value))}
            />
          </label>

          <label className="ts-field">
            <span className="ts-field__row">
              {copy.tracking} <output>{tracking.toFixed(3)}em</output>
            </span>
            <input
              type="range"
              min={-0.06}
              max={0.3}
              step={0.005}
              value={tracking}
              onChange={(event) => setTracking(Number(event.target.value))}
            />
          </label>

          <label className="ts-field">
            <span className="ts-field__row">
              {copy.leading} <output>{leading.toFixed(2)}</output>
            </span>
            <input
              type="range"
              min={0.9}
              max={2.2}
              step={0.01}
              value={leading}
              onChange={(event) => setLeading(Number(event.target.value))}
            />
          </label>

          <div className="ts-field">
            <span>{copy.align}</span>
            <div className="ts-segment" role="group" aria-label={copy.align}>
              {([
                ["left", copy.alignLeft],
                ["center", copy.alignCenter],
                ["right", copy.alignRight],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={align === value}
                  onClick={() => setAlign(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="ts-colors">
            <label>
              <input
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
                aria-label={copy.textColor}
              />
              {copy.textColor}
            </label>
            <label>
              <input
                type="color"
                value={bg}
                onChange={(event) => setBg(event.target.value)}
                aria-label={copy.bgColor}
              />
              {copy.bgColor}
            </label>
          </div>

          <button
            type="button"
            aria-pressed={italic}
            disabled={!face.files.italic}
            onClick={() => setItalic((value) => !value)}
            className="ts-segment"
            title={face.files.italic ? copy.italic : copy.italicUnavailable}
          >
            <span
              className={`min-h-[26px] rounded-[5px] px-2 text-[calc(11px*var(--ts))] leading-6 ${
                italic ? "bg-accent/15 text-accent" : "text-fg-muted"
              } ${face.files.italic ? "" : "opacity-45"}`}
            >
              {copy.italic}
            </span>
          </button>

          <div className="ts-field">
            <span>{copy.axes}</span>
            {face.axes.length === 0 && (
              <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">{copy.noAxes}</p>
            )}
            {face.axes.map((axis) => (
              <label key={axis.tag} className="ts-field">
                <span className="ts-field__row">
                  {axis.label} <output>{axes[axis.tag] ?? axis.value}</output>
                </span>
                <input
                  type="range"
                  min={axis.min}
                  max={axis.max}
                  step={axis.tag === "WONK" ? 1 : 1}
                  value={axes[axis.tag] ?? axis.value}
                  onChange={(event) =>
                    setAxes((current) => ({ ...current, [axis.tag]: Number(event.target.value) }))
                  }
                />
              </label>
            ))}
          </div>

          <label className="ts-field">
            <span className="ts-field__row">
              <span className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={compare}
                  onChange={(event) => setCompare(event.target.checked)}
                  className="accent-[var(--accent)]"
                />
                {copy.compare}
              </span>
            </span>
            <span className="mt-1">{copy.compareWith}</span>
            <select
              value={compareId}
              onChange={(event) => setCompareId(event.target.value)}
              aria-label={copy.compareWith}
            >
              {TYPEFACES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-lg border border-line bg-surface-2 p-2.5 text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-faint">
            <a
              href={face.familyUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="text-accent hover:underline"
            >
              {copy.source} ↗
            </a>
            <span className="mx-1.5">·</span>
            <a
              href={face.licenseUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="text-accent hover:underline"
            >
              {copy.license}
            </a>
            <div className="mt-1 font-mono">{face.fontsource}</div>
          </div>
        </div>

        <div className="ts-controls__foot">
          <CopyButton value={css} label={copy.copyCss} />
          <CopyButton value={prompt} label={copy.copyPrompt} />
          <button
            type="button"
            onClick={() => {
              const blob = new Blob([css], { type: "text/css" });
              const url = URL.createObjectURL(blob);
              const anchor = document.createElement("a");
              anchor.href = url;
              anchor.download = `devdocx-${face.id}.css`;
              anchor.click();
              URL.revokeObjectURL(url);
              announce(copy.css);
            }}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[calc(11.5px*var(--ts))] text-fg-muted hover:text-fg"
          >
            {copied === copy.css ? <Check size={12} /> : <Sparkles size={12} />} CSS
          </button>
        </div>

        <div className="ts-export" tabIndex={0} aria-label={copy.css}>
{`${buildFontCss(face, settings)}`}
        </div>

        <p className="ts-notice m-3">
          <Check size={13} className="mt-0.5 shrink-0 text-accent" />
          <span>{copy.licenceNote}</span>
        </p>
      </aside>
    </div>
  );
}
