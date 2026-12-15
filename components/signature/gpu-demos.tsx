"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useShaderStage, type StageGate, type StagePhase } from "@/lib/use-shader-stage";
import { hexRgb } from "@/lib/stage-loop";
import type { SignatureValues } from "@/lib/signature-lab";
import {
  FLUID_ORB_FRAGMENT,
  GLASS_ORB_FRAGMENT,
  HOLO_FRAGMENT,
  PROCEDURAL_FRAGMENT,
} from "@/components/signature/shaders";
import { FERROFLUID_FRAGMENT, LIGHT_TUNNEL_FRAGMENT } from "@/components/signature/shaders-extra";

type Props = {
  values: SignatureValues;
  colors: [string, string, string];
  playing: boolean;
  locale: "pt" | "en";
  label: string;
};

function vec3(hex: string): [number, number, number] {
  const [red, green, blue] = hexRgb(hex);
  return [red / 255, green / 255, blue / 255];
}

function pointerUniform(state: { width: number; height: number; pointer: { x: number; y: number; active: boolean } }) {
  if (!state.pointer.active) return [0, 0];
  return [
    (state.pointer.x / Math.max(1, state.width)) * 2 - 1,
    -((state.pointer.y / Math.max(1, state.height)) * 2 - 1),
  ];
}

const GATE_COPY = {
  pt: {
    software: {
      kicker: "Pré-visualização estática",
      body: "Este browser está a desenhar com o processador, não com a placa gráfica. A animação em tempo real fica a pedido para a página continuar a responder.",
      action: "Reproduzir mesmo assim",
      hint: "A qualidade baixa mantém o movimento visível. Podes parar a qualquer momento.",
    },
    manual: {
      kicker: "Demonstração pesada",
      body: "Esta cena calcula a imagem pixel a pixel. Num ecrã tátil começa quando a pedires, para não gastar bateria nem bloquear a leitura.",
      action: "Reproduzir demonstração",
      hint: "A qualidade adapta-se ao equipamento. Podes parar a qualquer momento.",
    },
  },
  en: {
    software: {
      kicker: "Static preview",
      body: "This browser is drawing with the processor, not the graphics card. Real-time animation is on request so the page keeps responding.",
      action: "Play anyway",
      hint: "The low profile keeps motion visible. You can stop at any time.",
    },
    manual: {
      kicker: "Heavy demonstration",
      body: "This scene computes every pixel. On a touch screen it starts when you ask, so it does not drain the battery or block reading.",
      action: "Play demonstration",
      hint: "Quality adapts to the device. You can stop at any time.",
    },
  },
} as const;

/**
 * Shared surface for the four WebGL demonstrations.
 *
 * The poster is drawn immediately and the canvas fades in only after a real
 * frame exists, so the stage never shows a black rectangle while a shader
 * compiles. When the stage asks for consent (software rendering), the overlay
 * explains why in plain language and exposes one explicit action; the poster
 * remains a complete composition, not a broken placeholder.
 */
function StageSurface({
  canvasRef,
  phase,
  gate,
  failed,
  onActivate,
  poster,
  label,
  locale,
}: {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  phase: StagePhase;
  gate: StageGate;
  failed: boolean;
  onActivate: () => void;
  poster: string;
  label: string;
  locale: "pt" | "en";
}) {
  const copy = gate && gate !== "preference" ? GATE_COPY[locale][gate] : null;
  return (
    <>
      <div className="sig__poster" data-frame={phase === "live" ? "ready" : phase} style={{ background: poster }} aria-hidden="true" />
      <canvas ref={canvasRef} className="signature-canvas" data-stage={failed ? "failed" : phase} aria-hidden="true" />
      {failed && <div className="signature-fallback" style={{ background: poster }} aria-hidden="true" />}
      {copy && gate && gate !== "preference" && !failed && (
        <div className="sig__gate" data-stage-gate={gate} role="group" aria-label={copy.kicker}>
          <p className="sig__gate-kicker">{copy.kicker}</p>
          <p className="sig__gate-body">{copy.body}</p>
          <button type="button" className="sig__gate-action" onClick={onActivate}>
            {copy.action}
          </button>
          <p className="sig__gate-hint">{copy.hint}</p>
        </div>
      )}
      <span className="sr-only">{label}</span>
    </>
  );
}

