"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/**
 * Demonstrations that need their own lifecycle: a canvas, a WebGL context and a
 * state transition. Each one stops when the visitor prefers reduced motion and
 * cleans up its loop on unmount.
 */

/* ------------------------------------------------------------ matrix rain */

type RainPlane = {
  font: number;
  alpha: number;
  speed: number;
  glyphs: string;
  drops: number[];
  speeds: number[];
  chars: string[];
};

const RAIN_PLANES = [
  { font: 10, alpha: 0.18, speed: 0.42, glyphs: "0123456789ABCDEF" },
  { font: 13, alpha: 0.34, speed: 0.72, glyphs: "01DEVCTX<>{}[]#*+" },
  { font: 17, alpha: 0.52, speed: 1.05, glyphs: "アイウエオカキクケコ01DEVCTX<>{}[]" },
] as const;

/**
 * Three independent rain planes. Glyph size, opacity, speed and alphabet differ
 * by depth, and the near plane bends around the pointer with a soft green
 * light. It is one canvas and one rAF loop; reduced motion gets a static field.
 */
export function RainDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const quality = document.documentElement.dataset.quality ?? "full";
    const animate = !reduced && quality !== "off" && quality !== "reduced";
    const planes: RainPlane[] = RAIN_PLANES.map((plane) => ({
      ...plane,
      drops: [],
      speeds: [],
      chars: [],
    }));
    const dust = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.4 + Math.random() * 1.1,
      v: 0.0002 + Math.random() * 0.0005,
    }));
    const pointer = { x: -999, y: -999 };
    let frame = 0;
    let width = 0;
    let height = 0;
    let visible = true;

    const paint = () => {
      context.clearRect(0, 0, width, height);

      for (const plane of planes) {
        context.font = `${plane.font}px ui-monospace, monospace`;
        for (let index = 0; index < plane.drops.length; index += 1) {
          const x = index * plane.font * 1.42;
          const head = (plane.drops[index] ?? 0) * plane.font;
          const pointerDistance = pointer.x > -100 ? Math.abs(x - pointer.x) : 999;
          const near = pointerDistance < 58;
          const bend = pointer.x > -100 ? Math.max(-11, Math.min(11, (x - pointer.x) / 16)) : 0;
          const glyph = plane.chars[index] ?? "0";

          for (let row = 0; row < 5; row += 1) {
            const y = head - row * plane.font;
            if (y < -plane.font || y > height + plane.font) continue;
            const alpha = row === 0 ? plane.alpha * (near ? 2 : 1.65) : plane.alpha * (1 - row / 5);
            context.fillStyle = row === 0
              ? `rgba(205,255,220,${Math.min(1, alpha).toFixed(3)})`
              : `rgba(0,255,65,${alpha.toFixed(3)})`;
            context.fillText(glyph, x + bend * (row / 5), y);
          }

          if (Math.random() > (near ? 0.72 : 0.94)) {
            plane.chars[index] = plane.glyphs[Math.floor(Math.random() * plane.glyphs.length)] ?? "0";
          }
        }
      }

      if (pointer.x > -100) {
        const glow = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 96);
        glow.addColorStop(0, "rgba(120,255,160,0.12)");
        glow.addColorStop(1, "rgba(0,255,65,0)");
        context.fillStyle = glow;
        context.fillRect(pointer.x - 96, pointer.y - 96, 192, 192);
      }

      for (const mote of dust) {
        if (animate) {
          mote.y += mote.v;
          if (mote.y > 1) mote.y = 0;
        }
        context.beginPath();
        context.arc(mote.x * width, mote.y * height, mote.r, 0, Math.PI * 2);
        context.fillStyle = "rgba(0,255,65,0.22)";
        context.fill();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(1.6, window.devicePixelRatio || 1);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (const plane of planes) {
        const columns = Math.max(4, Math.ceil(width / (plane.font * 1.42)));
        plane.drops = Array.from({ length: columns }, () => Math.random() * (height / plane.font));
        plane.speeds = Array.from({ length: columns }, () => 0.55 + Math.random() * 0.9);
        plane.chars = Array.from(
          { length: columns },
          () => plane.glyphs[Math.floor(Math.random() * plane.glyphs.length)] ?? "0",
        );
      }
      paint();
    };

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;

      for (const plane of planes) {
        for (let index = 0; index < plane.drops.length; index += 1) {
          const drop = plane.drops[index] ?? 0;
          plane.drops[index] = drop * plane.font > height + plane.font * 6 && Math.random() > 0.985
            ? -Math.random() * 8
            : drop + (plane.speeds[index] ?? 0.8) * plane.speed * 0.55;
        }
      }
      paint();
    };

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -999;
      pointer.y = -999;
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
    }, { threshold: 0 });
    io.observe(canvas);
    canvas.addEventListener("pointermove", onPointer, { passive: true });
    canvas.addEventListener("pointerleave", onLeave);
    if (animate) frame = requestAnimationFrame(tick);

    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && animate) frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-rain">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="ddx-demo-label">matrix rain · 3 planos · canvas 2D</span>
    </div>
  );
}

