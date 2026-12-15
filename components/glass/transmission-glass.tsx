"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function sceneTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable");
  const g = ctx.createLinearGradient(0, 0, 900, 560);
  g.addColorStop(0, "#07110b");
  g.addColorStop(0.55, "#16261b");
  g.addColorStop(1, "#0a0b10");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 900, 560);
  ctx.strokeStyle = "rgba(190,235,205,0.15)";
  for (let x = 0; x < 900; x += 55) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke();
  }
  for (let y = 0; y < 560; y += 55) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(900, y); ctx.stroke();
  }
  ctx.fillStyle = "rgba(245,255,248,0.95)";
  ctx.font = "700 104px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("TRANSMIT", 42, 210);
  ctx.fillStyle = "rgba(0,255,65,0.8)";
  ctx.font = "600 22px ui-monospace, monospace";
  ctx.fillText("PHYSICAL MATERIAL / IOR 1.5", 48, 255);
  ctx.fillStyle = "#d9783f";
  ctx.beginPath(); ctx.arc(760, 390, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3f6fd9";
  ctx.beginPath(); ctx.arc(210, 470, 78, 0, Math.PI * 2); ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function TransmissionGlass({ thickness, refraction }: { thickness: number; refraction: number }) {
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
    renderer.setClearColor(0x050806, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
    camera.position.set(0, 0, 6.2);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;

    const texture = sceneTexture();
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 6),
      new THREE.MeshBasicMaterial({ map: texture }),
    );
    backdrop.position.z = -1.8;
    scene.add(backdrop);

    const geometry = new THREE.SphereGeometry(1.25, 64, 48);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.04,
      transmission: 1,
      thickness: 1.4,
      ior: 1.48,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.15,
      transparent: true,
      opacity: 1,
    });
    const sphere = new THREE.Mesh(geometry, material);
    sphere.scale.set(1, 1.1, 0.7);
    scene.add(sphere);

    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(3, 4, 5);
    const green = new THREE.PointLight(0x00ff41, 8, 10, 2);
    green.position.set(-3, -1, 3);
    scene.add(key, green, new THREE.AmbientLight(0xffffff, 0.5));

    function render() {
      renderer.render(scene, camera);
    }

    function resize() {
      const clientWidth = hostRef.current?.clientWidth ?? 0;
      const clientHeight = hostRef.current?.clientHeight ?? 0;
      if (!clientWidth || !clientHeight) return;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight, false);
      render();
    }

    function onPointer(event: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      camera.position.x = x * 0.35;
      camera.position.y = y * 0.2;
      camera.lookAt(0, 0, 0);
      sphere.rotation.y = x * 0.18;
      sphere.rotation.x = -y * 0.12;
      render();
    }

    material.thickness = thickness * 2.2;
    material.ior = 1.2 + refraction * 0.5;

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    renderer.domElement.addEventListener("pointermove", onPointer, { passive: true });
    resize();

    return () => {
      ro.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointer);
      scene.environment = null;
      environment.dispose();
      pmrem.dispose();
      geometry.dispose();
      material.dispose();
      texture.dispose();
      backdrop.geometry.dispose();
      (backdrop.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [refraction, thickness]);

  return <div ref={hostRef} className="absolute inset-0" />;
}
