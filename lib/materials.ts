/**
 * Material Studio definitions.
 *
 * Every material is a real `MeshPhysicalMaterial` configuration rendered by the
 * same three.js viewport that already powers the spatial demos. The `supports`
 * list is the contract with the UI: a control appears only when the material
 * actually uses that property, so a slider never pretends to change something.
 */
export type MaterialControl =
  | "color"
  | "roughness"
  | "metalness"
  | "transmission"
  | "ior"
  | "thickness"
  | "clearcoat"
  | "emissive"
  | "iridescence"
  | "anisotropy"
  | "sheen"
  | "env"
  | "light";

export type MaterialGeometry = "sphere" | "box" | "torus" | "crystal" | "plane" | "cylinder";

export type MaterialValues = {
  color: string;
  roughness: number;
  metalness: number;
  transmission: number;
  ior: number;
  thickness: number;
  clearcoat: number;
  emissive: string;
  emissiveIntensity: number;
  iridescence: number;
  anisotropy: number;
  sheen: number;
  env: number;
  light: number;
  rotationX: number;
  rotationY: number;
  zoom: number;
};

export type MaterialPattern = "wood" | "marble" | "brushed" | "noise";

export type MaterialDefinition = {
  id: string;
  pt: string;
  en: string;
  family: "glass" | "metal" | "mineral" | "organic" | "optical" | "polymer";
  notePt: string;
  noteEn: string;
  color: string;
  roughness: number;
  metalness: number;
  transmission: number;
  ior: number;
  thickness: number;
  clearcoat: number;
  emissive: string;
  emissiveIntensity: number;
  iridescence: number;
  anisotropy: number;
  sheen: number;
  geometry: MaterialGeometry;
  supports: MaterialControl[];
  pattern?: MaterialPattern;
  swatch: string;
};

const BASE: Omit<MaterialValues, "color" | "roughness" | "metalness" | "transmission" | "ior" | "thickness" | "clearcoat" | "emissive" | "emissiveIntensity" | "iridescence" | "anisotropy" | "sheen"> = {
  env: 1,
  light: 1.5,
  rotationX: -8,
  rotationY: 18,
  zoom: 1,
};

export const MATERIAL_GEOMETRIES: { id: MaterialGeometry; pt: string; en: string }[] = [
  { id: "sphere", pt: "Esfera", en: "Sphere" },
  { id: "box", pt: "Cubo", en: "Cube" },
  { id: "torus", pt: "Torus knot", en: "Torus knot" },
  { id: "crystal", pt: "Cristal facetado", en: "Faceted crystal" },
  { id: "plane", pt: "Plano", en: "Plane" },
  { id: "cylinder", pt: "Cilindro", en: "Cylinder" },
];