export function FluidOrb({ values, colors, playing, locale, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);
  const stage = useShaderStage(ref, {
    fragment: FLUID_ORB_FRAGMENT,
    playing,
    getValues: () => valuesRef.current,
    uniforms: (state, current) => ({
      u_time: state.time * Number(current.speed ?? 0.75),
      u_res: [state.width * state.dpr, state.height * state.dpr],
      u_pointer: pointerUniform(state),
      u_deform: Number(current.deform ?? 0.26),
      u_intensity: Number(current.intensity ?? 1.15),
      u_sensitivity: Number(current.sensitivity ?? 0.85),
      u_colA: vec3(colors[0]),
      u_colB: vec3(colors[1]),
    }),
  });
  return (
    <StageSurface
      canvasRef={ref}
      phase={stage.phase}
      gate={stage.gate}
      failed={stage.failed}
      onActivate={stage.activate}
      poster={`radial-gradient(circle at 42% 36%, ${colors[0]} 0%, ${colors[1]} 34%, ${colors[2]} 76%)`}
      label={label}
      locale={locale}
    />
  );
}

export function GlassOrb({ values, colors, playing, locale, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);
  const stage = useShaderStage(ref, {
    fragment: GLASS_ORB_FRAGMENT,
    playing,
    getValues: () => valuesRef.current,
    uniforms: (state, current) => ({
      u_time: state.time * Number(current.speed ?? 0.35),
      u_res: [state.width * state.dpr, state.height * state.dpr],
      u_pointer: pointerUniform(state),
      u_dispersion: Number(current.dispersion ?? 0.03),
      u_roughness: Number(current.roughness ?? 0.04),
      u_light: Number(current.light ?? 1.15),
      u_environment: { studio: 0, neon: 1, sunset: 2, alpine: 3 }[String(current.palette)] ?? 0,
      u_colA: vec3(colors[0]),
      u_colB: vec3(colors[1]),
    }),
  });
  return (
    <StageSurface
      canvasRef={ref}
      phase={stage.phase}
      gate={stage.gate}
      failed={stage.failed}
      onActivate={stage.activate}
      poster={`radial-gradient(circle at 45% 38%, ${colors[0]} 0%, transparent 42%), radial-gradient(circle at 61% 72%, ${colors[1]} 0%, ${colors[2]} 68%)`}
      label={label}
      locale={locale}
    />
  );
}

export function HoloMaterial({ values, colors, playing, locale, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);
  const stage = useShaderStage(ref, {
    fragment: HOLO_FRAGMENT,
    playing,
    getValues: () => valuesRef.current,
    uniforms: (state, current) => ({
      u_time: state.time * Number(current.speed ?? 0.45),
      u_res: [state.width * state.dpr, state.height * state.dpr],
      u_pointer: pointerUniform(state),
      u_iridescence: Number(current.iridescence ?? 1),
      u_light: Number(current.light ?? 1.2),
      u_tilt: Number(current.tilt ?? 0.8),
      u_material: { foil: 0, pearl: 1, chrome: 2 }[String(current.material)] ?? 0,
      u_colA: vec3(colors[0]),
      u_colB: vec3(colors[1]),
    }),
  });
  return (
    <StageSurface
      canvasRef={ref}
      phase={stage.phase}
      gate={stage.gate}
      failed={stage.failed}
      onActivate={stage.activate}
      poster={`linear-gradient(135deg, ${colors[0]} 0%, ${colors[1]} 46%, ${colors[2]} 100%)`}
      label={label}
      locale={locale}
    />
  );
}

