"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Copy, Download, RotateCcw, Save, Trash2 } from "lucide-react";
import { SavedButton } from "@/components/saved-button";
import { MaterialViewport } from "@/components/design/material-viewport";
import { useI18n } from "@/lib/i18n";
import type { SavedRef } from "@/lib/saved";
import { buildGeometry, buildMaterial } from "@/lib/material-engine";
import { saveStudioSelection } from "@/lib/studio-selections";
import {
  MATERIALS,
  MATERIAL_BY_ID,
  MATERIAL_GEOMETRIES,
  defaultValues,
  deleteMaterialPreset,
  materialConfig,
  materialPrompt,
  readMaterialPresets,
  saveMaterialPreset,
  supports,
  type MaterialDefinition,
  type MaterialGeometry,
  type MaterialPreset,
  type MaterialValues,
} from "@/lib/materials";

const COPY = {
  pt: {
    material: "Material",
    geometry: "Objeto",
    surface: "Superfície",
    optics: "Óptica",
    light: "Luz e câmara",
    color: "Cor",
    roughness: "Rugosidade",
    metalness: "Metalicidade",
    transmission: "Transmissão",
    ior: "IOR",
    thickness: "Espessura",
    clearcoat: "Clearcoat",
    emissive: "Emissão",
    emissiveIntensity: "Intensidade da emissão",
    iridescence: "Iridescence",
    anisotropy: "Anisotropia",
    sheen: "Sheen",
    env: "Intensidade do ambiente",
    ambient: "Intensidade das luzes",
    rotationX: "Rotação X",
    rotationY: "Rotação Y",
    zoom: "Zoom",
    reset: "Repor material",
    compare: "Comparar",
    compareAdd: "Adicionar à comparação",
    compareRemove: "Remover da comparação",
    compareTitle: "Materiais comparados",
    compareHint: "Até três materiais, com os valores reais de cada um.",
    compareEmpty: "Adiciona materiais na galeria para comparar.",
    apply: "Aplicar",
    presets: "Presets guardados",
    presetName: "Nome do preset",
    presetPlaceholder: "Ex.: Vidro da home",
    savePreset: "Guardar preset",
    noPresets: "Ainda não há presets. Ajusta o material e guarda os valores completos.",
    presetSaved: "Preset guardado.",
    delete: "Apagar preset",
    export: "Exportar",
    copyJson: "Copiar configuração",
    copyPrompt: "Copiar prompt",
    download: "Descarregar JSON",
    copied: "Copiado",
    thumbnailNote:
      "As miniaturas são PNG autênticos gerados uma vez pelo mesmo renderer, material e ambiente do objeto grande. A galeria já não cria um contexto WebGL ao abrir a página.",
    note:
      "Todos os materiais são configurações originais de MeshPhysicalMaterial. O ambiente é o RoomEnvironment do three.js (MIT) e o padrão de madeira, mármore, escovado ou ruído é gerado num canvas, sem ficheiros externos. O viewport não corre um loop de animação: desenha quando um valor muda.",
    supported: "Controlos mostrados apenas quando o material os usa.",
    family: {
      glass: "Vidro",
      metal: "Metal",
      mineral: "Mineral",
      organic: "Orgânico",
      optical: "Óptico",
      polymer: "Polímero",
    },
    gallery: "Galeria de materiais",
    galleryHint: "Escolhe pelo aspeto; os valores completos aparecem nos controlos.",
    saved: "Guardar material",
    activateViewport: "Ativar viewport 3D",
  },
  en: {
    material: "Material",
    geometry: "Object",
    surface: "Surface",
    optics: "Optics",
    light: "Light and camera",
    color: "Colour",
    roughness: "Roughness",
    metalness: "Metalness",
    transmission: "Transmission",
    ior: "IOR",
    thickness: "Thickness",
    clearcoat: "Clearcoat",
    emissive: "Emission",
    emissiveIntensity: "Emission intensity",
    iridescence: "Iridescence",
    anisotropy: "Anisotropy",
    sheen: "Sheen",
    env: "Environment intensity",
    ambient: "Light intensity",
    rotationX: "Rotation X",
    rotationY: "Rotation Y",
    zoom: "Zoom",
    reset: "Reset material",
    compare: "Compare",
    compareAdd: "Add to comparison",
    compareRemove: "Remove from comparison",
    compareTitle: "Compared materials",
    compareHint: "Up to three materials, with each one's real values.",
    compareEmpty: "Add materials in the gallery to compare them.",
    apply: "Apply",
    presets: "Saved presets",
    presetName: "Preset name",
    presetPlaceholder: "E.g. Home glass",
    savePreset: "Save preset",
    noPresets: "No presets yet. Adjust the material and save the full values.",
    presetSaved: "Preset saved.",
    delete: "Delete preset",
    export: "Export",
    copyJson: "Copy configuration",
    copyPrompt: "Copy prompt",
    download: "Download JSON",
    copied: "Copied",
    thumbnailNote:
      "The thumbnails are authentic PNGs generated once by the same renderer, material and environment as the large object. The gallery no longer creates a WebGL context on page load.",
    note:
      "Every material is an original MeshPhysicalMaterial configuration. The environment is three.js RoomEnvironment (MIT) and the wood, marble, brushed or noise pattern is generated in a canvas, with no external file. The viewport runs no animation loop: it draws when a value changes.",
    supported: "Controls appear only when the material uses them.",
    family: {
      glass: "Glass",
      metal: "Metal",
      mineral: "Mineral",
      organic: "Organic",
      optical: "Optical",
      polymer: "Polymer",
    },
    gallery: "Material gallery",
    galleryHint: "Choose by look; the full values appear in the controls.",
    saved: "Save material",
    activateViewport: "Activate 3D viewport",
  },
} as const;

