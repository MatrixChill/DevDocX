"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  Curve,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  EquirectangularReflectionMapping,
  ExtrudeGeometry,
  FogExp2,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NormalBlending,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  Texture,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { readStageBudget, reportSoftwareRenderer } from "@/lib/graphics-quality";

const GREEN = 0x00ff41;
const MINT = 0xb8ffd2;
const CYAN = 0x7ae8ff;

/* --------------------------------------------------------------- textures */

function environmentTexture(light: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d canvas unavailable");

  const base = ctx.createLinearGradient(0, 0, 1024, 512);
  if (light) {
    base.addColorStop(0, "#fbfffa");
    base.addColorStop(0.42, "#e4f1e5");
    base.addColorStop(1, "#f4faf3");
  } else {
    base.addColorStop(0, "#020604");
    base.addColorStop(0.42, "#06130c");
    base.addColorStop(1, "#030807");
  }
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 512);

  const key = ctx.createRadialGradient(248, 156, 16, 248, 156, 350);
  key.addColorStop(0, light ? "rgba(255,255,255,1)" : "rgba(225,255,235,1)");
  key.addColorStop(0.08, light ? "rgba(120,215,160,0.55)" : "rgba(132,255,174,0.92)");
  key.addColorStop(0.42, light ? "rgba(6,122,51,0.18)" : "rgba(0,120,52,0.34)");
  key.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, 1024, 512);

  const cool = ctx.createRadialGradient(812, 318, 8, 812, 318, 300);
  cool.addColorStop(0, light ? "rgba(255,255,255,0.95)" : "rgba(198,247,255,0.92)");
  cool.addColorStop(0.32, light ? "rgba(120,200,220,0.26)" : "rgba(56,168,190,0.36)");
  cool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = cool;
  ctx.fillRect(0, 0, 1024, 512);

  // Long soft strips give the metal and the prism edges something to catch.
  for (const [x, width, alpha] of [
    [118, 24, light ? 0.5 : 0.34],
    [452, 8, light ? 0.36 : 0.24],
    [684, 40, light ? 0.22 : 0.16],
    [944, 10, light ? 0.4 : 0.28],
  ] as const) {
    const strip = ctx.createLinearGradient(x, 0, x + width, 0);
    strip.addColorStop(0, "rgba(0,0,0,0)");
    strip.addColorStop(0.5, light ? `rgba(255,255,255,${alpha})` : `rgba(190,255,214,${alpha})`);
    strip.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = strip;
    ctx.fillRect(x, 0, width, 512);
  }

  // A low warm-white horizon, kept subtle so the green remains the signal.
  const horizon = ctx.createLinearGradient(0, 350, 0, 376);
  horizon.addColorStop(0, "rgba(0,0,0,0)");
  horizon.addColorStop(0.5, light ? "rgba(255,255,255,0.8)" : "rgba(212,255,230,0.2)");
  horizon.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = horizon;
  ctx.fillRect(0, 350, 1024, 26);

  const texture = new CanvasTexture(canvas);
  texture.mapping = EquirectangularReflectionMapping;
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d canvas unavailable");
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.22, "rgba(215,255,226,0.95)");
  glow.addColorStop(0.5, "rgba(0,255,65,0.4)");
  glow.addColorStop(1, "rgba(0,255,65,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function shadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d canvas unavailable");
  const shadow = ctx.createRadialGradient(128, 64, 4, 128, 64, 122);
  shadow.addColorStop(0, "rgba(0,0,0,0.72)");
  shadow.addColorStop(0.5, "rgba(0,0,0,0.32)");
  shadow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shadow;
  ctx.fillRect(0, 0, 256, 128);
  return new CanvasTexture(canvas);
}

/* --------------------------------------------------------------- geometry */