/* ----------------------------------------------------------------- shader */

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `precision mediump float;
uniform vec2 r;uniform float t;
void main(){
  vec2 u=(gl_FragCoord.xy*2.0-r)/min(r.x,r.y);
  float w=sin(u.x*3.2+t)*0.5+cos(u.y*2.7-t*0.8)*0.5;
  float d=length(u-vec2(sin(t*0.6)*0.4,cos(t*0.5)*0.3));
  float glow=smoothstep(0.85,0.05,d+w*0.12);
  vec3 col=mix(vec3(0.02,0.05,0.03),vec3(0.0,1.0,0.26),glow*0.9);
  gl_FragColor=vec4(col,1.0);
}`;

export function ShaderDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false });
    if (!canvas || !gl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };

    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vertex || !fragment) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const resolution = gl.getUniformLocation(program, "r");
    const time = gl.getUniformLocation(program, "t");

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let frame = 0;
    const start = performance.now();
    const render = (now: number) => {
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(time, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-shader">
      <canvas ref={ref} className="ddx-shader-canvas" aria-hidden="true" />
      <span className="ddx-demo-label">shader · fragment WebGL</span>
    </div>
  );
}

/* ---------------------------------------------------------- particle text */

function accentOf(element: Element) {
  const value = getComputedStyle(element).getPropertyValue("--accent").trim();
  return value || "#9ae66e";
}

type Particle = { x: number; y: number; tx: number; ty: number; vx: number; vy: number };

/**
 * Text sampled from a canvas and rebuilt with particles. The real text stays in
 * the accessibility tree; the canvas is decorative. Particles return to their
 * target after the pointer leaves, and a reduced-motion visitor gets a static
 * particle rendering of the same word.
 */
export function ParticleTextDemo({ text = "DEVDOCX" }: { text?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false };
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let accent = accentOf(canvas);
    let paletteAge = 0;

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sample = document.createElement("canvas");
      sample.width = Math.max(1, Math.round(width));
      sample.height = Math.max(1, Math.round(height));
      const brush = sample.getContext("2d");
      if (!brush) return;

      const maxWidth = width * 0.82;
      let size = Math.min(height * 0.56, maxWidth / Math.max(1, text.length * 0.58));
      brush.fillStyle = "#fff";
      brush.font = `700 ${size}px ui-sans-serif, system-ui, sans-serif`;
      const measured = brush.measureText(text).width;
      if (measured > maxWidth) {
        size *= maxWidth / measured;
        brush.font = `700 ${size}px ui-sans-serif, system-ui, sans-serif`;
      }
      brush.textAlign = "center";
      brush.textBaseline = "middle";
      brush.fillText(text, sample.width / 2, sample.height / 2);
      const data = brush.getImageData(0, 0, sample.width, sample.height).data;

      const gap = Math.max(3, Math.round(size / 26));
      const targets: { x: number; y: number }[] = [];
      for (let y = 0; y < sample.height; y += gap) {
        for (let x = 0; x < sample.width; x += gap) {
          if ((data[(y * sample.width + x) * 4 + 3] ?? 0) > 128) targets.push({ x, y });
        }
      }
      const limited = targets.slice(0, 1500);
      particles = limited.map((target) => ({
        x: target.x + (Math.random() - 0.5) * 80,
        y: target.y + (Math.random() - 0.5) * 80,
        tx: target.x,
        ty: target.y,
        vx: 0,
        vy: 0,
      }));
    };

    const paint = (animate: boolean) => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = accent;
      for (const particle of particles) {
        if (animate) {
          const dx = particle.tx - particle.x;
          const dy = particle.ty - particle.y;
          particle.vx = (particle.vx + dx * 0.035) * 0.86;
          particle.vy = (particle.vy + dy * 0.035) * 0.86;
          if (pointer.active) {
            const px = particle.x - pointer.x;
            const py = particle.y - pointer.y;
            const distance = Math.hypot(px, py);
            if (distance < 54 && distance > 0.01) {
              const force = (54 - distance) / 54;
              particle.vx += (px / distance) * force * 3.2;
              particle.vy += (py / distance) * force * 3.2;
            }
          }
          particle.x += particle.vx;
          particle.y += particle.vy;
        } else {
          particle.x = particle.tx;
          particle.y = particle.ty;
        }
        context.fillRect(particle.x, particle.y, 1.5, 1.5);
      }
    };

    const tick = () => {
      paletteAge += 1;
      if (paletteAge % 90 === 0) accent = accentOf(canvas);
      paint(true);
      frame = requestAnimationFrame(tick);
    };

    build();
    paint(!reduced);
    const observer = new ResizeObserver(() => {
      build();
      paint(!reduced);
    });
    observer.observe(canvas);
    if (!reduced) frame = requestAnimationFrame(tick);

    const move = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const leave = () => {
      pointer.active = false;
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduced) frame = requestAnimationFrame(tick);
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [text]);

  return (
    <div className="ddx-demo ddx-demo-particles-text">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="sr-only">{text}</span>
    </div>
  );
}