function ValueField({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  display?: string;
}) {
  return (
    <label className="ms-field">
      <span className="ms-field__row">
        {label} <output>{display ?? value.toFixed(2)}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="ms-field">
      <span className="ms-field__row">
        {label} <output>{value}</output>
      </span>
      <span className="ms-colour">
        <input type="color" value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} />
        <code>{value}</code>
      </span>
    </label>
  );
}

export function MaterialStudio({ initialId }: { initialId?: string }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const initial = MATERIAL_BY_ID.get(initialId ?? "") ?? MATERIALS[0]!;

  const [materialId, setMaterialId] = useState(initial.id);
  const definition = MATERIAL_BY_ID.get(materialId) ?? MATERIALS[0]!;
  const [geometry, setGeometry] = useState<MaterialGeometry>(initial.geometry);
  const [values, setValues] = useState<MaterialValues>(() => defaultValues(initial));
  const [compare, setCompare] = useState<string[]>([]);
  const [presets, setPresets] = useState<MaterialPreset[]>([]);
  const [presetName, setPresetName] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [presetNote, setPresetNote] = useState<string | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setPresets(readMaterialPresets()));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    saveStudioSelection(`material:${materialId}`, {
      material: materialId,
      geometry,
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
      environment: values.env,
      light: values.light,
      rotationX: values.rotationX,
      rotationY: values.rotationY,
      zoom: values.zoom,
    });
  }, [materialId, geometry, values]);

  function patch<K extends keyof MaterialValues>(key: K, value: MaterialValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function select(next: MaterialDefinition) {
    setMaterialId(next.id);
    setGeometry(next.geometry);
    setValues(defaultValues(next));
    const url = new URL(window.location.href);
    url.searchParams.set("material", next.id);
    window.history.replaceState(null, "", url);
  }

  function reset() {
    setValues(defaultValues(definition));
    setGeometry(definition.geometry);
  }

  function toggleCompare(id: string) {
    setCompare((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id].slice(-3),
    );
  }

  async function copyText(value: string, kind: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  function savePreset() {
    const name = presetName.trim() || `${definition[locale]} ${presets.length + 1}`;
    const next = saveMaterialPreset({ name, materialId: definition.id, geometry, values });
    setPresets(next);
    setPresetName("");
    setPresetNote(copy.presetSaved);
    window.setTimeout(() => setPresetNote(null), 1800);
  }

  function applyPreset(preset: MaterialPreset) {
    const next = MATERIAL_BY_ID.get(preset.materialId);
    if (!next) return;
    setMaterialId(next.id);
    setGeometry(preset.geometry);
    setValues(preset.values);
  }

  function removePreset(id: string) {
    setPresets(deleteMaterialPreset(id));
  }

  const config = JSON.stringify(materialConfig(definition, values, geometry), null, 2);
  const prompt = materialPrompt(definition, values, geometry, locale);
  const compared = compare.map((id) => MATERIAL_BY_ID.get(id)).filter((entry): entry is MaterialDefinition => Boolean(entry));

  return (
    <div className="ms-studio">
      <section className="ms-panel ms-preview" aria-labelledby="ms-preview-title">
        <div className="ms-panel__head">
          <div>
            <h2 id="ms-preview-title" className="kicker">{copy.material}</h2>
            <p className="ms-preview__name">{definition[locale]}</p>
          </div>
          <span className="ms-mono">{copy.family[definition.family]} · {definition.id}</span>
        </div>
        <MaterialViewport
          definition={definition}
          values={values}
          geometry={geometry}
          label={locale === "en" ? `${definition.en} rendered in WebGL` : `${definition.pt} renderizado em WebGL`}
          poster={`/materials/posters/${definition.id}.png`}
          activateLabel={copy.activateViewport}
          priority
        />
        <div className="ms-object-controls">
          <span>{copy.geometry}</span>
          <div className="ms-geometries" role="group" aria-label={copy.geometry}>
            {MATERIAL_GEOMETRIES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={geometry === entry.id}
                onClick={() => setGeometry(entry.id)}
              >
                {entry[locale]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <aside className="ms-controls" aria-labelledby="ms-controls-title">
        <div className="ms-panel__head">
          <h2 id="ms-controls-title" className="kicker">{copy.surface}</h2>
          <button type="button" className="ms-reset" onClick={reset}>
            <RotateCcw size={11} /> {copy.reset}
          </button>
        </div>
        <div className="ms-controls__body">
          <p className="ms-hint">{copy.supported}</p>
          <ColorField label={copy.color} value={values.color} onChange={(value) => patch("color", value)} />
          {supports(definition, "roughness") && (
            <ValueField label={copy.roughness} value={values.roughness} min={0} max={1} step={0.01} onChange={(value) => patch("roughness", value)} />
          )}
          {supports(definition, "metalness") && (
            <ValueField label={copy.metalness} value={values.metalness} min={0} max={1} step={0.01} onChange={(value) => patch("metalness", value)} />
          )}

          {(supports(definition, "transmission") || supports(definition, "ior") || supports(definition, "thickness")) && (
            <p className="ms-group">{copy.optics}</p>
          )}
          {supports(definition, "transmission") && (
            <ValueField label={copy.transmission} value={values.transmission} min={0} max={1} step={0.01} onChange={(value) => patch("transmission", value)} />
          )}
          {supports(definition, "ior") && (
            <ValueField label={copy.ior} value={values.ior} min={1} max={2.3} step={0.01} onChange={(value) => patch("ior", value)} display={values.ior.toFixed(2)} />
          )}
          {supports(definition, "thickness") && (
            <ValueField label={copy.thickness} value={values.thickness} min={0} max={3} step={0.05} onChange={(value) => patch("thickness", value)} />
          )}
          {supports(definition, "clearcoat") && (
            <ValueField label={copy.clearcoat} value={values.clearcoat} min={0} max={1} step={0.01} onChange={(value) => patch("clearcoat", value)} />
          )}
          {supports(definition, "iridescence") && (
            <ValueField label={copy.iridescence} value={values.iridescence} min={0} max={1} step={0.01} onChange={(value) => patch("iridescence", value)} />
          )}
          {supports(definition, "anisotropy") && (
            <ValueField label={copy.anisotropy} value={values.anisotropy} min={0} max={1} step={0.01} onChange={(value) => patch("anisotropy", value)} />
          )}
          {supports(definition, "sheen") && (
            <ValueField label={copy.sheen} value={values.sheen} min={0} max={1} step={0.01} onChange={(value) => patch("sheen", value)} />
          )}
          {supports(definition, "emissive") && (
            <>
              <ColorField label={copy.emissive} value={values.emissive} onChange={(value) => patch("emissive", value)} />
              <ValueField label={copy.emissiveIntensity} value={values.emissiveIntensity} min={0} max={5} step={0.05} onChange={(value) => patch("emissiveIntensity", value)} />
            </>
          )}

          <p className="ms-group">{copy.light}</p>
          <ValueField label={copy.env} value={values.env} min={0} max={2.5} step={0.01} onChange={(value) => patch("env", value)} />
          <ValueField label={copy.ambient} value={values.light} min={0.2} max={3} step={0.01} onChange={(value) => patch("light", value)} />
          <ValueField label={copy.rotationX} value={values.rotationX} min={-180} max={180} step={1} onChange={(value) => patch("rotationX", value)} display={`${Math.round(values.rotationX)}°`} />
          <ValueField label={copy.rotationY} value={values.rotationY} min={-180} max={180} step={1} onChange={(value) => patch("rotationY", value)} display={`${Math.round(values.rotationY)}°`} />
          <ValueField label={copy.zoom} value={values.zoom} min={0.6} max={1.8} step={0.01} onChange={(value) => patch("zoom", value)} />

          <div className="ms-actions">
            <SavedButton itemRef={`material:${definition.id}` as SavedRef} name={definition[locale]} />
            <button type="button" className="ms-action" onClick={() => copyText(config, "json")}>
              {copied === "json" ? <Check size={12} /> : <Copy size={12} />} {copied === "json" ? copy.copied : copy.copyJson}
            </button>
            <button type="button" className="ms-action" onClick={() => copyText(prompt, "prompt")}>
              {copied === "prompt" ? <Check size={12} /> : <Copy size={12} />} {copied === "prompt" ? copy.copied : copy.copyPrompt}
            </button>
            <button
              type="button"
              className="ms-action"
              onClick={() => {
                const blob = new Blob([config], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement("a");
                anchor.href = url;
                anchor.download = `devdocx-material-${definition.id}.json`;
                anchor.click();
                window.setTimeout(() => URL.revokeObjectURL(url), 1000);
              }}
            >
              <Download size={12} /> {copy.download}
            </button>
          </div>

          <div className="ms-presets">
            <p className="kicker">{copy.presets}</p>
            <div className="ms-preset-form">
              <input
                type="text"
                value={presetName}
                placeholder={copy.presetPlaceholder}
                aria-label={copy.presetName}
                onChange={(event) => setPresetName(event.target.value)}
              />
              <button type="button" onClick={savePreset}>
                <Save size={12} /> {copy.savePreset}
              </button>
            </div>
            {presetNote && <p className="ms-ok" role="status">{presetNote}</p>}
            {presets.length === 0 && <p className="ms-hint">{copy.noPresets}</p>}
            <ul>
              {presets.map((preset) => (
                <li key={preset.id}>
                  <button type="button" className="ms-preset" onClick={() => applyPreset(preset)}>
                    <strong>{preset.name}</strong>
                    <span>{MATERIAL_BY_ID.get(preset.materialId)?.[locale] ?? preset.materialId}</span>
                  </button>
                  <button type="button" className="ms-preset__delete" aria-label={`${copy.delete}: ${preset.name}`} onClick={() => removePreset(preset.id)}>
                    <Trash2 size={11} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <section className="ms-panel ms-compare" aria-labelledby="ms-compare-title">
        <div className="ms-panel__head">
          <div>
            <h2 id="ms-compare-title" className="kicker">{copy.compareTitle}</h2>
            <p className="ms-hint">{copy.compareHint}</p>
          </div>
          <span className="ms-mono">{compare.length}/3</span>
        </div>
        {compared.length === 0 ? (
          <p className="ms-empty">{copy.compareEmpty}</p>
        ) : (
          <div className="ms-compare__grid">
            {compared.map((entry) => (
              <div key={entry.id} className="ms-compare__card">
                <div className="ms-compare__thumb" style={{ background: entry.swatch }}>
                  <Image src={`/materials/thumbs/${entry.id}.png`} alt="" width={120} height={120} />
                </div>
                <div className="ms-compare__meta">
                  <strong>{entry[locale]}</strong>
                  <span>R {definition.id === entry.id ? values.roughness.toFixed(2) : entry.roughness.toFixed(2)} · M {entry.metalness.toFixed(2)} · T {entry.transmission.toFixed(2)}</span>
                </div>
                <div className="ms-compare__actions">
                  <button type="button" onClick={() => select(entry)}>{copy.apply}</button>
                  <button type="button" aria-label={`${copy.compareRemove}: ${entry[locale]}`} onClick={() => toggleCompare(entry.id)}>×</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="ms-panel ms-gallery" aria-labelledby="ms-gallery-title">
        <div className="ms-panel__head">
          <div>
            <h2 id="ms-gallery-title" className="kicker">{copy.gallery}</h2>
            <p className="ms-hint">{copy.galleryHint}</p>
          </div>
          <span className="ms-mono">{MATERIALS.length} {locale === "en" ? "materials" : "materiais"}</span>
        </div>
        <div className="ms-grid">
          {MATERIALS.map((entry) => (
            <div key={entry.id} className={`ms-card ${entry.id === definition.id ? "is-active" : ""}`}>
              <button type="button" className="ms-card__main" aria-pressed={entry.id === definition.id} onClick={() => select(entry)}>
                <span className="ms-card__thumb" style={{ background: entry.swatch }}>
                  <Image src={`/materials/thumbs/${entry.id}.png`} alt="" width={96} height={96} loading="lazy" />
                </span>
                <span className="ms-card__name">{entry[locale]}</span>
                <span className="ms-card__family">{copy.family[entry.family]}</span>
              </button>
              <button
                type="button"
                className={`ms-card__compare ${compare.includes(entry.id) ? "is-on" : ""}`}
                aria-pressed={compare.includes(entry.id)}
                aria-label={`${copy.compareAdd}: ${entry[locale]}`}
                onClick={() => toggleCompare(entry.id)}
              >
                {compare.includes(entry.id) ? <Check size={10} /> : "+"}
              </button>
            </div>
          ))}
        </div>
        <p className="ms-note">{copy.thumbnailNote}</p>
      </section>
    </div>
  );
}
