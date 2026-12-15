"use client";

import { useEffect, useRef } from "react";

/**
 * 0.38 demonstrations. Each one has its own lifecycle, stops when the visitor
 * prefers reduced motion and uses one canvas. None of them copies upstream code:
 * the techniques are implemented here, and the source page is credited in the
 * atlas entry.
 */

function accentOf(element: Element) {
  const value = getComputedStyle(element).getPropertyValue("--accent").trim();
  return value || "#9ae66e";
}

function speedOf(element: Element) {
  const value = Number.parseFloat(getComputedStyle(element).getPropertyValue("--ddx-speed"));
  return Number.isFinite(value) && value > 0 ? value : 1;
}

function rgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) return [154, 230, 110];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/* --------------------------------------------------------------- fluid ink */

type InkParticle = { x: number; y: number; vx: number; vy: number; size: number };

export function FluidInkDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false };
    let particles: InkParticle[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let time = 0;
    let accent = accentOf(canvas);

    const spawn = (): InkParticle => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 0,
      size: 2 + Math.random() * 9,
    });

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      accent = accentOf(canvas);
      const count = Math.max(420, Math.min(820, Math.round((width * height) / 1800)));
      particles = Array.from({ length: count }, spawn);
      context.fillStyle = "#040907";
      context.fillRect(0, 0, width, height);
    };

    const paint = (animate: boolean) => {
      const speed = speedOf(canvas) * (reduced ? 0 : 1);
      const [r, g, b] = rgb(accent);

      context.fillStyle = "rgba(4,9,7,0.075)";
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";

      for (const particle of particles) {
        const angle =
          Math.sin(particle.x * 0.006 + time * 0.014) * 2.2 +
          Math.cos(particle.y * 0.008 - time * 0.011) * 2.2;
        particle.vx += Math.cos(angle) * 0.035 * speed;
        particle.vy += Math.sin(angle) * 0.035 * speed;

        if (pointer.active) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 150 && distance > 0.1) {
            const force = ((150 - distance) / 150) * 0.34;
            particle.vx += (dy / distance) * force;
            particle.vy -= (dx / distance) * force;
          }
        }

        particle.vx *= 0.94;
        particle.vy *= 0.94;
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < -40) particle.x = width + 40;
        if (particle.x > width + 40) particle.x = -40;
        if (particle.y < -40) particle.y = height + 40;
        if (particle.y > height + 40) particle.y = -40;

        const glow = context.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          particle.size,
        );
        glow.addColorStop(0, `rgba(${r},${g},${b},0.10)`);
        glow.addColorStop(0.45, `rgba(${r},${g},${b},0.022)`);
        glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
        context.fillStyle = glow;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      }

      context.globalCompositeOperation = "source-over";
      if (animate) time += 1;
    };

    const tick = () => {
      paint(true);
      frame = requestAnimationFrame(tick);
    };

    build();
    paint(false);
    const observer = new ResizeObserver(() => {
      build();
      paint(false);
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
  }, []);

  return (
    <div className="ddx-demo ddx-demo-fluid">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="ddx-demo-label">fluid ink · curl noise + pointer</span>
      <span className="sr-only">
        A field of glowing ink particles moves through a noise field and swirls around the pointer.
      </span>
    </div>
  );
}

/* ----------------------------------------------------- chromatic dispersion */

const VERTEX_SHADER = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;
uniform vec3 accent;

float stripes(vec2 p) {
  return 0.5 + 0.5 * sin(p.x * 7.0 + sin(p.y * 5.0 + time * 0.35) * 1.4);
}

