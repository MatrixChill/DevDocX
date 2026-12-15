"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { SavedButton } from "@/components/saved-button";
import { TextureViewport, type TextureGeometry, type TextureSettings } from "@/components/design/texture-viewport";
import { useI18n } from "@/lib/i18n";
import type { SavedRef } from "@/lib/saved";
import { saveStudioSelection } from "@/lib/studio-selections";
import {
  TEXTURES,
  TEXTURE_BY_ID,
  TEXTURE_FAMILIES,
  textureMaps,
  texturePrompt,
  textureThumbnail,
  type TextureDefinition,
  type TextureMaps,
} from "@/lib/textures";

const COPY = {
  pt: {
    preview: "Superfície aplicada",
    apply: "Aplicar no objeto",
    maps: "Mapas",
    base: "Cor base",
    normal: "Normal",
    roughness: "Rugosidade",
    height: "Altura",
    mapHint: "Cada mapa é derivado da mesma pintura original. Clica para ver em tamanho real.",
    downloadMap: "Descarregar mapa",
    settings: "Repetição e luz",
    repeat: "Repetição",
    rotation: "Rotação da textura",
    scale: "Escala do objeto",
    light: "Intensidade das luzes",
    geometry: "Objeto",
    sphere: "Esfera",
    plane: "Plano",
    box: "Cubo",
    gallery: "Biblioteca de texturas",
    galleryHint: "Todas as superfícies são procedurais e originais do DevDocX.",
    family: "Família",
    all: "Todas",
    export: "Exportar",
    copyJson: "Copiar configuração",
    copyPrompt: "Copiar prompt",
    downloadAll: "Descarregar mapas",
    copied: "Copiado",
    note:
      "Estas texturas não são fotografias nem digitalizações de terceiros. São pinturas determinísticas geradas no browser; os mapas de altura, normal e rugosidade derivam da mesma imagem. Nenhum ficheiro pesado é descarregado ao abrir a galeria. Para digitalizações reais com licença CC0, consulta o Poly Haven e o ambientCG; os ficheiros não são espelhados aqui.",
    realSources: "Fontes reais CC0",
    loading: "A gerar mapas…",
    saved: "Guardar textura",
    distinction: "Procedural · original DevDocX",
    mapsCount: (count: number) => `${count} mapas gerados`,
  },
  en: {
    preview: "Applied surface",
    apply: "Apply to the object",
    maps: "Maps",
    base: "Base colour",
    normal: "Normal",
    roughness: "Roughness",
    height: "Height",
    mapHint: "Every map derives from the same original paint. Click to see it at full size.",
    downloadMap: "Download map",
    settings: "Tiling and light",
    repeat: "Tiling",
    rotation: "Texture rotation",
    scale: "Object scale",
    light: "Light intensity",
    geometry: "Object",
    sphere: "Sphere",
    plane: "Plane",
    box: "Cube",
    gallery: "Texture library",
    galleryHint: "Every surface is procedural and original to DevDocX.",
    family: "Family",
    all: "All",
    export: "Export",
    copyJson: "Copy configuration",
    copyPrompt: "Copy prompt",
    downloadAll: "Download maps",
    copied: "Copied",
    note:
      "These textures are not photographs or third-party scans. They are deterministic paints generated in the browser; the height, normal and roughness maps derive from the same image. No heavy file is downloaded when the gallery opens. For real CC0 scans, see Poly Haven and ambientCG; their files are not mirrored here.",
    realSources: "Real CC0 sources",
    loading: "Generating maps…",
    saved: "Save texture",
    distinction: "Procedural · DevDocX original",
    mapsCount: (count: number) => `${count} generated maps`,
  },
} as const;

const MAP_ORDER = ["base", "normal", "roughness", "height"] as const;
type MapKey = (typeof MAP_ORDER)[number];

