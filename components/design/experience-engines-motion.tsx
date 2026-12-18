"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { EngineComponent, EngineProps } from "@/components/design/experience-types";

const column: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, maxWidth: "100%" };
const row: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 6, flexWrap: "wrap" };
const smallButton = (active = false): CSSProperties => ({
  border: "1px solid var(--line-strong)",
  borderRadius: 6,
  padding: "3px 8px",
  fontSize: 10,
  color: active ? "var(--accent-ink)" : "var(--fg-muted)",
  background: active ? "var(--accent)" : "transparent",
  fontWeight: active ? 700 : 400,
});
const panel: CSSProperties = { border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface-2)" };

/** Unit 11 — Motion */
function SpringLayout({ cfg, en, duration }: EngineProps) {
  const count = Math.max(3, Math.min(5, cfg.density + 1));
  const [on, setOn] = useState(false);
  return (
    <div style={{ ...column, gap: 4 + cfg.density }}>
      <div style={{ ...row, gap: 4 + cfg.density * 2, alignItems: "flex-end" }}>
        {Array.from({ length: count }, (_, index) => (
          <span key={index} style={{ width: 18, height: 18 + index * 8, borderRadius: 5, background: index === count - 1 ? "var(--accent)" : "var(--surface-2)", border: "1px solid var(--line-strong)", transform: on ? "translateY(-5px) scale(1.08)" : "none", transitionProperty: "transform", transitionDuration: duration, transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)", transitionDelay: `${index * 40}ms` }} />
        ))}
      </div>
      <button type="button" onClick={() => setOn((value) => !value)} aria-pressed={on} style={smallButton(true)}>{on ? (en ? "Settle" : "Assentar") : en ? "Spring in" : "Entrar com mola"}</button>
    </div>
  );
}

function DragSnap({ cfg, en, duration }: EngineProps) {
  const cells = Math.max(2, cfg.density + 1);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<number | null>(null);
  const span = 150;
  const slot = span / (cells - 1);
  return (
    <div style={{ ...column, gap: 4 }}>
      <div
        onPointerDown={(event) => { start.current = event.clientX - x; setDragging(true); event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={(event) => { if (start.current !== null) setX(Math.max(-10, Math.min(span + 10, event.clientX - start.current))); }}
        onPointerUp={() => { setX(Math.max(0, Math.min(span, Math.round(x / slot) * slot))); start.current = null; setDragging(false); }}
        style={{ ...panel, position: "relative", width: 186, height: 56, overflow: "hidden", display: "grid", placeItems: "center", cursor: "grab", touchAction: "none" }}
      >
        {Array.from({ length: cells }, (_, index) => <span key={index} style={{ position: "absolute", left: 18 + index * slot, width: 2, height: 38, background: "var(--line-strong)" }} aria-hidden="true" />)}
        <span style={{ position: "absolute", left: 6, width: 26, height: 26, borderRadius: 7, background: "var(--accent)", transform: `translateX(${x - 6}px)`, transitionProperty: dragging ? "none" : "transform", transitionDuration: duration }} aria-hidden="true" />
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{cells} {en ? "snap points" : "pontos de encaixe"} · x={Math.round(x)}</span>
    </div>
  );
}

function StaggerPresence({ cfg, en, duration }: EngineProps) {
  const labels = en ? ["Header", "Hero", "Grid", "Footer", "Modal"] : ["Cabeçalho", "Hero", "Grelha", "Rodapé", "Modal"];
  const [items, setItems] = useState<string[]>(() => labels.slice(0, Math.max(1, Math.min(4, cfg.density + 1))));
  return (
    <div style={{ ...column, width: 190, gap: 4 + cfg.density }}>
      <div style={{ display: "grid", gap: 3, width: "100%" }}>
        {items.map((item, index) => (
          <div key={item} style={{ ...panel, padding: "5px 8px", fontSize: 10, color: "var(--fg)", borderLeft: "2px solid var(--accent)", opacity: 1, transform: "translateX(0)", transitionProperty: "opacity, transform", transitionDuration: duration, transitionDelay: `${index * 45}ms` }}>{item}</div>
        ))}
        {items.length === 0 && <span style={{ fontSize: 10, color: "var(--fg-faint)", textAlign: "center" }}>{en ? "Empty list." : "Lista vazia."}</span>}
      </div>
      <div style={row}>
        <button type="button" onClick={() => setItems((current) => (current.length < labels.length ? [...current, labels[current.length]!] : current))} style={smallButton(true)}>+ {en ? "Add" : "Adicionar"}</button>
        <button type="button" onClick={() => setItems((current) => current.slice(0, -1))} style={smallButton()}>− {en ? "Remove" : "Remover"}</button>
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{items.length} {en ? "visible items" : "itens visíveis"}</span>
    </div>
  );
}

/** Unit 12 — Figma */
function AutoLayout({ cfg, en }: EngineProps) {
  const modes = en ? ["Hug", "Fill", "Fixed"] : ["Hug", "Fill", "Fixed"];
  const [mode, setMode] = useState(0);
  const gap = cfg.density * 4;
  const width = mode === 0 ? "auto" : mode === 1 ? "100%" : 118;
  return (
    <div style={{ ...column, width: 194, gap: 4 + cfg.density }}>
      <div style={row}>{modes.map((label, index) => <button key={label} type="button" onClick={() => setMode(index)} aria-pressed={mode === index} style={smallButton(mode === index)}>{label}</button>)}</div>
      <div style={{ border: "1px dashed var(--accent)", borderRadius: 6, padding: 5, width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", gap, width, padding: 4, borderRadius: 5, background: "color-mix(in oklab, var(--accent) 12%, transparent)", outline: "1px solid var(--line-strong)" }}>
          {Array.from({ length: cfg.density + 1 }, (_, index) => <span key={index} style={{ flex: mode === 0 ? "none" : 1, width: mode === 0 ? 12 + index * 5 : undefined, height: 18, borderRadius: 3, background: "var(--accent)", opacity: 0.45 + index * 0.2 }} />)}
        </div>
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-muted)" }}>{modes[mode]} · gap {gap}px · {cfg.density + 1} {en ? "children" : "filhos"}</span>
    </div>
  );
}

function ConstraintsResize({ cfg, en }: EngineProps) {
  const [width, setWidth] = useState(76);
  const children = cfg.density + 1;
  return (
    <div style={{ ...column, width: 196, gap: 4 + cfg.density }}>
      <div style={{ position: "relative", height: 62, borderRadius: 7, border: "1px solid var(--accent)", background: "var(--surface-2)", width: `${width}%`, margin: "0 auto", display: "grid", placeItems: "center", overflow: "hidden" }}>
        <span style={{ position: "absolute", left: 5, top: 5, bottom: 5, width: 6, borderRadius: 3, background: "var(--accent)" }} />
        <span style={{ position: "absolute", right: 5, top: 5, bottom: 5, width: 6, borderRadius: 3, background: "var(--accent)", opacity: 0.7 }} />
        {Array.from({ length: children }, (_, index) => (
          <span key={index} style={{ position: "absolute", left: "20%", right: "20%", top: 8 + index * 13, height: 7, borderRadius: 3, background: "color-mix(in oklab, var(--accent) 30%, var(--surface))" }} />
        ))}
      </div>
      <input type="range" min={40} max={100} value={width} onChange={(event) => setWidth(Number(event.target.value))} aria-label={en ? "Frame width" : "Largura do frame"} style={{ width: "100%", accentColor: "var(--accent)" }} />
      <span style={{ fontSize: 9.5, color: "var(--fg-muted)" }}>{en ? "Frame" : "Frame"} {width}% · {children} {en ? "constrained children" : "filhos com restrições"}</span>
    </div>
  );
}

function VariablesMode({ cfg, en }: EngineProps) {
  const modes = en ? ["Light", "Dark", "Brand"] : ["Claro", "Escuro", "Marca"];
  const [mode, setMode] = useState(0);
  const themes = [
    { bg: "#f5f7f2", fg: "#102015", muted: "#5d6b61" },
    { bg: "#0f1511", fg: "#eef5ef", muted: "#8fa096" },
    { bg: "var(--accent)", fg: "var(--accent-ink)", muted: "var(--accent-ink)" },
  ];
  const theme = themes[mode]!;
  return (
    <div style={{ ...column, width: 196, gap: 4 + cfg.density }}>
      <div style={row}>{modes.map((label, index) => <button key={label} type="button" onClick={() => setMode(index)} aria-pressed={mode === index} style={smallButton(mode === index)}>{label}</button>)}</div>
      <div style={{ width: "100%", borderRadius: 8, background: theme.bg, color: theme.fg, padding: 8 + cfg.density * 2, display: "grid", gap: 4 }}>
        {Array.from({ length: cfg.density + 1 }, (_, index) => (
          <div key={index} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 16, height: 16, borderRadius: 4, background: mode === 2 ? theme.fg : index === 0 ? "var(--accent)" : theme.muted }} />
            <span style={{ fontSize: 9.5, color: theme.muted }}>{en ? "Surface / text " + (index + 1) : "Superfície / texto " + (index + 1)}</span>
          </div>
        ))}
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{modes[mode]} {en ? "mode · semantic tokens" : "modo · tokens semânticos"}</span>
    </div>
  );
}

/** Unit 13 — Framer */
function ScrollStack({ cfg, en, duration }: EngineProps) {
  const count = cfg.density + 1;
  const [progress, setProgress] = useState(0);
  return (
    <div style={{ ...column, gap: 4 }}>
      <div
        onScroll={(event) => {
          const el = event.currentTarget;
          setProgress(Number((el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)).toFixed(2)));
        }}
        style={{ ...panel, width: 190, height: 76, overflowY: "auto", padding: 6, display: "grid", gap: 4 }}
        tabIndex={0}
        aria-label={en ? "Scrollable stack" : "Pilha com scroll"}
      >
        {Array.from({ length: count }, (_, index) => (
          <div key={index} style={{ height: 34, borderRadius: 6, borderLeft: `3px solid ${index <= progress * (count - 1) + 0.5 ? "var(--accent)" : "var(--line)"}`, background: "var(--surface)", padding: "5px 7px", fontSize: 9.5, color: "var(--fg-muted)", transitionProperty: "border-color", transitionDuration: duration }}>
            {en ? `Section ${index + 1}` : `Secção ${index + 1}`}
          </div>
        ))}
      </div>
      <div style={{ width: 190, height: 4, borderRadius: 99, background: "var(--surface-2)", overflow: "hidden" }}><div style={{ width: `${progress * 100}%`, height: "100%", background: "var(--accent)" }} /></div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{Math.round(progress * 100)}% · {count} {en ? "sections" : "secções"}</span>
    </div>
  );
}

function VariantCard({ cfg, en, duration }: EngineProps) {
  const variants = en ? ["Base", "Raised", "Outline"] : ["Base", "Elevado", "Contorno"];
  const [variant, setVariant] = useState(0);
  const lines = cfg.density + 1;
  const styles = [
    { boxShadow: "none", border: "1px solid var(--line)" },
    { boxShadow: "0 12px 24px -14px var(--accent)", border: "1px solid var(--line-strong)" },
    { boxShadow: "none", border: "2px solid var(--accent)" },
  ];
  return (
    <div style={{ ...column, gap: 4 + cfg.density }}>
      <div style={row}>{variants.map((label, index) => <button key={label} type="button" onClick={() => setVariant(index)} aria-pressed={variant === index} style={smallButton(variant === index)}>{label}</button>)}</div>
      <div style={{ ...panel, ...styles[variant], width: 188, padding: 9 + cfg.density * 2, transitionProperty: "box-shadow, border-color", transitionDuration: duration }}>
        <strong style={{ fontSize: 11, color: variant === 2 ? "var(--accent)" : "var(--fg)" }}>{variants[variant]}</strong>
        <div style={{ display: "grid", gap: 3, marginTop: 5 }}>
          {Array.from({ length: lines }, (_, index) => <span key={index} style={{ height: 4, width: `${88 - index * 10}%`, borderRadius: 99, background: index === 0 ? "var(--accent)" : "var(--line)" }} />)}
        </div>
      </div>
    </div>
  );
}

function ResponsiveFrame({ cfg, en }: EngineProps) {
  const modes = en ? ["Mobile", "Tablet", "Desktop"] : ["Mobile", "Tablet", "Desktop"];
  const widths = [118, 168, 206];
  const [mode, setMode] = useState(2);
  const columns = Math.max(1, cfg.density);
  return (
    <div style={{ ...column, width: 196, gap: 4 + cfg.density }}>
      <div style={row}>{modes.map((label, index) => <button key={label} type="button" onClick={() => setMode(index)} aria-pressed={mode === index} style={smallButton(mode === index)}>{label}</button>)}</div>
      <div style={{ width: widths[mode], maxWidth: "100%", margin: "0 auto", border: "1px solid var(--accent)", borderRadius: 9, padding: 6, background: "var(--surface-2)", display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 4 }}>
        {Array.from({ length: columns * 2 }, (_, index) => <span key={index} style={{ height: 16, borderRadius: 4, background: index === 0 ? "var(--accent)" : "var(--line)", opacity: index === 0 ? 0.8 : 0.7 }} />)}
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{widths[mode]}px · {columns} {en ? "columns" : "colunas"}</span>
    </div>
  );
}

/** Unit 14 — Penpot */
function GridOverlay({ cfg, en }: EngineProps) {
  const columns = Math.max(2, cfg.density + 1);
  const [show, setShow] = useState(true);
  return (
    <div style={{ ...column, width: 192, gap: 4 + cfg.density }}>
      <div style={{ ...panel, position: "relative", width: "100%", height: 56, padding: 6, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 6, display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 4, opacity: show ? 1 : 0, transitionProperty: "opacity", transitionDuration: "180ms", pointerEvents: "none" }} aria-hidden="true">
          {Array.from({ length: columns }, (_, index) => <span key={index} style={{ background: "color-mix(in oklab, var(--accent) 22%, transparent)", border: "1px solid color-mix(in oklab, var(--accent) 45%, transparent)" }} />)}
        </div>
        <p style={{ position: "relative", margin: 0, fontSize: 10, color: "var(--fg-muted)" }}>{en ? "Content above the layout grid." : "Conteúdo por cima da grelha de layout."}</p>
      </div>
      <button type="button" onClick={() => setShow((value) => !value)} aria-pressed={show} style={smallButton(true)}>{show ? (en ? "Hide grid" : "Esconder grelha") : en ? "Show grid" : "Mostrar grelha"}</button>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{columns} {en ? "columns · gutter 4px" : "colunas · goteira 4px"}</span>
    </div>
  );
}

function TokenSwitch({ cfg, en }: EngineProps) {
  const sets = en ? ["Base", "Round", "Sharp"] : ["Base", "Arredondado", "Reto"];
  const [set, setSet] = useState(0);
  const radii = [6, 16, 1];
  const pad = 10 + cfg.density * 4;
  return (
    <div style={{ ...column, width: 190, gap: 4 + cfg.density }}>
      <div style={row}>{sets.map((label, index) => <button key={label} type="button" onClick={() => setSet(index)} aria-pressed={set === index} style={smallButton(set === index)}>{label}</button>)}</div>
      <div style={{ width: "100%", borderRadius: radii[set], border: "1px solid var(--accent)", padding: pad, background: "color-mix(in oklab, var(--accent) 10%, var(--surface-2))", display: "grid", gap: 4 }}>
        {Array.from({ length: cfg.density + 1 }, (_, index) => <span key={index} style={{ height: 8, borderRadius: radii[set] ?? 6, background: index === 0 ? "var(--accent)" : "var(--line-strong)", width: `${100 - index * 15}%` }} />)}
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-muted)" }}>--radius-{set + 1}: {radii[set]}px · --space: {pad}px</span>
    </div>
  );
}

