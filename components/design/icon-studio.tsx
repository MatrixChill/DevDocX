"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Check, ChevronLeft, ChevronRight, Copy, RotateCcw, Search, X } from "lucide-react";
import { SavedButton } from "@/components/saved-button";
import { useI18n } from "@/lib/i18n";
import type { SavedRef } from "@/lib/saved";
import {
  ICON_CATEGORIES,
  ICON_CATEGORY_BY_ID,
  ICON_SETS,
  ICON_SET_BY_ID,
  iconNameLabel,
  iconRef,
  type IconCategoryId,
  type IconSetId,
} from "@/lib/icon-sets";
import type { IconEntry } from "@/lib/icons";
import { saveStudioSelection } from "@/lib/studio-selections";

type IconData = {
  body: string;
  viewBox: string;
  stroke: boolean;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  setName: string;
};

type Background = "none" | "surface" | "dark" | "light" | "accent";

const BACKGROUNDS: Record<Background, string> = {
  none: "transparent",
  surface: "var(--surface)",
  dark: "#08120c",
  light: "#f2f7f2",
  accent: "var(--accent)",
};

const COPY = {
  pt: {
    search: "Procurar nome, sinónimo ou finalidade…",
    searchLabel: "Procurar ícones",
    searchAction: "Procurar",
    set: "Conjunto",
    category: "Categoria",
    all: "Todos",
    results: (count: number, total: number) =>
      `${count.toLocaleString("pt-PT")} de ${total.toLocaleString("pt-PT")} ícones`,
    empty: "Nenhum ícone com estes filtros.",
    clear: "Limpar filtros",
    gallery: "Galeria de ícones",
    page: "Página",
    of: "de",
    previous: "Página anterior",
    next: "Página seguinte",
    preview: "Pré-visualização",
    controls: "Controlos",
    selected: "Ícone selecionado",
    size: "Tamanho",
    color: "Cor",
    stroke: "Espessura",
    strokeHint: "Este ícone usa traço. O valor muda o desenho.",
    strokeUnsupported: "Este ícone é preenchido: a espessura não se aplica.",
    rotation: "Rotação",
    background: "Fundo",
    backgrounds: { none: "Nenhum", surface: "Superfície", dark: "Escuro", light: "Claro", accent: "Acento" },
    reset: "Repor",
    copySvg: "Copiar SVG",
    copyReact: "Copiar React",
    copyPrompt: "Copiar prompt",
    copied: "Copiado",
    compare: "Comparar",
    compareAdd: "Adicionar à comparação",
    compareRemove: "Remover da comparação",
    compareTitle: "Comparação de ícones semelhantes",
    compareHint: "Até três ícones com os mesmos controlos.",
    compareEmpty: "Marca ícones na galeria para os comparar.",
    sameName: "O mesmo símbolo noutros conjuntos",
    related: "Na mesma categoria",
    applied: "Em interfaces reais",
    appliedHint: "O mesmo ícone, no tamanho e na cor escolhidos, dentro de peças reais de interface.",
    toolbar: "Barra de ferramentas",
    sidebar: "Navegação lateral",
    button: "Botão principal",
    status: "Estado",
    input: "Campo com ícone",
    licence: "Licença",
    source: "Conjunto original",
    save: "Guardar",
    contrast: "Contraste com o fundo",
    contrastLow: "Abaixo de 3:1 para um elemento de interface. Muda a cor ou o fundo.",
    prompt: "Prompt de implementação",
    decorative: "Decorativo",
    decorativeHint: "Marca o SVG como aria-hidden quando o texto ao lado já diz a ação.",
    brandNote:
      "Este é um ícone de marca. A licença do ficheiro não concede direitos sobre a marca; segue as regras do titular.",
    share: "Partilhar",
    settings: "Definições",
    dashboard: "Painel",
    sync: "Sincronizado",
    importLabel: "Importar projeto",
    noData: "A carregar ícone…",
  },
  en: {
    search: "Search name, synonym or purpose…",
    searchLabel: "Search icons",
    searchAction: "Search",
    set: "Set",
    category: "Category",
    all: "All",
    results: (count: number, total: number) => `${count.toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")} icons`,
    empty: "No icon matches these filters.",
    clear: "Clear filters",
    gallery: "Icon gallery",
    page: "Page",
    of: "of",
    previous: "Previous page",
    next: "Next page",
    preview: "Preview",
    controls: "Controls",
    selected: "Selected icon",
    size: "Size",
    color: "Colour",
    stroke: "Stroke",
    strokeHint: "This icon uses a stroke. The value changes the drawing.",
    strokeUnsupported: "This icon is filled: stroke width does not apply.",
    rotation: "Rotation",
    background: "Background",
    backgrounds: { none: "None", surface: "Surface", dark: "Dark", light: "Light", accent: "Accent" },
    reset: "Reset",
    copySvg: "Copy SVG",
    copyReact: "Copy React",
    copyPrompt: "Copy prompt",
    copied: "Copied",
    compare: "Compare",
    compareAdd: "Add to comparison",
    compareRemove: "Remove from comparison",
    compareTitle: "Comparison of similar icons",
    compareHint: "Up to three icons with the same controls.",
    compareEmpty: "Mark icons in the gallery to compare them.",
    sameName: "The same symbol in other sets",
    related: "In the same category",
    applied: "In real interfaces",
    appliedHint: "The same icon, at the chosen size and colour, inside real interface pieces.",
    toolbar: "Toolbar",
    sidebar: "Side navigation",
    button: "Primary button",
    status: "Status",
    input: "Input with icon",
    licence: "Licence",
    source: "Original set",
    save: "Save",
    contrast: "Contrast with the background",
    contrastLow: "Below 3:1 for a user-interface element. Change the colour or the background.",
    prompt: "Implementation prompt",
    decorative: "Decorative",
    decorativeHint: "Mark the SVG as aria-hidden when the adjacent text already names the action.",
    brandNote:
      "This is a brand icon. The file licence grants no rights over the mark; follow the owner's rules.",
    share: "Share",
    settings: "Settings",
    dashboard: "Dashboard",
    sync: "Synced",
    importLabel: "Import project",
    noData: "Loading icon…",
  },
} as const;

