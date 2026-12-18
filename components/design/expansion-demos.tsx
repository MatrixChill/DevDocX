"use client";

import { useRef, useState } from "react";
import type { ComponentDemo } from "@/lib/components";

/**
 * Original demonstrations for the second batch of design platforms.
 *
 * Each case shows the mechanism named by the component: a spring, a drag
 * gesture, a frame selection, a layout grid, a viewport orbit, a state machine,
 * a timeline scrub, a PBR light control, a pricing toggle or a form state.
 * They are DevDocX recreations, not copies of upstream code.
 */
export function ExpansionDemo({ kind }: { kind: ComponentDemo }) {
  switch (kind) {
    case "spring":
      return <SpringDemo />;
    case "gesture":
      return <GestureDemo />;
    case "figma-frame":
      return <FrameDemo />;
    case "figma-variables":
      return <VariablesDemo />;
    case "framer-scroll":
      return <ScrollTransformDemo />;
    case "framer-stack":
      return <StackDemo />;
    case "penpot-grid":
      return <GridDemo />;
    case "penpot-tokens":
      return <TokensDemo />;
    case "blender-viewport":
      return <ViewportDemo />;
    case "blender-modifier":
      return <ModifierDemo />;
    case "spline-scene":
      return <SplineSceneDemo />;
    case "spline-event":
      return <SplineEventDemo />;
    case "rive-state":
      return <RiveStateDemo />;
    case "rive-timeline":
      return <RiveTimelineDemo />;
    case "gsap-timeline":
      return <TimelineDemo />;
    case "gsap-scroll":
      return <ScrollPinDemo />;
    case "three-material":
      return <MaterialDemo />;
    case "three-light":
      return <LightDemo />;
    case "babylon-scene":
      return <BabylonSceneDemo />;
    case "babylon-physics":
      return <PhysicsDemo />;
    case "uiverse-switch":
      return <SwitchDemo />;
    case "uiverse-loader":
      return <LoaderDemo />;
    case "21st-pricing":
      return <PricingDemo />;
    case "21st-testimonial":
      return <TestimonialDemo />;
    case "codrops-reveal":
      return <RevealDemo />;
    case "codrops-scramble":
      return <ScrambleDemo />;
    case "tw-hero":
      return <HeroBlockDemo />;
    case "tw-shell":
      return <ShellDemo />;
    case "hyperui-cta":
      return <CtaDemo />;
    case "hyperui-newsletter":
      return <NewsletterDemo />;
    case "shadcn-dialog":
      return <DialogDemo />;
    case "shadcn-select":
      return <SelectDemo />;
    case "shadcn-progress":
      return <ProgressDemo />;
    case "shadcn-alert":
      return <AlertDemo />;
    default:
      return <div className="ddx-demo" />;
  }
}

