"use client";

/**
 * One WebGL 1 full-screen shader, with an honest lifecycle.
 *
 * - a single context per instance; it is released with WEBGL_lose_context on
 *   unmount, so comparison mode cannot leak contexts;
 * - the context-loss event is handled and the program is rebuilt on restore;
 * - resolution, frame-rate ceiling and raymarching steps come from the central
 *   render profile (`lib/graphics-quality.ts`), capped by the display
 *   preference, and the stage reacts without rebuilding its context;
 * - compilation is deferred until the canvas is visible and the page is idle,
 *   then linked with KHR_parallel_shader_compile when the driver offers it. The
 *   static poster stays until the first real frame, so the shader never blocks
 *   hydration or the largest paint;
 * - a software rasteriser (SwiftShader, llvmpipe) does not animate unasked:
 *   compiling a raymarch there is a second of native work on the main thread.
 *   The poster and an explicit "play anyway" keep the page responsive, and the
 *   same activation covers export, so no format silently copies an empty canvas;
 * - resolution scales down (and back up) from measured frame rate; sustained
 *   slowness is reported to the interface, which offers a lower profile instead
 *   of changing levels behind the visitor's back;
 * - the loop stops when the tab is hidden or the canvas is off-screen;
 * - reduced motion draws one frame and stops; the `off` preference draws none;
 * - a capture function renders the same shader at an exact pixel size for PNG
 *   export, after making sure the stage is ready.
 *
 * Uniform names and types are read from the fragment source, so a demo cannot
 * silently send a vec3 to a float.
 */

import { useEffect, useRef, useState, type RefObject } from "react";
import type { SignatureValues } from "@/lib/signature-lab";
import type { StagePointer } from "@/lib/stage-loop";
import {
  readStageBudget,
  reportSoftwareRenderer,
  reportStageSlow,
  stagePolicy,
  subscribeRenderQuality,
  subscribeStagePolicy,
  type QualityPreference,
  type RenderBudget,
} from "@/lib/graphics-quality";
import {
  isStageRecording,
  registerStageActivator,
  registerStageCapture,
  registerStageRenderer,
  unregisterStageActivator,
  unregisterStageCapture,
  unregisterStageRenderer,
} from "@/lib/stage-capture";

type UniformValue = number | number[] | boolean;
type UniformMap = Record<string, UniformValue>;

export type ShaderState = {
  time: number;
  width: number;
  height: number;
  dpr: number;
  pointer: StagePointer;
  reduced: boolean;
};

export type StagePhase = "poster" | "compiling" | "live" | "gated" | "failed";
export type StageGate = "software" | "manual" | "preference" | null;

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

type ParallelCompile = { COMPLETION_STATUS_KHR: number };

type Resources = {
  program: WebGLProgram;
  buffer: WebGLBuffer;
  uniforms: Map<string, { location: WebGLUniformLocation; type: string }>;
};

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

async function until(gl: WebGLRenderingContext, check: () => boolean, timeoutMs = 8_000) {
  const started = performance.now();
  while (!check()) {
    if (performance.now() - started > timeoutMs) return false;
    await wait(12);
  }
  return true;
}

