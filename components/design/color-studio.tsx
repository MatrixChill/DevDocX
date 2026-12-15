"use client";

import { useEffect, useMemo, useState } from "react";
import { saveStudioSelection } from "@/lib/studio-selections";
import type { CSSProperties } from "react";
import { Check, Copy, Moon, Plus, RotateCcw, Save, Sun, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { SavedButton } from "@/components/saved-button";
import { useI18n } from "@/lib/i18n";
import type { SavedRef } from "@/lib/saved";
import { COMPONENT_BY_ID } from "@/lib/components";
import { STYLE_BY_ID } from "@/lib/styles";
import { TYPEFACE_BY_ID } from "@/lib/typefaces";
import {
  GRADIENT_PRESETS,
  PALETTES,
  PALETTE_BY_ID,
  TOKEN_LABELS,
  TOKEN_ORDER,
  buildGradientCss,
  buildPaletteCss,
  buildPalettePrompt,
  contrastRatio,
  formatColor,
  pairContrast,
  readPalettePresets,
  savePalettePreset,
  deletePalettePreset,
  type GradientSpec,
  type GradientType,
  type Palette,
  type PaletteMode,
  type PaletteTokens,
  type SavedPalettePreset,
} from "@/lib/palettes";

type View = "dashboard" | "landing" | "cards" | "mobile" | "ai" | "terminal" | "glass";
type ColorFormat = "hex" | "rgb" | "hsl" | "oklch";

const VIEWS: { id: View; pt: string; en: string }[] = [
  { id: "dashboard", pt: "Dashboard", en: "Dashboard" },
  { id: "landing", pt: "Landing page", en: "Landing page" },
  { id: "cards", pt: "Cartões e botões", en: "Cards and buttons" },
  { id: "mobile", pt: "Aplicação mobile", en: "Mobile app" },
  { id: "ai", pt: "Interface de IA", en: "AI interface" },
  { id: "terminal", pt: "Terminal", en: "Terminal" },
  { id: "glass", pt: "Liquid Glass", en: "Liquid Glass" },
];

const COPY = {
  pt: {
    kicker: "Color & Gradient Studio",
    applied: "Aplicada a uma interface",
    palettes: "paletas",
    dark: "Escuro",
    light: "Claro",
    compare: "Comparar temas",
    view: "Interface de demonstração",
    edits: "Cores editáveis",
    copyHint: "Clica numa amostra para copiar o valor no formato ativo.",
    format: "Formato",
    gradient: "Gradiente",
    gradientType: "Tipo",
    linear: "Linear",
    radial: "Radial",
    conic: "Cónico",
    angle: "Direção",
    stops: "Paragens",
    addStop: "Adicionar paragem",
    removeStop: "Remover paragem",
    gradientPresets: "Gradientes guardados",
    contrast: "Contraste medido",
    pair: "Par",
    ratio: "Rácio",
    level: "Nível",
    passAA: "AA",
    passAAA: "AAA",
    fail: "Falha",
    contrastWarn: (count: number) =>
      `${count} ${count === 1 ? "par editado está" : "pares editados estão"} abaixo de 4,5:1. Corrige as cores antes de exportar.`,
    presets: "Os teus presets",
    presetName: "Nome do preset",
    savePreset: "Guardar preset",
    noPresets: "Ainda não guardaste presets neste browser.",
    load: "Carregar",
    remove: "Eliminar",
    recommended: "Relacionados",
    type: "Tipografia",
    components: "Componentes",
    style: "Estilo",
    export: "Exportação",
    copyCss: "Copiar CSS",
    copyPrompt: "Copiar prompt",
    download: "Descarregar CSS",
    reset: "Repor paleta",
    saved: "Paleta guardada nos favoritos. Adiciona-a a uma coleção em Guardados para a levar para um Creative Board.",
    copied: "Valor copiado.",
    copyFailed: "Não foi possível copiar neste browser.",
    licenseNote:
      "As paletas são originais do DevDocX. Os contrastes são calculados no browser com a fórmula WCAG 2.x; nenhum valor é arredondado para parecer melhor.",
    paletteNote: "Cada cartão aplica a paleta a uma mini-interface, não só a quadrados.",
    themeCompare: "O mesmo conteúdo nos dois temas.",
  },
  en: {
    kicker: "Color & Gradient Studio",
    applied: "Applied to an interface",
    palettes: "palettes",
    dark: "Dark",
    light: "Light",
    compare: "Compare themes",
    view: "Demo interface",
    edits: "Editable colours",
    copyHint: "Click a swatch to copy the value in the active format.",
    format: "Format",
    gradient: "Gradient",
    gradientType: "Type",
    linear: "Linear",
    radial: "Radial",
    conic: "Conic",
    angle: "Direction",
    stops: "Stops",
    addStop: "Add stop",
    removeStop: "Remove stop",
    gradientPresets: "Saved gradients",
    contrast: "Measured contrast",
    pair: "Pair",
    ratio: "Ratio",
    level: "Level",
    passAA: "AA",
    passAAA: "AAA",
    fail: "Fail",
    contrastWarn: (count: number) =>
      `${count} edited ${count === 1 ? "pair is" : "pairs are"} below 4.5:1. Fix the colours before exporting.`,
    presets: "Your presets",
    presetName: "Preset name",
    savePreset: "Save preset",
    noPresets: "No presets saved in this browser yet.",
    load: "Load",
    remove: "Delete",
    recommended: "Related",
    type: "Typography",
    components: "Components",
    style: "Style",
    export: "Export",
    copyCss: "Copy CSS",
    copyPrompt: "Copy prompt",
    download: "Download CSS",
    reset: "Reset palette",
    saved: "Palette saved to favourites. Add it to a collection in Saved to take it into a Creative Board.",
    copied: "Value copied.",
    copyFailed: "This browser could not copy the value.",
    licenseNote:
      "The palettes are original to DevDocX. Contrast is calculated in the browser with the WCAG 2.x formula; no value is rounded to look better.",
    paletteNote: "Each card applies the palette to a mini interface, not only to squares.",
    themeCompare: "The same content in both themes.",
  },
} as const;

function tokenStyle(tokens: PaletteTokens): CSSProperties {
  return {
    "--color-bg": tokens.bg,
    "--color-surface": tokens.surface,
    "--color-surface2": tokens.surface2,
    "--color-text": tokens.text,
    "--color-muted": tokens.muted,
    "--color-accent": tokens.accent,
    "--color-accentInk": tokens.accentInk,
    "--color-second": tokens.second,
    "--color-line": tokens.line,
  } as CSSProperties;
}

function AppliedPreview({
  tokens,
  view,
  locale,
}: {
  tokens: PaletteTokens;
  view: View;
  locale: "pt" | "en";
}) {
  return (
    <div className="cs-applied" style={tokenStyle(tokens)}>
      {view === "dashboard" && (
        <div className="cs-dash">
          <aside className="cs-dash__side">
            <div className="cs-dash__brand">
              <i>DX</i> DevDocX
            </div>
            <span aria-current="page">{locale === "en" ? "Overview" : "Visão geral"}</span>
            <span>{locale === "en" ? "Projects" : "Projetos"}</span>
            <span>{locale === "en" ? "Type" : "Tipografia"}</span>
            <span>{locale === "en" ? "Materials" : "Materiais"}</span>
          </aside>
          <div className="cs-dash__main">
            <div className="cs-kpis">
              <div className="cs-kpi">
                <span>{locale === "en" ? "Saved" : "Guardados"}</span>
                <strong>1 254</strong>
                <em>{locale === "en" ? "URLs" : "URLs"}</em>
              </div>
              <div className="cs-kpi">
                <span>{locale === "en" ? "Verified" : "Verificados"}</span>
                <strong>904</strong>
                <em>72%</em>
              </div>
              <div className="cs-kpi">
                <span>{locale === "en" ? "Demos" : "Demos"}</span>
                <strong>113</strong>
                <em>{locale === "en" ? "local demos" : "demos locais"}</em>
              </div>
            </div>
            <div className="cs-chart" aria-hidden="true">
              {[38, 54, 46, 71, 62, 84, 58, 76, 90, 68, 96, 82].map((height, index) => (
                <i key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
            <div className="cs-table">
              <div>
                <b>{locale === "en" ? "Item" : "Item"}</b>
                <span>{locale === "en" ? "Status" : "Estado"}</span>
                <em>{locale === "en" ? "Score" : "Nota"}</em>
              </div>
              <div>
                <b>Fraunces + Inter</b>
                <span className="cs-muted">{locale === "en" ? "Saved" : "Guardado"}</span>
                <em>AA</em>
              </div>
              <div>
                <b>{locale === "en" ? "Cobalt Glass" : "Cobalt Glass"}</b>
                <span className="cs-muted">{locale === "en" ? "Draft" : "Rascunho"}</span>
                <em>7.1</em>
              </div>
            </div>
          </div>
        </div>
      )}

      {view === "landing" && (
        <div className="cs-landing">
          <div className="cs-landing__nav">
            <strong>DevDocX</strong>
            <span>
              {locale === "en" ? "Library · Studios · Build" : "Biblioteca · Estúdios · Construir"}
            </span>
          </div>
          <div className="cs-landing__hero">
            <h3>{locale === "en" ? "A visual direction you can verify." : "Uma direção visual que podes verificar."}</h3>
            <p>
              {locale === "en"
                ? "Choose a typeface, a palette, icons and materials. Every value is visible and exportable."
                : "Escolhe uma fonte, uma paleta, ícones e materiais. Cada valor é visível e exportável."}
            </p>
            <div className="cs-buttons">
              <span className="cs-btn cs-btn--primary">{locale === "en" ? "Open studio" : "Abrir estúdio"}</span>
              <span className="cs-btn cs-btn--secondary">{locale === "en" ? "See palette" : "Ver paleta"}</span>
            </div>
          </div>
          <div className="cs-features">
            <div className="cs-feature">
              <i />
              <strong>{locale === "en" ? "Real files" : "Ficheiros reais"}</strong>
              {locale === "en" ? "Type and colour from actual sources." : "Tipografia e cor de fontes reais."}
            </div>
            <div className="cs-feature">
              <i />
              <strong>{locale === "en" ? "Measured" : "Medido"}</strong>
              {locale === "en" ? "Contrast is computed, not guessed." : "O contraste é calculado, não adivinhado."}
            </div>
            <div className="cs-feature">
              <i />
              <strong>{locale === "en" ? "Portable" : "Portátil"}</strong>
              {locale === "en" ? "CSS tokens and a prompt you can take." : "Tokens CSS e um prompt que podes levar."}
            </div>
          </div>
        </div>
      )}

      {view === "cards" && (
        <div className="cs-cards">
          <div className="cs-card">
            <span className="cs-chip">{locale === "en" ? "Primary" : "Principal"}</span>
            <strong>{locale === "en" ? "Start a board" : "Começar um board"}</strong>
            <p>{locale === "en" ? "Collect a reference, a font and a palette in one place." : "Junta uma referência, uma fonte e uma paleta num só lugar."}</p>
            <div className="cs-buttons">
              <span className="cs-btn cs-btn--primary">{locale === "en" ? "Create" : "Criar"}</span>
              <span className="cs-btn cs-btn--ghost">{locale === "en" ? "Later" : "Depois"}</span>
            </div>
          </div>
          <div className="cs-card">
            <span className="cs-chip">{locale === "en" ? "Secondary" : "Secundário"}</span>
            <strong>{locale === "en" ? "Compare type" : "Comparar fontes"}</strong>
            <p>{locale === "en" ? "Two faces, one paragraph, the same measure." : "Duas famílias, um parágrafo, a mesma medida."}</p>
            <div className="cs-buttons">
              <span className="cs-btn cs-btn--secondary">{locale === "en" ? "Compare" : "Comparar"}</span>
            </div>
          </div>
          <div className="cs-card">
            <span className="cs-chip">{locale === "en" ? "Disabled" : "Desativado"}</span>
            <strong>{locale === "en" ? "Export locked" : "Exportação bloqueada"}</strong>
            <p>{locale === "en" ? "A disabled state keeps its contrast and a visible label." : "Um estado desativado mantém contraste e rótulo visível."}</p>
            <div className="cs-buttons">
              <span className="cs-btn cs-btn--secondary" style={{ opacity: 0.5 }}>{locale === "en" ? "Export" : "Exportar"}</span>
            </div>
          </div>
        </div>
      )}

      {view === "mobile" && (
        <div className="cs-mobile">
          <div className="cs-mobile__top">
            <span>{locale === "en" ? "Studio" : "Estúdio"}</span>
            <i>DX</i>
          </div>
          <div className="cs-mobile__list">
            <div className="cs-mobile__row">
              <i /> {locale === "en" ? "Typefaces" : "Tipografia"}
              <span>12</span>
            </div>
            <div className="cs-mobile__row">
              <i /> {locale === "en" ? "Palettes" : "Paletas"}
              <span>8</span>
            </div>
            <div className="cs-mobile__row">
              <i /> {locale === "en" ? "Icons" : "Ícones"}
              <span>—</span>
            </div>
          </div>
          <div className="cs-mobile__nav">
            <b>{locale === "en" ? "Home" : "Início"}</b>
            <span>{locale === "en" ? "Design" : "Design"}</span>
            <span>{locale === "en" ? "Saved" : "Guardados"}</span>
          </div>
        </div>
      )}

      {view === "ai" && (
        <div className="cs-ai">
          <div className="cs-ai__bubble">
            <span>{locale === "en" ? "Assistant" : "Assistente"}</span>
            {locale === "en"
              ? "I found two typefaces and a palette that match your brief. The contrast passes AA in both themes."
              : "Encontrei duas famílias e uma paleta que correspondem ao teu pedido. O contraste passa AA nos dois temas."}
          </div>
          <div className="cs-ai__bubble cs-ai__bubble--user">
            <span>{locale === "en" ? "You" : "Tu"}</span>
            {locale === "en" ? "Keep it calm, editorial, no neon." : "Mantém calmo, editorial, sem néon."}
          </div>
          <div className="cs-ai__bubble">
            <span>{locale === "en" ? "Assistant" : "Assistente"}</span>
            {locale === "en"
              ? "Try Fraunces for headings and Newsreader for body copy. The copper accent stays on one action per view."
              : "Experimenta Fraunces nos títulos e Newsreader no texto. O acento cobre fica numa ação por ecrã."}
          </div>
          <div className="cs-ai__composer">
            <span>{locale === "en" ? "Ask for a direction…" : "Pede uma direção…"}</span>
            <b>{locale === "en" ? "Send" : "Enviar"}</b>
          </div>
        </div>
      )}

      {view === "terminal" && (
        <div className="cs-terminal">
          <div className="cs-terminal__bar" aria-hidden="true">
            <i /><i /><i />
          </div>
          <div className="cs-terminal__body">
            <p className="dim">$ npm run catalog:verify</p>
            <p className="ok">✓ 1254 links checked</p>
            <p>904 ok · 187 redirect · 140 no response</p>
            <p className="warn">! 4 library indexes returned 404</p>
            <p className="dim">$ node scripts/a11y-audit.mjs</p>
            <p className="ok">✓ 41 routes · 0 critical · 0 serious</p>
            <p className="dim">$ _</p>
          </div>
        </div>
      )}

      {view === "glass" && (
        <div className="cs-glass">
          <div className="cs-glass__panel">
            <strong>Liquid Glass</strong>
            <p>
              {locale === "en"
                ? "The panel keeps the palette behind it. The border is lighter than the surface, as a real material edge."
                : "O painel mantém a paleta atrás de si. A borda é mais clara do que a superfície, como o limite de um material real."}
            </p>
            <div className="cs-buttons">
              <span className="cs-btn cs-btn--primary">{locale === "en" ? "Apply" : "Aplicar"}</span>
              <span className="cs-btn cs-btn--secondary" style={{ background: "rgba(255,255,255,0.14)", color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}>
                {locale === "en" ? "Inspect" : "Inspecionar"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ColorStudio({ initialPaletteId }: { initialPaletteId?: string }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const initial = (initialPaletteId ? PALETTE_BY_ID.get(initialPaletteId) : undefined) ?? PALETTES[0]!;

  const [paletteId, setPaletteId] = useState(initial.id);
  const palette = PALETTE_BY_ID.get(paletteId) ?? initial;
  const [mode, setMode] = useState<PaletteMode>("dark");
  const [themeTokens, setThemeTokens] = useState<Record<PaletteMode, PaletteTokens>>({
    light: { ...initial.light },
    dark: { ...initial.dark },
  });
  const [view, setView] = useState<View>("dashboard");
  const [format, setFormat] = useState<ColorFormat>("hex");
  const [compareThemes, setCompareThemes] = useState(false);
  const [gradient, setGradient] = useState<GradientSpec>(GRADIENT_PRESETS[0]!.spec);
  const [presetName, setPresetName] = useState("");
  const [presets, setPresets] = useState<SavedPalettePreset[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const tokens = themeTokens[mode];

  useEffect(() => {
    // Defer past hydration so the stored presets never disagree with the
    // server-rendered list. Same pattern as the Signature Lab.
    const frame = requestAnimationFrame(() => setPresets(readPalettePresets()));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const tokensFlat: Record<string, string> = {};
    for (const themeName of ["light", "dark"] as const) {
      for (const [token, value] of Object.entries(themeTokens[themeName])) {
        tokensFlat[`${themeName}.${token}`] = value;
      }
    }
    saveStudioSelection(`palette:${palette.id}`, {
      palette: palette.id,
      mode,
      view,
      gradientType: gradient.type,
      gradientAngle: gradient.angle,
      gradientStops: gradient.stops.map((stop) => `${stop.color}@${stop.position}%`).join(","),
      ...tokensFlat,
    });
  }, [palette.id, mode, view, gradient, themeTokens]);

  function selectPalette(next: Palette) {
    setPaletteId(next.id);
    setThemeTokens({ light: { ...next.light }, dark: { ...next.dark } });
    // A palette carries its own gradient direction. This keeps the gradient
    // panel and the selected palette from showing unrelated colours.
    const base = next[mode];
    setGradient({
      type: "linear",
      angle: 135,
      stops: [
        { color: base.bg, position: 0 },
        { color: base.accent, position: 58 },
        { color: base.second, position: 100 },
      ],
    });
    setMessage(null);
  }

  function updateToken(key: keyof PaletteTokens, value: string) {
    setThemeTokens((current) => ({
      ...current,
      [mode]: { ...current[mode], [key]: value },
    }));
  }

  async function copyValue(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(copy.copied);
      window.setTimeout(() => setMessage(null), 1600);
    } catch {
      setMessage(copy.copyFailed);
    }
  }

  const contrasts = useMemo(() => pairContrast(tokens), [tokens]);
  const contrastFailures = contrasts.filter((pair) => (contrastRatio(pair.a, pair.b) ?? 0) < 4.5).length;
  const gradientCss = buildGradientCss(gradient);
  const css = buildPaletteCss(tokens, gradient, mode);
  const prompt = buildPalettePrompt(palette.name, tokens, gradient, mode, locale);
  const headingFace = TYPEFACE_BY_ID.get(palette.typePair[0]);
  const bodyFace = TYPEFACE_BY_ID.get(palette.typePair[1]);
  const style = STYLE_BY_ID.get(palette.style);

  function gradientTypeLabel(type: GradientType) {
    return type === "linear" ? copy.linear : type === "radial" ? copy.radial : copy.conic;
  }

  return (
    <div className="cs-studio">
      <div className="min-w-0">
        <section className="cs-panel" aria-labelledby="cs-applied-title">
          <div className="cs-bar">
            <h2 id="cs-applied-title" className="kicker">
              {copy.applied}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="cs-segment" role="group" aria-label={copy.format}>
                <button
                  type="button"
                  aria-pressed={mode === "dark"}
                  onClick={() => setMode("dark")}
                >
                  <Moon size={11} className="mr-1 inline" />
                  {copy.dark}
                </button>
                <button
                  type="button"
                  aria-pressed={mode === "light"}
                  onClick={() => setMode("light")}
                >
                  <Sun size={11} className="mr-1 inline" />
                  {copy.light}
                </button>
              </span>
              <button
                type="button"
                aria-pressed={compareThemes}
                onClick={() => setCompareThemes((value) => !value)}
                className="rounded-full border border-line px-2.5 py-1 text-[calc(11px*var(--ts))] text-fg-muted hover:text-fg"
              >
                {copy.compare}
              </button>
            </div>
          </div>

          {compareThemes ? (
            <div className="grid gap-px bg-line sm:grid-cols-2">
              {(["light", "dark"] as PaletteMode[]).map((theme) => (
                <div key={theme}>
                  <p className="px-3 pt-2 font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                    {theme === "dark" ? copy.dark : copy.light} · {copy.themeCompare}
                  </p>
                  <AppliedPreview tokens={themeTokens[theme]} view={view} locale={locale} />
                </div>
              ))}
            </div>
          ) : (
            <AppliedPreview tokens={tokens} view={view} locale={locale} />
          )}

          <div className="cs-bar">
            <div className="flex flex-wrap gap-1" role="tablist" aria-label={copy.view}>
              {VIEWS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={view === item.id}
                  onClick={() => setView(item.id)}
                  className={`rounded-md border px-2 py-1 text-[calc(10.5px*var(--ts))] ${
                    view === item.id
                      ? "border-accent/45 bg-accent/10 text-accent"
                      : "border-transparent text-fg-muted hover:text-fg"
                  }`}
                >
                  {item[locale]}
                </button>
              ))}
            </div>
            <SavedButton itemRef={`palette:${palette.id}` as SavedRef} name={palette.name} compact />
          </div>
        </section>

        <section className="cs-panel mt-3 p-3.5" aria-labelledby="cs-palettes-title">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="cs-palettes-title" className="kicker">
              {PALETTES.length} {copy.palettes}
            </h2>
            <p className="text-[calc(11px*var(--ts))] text-fg-faint">{copy.paletteNote}</p>
          </div>
          <div className="cs-gallery mt-2">
            {PALETTES.map((item) => {
              const preview = item[mode];
              return (
                <button
                  key={item.id}
                  type="button"
                  className="cs-palette-card"
                  aria-pressed={item.id === palette.id}
                  onClick={() => selectPalette(item)}
                >
                  <div
                    className="cs-palette-card__preview"
                    style={{ background: preview.bg }}
                    aria-hidden="true"
                  >
                    <div>
                      <i style={{ background: preview.text, width: "70%" }} />
                      <i style={{ background: preview.muted, width: "46%" }} />
                      <i style={{ background: preview.accent, width: "32%" }} />
                    </div>
                    <div style={{ background: preview.surface }}>
                      <i style={{ background: preview.second, width: "58%" }} />
                      <i style={{ background: preview.line, width: "80%" }} />
                    </div>
                  </div>
                  <div className="cs-palette-card__meta">
                    <strong>{item.name}</strong>
                    <span>{item.tags[0]}</span>
                  </div>
                  <p className="text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-muted">
                    {locale === "en" ? item.noteEn : item.notePt}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="cs-panel mt-3 p-3.5" aria-labelledby="cs-gradient-title">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="cs-gradient-title" className="kicker">
              {copy.gradient}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {GRADIENT_PRESETS.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="rounded-full border border-line px-2 py-1 text-[calc(10.5px*var(--ts))] text-fg-muted hover:text-fg"
                  onClick={() => setGradient(entry.spec)}
                >
                  {entry.name}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2 grid gap-3 md:grid-cols-[1fr_300px]">
            <div
              className="cs-gradient-preview"
              style={{ background: gradientCss }}
            >
              <div>
                <strong>{palette.name}</strong>
                <span>
                  {gradientTypeLabel(gradient.type)} · {Math.round(gradient.angle)}°
                </span>
              </div>
            </div>
            <div className="grid content-start gap-2">
              <div className="cs-field">
                <span>{copy.gradientType}</span>
                <div className="cs-segment" role="group" aria-label={copy.gradientType}>
                  {(["linear", "radial", "conic"] as GradientType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={gradient.type === type}
                      onClick={() => setGradient((current) => ({ ...current, type }))}
                    >
                      {gradientTypeLabel(type)}
                    </button>
                  ))}
                </div>
              </div>
              <label className="cs-field">
                <span className="flex items-center justify-between">
                  {copy.angle} <output>{Math.round(gradient.angle)}°</output>
                </span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={1}
                  value={gradient.angle}
                  onChange={(event) =>
                    setGradient((current) => ({ ...current, angle: Number(event.target.value) }))
                  }
                />
              </label>
              <div className="cs-field">
                <span>{copy.stops}</span>
                {gradient.stops.map((stop, index) => (
                  <div key={index} className="grid grid-cols-[32px_1fr_52px] items-center gap-1.5">
                    <input
                      type="color"
                      value={stop.color}
                      aria-label={`${copy.stops} ${index + 1}`}
                      onChange={(event) =>
                        setGradient((current) => ({
                          ...current,
                          stops: current.stops.map((entry, position) =>
                            position === index ? { ...entry, color: event.target.value } : entry,
                          ),
                        }))
                      }
                      className="h-7 w-8 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={stop.position}
                      aria-label={`${copy.stops} ${index + 1} %`}
                      onChange={(event) =>
                        setGradient((current) => ({
                          ...current,
                          stops: current.stops.map((entry, position) =>
                            position === index
                              ? { ...entry, position: Number(event.target.value) }
                              : entry,
                          ),
                        }))
                      }
                      className="h-5 w-full accent-[var(--accent)]"
                    />
                    <output className="text-right font-mono text-[calc(10px*var(--ts))]">
                      {Math.round(stop.position)}%
                    </output>
                  </div>
                ))}
                <div className="mt-1 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-[calc(10.5px*var(--ts))] text-accent hover:underline"
                    onClick={() =>
                      setGradient((current) =>
                        current.stops.length >= 4
                          ? current
                          : {
                              ...current,
                              stops: [
                                ...current.stops,
                                { color: tokens.second, position: 100 },
                              ],
                            },
                      )
                    }
                  >
                    <Plus size={11} /> {copy.addStop}
                  </button>
                  {gradient.stops.length > 2 && (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-[calc(10.5px*var(--ts))] text-fg-muted hover:text-fg"
                      onClick={() =>
                        setGradient((current) => ({
                          ...current,
                          stops: current.stops.slice(0, -1),
                        }))
                      }
                    >
                      <Trash2 size={11} /> {copy.removeStop}
                    </button>
                  )}
                </div>
              </div>
              <div className="rounded-md border border-line bg-surface-2 px-2 py-1.5 font-mono text-[calc(9.5px*var(--ts))] leading-relaxed text-fg-muted">
                {gradientCss}
              </div>
            </div>
          </div>
        </section>
      </div>

      <aside className="cs-controls" aria-labelledby="cs-controls-title">
        <div className="cs-controls__head">
          <strong id="cs-controls-title">
            {palette.name} · {mode === "dark" ? copy.dark : copy.light}
          </strong>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-fg-muted hover:text-fg"
            onClick={() => selectPalette(palette)}
          >
            <RotateCcw size={11} /> {copy.reset}
          </button>
        </div>

        <div className="cs-controls__body">
          <div className="cs-field">
            <span className="flex items-center justify-between gap-2">
              {copy.format}
              <span className="cs-segment" role="group" aria-label={copy.format}>
                {(["hex", "rgb", "hsl", "oklch"] as ColorFormat[]).map((entry) => (
                  <button
                    key={entry}
                    type="button"
                    aria-pressed={format === entry}
                    onClick={() => setFormat(entry)}
                    className="uppercase"
                  >
                    {entry}
                  </button>
                ))}
              </span>
            </span>
            <p className="text-[calc(10.5px*var(--ts))] text-fg-faint">{copy.copyHint}</p>
          </div>

          <div className="cs-swatches">
            {TOKEN_ORDER.map((key) => (
              <div key={key} className="cs-swatch">
                <span
                  className="cs-swatch__chip"
                  style={{ background: tokens[key] }}
                  aria-hidden="true"
                />
                <div className="cs-swatch__row">
                  <input
                    type="color"
                    value={tokens[key]}
                    aria-label={`${TOKEN_LABELS[key][locale]} ${formatColor(tokens[key], "hex")}`}
                    onChange={(event) => updateToken(key, event.target.value)}
                  />
                  <span className="min-w-0">{TOKEN_LABELS[key][locale]}</span>
                </div>
                <button
                  type="button"
                  className="flex min-w-0 items-center gap-1 rounded border border-line px-1.5 py-0.5 text-left"
                  onClick={() => copyValue(formatColor(tokens[key], format))}
                  title={copy.copyHint}
                >
                  <Copy size={10} className="shrink-0 text-fg-faint" />
                  <code>{formatColor(tokens[key], format)}</code>
                </button>
              </div>
            ))}
          </div>

          {message && (
            <p aria-live="polite" className="text-[calc(10.5px*var(--ts))] text-accent">
              {message}
            </p>
          )}

          <div>
            <p className="mb-1 text-[calc(11px*var(--ts))] text-fg-muted">{copy.contrast}</p>
            <table className="cs-contrast">
              <thead>
                <tr>
                  <th scope="col">{copy.pair}</th>
                  <th scope="col">{copy.ratio}</th>
                  <th scope="col">{copy.level}</th>
                </tr>
              </thead>
              <tbody>
                {contrasts.map((pair) => {
                  const ratio = contrastRatio(pair.a, pair.b);
                  const label =
                    ratio >= 7
                      ? copy.passAAA
                      : ratio >= 4.5
                        ? copy.passAA
                        : copy.fail;
                  return (
                    <tr key={pair.key}>
                      <td>
                        <span
                          className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm border border-line"
                          style={{ background: pair.a }}
                        />
                        {pair.key}
                      </td>
                      <td>{ratio.toFixed(2)}:1</td>
                      <td className={ratio >= 4.5 ? "cs-pass" : "cs-fail"}>{label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {contrastFailures > 0 && (
              <p role="alert" className="cs-contrast-warning">
                {copy.contrastWarn(contrastFailures)}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-line bg-surface-2 p-2.5 text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-faint">
            <p className="text-fg-muted">{copy.recommended}</p>
            <p className="mt-1">
              {copy.type}:{" "}
              <span className="text-fg">
                {headingFace?.name} + {bodyFace?.name}
              </span>
            </p>
            <p>
              {copy.components}:{" "}
              <span className="text-fg">
                {palette.components
                  .map((id) => COMPONENT_BY_ID.get(id)?.name ?? id)
                  .join(", ")}
              </span>
            </p>
            <p>
              {copy.style}: <span className="text-fg">{style?.name ?? palette.style}</span>
            </p>
          </div>

          <div className="cs-field">
            <span>{copy.presets}</span>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={presetName}
                maxLength={60}
                placeholder={copy.presetName}
                aria-label={copy.presetName}
                onChange={(event) => setPresetName(event.target.value)}
              />
              <button
                type="button"
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line px-2 text-[calc(11px*var(--ts))] text-fg-muted hover:text-fg"
                onClick={() => {
                  const name = presetName.trim() || `${palette.name} ${mode}`;
                  const preset: SavedPalettePreset = {
                    id: `p-${Date.now().toString(36)}`,
                    name,
                    mode,
                    tokens,
                    gradient,
                    createdAt: new Date().toISOString(),
                  };
                  setPresets(savePalettePreset(preset));
                  setPresetName("");
                }}
              >
                <Save size={11} /> {copy.savePreset}
              </button>
            </div>
            {presets.length === 0 && (
              <p className="text-[calc(10.5px*var(--ts))] text-fg-faint">{copy.noPresets}</p>
            )}
            {presets.map((preset) => (
              <div key={preset.id} className="cs-preset">
                <span>{preset.name}</span>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    className="text-[calc(10px*var(--ts))] text-accent hover:underline"
                    onClick={() => {
                      setMode(preset.mode);
                      setThemeTokens((current) => ({ ...current, [preset.mode]: preset.tokens }));
                      setGradient(preset.gradient);
                    }}
                  >
                    {copy.load}
                  </button>
                  <button
                    type="button"
                    className="text-[calc(10px*var(--ts))] text-fg-muted hover:text-fg"
                    onClick={() => setPresets(deletePalettePreset(preset.id))}
                  >
                    {copy.remove}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cs-controls__foot">
          <CopyButton value={css} label={copy.copyCss} />
          <CopyButton value={prompt} label={copy.copyPrompt} />
          <button
            type="button"
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[calc(11px*var(--ts))] text-fg-muted hover:text-fg"
            onClick={() => {
              const blob = new Blob([css], { type: "text/css" });
              const url = URL.createObjectURL(blob);
              const anchor = document.createElement("a");
              anchor.href = url;
              anchor.download = `devdocx-${palette.id}-${mode}.css`;
              anchor.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Check size={12} /> {copy.download}
          </button>
        </div>

        <div className="cs-export" tabIndex={0} aria-label={copy.export}>
{css}
        </div>

        <p className="m-3 text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-faint">
          {copy.licenseNote} {copy.saved}
        </p>
      </aside>
    </div>
  );
}
