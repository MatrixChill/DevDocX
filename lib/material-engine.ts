/**
 * Shared three.js builders for the material studio.
 *
 * The same functions feed the large viewport and the gallery thumbnails, so a
 * thumbnail is a render of the exact material shown on the object — not an
 * illustration of it. Only imported from client components.
 */
import type * as Three from "three";
import type { MaterialDefinition, MaterialGeometry, MaterialPattern, MaterialValues } from "@/lib/materials";

let noiseSeed = 1;

function random(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function patternCanvas(pattern: MaterialPattern): HTMLCanvasElement {
  const size = pattern === "noise" ? 256 : 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const seed = pattern === "wood" ? 11 : pattern === "marble" ? 23 : pattern === "brushed" ? 37 : 51;

  if (pattern === "wood") {
    ctx.fillStyle = "#c79a6b";
    ctx.fillRect(0, 0, size, size);
    for (let index = 0; index < 46; index += 1) {
      const x = (index / 46) * size + random(seed + index) * 10;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(84,50,24,${0.08 + random(seed + index * 2) * 0.22})`;
      ctx.lineWidth = 1 + random(index + 4) * 3.2;
      for (let y = -10; y < size + 10; y += 8) {
        const wobble = Math.sin(y * 0.025 + index) * 7 + Math.sin(y * 0.08 + index * 2) * 2.5;
        if (y < 0) ctx.moveTo(x + wobble, y);
        else ctx.lineTo(x + wobble, y);
      }
      ctx.stroke();
    }
    for (let index = 0; index < 900; index += 1) {
      ctx.fillStyle = `rgba(60,34,16,${0.03 + random(seed + index * 3) * 0.08})`;
      ctx.fillRect(random(index * 5) * size, random(index * 7) * size, 1.5, 1.5);
    }
  } else if (pattern === "marble") {
    ctx.fillStyle = "#e9e5dd";
    ctx.fillRect(0, 0, size, size);
    for (let index = 0; index < 26; index += 1) {
      const startY = random(seed + index) * size;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(88,84,82,${0.06 + random(index + 3) * 0.2})`;
      ctx.lineWidth = 0.6 + random(index + 8) * 2.6;
      ctx.moveTo(-20, startY);
      for (let x = -20; x < size + 20; x += 14) {
        const y = startY + Math.sin(x * 0.014 + index) * 28 + Math.sin(x * 0.05 + index * 3) * 6;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let index = 0; index < 300; index += 1) {
      ctx.fillStyle = `rgba(120,116,112,${random(index + 2) * 0.06})`;
      ctx.fillRect(random(index * 3) * size, random(index * 9) * size, 2, 2);
    }
  } else if (pattern === "brushed") {
    ctx.fillStyle = "#c9c9c9";
    ctx.fillRect(0, 0, size, size);
    for (let index = 0; index < 2600; index += 1) {
      const y = random(seed + index) * size;
      const alpha = 0.015 + random(index + 9) * 0.07;
      ctx.fillStyle = random(index + 4) > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(40,40,40,${alpha})`;
      ctx.fillRect(0, y, size, 0.6 + random(index + 2) * 1.4);
    }
  } else {
    ctx.fillStyle = "#bdbdbd";
    ctx.fillRect(0, 0, size, size);
    for (let index = 0; index < 6500; index += 1) {
      const value = Math.floor(random(seed + index) * 255);
      ctx.fillStyle = `rgba(${value},${value},${value},0.28)`;
      ctx.fillRect(random(index * 3) * size, random(index * 5) * size, 2, 2);
    }
  }
  return canvas;
}

export function buildPatternTexture(THREE: typeof Three, pattern: MaterialPattern): Three.CanvasTexture {
  const texture = new THREE.CanvasTexture(patternCanvas(pattern));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(pattern === "brushed" ? 4 : 2, pattern === "brushed" ? 1 : 2);
  texture.anisotropy = 4;
  noiseSeed += 1;
  return texture;
}

export function buildGeometry(THREE: typeof Three, geometry: MaterialGeometry): Three.BufferGeometry {
  if (geometry === "box") return new THREE.BoxGeometry(1.55, 1.55, 1.55);
  if (geometry === "torus") return new THREE.TorusKnotGeometry(0.9, 0.3, 220, 32);
  if (geometry === "crystal") return new THREE.IcosahedronGeometry(1.25, 0);
  if (geometry === "plane") return new THREE.PlaneGeometry(2.5, 2.5, 1, 1);
  if (geometry === "cylinder") return new THREE.CylinderGeometry(0.88, 0.88, 1.85, 64, 1);
  return new THREE.SphereGeometry(1.18, 64, 64);
}

export function buildMaterial(
  THREE: typeof Three,
  definition: MaterialDefinition,
  values: MaterialValues,
): Three.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(values.color),
    roughness: values.roughness,
    metalness: values.metalness,
    transmission: values.transmission,
    ior: values.ior,
    thickness: values.thickness,
    clearcoat: values.clearcoat,
    clearcoatRoughness: 0.12,
    emissive: new THREE.Color(values.emissive),
    emissiveIntensity: values.emissiveIntensity,
    iridescence: values.iridescence,
    iridescenceIOR: 1.7,
    iridescenceThicknessRange: [120, 760],
    anisotropy: values.anisotropy,
    anisotropyRotation: Math.PI / 2,
    sheen: values.sheen,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color("#d8c8ff"),
    flatShading: definition.id === "crystal",
    side: definition.geometry === "plane" ? THREE.DoubleSide : THREE.FrontSide,
  });
  material.envMapIntensity = values.env;
  if (definition.pattern) material.map = buildPatternTexture(THREE, definition.pattern);
  material.userData.transmissionOn = values.transmission > 0;
  return material;
}

export function applyMaterialValues(material: Three.MeshPhysicalMaterial, values: MaterialValues) {
  material.color.set(values.color);
  material.roughness = values.roughness;
  material.metalness = values.metalness;
  material.ior = values.ior;
  material.thickness = values.thickness;
  material.clearcoat = values.clearcoat;
  material.emissive.set(values.emissive);
  material.emissiveIntensity = values.emissiveIntensity;
  material.iridescence = values.iridescence;
  material.anisotropy = values.anisotropy;
  material.sheen = values.sheen;
  material.envMapIntensity = values.env;
  const transmissionOn = values.transmission > 0;
  material.transmission = values.transmission;
  // Transmission changes the compiled shader, so only that toggle recompiles.
  if (material.userData.transmissionOn !== transmissionOn) {
    material.userData.transmissionOn = transmissionOn;
    material.needsUpdate = true;
  }
}