export function Procedural3D({ values, colors, playing, locale, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);
  const stage = useShaderStage(ref, {
    fragment: PROCEDURAL_FRAGMENT,
    playing,
    getValues: () => valuesRef.current,
    uniforms: (state, current) => ({
      u_time: state.time * Number(current.speed ?? 0.5),
      u_res: [state.width * state.dpr, state.height * state.dpr],
      u_pointer: pointerUniform(state),
      u_form: { gyroid: 0, torus: 1, supershape: 2 }[String(current.form)] ?? 0,
      u_material: { pearl: 0, metal: 1, ember: 2, wire: 3 }[String(current.material)] ?? 0,
      u_complexity: Number(current.complexity ?? 1.5),
      u_light: Number(current.light ?? 1.2),
      u_colA: vec3(colors[0]),
      u_colB: vec3(colors[1]),
    }),
  });
  return (
    <StageSurface
      canvasRef={ref}
      phase={stage.phase}
      gate={stage.gate}
      failed={stage.failed}
      onActivate={stage.activate}
      poster={`radial-gradient(circle at 50% 44%, ${colors[0]} 0%, transparent 40%), ${colors[2]}`}
      label={label}
      locale={locale}
    />
  );
}

/**
 * Three metaballs merged with a smooth minimum, shaded as polished chrome.
 * The pointer both moves the camera and pulls a bulge out of the field, so the
 * silhouette changes instead of only the reflections.
 */
export function Ferrofluid({ values, colors, playing, locale, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);
  const stage = useShaderStage(ref, {
    fragment: FERROFLUID_FRAGMENT,
    playing,
    getValues: () => valuesRef.current,
    uniforms: (state, current) => ({
      u_time: state.time * Number(current.speed ?? 0.55),
      u_res: [state.width * state.dpr, state.height * state.dpr],
      u_pointer: pointerUniform(state),
      u_tension: Number(current.tension ?? 0.22),
      u_chrome: Number(current.chrome ?? 1.1),
      u_ripple: Number(current.ripple ?? 0.7),
      u_colA: vec3(colors[0]),
      u_colB: vec3(colors[1]),
    }),
  });
  return (
    <StageSurface
      canvasRef={ref}
      phase={stage.phase}
      gate={stage.gate}
      failed={stage.failed}
      onActivate={stage.activate}
      poster={`radial-gradient(circle at 38% 40%, ${colors[0]} 0%, transparent 32%), radial-gradient(circle at 64% 62%, ${colors[1]} 0%, ${colors[2]} 70%)`}
      label={label}
      locale={locale}
    />
  );
}

/**
 * A cinematic tunnel built from perspective rings, twisted spokes and a hot
 * core. It is a compositing shader rather than a raymarch, which keeps it
 * cheap enough to stay smooth on integrated graphics.
 */
export function LightTunnel({ values, colors, playing, locale, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);
  const stage = useShaderStage(ref, {
    fragment: LIGHT_TUNNEL_FRAGMENT,
    playing,
    getValues: () => valuesRef.current,
    uniforms: (state, current) => ({
      u_time: state.time * Number(current.speed ?? 0.7),
      u_res: [state.width * state.dpr, state.height * state.dpr],
      u_pointer: pointerUniform(state),
      u_twist: Number(current.twist ?? 0.8),
      u_density: Number(current.density ?? 0.55),
      u_glow: Number(current.glow ?? 1),
      u_colA: vec3(colors[0]),
      u_colB: vec3(colors[1]),
    }),
  });
  return (
    <StageSurface
      canvasRef={ref}
      phase={stage.phase}
      gate={stage.gate}
      failed={stage.failed}
      onActivate={stage.activate}
      poster={`radial-gradient(circle at 50% 50%, ${colors[0]} 0%, transparent 9%), radial-gradient(circle at 50% 50%, ${colors[1]} 0%, transparent 34%), ${colors[2]}`}
      label={label}
      locale={locale}
    />
  );
}
