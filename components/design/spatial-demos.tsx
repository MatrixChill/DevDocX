"use client";

import { useEffect, useRef, useState } from "react";
import type * as Three from "three";
import { useI18n } from "@/lib/i18n";

/**
 * Real WebGL demonstrations for the spatial gallery (0.33).
 *
 * Each scene is built with three.js on the client, in its own canvas: a faceted
 * crystal, a ringed planet with a star field, a procedural wireframe terrain and
 * a metallic torus knot. The pointer rotates the object, the wheel zooms, and
 * the controls change material colour and speed.
 *
 * Cost control:
 * - three.js is imported only inside the effect, so it never reaches the server
 *   bundle nor a page that has no spatial demo;
 * - the loop stops when the canvas leaves the viewport or the tab is hidden;
 * - with `prefers-reduced-motion` there is no automatic rotation, and frames
 *   are drawn only when the visitor drags or zooms;
 * - every geometry, material and renderer is disposed on unmount.
 */

export type SpatialScene = "crystal" | "planet" | "terrain" | "knot";

const PALETTES: Record<SpatialScene, { name: string; nameEn: string; body: string; accent: string }[]> = {
  crystal: [
    { name: "Ametista", nameEn: "Amethyst", body: "#a78bfa", accent: "#f0abfc" },
    { name: "Gelo", nameEn: "Ice", body: "#93c5fd", accent: "#e0f2fe" },
    { name: "Citrino", nameEn: "Citrine", body: "#fbbf24", accent: "#fde68a" },
  ],
  planet: [
    { name: "Cobre", nameEn: "Copper", body: "#fb923c", accent: "#fde68a" },
    { name: "Oceano", nameEn: "Ocean", body: "#38bdf8", accent: "#bae6fd" },
    { name: "Musgo", nameEn: "Moss", body: "#a3e635", accent: "#ecfccb" },
  ],
  terrain: [
    { name: "Magma", nameEn: "Magma", body: "#f97316", accent: "#fca5a5" },
    { name: "Gelo", nameEn: "Ice", body: "#7dd3fc", accent: "#e0f2fe" },
    { name: "Violeta", nameEn: "Violet", body: "#c084fc", accent: "#e9d5ff" },
  ],
  knot: [
    { name: "Ouro", nameEn: "Gold", body: "#fcd34d", accent: "#fff7ed" },
    { name: "Aço", nameEn: "Steel", body: "#cbd5e1", accent: "#f8fafc" },
    { name: "Cobalto", nameEn: "Cobalt", body: "#60a5fa", accent: "#dbeafe" },
  ],
};

const SCENE_LABEL: Record<SpatialScene, { pt: string; en: string }> = {
  crystal: { pt: "Cristal facetado", en: "Faceted crystal" },
  planet: { pt: "Planeta com anel", en: "Ringed planet" },
  terrain: { pt: "Terreno procedural", en: "Procedural terrain" },
  knot: { pt: "Nó metálico", en: "Metal knot" },
};

const LABELS = {
  pt: {
    colour: "Cor do material",
    speed: "Velocidade da animação",
    pause: "Pausar",
    play: "Rodar",
    reset: "Repor",
    hint: "arrasta para rodar · roda do rato para zoom",
    description:
      "{scene} em WebGL. Arrasta para rodar, usa a roda do rato para aproximar. Os controlos mudam a cor e a velocidade.",
  },
  en: {
    colour: "Material colour",
    speed: "Animation speed",
    pause: "Pause",
    play: "Spin",
    reset: "Reset",
    hint: "drag to rotate · scroll to zoom",
    description:
      "{scene} in WebGL. Drag to rotate, use the wheel to zoom. The controls change the colour and the speed.",
  },
} as const;

