"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { CopyButton } from "@/components/copy-button";
import { usePreHydrationValue } from "@/components/hydration";
import { useI18n } from "@/lib/i18n";

const LABS = ["glass", "gradient", "shadow", "palette", "bento"] as const;
type LabId = (typeof LABS)[number];

const T = {
  pt: {
    tabs: { glass: "Glassmorphism", gradient: "Gradiente", shadow: "Sombras", palette: "Paleta", bento: "Bento Grid" },
    copyCss: "Copiar CSS",
    labels: {
      blur: "blur",
      opacity: "opacidade",
      saturation: "saturação",
      radius: "raio",
      border: "borda",
      angle: "ângulo",
      x: "x",
      y: "y",
      spread: "spread",
      columns: "colunas",
      rows: "linhas",
      gap: "gap",
      colour: "cor",
      start: "início",
      end: "fim",
      baseColour: "cor base",
    },
    harmony: { analogous: "análoga", complementary: "complementar", triadic: "triádica" },
    glassNote: "Em mobile, mede o impacto no INP antes de aplicar blur a superfícies grandes. Ver",
    gradientNote: "Gradientes em OKLCH evitam cinzentos mortos na transição. Testa com",
    gradientNoteTail: "se a transição parecer suja.",
    paletteNote:
      "Paletas geradas são ponto de partida, não um sistema acessível. Verifica contraste com Radix Colors antes de as usar em texto.",
    bentoNote:
      "O primeiro bloco ocupa 2×2 para demonstrar hierarquia. Em mobile, reduz para duas colunas e reordena por prioridade de leitura.",
  },
  en: {
    tabs: { glass: "Glassmorphism", gradient: "Gradient", shadow: "Shadows", palette: "Palette", bento: "Bento Grid" },
    copyCss: "Copy CSS",
    labels: {
      blur: "blur",
      opacity: "opacity",
      saturation: "saturation",
      radius: "radius",
      border: "border",
      angle: "angle",
      x: "x",
      y: "y",
      spread: "spread",
      columns: "columns",
      rows: "rows",
      gap: "gap",
      colour: "colour",
      start: "start",
      end: "end",
      baseColour: "base colour",
    },
    harmony: { analogous: "analogous", complementary: "complementary", triadic: "triadic" },
    glassNote: "On mobile, measure the INP impact before applying blur to large surfaces. See",
    gradientNote: "Gradients in OKLCH avoid dead greys in the transition. Test with",
    gradientNoteTail: "if the transition looks muddy.",
    paletteNote:
      "Generated palettes are a starting point, not an accessible system. Check contrast with Radix Colors before using them for text.",
    bentoNote:
      "The first block spans 2×2 to demonstrate hierarchy. On mobile, reduce to two columns and reorder by reading priority.",
  },
} as const;

export function LabClient() {
  const { locale } = useI18n();
  const t = T[locale];
  const [lab, setLab] = useState<LabId>("glass");
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-1 border-b border-line pb-2">
        {LABS.map((id) => (
          <button
            key={id}
            onClick={() => setLab(id)}
            aria-current={lab === id}
            className={clsx(
              "rounded-md px-2.5 py-1.5 text-[calc(12px*var(--ts))] transition",
              lab === id ? "bg-surface-2 text-fg" : "text-fg-muted hover:text-fg",
            )}
          >
            {t.tabs[id]}
          </button>
        ))}
      </div>
      <div className="mt-4">
        {lab === "glass" && <GlassLab />}
        {lab === "gradient" && <GradientLab />}
        {lab === "shadow" && <ShadowLab />}
        {lab === "palette" && <PaletteLab />}
        {lab === "bento" && <BentoLab />}
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  // A thumb dragged before hydration moved in the DOM and was then reset by
  // React; `defaultValue` keeps it and the mount effect adopts the new value.
  const ref = usePreHydrationValue<HTMLInputElement>(String(value), (next) => onChange(Number(next)));
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint">
        {label}
        <span className="font-mono text-fg-muted">
          {value}
          {unit}
        </span>
      </span>
      <input
        ref={ref}
        type="range"
        min={min}
        max={max}
        step={step}
        defaultValue={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--accent)]"
      />
    </label>
  );
}

function Code({ css }: { css: string }) {
  const { locale } = useI18n();
  return (
    <div className="rounded-md border border-line bg-surface-2 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="kicker">CSS</span>
        <CopyButton value={css} label={T[locale].copyCss} />
      </div>
      <pre className="max-h-56 overflow-auto whitespace-pre-wrap font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{css}</pre>
    </div>
  );
}