export const MATERIALS: MaterialDefinition[] = [
  {
    id: "clear-glass",
    pt: "Vidro transparente",
    en: "Clear glass",
    family: "glass",
    notePt: "Transmissão alta, superfície quase sem rugosidade e IOR de vidro.",
    noteEn: "High transmission, an almost smooth surface and glass IOR.",
    color: "#d9f6ff",
    roughness: 0.03,
    metalness: 0,
    transmission: 0.96,
    ior: 1.52,
    thickness: 0.55,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "sphere",
    supports: ["color", "roughness", "transmission", "ior", "thickness", "env", "light"],
    swatch: "#d9f6ff",
  },
  {
    id: "frosted-glass",
    pt: "Vidro fosco",
    en: "Frosted glass",
    family: "glass",
    notePt: "A mesma transmissão, com rugosidade que espalha a luz.",
    noteEn: "The same transmission, with roughness that scatters light.",
    color: "#dcefff",
    roughness: 0.38,
    metalness: 0,
    transmission: 0.88,
    ior: 1.47,
    thickness: 0.75,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "sphere",
    supports: ["color", "roughness", "transmission", "ior", "thickness", "env", "light"],
    swatch: "#dcefff",
  },
  {
    id: "liquid-glass",
    pt: "Liquid Glass",
    en: "Liquid Glass",
    family: "glass",
    notePt: "Vidro espesso com clearcoat e um toque iridescente nas arestas.",
    noteEn: "Thick glass with clearcoat and a touch of iridescence at the edges.",
    color: "#e6f3ff",
    roughness: 0.07,
    metalness: 0,
    transmission: 0.92,
    ior: 1.56,
    thickness: 1.2,
    clearcoat: 1,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0.18,
    anisotropy: 0,
    sheen: 0,
    geometry: "torus",
    supports: ["color", "roughness", "transmission", "ior", "thickness", "clearcoat", "iridescence", "env", "light"],
    swatch: "#e6f3ff",
  },
  {
    id: "crystal",
    pt: "Cristal",
    en: "Crystal",
    family: "mineral",
    notePt: "Facetas planas, IOR alto e transmissão com espessura curta.",
    noteEn: "Flat facets, high IOR and transmission with a short thickness.",
    color: "#d9ccff",
    roughness: 0.02,
    metalness: 0,
    transmission: 0.7,
    ior: 1.8,
    thickness: 1.4,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "crystal",
    supports: ["color", "roughness", "transmission", "ior", "thickness", "env", "light"],
    swatch: "#d9ccff",
  },
  {
    id: "polished-metal",
    pt: "Metal polido",
    en: "Polished metal",
    family: "metal",
    notePt: "Metalicidade total e rugosidade baixa: o ambiente faz o resto.",
    noteEn: "Full metalness and low roughness: the environment does the rest.",
    color: "#dbe1e8",
    roughness: 0.08,
    metalness: 1,
    transmission: 0,
    ior: 1.45,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "sphere",
    supports: ["color", "roughness", "metalness", "env", "light"],
    swatch: "#dbe1e8",
  },
  {
    id: "liquid-metal",
    pt: "Metal líquido",
    en: "Liquid metal",
    family: "metal",
    notePt: "Superfície quase perfeita, com rugosidade mínima.",
    noteEn: "A nearly perfect surface, with minimal roughness.",
    color: "#cfd8e2",
    roughness: 0.02,
    metalness: 1,
    transmission: 0,
    ior: 1.5,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "torus",
    supports: ["color", "roughness", "metalness", "env", "light"],
    swatch: "#cfd8e2",
  },
  {
    id: "brushed-metal",
    pt: "Metal escovado",
    en: "Brushed metal",
    family: "metal",
    notePt: "Rugosidade média e anisotropia ao longo de uma direção.",
    noteEn: "Medium roughness and anisotropy along one direction.",
    color: "#b8c0c9",
    roughness: 0.4,
    metalness: 1,
    transmission: 0,
    ior: 1.45,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0.8,
    sheen: 0,
    geometry: "cylinder",
    supports: ["color", "roughness", "metalness", "anisotropy", "env", "light"],
    swatch: "#b8c0c9",
  },
  {
    id: "gold",
    pt: "Ouro",
    en: "Gold",
    family: "metal",
    notePt: "Metal quente com rugosidade ligeira para ler o volume.",
    noteEn: "A warm metal with slight roughness to read the volume.",
    color: "#f2c14e",
    roughness: 0.16,
    metalness: 1,
    transmission: 0,
    ior: 1.45,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "torus",
    supports: ["color", "roughness", "metalness", "env", "light"],
    swatch: "#f2c14e",
  },
  {
    id: "copper",
    pt: "Cobre",
    en: "Copper",
    family: "metal",
    notePt: "Metal avermelhado com rugosidade média.",
    noteEn: "A reddish metal with medium roughness.",
    color: "#c97545",
    roughness: 0.24,
    metalness: 1,
    transmission: 0,
    ior: 1.45,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "sphere",
    supports: ["color", "roughness", "metalness", "env", "light"],
    swatch: "#c97545",
  },
  {
    id: "ceramic",
    pt: "Cerâmica",
    en: "Ceramic",
    family: "mineral",
    notePt: "Corpo mate e clearcoat fino, como esmalte.",
    noteEn: "A matte body and a thin clearcoat, like glaze.",
    color: "#efe8da",
    roughness: 0.3,
    metalness: 0,
    transmission: 0,
    ior: 1.5,
    thickness: 0,
    clearcoat: 0.85,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "sphere",
    supports: ["color", "roughness", "clearcoat", "env", "light"],
    swatch: "#efe8da",
  },
  {
    id: "marble",
    pt: "Mármore",
    en: "Marble",
    family: "mineral",
    notePt: "Veios procedurais, superfície polida com clearcoat.",
    noteEn: "Procedural veins, a polished surface with clearcoat.",
    color: "#e8e4da",
    roughness: 0.22,
    metalness: 0,
    transmission: 0,
    ior: 1.5,
    thickness: 0,
    clearcoat: 0.6,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "box",
    supports: ["color", "roughness", "clearcoat", "env", "light"],
    pattern: "marble",
    swatch: "#e8e4da",
  },
  {
    id: "wood",
    pt: "Madeira",
    en: "Wood",
    family: "organic",
    notePt: "Anéis procedurais e rugosidade de superfície envernizada.",
    noteEn: "Procedural rings and the roughness of a varnished surface.",
    color: "#8a5a33",
    roughness: 0.52,
    metalness: 0,
    transmission: 0,
    ior: 1.45,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "box",
    supports: ["color", "roughness", "env", "light"],
    pattern: "wood",
    swatch: "#8a5a33",
  },
  {
    id: "plastic",
    pt: "Plástico",
    en: "Plastic",
    family: "polymer",
    notePt: "Cor sólida, rugosidade média e clearcoat de injeção.",
    noteEn: "Solid colour, medium roughness and an injection clearcoat.",
    color: "#4f8cff",
    roughness: 0.34,
    metalness: 0,
    transmission: 0,
    ior: 1.46,
    thickness: 0,
    clearcoat: 0.7,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "sphere",
    supports: ["color", "roughness", "clearcoat", "env", "light"],
    swatch: "#4f8cff",
  },
  {
    id: "fabric",
    pt: "Tecido",
    en: "Fabric",
    family: "organic",
    notePt: "Rugosidade alta e sheen para o brilho das fibras.",
    noteEn: "High roughness and sheen for the fibre highlight.",
    color: "#5b4a7a",
    roughness: 0.92,
    metalness: 0,
    transmission: 0,
    ior: 1.4,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 1,
    geometry: "plane",
    supports: ["color", "roughness", "sheen", "env", "light"],
    pattern: "noise",
    swatch: "#5b4a7a",
  },
  {
    id: "holographic",
    pt: "Holográfico",
    en: "Holographic",
    family: "optical",
    notePt: "Iridescence forte sobre metal, com reflexos coloridos.",
    noteEn: "Strong iridescence over metal, with coloured reflections.",
    color: "#cbd5ff",
    roughness: 0.16,
    metalness: 0.9,
    transmission: 0,
    ior: 1.6,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 1,
    anisotropy: 0,
    sheen: 0,
    geometry: "torus",
    supports: ["color", "roughness", "metalness", "iridescence", "env", "light"],
    swatch: "#cbd5ff",
  },
  {
    id: "iridescent",
    pt: "Iridescente",
    en: "Iridescent",
    family: "optical",
    notePt: "Película fina que muda de cor com o ângulo.",
    noteEn: "A thin film that changes colour with the angle.",
    color: "#a9a2ff",
    roughness: 0.2,
    metalness: 0.6,
    transmission: 0,
    ior: 1.7,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 1,
    anisotropy: 0,
    sheen: 0,
    geometry: "sphere",
    supports: ["color", "roughness", "metalness", "iridescence", "env", "light"],
    swatch: "#a9a2ff",
  },
  {
    id: "emissive",
    pt: "Superfície emissiva",
    en: "Emissive surface",
    family: "optical",
    notePt: "Luz própria com cor e intensidade editáveis.",
    noteEn: "Self-illumination with editable colour and intensity.",
    color: "#0b1a12",
    roughness: 0.42,
    metalness: 0.1,
    transmission: 0,
    ior: 1.45,
    thickness: 0,
    clearcoat: 0,
    emissive: "#3dff86",
    emissiveIntensity: 2.2,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0,
    geometry: "sphere",
    supports: ["color", "roughness", "emissive", "env", "light"],
    swatch: "#3dff86",
  },
  {
    id: "procedural",
    pt: "Material procedural",
    en: "Procedural material",
    family: "polymer",
    notePt: "Textura de ruído gerada no browser, sem ficheiros externos.",
    noteEn: "A noise texture generated in the browser, with no external file.",
    color: "#6fe3b0",
    roughness: 0.6,
    metalness: 0.18,
    transmission: 0,
    ior: 1.45,
    thickness: 0,
    clearcoat: 0,
    emissive: "#000000",
    emissiveIntensity: 0,
    iridescence: 0,
    anisotropy: 0,
    sheen: 0.35,
    geometry: "crystal",
    supports: ["color", "roughness", "metalness", "sheen", "env", "light"],
    pattern: "noise",
    swatch: "#6fe3b0",
  },
];