function roundedRect(width: number, height: number, radius: number) {
  const shape = new Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function dShape() {
  const shape = new Shape();
  shape.moveTo(-0.78, -1);
  shape.lineTo(-0.78, 1);
  shape.lineTo(-0.02, 1);
  shape.bezierCurveTo(1.08, 1, 1.08, -1, -0.02, -1);
  shape.closePath();

  const hole = new Path();
  hole.moveTo(-0.34, -0.6);
  hole.lineTo(-0.34, 0.6);
  hole.lineTo(-0.02, 0.6);
  hole.bezierCurveTo(0.58, 0.6, 0.58, -0.6, -0.02, -0.6);
  hole.closePath();
  shape.holes.push(hole);
  return shape;
}

function xShape() {
  const shape = new Shape();
  shape.moveTo(-0.9, 1);
  shape.lineTo(-0.2, 1);
  shape.lineTo(0, 0.56);
  shape.lineTo(0.2, 1);
  shape.lineTo(0.9, 1);
  shape.lineTo(0.34, -0.08);
  shape.lineTo(0.9, -1);
  shape.lineTo(0.2, -1);
  shape.lineTo(0, -0.56);
  shape.lineTo(-0.2, -1);
  shape.lineTo(-0.9, -1);
  shape.lineTo(-0.34, -0.08);
  shape.closePath();
  return shape;
}

function extrude(shape: Shape, depth = 0.34) {
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 4,
    curveSegments: 28,
    steps: 1,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

/* --------------------------------------------------------------- shaders */

function gridMaterial(light: boolean) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: light ? NormalBlending : AdditiveBlending,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new Vector2(0.5, 0.5) },
      uInk: { value: new Color(light ? 0x0a5d2a : 0x004818) },
      uAccent: { value: new Color(light ? 0x0b7a3a : 0x00ff4d) },
      uOpacity: { value: light ? 0.62 : 1 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uPointer;
      uniform vec3 uInk;
      uniform vec3 uAccent;
      uniform float uOpacity;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float grid(vec2 uv, float scale) {
        vec2 g = abs(fract(uv * scale - 0.5) - 0.5) / fwidth(uv * scale);
        return 1.0 - min(min(g.x, g.y), 1.0);
      }

      void main() {
        float line = grid(vUv, 30.0) * 0.18 + grid(vUv, 7.0) * 0.08;
        float fade = smoothstep(1.0, 0.05, length(vUv - vec2(0.5, 0.52)) * 1.45);

        float columns = 64.0;
        float column = floor(vUv.x * columns);
        float lane = fract(vUv.x * columns);
        float seed = hash(vec2(column, 9.0));
        float fall = fract(vUv.y * 0.8 - uTime * (0.1 + seed * 0.22) + seed * 5.0);
        float streak = smoothstep(0.9, 1.0, lane) * smoothstep(0.0, 0.18, fall) * smoothstep(1.0, 0.52, fall);

        float ripple = length((vUv - uPointer) * vec2(1.65, 0.82));
        float halo = smoothstep(0.42, 0.0, ripple) * (0.08 + 0.05 * sin(uTime * 1.4));
        float ring = smoothstep(0.012, 0.0, abs(ripple - 0.31)) * 0.2;

        vec3 color = mix(uInk, uAccent, line * 1.8 + streak);
        gl_FragColor = vec4(color, (line * 0.42 + streak * 0.55 + halo + ring) * fade * uOpacity);
      }
    `,
  });
}

function rainGlassMaterial(light: boolean) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: light ? NormalBlending : AdditiveBlending,
    side: DoubleSide,
    uniforms: { uTime: { value: 0 }, uLight: { value: light ? 1 : 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uLight;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        float lane = floor(vUv.x * 34.0);
        float seed = hash(vec2(lane, 4.0));
        float local = fract(vUv.x * 34.0);
        float fall = fract(vUv.y * 0.7 + uTime * (0.06 + seed * 0.16) + seed * 4.0);
        float drop = smoothstep(0.0, 0.05, fall) * smoothstep(0.3, 0.0, fall);
        float width = smoothstep(0.08, 0.0, abs(local - 0.5));
        float glint = smoothstep(0.35, 0.0, abs(fall - 0.14)) * width;
        float edge = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x)
                   * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
        vec3 color = mix(vec3(0.0, 0.82, 0.3), vec3(0.72, 1.0, 0.9), glint);
        if (uLight > 0.5) color = mix(vec3(0.02, 0.38, 0.16), vec3(0.08, 0.55, 0.28), glint);
        gl_FragColor = vec4(color, (drop * width * (uLight > 0.5 ? 0.5 : 0.34) + glint * 0.25) * edge);
      }
    `,
  });
}

function hologramMaterial(light: boolean) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: light ? NormalBlending : AdditiveBlending,
    side: DoubleSide,
    uniforms: { uTime: { value: 0 }, uLight: { value: light ? 1 : 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uLight;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
      }

      void main() {
        vec2 px = abs(fract(vUv * vec2(22.0, 14.0) - 0.5) - 0.5) / fwidth(vUv * vec2(22.0, 14.0));
        float grid = 1.0 - min(min(px.x, px.y), 1.0);
        float scan = smoothstep(0.94, 1.0, sin((vUv.y * 2.2 - uTime * 0.16) * 6.2831) * 0.5 + 0.5);
        float band = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
        float blocks = step(0.55, hash(floor(vUv * vec2(18.0, 9.0)) + floor(uTime * 0.8))) * 0.12 * band;
        float edgeX = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x);
        float edgeY = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
        vec3 color = mix(vec3(0.0, 0.9, 0.42), vec3(0.42, 0.9, 1.0), vUv.y);
        if (uLight > 0.5) color = mix(vec3(0.02, 0.4, 0.16), vec3(0.05, 0.55, 0.3), vUv.y);
        gl_FragColor = vec4(color, (grid * 0.12 + scan * 0.1 + blocks) * edgeX * edgeY * (uLight > 0.5 ? 1.8 : 1.0));
      }
    `,
  });
}

function dataMaterial(color: number, light: boolean) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: light ? NormalBlending : AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new Color(color) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColor;
      void main() {
        float dash = smoothstep(0.55, 0.95, fract(vUv.x * 20.0 - uTime * 0.82));
        float glow = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
        float ends = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
        gl_FragColor = vec4(uColor, (0.12 + dash * 0.62) * glow * ends * 1.5);
      }
    `,
  });
}