export function TextureStudio({ initialId }: { initialId?: string }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const initial = TEXTURE_BY_ID.get(initialId ?? "") ?? TEXTURES[0]!;
  const [textureId, setTextureId] = useState(initial.id);
  const selected = TEXTURE_BY_ID.get(textureId) ?? TEXTURES[0]!;
  const [family, setFamily] = useState<string>("all");
  const [mapsState, setMapsState] = useState<{ id: string; maps: TextureMaps } | null>(null);
  const maps = mapsState?.id === selected.id ? mapsState.maps : null;
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [activeMap, setActiveMap] = useState<MapKey>("base");
  const [settings, setSettings] = useState<TextureSettings>({ repeat: 2, rotation: 0, scale: 1, light: 1 });
  const [geometry, setGeometry] = useState<TextureGeometry>("sphere");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const frame = window.setTimeout(() => {
      const next = textureMaps(selected);
      if (!cancelled) setMapsState({ id: selected.id, maps: next });
    }, 30);
    return () => {
      cancelled = true;
      window.clearTimeout(frame);
    };
  }, [selected]);

  useEffect(() => {
    let cancelled = false;
    const ids = TEXTURES.map((entry) => entry.id);
    let index = 0;
    const step = () => {
      if (cancelled || index >= ids.length) return;
      const entry = TEXTURES[index]!;
      index += 1;
      const url = textureThumbnail(entry);
      setThumbs((current) => (current[entry.id] ? current : { ...current, [entry.id]: url }));
      window.setTimeout(step, 20);
    };
    const frame = window.setTimeout(step, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(frame);
    };
  }, []);

  useEffect(() => {
    saveStudioSelection(`texture:${selected.id}`, {
      texture: selected.id,
      family: selected.family,
      geometry,
      repeat: settings.repeat,
      rotation: settings.rotation,
      scale: settings.scale,
      light: settings.light,
      kind: "procedural",
    });
  }, [selected, geometry, settings]);

  function select(next: TextureDefinition) {
    setTextureId(next.id);
    setActiveMap("base");
    const url = new URL(window.location.href);
    url.searchParams.set("texture", next.id);
    window.history.replaceState(null, "", url);
  }

  function patch<K extends keyof TextureSettings>(key: K, value: TextureSettings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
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

  function download(url: string, suffix: string) {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `devdocx-${selected.id}-${suffix}.png`;
    anchor.click();
  }

  const config = maps
    ? JSON.stringify(
        {
          format: "devdocx-texture",
          version: 1,
          texture: selected.id,
          family: selected.family,
          kind: "procedural",
          colours: selected.colors,
          roughness: selected.roughness,
          metallic: selected.metallic,
          maps: MAP_ORDER.filter((key) => maps[key]).map((key) => ({ name: key, width: maps.width, dataUrl: maps[key] })),
          settings,
        },
        null,
        2,
      )
    : "";
  const prompt = texturePrompt(selected, settings, locale);
  const filtered = family === "all" ? TEXTURES : TEXTURES.filter((entry) => entry.family === family);
  const mapUrl = maps?.[activeMap] ?? "";

  return (
    <div className="tx-studio">
      <section className="tx-panel tx-preview" aria-labelledby="tx-preview-title">
        <div className="tx-panel__head">
          <div>
            <h2 id="tx-preview-title" className="kicker">{copy.preview}</h2>
            <p className="tx-preview__name">{selected[locale]}</p>
          </div>
          <span className="tx-badge">{copy.distinction}</span>
        </div>
        {maps ? (
          <TextureViewport
            maps={maps}
            metallic={selected.metallic}
            roughness={selected.roughness}
            geometry={geometry}
            settings={settings}
            label={locale === "en" ? `${selected.en} applied to a 3D object` : `${selected.pt} aplicada a um objeto 3D`}
          />
        ) : (
          <div className="tx-viewport tx-viewport--loading" aria-live="polite">
            <span>{copy.loading}</span>
          </div>
        )}
        <div className="tx-object-controls">
          <span>{copy.geometry}</span>
          <div className="tx-segment" role="group" aria-label={copy.geometry}>
            {(["sphere", "plane", "box"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={geometry === value} onClick={() => setGeometry(value)}>
                {copy[value]}
              </button>
            ))}
          </div>
          <SavedButton itemRef={`texture:${selected.id}` as SavedRef} name={selected[locale]} compact />
        </div>

        <div className="tx-maps">
          <div className="tx-maps__head">
            <p className="kicker">{copy.maps}</p>
            <span className="tx-mono">{maps ? copy.mapsCount(MAP_ORDER.filter((key) => maps[key]).length) : "—"}</span>
          </div>
          <p className="tx-hint">{copy.mapHint}</p>
          <div className="tx-map-tabs" role="tablist" aria-label={copy.maps}>
            {MAP_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeMap === key}
                disabled={!maps?.[key]}
                onClick={() => setActiveMap(key)}
              >
                {copy[key]}
              </button>
            ))}
          </div>
          {mapUrl ? (
            <div className="tx-map-view">
              {/* eslint-disable-next-line @next/next/no-img-element -- data URL generated in the browser; the Next image optimizer cannot process it */}
              <img src={mapUrl} alt={`${selected[locale]} — ${copy[activeMap]}`} width={220} height={220} />
              <div className="tx-map-view__side">
                <strong>{copy[activeMap]}</strong>
                <span className="tx-mono">{maps?.width}×{maps?.width}px · PNG</span>
                <button type="button" className="tx-action" onClick={() => download(mapUrl, activeMap)}>
                  <Download size={12} /> {copy.downloadMap}
                </button>
              </div>
            </div>
          ) : (
            <p className="tx-hint">{copy.loading}</p>
          )}
        </div>
      </section>

      <aside className="tx-controls" aria-labelledby="tx-controls-title">
        <div className="tx-panel__head">
          <h2 id="tx-controls-title" className="kicker">{copy.settings}</h2>
          <span className="tx-mono">{selected.family}</span>
        </div>
        <div className="tx-controls__body">
          <label className="tx-field">
            <span className="tx-field__row">{copy.repeat} <output>{settings.repeat}×</output></span>
            <input type="range" min={1} max={8} step={1} value={settings.repeat} onChange={(event) => patch("repeat", Number(event.target.value))} />
          </label>
          <label className="tx-field">
            <span className="tx-field__row">{copy.rotation} <output>{Math.round(settings.rotation)}°</output></span>
            <input type="range" min={0} max={360} step={1} value={settings.rotation} onChange={(event) => patch("rotation", Number(event.target.value))} />
          </label>
          <label className="tx-field">
            <span className="tx-field__row">{copy.scale} <output>{settings.scale.toFixed(2)}</output></span>
            <input type="range" min={0.7} max={1.4} step={0.01} value={settings.scale} onChange={(event) => patch("scale", Number(event.target.value))} />
          </label>
          <label className="tx-field">
            <span className="tx-field__row">{copy.light} <output>{settings.light.toFixed(2)}</output></span>
            <input type="range" min={0.3} max={2} step={0.01} value={settings.light} onChange={(event) => patch("light", Number(event.target.value))} />
          </label>

          <div className="tx-actions">
            <button type="button" className="tx-action" onClick={() => copyText(config, "json")} disabled={!maps}>
              {copied === "json" ? <Check size={12} /> : <Copy size={12} />} {copied === "json" ? copy.copied : copy.copyJson}
            </button>
            <button type="button" className="tx-action" onClick={() => copyText(prompt, "prompt")} disabled={!maps}>
              {copied === "prompt" ? <Check size={12} /> : <Copy size={12} />} {copied === "prompt" ? copy.copied : copy.copyPrompt}
            </button>
            <button
              type="button"
              className="tx-action"
              disabled={!maps}
              onClick={() => {
                for (const key of MAP_ORDER) {
                  const url = maps?.[key];
                  if (url) download(url, key);
                }
              }}
            >
              <Download size={12} /> {copy.downloadAll}
            </button>
          </div>

          <div className="tx-source">
            <p>{copy.note}</p>
            <div>
              <a href="https://polyhaven.com/textures" target="_blank" rel="noreferrer noopener">Poly Haven · CC0 ↗</a>
              <a href="https://ambientcg.com/" target="_blank" rel="noreferrer noopener">ambientCG · CC0 ↗</a>
            </div>
          </div>
        </div>
      </aside>

      <section className="tx-panel tx-gallery" aria-labelledby="tx-gallery-title">
        <div className="tx-panel__head">
          <div>
            <h2 id="tx-gallery-title" className="kicker">{copy.gallery}</h2>
            <p className="tx-hint">{copy.galleryHint}</p>
          </div>
          <span className="tx-mono">{TEXTURES.length} {locale === "en" ? "surfaces" : "superfícies"}</span>
        </div>
        <div className="tx-filters">
          <button type="button" aria-pressed={family === "all"} onClick={() => setFamily("all")}>{copy.all}</button>
          {TEXTURE_FAMILIES.map((entry) => (
            <button key={entry.id} type="button" aria-pressed={family === entry.id} onClick={() => setFamily(entry.id)}>
              {entry[locale]}
            </button>
          ))}
        </div>
        <div className="tx-grid">
          {filtered.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`tx-card ${entry.id === selected.id ? "is-active" : ""}`}
              aria-pressed={entry.id === selected.id}
              onClick={() => select(entry)}
            >
              <span className="tx-card__thumb">
                {/* eslint-disable-next-line @next/next/no-img-element -- data URL generated in the browser; the Next image optimizer cannot process it */}
                {thumbs[entry.id] ? <img src={thumbs[entry.id]} alt="" width={150} height={150} loading="lazy" /> : <span aria-hidden="true" />}
              </span>
              <span className="tx-card__name">{entry[locale]}</span>
              <span className="tx-card__meta">{entry.family} · {copy.distinction.split(" · ")[0]}</span>
            </button>
          ))}
        </div>
        <p className="tx-note">{copy.note}</p>
      </section>
    </div>
  );
}