export const MATERIAL_BY_ID = new Map(MATERIALS.map((material) => [material.id, material]));

export function defaultValues(material: MaterialDefinition): MaterialValues {
  return {
    ...BASE,
    color: material.color,
    roughness: material.roughness,
    metalness: material.metalness,
    transmission: material.transmission,
    ior: material.ior,
    thickness: material.thickness,
    clearcoat: material.clearcoat,
    emissive: material.emissive,
    emissiveIntensity: material.emissiveIntensity,
    iridescence: material.iridescence,
    anisotropy: material.anisotropy,
    sheen: material.sheen,
  };
}

export function supports(material: MaterialDefinition, control: MaterialControl) {
  return material.supports.includes(control);
}

export const MATERIAL_PRESETS_KEY = "ddx-material-presets-v1";

export type MaterialPreset = {
  id: string;
  name: string;
  materialId: string;
  geometry: MaterialGeometry;
  values: MaterialValues;
  createdAt: string;
};

export function readMaterialPresets(): MaterialPreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(MATERIAL_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { version?: number; presets?: MaterialPreset[] };
    if (parsed.version !== 1 || !Array.isArray(parsed.presets)) return [];
    return parsed.presets
      .filter((preset) => preset && typeof preset.id === "string" && MATERIAL_BY_ID.has(preset.materialId))
      .slice(0, 30);
  } catch {
    return [];
  }
}