function contrast(hexA: string, hexB: string): number {
  const parse = (hex: string) => {
    const value = hex.replace("#", "");
    return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255);
  };
  const lum = (hex: string) => {
    const [r, g, b] = parse(hex).map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
  };
  const a = lum(hexA);
  const b = lum(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function ContrastCheck({ cfg, en }: EngineProps) {
  const options = ["#f5fbf6", "var(--accent)", "#9aa79d", "#facc15"];
  const resolved = ["#f5fbf6", cfg.accent, "#9aa79d", "#facc15"];
  const [fg, setFg] = useState(0);
  const ratio = contrast(resolved[fg]!, "#0b120d");
  const passes = ratio >= 4.5;
  return (
    <div style={{ ...column, width: 188, gap: 4 + cfg.density }}>
      <div style={{ width: "100%", borderRadius: 8, background: "#0b120d", padding: 10 + cfg.density * 2, color: options[fg] }}>
        <span style={{ fontSize: 13 + cfg.density, fontWeight: 700 }}>{en ? "Readable text" : "Texto legível"}</span>
      </div>
      <div style={row}>
        {resolved.map((colour, index) => (
          <button key={index} type="button" aria-label={`${en ? "Foreground" : "Primeiro plano"} ${index + 1}`} aria-pressed={fg === index} onClick={() => setFg(index)} style={{ width: 18, height: 18, borderRadius: 4, background: colour, border: fg === index ? "2px solid var(--fg)" : "1px solid var(--line)" }} />
        ))}
      </div>
      <span style={{ fontSize: 10, color: passes ? "var(--accent)" : "#fca5a5" }}>{ratio.toFixed(2)}:1 · {passes ? (en ? "passes AA text" : "passa AA texto") : en ? "below 4.5:1" : "abaixo de 4.5:1"}</span>
    </div>
  );
}

/** Unit 15 — Blender */
function OrbitViewport({ cfg, en, duration }: EngineProps) {
  const [angle, setAngle] = useState({ x: -18, y: 24 });
  const start = useRef<{ x: number; y: number; ax: number; ay: number } | null>(null);
  const size = 56 + cfg.density * 12;
  return (
    <div style={{ ...column, gap: 4 }}>
      <div
        onPointerDown={(event) => { start.current = { x: event.clientX, y: event.clientY, ax: angle.x, ay: angle.y }; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={(event) => { if (start.current) setAngle({ x: Math.max(-70, Math.min(70, start.current.ax - (event.clientY - start.current.y) * 0.6)), y: start.current.ay + (event.clientX - start.current.x) * 0.7 }); }}
        onPointerUp={() => { start.current = null; }}
        style={{ ...panel, width: 170, height: 100, display: "grid", placeItems: "center", perspective: 500, cursor: "grab", touchAction: "none" }}
      >
        <div style={{ width: size, height: size, position: "relative", transformStyle: "preserve-3d", transform: `rotateX(${angle.x}deg) rotateY(${angle.y}deg)`, transitionProperty: "transform", transitionDuration: duration }}>
          {[
            { transform: `translateZ(${size / 2}px)`, bg: "var(--accent)" },
            { transform: `rotateY(180deg) translateZ(${size / 2}px)`, bg: "var(--line-strong)" },
            { transform: `rotateY(90deg) translateZ(${size / 2}px)`, bg: "color-mix(in oklab, var(--accent) 55%, var(--surface))" },
            { transform: `rotateY(-90deg) translateZ(${size / 2}px)`, bg: "var(--surface-2)" },
            { transform: `rotateX(90deg) translateZ(${size / 2}px)`, bg: "color-mix(in oklab, var(--accent) 35%, var(--surface))" },
            { transform: `rotateX(-90deg) translateZ(${size / 2}px)`, bg: "var(--line)" },
          ].map((face, index) => <span key={index} style={{ position: "absolute", inset: 0, border: "1px solid var(--line-strong)", background: face.bg, transform: face.transform, opacity: 0.9 }} />)}
        </div>
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{Math.round(angle.x)}° / {Math.round(angle.y)}° · {size}px {en ? "cube" : "cubo"}</span>
    </div>
  );
}

function ModifierStack({ cfg, en }: EngineProps) {
  const [bevel, setBevel] = useState(true);
  const [array, setArray] = useState(true);
  const [wire, setWire] = useState(false);
  const copies = Math.max(1, cfg.density);
  return (
    <div style={{ ...column, width: 190, gap: 4 + cfg.density }}>
      <div style={{ ...panel, width: "100%", minHeight: 62, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, padding: 6 }}>
        {Array.from({ length: array ? copies : 1 }, (_, index) => (
          <span key={index} style={{ width: 24 + cfg.density * 2, height: 24 + cfg.density * 2, borderRadius: bevel ? 10 : 1, background: wire ? "transparent" : index === 0 ? "var(--accent)" : "color-mix(in oklab, var(--accent) 30%, var(--surface-2))", border: `${wire ? 2 : 1}px solid ${wire ? "var(--accent)" : "var(--line-strong)"}` }} />
        ))}
      </div>
      <div style={row}>
        <button type="button" onClick={() => setBevel((value) => !value)} aria-pressed={bevel} style={smallButton(bevel)}>Bevel</button>
        <button type="button" onClick={() => setArray((value) => !value)} aria-pressed={array} style={smallButton(array)}>Array ×{copies}</button>
        <button type="button" onClick={() => setWire((value) => !value)} aria-pressed={wire} style={smallButton(wire)}>Wire</button>
      </div>
    </div>
  );
}

function KeyframeDope({ cfg, en, duration }: EngineProps) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const markers = cfg.density + 2;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setFrame((value) => (value + 5) % 101), Math.max(24, Math.round(70 / cfg.speed)));
    return () => window.clearInterval(timer);
  }, [playing, cfg.speed]);
  const x = (frame / 100) * 120 - 40;
  return (
    <div style={{ ...column, width: 190, gap: 4 }}>
      <div style={{ ...panel, position: "relative", width: "100%", height: 54, overflow: "hidden" }}>
        <span style={{ position: "absolute", left: 82, top: 15, width: 24, height: 24, borderRadius: 5, background: "var(--accent)", transform: `translateX(${x}px) rotate(${frame * 1.8}deg)`, transitionProperty: "transform", transitionDuration: duration }} />
      </div>
      <div style={{ ...row, gap: 3, width: "100%" }} aria-hidden="true">
        {Array.from({ length: markers }, (_, index) => <span key={index} style={{ flex: 1, height: 3, borderRadius: 99, background: frame >= (index / (markers - 1)) * 100 ? "var(--accent)" : "var(--surface-2)" }} />)}
      </div>
      <input type="range" min={0} max={100} value={frame} onChange={(event) => { setPlaying(false); setFrame(Number(event.target.value)); }} aria-label={en ? "Current frame" : "Fotograma atual"} style={{ width: "100%", accentColor: "var(--accent)" }} />
      <div style={row}>
        <button type="button" onClick={() => setPlaying((value) => !value)} style={smallButton(true)}>{playing ? (en ? "Pause" : "Pausar") : en ? "Play" : "Reproduzir"}</button>
        <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{en ? "Frame" : "Fotograma"} {frame} · {markers} keys</span>
      </div>
    </div>
  );
}

