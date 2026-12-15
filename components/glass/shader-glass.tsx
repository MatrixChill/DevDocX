"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const FRAGMENT = `
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform float uRefract;
  uniform vec2 uPointer;

  float sdRound(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = vUv - 0.5;
    float d = sdRound(p, vec2(0.42, 0.34), 0.08);
    if (d > 0.0) discard;

    float edge = smoothstep(-0.11, 0.0, d);
    vec2 normal = normalize(vec2(
      sdRound(p + vec2(0.003, 0.0), vec2(0.42, 0.34), 0.08) - d,
      sdRound(p + vec2(0.0, 0.003), vec2(0.42, 0.34), 0.08) - d
    ) + 0.0001);
    vec2 offset = normal * edge * uRefract * 0.055 + (uPointer - 0.5) * 0.006;
    vec3 col = texture2D(uTex, vUv + offset).rgb;
    col = mix(col, vec3(0.0, 1.0, 0.25), 0.035);
    col += edge * 0.10;
    float spec = smoothstep(0.55, 0.0, length(normal - normalize(vec2(-0.7, 0.8))));
    col += spec * edge * 0.22;
    float rim = smoothstep(0.0, -0.02, d) - smoothstep(-0.02, -0.05, d);
    col += rim * 0.10;
    gl_FragColor = vec4(col, 0.94);
  }
`;

function backgroundTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 500;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable");
  const gradient = ctx.createLinearGradient(0, 0, 800, 500);
  gradient.addColorStop(0, "#09140d");
  gradient.addColorStop(0.5, "#102019");
  gradient.addColorStop(1, "#07100b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 800, 500);
  ctx.strokeStyle = "rgba(0,255,65,0.2)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 800; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }
  for (let y = 0; y < 500; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(800, y);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(220,255,230,0.92)";
  ctx.font = "700 82px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("GLASS", 48, 190);
  ctx.fillStyle = "rgba(0,255,65,0.85)";
  ctx.font = "600 22px ui-monospace, monospace";
  ctx.fillText("OPTICAL / 04", 54, 232);
  ctx.fillStyle = "rgba(161,206,178,0.55)";
  ctx.font = "17px ui-monospace, monospace";
  ["edge displacement", "specular reflection", "chromatic control", "depth + thickness"].forEach((line, i) => {
    ctx.fillText(line, 480, 120 + i * 28);
  });
  ctx.fillStyle = "rgba(194,108,70,0.65)";
  ctx.beginPath();
  ctx.arc(660, 390, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(65,120,200,0.55)";
  ctx.beginPath();
  ctx.arc(120, 420, 70, 0, Math.PI * 2);
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  // Non-power-of-two canvas: mipmaps would leave the texture incomplete in
  // WebGL1 and sample as black inside the shader.
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
}

export default function ShaderGlass({ refraction, tint }: { refraction: number; tint: number }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setClearAlpha(0);
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const texture = backgroundTexture();
    const material = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTex: { value: texture },
        uRefract: { value: refraction },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: FRAGMENT,
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(geometry, material));

    function render() {
      renderer.render(scene, camera);
    }

    function resize() {
      const clientWidth = hostRef.current?.clientWidth ?? 0;
      const clientHeight = hostRef.current?.clientHeight ?? 0;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth, clientHeight, false);
      render();
    }

    function onPointer(event: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      material.uniforms.uPointer!.value.set(
        (event.clientX - rect.left) / rect.width,
        1 - (event.clientY - rect.top) / rect.height,
      );
      render();
    }

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    renderer.domElement.addEventListener("pointermove", onPointer, { passive: true });
    resize();

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) render();

    return () => {
      ro.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointer);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [refraction, tint]);

  return <div ref={hostRef} className="absolute inset-0" style={{ filter: `hue-rotate(${tint * 12}deg)` }} />;
}