export function useShaderStage(
  ref: RefObject<HTMLCanvasElement | null>,
  options: {
    fragment: string;
    getValues: () => SignatureValues;
    uniforms: (state: ShaderState, values: SignatureValues) => UniformMap;
    playing: boolean;
    maxDpr?: number;
  },
) {
  const [phase, setPhase] = useState<StagePhase>("poster");
  const [gate, setGate] = useState<StageGate>(null);
  const [failed, setFailed] = useState(false);
  const optionsRef = useRef(options);
  const firstPlaying = useRef(true);
  const controllerRef = useRef<{
    start: () => void;
    stop: () => void;
    activate: () => void;
  } | null>(null);

  useEffect(() => {
    optionsRef.current = options;
  });

  // Playing is applied without tearing down the context and its program. The
  // first run is the mount state, not a visitor action: a gated stage must stay
  // behind its poster instead of compiling because `playing` defaults to true.
  useEffect(() => {
    if (firstPlaying.current) {
      firstPlaying.current = false;
      return;
    }
    if (!options.playing) controllerRef.current?.stop();
    else controllerRef.current?.start();
  }, [options.playing]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    let gl: WebGLRenderingContext | null = null;
    let parallel: ParallelCompile | null = null;
    let resources: Resources | null = null;
    let policy = stagePolicy();
    let software = false;
    let initialised = false;
    let initialising: Promise<boolean> | null = null;
    let userActivated = false;
    let destroyed = false;
    let idleHandle = 0;
    let idleTimer = 0;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;

    // On a phone or a data-saver connection the heaviest demos start on request.
    // Probing the driver still creates a real context, and that is enough native
    // work to compete with hydration on a software rasteriser. A desktop with a
    // pointer probes after idle and auto-plays; a touch device gets a poster and
    // one honest action instead of a hidden second of compilation.
    const compactDevice =
      window.matchMedia("(pointer: coarse)").matches || /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    const autoProbe = !compactDevice && !saveData;

    const pointer: StagePointer = { x: -999, y: -999, active: false };
    let width = 1;
    let height = 1;
    let dpr = 1;
    let scale = 1;
    let budget: RenderBudget = readStageBudget();
    let steps = budget.raymarchSteps;
    let frame = 0;
    let time = 0;
    let lastRecordedFrame = 0;
    let last = performance.now();
    let lastPaint = 0;
    let visible = false;
    let lowFrames = 0;
    let highFrames = 0;
    let sampleFrames = 0;
    let sampleStart = performance.now();
    let paintedFrames = 0;
    let paintedStart = performance.now();

    // Software rasterisation is not a slow GPU: it is a CPU doing every pixel.
    // Keep the budget tiny even when the low profile is selected manually.
    const softwareBudget = (base: RenderBudget): RenderBudget =>
      software
        ? {
            ...base,
            maxDpr: Math.min(base.maxDpr, 0.75),
            pixelBudget: Math.min(base.pixelBudget, 150_000),
            maxFps: Math.min(base.maxFps, 12),
            raymarchSteps: Math.min(base.raymarchSteps, 22),
          }
        : base;

    const applyBudget = () => {
      budget = softwareBudget(readStageBudget());
      steps = Math.max(20, Math.round(budget.raymarchSteps * (0.58 + 0.42 * scale)));
      canvas.dataset.renderProfile = budget.id;
      canvas.dataset.stagePolicy = policy.preference;
    };
    applyBudget();

    const ensureContext = () => {
      if (gl) return gl;
      try {
        gl = canvas.getContext("webgl", {
          antialias: false,
          alpha: false,
          depth: false,
          stencil: false,
          powerPreference: "high-performance",
        });
      } catch {
        gl = null;
      }
      if (!gl) {
        setFailed(true);
        setPhase("failed");
        return null;
      }
      const debug = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
      software = /swiftshader|llvmpipe|software|basic render/i.test(renderer);
      if (software) reportSoftwareRenderer(true);
      parallel = gl.getExtension("KHR_parallel_shader_compile") as ParallelCompile | null;
      applyBudget();
      canvas.dataset.renderer = software ? "software" : "hardware";
      return gl;
    };

    const paint = (override?: { width: number; height: number; dpr: number }) => {
      if (!resources || !gl) return;
      const state: ShaderState = {
        time,
        width: override?.width ?? width,
        height: override?.height ?? height,
        dpr: override?.dpr ?? dpr,
        pointer,
        reduced,
      };
      const values = optionsRef.current.uniforms(state, optionsRef.current.getValues());
      for (const [name, value] of Object.entries(values)) {
        const target = resources.uniforms.get(name);
        if (!target) continue;
        if (typeof value === "boolean") {
          gl.uniform1f(target.location, value ? 1 : 0);
        } else if (typeof value === "number") {
          gl.uniform1f(target.location, value);
        } else if (target.type === "vec2") {
          gl.uniform2f(target.location, value[0] ?? 0, value[1] ?? 0);
        } else if (target.type === "vec3") {
          gl.uniform3f(target.location, value[0] ?? 0, value[1] ?? 0, value[2] ?? 0);
        } else if (target.type === "vec4") {
          gl.uniform4f(target.location, value[0] ?? 0, value[1] ?? 0, value[2] ?? 0, value[3] ?? 0);
        } else {
          gl.uniform1f(target.location, value[0] ?? 0);
        }
      }
      // Shaders declare u_steps when their trace loop can honour a budget.
      const stepsTarget = resources.uniforms.get("u_steps");
      if (stepsTarget) gl.uniform1f(stepsTarget.location, steps);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const ceiling = optionsRef.current.maxDpr ?? budget.maxDpr;
      // A gated stage shows a poster, so its canvas does not need a full-size
      // backing store before a frame exists. The element keeps its layout size;
      // only the internal resolution is smaller, and `init` restores it.
      const pixelBudget = initialised ? budget.pixelBudget : Math.min(budget.pixelBudget, 250_000);
      dpr = Math.max(
        0.5,
        Math.min(ceiling, Math.sqrt(pixelBudget / (width * height)), window.devicePixelRatio || 1) * scale,
      );
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.dataset.renderScale = scale.toFixed(2);
      gl?.viewport(0, 0, canvas.width, canvas.height);
    };

    const compileShader = async (context: WebGLRenderingContext, type: number, source: string) => {
      const shader = context.createShader(type);
      if (!shader) return null;
      context.shaderSource(shader, source);
      context.compileShader(shader);
      if (parallel) {
        await until(context, () => Boolean(context.getShaderParameter(shader, parallel!.COMPLETION_STATUS_KHR)));
      }
      if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
        context.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const build = async (): Promise<Resources | null> => {
      const context = gl;
      if (!context) return null;
      const vertex = await compileShader(context, context.VERTEX_SHADER, VERTEX);
      const fragment = await compileShader(context, context.FRAGMENT_SHADER, optionsRef.current.fragment);
      if (!vertex || !fragment) return null;
      const program = context.createProgram();
      if (!program) return null;
      context.attachShader(program, vertex);
      context.attachShader(program, fragment);
      context.linkProgram(program);
      if (parallel) {
        await until(context, () => Boolean(context.getProgramParameter(program, parallel!.COMPLETION_STATUS_KHR)));
      }
      context.deleteShader(vertex);
      context.deleteShader(fragment);
      if (!context.getProgramParameter(program, context.LINK_STATUS)) {
        context.deleteProgram(program);
        return null;
      }
      context.useProgram(program);

      const buffer = context.createBuffer();
      if (!buffer) return null;
      context.bindBuffer(context.ARRAY_BUFFER, buffer);
      context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
      const position = context.getAttribLocation(program, "p");
      context.enableVertexAttribArray(position);
      context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0);

      const uniforms = new Map<string, { location: WebGLUniformLocation; type: string }>();
      const declarations = optionsRef.current.fragment.matchAll(/uniform\s+(float|vec2|vec3|vec4)\s+(\w+)\s*;/g);
      for (const match of declarations) {
        const type = match[1] ?? "float";
        const name = match[2];
        if (!name) continue;
        const location = context.getUniformLocation(program, name);
        if (location) uniforms.set(name, { location, type });
      }
      return { program, buffer, uniforms };
    };

    const tick = (now: number) => {
      if (destroyed) return;
      const dt = Math.min(48, now - last);
      last = now;
      const minFrame = 1000 / Math.max(12, budget.maxFps);
      // The recorder drives its own frames; painting here too would race it.
      if (resources && !isStageRecording(canvas) && visible && !document.hidden && now - lastPaint >= minFrame) {
        lastPaint = now;
        time += dt / 1000;
        paint();

        // Measured adaptation: nudge the backing-store scale, never the layout.
        if (dt > 24) lowFrames += 1;
        else if (dt < 18) highFrames += 1;
        if (lowFrames + highFrames >= 45) {
          if (lowFrames > highFrames * 2 && scale > 0.55) {
            scale = Math.max(0.55, scale * 0.86);
            steps = Math.max(20, Math.round(steps * 0.9));
            resize();
            paint();
          } else if (highFrames > lowFrames * 3 && scale < 1) {
            scale = Math.min(1, scale + 0.06);
            steps = Math.min(budget.raymarchSteps, Math.round(steps * 1.04));
            resize();
            paint();
          }
          lowFrames = 0;
          highFrames = 0;
        }

        // Report what was actually painted, not the browser's animation frame
        // cadence: a stage capped at 12 fps must say 12, not 60.
        paintedFrames += 1;
        if (now - paintedStart >= 1_000) {
          canvas.dataset.stageFps = String(Math.round((paintedFrames * 1000) / (now - paintedStart)));
          paintedFrames = 0;
          paintedStart = now;
        }

        // Sustained slowness is reported once; the interface offers a lower
        // profile and the visitor decides. No automatic level oscillation.
        sampleFrames += 1;
        if (now - sampleStart >= 4_000) {
          const fps = (sampleFrames * 1000) / (now - sampleStart);
          if (budget.id !== "low" && fps < 24) reportStageSlow(budget.id, fps);
          sampleFrames = 0;
          sampleStart = now;
        }
      }
      frame = requestAnimationFrame(tick);
    };

    const animated = () => policy.animated && !reduced;

    const start = () => {
      // A play press is consent, including on a software rasteriser: compile now
      // instead of leaving the poster up with no explanation.
      if (!resources) {
        if (!policy.allowed) return;
        userActivated = true;
        void init(true);
        return;
      }
      if (!animated() || document.hidden || !visible) return;
      cancelAnimationFrame(frame);
      last = performance.now();
      lastPaint = last;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const init = async (force = false): Promise<boolean> => {
      if (destroyed) return false;
      if (initialised) return true;
      if (initialising) return initialising;
      if (!policy.allowed) {
        setGate("preference");
        return false;
      }
      if (!autoProbe && !userActivated && !force) {
        setGate("manual");
        setPhase("gated");
        return false;
      }
      const context = ensureContext();
      if (!context) return false;
      if (software && !userActivated && !force) {
        setGate("software");
        setPhase("gated");
        return false;
      }
      // A software rasteriser drawing a single static frame still costs a full
      // compile; the poster is the honest static composition there. An explicit
      // export is different: the user asked for a file, so compile once and
      // paint the reduced-motion frame instead of refusing it.
      if (software && reduced && !userActivated) {
        setPhase("poster");
        return false;
      }
      setGate(null);
      setPhase("compiling");
      initialising = (async () => {
        performance.mark("ddx:stage-build-start");
        const built = await build();
        performance.mark("ddx:stage-build-end");
        try {
          performance.measure("ddx:stage-build", "ddx:stage-build-start", "ddx:stage-build-end");
        } catch {
          /* marks may be unavailable in an old engine */
        }
        if (destroyed) return false;
        if (!built) {
          setFailed(true);
          setPhase("failed");
          return false;
        }
        resources = built;
        initialised = true;
        applyBudget();
        resize();
        paint();
        canvas.dataset.frame = "ready";
        canvas.dataset.stageReady = "true";
        setPhase("live");
        if (optionsRef.current.playing && animated()) start();
        return true;
      })().finally(() => {
        initialising = null;
      });
      return initialising;
    };

    const retry = () => {
      resources = null;
      initialised = false;
      void init(true);
    };

    /** Exporting is an explicit request: make the stage real before copying. */
    const ensure = async (): Promise<boolean> => {
      if (initialised) return true;
      userActivated = true;
      return init(true);
    };

    const scheduleInit = () => {
      if (destroyed || initialised || initialising || !policy.allowed) return;
      if (!visible) return;
      if (!autoProbe && !userActivated) {
        setGate("manual");
        setPhase("gated");
        return;
      }
      if (software && (reduced || !userActivated)) {
        if (!reduced) {
          setGate("software");
          setPhase("gated");
        }
        return;
      }
      if (!optionsRef.current.playing && !reduced) return;
      if (idleHandle || idleTimer) return;
      const run = () => {
        idleHandle = 0;
        idleTimer = 0;
        void init();
      };
      if (typeof window.requestIdleCallback === "function") {
        idleHandle = window.requestIdleCallback(run, { timeout: 1_400 });
      } else {
        idleTimer = window.setTimeout(run, 320);
      }
    };

    const activate = () => {
      userActivated = true;
      setGate(null);
      void init(true).then((ok) => {
        if (ok) start();
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      if ((!optionsRef.current.playing || reduced) && resources) paint();
    };
    const onPointerLeave = () => {
      pointer.active = false;
      if ((!optionsRef.current.playing || reduced) && resources) paint();
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      stop();
      resources = null;
      initialised = false;
      canvas.dataset.stageReady = "false";
      canvas.dataset.frame = "lost";
      setFailed(true);
      setPhase("failed");
    };
    const onRestored = () => {
      setFailed(false);
      retry();
    };
    const onVisibility = () => {
      stop();
      if (!document.hidden) {
        if (!initialised) scheduleInit();
        else start();
      }
    };
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      if (reduced) {
        stop();
        if (initialised) paint();
        else scheduleInit();
      } else {
        if (!initialised) scheduleInit();
        else start();
      }
    };

    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);
    motionQuery.addEventListener("change", onMotionChange);

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (!visible) {
        stop();
        return;
      }
      if (!initialised) scheduleInit();
      else start();
    });
    io.observe(canvas);

    // The backing store must match the layout even before the shader compiles:
    // a gated stage used to keep the default 300×150 canvas, which made the
    // diagnostics report a resolution the element never actually had.
    resize();

    const observer = new ResizeObserver(() => {
      resize();
      if (initialised) paint();
    });
    observer.observe(canvas);

    const unsubscribeQuality = subscribeRenderQuality(() => {
      applyBudget();
      if (!initialised) return;
      resize();
      paint();
    });

    const unsubscribePolicy = subscribeStagePolicy(() => {
      const previous: QualityPreference = policy.preference;
      policy = stagePolicy();
      canvas.dataset.stagePolicy = policy.preference;
      if (!policy.allowed) {
        stop();
        setGate("preference");
        return;
      }
      if (previous === "off") {
        setGate(null);
        scheduleInit();
        return;
      }
      if (!policy.animated) {
        stop();
        if (initialised) paint();
        else if (!software) scheduleInit();
        return;
      }
      if (!initialised) scheduleInit();
      else if (optionsRef.current.playing) start();
    });

    /**
     * Renders the same program at the requested pixel size and returns a PNG.
     * The live size, viewport and frame are restored before exporting resolves.
     */
    const capture = async (captureWidth: number, captureHeight: number): Promise<Blob | null> => {
      const ready = await ensure();
      const context = gl;
      if (!ready || !resources || !context || context.isContextLost()) return null;
      const target = Math.max(32, Math.round(captureWidth));
      const targetHeight = Math.max(32, Math.round(captureHeight));
      const previous = { width: canvas.width, height: canvas.height };
      try {
        canvas.width = target;
        canvas.height = targetHeight;
        context.viewport(0, 0, target, targetHeight);
        paint({ width: target, height: targetHeight, dpr: 1 });
        const pixels = new Uint8Array(target * targetHeight * 4);
        context.readPixels(0, 0, target, targetHeight, context.RGBA, context.UNSIGNED_BYTE, pixels);
        const output = document.createElement("canvas");
        output.width = target;
        output.height = targetHeight;
        const flat = output.getContext("2d");
        if (!flat) return null;
        const image = flat.createImageData(target, targetHeight);
        const stride = target * 4;
        for (let row = 0; row < targetHeight; row += 1) {
          const from = (targetHeight - 1 - row) * stride;
          image.data.set(pixels.subarray(from, from + stride), row * stride);
        }
        flat.putImageData(image, 0, 0);
        return await new Promise<Blob | null>((resolve) => output.toBlob(resolve, "image/png"));
      } catch {
        return null;
      } finally {
        canvas.width = previous.width;
        canvas.height = previous.height;
        resize();
        paint();
      }
    };
    registerStageCapture(canvas, capture);
    registerStageActivator(canvas, ensure);
    registerStageRenderer(canvas, () => {
      if (!resources || !gl || gl.isContextLost()) return false;
      // Advance by real elapsed time so a 60 Hz recorder does not double speed.
      const now = performance.now();
      const delta = lastRecordedFrame > 0 ? Math.min(1 / 30, (now - lastRecordedFrame) / 1000) : 1 / 30;
      lastRecordedFrame = now;
      time += delta;
      paint();
      return true;
    });

    controllerRef.current = { start, stop, activate };

    // Nothing is compiled during hydration: wait for the canvas to be visible.
    io.takeRecords().forEach((entry) => {
      visible = entry.isIntersecting;
    });
    if (!policy.allowed) {
      setGate("preference");
      setPhase("poster");
    } else if (visible || !("IntersectionObserver" in window)) {
      visible = true;
      scheduleInit();
    }

    return () => {
      destroyed = true;
      stop();
      if (idleHandle && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleHandle);
      window.clearTimeout(idleTimer);
      unsubscribeQuality();
      unsubscribePolicy();
      io.disconnect();
      observer.disconnect();
      unregisterStageCapture(canvas);
      unregisterStageActivator(canvas);
      unregisterStageRenderer(canvas);
      controllerRef.current = null;
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      motionQuery.removeEventListener("change", onMotionChange);
      if (gl && resources) {
        gl.deleteBuffer(resources.buffer);
        gl.deleteProgram(resources.program);
        resources = null;
      }
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [ref, options.fragment]);

  return {
    failed,
    phase,
    gate,
    /** True once a real frame has been painted. */
    ready: phase === "live",
    activate: () => controllerRef.current?.activate(),
  };
}