/* -------------------------------------------------------- particle sphere */

export function SphereDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const count = 620;
    const points = Array.from({ length: count }, (_, index) => {
      const y = 1 - (index / (count - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = index * 2.399963229728653;
      return { x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius };
    });

    let width = 0;
    let height = 0;
    let frame = 0;
    let angle = 0;
    let tilt = 0;
    let targetTilt = 0;
    let accent = accentOf(canvas);
    let paletteAge = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paint = () => {
      context.clearRect(0, 0, width, height);
      const radius = Math.min(width, height) * 0.33;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const cosTilt = Math.cos(tilt);
      const sinTilt = Math.sin(tilt);
      const sorted = [...points].sort((a, b) => a.z - b.z);
      for (const point of sorted) {
        const x1 = point.x * cos - point.z * sin;
        const z1 = point.x * sin + point.z * cos;
        const y1 = point.y * cosTilt - z1 * sinTilt;
        const z2 = point.y * sinTilt + z1 * cosTilt;
        const perspective = 1 / (2.1 - z2);
        const px = width / 2 + x1 * radius * perspective * 1.9;
        const py = height / 2 + y1 * radius * perspective * 1.9;
        const depth = (z2 + 1) / 2;
        context.globalAlpha = 0.18 + depth * 0.82;
        context.fillStyle = accent;
        const size = 0.7 + depth * 1.5;
        context.fillRect(px, py, size, size);
      }
      context.globalAlpha = 1;
    };

    const tick = () => {
      paletteAge += 1;
      if (paletteAge % 90 === 0) accent = accentOf(canvas);
      angle += 0.0038;
      tilt += (targetTilt - tilt) * 0.05;
      paint();
      frame = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetTilt = ((event.clientY - rect.top) / rect.height - 0.5) * 1.1;
    };
    const leave = () => {
      targetTilt = 0;
    };

    resize();
    paint();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (!reduced) frame = requestAnimationFrame(tick);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-sphere">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="ddx-demo-label">sphere · 620 pontos 3D</span>
    </div>
  );
}

/* ------------------------------------------------------------- transition */

export function TransitionDemo() {
  const { locale } = useI18n();
  const [step, setStep] = useState(0);
  const panels = locale === "en"
    ? [
        { title: "Catalogue", body: "Every resource with its source and licence." },
        { title: "Trail", body: "The next step is already marked." },
        { title: "Design", body: "Styles with declared limits." },
      ]
    : [
        { title: "Catálogo", body: "Recursos com fonte e licença." },
        { title: "Trilha", body: "O próximo passo já está marcado." },
        { title: "Design", body: "Estilos com limites declarados." },
      ];
  const panel = panels[step % panels.length]!;

  return (
    <div className="ddx-demo ddx-demo-transition">
      <div className="ddx-transition-stage" aria-live="polite">
        <div key={step} className="ddx-transition-panel">
          <strong>{panel.title}</strong>
          <span>{panel.body}</span>
        </div>
      </div>
      <button type="button" onClick={() => setStep((value) => value + 1)}>
        Próximo estado
      </button>
      <span className="ddx-demo-label">transition · estado + entrada curta</span>
    </div>
  );
}
