"use client";

import { useEffect, useRef } from "react";
import type * as Three from "three";
import type { TextureMaps } from "@/lib/textures";

export type TextureGeometry = "sphere" | "plane" | "box";

export type TextureSettings = {
  repeat: number;
  rotation: number;
  scale: number;
  light: number;
};

/**
 * Applies the generated maps to real geometry. One renderer, drawn on demand.
 * The base colour map is sRGB; normal and roughness stay linear, as they must.
 */
export function TextureViewport({
  maps,
  metallic,
  roughness,
  geometry,
  settings,
  label,
}: {
  maps: TextureMaps;
  metallic: boolean;
  roughness: number;
  geometry: TextureGeometry;
  settings: TextureSettings;
  label: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<((next: TextureSettings) => void) | null>(null);
  const settingsRef = useRef(settings);
  const roughnessRef = useRef(roughness);
  const materialRef = useRef<Three.MeshStandardMaterial | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let disposed = false;
    let renderer: Three.WebGLRenderer | null = null;
    let scene: Three.Scene | null = null;
    let camera: Three.PerspectiveCamera | null = null;
    let material: Three.MeshStandardMaterial | null = null;
    let objectGeometry: Three.BufferGeometry | null = null;
    let environment: Three.Texture | null = null;
    let pmrem: Three.PMREMGenerator | null = null;
    let target: Three.WebGLRenderTarget | null = null;
    let backdrop: Three.Mesh<Three.PlaneGeometry, Three.MeshBasicMaterial> | null = null;
    let backdropTexture: Three.CanvasTexture | null = null;
    const textures: Three.Texture[] = [];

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
      renderer.toneMappingExposure = 1.05;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0.1, 4.3);

      pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      target = pmrem.fromScene(room, 0.04);
      environment = target.texture;
      scene.environment = environment;
      (scene as unknown as { environmentIntensity: number }).environmentIntensity = 0.9;

      const backdropCanvas = document.createElement("canvas");
      backdropCanvas.width = 256;
      backdropCanvas.height = 256;
      const backdropCtx = backdropCanvas.getContext("2d");
      if (backdropCtx) {
        const gradient = backdropCtx.createRadialGradient(150, 74, 0, 150, 74, 210);
        gradient.addColorStop(0, "#22352d");
        gradient.addColorStop(0.55, "#0c1512");
        gradient.addColorStop(1, "#040806");
        backdropCtx.fillStyle = gradient;
        backdropCtx.fillRect(0, 0, 256, 256);
      }
      backdropTexture = new THREE.CanvasTexture(backdropCanvas);
      backdropTexture.colorSpace = THREE.SRGBColorSpace;
      backdrop = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: backdropTexture }));
      backdrop.position.z = -2.6;
      scene.add(backdrop);

      const loader = new THREE.TextureLoader();
      const [baseMap, normalMap, roughnessMap] = await Promise.all([
        loader.loadAsync(maps.base),
        maps.normal ? loader.loadAsync(maps.normal) : Promise.resolve(null),
        maps.roughness ? loader.loadAsync(maps.roughness) : Promise.resolve(null),
      ]);
      if (disposed) {
        baseMap.dispose();
        normalMap?.dispose();
        roughnessMap?.dispose();
        return;
      }
      for (const map of [baseMap, normalMap, roughnessMap]) {
        if (!map) continue;
        map.wrapS = THREE.RepeatWrapping;
        map.wrapT = THREE.RepeatWrapping;
        map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        map.repeat.set(settingsRef.current.repeat, settingsRef.current.repeat);
        map.rotation = (settingsRef.current.rotation * Math.PI) / 180;
        map.center.set(0.5, 0.5);
        map.needsUpdate = true;
        textures.push(map);
      }
      baseMap.colorSpace = THREE.SRGBColorSpace;
      if (normalMap) normalMap.colorSpace = THREE.NoColorSpace;
      if (roughnessMap) roughnessMap.colorSpace = THREE.NoColorSpace;

      material = new THREE.MeshStandardMaterial({
        map: baseMap,
        normalMap: normalMap ?? undefined,
        roughnessMap: roughnessMap ?? undefined,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 1,
        metalness: metallic ? 0.82 : 0.04,
        envMapIntensity: 0.9,
      });
      material.userData.roughnessBase = roughnessRef.current;
      materialRef.current = material;

      if (geometry === "box") objectGeometry = new THREE.BoxGeometry(1.55, 1.55, 1.55, 4, 4, 4);
      else if (geometry === "plane") objectGeometry = new THREE.PlaneGeometry(2.5, 2.5, 96, 96);
      else objectGeometry = new THREE.SphereGeometry(1.18, 128, 96);

      const mesh = new THREE.Mesh(objectGeometry, material);
      if (geometry === "plane") mesh.rotation.set(-0.12, 0.22, 0);
      const group = new THREE.Group();
      group.add(mesh);
      scene.add(group);

      const ambient = new THREE.AmbientLight(0xffffff, 0.55);
      const key = new THREE.DirectionalLight(0xffffff, 2);
      key.position.set(3.2, 4, 5);
      const rim = new THREE.PointLight(0xcfe3ff, 14, 14);
      rim.position.set(-3, -1.4, 2.4);
      scene.add(ambient, key, rim);

      function render() {
        if (renderer && scene && camera) renderer.render(scene, camera);
      }

      function apply(next: TextureSettings) {
        if (scene) (scene as unknown as { environmentIntensity: number }).environmentIntensity = 0.9 * next.light;
        key.intensity = 2 * next.light;
        rim.intensity = 14 * next.light;
        ambient.intensity = 0.55 * next.light;
        for (const map of textures) {
          map.repeat.set(next.repeat, next.repeat);
          map.rotation = (next.rotation * Math.PI) / 180;
          map.needsUpdate = true;
        }
        group.scale.setScalar(next.scale);
        render();
      }

      function resize() {
        if (!renderer || !camera || !wrap) return;
        const width = Math.max(160, wrap.clientWidth);
        const height = Math.max(180, wrap.clientHeight);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        render();
      }

      const observer = new ResizeObserver(resize);
      observer.observe(wrap);
      apiRef.current = apply;
      apply(settingsRef.current);
      resize();
      wrap.dataset.webglReady = "true";

      (wrap as HTMLElement & { __cleanup?: () => void }).__cleanup = () => {
        observer.disconnect();
        scene?.clear();
        objectGeometry?.dispose();
        material?.dispose();
        for (const map of textures) map.dispose();
        backdrop?.geometry.dispose();
        backdrop?.material.dispose();
        backdropTexture?.dispose();
        environment?.dispose();
        target?.dispose();
        pmrem?.dispose();
        renderer?.dispose();
        renderer = null;
        delete wrap.dataset.webglReady;
      };
    })();

    return () => {
      disposed = true;
      apiRef.current = null;
      materialRef.current = null;
      const element = wrap as HTMLElement & { __cleanup?: () => void };
      element.__cleanup?.();
      delete element.__cleanup;
    };
  }, [maps, metallic, geometry]);

  useEffect(() => {
    settingsRef.current = settings;
    apiRef.current?.(settings);
  }, [settings]);

  useEffect(() => {
    roughnessRef.current = roughness;
    const material = materialRef.current;
    if (!material) return;
    material.roughness = roughness;
    material.needsUpdate = true;
    apiRef.current?.(settingsRef.current);
  }, [roughness]);

  return (
    <div ref={wrapRef} className="tx-viewport">
      <canvas ref={canvasRef} aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <span className="tx-viewport__badge"><i aria-hidden="true" /> three.js · mapas reais</span>
    </div>
  );
}