/** Unit 16 — Spline */
function CameraOrbit({ cfg, en, duration }: EngineProps) {
  const layers = cfg.density + 2;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  return (
    <div style={{ ...column, gap: 4 }}>
      <div
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setTilt({ x: ((event.clientY - rect.top) / rect.height - 0.5) * -14, y: ((event.clientX - rect.left) / rect.width - 0.5) * 18 });
        }}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        style={{ ...panel, width: 184, height: 76, display: "grid", placeItems: "center", perspective: 420, overflow: "hidden" }}
      >
        {Array.from({ length: layers }, (_, index) => (
          <span key={index} style={{ position: "absolute", width: 84 - index * 12, height: 38 - index * 5, borderRadius: 8, border: "1px solid var(--accent)", background: index === 0 ? "var(--accent)" : "color-mix(in oklab, var(--accent) 18%, transparent)", transform: `translate3d(${tilt.y * (index + 1) * 0.35}px, ${tilt.x * (index + 1) * 0.35}px, ${-index * 22}px)`, transitionProperty: "transform", transitionDuration: duration, opacity: 0.9 - index * 0.15 }} />
        ))}
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{layers} {en ? "depth layers" : "camadas de profundidade"} · tilt {Math.round(tilt.x)}°</span>
    </div>
  );
}