export function SpatialDemo({ scene }: { scene: SpatialScene }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recolorRef = useRef<((body: string, accent: string) => void) | null>(null);
  const speedRef = useRef(1);
  const spinRef = useRef(true);
  const resetRef = useRef<(() => void) | null>(null);
  const [preset, setPreset] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [spin, setSpin] = useState(true);
  const { locale } = useI18n();
  const en = locale === "en";
  const copy = LABELS[locale];

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    spinRef.current = spin;
  }, [spin]);

  useEffect(() => {
    recolorRef.current?.(PALETTES[scene][preset]!.body, PALETTES[scene][preset]!.accent);
  }, [preset, scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let disposed = false;
    let frame = 0;
    let visible = true;
    let renderer: Three.WebGLRenderer | null = null;
    const cleanups: (() => void)[] = [];

    const quick = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let dragging = false;
    let last = { x: 0, y: 0 };
    // The scene's own spin is accumulated here, so a drag adds to it instead of
    // fighting the animation.
    let spinY = 0;

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const sceneRoot = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, scene === "terrain" ? 2.3 : 0.15, 4.4);

      const group = new THREE.Group();
      sceneRoot.add(group);

      const palette = PALETTES[scene][preset] ?? PALETTES[scene][0]!;
      const disposables: { dispose: () => void }[] = [];
      const track = <T extends { dispose: () => void }>(item: T): T => {
        disposables.push(item);
        return item;
      };

      let tick: (elapsed: number, delta: number) => void = () => {};
      let accentMaterial: Three.Material & { color?: Three.Color } = new THREE.MeshBasicMaterial({ color: palette.accent });

      if (scene === "crystal") {
        const material = track(
          new THREE.MeshPhysicalMaterial({
            color: palette.body,
            metalness: 0.12,
            roughness: 0.06,
            transmission: 0.62,
            thickness: 1.4,
            ior: 1.72,
            flatShading: true,
            clearcoat: 0.9,
          }),
        );
        const geometry = track(new THREE.IcosahedronGeometry(1.18, 0));
        const crystal = new THREE.Mesh(geometry, material);
        group.add(crystal);

        const edges = track(new THREE.EdgesGeometry(geometry));
        accentMaterial = track(new THREE.LineBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.55 }));
        group.add(new THREE.LineSegments(edges, accentMaterial));

        const shards = new THREE.Group();
        const shardGeometry = track(new THREE.TetrahedronGeometry(0.09));
        const shardMaterial = track(
          new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.2, metalness: 0.4 }),
        );
        for (let index = 0; index < 9; index += 1) {
          const shard = new THREE.Mesh(shardGeometry, shardMaterial);
          const angle = (index / 9) * Math.PI * 2;
          const radius = 1.8 + (index % 3) * 0.22;
          shard.position.set(Math.cos(angle) * radius, Math.sin(index * 1.7) * 0.9, Math.sin(angle) * radius);
          shards.add(shard);
        }
        group.add(shards);
        accentMaterial = shardMaterial;

        tick = (elapsed, delta) => {
          if (spinRef.current) spinY += delta * 0.32 * speedRef.current;
          shards.rotation.y -= delta * 0.18 * speedRef.current;
          shards.position.y = Math.sin(elapsed * 0.7) * 0.12;
        };
      }

      if (scene === "planet") {
        const material = track(
          new THREE.MeshStandardMaterial({ color: palette.body, roughness: 0.72, metalness: 0.18 }),
        );
        const geometry = track(new THREE.SphereGeometry(1.02, 64, 64));
        const planet = new THREE.Mesh(geometry, material);
        group.add(planet);

        const ringGeometry = track(new THREE.RingGeometry(1.42, 2.02, 96, 1));
        accentMaterial = track(
          new THREE.MeshStandardMaterial({
            color: palette.accent,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.5,
            roughness: 0.4,
          }),
        );
        const ring = new THREE.Mesh(ringGeometry, accentMaterial);
        ring.rotation.x = Math.PI / 2.35;
        ring.rotation.z = 0.22;
        group.add(ring);

        const starPositions = new Float32Array(420 * 3);
        for (let index = 0; index < 420; index += 1) {
          const radius = 6 + Math.random() * 9;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          starPositions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
          starPositions[index * 3 + 1] = radius * Math.cos(phi);
          starPositions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }
        const starGeometry = track(new THREE.BufferGeometry());
        starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
        const stars = new THREE.Points(
          starGeometry,
          track(new THREE.PointsMaterial({ color: palette.accent, size: 0.045, transparent: true, opacity: 0.8 })),
        );
        sceneRoot.add(stars);

        tick = (_elapsed, delta) => {
          if (spinRef.current) {
            spinY += delta * 0.22 * speedRef.current;
            stars.rotation.y -= delta * 0.02 * speedRef.current;
          }
        };
      }

      if (scene === "terrain") {
        const geometry = track(new THREE.PlaneGeometry(4.8, 4.8, 78, 78));
        geometry.rotateX(-Math.PI / 2);
        const base = Float32Array.from((geometry.attributes.position as Three.BufferAttribute).array);
        accentMaterial = track(new THREE.MeshStandardMaterial({ color: palette.body, wireframe: true }));
        const terrain = new THREE.Mesh(geometry, accentMaterial);
        terrain.position.y = -0.6;
        group.add(terrain);

        tick = (elapsed) => {
          if (!spinRef.current) {
            const position = geometry.attributes.position as Three.BufferAttribute;
            const amplitude = 0.42 * speedRef.current;
            for (let index = 0; index < position.count; index += 1) {
              const x = base[index * 3]!;
              const z = base[index * 3 + 2]!;
              position.setY(
                index,
                Math.sin(x * 1.5 + elapsed * 0.9) * amplitude +
                  Math.cos(z * 1.7 - elapsed * 0.7) * amplitude * 0.8,
              );
            }
            position.needsUpdate = true;
          } else {
            const position = geometry.attributes.position as Three.BufferAttribute;
            const time = elapsed * speedRef.current;
            const amplitude = 0.42;
            for (let index = 0; index < position.count; index += 1) {
              const x = base[index * 3]!;
              const z = base[index * 3 + 2]!;
              position.setY(
                index,
                Math.sin(x * 1.5 + time * 0.9) * amplitude +
                  Math.cos(z * 1.7 - time * 0.7) * amplitude * 0.8,
              );
            }
            position.needsUpdate = true;
          }
        };
      }

      if (scene === "knot") {
        const geometry = track(new THREE.TorusKnotGeometry(0.92, 0.3, 220, 32));
        accentMaterial = track(
          new THREE.MeshStandardMaterial({ color: palette.body, metalness: 0.95, roughness: 0.16 }),
        );
        group.add(new THREE.Mesh(geometry, accentMaterial));
        tick = (_elapsed, delta) => {
          if (spinRef.current) spinY += delta * 0.35 * speedRef.current;
        };
      }

      let started = 0;

      sceneRoot.add(new THREE.AmbientLight(0xffffff, 0.55));
      const key = new THREE.DirectionalLight(0xffffff, 2.1);
      key.position.set(3, 4, 5);
      sceneRoot.add(key);
      const rim = new THREE.PointLight(palette.accent, 26, 18);
      rim.position.set(-3.2, -1.6, 2.4);
      sceneRoot.add(rim);

      function recolor(body: string, accent: string) {
        if (accentMaterial && "color" in accentMaterial && accentMaterial.color) {
          (accentMaterial.color as Three.Color).set(accent);
        }
        group.traverse((child) => {
          const mesh = child as Three.Mesh;
          const material = mesh.material as Three.MeshStandardMaterial | undefined;
          if (material && material.color && material !== accentMaterial) material.color.set(body);
        });
        rim.color.set(accent);
        render(true);
      }
      recolorRef.current = recolor;

      function resize() {
        if (!renderer) return;
        const width = wrap!.clientWidth || 320;
        const height = wrap!.clientHeight || 220;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        render(true);
      }

      function render(force = false) {
        if (!renderer) return;
        renderer.render(sceneRoot, camera);
        if (force) lastRender = performance.now();
      }
      let lastRender = 0;

      function loop(now: number) {
        if (disposed || !renderer) return;
        frame = requestAnimationFrame(loop);
        if (!visible) return;
        const delta = Math.min(0.05, (now - lastRender) / 1000 || 0.016);
        lastRender = now;
        started += delta;
        quick.x += (quick.targetX - quick.x) * 0.08;
        quick.y += (quick.targetY - quick.y) * 0.08;
        group.rotation.x = quick.x;
        group.rotation.y = spinY + quick.y;
        tick(started, delta);
        renderer.render(sceneRoot, camera);
      }

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      function onPointerDown(event: PointerEvent) {
        dragging = true;
        last = { x: event.clientX, y: event.clientY };
        canvas!.setPointerCapture(event.pointerId);
      }
      function onPointerMove(event: PointerEvent) {
        if (!dragging) return;
        const dx = event.clientX - last.x;
        const dy = event.clientY - last.y;
        last = { x: event.clientX, y: event.clientY };
        quick.targetY += dx * 0.01;
        quick.targetX = Math.max(-0.9, Math.min(0.9, quick.targetX + dy * 0.008));
        if (reduced) render(true);
      }
      function onPointerUp(event: PointerEvent) {
        dragging = false;
        if (canvas!.hasPointerCapture(event.pointerId)) canvas!.releasePointerCapture(event.pointerId);
      }
      function onWheel(event: WheelEvent) {
        event.preventDefault();
        camera.position.z = Math.max(2.6, Math.min(6.8, camera.position.z + event.deltaY * 0.0016));
        if (reduced) render(true);
      }

      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("pointercancel", onPointerUp);
      canvas.addEventListener("wheel", onWheel, { passive: false });

      resetRef.current = () => {
        quick.targetX = 0;
        quick.targetY = 0;
        camera.position.z = 4.4;
        spinY = 0;
        group.rotation.set(0, 0, 0);
        render(true);
      };

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(wrap);
      const intersection = new IntersectionObserver(
        ([entry]) => {
          visible = Boolean(entry?.isIntersecting);
        },
        { rootMargin: "120px" },
      );
      intersection.observe(wrap);

      const onVisibility = () => {
        visible = !document.hidden;
      };
      document.addEventListener("visibilitychange", onVisibility);

      resize();
      render(true);

      if (reduced) {
        // No loop: draw a frame when the visitor interacts.
        const draw = () => {
          if (!visible) return;
          tick(started + 0.016, 0.016);
          renderer!.render(sceneRoot, camera);
        };
        canvas.addEventListener("pointermove", draw);
        cleanups.push(() => canvas.removeEventListener("pointermove", draw));
      } else {
        frame = requestAnimationFrame(loop);
      }

      cleanups.push(() => {
        renderer?.setAnimationLoop(null);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        canvas.removeEventListener("wheel", onWheel);
        resizeObserver.disconnect();
        intersection.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        for (const item of disposables) item.dispose();
        renderer?.dispose();
      });
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      recolorRef.current = null;
      resetRef.current = null;
      for (const cleanup of cleanups) cleanup();
    };
    // Rebuild only when the scene changes; colour and speed update through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  const palette = PALETTES[scene];

  return (
    <div className="ddx-demo ddx-demo-spatial" ref={wrapRef} data-scene={scene}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="ddx-spatial__bar">
        <div className="ddx-spatial__swatches" role="group" aria-label={copy.colour}>
          {palette.map((option, index) => (
            <button
              key={option.name}
              type="button"
              className={`ddx-spatial__swatch ${preset === index ? "is-active" : ""}`}
              style={{ background: option.body }}
              aria-pressed={preset === index}
              aria-label={en ? option.nameEn : option.name}
              title={option.name}
              onClick={() => setPreset(index)}
            />
          ))}
        </div>
        <label className="ddx-spatial__speed">
          <span className="sr-only">{copy.speed}</span>
          <input
            type="range"
            min={0.2}
            max={2.4}
            step={0.2}
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
            aria-label={copy.speed}
          />
        </label>
        <button
          type="button"
          className="ddx-spatial__toggle"
          aria-pressed={spin}
          onClick={() => setSpin((value) => !value)}
        >
          {spin ? copy.pause : copy.play}
        </button>
        <button type="button" className="ddx-spatial__toggle" onClick={() => resetRef.current?.()}>
          {copy.reset}
        </button>
      </div>
      <span className="ddx-spatial__hint">{copy.hint}</span>
      <span className="sr-only">{copy.description.replace("{scene}", SCENE_LABEL[scene][locale])}</span>
    </div>
  );
}