vec3 environment(vec2 p) {
  vec3 base = mix(vec3(0.012, 0.03, 0.025), vec3(0.03, 0.09, 0.07), p.y * 0.5 + 0.5);
  float band = smoothstep(0.52, 0.0, abs(p.x + 0.35 + sin(time * 0.12) * 0.08));
  vec3 warm = vec3(0.92, 0.72, 0.48) * band * 0.55;
  vec3 cool = vec3(0.22, 0.62, 0.95) * smoothstep(0.7, 0.0, abs(p.y - 0.4)) * 0.24;
  float bars = stripes(p * vec2(8.0, 3.0)) * 0.05;
  return base + warm + cool + accent * bars;
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec2 p = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);
  vec2 light = (pointer * 2.0 - 1.0) * vec2(resolution.x / min(resolution.x, resolution.y), 1.0);

  float radius = 0.78;
  float d = length(p);
  if (d > radius) {
    vec3 outside = mix(vec3(0.006, 0.010, 0.012), vec3(0.022, 0.032, 0.030), 0.5 + 0.5 * p.y);
    outside += vec3(0.055, 0.030, 0.016) * exp(-pow((p.x + 1.35) * 1.1, 2.0));
    outside += accent * 0.04 * exp(-abs(d - radius) * 10.0);
    float vignette = smoothstep(2.0, 0.7, d);
    gl_FragColor = vec4(outside * (0.5 + vignette * 0.5), 1.0);
    return;
  }

  vec3 normal = normalize(vec3(p, sqrt(max(0.0, radius * radius - d * d)) / radius));
  vec3 view = vec3(0.0, 0.0, -1.0);
  float edge = smoothstep(radius, radius - 0.08, d);
  vec3 colour = environment(p) * 0.72 + vec3(0.012, 0.016, 0.015);

  // Three slightly different refractions separate the channels at the rim.
  vec3 refractR = refract(view, normal, 0.675);
  vec3 refractG = refract(view, normal, 0.72);
  vec3 refractB = refract(view, normal, 0.765);
  vec3 sampleR = environment(p + refractR.xy * (0.55 + d * 0.55) + vec2(0.45, 0.0));
  vec3 sampleG = environment(p + refractG.xy * (0.55 + d * 0.55) + vec2(0.45, 0.0));
  vec3 sampleB = environment(p + refractB.xy * (0.55 + d * 0.55) + vec2(0.45, 0.0));
  colour = mix(colour, vec3(sampleR.r, sampleG.g, sampleB.b), edge);

  float split = smoothstep(radius * 0.5, radius, d);
  float side = clamp(p.x / radius * 0.5 + 0.5, 0.0, 1.0);
  colour.r += split * (0.30 + side * 0.22);
  colour.b += split * (0.24 + (1.0 - side) * 0.20);
  colour.g -= split * 0.055;
  float fresnel = pow(1.0 - max(0.0, dot(normal, -view)), 2.6);
  vec3 rim = mix(vec3(0.55, 0.95, 0.8), accent, 0.55) * fresnel * 0.3;
  vec3 highlight = vec3(1.0, 0.98, 0.92) * pow(max(0.0, dot(normal, normalize(vec3(light, 1.4)))), 40.0);
  float core = smoothstep(radius, radius * 0.2, d);

  colour += rim;
  colour += highlight * 0.9;
  colour *= 0.82 + core * 0.18;
  colour += accent * 0.08 * smoothstep(0.15, 0.0, abs(d - radius * 0.72));

  gl_FragColor = vec4(colour, 1.0);
}
`;

export function DispersionDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: true, alpha: false });
    if (!canvas || !gl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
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
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const resolution = gl.getUniformLocation(program, "resolution");
    const pointer = gl.getUniformLocation(program, "pointer");
    const time = gl.getUniformLocation(program, "time");
    const accent = gl.getUniformLocation(program, "accent");

    const pointerValue = { x: 0.62, y: 0.66 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let started = performance.now();
    let visible = true;
    let accentValue = rgb(accentOf(canvas));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      accentValue = rgb(accentOf(canvas));
      paint();
    };

    const paint = () => {
      if (!visible) return;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolution, width, height);
      gl.uniform2f(pointer, pointerValue.x, pointerValue.y);
      gl.uniform1f(time, (performance.now() - started) / 1000);
      gl.uniform3f(accent, accentValue[0] / 255, accentValue[1] / 255, accentValue[2] / 255);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = () => {
      paint();
      frame = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerValue.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      pointerValue.y = 1 - Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    };
    const visibility = () => {
      visible = !document.hidden;
      cancelAnimationFrame(frame);
      if (visible && !reduced) frame = requestAnimationFrame(tick);
      else paint();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", move);
    document.addEventListener("visibilitychange", visibility);
    if (!reduced) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", visibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-dispersion">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="ddx-demo-label">dispersion · RGB refraction</span>
      <span className="sr-only">
        A glass sphere refracts a lit room, with separate red, green and blue offsets at the rim.
      </span>
    </div>
  );
}

/* ------------------------------------------------------------ magnetic field */

export function MagneticFieldDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false };
    let width = 0;
    let height = 0;
    let frame = 0;
    let time = 0;
    let accent = accentOf(canvas);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      accent = accentOf(canvas);
    };

    const paint = (animate: boolean) => {
      context.fillStyle = "#050b08";
      context.fillRect(0, 0, width, height);
      const [r, g, b] = rgb(accent);
      const speed = speedOf(canvas) * (animate ? 1 : 0);
      time += 0.006 * speed;

      const poleA = {
        x: width * (0.32 + Math.sin(time) * 0.08),
        y: height * (0.5 + Math.cos(time * 1.3) * 0.08),
      };
      const poleB = {
        x: width * (0.68 + Math.cos(time * 0.8) * 0.07),
        y: height * (0.5 + Math.sin(time * 1.1) * 0.1),
      };
      const source = pointer.active ? { x: pointer.x, y: pointer.y } : poleA;

      const stepX = Math.max(13, width / 46);
      const stepY = Math.max(13, height / 30);
      for (let y = stepY * 0.5; y < height; y += stepY) {
        for (let x = stepX * 0.5; x < width; x += stepX) {
          const field = (px: number, py: number) => {
            const ax = px - poleA.x;
            const ay = py - poleA.y;
            const bx = px - poleB.x;
            const by = py - poleB.y;
            const da = Math.max(26, Math.hypot(ax, ay));
            const db = Math.max(26, Math.hypot(bx, by));
            const sx = px - source.x;
            const sy = py - source.y;
            const ds = Math.max(22, Math.hypot(sx, sy));
            return {
              x: ax / (da * da) - bx / (db * db) + (sx / (ds * ds)) * 0.55,
              y: ay / (da * da) - by / (db * db) + (sy / (ds * ds)) * 0.55,
              strength: 1 / da + 1 / db + (pointer.active ? 0.6 / ds : 0),
            };
          };
          const vector = field(x, y);
          const length = Math.hypot(vector.x, vector.y) || 1;
          const angle = Math.atan2(vector.y, vector.x);
          const reach = 4.4;
          context.strokeStyle = `rgba(${r},${g},${b},${Math.min(0.6, vector.strength * 12)})`;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(x - Math.cos(angle) * reach, y - Math.sin(angle) * reach);
          context.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
          context.stroke();
        }
      }

      for (const [index, pole] of [poleA, poleB].entries()) {
        const glow = context.createRadialGradient(pole.x, pole.y, 0, pole.x, pole.y, 34);
        glow.addColorStop(0, `rgba(${r},${g},${b},0.8)`);
        glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
        context.fillStyle = glow;
        context.beginPath();
        context.arc(pole.x, pole.y, 34, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = index === 0 ? "#f3fff7" : "#9ae66e";
        context.beginPath();
        context.arc(pole.x, pole.y, 3.4, 0, Math.PI * 2);
        context.fill();
      }
    };

    const tick = () => {
      paint(true);
      frame = requestAnimationFrame(tick);
    };

    resize();
    paint(true);
    const observer = new ResizeObserver(() => {
      resize();
      paint(false);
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
  }, []);

  return (
    <div className="ddx-demo ddx-demo-magnetic-field">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="ddx-demo-label">magnetic field · dipole + pointer</span>
      <span className="sr-only">
        Iron-filing lines connect two magnetic poles and bend toward the pointer.
      </span>
    </div>
  );
}

/* ------------------------------------------------------- type to particles */

type TypeParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
};

const WORD_A = "DEVDOCX";
const WORD_B = "MOTION";

export function TypeParticlesDemo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false };
    const offscreen = document.createElement("canvas");
    const offContext = offscreen.getContext("2d", { willReadFrequently: true });
    let particles: TypeParticle[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let accent = accentOf(canvas);

    const targetsFor = (word: string) => {
      if (!offContext) return [] as { x: number; y: number }[];
      offscreen.width = Math.max(1, Math.round(width));
      offscreen.height = Math.max(1, Math.round(height));
      offContext.clearRect(0, 0, width, height);
      let size = Math.min((width * 0.84) / (word.length * 0.72), height * 0.44);
      offContext.font = `800 ${Math.max(20, size)}px ui-sans-serif, system-ui, sans-serif`;
      while (size > 20 && offContext.measureText(word).width > width * 0.86) {
        size -= 2;
        offContext.font = `800 ${size}px ui-sans-serif, system-ui, sans-serif`;
      }
      offContext.textAlign = "center";
      offContext.textBaseline = "middle";
      offContext.fillStyle = "#ffffff";
      offContext.fillText(word, width / 2, height / 2);
      const data = offContext.getImageData(0, 0, offscreen.width, offscreen.height).data;
      const points: { x: number; y: number }[] = [];
      const step = Math.max(3, Math.round(width / 260));
      for (let y = 0; y < offscreen.height; y += step) {
        for (let x = 0; x < offscreen.width; x += step) {
          if ((data[(y * offscreen.width + x) * 4 + 3] ?? 0) > 140) points.push({ x, y });
        }
      }
      return points;
    };

    const assign = (word: string) => {
      const points = targetsFor(word);
      if (points.length === 0) return;
      for (let index = 0; index < particles.length; index += 1) {
        const point = points[index % points.length]!;
        particles[index]!.tx = point.x;
        particles[index]!.ty = point.y;
      }
    };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      accent = accentOf(canvas);
      const count = Math.max(700, Math.min(2400, Math.round((width * height) / 95)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        tx: width / 2,
        ty: height / 2,
        size: Math.random() > 0.86 ? 1.8 : 1.15,
      }));
      assign(Math.floor(performance.now() / 4200) % 2 === 0 ? WORD_A : WORD_B);
    };

    const paint = (animate: boolean) => {
      context.fillStyle = "rgba(4,9,7,0.3)";
      context.fillRect(0, 0, width, height);
      const [r, g, b] = rgb(accent);
      const speed = speedOf(canvas);

      for (const particle of particles) {
        if (animate) {
          particle.vx += (particle.tx - particle.x) * 0.018 * speed;
          particle.vy += (particle.ty - particle.y) * 0.018 * speed;

          if (pointer.active) {
            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 96 && distance > 0.1) {
              const force = ((96 - distance) / 96) * 7;
              particle.vx += (dx / distance) * force;
              particle.vy += (dy / distance) * force;
            }
          }

          particle.vx *= 0.86;
          particle.vy *= 0.86;
          particle.x += particle.vx;
          particle.y += particle.vy;
        } else {
          particle.x = particle.tx;
          particle.y = particle.ty;
        }

        const alpha = 0.5 + Math.min(0.5, Math.hypot(particle.vx, particle.vy) * 0.12);
        context.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        context.fillRect(particle.x, particle.y, particle.size, particle.size);
      }

    };

    const tick = () => {
      paint(true);
      frame = requestAnimationFrame(tick);
    };

    // `assign` is cheap when called once per second; the interval also keeps the
    // two words alternating even with a low frame rate.
    const alternator = window.setInterval(() => {
      if (reduced) return;
      const next = Math.floor(performance.now() / 4200) % 2 === 0 ? WORD_A : WORD_B;
      assign(next);
    }, 4200);

    build();
    paint(false);
    const observer = new ResizeObserver(() => {
      build();
      paint(false);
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
      window.clearInterval(alternator);
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <div className="ddx-demo ddx-demo-type-particles">
      <canvas ref={ref} className="ddx-rain-canvas" aria-hidden="true" />
      <span className="ddx-demo-label">type particles · sampled glyphs</span>
      <span className="sr-only">
        Particles form the word DEVDOCX, then MOTION, and scatter away from the pointer.
      </span>
    </div>
  );
}