function HotspotTour({ cfg, en }: EngineProps) {
  const count = Math.max(2, cfg.density + 1);
  const notes = en ? ["Front panel: pointer input", "Side view: depth and shadow", "Back: export anchor"] : ["Painel frontal: entrada de ponteiro", "Lado: profundidade e sombra", "Verso: âncora de exportação"];
  const [active, setActive] = useState(0);
  return (
    <div style={{ ...column, width: 190, gap: 4 + cfg.density }}>
      <div style={{ ...panel, position: "relative", width: "100%", height: 62, background: "linear-gradient(120deg, var(--accent), color-mix(in oklab, var(--accent) 20%, var(--surface)))" }}>
        {Array.from({ length: count }, (_, index) => (
          <button key={index} type="button" aria-label={`${en ? "Hotspot" : "Ponto"} ${index + 1}`} aria-expanded={active === index} onClick={() => setActive(index)} style={{ position: "absolute", left: `${22 + index * (54 / Math.max(1, count - 1))}%`, top: `${26 + (index % 2) * 34}%`, width: 16, height: 16, borderRadius: "50%", background: active === index ? "var(--fg)" : "var(--accent-ink)", color: active === index ? "var(--accent)" : "var(--accent)", border: "1px solid var(--bg)", fontSize: 8, fontWeight: 800, transform: "translate(-50%, -50%)" }}>{index + 1}</button>
        ))}
      </div>
      <p aria-live="polite" style={{ margin: 0, fontSize: 9.5, color: "var(--fg-muted)", textAlign: "center" }}>{notes[active] ?? notes[0]}</p>
    </div>
  );
}