const iconCache = new Map<string, IconData>();
const iconPending = new Map<string, Promise<IconData>>();

function loadIcon(set: string, name: string): Promise<IconData> {
  const key = `${set}:${name}`;
  const cached = iconCache.get(key);
  if (cached) return Promise.resolve(cached);
  const pending = iconPending.get(key);
  if (pending) return pending;
  const request = fetch(`/api/icons?set=${encodeURIComponent(set)}&name=${encodeURIComponent(name)}`)
    .then(async (response) => {
      if (!response.ok) throw new Error("Icon unavailable");
      const data = (await response.json()) as IconData;
      iconCache.set(key, data);
      return data;
    })
    .finally(() => iconPending.delete(key));
  iconPending.set(key, request);
  return request;
}

function useIconData(set: string, name: string, enabled = true) {
  const key = `${set}:${name}`;
  const [state, setState] = useState<{ key: string; data: IconData | null; failed: boolean }>(() => ({
    key,
    data: iconCache.get(key) ?? null,
    failed: false,
  }));
  const current = state.key === key ? state : { key, data: iconCache.get(key) ?? null, failed: false };

  useEffect(() => {
    let alive = true;
    if (!enabled) return;
    loadIcon(set, name)
      .then((next) => {
        if (alive) setState({ key, data: next, failed: false });
      })
      .catch(() => {
        if (alive) setState({ key, data: null, failed: true });
      });
    return () => {
      alive = false;
    };
  }, [key, set, name, enabled]);

  return { data: current.data, failed: current.failed };
}

function Glyph({
  data,
  size,
  color,
  stroke,
  rotation,
  label,
  decorative = true,
  style,
}: {
  data: IconData | null;
  size: number;
  color: string;
  stroke: number;
  rotation: number;
  label: string;
  decorative?: boolean;
  style?: CSSProperties;
}) {
  if (!data) {
    return <span className="ics-glyph-empty" style={{ width: size, height: size }} aria-hidden="true" />;
  }
  return (
    <svg
      viewBox={data.viewBox}
      width={size}
      height={size}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : label}
      fill="currentColor"
      color={color}
      strokeWidth={data.stroke ? stroke : undefined}
      style={{ ...style, color, transform: rotation ? `rotate(${rotation}deg)` : undefined, flexShrink: 0 }}
      dangerouslySetInnerHTML={{ __html: data.body }}
    />
  );
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(clean)) return null;
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  return [0, 2, 4].map((index) => parseInt(full.slice(index, index + 2), 16)) as [number, number, number];
}