function GlassLab() {
  const { locale } = useI18n();
  const t = T[locale];
  const [blur, setBlur] = useState(18);
  const [opacity, setOpacity] = useState(12);
  const [saturation, setSaturation] = useState(140);
  const [radius, setRadius] = useState(18);
  const [tint, setTint] = useState("#ffffff");
  const [border, setBorder] = useState(25);

  const hexToRgb = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  };
  const rgb = hexToRgb(tint);

  const css = `.glass {
  background: rgba(${rgb}, ${(opacity / 100).toFixed(2)});
  backdrop-filter: blur(${blur}px) saturate(${saturation}%);
  -webkit-backdrop-filter: blur(${blur}px) saturate(${saturation}%);
  border: 1px solid rgba(${rgb}, ${(border / 100).toFixed(2)});
  border-radius: ${radius}px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.25);
}`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div className="relative flex h-[300px] items-center justify-center overflow-hidden rounded-lg border border-line bg-[radial-gradient(circle_at_25%_20%,#3f6b2a,transparent_55%),radial-gradient(circle_at_80%_75%,#7a3f2a,transparent_50%),radial-gradient(circle_at_50%_50%,#1c2a3f,transparent_70%)]">
        <div className="dotgrid absolute inset-0 opacity-20" />
        <div
          className="relative flex h-32 w-[62%] items-center justify-center text-[calc(12px*var(--ts))] text-white/90"
          style={{
            background: `rgba(${rgb}, ${(opacity / 100).toFixed(2)})`,
            backdropFilter: `blur(${blur}px) saturate(${saturation}%)`,
            border: `1px solid rgba(${rgb}, ${(border / 100).toFixed(2)})`,
            borderRadius: `${radius}px`,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,.25)",
          }}
        >
          DevDocX
        </div>
      </div>
      <div className="space-y-2.5">
        <Slider label={t.labels.blur} value={blur} min={0} max={40} unit="px" onChange={setBlur} />
        <Slider label={t.labels.opacity} value={opacity} min={0} max={40} unit="%" onChange={setOpacity} />
        <Slider label={t.labels.saturation} value={saturation} min={100} max={250} unit="%" onChange={setSaturation} />
        <Slider label={t.labels.radius} value={radius} min={0} max={40} unit="px" onChange={setRadius} />
        <Slider label={t.labels.border} value={border} min={0} max={100} unit="%" onChange={setBorder} />
        <label className="flex items-center justify-between text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint">
          {t.labels.colour}
          <input type="color" value={tint} onChange={(e) => setTint(e.target.value)} className="h-7 w-12 rounded border border-line" />
        </label>
      </div>
      <div className="lg:col-span-2">
        <Code css={css} />
        <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-faint">
          {t.glassNote}{" "}
          <a
            href="https://developer.mozilla.org/docs/Web/CSS/backdrop-filter"
            target="_blank"
            rel="noreferrer noopener"
            className="text-accent hover:underline"
          >
            MDN
          </a>
          .
        </p>
      </div>
    </div>
  );
}

function GradientLab() {
  const { locale } = useI18n();
  const t = T[locale];
  const [from, setFrom] = useState("#c9f24d");
  const [to, setTo] = useState("#1c2a3f");
  const [angle, setAngle] = useState(135);
  const [type, setType] = useState<"linear" | "radial">("linear");

  const background = type === "linear" ? `linear-gradient(${angle}deg, ${from}, ${to})` : `radial-gradient(circle at 30% 20%, ${from}, ${to})`;
  const css = `.gradient {
  background: ${background};
}`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div className="h-[300px] rounded-lg border border-line" style={{ background }} />
      <div className="space-y-3">
        <div className="flex gap-2">
          {(["linear", "radial"] as const).map((value) => (
            <button
              key={value}
              onClick={() => setType(value)}
              className={clsx("rounded px-2 py-1 text-[calc(12px*var(--ts))] border", type === value ? "border-accent/40 bg-accent/10 text-accent" : "border-line text-fg-muted")}
            >
              {value}
            </button>
          ))}
        </div>
        <label className="flex items-center justify-between text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint">
          {t.labels.start} <input type="color" value={from} onChange={(e) => setFrom(e.target.value)} className="h-7 w-12 rounded border border-line" />
        </label>
        <label className="flex items-center justify-between text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint">
          {t.labels.end} <input type="color" value={to} onChange={(e) => setTo(e.target.value)} className="h-7 w-12 rounded border border-line" />
        </label>
        {type === "linear" && <Slider label={t.labels.angle} value={angle} min={0} max={360} unit="°" onChange={setAngle} />}
      </div>
      <div className="lg:col-span-2">
        <Code css={css} />
        <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-faint">
          {t.gradientNote} <span className="text-fg-muted">oklch.com</span> {t.gradientNoteTail}
        </p>
      </div>
    </div>
  );
}