function SpringDemo() {
  const [pressed, setPressed] = useState(false);
  return (
    <div className="ddx-demo ddx-demo-center">
      <button
        type="button"
        onClick={() => setPressed((value) => !value)}
        style={{
          transform: pressed ? "scale(1.12) translateY(-4px)" : "scale(1)",
          transition: "transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)",
          border: "1px solid var(--accent)",
          background: pressed ? "var(--accent)" : "transparent",
          color: pressed ? "var(--accent-ink)" : "var(--fg)",
          borderRadius: 999,
          padding: "8px 16px",
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        {pressed ? "spring · 1.12" : "spring · 1.00"}
      </button>
      <span className="ddx-demo-label">spring · cubic-bezier</span>
    </div>
  );
}

function GestureDemo() {
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<number | null>(null);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div
        role="presentation"
        onPointerDown={(event) => {
          start.current = event.clientX - x;
          setDragging(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (start.current === null) return;
          setX(Math.max(-70, Math.min(70, event.clientX - start.current)));
        }}
        onPointerUp={() => {
          start.current = null;
          setDragging(false);
          setX(0);
        }}
        style={{
          transform: `translateX(${x}px)`,
          transition: dragging ? "none" : "transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1)",
          border: "1px solid var(--line-strong)",
          borderRadius: 10,
          padding: "10px 14px",
          background: "var(--surface-2)",
          cursor: "grab",
          fontSize: 12,
          touchAction: "none",
        }}
      >
        ↔ arrasta-me
      </div>
      <span className="ddx-demo-label">gesture · drag + snap</span>
    </div>
  );
}

function FrameDemo() {
  const [selected, setSelected] = useState(true);
  return (
    <div className="ddx-demo ddx-demo-center">
      <button
        type="button"
        onClick={() => setSelected((value) => !value)}
        aria-pressed={selected}
        style={{
          position: "relative",
          width: 150,
          height: 78,
          border: selected ? "1.5px solid var(--accent)" : "1px solid var(--line-strong)",
          borderRadius: 6,
          background: "var(--surface-2)",
          color: "var(--fg)",
          fontSize: 11,
        }}
      >
        <span style={{ position: "absolute", inset: 10, border: "1px dashed var(--line-strong)", borderRadius: 4 }} />
        <span style={{ position: "absolute", left: 8, top: -18, color: "var(--accent)", fontFamily: "monospace", fontSize: 10 }}>
          {selected ? "Frame 1440 × 900" : "Frame"}
        </span>
        {selected &&
          [
            ["-4px", "-4px"],
            ["-4px", "calc(100% - 4px)"],
            ["calc(100% - 4px)", "-4px"],
            ["calc(100% - 4px)", "calc(100% - 4px)"],
          ].map(([left, top]) => (
            <span
              key={`${left}-${top}`}
              style={{
                position: "absolute",
                left,
                top,
                width: 8,
                height: 8,
                border: "1.5px solid var(--accent)",
                background: "var(--surface)",
              }}
            />
          ))}
      </button>
      <span className="ddx-demo-label">frame · selection handles</span>
    </div>
  );
}

function VariablesDemo() {
  const [active, setActive] = useState(0);
  const tokens = [
    { name: "surface", value: "#101410" },
    { name: "accent", value: "#3dff86" },
    { name: "ink", value: "#eef4ee" },
  ];
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ display: "flex", gap: 8 }}>
        {tokens.map((token, index) => (
          <button
            key={token.name}
            type="button"
            onClick={() => setActive(index)}
            aria-pressed={active === index}
            style={{
              width: 46,
              height: 46,
              borderRadius: 10,
              background: token.value,
              border: active === index ? "2px solid var(--accent)" : "1px solid var(--line-strong)",
              cursor: "pointer",
            }}
            aria-label={`${token.name} ${token.value}`}
          />
        ))}
      </div>
      <code style={{ fontSize: 11, color: "var(--fg-muted)" }}>
        --{tokens[active]!.name}: {tokens[active]!.value}
      </code>
      <span className="ddx-demo-label">variables · colour modes</span>
    </div>
  );
}

function ScrollTransformDemo() {
  const [progress, setProgress] = useState(35);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div
        style={{
          width: 120,
          height: 64,
          borderRadius: 10,
          border: "1px solid var(--line-strong)",
          background: "linear-gradient(135deg, var(--accent), transparent)",
          transform: `perspective(500px) rotateX(${(progress - 50) * 0.25}deg) translateY(${(50 - progress) * 0.2}px)`,
          transition: "transform 120ms linear",
        }}
      />
      <input
        type="range"
        min={0}
        max={100}
        value={progress}
        onChange={(event) => setProgress(Number(event.target.value))}
        aria-label="Scroll progress"
        style={{ width: 150, accentColor: "var(--accent)" }}
      />
      <span className="ddx-demo-label">scroll transform · {progress}%</span>
    </div>
  );
}

function StackDemo() {
  const [width, setWidth] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const widths = { desktop: 190, tablet: 140, mobile: 86 } as const;
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ display: "flex", gap: 4 }}>
        {(["desktop", "tablet", "mobile"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setWidth(mode)}
            aria-pressed={width === mode}
            style={{
              border: "1px solid var(--line-strong)",
              borderRadius: 6,
              padding: "3px 7px",
              fontSize: 10,
              background: width === mode ? "var(--accent)" : "transparent",
              color: width === mode ? "var(--accent-ink)" : "var(--fg-muted)",
            }}
          >
            {mode}
          </button>
        ))}
      </div>
      <div
        style={{
          width: widths[width],
          display: "grid",
          gridTemplateColumns: width === "mobile" ? "1fr" : "1fr 1fr",
          gap: 6,
          transition: "width 240ms ease",
        }}
      >
        {[0, 1, 2].map((item) => (
          <span key={item} style={{ height: 26, borderRadius: 6, border: "1px solid var(--line-strong)", background: "var(--surface-2)" }} />
        ))}
      </div>
      <span className="ddx-demo-label">responsive stack · {width}</span>
    </div>
  );
}