function PhysicsDrop({ cfg, en, duration }: EngineProps) {
  const balls = cfg.density + 2;
  const [key, setKey] = useState(0);
  return (
    <div style={{ ...column, gap: 4 }}>
      <div style={{ ...panel, width: 184, height: 66, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 4 + cfg.density, paddingBottom: 6, overflow: "hidden" }}>
        {Array.from({ length: balls }, (_, index) => (
          <span key={`${key}-${index}`} style={{ width: 9 + (index % 3) * 3, height: 9 + (index % 3) * 3, borderRadius: "50%", background: index === 0 ? "var(--accent)" : "var(--fg-muted)", animation: `ddx-x-fall ${duration} cubic-bezier(0.3, 0.7, 0.4, 1) both`, animationDelay: `${index * 70}ms` }} />
        ))}
      </div>
      <button type="button" onClick={() => setKey((value) => value + 1)} style={smallButton(true)}>{en ? "Drop again" : "Largar outra vez"}</button>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{balls} {en ? "objects · gravity" : "objetos · gravidade"}</span>
    </div>
  );
}

/** Unit 17 — Rive */
function StateInputs({ cfg, en, duration }: EngineProps) {
  const [on, setOn] = useState(false);
  const [level, setLevel] = useState(1);
  const max = cfg.density + 1;
  const scale = 0.8 + level * 0.16;
  return (
    <div style={{ ...column, gap: 4 + cfg.density }}>
      <div style={{ ...panel, width: 150, height: 62, display: "grid", placeItems: "center" }}>
        <span style={{ width: 26, height: 26, borderRadius: on ? 8 : "50%", background: "var(--accent)", transform: `scale(${scale}) rotate(${level * 24}deg)`, transitionProperty: "transform, border-radius", transitionDuration: duration }} />
      </div>
      <div style={row}>
        <button type="button" onClick={() => setOn((value) => !value)} aria-pressed={on} style={smallButton(on)}>{en ? "Boolean" : "Booleano"}: {on ? "on" : "off"}</button>
        <button type="button" onClick={() => setLevel((value) => (value >= max ? 0 : value + 1))} style={smallButton(true)}>{en ? "Number" : "Número"}: {level}/{max}</button>
      </div>
    </div>
  );
}