function ShadowLab() {
  const { locale } = useI18n();
  const t = T[locale];
  const [x, setX] = useState(0);
  const [y, setY] = useState(18);
  const [blur, setBlur] = useState(40);
  const [spread, setSpread] = useState(-20);
  const [opacity, setOpacity] = useState(70);
  const [radius, setRadius] = useState(14);

  const css = `.card {
  border-radius: ${radius}px;
  box-shadow: ${x}px ${y}px ${blur}px ${spread}px rgba(0, 0, 0, ${(opacity / 100).toFixed(2)});
}`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div className="flex h-[300px] items-center justify-center rounded-lg border border-line bg-surface-2">
        <div className="h-28 w-48 border border-line bg-surface" style={{ borderRadius: radius, boxShadow: `${x}px ${y}px ${blur}px ${spread}px rgba(0,0,0,${opacity / 100})` }} />
      </div>
      <div className="space-y-2.5">
        <Slider label={t.labels.x} value={x} min={-40} max={40} unit="px" onChange={setX} />
        <Slider label={t.labels.y} value={y} min={-40} max={60} unit="px" onChange={setY} />
        <Slider label={t.labels.blur} value={blur} min={0} max={100} unit="px" onChange={setBlur} />
        <Slider label={t.labels.spread} value={spread} min={-40} max={40} unit="px" onChange={setSpread} />
        <Slider label={t.labels.opacity} value={opacity} min={0} max={100} unit="%" onChange={setOpacity} />
        <Slider label={t.labels.radius} value={radius} min={0} max={40} unit="px" onChange={setRadius} />
      </div>
      <div className="lg:col-span-2">
        <Code css={css} />
      </div>
    </div>
  );
}

function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l / 100 - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function PaletteLab() {
  const { locale } = useI18n();
  const t = T[locale];
  const [base, setBase] = useState("#c9f24d");
  const [harmony, setHarmony] = useState<"analogous" | "complementary" | "triadic">("analogous");

  const colors = useMemo(() => {
    const [h, s] = hexToHsl(base);
    const offsets = harmony === "analogous" ? [-40, -20, 0, 20, 40] : harmony === "complementary" ? [0, 0, 180, 180, 0] : [0, 120, 240, 60, 300];
    const lightness = harmony === "complementary" ? [28, 62, 34, 68, 88] : [22, 38, 55, 72, 90];
    return offsets.map((off, i) => hslToHex((h + off + 360) % 360, Math.min(100, Math.max(12, s)), lightness[i]!));
  }, [base, harmony]);

  const css = `:root {\n${colors.map((c, i) => `  --brand-${(i + 1) * 100}: ${c};`).join("\n")}\n}`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div className="grid grid-cols-5 overflow-hidden rounded-lg border border-line">
        {colors.map((c) => (
          <div key={c} className="flex h-[300px] flex-col justify-end p-2" style={{ background: c }}>
            <span className="font-mono text-[calc(12px*var(--ts))] text-black/70 mix-blend-difference" style={{ color: "#fff" }}>
              {c}
            </span>
            <span className="font-mono text-[calc(11px*var(--ts))] text-black/50" style={{ color: "#fff", opacity: 0.7 }}>
              {c}
            </span>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <label className="flex items-center justify-between text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint">
          {t.labels.baseColour}
          <input type="color" value={base} onChange={(e) => setBase(e.target.value)} className="h-7 w-12 rounded border border-line" />
        </label>
        <select
          value={harmony}
          onChange={(e) => setHarmony(e.target.value as typeof harmony)}
          className="w-full rounded border border-line bg-surface-2 px-2 py-1.5 text-[calc(12px*var(--ts))]"
        >
          <option value="analogous">{t.harmony.analogous}</option>
          <option value="complementary">{t.harmony.complementary}</option>
          <option value="triadic">{t.harmony.triadic}</option>
        </select>
        <p className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">{t.paletteNote}</p>
      </div>
      <div className="lg:col-span-2">
        <Code css={css} />
      </div>
    </div>
  );
}

function BentoLab() {
  const { locale } = useI18n();
  const t = T[locale];
  const [cols, setCols] = useState(4);
  const [gap, setGap] = useState(12);
  const [radius, setRadius] = useState(12);
  const [rows, setRows] = useState(3);
  const cells = Array.from({ length: cols * rows });

  const css = `.bento {
  display: grid;
  grid-template-columns: repeat(${cols}, 1fr);
  grid-auto-rows: 64px;
  gap: ${gap}px;
}
.bento > * {
  border-radius: ${radius}px;
}`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div className="rounded-lg border border-line bg-surface-2 p-4">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: "56px", gap }}>
          {cells.map((_, i) => (
            <div
              key={i}
              className={clsx("border border-line", i === 0 && "border-accent/40 bg-accent/10")}
              style={{
                borderRadius: radius,
                gridColumn: i === 0 ? `span ${Math.min(2, cols)}` : undefined,
                gridRow: i === 0 ? `span ${Math.min(2, rows)}` : undefined,
                background: i === 0 ? undefined : "var(--surface)",
              }}
            />
          ))}
        </div>
      </div>
      <div className="space-y-2.5">
        <Slider label={t.labels.columns} value={cols} min={2} max={6} onChange={setCols} />
        <Slider label={t.labels.rows} value={rows} min={2} max={5} onChange={setRows} />
        <Slider label={t.labels.gap} value={gap} min={0} max={32} unit="px" onChange={setGap} />
        <Slider label={t.labels.radius} value={radius} min={0} max={28} unit="px" onChange={setRadius} />
      </div>
      <div className="lg:col-span-2">
        <Code css={css} />
        <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-faint">{t.bentoNote}</p>
      </div>
    </div>
  );
}