function volumetricMaterial(color: number, strength: number, light: boolean) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: light ? NormalBlending : AdditiveBlending,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new Color(color) },
      uStrength: { value: strength },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uStrength;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(91.7, 241.3))) * 43758.5453);
      }
      void main() {
        float edge = pow(1.0 - abs(vUv.x - 0.5) * 2.0, 2.2);
        float fall = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.4, vUv.y);
        float grain = hash(floor(vec2(vUv.x * 40.0, vUv.y * 70.0 - uTime * 3.0)));
        gl_FragColor = vec4(uColor, edge * fall * (0.022 + grain * 0.035) * uStrength);
      }
    `,
  });
}

/* ------------------------------------------------------------------ scene */

export default function DevDocxScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const read = () =>
      setTheme(document.documentElement.dataset.theme === "paper" ? "light" : "dark");
    read();
    window.addEventListener("ddx-theme-change", read);
    return () => window.removeEventListener("ddx-theme-change", read);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const light = theme === "light";
    const scene = new Scene();
    scene.background = new Color(light ? 0xdde9df : 0x040806);
    scene.fog = new FogExp2(light ? 0xd9e6dc : 0x061009, light ? 0.021 : 0.028);

    const camera = new PerspectiveCamera(41, 1, 0.1, 40);
    let lookX = 0.55;
    camera.position.set(0.18, 0.12, 8.35);
    camera.lookAt(lookX, 0.05, -0.35);

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }
    const rendererQuality = document.documentElement.dataset.quality ?? "balanced";
    // Software WebGL (CI, remote desktops, blocked GPUs) cannot carry the same
    // pixel and particle budget. Keep every effect and reduce its cost instead
    // of dropping the scene.
    let softwareRenderer = false;
    try {
      const gl = renderer.getContext();
      const debug = gl.getExtension("WEBGL_debug_renderer_info");
      const gpu = debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
      softwareRenderer = /swiftshader|llvmpipe|software/i.test(gpu);
    } catch {
      softwareRenderer = false;
    }
    if (softwareRenderer) {
      reportSoftwareRenderer(true);
      // MSAA is very expensive on a software rasteriser. Rebuild the renderer
      // without antialiasing; the scene, materials and effects stay the same.
      try {
        const replacement = new WebGLRenderer({
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
        });
        const previousCanvas = renderer.domElement;
        renderer.dispose();
        try {
          renderer.forceContextLoss();
        } catch {
          /* context may already be gone */
        }
        previousCanvas.remove();
        renderer = replacement;
      } catch {
        /* keep the antialiased renderer if the second context fails */
      }
    }
    // Reuse the central low budget for software rasterisation, capped like the
    // shader stage: lower backing resolution, fewer particles and a lower FPS
    // ceiling, without removing any effect. Hardware renderers keep the existing
    // resolution and density.
    const baseBudget = readStageBudget();
    const softwareBudget = softwareRenderer
      ? {
          ...baseBudget,
          maxDpr: Math.min(baseBudget.maxDpr, 0.75),
          pixelBudget: Math.min(baseBudget.pixelBudget, 150_000),
          particleScale: Math.min(baseBudget.particleScale, 0.35),
          maxParticles: Math.min(baseBudget.maxParticles, 800),
        }
      : null;
    const fullQuality = rendererQuality === "full" && !softwareRenderer;
    const basePixelRatio = Math.min(window.devicePixelRatio, fullQuality ? 1.75 : 1.35);
    const softwarePixelRatio = (width: number, height: number) => {
      if (!softwareBudget) return basePixelRatio;
      const area = Math.max(1, width * height);
      const budgetRatio = Math.sqrt(softwareBudget.pixelBudget / area);
      return Math.max(0.35, Math.min(window.devicePixelRatio || 1, softwareBudget.maxDpr, budgetRatio));
    };
    renderer.setClearColor(light ? 0xdde9df : 0x040806, 1);
    renderer.setPixelRatio(softwarePixelRatio(host.clientWidth || 1350, host.clientHeight || 940));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = light ? 1.0 : 1.3;
    renderer.domElement.className = "spatial-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const world = new Group();
    world.position.x = 0.16;
    scene.add(world);

    const geometries: BufferGeometry[] = [];
    const materials: Material[] = [];
    const textures: Texture[] = [];
    const track = <T extends BufferGeometry | Material | Texture>(item: T) => {
      if (item instanceof BufferGeometry) geometries.push(item);
      else if (item instanceof Texture) textures.push(item);
      else materials.push(item as Material);
      return item;
    };

    const environment = track(environmentTexture(light));
    scene.environment = environment;
    scene.environmentIntensity = light ? 1.2 : 1.05;

    /* ---------------------------------------------------------- monogram */

    const metal = track(
      new MeshPhysicalMaterial({
        color: light ? 0x2f6b4a : 0xf1fff5,
        metalness: 1,
        roughness: light ? 0.2 : 0.085,
        clearcoat: 0.85,
        clearcoatRoughness: 0.06,
        iridescence: 0.22,
        iridescenceIOR: 1.34,
        envMapIntensity: light ? 2.6 : 3.4,
        emissive: new Color(light ? 0x0a3a1d : 0x00240f),
        emissiveIntensity: light ? 0.18 : 0.32,
      }),
    );

    const monogram = new Group();
    monogram.position.set(0.22, 0.08, -0.98);
    monogram.rotation.set(-0.05, -0.3, 0.025);
    monogram.scale.setScalar(0.9);
    world.add(monogram);

    const dGeo = track(extrude(dShape()));
    const dMesh = new Mesh(dGeo, metal);
    dMesh.position.x = -0.83;
    dMesh.userData.href = "/library";
    monogram.add(dMesh);

    const xGeo = track(extrude(xShape(), 0.36));
    const xMesh = new Mesh(xGeo, metal);
    xMesh.position.x = 0.93;
    xMesh.userData.href = "/library";
    monogram.add(xMesh);

    const edgeMat = track(
      new LineBasicMaterial({
        color: light ? 0x0b5c2c : 0x9dffc0,
        transparent: true,
        opacity: light ? 0.34 : 0.2,
        blending: light ? NormalBlending : AdditiveBlending,
        depthWrite: false,
      }),
    );
    for (const [geometry, parent] of [
      [new EdgesGeometry(dGeo, 32), dMesh],
      [new EdgesGeometry(xGeo, 32), xMesh],
    ] as const) {
      track(geometry);
      parent.add(new LineSegments(geometry, edgeMat));
    }

    /* ------------------------------------------------------------- prism */

    const prismShape = roundedRect(1.88, 2.48, 0.24);
    const prismGeo = track(
      new ExtrudeGeometry(prismShape, {
        depth: 0.55,
        bevelEnabled: true,
        bevelThickness: 0.14,
        bevelSize: 0.13,
        bevelSegments: 6,
        curveSegments: 28,
        steps: 1,
      }),
    );
    prismGeo.center();

    const prismMat = track(
      new MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: softwareRenderer ? 0.08 : 0.022,
        // Software WebGL cannot afford a second transmission render target.
        // Keep a translucent optical body with the same rims and highlights.
        transmission: softwareRenderer ? 0 : 1,
        transparent: softwareRenderer,
        opacity: softwareRenderer ? (light ? 0.62 : 0.34) : 1,
        thickness: 0.48,
        ior: 1.43,
        dispersion: 1.8,
        attenuationColor: new Color(light ? 0x0a7a3c : 0x7dffc0),
        attenuationDistance: 5.5,
        clearcoat: 0.65,
        clearcoatRoughness: 0.02,
        iridescence: 0.04,
        iridescenceIOR: 1.26,
        specularIntensity: 1,
        specularColor: new Color(0xffffff),
        envMapIntensity: light ? 2 : 1.35,
      }),
    );
    const prism = new Mesh(prismGeo, prismMat);
    prism.position.set(1.86, 0.16, 0.62);
    prism.rotation.set(-0.025, -0.18, 0.012);
    prism.scale.setScalar(0.94);
    prism.userData.href = "/effects/liquid-glass";
    world.add(prism);

    const prismRainMat = track(rainGlassMaterial(light));
    const prismRainGeo = track(new PlaneGeometry(1.7, 2.24));
    const prismRain = new Mesh(prismRainGeo, prismRainMat);
    prismRain.position.z = 0.44;
    prism.add(prismRain);

    const prismEdgesGeo = track(new EdgesGeometry(prismGeo, 24));
    const prismEdgesMat = track(
      new LineBasicMaterial({
        color: light ? 0x0b5c2c : 0xd0ffe2,
        transparent: true,
        opacity: light ? 0.6 : 0.74,
        blending: light ? NormalBlending : AdditiveBlending,
        depthWrite: false,
      }),
    );
    prism.add(new LineSegments(prismEdgesGeo, prismEdgesMat));

    // A razor-thin second rim makes the optical body legible against black
    // without turning it into a grey box in front of the monogram.
    const prismRimGeo = track(new EdgesGeometry(prismGeo, 12));
    const prismRimMat = track(
      new LineBasicMaterial({
        color: light ? 0x067a33 : 0x35ff83,
        transparent: true,
        opacity: light ? 0.52 : 0.42,
        blending: light ? NormalBlending : AdditiveBlending,
        depthWrite: false,
      }),
    );
    const prismRim = new LineSegments(prismRimGeo, prismRimMat);
    prismRim.scale.setScalar(1.018);
    prism.add(prismRim);

    /* --------------------------------------------------------------- orb */

    const orbGeo = track(new SphereGeometry(0.48, 64, 64));
    const orbMat = track(
      new MeshPhysicalMaterial({
        color: light ? 0x9fe3bb : 0xa9ecff,
        metalness: 0.12,
        roughness: softwareRenderer ? 0.16 : 0.04,
        transmission: softwareRenderer ? 0 : 0.76,
        transparent: softwareRenderer,
        opacity: softwareRenderer ? 0.92 : 1,
        thickness: 0.55,
        ior: 1.5,
        dispersion: 1.4,
        iridescence: light ? 0.45 : 0.92,
        iridescenceIOR: 1.36,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: light ? 1.9 : 1.85,
      }),
    );
    const orb = new Mesh(orbGeo, orbMat);
    orb.position.set(2.3, 1.12, 1.28);
    orb.userData.href = "/effects/particle-sphere";
    world.add(orb);

    const ringGeo = track(new TorusGeometry(0.74, 0.007, 8, 180));
    const ringMat = track(
      new MeshBasicMaterial({
        color: light ? 0x0b7a3a : 0x8dffb0,
        transparent: true,
        opacity: light ? 0.55 : 0.48,
        blending: light ? NormalBlending : AdditiveBlending,
        depthWrite: false,
      }),
    );
    const ring = new Mesh(ringGeo, ringMat);
    ring.position.copy(orb.position);
    ring.rotation.set(1.12, 0.22, 0.4);
    world.add(ring);

    const orbitGeo = track(new TorusGeometry(0.93, 0.005, 6, 180));
    const orbitMat = track(
      new MeshBasicMaterial({
        color: light ? 0x0b6f8a : 0x6ed8ff,
        transparent: true,
        opacity: light ? 0.28 : 0.2,
        blending: light ? NormalBlending : AdditiveBlending,
        depthWrite: false,
      }),
    );
    const orbit = new Mesh(orbitGeo, orbitMat);
    orbit.position.copy(orb.position);
    orbit.rotation.set(0.42, 1.08, -0.16);
    world.add(orbit);

    /* --------------------------------------------------------- hologram */

    const holoGeo = track(new PlaneGeometry(2.2, 1.22, 1, 1));
    const holoMat = track(hologramMaterial(light));
    const holo = new Mesh(holoGeo, holoMat);
    holo.position.set(0.52, 2.05, -2.25);
    holo.rotation.set(-0.04, -0.13, 0.015);
    holo.userData.href = "/effects/matrix-rain";
    world.add(holo);

    const holoFrameGeo = track(new EdgesGeometry(holoGeo));
    const holoFrameMat = track(
      new LineBasicMaterial({
        color: light ? 0x0b7a3a : 0x4dffb0,
        transparent: true,
        opacity: light ? 0.5 : 0.35,
        blending: light ? NormalBlending : AdditiveBlending,
        depthWrite: false,
      }),
    );
    const holoFrame = new LineSegments(holoFrameGeo, holoFrameMat);
    holoFrame.position.copy(holo.position);
    holoFrame.rotation.copy(holo.rotation);
    world.add(holoFrame);

    for (const [x, y] of [
      [-1.16, 0.62],
      [1.16, 0.62],
      [-1.16, -0.62],
    ] as const) {
      const nodeGeo = track(new BoxGeometry(0.055, 0.055, 0.055));
      const nodeMat = track(
        new MeshBasicMaterial({
          color: light ? 0x067a33 : 0x8dffc0,
          transparent: true,
          opacity: 0.9,
          blending: light ? NormalBlending : AdditiveBlending,
        }),
      );
      const node = new Mesh(nodeGeo, nodeMat);
      node.position.set(x, y, 0.02);
      holo.add(node);
    }

    /* ------------------------------------------------------- data flows */

    const streamGroup = new Group();
    world.add(streamGroup);
    const streamMaterials: ShaderMaterial[] = [];
    const pulses: { mesh: Mesh; curve: Curve<Vector3>; offset: number; speed: number }[] = [];

    const curves = [
      new CatmullRomCurve3([
        new Vector3(2.16, 1.52, 1.26),
        new Vector3(2.14, 0.94, 1.78),
        new Vector3(1.72, 0.34, 1.25),
        new Vector3(1.5, 0.05, 1.02),
      ]),
      new CatmullRomCurve3([
        new Vector3(2.1, 1.82, 1.02),
        new Vector3(1.82, 2.32, -0.42),
        new Vector3(1.34, 2.05, -1.42),
        new Vector3(1.28, 1.7, -2.2),
      ]),
      new CatmullRomCurve3([
        new Vector3(0.42, 0.9, 0.7),
        new Vector3(0.3, 1.36, -0.66),
        new Vector3(0.72, 1.68, -1.55),
        new Vector3(0.86, 1.72, -2.24),
      ]),
      new CatmullRomCurve3([
        new Vector3(1.52, -1.18, 0.76),
        new Vector3(1.76, -1.68, 0.04),
        new Vector3(2.02, -1.52, -0.86),
      ]),
    ] as const;

    curves.forEach((curve, index) => {
      const tubeGeo = track(new TubeGeometry(curve, 72, 0.013, 5, false));
      const material = track(
        dataMaterial(index >= 2 ? (light ? 0x0b6f8a : CYAN) : light ? 0x0b7a3a : GREEN, light),
      );
      streamMaterials.push(material as ShaderMaterial);
      const tube = new Mesh(tubeGeo, material);
      streamGroup.add(tube);

      const pulseGeo = new SphereGeometry(index >= 2 ? 0.034 : 0.05, 12, 12);
      const pulseMat = new MeshBasicMaterial({
        color: light ? (index >= 2 ? 0x0b6f8a : 0x067a33) : index >= 2 ? CYAN : 0xd6ffe2,
        transparent: true,
        opacity: 0.95,
        blending: light ? NormalBlending : AdditiveBlending,
        depthWrite: false,
      });
      geometries.push(pulseGeo);
      materials.push(pulseMat);
      for (let bead = 0; bead < 2; bead += 1) {
        const mesh = new Mesh(pulseGeo, pulseMat);
        streamGroup.add(mesh);
        pulses.push({ mesh, curve, offset: bead * 0.5 + index * 0.16, speed: 0.055 + index * 0.012 });
      }
    });

    /* --------------------------------------------------- volumetric light */

    const shaftMaterialA = track(volumetricMaterial(light ? 0x0b7a3a : 0x69ff9f, 2.1, light));
    const shaftMaterialB = track(volumetricMaterial(light ? 0x0b6f8a : 0x67d8ff, 1.45, light));
    const shaftGeoA = track(new CylinderGeometry(0.1, 1.5, 5.3, 28, 1, true));
    const shaftGeoB = track(new CylinderGeometry(0.08, 0.85, 4.6, 24, 1, true));
    const shaftA = new Mesh(shaftGeoA, shaftMaterialA);
    shaftA.position.set(0.55, 1.65, -3.25);
    shaftA.rotation.set(0.06, 0.1, 0.14);
    const shaftB = new Mesh(shaftGeoB, shaftMaterialB);
    shaftB.position.set(2.9, 1.7, -2.8);
    shaftB.rotation.set(-0.04, -0.08, -0.18);
    world.add(shaftA, shaftB);

    /* -------------------------------------------------------------- floor */

    const floorMat = track(gridMaterial(light));
    const floorGeo = track(new PlaneGeometry(22, 22, 1, 1));
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0.4, -1.72, -0.25);
    world.add(floor);

    const shadowMat = track(
      new MeshBasicMaterial({
        map: track(shadowTexture()),
        transparent: true,
        opacity: light ? 0.22 : 0.55,
        depthWrite: false,
      }),
    );
    const shadowGeo = track(new PlaneGeometry(4.8, 2.4));
    const shadow = new Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(1.1, -1.68, 0.28);
    world.add(shadow);

    /* ---------------------------------------------------------- particles */

    const glow = track(glowTexture());
    const moteCount =
      softwareRenderer && softwareBudget
        ? Math.max(40, Math.min(softwareBudget.maxParticles, Math.round(300 * softwareBudget.particleScale)))
        : fullQuality
          ? 300
          : 190;
    const motePositions = new Float32Array(moteCount * 3);
    const moteVelocity = new Float32Array(moteCount * 3);
    const moteHome = new Float32Array(moteCount * 3);
    for (let index = 0; index < moteCount; index += 1) {
      const x = -2.2 + Math.random() * 5.6;
      const y = -1.9 + Math.random() * 4.2;
      const z = -2.6 + Math.random() * 4.2;
      motePositions[index * 3] = x;
      motePositions[index * 3 + 1] = y;
      motePositions[index * 3 + 2] = z;
      moteHome[index * 3] = x;
      moteHome[index * 3 + 1] = y;
      moteHome[index * 3 + 2] = z;
    }
    const moteGeo = track(new BufferGeometry());
    moteGeo.setAttribute("position", new BufferAttribute(motePositions, 3));
    const moteMat = track(
      new PointsMaterial({
        color: light ? 0x0b7a3a : 0x8dffb8,
        size: light ? 0.03 : 0.034,
        map: glow,
        transparent: true,
        opacity: light ? 0.6 : 0.72,
        depthWrite: false,
        blending: light ? NormalBlending : AdditiveBlending,
        sizeAttenuation: true,
      }),
    );
    const motes = new Points(moteGeo, moteMat);
    world.add(motes);

    /* --------------------------------------------------------- lighting */

    const ambient = new AmbientLight(light ? 0xf7fff9 : 0xd9f5e3, light ? 1.25 : 0.92);
    const hemisphere = new HemisphereLight(
      light ? 0xffffff : 0xf0fff5,
      light ? 0xcfe4d2 : 0x071a10,
      light ? 1 : 0.72,
    );
    const key = new PointLight(light ? 0xffffff : 0xaaffc2, light ? 42 : 62, 28, 2);
    key.position.set(3.8, 4.5, 5.8);
    const front = new PointLight(0xffffff, light ? 30 : 34, 11, 2);
    front.position.set(-1.6, 1.2, 5.6);
    const rim = new PointLight(light ? 0x8be8b0 : 0x72d8ff, light ? 22 : 46, 24, 2);
    rim.position.set(-4.2, 0.2, 4.2);
    const under = new PointLight(light ? 0x2f9a5c : 0x00ff41, light ? 12 : 28, 12, 2);
    under.position.set(1.2, -1.45, 1.3);
    const core = new PointLight(light ? 0xffffff : 0xd4ffdf, light ? 16 : 22, 7, 2);
    core.position.set(2.46, 1.58, 1.65);
    const fill = new DirectionalLight(0xffffff, light ? 1.2 : 1.7);
    fill.position.set(-2.5, 4, 6);
    scene.add(ambient, hemisphere, key, rim, under, core, fill, front);

    /* -------------------------------------------------------- interaction */

    const raycaster = new Raycaster();
    const pointerNdc = new Vector2(2, 2);
    const pointerTarget = new Vector2(0, 0);
    const pointerCurrent = new Vector2(0, 0);
    const pointerWorld = new Vector2(3, 3);
    let pointerStrength = 0;
    let blast = 0;
    let hovered = -1;
    let visible = true;
    let frame = 0;
    let last = 0;
    let alive = true;
    let hasPointer = false;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frameBudget =
      softwareRenderer && softwareBudget ? 1000 / softwareBudget.maxFps : fullQuality ? 16 : 30;

    function updatePointer(event: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      pointerNdc.x = x * 2 - 1;
      pointerNdc.y = -y * 2 + 1;
      pointerTarget.set(pointerNdc.x, pointerNdc.y);
      pointerWorld.set(pointerNdc.x * 3.15, pointerNdc.y * 2.35);
      pointerStrength = 1;
      hasPointer = true;
    }

    function scatter() {
      blast = 1;
    }

    const interactive = [prism, orb, holo, dMesh, xMesh];

    function onClick(event: MouseEvent) {
      updatePointer(event as unknown as PointerEvent);
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.intersectObjects(interactive, false)[0];
      if (hit?.object.userData.href) {
        router.push(String(hit.object.userData.href));
        return;
      }
      scatter();
    }

    function onLeave() {
      hasPointer = false;
      pointerStrength = 0;
      pointerTarget.set(0, 0);
      pointerWorld.set(3, 3);
      hovered = -1;
      renderer.domElement.style.cursor = "default";
    }

    function resize() {
      const width = hostRef.current?.clientWidth ?? 0;
      const height = hostRef.current?.clientHeight ?? 0;
      if (width === 0 || height === 0) return;
      const aspect = width / height;
      camera.aspect = aspect;
      // The hero is portrait on a wide page. Pull the camera back instead of
      // cropping the monogram and orb against the right edge.
      camera.position.z = aspect < 0.9 ? 10.8 : aspect < 1.15 ? 9.6 : 8.35;
      lookX = aspect < 0.9 ? 0.95 : 0.55;
      camera.updateProjectionMatrix();
      camera.lookAt(lookX, 0.05, -0.35);
      if (softwareRenderer) renderer.setPixelRatio(softwarePixelRatio(width, height));
      renderer.setSize(width, height, false);
    }

    function updateMotes(time: number) {
      for (let index = 0; index < moteCount; index += 1) {
        const offset = index * 3;
        let x = motePositions[offset] ?? 0;
        let y = motePositions[offset + 1] ?? 0;
        let z = motePositions[offset + 2] ?? 0;
        let vx = moteVelocity[offset] ?? 0;
        let vy = moteVelocity[offset + 1] ?? 0;
        let vz = moteVelocity[offset + 2] ?? 0;

        const hx = moteHome[offset] ?? x;
        const hy = moteHome[offset + 1] ?? y;
        const hz = moteHome[offset + 2] ?? z;
        vx += (hx - x) * 0.0013;
        vy += (hy - y) * 0.0013;
        vz += (hz - z) * 0.0013;
        vx += Math.sin(time * 0.42 + index * 2.1) * 0.00005;
        vy += Math.cos(time * 0.51 + index * 1.7) * 0.00005;

        if (pointerStrength > 0) {
          const dx = x - pointerWorld.x;
          const dy = y - pointerWorld.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 1.65 && distance > 0.02) {
            const force = ((1.65 - distance) / 1.65) * 0.0022 * pointerStrength;
            vx += (dx / distance) * force;
            vy += (dy / distance) * force;
            vz += (Math.random() - 0.5) * force * 0.35;
          }
        }

        if (blast > 0.05) {
          const dx = x - (pointerWorld.x < 2 ? pointerWorld.x : 1.2);
          const dy = y - (pointerWorld.y < 2 ? pointerWorld.y : 0.1);
          const distance = Math.max(0.2, Math.hypot(dx, dy));
          vx += (dx / distance) * 0.0025 * blast;
          vy += (dy / distance) * 0.0025 * blast;
        }

        vx *= 0.965;
        vy *= 0.965;
        vz *= 0.965;
        x += vx;
        y += vy;
        z += vz;
        if (x < -3.2) x = -3.2;
        if (x > 4) x = 4;
        if (y < -2.2) y = -2.2;
        if (y > 3.2) y = 3.2;
        motePositions[offset] = x;
        motePositions[offset + 1] = y;
        motePositions[offset + 2] = z;
        moteVelocity[offset] = vx;
        moteVelocity[offset + 1] = vy;
        moteVelocity[offset + 2] = vz;
      }
      const attribute = moteGeo.getAttribute("position") as BufferAttribute;
      attribute.needsUpdate = true;
    }

    function tick(now: number) {
      if (!alive) return;
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      if (now - last < frameBudget) return;
      last = now;
      const time = now / 1000;

      pointerCurrent.lerp(pointerTarget, 0.055);
      pointerStrength += ((hasPointer ? 1 : 0) - pointerStrength) * 0.06;
      camera.position.x = 0.18 + pointerCurrent.x * 0.3;
      camera.position.y = 0.12 + pointerCurrent.y * 0.17;
      camera.lookAt(lookX, 0.05, -0.35);
      world.rotation.y = pointerCurrent.x * 0.055;
      world.rotation.x = -pointerCurrent.y * 0.035;

      raycaster.setFromCamera(pointerNdc, camera);
      const hit = hasPointer ? raycaster.intersectObjects(interactive, false)[0] : undefined;
      const nextHover = hit ? 99 : -1;
      if (nextHover !== hovered) {
        hovered = nextHover;
        renderer.domElement.style.cursor = hovered >= 0 ? "pointer" : "default";
      }

      if (!reduced) {
        monogram.rotation.y = -0.3 + pointerCurrent.x * 0.1 + Math.sin(time * 0.14) * 0.025;
        monogram.rotation.x = -0.05 + pointerCurrent.y * 0.045;
        prism.rotation.y = -0.2 + pointerCurrent.x * 0.09;
        prism.rotation.x = -0.025 + pointerCurrent.y * 0.055;
        prism.position.y = 0.12 + Math.sin(time * 0.42) * 0.028;
        orb.rotation.y = time * 0.24;
        orb.rotation.x = Math.sin(time * 0.18) * 0.12;
        orb.position.y = 1.12 + Math.sin(time * 0.54 + 1.2) * 0.075;
        ring.position.y = orb.position.y;
        ring.rotation.z = 0.4 + time * 0.07;
        ring.rotation.x = 1.12 + Math.sin(time * 0.24) * 0.09;
        orbit.position.y = orb.position.y;
        orbit.rotation.z = -0.16 - time * 0.035;
        holo.position.y = 2.05 + Math.sin(time * 0.3 + 0.5) * 0.035;
        holoFrame.position.y = holo.position.y;

        key.position.x = 3.6 + pointerCurrent.x * 2.4;
        key.position.y = 4.4 + pointerCurrent.y * 1.8;
        core.position.set(orb.position.x, orb.position.y, 1.7);
        floorMat.uniforms.uTime!.value = time;
        floorMat.uniforms.uPointer!.value.set(pointerNdc.x * 0.5 + 0.5, pointerNdc.y * 0.5 + 0.5);
        prismRainMat.uniforms.uTime!.value = time;
        holoMat.uniforms.uTime!.value = time;
        shaftMaterialA.uniforms.uTime!.value = time;
        shaftMaterialB.uniforms.uTime!.value = time;
        for (const material of streamMaterials) material.uniforms.uTime!.value = time;
        for (const pulse of pulses) {
          const point = pulse.curve.getPointAt((time * pulse.speed + pulse.offset) % 1);
          pulse.mesh.position.copy(point);
          const scale = 0.7 + 0.4 * Math.sin(time * 4 + pulse.offset * 8);
          pulse.mesh.scale.setScalar(scale);
        }
        updateMotes(time);
        blast *= 0.94;
      }

      renderer.render(scene, camera);
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
    }, { threshold: 0 });
    io.observe(host);
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    renderer.domElement.addEventListener("pointermove", updatePointer, { passive: true });
    renderer.domElement.addEventListener("pointerleave", onLeave);
    renderer.domElement.addEventListener("click", onClick);

    resize();
    // Compile shaders asynchronously before the first frame so the scene does
    // not freeze the main thread while it waits for the GPU.
    const start = () => {
      if (alive) frame = requestAnimationFrame(tick);
    };
    renderer.compileAsync(scene, camera).then(start, start);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      renderer.domElement.removeEventListener("pointermove", updatePointer);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      renderer.domElement.removeEventListener("click", onClick);
      textures.forEach((texture) => texture.dispose());
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      floorMat.dispose();
      renderer.dispose();
      // Free the WebGL context now instead of waiting for the browser to drop
      // old contexts after several navigations. Without this, retained contexts
      // keep the old homepage DOM and its listeners alive.
      try {
        renderer.forceContextLoss();
      } catch {
        /* renderer may already be lost */
      }
      renderer.domElement.remove();
    };
  }, [router, theme]);

  return <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />;
}