function TimelineClip({ cfg, en, duration }: EngineProps) {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setProgress((value) => (value >= 100 ? 0 : value + 4)), Math.max(20, Math.round(60 / cfg.speed)));
    return () => window.clearInterval(timer);
  }, [playing, cfg.speed]);
  const frames = 24 + cfg.density * 12;
  return (
    <div style={{ ...column, width: 186, gap: 4 }}>
      <div style={{ ...panel, width: "100%", height: 50, position: "relative", overflow: "hidden" }}>
        <span style={{ position: "absolute", left: `${8 + (progress / 100) * 62}%`, top: 12, width: 22, height: 22, borderRadius: 6, background: "var(--accent)", transform: `rotate(${progress * 3.6}deg)`, transitionProperty: "left", transitionDuration: duration }} />
      </div>
      <div style={{ width: "100%", height: 4, borderRadius: 99, background: "var(--surface-2)", overflow: "hidden" }}><div style={{ width: `${progress}%`, height: "100%", background: "var(--accent)" }} /></div>
      <div style={row}>
        <button type="button" onClick={() => setPlaying((value) => !value)} style={smallButton(true)}>{playing ? (en ? "Pause clip" : "Pausar clip") : en ? "Play clip" : "Reproduzir clip"}</button>
        <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{Math.round((progress / 100) * frames)}/{frames} {en ? "frames" : "fotogramas"}</span>
      </div>
    </div>
  );
}

function TransitionGraph({ cfg, en, duration }: EngineProps) {
  const nodes = Math.max(2, Math.min(3, cfg.density));
  const labels = en ? ["Idle", "Active", "Done"] : ["Parado", "Ativo", "Feito"];
  const [state, setState] = useState(0);
  const steps = Math.max(2, cfg.density + 1);
  return (
    <div style={{ ...column, width: 188, gap: 4 + cfg.density }}>
      <div style={row}>
        {labels.slice(0, nodes).map((label, index) => (
          <span key={label} style={{ padding: "4px 8px", borderRadius: 99, fontSize: 10, border: "1px solid var(--line-strong)", background: state === index ? "var(--accent)" : "var(--surface-2)", color: state === index ? "var(--accent-ink)" : "var(--fg-muted)", transitionProperty: "background, color", transitionDuration: duration, fontWeight: state === index ? 700 : 400 }}>{label}</span>
        ))}
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-muted)" }}>{labels[0]} → {labels[Math.min(nodes - 2, state)]} · {steps} {en ? "transitions" : "transições"}</span>
      <button type="button" onClick={() => setState((value) => (value + 1) % Math.max(1, nodes - 1))} style={smallButton(true)}>{en ? "Trigger" : "Disparar"}</button>
    </div>
  );
}

/** Unit 18 — GSAP */
function TimelineScrub({ cfg, en, duration }: EngineProps) {
  const [progress, setProgress] = useState(38);
  const targets = Math.max(1, Math.min(4, cfg.density + 1));
  return (
    <div style={{ ...column, width: 190, gap: 4 + cfg.density }}>
      <div style={{ ...panel, position: "relative", width: "100%", height: 56, overflow: "hidden" }}>
        {Array.from({ length: targets }, (_, index) => (
          <span key={index} style={{ position: "absolute", left: `${8 + index * 22}%`, top: 12 + index * 5, width: 14, height: 14, borderRadius: 4, background: "var(--accent)", opacity: 0.4 + index * 0.2, transform: `translateX(${progress * 0.9}px) scale(${0.6 + (progress / 100) * 0.6})`, transitionProperty: "transform", transitionDuration: duration }} />
        ))}
      </div>
      <input type="range" min={0} max={100} value={progress} onChange={(event) => setProgress(Number(event.target.value))} aria-label={en ? "Timeline progress" : "Progresso da linha de tempo"} style={{ width: "100%", accentColor: "var(--accent)" }} />
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{progress}% · {targets} {en ? "targets" : "alvos"} · {cfg.speed}×</span>
    </div>
  );
}

function StaggerGrid({ cfg, en, duration }: EngineProps) {
  const cells = Math.max(2, cfg.density * 2);
  const [key, setKey] = useState(0);
  return (
    <div style={{ ...column, width: 188, gap: 4 + cfg.density }}>
      <div key={key} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 + cfg.density * 2, width: "100%" }}>
        {Array.from({ length: cells }, (_, index) => (
          <span key={index} style={{ height: 16 + cfg.density * 3, borderRadius: 5, background: index % 2 === 0 ? "var(--accent)" : "var(--surface-2)", border: "1px solid var(--line)", opacity: 0.55 + (index / cells) * 0.45, animation: `ddx-x-pop ${duration} ease both`, animationDelay: `${index * 55}ms` }} />
        ))}
      </div>
      <button type="button" onClick={() => setKey((value) => value + 1)} style={smallButton(true)}>{en ? "Replay stagger" : "Repetir cascata"}</button>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{cells} {en ? "cells" : "células"}</span>
    </div>
  );
}

function DrawPath({ cfg, en, duration }: EngineProps) {
  const [progress, setProgress] = useState(62);
  const stroke = Math.max(1, cfg.density);
  return (
    <div style={{ ...column, width: 188, gap: 4 + cfg.density }}>
      <svg viewBox="0 0 180 56" width="180" height="56" role="img" aria-label={en ? "Drawn SVG path" : "Caminho SVG desenhado"} style={panel}>
        <path d="M10 44 C 40 4, 70 56, 96 26 S 146 8, 170 34" fill="none" stroke="var(--accent)" strokeWidth={stroke} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - progress} style={{ transitionProperty: "stroke-dashoffset", transitionDuration: duration }} />
      </svg>
      <input type="range" min={0} max={100} value={progress} onChange={(event) => setProgress(Number(event.target.value))} aria-label={en ? "Stroke progress" : "Progresso do traço"} style={{ width: "100%", accentColor: "var(--accent)" }} />
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{progress}% {en ? "drawn" : "desenhado"} · {stroke}px</span>
    </div>
  );
}