function GridDemo() {
  const [columns, setColumns] = useState(6);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div
        style={{
          position: "relative",
          width: 190,
          height: 78,
          borderRadius: 8,
          border: "1px solid var(--line-strong)",
          background: "var(--surface-2)",
          display: "grid",
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: 4,
          padding: 8,
        }}
      >
        {Array.from({ length: columns }, (_, index) => (
          <span key={index} style={{ background: "color-mix(in oklab, var(--accent) 22%, transparent)", borderRadius: 2 }} />
        ))}
      </div>
      <input
        type="range"
        min={2}
        max={12}
        value={columns}
        onChange={(event) => setColumns(Number(event.target.value))}
        aria-label="Grid columns"
        style={{ width: 150, accentColor: "var(--accent)" }}
      />
      <span className="ddx-demo-label">layout grid · {columns} colunas</span>
    </div>
  );
}

function TokensDemo() {
  const [dark, setDark] = useState(true);
  const tokens = dark
    ? { bg: "#0d120e", fg: "#eef4ee", accent: "#3dff86" }
    : { bg: "#f4f7f2", fg: "#142016", accent: "#0b7a3b" };
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ display: "flex", gap: 6, padding: 10, borderRadius: 10, background: tokens.bg, border: "1px solid var(--line-strong)" }}>
        {[tokens.bg, tokens.fg, tokens.accent].map((color) => (
          <span key={color} style={{ width: 28, height: 28, borderRadius: 6, background: color, border: "1px solid var(--line)" }} />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setDark((value) => !value)}
        style={{ border: "1px solid var(--line-strong)", borderRadius: 6, padding: "3px 8px", fontSize: 10, color: "var(--fg-muted)" }}
      >
        {dark ? "modo escuro" : "modo claro"}
      </button>
      <span className="ddx-demo-label">token set · light / dark</span>
    </div>
  );
}

