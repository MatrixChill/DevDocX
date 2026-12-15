"use client";

import { useEffect, useRef, useState } from "react";
import type * as Three from "three";
import type { MaterialDefinition, MaterialGeometry, MaterialValues } from "@/lib/materials";
import { applyMaterialValues, buildGeometry, buildMaterial } from "@/lib/material-engine";

/**
 * One renderer, one environment, one object. The scene renders on demand: when
 * the values, geometry or size change. There is no animation loop, so a static
 * material costs nothing while it sits on the page.
 */
export function MaterialViewport({
  definition,
  values,
  geometry,
  label,
  poster,
  activateLabel,
  priority = false,
  className = "",
}: {
  definition: MaterialDefinition;
  values: MaterialValues;
  geometry: MaterialGeometry;
  label: string;
  poster: string;
  activateLabel: string;
  /** The visible viewport is the LCP candidate; only this poster gets high priority. */
  priority?: boolean;
  className?: string;
}) {
  const [active, setActive] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<((next: MaterialValues) => void) | null>(null);
  const valuesRef = useRef(values);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let disposed = false;
    let renderer: Three.WebGLRenderer | null = null;
    let scene: Three.Scene | null = null;
    let camera: Three.PerspectiveCamera | null = null;
    let material: Three.MeshPhysicalMaterial | null = null;
    let objectGeometry: Three.BufferGeometry | null = null;
    let environment: Three.Texture | null = null;
    let pmrem: Three.PMREMGenerator | null = null;
    let backdropTexture: Three.CanvasTexture | null = null;
    let backdrop: Three.Mesh<Three.PlaneGeometry, Three.MeshBasicMaterial> | null = null;
    let key: Three.DirectionalLight | null = null;
    let rim: Three.PointLight | null = null;
    let fill: Three.AmbientLight | null = null;

    (async () => {
      const THREE = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (disposed) return;

      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0.1, 4.4);

      pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      environment = pmrem.fromScene(room, 0.04).texture;
      scene.environment = environment;
      (scene as unknown as { environmentIntensity: number }).environmentIntensity = 1;

      // A dark studio plate gives transparent materials something to refract.
      // The page background is CSS and cannot be sampled by the shader.
      const backdropCanvas = document.createElement("canvas");
      backdropCanvas.width = 256;
      backdropCanvas.height = 256;
      const backdropContext = backdropCanvas.getContext("2d");
      if (backdropContext) {
        const gradient = backdropContext.createRadialGradient(150, 80, 0, 150, 80, 210);
        gradient.addColorStop(0, "#1d3a30");
        gradient.addColorStop(0.55, "#0c1a15");
        gradient.addColorStop(1, "#040907");
        backdropContext.fillStyle = gradient;
        backdropContext.fillRect(0, 0, 256, 256);
      }
      backdropTexture = new THREE.CanvasTexture(backdropCanvas);
      backdropTexture.colorSpace = THREE.SRGBColorSpace;
      backdrop = new THREE.Mesh(
        new THREE.PlaneGeometry(9, 9),
        new THREE.MeshBasicMaterial({ map: backdropTexture }),
      );
      backdrop.position.z = -2.8;
      scene.add(backdrop);

      fill = new THREE.AmbientLight(0xffffff, 0.5);
      key = new THREE.DirectionalLight(0xffffff, 2.1);
      key.position.set(3.4, 4.2, 5);
      rim = new THREE.PointLight(0xbfd8ff, 18, 14);
      rim.position.set(-3, -1.6, 2.6);
      scene.add(fill, key, rim);

      objectGeometry = buildGeometry(THREE, geometry);
      material = buildMaterial(THREE, definition, valuesRef.current);
      const mesh = new THREE.Mesh(objectGeometry, material);
      const group = new THREE.Group();
      group.add(mesh);
      scene.add(group);

      function render() {
        if (!renderer || !scene || !camera) return;
        renderer.render(scene, camera);
      }

      function apply(next: MaterialValues) {
        if (!material || !scene || !camera) return;
        applyMaterialValues(material, next);
        (scene as unknown as { environmentIntensity: number }).environmentIntensity = next.env;
        if (key) key.intensity = 2.1 * next.light;
        if (rim) rim.intensity = 18 * next.light;
        if (fill) fill.intensity = 0.5 * next.light;
        group.rotation.set(
          (next.rotationX * Math.PI) / 180,
          (next.rotationY * Math.PI) / 180,
          0,
        );
        camera.position.z = 4.4 / Math.max(0.5, next.zoom);
        camera.lookAt(0, 0, 0);
        render();
      }

      function resize() {
        if (!renderer || !camera || !wrap) return;
        const width = Math.max(160, wrap.clientWidth);
        const height = Math.max(200, wrap.clientHeight);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        render();
      }

      const observer = new ResizeObserver(resize);
      observer.observe(wrap);
      apiRef.current = apply;
      apply(valuesRef.current);
      resize();

      const element = wrap;
      element.dataset.webglReady = "true";
      element.dataset.renderer = "three.js";
      (element as HTMLElement & { __cleanup?: () => void }).__cleanup = () => {
        observer.disconnect();
        (scene as Three.Scene | null)?.clear();
        objectGeometry?.dispose();
        backdrop?.geometry.dispose();
        backdrop?.material.dispose();
        backdropTexture?.dispose();
        if (material) {
          material.map?.dispose();
          material.dispose();
        }
        environment?.dispose();
        pmrem?.dispose();
        renderer?.dispose();
        renderer = null;
        delete element.dataset.webglReady;
      };
    })();

    return () => {
      disposed = true;
      apiRef.current = null;
      const element = wrap as HTMLElement & { __cleanup?: () => void };
      element.__cleanup?.();
      delete element.__cleanup;
    };
  }, [active, definition, geometry]);

  useEffect(() => {
    valuesRef.current = values;
    apiRef.current?.(values);
  }, [values]);

  return (
    <div ref={wrapRef} className={`ms-viewport ${className}`.trim()} data-material={definition.id} data-active={active ? "true" : "false"}>
      <canvas ref={canvasRef} aria-hidden="true" />
      {!active && (
        <>
          <picture>
            <source srcSet={poster.replace(/\.png$/, ".webp")} type="image/webp" />
            <img
              className="ms-viewport__poster"
              src={poster}
              alt=""
              width={270}
              height={270}
              fetchPriority={priority ? "high" : undefined}
              decoding="async"
            />
          </picture>
          <button type="button" className="ms-viewport__activate" onClick={() => setActive(true)}>
            {activateLabel}
          </button>
        </>
      )}
      <span className="sr-only">{label}</span>
      <span className="ms-viewport__badge">
        <i aria-hidden="true" /> {active ? "three.js · WebGL" : "PNG"}
      </span>
    </div>
  );
}
