/**
 * Texture Studio — original procedural surfaces.
 *
 * No photograph is redistributed here. Each surface is painted in a canvas from
 * a deterministic recipe, then height, normal and roughness maps are derived
 * from that same paint. The studio labels them as procedural, not as photos,
 * and links the CC0 libraries where real scans can be obtained.
 */
export type TextureFamily =
  | "wood"
  | "stone"
  | "marble"
  | "metal"
  | "concrete"
  | "fabric"
  | "leather"
  | "mineral"
  | "water"
  | "ice"
  | "futuristic"
  | "geometric"
  | "procedural";

export type TextureDefinition = {
  id: string;
  pt: string;
  en: string;
  family: TextureFamily;
  notePt: string;
  noteEn: string;
  roughness: number;
  metallic: boolean;
  colors: [string, string, string];
};

export type TextureMaps = {
  base: string;
  height: string;
  normal: string;
  roughness: string;
  width: number;
};

export const TEXTURES: TextureDefinition[] = [
  {
    id: "oak",
    pt: "Carvalho",
    en: "Oak",
    family: "wood",
    notePt: "Veios verticais com variação de tom e fibras finas.",
    noteEn: "Vertical grain with tonal variation and fine fibres.",
    roughness: 0.58,
    metallic: false,
    colors: ["#9a6a3f", "#c99a67", "#6b4324"],
  },
  {
    id: "travertine",
    pt: "Travertino",
    en: "Travertine",
    family: "stone",
    notePt: "Bandas sedimentares e poros pequenos.",
    noteEn: "Sedimentary bands and small pores.",
    roughness: 0.72,
    metallic: false,
    colors: ["#d9cdb5", "#b9a889", "#8f7f66"],
  },
  {
    id: "marble-vein",
    pt: "Mármore",
    en: "Marble",
    family: "marble",
    notePt: "Fundo claro cortado por veios escuros ramificados.",
    noteEn: "A light field crossed by branching dark veins.",
    roughness: 0.24,
    metallic: false,
    colors: ["#ece9e2", "#b9b4ad", "#6f6a66"],
  },
  {
    id: "brushed-steel",
    pt: "Aço escovado",
    en: "Brushed steel",
    family: "metal",
    notePt: "Linhas horizontais finas e reflexo metálico.",
    noteEn: "Fine horizontal lines and a metallic reflection.",
    roughness: 0.34,
    metallic: true,
    colors: ["#b7bec6", "#d8dde2", "#7c848c"],
  },
  {
    id: "concrete",
    pt: "Betão",
    en: "Concrete",
    family: "concrete",
    notePt: "Grão irregular, manchas e pequenas bolhas.",
    noteEn: "Irregular grain, patches and small air pockets.",
    roughness: 0.86,
    metallic: false,
    colors: ["#9a9a94", "#b7b7b0", "#787872"],
  },
  {
    id: "linen",
    pt: "Linho",
    en: "Linen",
    family: "fabric",
    notePt: "Trama e urdidura cruzadas, com fios irregulares.",
    noteEn: "Crossed warp and weft, with irregular threads.",
    roughness: 0.94,
    metallic: false,
    colors: ["#d8cdb8", "#b7a78e", "#8f7f68"],
  },
  {
    id: "leather",
    pt: "Couro",
    en: "Leather",
    family: "leather",
    notePt: "Gráficos celulares e dobras suaves.",
    noteEn: "Cellular grain and soft creases.",
    roughness: 0.62,
    metallic: false,
    colors: ["#6d4630", "#8a5a3e", "#472c1d"],
  },
  {
    id: "sand",
    pt: "Areia",
    en: "Sand",
    family: "mineral",
    notePt: "Grão fino com ondulações largas.",
    noteEn: "Fine grain with broad ripples.",
    roughness: 0.98,
    metallic: false,
    colors: ["#d6bd8c", "#c2a36d", "#a98a58"],
  },
  {
    id: "water-ripple",
    pt: "Água",
    en: "Water",
    family: "water",
    notePt: "Ondas concêntricas e brilho especular.",
    noteEn: "Concentric waves and a specular highlight.",
    roughness: 0.08,
    metallic: false,
    colors: ["#1d5d66", "#2f8e96", "#0b343b"],
  },
  {
    id: "ice",
    pt: "Gelo",
    en: "Ice",
    family: "ice",
    notePt: "Fraturas angulares sobre uma superfície pálida.",
    noteEn: "Angular cracks over a pale surface.",
    roughness: 0.16,
    metallic: false,
    colors: ["#d7ecf1", "#a9cdd8", "#7ba6b3"],
  },
  {
    id: "circuit",
    pt: "Circuito",
    en: "Circuit",
    family: "futuristic",
    notePt: "Trilhas ortogonais com nós e vias paralelas.",
    noteEn: "Orthogonal traces with nodes and parallel lanes.",
    roughness: 0.4,
    metallic: true,
    colors: ["#0b1b15", "#1f4d3b", "#57e3a1"],
  },
  {
    id: "hex-grid",
    pt: "Grelha hexagonal",
    en: "Hex grid",
    family: "geometric",
    notePt: "Hexágonos regulares com arestas gravadas.",
    noteEn: "Regular hexagons with engraved edges.",
    roughness: 0.55,
    metallic: false,
    colors: ["#26302c", "#4a5b52", "#a8c0b2"],
  },
  {
    id: "noise-field",
    pt: "Ruído procedural",
    en: "Procedural noise",
    family: "procedural",
    notePt: "Campo de ruído multi-escala, sem motivo figurativo.",
    noteEn: "A multi-scale noise field, with no figurative motif.",
    roughness: 0.68,
    metallic: false,
    colors: ["#3c4a44", "#71857a", "#a8b8ad"],
  },
];