/** Unit 19 — Three.js */
function MaterialSwitch({ cfg, en, duration }: EngineProps) {
  const materials = ["matte", "metal", "glass"] as const;
  const labels = en ? ["Matte", "Metal", "Glass"] : ["Mate", "Metálico", "Vidro"];
  const [active, setActive] = useState(0);
  const material = materials[active]!;
  const size = 44 + cfg.density * 8;
  const styles: CSSProperties[] = [
    { background: "radial-gradient(circle at 35% 30%, #ffffff55, var(--accent) 45%, #111 110%)", boxShadow: "none", border: "1px solid var(--line-strong)" },
    { background: "linear-gradient(135deg, var(--accent) 0%, #e5e7eb 30%, #111 55%, var(--accent) 80%, #f8fafc 100%)", boxShadow: `0 ${size * 0.3}px ${size * 0.5}px -${size * 0.35}px #000`, border: "1px solid #ffffff55" },
    { background: "radial-gradient(circle at 30% 25%, #ffffffbb, transparent 35%), radial-gradient(circle at 65% 75%, var(--accent), transparent 65%)", boxShadow: `0 0 ${size * 0.4}px color-mix(in oklab, var(--accent) 40%, transparent)`, border: "1px solid var(--accent)" },
  ];
  return (
    <div style={{ ...column, gap: 4 + cfg.density }}>
      <div style={{ ...panel, width: 176, height: 84, display: "grid", placeItems: "center" }}>
        <span style={{ width: size, height: size, borderRadius: "50%", ...styles[active], transitionProperty: "background, box-shadow", transitionDuration: duration }} />
      </div>
      <div style={row}>{labels.map((label, index) => <button key={label} type="button" onClick={() => setActive(index)} aria-pressed={active === index} style={smallButton(active === index)}>{label}</button>)}</div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{en ? "Active: " : "Ativo: "}{material}{en ? " · lighting response" : " · resposta à luz"}</span>
    </div>
  );
}