function ViewportDemo() {
  const [rot, setRot] = useState({ x: -18, y: 32 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  return (
    <div
      className="ddx-demo ddx-demo-center"
      style={{ cursor: "grab", touchAction: "none" }}
      onPointerDown={(event) => {
        drag.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        setRot((value) => ({
          x: value.x - (event.clientY - drag.current!.y) * 0.4,
          y: value.y + (event.clientX - drag.current!.x) * 0.4,
        }));
        drag.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
    >
      <div style={{ perspective: 500 }}>
        <div
          style={{
            width: 64,
            height: 64,
            transformStyle: "preserve-3d",
            transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
            position: "relative",
          }}
        >
          {[
            ["translateZ(32px)", "var(--accent)"],
            ["rotateY(180deg) translateZ(32px)", "var(--copper)"],
            ["rotateY(90deg) translateZ(32px)", "var(--fg-muted)"],
            ["rotateY(-90deg) translateZ(32px)", "var(--fg-faint)"],
            ["rotateX(90deg) translateZ(32px)", "var(--accent)"],
            ["rotateX(-90deg) translateZ(32px)", "var(--copper)"],
          ].map(([transform, color], index) => (
            <span
              key={index}
              style={{
                position: "absolute",
                inset: 0,
                transform,
                border: `1px solid ${color}`,
                background: "color-mix(in oklab, var(--accent) 8%, transparent)",
              }}
            />
          ))}
        </div>
      </div>
      <span className="ddx-demo-label">viewport · orbit drag</span>
    </div>
  );
}

function ModifierDemo() {
  const [count, setCount] = useState(4);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 56 }}>
        {Array.from({ length: count }, (_, index) => (
          <span
            key={index}
            style={{
              width: 14,
              height: 14 + index * 7,
              borderRadius: 4,
              background: "color-mix(in oklab, var(--accent) 55%, transparent)",
              border: "1px solid var(--accent)",
              transition: "height 220ms ease",
            }}
          />
        ))}
      </div>
      <input
        type="range"
        min={1}
        max={8}
        value={count}
        onChange={(event) => setCount(Number(event.target.value))}
        aria-label="Array count"
        style={{ width: 150, accentColor: "var(--accent)" }}
      />
      <span className="ddx-demo-label">modifier stack · array ×{count}</span>
    </div>
  );
}

function SplineSceneDemo() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  return (
    <div
      className="ddx-demo ddx-demo-center"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setTilt({
          x: ((event.clientX - rect.left) / rect.width - 0.5) * 24,
          y: ((event.clientY - rect.top) / rect.height - 0.5) * -24,
        });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div
        style={{
          width: 78,
          height: 78,
          borderRadius: "50%",
          background: "radial-gradient(circle at 32% 28%, var(--accent), transparent 58%), radial-gradient(circle at 70% 72%, var(--copper), transparent 55%), var(--surface-2)",
          border: "1px solid var(--line-strong)",
          transform: `perspective(420px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
          transition: "transform 120ms ease-out",
          boxShadow: "0 18px 40px -18px var(--accent)",
        }}
      />
      <span className="ddx-demo-label">spline scene · pointer tilt</span>
    </div>
  );
}

function SplineEventDemo() {
  const [active, setActive] = useState(false);
  return (
    <div className="ddx-demo ddx-demo-center">
      <button
        type="button"
        onClick={() => setActive((value) => !value)}
        aria-pressed={active}
        style={{
          width: 78,
          height: 78,
          borderRadius: 18,
          border: "1px solid var(--accent)",
          background: active ? "var(--accent)" : "var(--surface-2)",
          color: active ? "var(--accent-ink)" : "var(--fg)",
          transform: active ? "rotate(8deg) scale(1.06)" : "none",
          transition: "all 260ms cubic-bezier(0.34, 1.56, 0.64, 1)",
          fontSize: 11,
          fontWeight: 600,
        }}
      >
        {active ? "ON" : "OFF"}
      </button>
      <span className="ddx-demo-label">event trigger · click state</span>
    </div>
  );
}

function RiveStateDemo() {
  const [active, setActive] = useState(false);
  return (
    <div className="ddx-demo ddx-demo-center">
      <button
        type="button"
        onClick={() => setActive((value) => !value)}
        aria-pressed={active}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          border: "1px solid var(--line-strong)",
          borderRadius: 999,
          padding: "8px 14px",
          background: "var(--surface-2)",
          color: "var(--fg)",
          fontSize: 11,
        }}
      >
        <span
          style={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            background: active ? "var(--accent)" : "var(--fg-faint)",
            transform: active ? "scale(1.1)" : "scale(0.85)",
            transition: "all 300ms cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        />
        {active ? "active" : "idle"}
      </button>
      <span className="ddx-demo-label">state machine · idle ↔ active</span>
    </div>
  );
}

function RiveTimelineDemo() {
  const [progress, setProgress] = useState(40);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ width: 150, height: 8, borderRadius: 999, background: "var(--surface-2)", overflow: "hidden" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: "var(--accent)", transition: "width 100ms linear" }} />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={progress}
        onChange={(event) => setProgress(Number(event.target.value))}
        aria-label="Timeline progress"
        style={{ width: 150, accentColor: "var(--accent)" }}
      />
      <span className="ddx-demo-label">timeline · frame {progress}%</span>
    </div>
  );
}

function TimelineDemo() {
  const [progress, setProgress] = useState(30);
  const steps = ["entrada", "ênfase", "saída"];
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ display: "flex", gap: 6 }}>
        {steps.map((step, index) => {
          const active = progress >= index * 33;
          return (
            <span
              key={step}
              style={{
                padding: "6px 9px",
                borderRadius: 6,
                border: "1px solid var(--line-strong)",
                background: active ? "var(--accent)" : "transparent",
                color: active ? "var(--accent-ink)" : "var(--fg-muted)",
                fontSize: 10,
                transition: "all 160ms ease",
              }}
            >
              {step}
            </span>
          );
        })}
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={progress}
        onChange={(event) => setProgress(Number(event.target.value))}
        aria-label="Timeline scrub"
        style={{ width: 150, accentColor: "var(--accent)" }}
      />
      <span className="ddx-demo-label">timeline · scrub {progress}%</span>
    </div>
  );
}

function ScrollPinDemo() {
  const [progress, setProgress] = useState(0);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div
        onScroll={(event) => {
          const el = event.currentTarget;
          setProgress(Math.round((el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)) * 100));
        }}
        style={{ width: 170, height: 64, overflowY: "auto", border: "1px solid var(--line-strong)", borderRadius: 8, padding: 8, background: "var(--surface-2)" }}
      >
        <div style={{ height: 120, display: "grid", placeItems: "center", fontSize: 11, color: "var(--fg-muted)" }}>
          pinned · {progress}%
        </div>
        <div style={{ height: 120, display: "grid", placeItems: "center", fontSize: 11, color: "var(--fg-faint)" }}>scroll ↓</div>
      </div>
      <span className="ddx-demo-label">scroll trigger · pinned progress</span>
    </div>
  );
}

function MaterialDemo() {
  const [roughness, setRoughness] = useState(20);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div
        style={{
          width: 74,
          height: 74,
          borderRadius: "50%",
          background: `radial-gradient(circle at 32% 28%, color-mix(in oklab, var(--fg) ${100 - roughness}%, transparent), var(--accent) 55%, var(--surface-2) 100%)`,
          border: "1px solid var(--line-strong)",
          filter: `saturate(${1.2 - roughness / 200})`,
          boxShadow: `0 12px 30px -14px var(--accent)`,
        }}
      />
      <input
        type="range"
        min={0}
        max={100}
        value={roughness}
        onChange={(event) => setRoughness(Number(event.target.value))}
        aria-label="Roughness"
        style={{ width: 150, accentColor: "var(--accent)" }}
      />
      <span className="ddx-demo-label">PBR material · roughness {roughness}%</span>
    </div>
  );
}

function LightDemo() {
  const [angle, setAngle] = useState(45);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div
        style={{
          width: 74,
          height: 74,
          borderRadius: "50%",
          background: `radial-gradient(circle at ${angle}% 30%, var(--fg), var(--accent) 45%, var(--surface-2) 85%)`,
          border: "1px solid var(--line-strong)",
        }}
      />
      <input
        type="range"
        min={0}
        max={100}
        value={angle}
        onChange={(event) => setAngle(Number(event.target.value))}
        aria-label="Light angle"
        style={{ width: 150, accentColor: "var(--accent)" }}
      />
      <span className="ddx-demo-label">light rig · angle {angle}%</span>
    </div>
  );
}

function BabylonSceneDemo() {
  const [running, setRunning] = useState(true);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ perspective: 400 }}>
        <div
          style={{
            width: 58,
            height: 58,
            border: "1px solid var(--accent)",
            background: "color-mix(in oklab, var(--accent) 12%, transparent)",
            transform: "rotateX(24deg) rotateY(36deg)",
            animation: running ? "ddx-exp-spin 5s linear infinite" : "none",
          }}
        />
      </div>
      <button
        type="button"
        onClick={() => setRunning((value) => !value)}
        style={{ border: "1px solid var(--line-strong)", borderRadius: 6, padding: "3px 8px", fontSize: 10, color: "var(--fg-muted)" }}
      >
        {running ? "pausar" : "continuar"}
      </button>
      <span className="ddx-demo-label">engine scene · render loop</span>
    </div>
  );
}

function PhysicsDemo() {
  const [drops, setDrops] = useState(0);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ display: "flex", gap: 5, alignItems: "flex-end", height: 54 }}>
        {Array.from({ length: Math.min(5, drops) }, (_, index) => (
          <span
            key={index}
            style={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              background: "var(--accent)",
              animation: "ddx-exp-drop 520ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setDrops((value) => (value >= 5 ? 1 : value + 1))}
        style={{ border: "1px solid var(--accent)", borderRadius: 6, padding: "4px 9px", fontSize: 10, color: "var(--accent)" }}
      >
        largar esfera
      </button>
      <span className="ddx-demo-label">physics · drop {drops}/5</span>
    </div>
  );
}

function SwitchDemo() {
  const [on, setOn] = useState(true);
  return (
    <div className="ddx-demo ddx-demo-center">
      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: "var(--fg-muted)" }}>
        <input type="checkbox" checked={on} onChange={(event) => setOn(event.target.checked)} style={{ position: "absolute", opacity: 0 }} />
        <span
          style={{
            width: 42,
            height: 24,
            borderRadius: 999,
            background: on ? "var(--accent)" : "var(--surface-2)",
            border: "1px solid var(--line-strong)",
            padding: 2,
            display: "flex",
            justifyContent: on ? "flex-end" : "flex-start",
            transition: "all 180ms ease",
          }}
        >
          <span style={{ width: 18, height: 18, borderRadius: "50%", background: on ? "var(--accent-ink)" : "var(--fg-muted)" }} />
        </span>
        {on ? "ativo" : "inativo"}
      </label>
      <span className="ddx-demo-label">switch · checkbox real</span>
    </div>
  );
}

function LoaderDemo() {
  const [speed, setSpeed] = useState(1);
  return (
    <div className="ddx-demo ddx-demo-center">
      <span
        style={{
          width: 34,
          height: 34,
          borderRadius: "50%",
          border: "3px solid var(--surface-2)",
          borderTopColor: "var(--accent)",
          animation: `ddx-exp-spin ${1.1 / speed}s linear infinite`,
        }}
      />
      <input
        type="range"
        min={0.5}
        max={2}
        step={0.5}
        value={speed}
        onChange={(event) => setSpeed(Number(event.target.value))}
        aria-label="Loader speed"
        style={{ width: 130, accentColor: "var(--accent)" }}
      />
      <span className="ddx-demo-label">loader · {speed}×</span>
    </div>
  );
}

function PricingDemo() {
  const [yearly, setYearly] = useState(false);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ width: 170, border: "1px solid var(--line-strong)", borderRadius: 10, padding: 10, background: "var(--surface-2)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--fg-muted)" }}>
          <span>Pro</span>
          <button type="button" onClick={() => setYearly((value) => !value)} style={{ color: "var(--accent)", fontSize: 10 }}>
            {yearly ? "anual" : "mensal"}
          </button>
        </div>
        <p style={{ margin: "6px 0 0", fontSize: 20, fontWeight: 700 }}>{yearly ? "€190" : "€19"}</p>
        <p style={{ margin: 0, fontSize: 10, color: "var(--fg-faint)" }}>{yearly ? "por ano" : "por mês"}</p>
      </div>
      <span className="ddx-demo-label">pricing · billing toggle</span>
    </div>
  );
}

function TestimonialDemo() {
  const [index, setIndex] = useState(0);
  const quotes = [
    { text: "“Poupei uma semana.”", name: "Ana F." },
    { text: "“O código ficou mais claro.”", name: "Rui M." },
  ];
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ width: 190, border: "1px solid var(--line-strong)", borderRadius: 10, padding: 10, background: "var(--surface-2)" }}>
        <p style={{ margin: 0, fontSize: 12 }}>{quotes[index]!.text}</p>
        <p style={{ margin: "4px 0 0", fontSize: 10, color: "var(--fg-faint)" }}>{quotes[index]!.name}</p>
      </div>
      <button
        type="button"
        onClick={() => setIndex((value) => (value + 1) % quotes.length)}
        style={{ border: "1px solid var(--line-strong)", borderRadius: 6, padding: "3px 8px", fontSize: 10, color: "var(--fg-muted)" }}
      >
        próximo testemunho
      </button>
      <span className="ddx-demo-label">testimonial · carousel state</span>
    </div>
  );
}

function RevealDemo() {
  const [value, setValue] = useState(55);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ position: "relative", width: 170, height: 68, borderRadius: 8, overflow: "hidden", border: "1px solid var(--line-strong)" }}>
        <div style={{ position: "absolute", inset: 0, background: "var(--surface-2)" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, var(--accent), var(--copper))",
            clipPath: `inset(0 ${100 - value}% 0 0)`,
          }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => setValue(Number(event.target.value))}
        aria-label="Reveal progress"
        style={{ width: 150, accentColor: "var(--accent)" }}
      />
      <span className="ddx-demo-label">image reveal · clip-path {value}%</span>
    </div>
  );
}

function ScrambleDemo() {
  const [text, setText] = useState("LER O CÓDIGO");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  function scramble() {
    if (timer.current) clearInterval(timer.current);
    const final = "LER O CÓDIGO";
    const glyphs = "ABCDEF0123456789#$%&";
    let frame = 0;
    timer.current = setInterval(() => {
      frame += 1;
      setText(
        Array.from(final)
          .map((char, index) => (index < frame ? char : glyphs[(index * 7 + frame * 13) % glyphs.length] ?? char))
          .join(""),
      );
      if (frame >= final.length) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
      }
    }, 55);
  }
  return (
    <div className="ddx-demo ddx-demo-center">
      <code style={{ fontSize: 13, letterSpacing: "0.08em", color: "var(--accent)" }}>{text}</code>
      <button
        type="button"
        onClick={scramble}
        style={{ border: "1px solid var(--line-strong)", borderRadius: 6, padding: "3px 8px", fontSize: 10, color: "var(--fg-muted)" }}
      >
        repetir
      </button>
      <span className="ddx-demo-label">text scramble · glyph swap</span>
    </div>
  );
}

function HeroBlockDemo() {
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ width: 190, border: "1px solid var(--line-strong)", borderRadius: 10, padding: 10, background: "var(--surface-2)" }}>
        <span style={{ display: "block", height: 6, width: 54, borderRadius: 999, background: "var(--accent)" }} />
        <p style={{ margin: "7px 0 0", fontSize: 13, fontWeight: 700 }}>Constrói mais depressa.</p>
        <p style={{ margin: "3px 0 0", fontSize: 10, color: "var(--fg-muted)" }}>Bloco de marketing responsivo.</p>
        <span style={{ display: "inline-block", marginTop: 7, padding: "4px 8px", borderRadius: 6, background: "var(--accent)", color: "var(--accent-ink)", fontSize: 10, fontWeight: 600 }}>
          Começar
        </span>
      </div>
      <span className="ddx-demo-label">marketing hero · block</span>
    </div>
  );
}

function ShellDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ width: 190, height: 78, display: "grid", gridTemplateColumns: open ? "46px 1fr" : "1fr", gap: 6, border: "1px solid var(--line-strong)", borderRadius: 8, padding: 6, background: "var(--surface-2)" }}>
        {open && <span style={{ borderRadius: 5, background: "color-mix(in oklab, var(--accent) 20%, transparent)", border: "1px solid var(--accent)" }} />}
        <span style={{ borderRadius: 5, border: "1px dashed var(--line-strong)" }} />
      </div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        style={{ border: "1px solid var(--line-strong)", borderRadius: 6, padding: "3px 8px", fontSize: 10, color: "var(--fg-muted)" }}
      >
        {open ? "fechar barra" : "abrir barra"}
      </button>
      <span className="ddx-demo-label">app shell · sidebar toggle</span>
    </div>
  );
}

function CtaDemo() {
  const [done, setDone] = useState(false);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div style={{ width: 190, borderRadius: 10, border: "1px solid var(--accent)", padding: 10, background: "color-mix(in oklab, var(--accent) 8%, transparent)" }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 600 }}>Pronto para começar?</p>
        <button
          type="button"
          onClick={() => setDone(true)}
          style={{ marginTop: 6, border: 0, borderRadius: 6, padding: "5px 9px", background: "var(--accent)", color: "var(--accent-ink)", fontSize: 10, fontWeight: 600 }}
        >
          {done ? "Pedido registado localmente" : "Quero saber mais"}
        </button>
      </div>
      <span className="ddx-demo-label">CTA banner · local state</span>
    </div>
  );
}

function NewsletterDemo() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <div className="ddx-demo ddx-demo-center">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (email.includes("@")) setSent(true);
        }}
        style={{ display: "flex", gap: 5, width: 190 }}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="email@exemplo.invalid"
          aria-label="Email"
          style={{ minWidth: 0, flex: 1, border: "1px solid var(--line-strong)", borderRadius: 6, padding: "5px 7px", fontSize: 10, background: "var(--surface-2)", color: "var(--fg)" }}
        />
        <button type="submit" style={{ border: 0, borderRadius: 6, padding: "5px 8px", background: "var(--accent)", color: "var(--accent-ink)", fontSize: 10, fontWeight: 600 }}>
          Subscrever
        </button>
      </form>
      <span className="ddx-demo-label">{sent ? "newsletter · nada foi enviado" : "newsletter · validação local"}</span>
    </div>
  );
}

function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="ddx-demo ddx-demo-center">
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{ border: "1px solid var(--accent)", borderRadius: 6, padding: "5px 9px", fontSize: 10, color: "var(--accent)" }}
      >
        Abrir diálogo
      </button>
      {open && (
        <div role="dialog" aria-label="Diálogo de demonstração" style={{ position: "absolute", inset: 12, display: "grid", placeItems: "center", background: "color-mix(in oklab, var(--bg) 72%, transparent)", borderRadius: 8 }}>
          <div style={{ width: 170, borderRadius: 10, border: "1px solid var(--line-strong)", background: "var(--surface)", padding: 10 }}>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 600 }}>Confirmar ação</p>
            <p style={{ margin: "3px 0 8px", fontSize: 10, color: "var(--fg-muted)" }}>Diálogo local, sem rede.</p>
            <button type="button" onClick={() => setOpen(false)} style={{ border: 0, borderRadius: 6, padding: "4px 8px", background: "var(--accent)", color: "var(--accent-ink)", fontSize: 10, fontWeight: 600 }}>
              Fechar
            </button>
          </div>
        </div>
      )}
      <span className="ddx-demo-label">dialog · focusable action</span>
    </div>
  );
}

function SelectDemo() {
  const [value, setValue] = useState("design");
  return (
    <div className="ddx-demo ddx-demo-center">
      <select
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label="Área"
        style={{ border: "1px solid var(--line-strong)", borderRadius: 6, padding: "5px 8px", fontSize: 11, background: "var(--surface-2)", color: "var(--fg)" }}
      >
        <option value="design">Design</option>
        <option value="frontend">Frontend</option>
        <option value="ai">IA</option>
      </select>
      <span className="ddx-demo-label">select · {value}</span>
    </div>
  );
}

function ProgressDemo() {
  const [value, setValue] = useState(60);
  return (
    <div className="ddx-demo ddx-demo-center">
      <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} style={{ width: 160, height: 8, borderRadius: 999, background: "var(--surface-2)", overflow: "hidden" }}>
        <div style={{ width: `${value}%`, height: "100%", background: "var(--accent)", transition: "width 160ms ease" }} />
      </div>
      <input type="range" min={0} max={100} value={value} onChange={(event) => setValue(Number(event.target.value))} aria-label="Progresso" style={{ width: 150, accentColor: "var(--accent)" }} />
      <span className="ddx-demo-label">progress · {value}%</span>
    </div>
  );
}

function AlertDemo() {
  const [visible, setVisible] = useState(true);
  return (
    <div className="ddx-demo ddx-demo-center">
      {visible ? (
        <div role="status" style={{ width: 180, borderRadius: 8, border: "1px solid var(--accent)", background: "color-mix(in oklab, var(--accent) 8%, transparent)", padding: 8, fontSize: 10 }}>
          <strong style={{ display: "block", fontSize: 11 }}>Guardado localmente</strong>
          <span style={{ color: "var(--fg-muted)" }}>Nada saiu do browser.</span>
          <button type="button" onClick={() => setVisible(false)} style={{ marginLeft: 6, color: "var(--accent)", fontSize: 10 }}>
            fechar
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setVisible(true)} style={{ border: "1px solid var(--line-strong)", borderRadius: 6, padding: "4px 8px", fontSize: 10, color: "var(--fg-muted)" }}>
          Mostrar alerta
        </button>
      )}
      <span className="ddx-demo-label">alert · dismissible</span>
    </div>
  );
}