export const TEXTURE_BY_ID = new Map(TEXTURES.map((texture) => [texture.id, texture]));

export const TEXTURE_FAMILIES: { id: TextureFamily; pt: string; en: string }[] = [
  { id: "wood", pt: "Madeira", en: "Wood" },
  { id: "stone", pt: "Pedra", en: "Stone" },
  { id: "marble", pt: "Mármore", en: "Marble" },
  { id: "metal", pt: "Metal", en: "Metal" },
  { id: "concrete", pt: "Betão", en: "Concrete" },
  { id: "fabric", pt: "Tecido", en: "Fabric" },
  { id: "leather", pt: "Couro", en: "Leather" },
  { id: "mineral", pt: "Mineral", en: "Mineral" },
  { id: "water", pt: "Água", en: "Water" },
  { id: "ice", pt: "Gelo", en: "Ice" },
  { id: "futuristic", pt: "Futurista", en: "Futuristic" },
  { id: "geometric", pt: "Geométrico", en: "Geometric" },
  { id: "procedural", pt: "Procedural", en: "Procedural" },
];

function hash(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function createCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function paint(texture: TextureDefinition, size: number): HTMLCanvasElement {
  const canvas = createCanvas(size);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const [base, light, dark] = texture.colors;
  const seed = TEXTURES.findIndex((entry) => entry.id === texture.id) * 7 + 3;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  if (texture.family === "wood") {
    for (let index = 0; index < 34; index += 1) {
      const x = (index / 34) * size + hash(seed + index) * 12;
      ctx.beginPath();
      ctx.strokeStyle = index % 4 === 0 ? dark : light;
      ctx.globalAlpha = 0.16 + hash(index + seed) * 0.3;
      ctx.lineWidth = 1 + hash(index * 2) * 4;
      for (let y = 0; y <= size; y += 6) {
        const wobble = Math.sin(y * 0.03 + index) * 8 + Math.sin(y * 0.11 + index * 2) * 2;
        if (y === 0) ctx.moveTo(x + wobble, y);
        else ctx.lineTo(x + wobble, y);
      }
      ctx.stroke();
    }
    for (let index = 0; index < 1400; index += 1) {
      ctx.globalAlpha = 0.05 + hash(index + 4) * 0.1;
      ctx.fillStyle = index % 3 === 0 ? light : dark;
      ctx.fillRect(hash(index * 3) * size, hash(index * 7) * size, 1.4, 2.5);
    }
  } else if (texture.family === "stone") {
    for (let index = 0; index < 22; index += 1) {
      const y = (index / 22) * size + hash(index) * 8;
      ctx.globalAlpha = 0.12 + hash(index + 2) * 0.16;
      ctx.fillStyle = index % 2 ? light : dark;
      ctx.fillRect(0, y, size, 3 + hash(index * 2) * size * 0.035);
    }
    for (let index = 0; index < 220; index += 1) {
      ctx.globalAlpha = 0.18 + hash(index + 5) * 0.3;
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.ellipse(hash(index * 2) * size, hash(index * 5) * size, 1 + hash(index) * 3.2, 0.8 + hash(index + 1) * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (texture.family === "marble") {
    for (let index = 0; index < 20; index += 1) {
      ctx.beginPath();
      ctx.globalAlpha = 0.18 + hash(index + 3) * 0.32;
      ctx.strokeStyle = index % 3 === 0 ? dark : "#8b8781";
      ctx.lineWidth = 0.7 + hash(index + 8) * 3;
      const start = hash(index + seed) * size;
      ctx.moveTo(-20, start);
      for (let x = -20; x <= size + 20; x += 12) {
        const y = start + Math.sin(x * 0.013 + index) * 34 + Math.sin(x * 0.052 + index * 2) * 8;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 0.08;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 8;
      ctx.stroke();
    }
  } else if (texture.family === "metal") {
    for (let index = 0; index < 2200; index += 1) {
      ctx.globalAlpha = 0.03 + hash(index + 3) * 0.14;
      ctx.fillStyle = hash(index + 1) > 0.5 ? "#ffffff" : dark;
      const y = hash(index + seed) * size;
      ctx.fillRect(0, y, size, 0.5 + hash(index + 2) * 1.8);
    }
    const sheen = ctx.createLinearGradient(0, 0, size, size);
    sheen.addColorStop(0, "rgba(255,255,255,0.22)");
    sheen.addColorStop(0.45, "rgba(255,255,255,0)");
    sheen.addColorStop(0.7, "rgba(255,255,255,0.14)");
    sheen.addColorStop(1, "rgba(0,0,0,0.08)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, size, size);
  } else if (texture.family === "concrete") {
    for (let index = 0; index < 5200; index += 1) {
      ctx.globalAlpha = 0.04 + hash(index + 2) * 0.16;
      ctx.fillStyle = hash(index + 4) > 0.5 ? light : dark;
      const radius = 0.5 + hash(index + 6) * 3.2;
      ctx.beginPath();
      ctx.arc(hash(index * 3) * size, hash(index * 7) * size, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let index = 0; index < 16; index += 1) {
      ctx.globalAlpha = 0.05 + hash(index) * 0.08;
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(hash(index + 20) * size, hash(index + 30) * size, size * (0.03 + hash(index + 4) * 0.09), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (texture.family === "fabric") {
    const cell = Math.max(3, Math.round(size / 68));
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const alternate = (Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0;
        ctx.globalAlpha = 0.16 + hash(x * 0.3 + y * 0.7) * 0.22;
        ctx.fillStyle = alternate ? light : dark;
        ctx.fillRect(x, y, cell - 1, cell - 1);
      }
    }
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = "#ffffff";
    for (let index = 0; index < 320; index += 1) {
      ctx.fillRect(0, hash(index) * size, size, 0.6);
    }
  } else if (texture.family === "leather") {
    for (let index = 0; index < 650; index += 1) {
      ctx.globalAlpha = 0.1 + hash(index + 8) * 0.2;
      ctx.fillStyle = index % 3 === 0 ? light : dark;
      ctx.beginPath();
      ctx.ellipse(hash(index * 3) * size, hash(index * 7) * size, 2 + hash(index) * 10, 2 + hash(index + 1) * 8, hash(index + 4) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let index = 0; index < 24; index += 1) {
      ctx.globalAlpha = 0.1;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const start = hash(index + 9) * size;
      ctx.moveTo(0, start);
      ctx.bezierCurveTo(size * 0.3, start + 20, size * 0.6, start - 18, size, start + 6);
      ctx.stroke();
    }
  } else if (texture.family === "mineral") {
    for (let index = 0; index < 8000; index += 1) {
      ctx.globalAlpha = 0.14 + hash(index + 3) * 0.3;
      ctx.fillStyle = hash(index + 1) > 0.5 ? light : dark;
      ctx.fillRect(hash(index * 3) * size, hash(index * 7) * size, 1.2, 1.2);
    }
    for (let index = 0; index < 12; index += 1) {
      ctx.globalAlpha = 0.09;
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.ellipse(hash(index + 5) * size, hash(index + 6) * size, size * 0.18, size * 0.03, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (texture.family === "water") {
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 3) {
        const wave =
          Math.sin(Math.hypot(x - size * 0.58, y - size * 0.42) * 0.055) * 0.5 +
          Math.sin(x * 0.021 + y * 0.016) * 0.3;
        if (wave > 0.22) {
          ctx.globalAlpha = Math.min(0.7, wave * 0.5);
          ctx.fillStyle = "#d8fbff";
          ctx.fillRect(x, y, 1.4, 1.4);
        }
      }
    }
    const glow = ctx.createRadialGradient(size * 0.58, size * 0.42, 0, size * 0.58, size * 0.42, size * 0.65);
    glow.addColorStop(0, "rgba(190,255,255,0.18)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
  } else if (texture.family === "ice") {
    for (let index = 0; index < 26; index += 1) {
      ctx.globalAlpha = 0.2 + hash(index + 4) * 0.3;
      ctx.strokeStyle = index % 2 ? "#ffffff" : dark;
      ctx.lineWidth = 0.8 + hash(index + 1) * 2.2;
      ctx.beginPath();
      let x = hash(index + 2) * size;
      let y = hash(index + 3) * size;
      ctx.moveTo(x, y);
      for (let step = 0; step < 5; step += 1) {
        x += (hash(index * 7 + step) - 0.5) * size * 0.28;
        y += (hash(index * 3 + step) - 0.5) * size * 0.28;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let index = 0; index < 260; index += 1) {
      ctx.globalAlpha = 0.05 + hash(index) * 0.1;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(hash(index + 9) * size, hash(index + 11) * size, 0.6 + hash(index + 2) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (texture.family === "futuristic") {
    ctx.strokeStyle = dark;
    ctx.lineWidth = Math.max(1, size * 0.004);
    const step = size / 18;
    for (let index = 0; index <= 18; index += 1) {
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.moveTo(index * step, 0);
      ctx.lineTo(index * step, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, index * step);
      ctx.lineTo(size, index * step);
      ctx.stroke();
    }
    for (let index = 0; index < 34; index += 1) {
      const x = Math.floor(hash(index + 2) * 18) * step;
      const y = Math.floor(hash(index + 5) * 18) * step;
      const length = (1 + Math.floor(hash(index + 7) * 4)) * step;
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = light;
      ctx.lineWidth = Math.max(1.5, size * 0.006);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (hash(index) > 0.5 ? length : 0), y + (hash(index) > 0.5 ? 0 : length));
      ctx.stroke();
      ctx.fillStyle = texture.colors[2];
      ctx.beginPath();
      ctx.arc(x, y, Math.max(2, size * 0.007), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (texture.family === "geometric") {
    const radius = size / 9;
    for (let row = -1; row < 10; row += 1) {
      for (let col = -1; col < 10; col += 1) {
        const cx = col * radius * 1.75 + (row % 2 ? radius * 0.875 : 0);
        const cy = row * radius * 1.52;
        ctx.beginPath();
        for (let point = 0; point < 6; point += 1) {
          const angle = (Math.PI / 3) * point - Math.PI / 2;
          const px = cx + Math.cos(angle) * radius * 0.92;
          const py = cy + Math.sin(angle) * radius * 0.92;
          if (point === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.globalAlpha = 0.16 + hash(row * 11 + col) * 0.1;
        ctx.strokeStyle = light;
        ctx.lineWidth = Math.max(1, size * 0.003);
        ctx.stroke();
        ctx.globalAlpha = 0.07;
        ctx.fillStyle = dark;
        ctx.fill();
      }
    }
  } else {
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const value =
          Math.sin(x * 0.021 + y * 0.013) * 0.45 +
          Math.sin(x * 0.061 - y * 0.049) * 0.3 +
          (hash(x * 0.2 + y * 0.7) - 0.5) * 0.35;
        ctx.globalAlpha = 0.12 + Math.abs(value) * 0.32;
        ctx.fillStyle = value > 0 ? light : dark;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  ctx.globalAlpha = 1;
  return canvas;
}

function deriveMaps(base: HTMLCanvasElement, roughnessBase: number): TextureMaps {
  const size = base.width;
  const source = base.getContext("2d")?.getImageData(0, 0, size, size);
  const height = createCanvas(size);
  const heightCtx = height.getContext("2d");
  const normal = createCanvas(size);
  const normalCtx = normal.getContext("2d");
  const rough = createCanvas(size);
  const roughCtx = rough.getContext("2d");
  if (!source || !heightCtx || !normalCtx || !roughCtx) {
    return { base: base.toDataURL("image/png"), height: "", normal: "", roughness: "", width: size };
  }

  const heightData = heightCtx.createImageData(size, size);
  const normalData = normalCtx.createImageData(size, size);
  const roughData = roughCtx.createImageData(size, size);
  const luminance = new Float32Array(size * size);

  for (let index = 0; index < size * size; index += 1) {
    const r = source.data[index * 4] ?? 0;
    const g = source.data[index * 4 + 1] ?? 0;
    const b = source.data[index * 4 + 2] ?? 0;
    const value = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    luminance[index] = value;
    const grey = Math.round(60 + value * 170);
    heightData.data[index * 4] = grey;
    heightData.data[index * 4 + 1] = grey;
    heightData.data[index * 4 + 2] = grey;
    heightData.data[index * 4 + 3] = 255;
    const roughness = Math.round(Math.min(255, Math.max(18, (roughnessBase * 190 + (1 - value) * 65))));
    roughData.data[index * 4] = roughness;
    roughData.data[index * 4 + 1] = roughness;
    roughData.data[index * 4 + 2] = roughness;
    roughData.data[index * 4 + 3] = 255;
  }

  const at = (x: number, y: number) => luminance[Math.min(size - 1, Math.max(0, y)) * size + Math.min(size - 1, Math.max(0, x))] ?? 0;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * 3.2;
      const dy = (at(x, y + 1) - at(x, y - 1)) * 3.2;
      const nx = -dx;
      const ny = -dy;
      const nz = 1;
      const length = Math.hypot(nx, ny, nz) || 1;
      const index = (y * size + x) * 4;
      normalData.data[index] = Math.round(((nx / length) * 0.5 + 0.5) * 255);
      normalData.data[index + 1] = Math.round(((ny / length) * 0.5 + 0.5) * 255);
      normalData.data[index + 2] = Math.round(((nz / length) * 0.5 + 0.5) * 255);
      normalData.data[index + 3] = 255;
    }
  }

  heightCtx.putImageData(heightData, 0, 0);
  normalCtx.putImageData(normalData, 0, 0);
  roughCtx.putImageData(roughData, 0, 0);

  return {
    base: base.toDataURL("image/png"),
    height: height.toDataURL("image/png"),
    normal: normal.toDataURL("image/png"),
    roughness: rough.toDataURL("image/png"),
    width: size,
  };
}

const mapCache = new Map<string, TextureMaps>();
const thumbCache = new Map<string, string>();

export function textureMaps(texture: TextureDefinition): TextureMaps {
  const cached = mapCache.get(texture.id);
  if (cached) return cached;
  const base = paint(texture, 512);
  const maps = deriveMaps(base, texture.roughness);
  mapCache.set(texture.id, maps);
  return maps;
}

export function textureThumbnail(texture: TextureDefinition): string {
  const cached = thumbCache.get(texture.id);
  if (cached) return cached;
  const url = paint(texture, 192).toDataURL("image/png");
  thumbCache.set(texture.id, url);
  return url;
}

export function texturePrompt(
  texture: TextureDefinition,
  settings: { repeat: number; rotation: number; light: number; scale: number },
  locale: "pt" | "en",
) {
  return locale === "en"
    ? [
        `Create a ${texture.en} procedural surface for a 3D object.`,
        `Recipe: ${texture.noteEn}`,
        `Base colours: ${texture.colors.join(", ")}. Roughness ${texture.roughness.toFixed(2)}${texture.metallic ? "; metallic map enabled" : ""}.`,
        `Map tiling ${settings.repeat}×, texture rotation ${Math.round(settings.rotation)}°, object scale ${settings.scale.toFixed(2)}, light intensity ${settings.light.toFixed(2)}.`,
        "Generate the base colour, height, normal and roughness maps from the same deterministic paint. Do not download a third-party texture.",
        "Apply the maps to a mesh with correct colour space: base colour sRGB, normal and roughness linear.",
      ].join("\n")
    : [
        `Cria uma superfície procedural ${texture.pt} para um objeto 3D.`,
        `Receita: ${texture.notePt}`,
        `Cores base: ${texture.colors.join(", ")}. Rugosidade ${texture.roughness.toFixed(2)}${texture.metallic ? "; mapa metálico ativo" : ""}.`,
        `Repetição ${settings.repeat}×, rotação da textura ${Math.round(settings.rotation)}°, escala do objeto ${settings.scale.toFixed(2)}, intensidade das luzes ${settings.light.toFixed(2)}.`,
        "Gera os mapas de cor base, altura, normal e rugosidade a partir da mesma pintura determinística. Não descarrega uma textura de terceiros.",
        "Aplica os mapas com o espaço de cor correto: cor base em sRGB, normal e rugosidade lineares.",
      ].join("\n");
}