function luminance([r, g, b]: [number, number, number]) {
  const channel = (value: number) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(a: string, b: string) {
  const first = hexToRgb(a);
  const second = hexToRgb(b);
  if (!first || !second) return null;
  const l1 = luminance(first);
  const l2 = luminance(second);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function buildSvg(data: IconData, size: number, color: string, stroke: number, rotation: number) {
  const rotate = rotation ? ` style="transform: rotate(${rotation}deg); transform-origin: 50% 50%"` : "";
  const strokeWidth = data.stroke ? ` stroke-width="${stroke}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${data.viewBox}" fill="${color}" color="${color}"${strokeWidth}${rotate}>${data.body}</svg>`;
}

function buildReact(data: IconData, name: string, size: number, color: string, stroke: number, rotation: number) {
  const component = `Icon${name.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("")}`;
  const lines = [
    `export function ${component}(props: React.SVGProps<SVGSVGElement>) {`,
    "  return (",
    "    <svg",
    '      xmlns="http://www.w3.org/2000/svg"',
    `      width={${size}}`,
    `      height={${size}}`,
    `      viewBox="${data.viewBox}"`,
    `      fill="${color}"`,
    `      color="${color}"`,
  ];
  if (data.stroke) lines.push(`      strokeWidth={${stroke}}`);
  if (rotation) lines.push(`      style={{ transform: "rotate(${rotation}deg)" }}`);
  lines.push(
    "      {...props}",
    `      dangerouslySetInnerHTML={{ __html: ${JSON.stringify(data.body)} }}`,
    "    />",
    "  );",
    "}",
  );
  return lines.join("\n");
}

function IconCard({
  item,
  active,
  compared,
  onSelect,
  onCompare,
  color,
  stroke,
  rotation,
  setLabel,
  compareLabel,
}: {
  item: IconEntry;
  active: boolean;
  compared: boolean;
  onSelect: () => void;
  onCompare: () => void;
  color: string;
  stroke: number;
  rotation: number;
  setLabel: string;
  compareLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const { data } = useIconData(item.set, item.name, visible);

  useEffect(() => {
    const element = ref.current;
    if (!element || visible) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} className={`ics-card ${active ? "is-active" : ""}`}>
      <button type="button" className="ics-card__main" aria-pressed={active} onClick={onSelect}>
        <span className="ics-card__icon">
          <Glyph data={data} size={26} color={color} stroke={stroke} rotation={rotation} label={item.label} />
        </span>
        <span className="ics-card__name" title={`${item.label} · ${setLabel}`}>
          {item.label}
        </span>
        <span className="ics-card__set">{setLabel}</span>
      </button>
      <button
        type="button"
        className={`ics-card__compare ${compared ? "is-on" : ""}`}
        aria-pressed={compared}
        aria-label={`${compareLabel}: ${item.label}`}
        onClick={onCompare}
      >
        {compared ? <Check size={10} /> : "+"}
      </button>
    </div>
  );
}

export function IconStudio({
  results,
  total,
  page,
  pages,
  q,
  set,
  category,
  initial,
  alternatives,
}: {
  results: IconEntry[];
  total: number;
  page: number;
  pages: number;
  q: string;
  set: string;
  category: string;
  initial?: IconEntry;
  alternatives: Record<string, IconEntry[]>;
}) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const router = useRouter();

  const [selected, setSelected] = useState<IconEntry | undefined>(initial ?? results[0]);
  const [size, setSize] = useState(72);
  const [color, setColor] = useState("#d9ffe8");
  const [stroke, setStroke] = useState(2);
  const [rotation, setRotation] = useState(0);
  const [background, setBackground] = useState<Background>("surface");
  const [compare, setCompare] = useState<IconEntry[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const { data } = useIconData(selected?.set ?? "lucide", selected?.name ?? "home");
  const setMeta = selected ? ICON_SET_BY_ID.get(selected.set) : undefined;
  const categoryLabel = (id: IconCategoryId) =>
    ICON_CATEGORY_BY_ID.get(id)?.[locale] ?? id;

  const bg = BACKGROUNDS[background];
  const ratio = background === "dark" || background === "light" ? contrastRatio(color, bg) : null;

  useEffect(() => {
    if (!selected) return;
    saveStudioSelection(iconRef(selected.set, selected.name), {
      set: selected.set,
      name: selected.name,
      size,
      color,
      stroke: data?.stroke ? stroke : "not supported",
      rotation,
      background,
    });
  }, [selected, size, color, stroke, rotation, background, data?.stroke]);

  useEffect(() => {
    if (!selected) return;
    const url = new URL(window.location.href);
    url.searchParams.set("icon", `${selected.set}-${selected.name}`);
    window.history.replaceState(null, "", url);
  }, [selected]);

  function select(item: IconEntry) {
    setSelected(item);
  }

  function toggleCompare(item: IconEntry) {
    setCompare((current) => {
      if (current.some((entry) => entry.set === item.set && entry.name === item.name)) {
        return current.filter((entry) => !(entry.set === item.set && entry.name === item.name));
      }
      return [...current, item].slice(-3);
    });
  }

  function reset() {
    setSize(72);
    setColor("#d9ffe8");
    setStroke(2);
    setRotation(0);
    setBackground("surface");
  }

  async function copyValue(value: string, kind: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  function updateFilter(nextSet: string, nextCategory: string) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (nextSet !== "all") params.set("set", nextSet);
    if (nextCategory !== "all") params.set("category", nextCategory);
    router.push(`/design/icons${params.size ? `?${params}` : ""}`);
  }

  function pageHref(target: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (set !== "all") params.set("set", set);
    if (category !== "all") params.set("category", category);
    if (target > 1) params.set("page", String(target));
    return `/design/icons${params.size ? `?${params}` : ""}`;
  }

  const svg = data ? buildSvg(data, size, color, stroke, rotation) : "";
  const react = data && selected ? buildReact(data, selected.name, size, color, stroke, rotation) : "";
  const prompt =
    data && selected && setMeta
      ? locale === "en"
        ? `Use the ${setMeta.name} icon "${selected.name}" (${setMeta.license}). Render it at ${size}px in ${color}, with ${
            data.stroke ? `stroke width ${stroke}` : "its filled drawing"
          }${rotation ? `, rotated ${rotation} degrees` : ""}. Place it on a ${copy.backgrounds[background].toLowerCase()} background. Inline the SVG; do not fetch it at runtime. ${copy.decorativeHint} Licence: ${setMeta.license} (${setMeta.licenseUrl}).${
            setMeta.brand ? ` ${copy.brandNote}` : ""
          }`
        : `Usa o ícone "${selected.name}" de ${setMeta.name} (${setMeta.license}). Renderiza-o a ${size}px em ${color}, com ${
            data.stroke ? `espessura de traço ${stroke}` : "o desenho preenchido"
          }${rotation ? `, rodado ${rotation} graus` : ""}. Coloca-o sobre um fundo ${copy.backgrounds[background].toLowerCase()}. Incorpora o SVG; não o vai buscar em runtime. ${copy.decorativeHint} Licença: ${setMeta.license} (${setMeta.licenseUrl}).${
            setMeta.brand ? ` ${copy.brandNote}` : ""
          }`
      : "";

  const related = selected
    ? results.filter((item) => item.category === selected.category && item.name !== selected.name).slice(0, 6)
    : [];

  const sameName = selected ? alternatives[selected.name] ?? [] : [];

  return (
    <div className="ics-studio">
      <section className="ics-panel ics-preview" aria-labelledby="ics-preview-title">
        <div className="ics-panel__head">
          <h2 id="ics-preview-title" className="kicker">
            {copy.preview}
          </h2>
          <span className="ics-mono">
            {selected ? `${setMeta?.name} · ${selected.name}` : copy.selected}
          </span>
        </div>

        <div className="ics-detail">
          <div className={`ics-stage ics-stage--${background}`} style={{ background: bg }}>
            <Glyph
              data={data}
              size={size}
              color={color}
              stroke={stroke}
              rotation={rotation}
              label={selected?.label ?? ""}
              decorative={false}
            />
            <span className="ics-stage__caption">{size}px · {rotation}°</span>
          </div>

          <div className="ics-detail__meta">
            <div>
              <p className="ics-detail__kicker">{copy.selected}</p>
              <h3 className="ics-detail__name">{selected ? selected.label : copy.noData}</h3>
              <p className="ics-detail__sub">
                {selected ? `${setMeta?.name} · ${categoryLabel(selected.category)}` : ""}
              </p>
            </div>

            <div className="ics-detail__actions">
              {selected && (
                <SavedButton itemRef={iconRef(selected.set, selected.name) as SavedRef} name={selected.label} />
              )}
              <button
                type="button"
                className="ics-action"
                onClick={() => copyValue(svg, "svg")}
                disabled={!data}
              >
                {copied === "svg" ? <Check size={12} /> : <Copy size={12} />}
                {copied === "svg" ? copy.copied : copy.copySvg}
              </button>
              <button
                type="button"
                className="ics-action"
                onClick={() => copyValue(react, "react")}
                disabled={!data}
              >
                {copied === "react" ? <Check size={12} /> : <Copy size={12} />}
                {copied === "react" ? copy.copied : copy.copyReact}
              </button>
              <button
                type="button"
                className="ics-action"
                onClick={() => copyValue(prompt, "prompt")}
                disabled={!data}
              >
                {copied === "prompt" ? <Check size={12} /> : <Copy size={12} />}
                {copied === "prompt" ? copy.copied : copy.copyPrompt}
              </button>
              <button type="button" className="ics-action" onClick={reset}>
                <RotateCcw size={12} /> {copy.reset}
              </button>
            </div>

            {setMeta && (
              <div className="ics-detail__licence">
                <p>
                  <span>{copy.licence}</span> {setMeta.license} ·{" "}
                  <a href={setMeta.licenseUrl} target="_blank" rel="noreferrer noopener">
                    {copy.source} ↗
                  </a>
                </p>
                {setMeta.brand && <p className="ics-warn">{copy.brandNote}</p>}
                {ratio !== null && ratio < 3 && <p className="ics-warn">{copy.contrast}: {ratio.toFixed(2)}:1 · {copy.contrastLow}</p>}
                {ratio !== null && ratio >= 3 && (
                  <p className="ics-ok">
                    {copy.contrast}: {ratio.toFixed(2)}:1
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {sameName.length > 0 && (
          <div className="ics-related">
            <p className="kicker">{copy.sameName}</p>
            <div className="ics-related__row">
              {sameName.map((item) => (
                <button key={`${item.set}-${item.name}`} type="button" className="ics-related__item" onClick={() => select(item)}>
                  <span>{ICON_SET_BY_ID.get(item.set)?.name}</span>
                  <small>{iconNameLabel(item.name)}</small>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="ics-applied">
          <div className="ics-applied__head">
            <p className="kicker">{copy.applied}</p>
            <p>{copy.appliedHint}</p>
          </div>

          <div className="ics-apply-grid">
            <div className="ics-demo">
              <span className="ics-demo__label">{copy.toolbar}</span>
              <div className="ics-toolbar">
                <Glyph data={data} size={16} color={color} stroke={stroke} rotation={rotation} label="" />
                <span className="ics-toolbar__name">DevDocX</span>
                <span className="ics-toolbar__search">
                  <Glyph data={data} size={11} color="currentColor" stroke={stroke} rotation={rotation} label="" />
                  {copy.searchAction}
                </span>
                <span className="ics-toolbar__dot" />
              </div>
            </div>

            <div className="ics-demo">
              <span className="ics-demo__label">{copy.sidebar}</span>
              <div className="ics-sidebar">
                <span className="ics-sidebar__row is-on">
                  <Glyph data={data} size={13} color={color} stroke={stroke} rotation={rotation} label="" />
                  {copy.dashboard}
                </span>
                <span className="ics-sidebar__row">
                  <Glyph data={data} size={13} color="currentColor" stroke={stroke} rotation={rotation} label="" />
                  {copy.settings}
                </span>
              </div>
            </div>

            <div className="ics-demo">
              <span className="ics-demo__label">{copy.button}</span>
              <div className="ics-buttons">
                <button type="button" className="ics-btn ics-btn--primary">
                  <Glyph data={data} size={14} color="var(--accent-ink)" stroke={stroke} rotation={rotation} label="" />
                  {copy.save}
                </button>
                <button type="button" className="ics-btn">
                  <Glyph data={data} size={14} color="currentColor" stroke={stroke} rotation={rotation} label="" />
                  {copy.share}
                </button>
              </div>
            </div>

            <div className="ics-demo">
              <span className="ics-demo__label">{copy.status}</span>
              <div className="ics-chips">
                <span className="ics-chip is-ok">
                  <Glyph data={data} size={11} color="currentColor" stroke={stroke} rotation={rotation} label="" />
                  {copy.sync}
                </span>
                <span className="ics-chip">
                  <Glyph data={data} size={11} color="currentColor" stroke={stroke} rotation={rotation} label="" />
                  {copy.settings}
                </span>
              </div>
            </div>

            <div className="ics-demo ics-demo--wide">
              <span className="ics-demo__label">{copy.input}</span>
              <label className="ics-input">
                <Glyph data={data} size={13} color="currentColor" stroke={stroke} rotation={rotation} label="" />
                <span>{copy.importLabel}</span>
                <kbd>⌘K</kbd>
              </label>
            </div>
          </div>
        </div>
      </section>

      <aside className="ics-controls" aria-labelledby="ics-controls-title">
        <div className="ics-panel__head">
          <h2 id="ics-controls-title" className="kicker">{copy.controls}</h2>
          <button type="button" className="ics-mono ics-reset" onClick={reset}>
            <RotateCcw size={11} /> {copy.reset}
          </button>
        </div>

        <div className="ics-controls__body">
          <label className="ics-field">
            <span className="ics-field__row">{copy.size} <output>{size}px</output></span>
            <input type="range" min={16} max={160} step={1} value={size} onChange={(event) => setSize(Number(event.target.value))} />
          </label>

          <label className="ics-field">
            <span className="ics-field__row">{copy.color} <output>{color}</output></span>
            <span className="ics-colour">
              <input type="color" value={color} onChange={(event) => setColor(event.target.value)} aria-label={copy.color} />
              <input
                type="text"
                value={color}
                onChange={(event) => {
                  if (/^#[0-9a-f]{0,6}$/i.test(event.target.value)) setColor(event.target.value);
                }}
                aria-label={`${copy.color} HEX`}
              />
            </span>
          </label>

          <label className={`ics-field ${data && !data.stroke ? "is-disabled" : ""}`}>
            <span className="ics-field__row">{copy.stroke} <output>{data?.stroke ? `${stroke}px` : "—"}</output></span>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.25}
              value={stroke}
              disabled={Boolean(data && !data.stroke)}
              onChange={(event) => setStroke(Number(event.target.value))}
            />
            <small className="ics-field__hint">{data?.stroke ? copy.strokeHint : copy.strokeUnsupported}</small>
          </label>

          <div className="ics-field">
            <span>{copy.rotation}</span>
            <div className="ics-segment" role="group" aria-label={copy.rotation}>
              {[0, 90, 180, 270].map((value) => (
                <button key={value} type="button" aria-pressed={rotation === value} onClick={() => setRotation(value)}>
                  {value}°
                </button>
              ))}
            </div>
          </div>

          <div className="ics-field">
            <span>{copy.background}</span>
            <div className="ics-segment" role="group" aria-label={copy.background}>
              {(Object.keys(BACKGROUNDS) as Background[]).map((value) => (
                <button key={value} type="button" aria-pressed={background === value} onClick={() => setBackground(value)}>
                  {copy.backgrounds[value]}
                </button>
              ))}
            </div>
          </div>

          <div className="ics-compare">
            <div className="ics-field__row">
              <span>{copy.compareTitle}</span>
              <span className="ics-mono">{compare.length}/3</span>
            </div>
            <p className="ics-field__hint">{copy.compareHint}</p>
            {compare.length === 0 && <p className="ics-compare__empty">{copy.compareEmpty}</p>}
            <div className="ics-compare__row">
              {compare.map((item) => (
                <div key={`${item.set}-${item.name}`} className="ics-compare__item">
                  <CompareGlyph item={item} color={color} stroke={stroke} rotation={rotation} />
                  <span>{item.label}</span>
                  <button type="button" aria-label={`${copy.compareRemove}: ${item.label}`} onClick={() => toggleCompare(item)}>
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="ics-prompt">
            <p className="kicker">{copy.prompt}</p>
            <pre>{prompt}</pre>
          </div>
        </div>
      </aside>

      <section className="ics-panel ics-gallery" aria-labelledby="ics-gallery-title">
        <div className="ics-gallery__top">
          <div>
            <h2 id="ics-gallery-title" className="kicker">{copy.gallery}</h2>
            <p aria-live="polite" className="ics-mono">
              {copy.results(results.length, total)} · {copy.page} {page} {copy.of} {pages}
            </p>
          </div>

          <form className="ics-search" action="/design/icons" method="get" role="search">
            {set !== "all" && <input type="hidden" name="set" value={set} />}
            {category !== "all" && <input type="hidden" name="category" value={category} />}
            <Search size={12} aria-hidden="true" />
            <input
              key={q}
              type="search"
              name="q"
              defaultValue={q}
              placeholder={copy.search}
              aria-label={copy.searchLabel}
            />
            <button type="submit">{copy.searchAction}</button>
          </form>
        </div>

        <div className="ics-filters">
          <label>
            <span>{copy.set}</span>
            <select value={set} onChange={(event) => updateFilter(event.target.value, category)}>
              <option value="all">{copy.all}</option>
              {ICON_SETS.map((entry) => (
                <option key={entry.id} value={entry.id}>{entry.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>{copy.category}</span>
            <select value={category} onChange={(event) => updateFilter(set, event.target.value)}>
              <option value="all">{copy.all}</option>
              {ICON_CATEGORIES.map((entry) => (
                <option key={entry.id} value={entry.id}>{entry[locale]}</option>
              ))}
            </select>
          </label>
          {(q || set !== "all" || category !== "all") && (
            <Link className="ics-clear" href="/design/icons">{copy.clear}</Link>
          )}
        </div>

        {results.length === 0 ? (
          <div className="ics-empty">
            <p>{copy.empty}</p>
            <Link href="/design/icons">{copy.clear}</Link>
          </div>
        ) : (
          <div className="ics-grid">
            {results.map((item) => (
              <IconCard
                key={`${item.set}-${item.name}`}
                item={item}
                active={selected?.set === item.set && selected.name === item.name}
                compared={compare.some((entry) => entry.set === item.set && entry.name === item.name)}
                onSelect={() => select(item)}
                onCompare={() => toggleCompare(item)}
                color={color}
                stroke={stroke}
                rotation={rotation}
                setLabel={ICON_SET_BY_ID.get(item.set)?.name ?? item.set}
                compareLabel={copy.compareAdd}
              />
            ))}
          </div>
        )}

        <div className="ics-pagination">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} aria-label={copy.previous}>
              <ChevronLeft size={13} />
            </Link>
          ) : (
            <span className="is-off"><ChevronLeft size={13} /></span>
          )}
          {Array.from({ length: Math.min(5, pages) }, (_, index) => {
            const base = Math.max(1, Math.min(page - 2, pages - 4));
            const target = base + index;
            if (target > pages) return null;
            return (
              <Link key={target} href={pageHref(target)} aria-current={target === page ? "page" : undefined}>
                {target}
              </Link>
            );
          })}
          {page < pages ? (
            <Link href={pageHref(page + 1)} aria-label={copy.next}>
              <ChevronRight size={13} />
            </Link>
          ) : (
            <span className="is-off"><ChevronRight size={13} /></span>
          )}
        </div>

        {related.length > 0 && (
          <div className="ics-related ics-related--gallery">
            <p className="kicker">{copy.related}</p>
            <div className="ics-related__row">
              {related.map((item) => (
                <button key={`${item.set}-${item.name}`} type="button" className="ics-related__item" onClick={() => select(item)}>
                  <span>{ICON_SET_BY_ID.get(item.set)?.name}</span>
                  <small>{item.label}</small>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function CompareGlyph({ item, color, stroke, rotation }: { item: IconEntry; color: string; stroke: number; rotation: number }) {
  const { data } = useIconData(item.set, item.name);
  return (
    <span className="ics-compare__glyph">
      <Glyph data={data} size={22} color={color} stroke={stroke} rotation={rotation} label={item.label} />
    </span>
  );
}