export function saveMaterialPreset(input: Omit<MaterialPreset, "id" | "createdAt">): MaterialPreset[] {
  const preset: MaterialPreset = {
    ...input,
    id: `mat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  const next = [preset, ...readMaterialPresets()].slice(0, 30);
  try {
    localStorage.setItem(MATERIAL_PRESETS_KEY, JSON.stringify({ version: 1, presets: next }));
  } catch {
    /* private mode: the preset still exists in component state */
  }
  return next;
}

export function deleteMaterialPreset(id: string): MaterialPreset[] {
  const next = readMaterialPresets().filter((preset) => preset.id !== id);
  try {
    localStorage.setItem(MATERIAL_PRESETS_KEY, JSON.stringify({ version: 1, presets: next }));
  } catch {
    /* ignore */
  }
  return next;
}

export function materialConfig(material: MaterialDefinition, values: MaterialValues, geometry: MaterialGeometry) {
  return {
    format: "devdocx-material",
    version: 1,
    material: material.id,
    materialName: material.en,
    family: material.family,
    geometry,
    engine: "three.js MeshPhysicalMaterial",
    values: {
      color: values.color,
      roughness: values.roughness,
      metalness: values.metalness,
      transmission: values.transmission,
      ior: values.ior,
      thickness: values.thickness,
      clearcoat: values.clearcoat,
      emissive: values.emissive,
      emissiveIntensity: values.emissiveIntensity,
      iridescence: values.iridescence,
      anisotropy: values.anisotropy,
      sheen: values.sheen,
      environmentIntensity: values.env,
      lightIntensity: values.light,
    },
    view: { rotationX: values.rotationX, rotationY: values.rotationY, zoom: values.zoom },
    pattern: material.pattern ?? null,
  };
}

export function materialPrompt(
  material: MaterialDefinition,
  values: MaterialValues,
  geometry: MaterialGeometry,
  locale: "pt" | "en",
) {
  const geometryLabel = MATERIAL_GEOMETRIES.find((entry) => entry.id === geometry)?.[locale] ?? geometry;
  const lines =
    locale === "en"
      ? [
          `Build a ${material.en} material with three.js MeshPhysicalMaterial.`,
          `Shape: ${geometryLabel}. Environment: a neutral studio product shot, environment intensity ${values.env.toFixed(2)}.`,
          `colour ${values.color}; roughness ${values.roughness.toFixed(2)}; metalness ${values.metalness.toFixed(2)}; transmission ${values.transmission.toFixed(2)}; IOR ${values.ior.toFixed(2)}; thickness ${values.thickness.toFixed(2)}; clearcoat ${values.clearcoat.toFixed(2)}; iridescence ${values.iridescence.toFixed(2)}; anisotropy ${values.anisotropy.toFixed(2)}; sheen ${values.sheen.toFixed(2)}; emissive ${values.emissive} at ${values.emissiveIntensity.toFixed(2)}.`,
          `Light intensity ${values.light.toFixed(2)}. Camera: rotation X ${Math.round(values.rotationX)}°, rotation Y ${Math.round(values.rotationY)}°, zoom ${values.zoom.toFixed(2)}.`,
          material.pattern ? `Texture: original procedural ${material.pattern} pattern generated in a canvas; no external file.` : "No image texture: the look comes from the PBR parameters.",
          "Use ACES filmic tone mapping, an sRGB output colour space and a PMREM environment. Dispose the renderer, geometry, materials and textures on unmount.",
        ]
      : [
          `Cria um material ${material.pt} com three.js MeshPhysicalMaterial.`,
          `Forma: ${geometryLabel}. Ambiente: estúdio neutro de produto, intensidade do ambiente ${values.env.toFixed(2)}.`,
          `cor ${values.color}; rugosidade ${values.roughness.toFixed(2)}; metalicidade ${values.metalness.toFixed(2)}; transmissão ${values.transmission.toFixed(2)}; IOR ${values.ior.toFixed(2)}; espessura ${values.thickness.toFixed(2)}; clearcoat ${values.clearcoat.toFixed(2)}; iridescência ${values.iridescence.toFixed(2)}; anisotropia ${values.anisotropy.toFixed(2)}; sheen ${values.sheen.toFixed(2)}; emissão ${values.emissive} a ${values.emissiveIntensity.toFixed(2)}.`,
          `Intensidade das luzes ${values.light.toFixed(2)}. Câmara: rotação X ${Math.round(values.rotationX)}°, rotação Y ${Math.round(values.rotationY)}°, zoom ${values.zoom.toFixed(2)}.`,
          material.pattern
            ? `Textura: padrão ${material.pattern} procedural original, gerado num canvas; sem ficheiro externo.`
            : "Sem textura de imagem: o aspeto vem dos parâmetros PBR.",
          "Usa tone mapping ACES filmic, saída sRGB e ambiente PMREM. Liberta o renderer, geometria, materiais e texturas ao desmontar.",
        ];
  return lines.join("\n");
}