function LightRig({ cfg, en, duration }: EngineProps) {
  const positions = en ? ["Left", "Top", "Right"] : ["Esquerda", "Topo", "Direita"];
  const [pos, setPos] = useState(0);
  const shades: Array<[number, number]> = [[-14, 18], [0, -16], [14, 18]];
  const [sx, sy] = shades[pos] ?? [0, 0];
  return (
    <div style={{ ...column, gap: 4 }}>
      <div style={{ ...panel, width: 176, height: 84, display: "grid", placeItems: "center", position: "relative" }}>
        <span style={{ width: 54, height: 54, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #fff8, var(--accent) 55%, #111)", boxShadow: `${sx}px ${sy}px 22px color-mix(in oklab, var(--accent) 32%, transparent), ${-sx}px ${-sy}px 18px #000`, transitionProperty: "box-shadow", transitionDuration: duration }} />
        <span aria-hidden="true" style={{ position: "absolute", left: `${14 + pos * 38}%`, top: 10, width: 8, height: 8, borderRadius: "50%", background: "var(--fg)", opacity: 0.7 }} />
      </div>
      <div style={row}>{positions.map((label, index) => <button key={label} type="button" onClick={() => setPos(index)} aria-pressed={pos === index} style={smallButton(pos === index)}>{label}</button>)}</div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{en ? "Key light" : "Luz principal"}: {positions[pos]} · {Math.round(sx)}px</span>
    </div>
  );
}

function OrbitGeometry({ cfg, en }: EngineProps) {
  const [angle, setAngle] = useState({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number; ax: number; ay: number } | null>(null);
  const sides = Math.min(8, 3 + cfg.density);
  const size = 54 + cfg.density * 10;
  const clip = `polygon(${Array.from({ length: sides }, (_, index) => {
    const radians = (index / sides) * Math.PI * 2 - Math.PI / 2;
    return `${50 + Math.cos(radians) * 46}% ${50 + Math.sin(radians) * 46}%`;
  }).join(", ")})`;
  return (
    <div style={{ ...column, gap: 4 }}>
      <div
        onPointerDown={(event) => { start.current = { x: event.clientX, y: event.clientY, ax: angle.x, ay: angle.y }; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={(event) => { if (start.current) setAngle({ x: Math.max(-60, Math.min(60, start.current.ax - (event.clientY - start.current.y) * 0.6)), y: Math.max(-80, Math.min(80, start.current.ay + (event.clientX - start.current.x) * 0.6)) }); }}
        onPointerUp={() => { start.current = null; }}
        style={{ ...panel, width: 170, height: 86, display: "grid", placeItems: "center", cursor: "grab", touchAction: "none" }}
      >
        <span style={{ width: size, height: size, background: `linear-gradient(135deg, var(--accent), color-mix(in oklab, var(--accent) 20%, #111))`, clipPath: clip, transform: `perspective(320px) rotateX(${angle.x}deg) rotateY(${angle.y}deg)` }} />
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{sides} {en ? "sides" : "lados"} · {Math.round(angle.x)}° / {Math.round(angle.y)}°</span>
    </div>
  );
}

/** Unit 20 — Babylon.js */
function SceneTree({ cfg, en, duration }: EngineProps) {
  const count = Math.max(2, Math.min(5, cfg.density + 1));
  const nodes = (en ? ["Root", "Camera", "Light", "Mesh", "Material"] : ["Raiz", "Câmara", "Luz", "Malha", "Material"]).slice(0, count);
  const [active, setActive] = useState(1);
  const transforms = [
    "translate(0, 0) scale(1)",
    "translate(8px, -6px) scale(1.05)",
    "translate(-10px, -4px) scale(0.95)",
    "translate(6px, 8px) scale(0.9)",
    "translate(-4px, 6px) scale(1.02)",
  ];
  return (
    <div style={{ ...column, width: 190, gap: 4 + cfg.density }}>
      <div style={{ display: "flex", gap: 8, width: "100%", alignItems: "center" }}>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 3, flex: 1 }}>
          {nodes.map((label, index) => (
            <li key={label}><button type="button" onClick={() => setActive(index)} aria-pressed={active === index} style={{ ...smallButton(active === index), width: "100%", textAlign: "left", paddingLeft: 4 + index * 6 }}>{index > 0 ? "└ " : ""}{label}</button></li>
          ))}
        </ul>
        <div style={{ ...panel, width: 72, height: 62, display: "grid", placeItems: "center", perspective: 260 }}>
          <span style={{ width: 24, height: 24, borderRadius: 5, background: "var(--accent)", transform: `${transforms[active] ?? transforms[0]} rotateY(${active * 18}deg)`, transitionProperty: "transform", transitionDuration: duration }} />
        </div>
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-muted)" }}>{nodes[active]} · {en ? "node selected" : "nó selecionado"}</span>
    </div>
  );
}

function PbrTuner({ cfg, en, duration }: EngineProps) {
  const [rough, setRough] = useState(true);
  const [metal, setMetal] = useState(true);
  const [emit, setEmit] = useState(false);
  const size = 54 + cfg.density * 8;
  return (
    <div style={{ ...column, gap: 4 + cfg.density }}>
      <div style={{ ...panel, width: 176, height: 82, display: "grid", placeItems: "center" }}>
        <span style={{ width: size, height: size, borderRadius: "50%", background: metal ? "linear-gradient(135deg, #f8fafc, var(--accent) 35%, #111 55%, var(--accent) 80%, #f8fafc)" : "radial-gradient(circle at 35% 30%, #ffffff88, var(--accent) 55%, #111)", boxShadow: emit ? `0 0 ${size * 0.5}px var(--accent)` : `inset 0 0 ${rough ? 18 : 4}px #000a`, opacity: rough ? 0.85 : 1, transitionProperty: "box-shadow, opacity", transitionDuration: duration }} />
      </div>
      <div style={row}>
        <button type="button" onClick={() => setRough((value) => !value)} aria-pressed={rough} style={smallButton(rough)}>{en ? "Rough" : "Rugoso"}: {rough ? "on" : "off"}</button>
        <button type="button" onClick={() => setMetal((value) => !value)} aria-pressed={metal} style={smallButton(metal)}>{en ? "Metal" : "Metal"}: {metal ? "on" : "off"}</button>
        <button type="button" onClick={() => setEmit((value) => !value)} aria-pressed={emit} style={smallButton(emit)}>{en ? "Emit" : "Emite"}: {emit ? "on" : "off"}</button>
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{size}px · PBR</span>
    </div>
  );
}

function CameraPath({ cfg, en, duration }: EngineProps) {
  const landmarks = Math.max(1, Math.min(3, cfg.density));
  const [progress, setProgress] = useState(30);
  const steps = landmarks + 1;
  const position = (progress / 100) * steps;
  const x = (position - steps / 2) * 34;
  const scale = 0.75 + (progress / 100) * 0.4;
  const active = Math.min(landmarks - 1, Math.floor((progress / 100) * landmarks));
  const labels = en ? ["Hero", "Feature", "Footer"] : ["Hero", "Funcionalidade", "Rodapé"];
  return (
    <div style={{ ...column, width: 188, gap: 4 + cfg.density }}>
      <div style={{ ...panel, width: "100%", height: 58, display: "grid", placeItems: "center", overflow: "hidden", perspective: 300 }}>
        <span style={{ width: 30, height: 30, borderRadius: 7, background: "var(--accent)", transform: `translateX(${x}px) scale(${scale}) rotate(${progress * 0.5}deg)`, transitionProperty: "transform", transitionDuration: duration }} />
      </div>
      <div style={row} aria-hidden="true">
        {labels.slice(0, landmarks).map((label, index) => <span key={label} style={{ ...smallButton(active === index), padding: "2px 5px", fontSize: 8.5 }}>{label}</span>)}
      </div>
      <input type="range" min={0} max={100} value={progress} onChange={(event) => setProgress(Number(event.target.value))} aria-label={en ? "Camera path progress" : "Progresso do caminho de câmara"} style={{ width: "100%", accentColor: "var(--accent)" }} />
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{progress}% · {labels[active]} · {landmarks} {en ? "landmarks" : "marcos"}</span>
    </div>
  );
}

export const MOTION_ENGINE_MAP: Record<string, EngineComponent> = {
  "spring-layout": SpringLayout,
  "drag-snap": DragSnap,
  "stagger-presence": StaggerPresence,
  "auto-layout": AutoLayout,
  "constraints-resize": ConstraintsResize,
  "variables-mode": VariablesMode,
  "scroll-stack": ScrollStack,
  "variant-card": VariantCard,
  "responsive-frame": ResponsiveFrame,
  "grid-overlay": GridOverlay,
  "token-switch": TokenSwitch,
  "contrast-check": ContrastCheck,
  "orbit-viewport": OrbitViewport,
  "modifier-stack": ModifierStack,
  "keyframe-dope": KeyframeDope,
  "camera-orbit": CameraOrbit,
  "hotspot-tour": HotspotTour,
  "physics-drop": PhysicsDrop,
  "state-inputs": StateInputs,
  "timeline-clip": TimelineClip,
  "transition-graph": TransitionGraph,
  "timeline-scrub": TimelineScrub,
  "stagger-grid": StaggerGrid,
  "draw-path": DrawPath,
  "material-switch": MaterialSwitch,
  "light-rig": LightRig,
  "orbit-geometry": OrbitGeometry,
  "scene-tree": SceneTree,
  "pbr-tuner": PbrTuner,
  "camera-path": CameraPath,
};
