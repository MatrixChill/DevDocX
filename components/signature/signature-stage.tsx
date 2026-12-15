// i18n-coverage: reviewed — every visible string is in the PT/EN COPY map or in the demo's bilingual data.
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clipboard,
  Copy,
  Download,
  Expand,
  Gauge,
  GitCompare,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Video,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePreferences } from "@/lib/preferences";
import { useSaved } from "@/lib/saved";
import { addToCollection, libraryRef } from "@/lib/saved";
import {
  IMPACT_COPY,
  clampSignature,
  deleteSignaturePreset,
  isParamVisible,
  paletteOption,
  readSignaturePresets,
  recordSignatureVisit,
  saveSignaturePreset,
  signatureConfig,
  signatureCss,
  signaturePresetFile,
  signaturePresetsFor,
  signaturePrompt,
  signatureSummary,
  type SignatureDemo,
  type SignatureParam,
  type SignaturePaletteParam,
  type SignatureSavedPreset,
  type SignatureValues,
} from "@/lib/signature-lab";
import { DemoView } from "@/components/signature/demo-view";
import { useRenderProfile } from "@/lib/use-render-profile";
import {
  RENDER_PROFILES,
  STAGE_SLOW_EVENT,
  renderProfileLabel,
  setRenderChoice,
  type RenderProfileId,
  type RenderReason,
} from "@/lib/graphics-quality";
import { canvasForStage, prepareStageCanvas } from "@/lib/stage-capture";
import {
  EXPORT_DURATIONS,
  EXPORT_SIZES,
  downloadBlob,
  downloadText,
  exportFileName,
  exportStagePng,
  formatBytes,
  recordStageCanvas,
  resolveExportSize,
  type ExportDuration,
  type ExportSizeId,
  type StageRecording,
} from "@/lib/export-stage";

const COPY = {
  pt: {
    stage: "Palco interactivo",
    parameters: "Parâmetros",
    presets: "Presets",
    prompt: "Prompt",
    compare: "Comparar A/B",
    closeCompare: "Fechar A/B",
    pinned: "A · referência",
    current: "B · atual",
    pause: "Pausar",
    play: "Reproduzir",
    reset: "Repor",
    fullscreen: "Ecrã inteiro",
    copyConfig: "Copiar configuração",
    copyPrompt: "Copiar prompt",
    copySnippet: "Copiar integração",
    savePreset: "Guardar preset",
    presetName: "Nome do preset",
    custom: "Teus presets",
    noCustom: "Ainda não guardaste um preset deste efeito.",
    apply: "Aplicar",
    delete: "Eliminar preset",
    addCollection: "Adicionar a uma coleção",
    chooseCollection: "Escolher coleção",
    noCollection: "Ainda não tens coleções.",
    createCollection: "Criar uma coleção",
    added: "Adicionado à coleção.",
    boardSaved: "Preset guardado e adicionado ao board.",
    saveToBoard: "Guardar preset no board",
    saved: "Preset guardado neste browser.",
    applied: "Preset aplicado.",
    resetDone: "Valores repostos.",
    copied: "Copiado.",
    copyFailed: "O browser não permitiu copiar.",
    compareOn: "A está fixado. Ajusta B para comparar.",
    compareOff: "Comparação fechada.",
    fullscreenFailed: "O ecrã inteiro não está disponível neste browser.",
    onlySupported: "Só aparecem controlos que esta demonstração lê. Cada alteração muda o palco imediatamente.",
    compareNote: "Enquanto comparas, existem dois contextos gráficos. Ao fechar A/B, o segundo é libertado.",
    references: "Referências e licenças",
    promptNote: "O prompt inclui apenas os parâmetros visíveis e os critérios que a demonstração realmente tem de cumprir.",
    openVideo: "Abrir no Video Playground",
    completePrompt: "Prompt completo",
    config: "Configuração JSON",
    generated: "Gerado a partir dos valores atuais.",
    source: "Técnica e fontes",
    related: "Efeitos relacionados",
    tier: { webgl: "WebGL", canvas: "Canvas 2D", css: "CSS + JS" },
    impacts: "custo gráfico",
    plain: "Em linguagem simples",
    goodFor: "Bom para",
    quality: "Qualidade do palco",
    qualityAuto: "Automática",
    qualityNote:
      "A qualidade não entra no preset nem no prompt: é uma decisão do equipamento. O perfil controla resolução, partículas, passos de raymarching e o teto de frames.",
    preferenceLabel: "Preferência de movimento",
    preference: { full: "Completo", balanced: "Equilibrado", reduced: "Reduzido", off: "Desativado" },
    preferenceEffect: {
      full: "usa o perfil detetado, sem limite adicional",
      balanced: "usa o perfil detetado, sem limite adicional",
      reduced: "limita o palco a Baixa e a uma composição estática",
      off: "não inicia animações",
    },
    slow: "O palco está a desenhar a {fps} fps. Baixa a qualidade para manteres os controlos responsivos.",
    slowAction: "Aplicar Baixa",
    detected: "Detetado",
    cores: "núcleos",
    memory: "GB de memória",
    memoryUnknown: "memória não exposta pelo browser",
    mobile: "dispositivo móvel ou tátil",
    desktop: "rato e ecrã grande",
    reasons: {
      software: "renderização por software",
      "reduced-motion": "movimento reduzido no sistema",
      "save-data": "economia de dados ligada",
      "few-cores": "poucos núcleos",
      "low-memory": "pouca memória",
      mobile: "ecrã tátil",
      capable: "equipamento capaz",
      "very-capable": "equipamento muito capaz",
      default: "perfil seguro por omissão",
    } as Record<RenderReason, string>,
    meter: "ritmo medido",
    meterFps: "fps",
    meterScale: "escala",
    export: "Exportar",
    exportNote:
      "PNG e WebM são reais e validados antes de descarregar. O vídeo é uma gravação em tempo real na resolução escolhida; não é um render determinístico. Demonstrações só com CSS não têm canvas para imagem ou vídeo.",
    size: "Resolução",
    duration: "Duração",
    exportPng: "PNG",
    exportWebm: "WebM",
    stopRecording: "Parar e validar",
    exportJson: "JSON",
    exportCss: "CSS",
    exportPrompt: "Prompt",
    exportPresets: "Presets",
    exporting: "A preparar o ficheiro…",
    recording: "A gravar em tempo real…",
    noCanvas: "Esta demonstração não tem canvas: exporta JSON, CSS ou o prompt.",
    noRecorder: "Este browser não permite gravar o canvas. Exporta PNG ou um dos formatos de texto.",
    pngFailed: "O PNG não foi validado. Nada foi descarregado.",
    recordFailed: "O WebM não foi validado. Nada foi descarregado.",
    durationUnknown: "duração em streaming",
    exact: "pixels re-renderizados",
    scaled: "composto a partir do palco",
    presetFile: "Descarregar presets",
  },
  en: {
    stage: "Interactive stage",
    parameters: "Parameters",
    presets: "Presets",
    prompt: "Prompt",
    compare: "Compare A/B",
    closeCompare: "Close A/B",
    pinned: "A · reference",
    current: "B · current",
    pause: "Pause",
    play: "Play",
    reset: "Reset",
    fullscreen: "Fullscreen",
    copyConfig: "Copy configuration",
    copyPrompt: "Copy prompt",
    copySnippet: "Copy integration",
    savePreset: "Save preset",
    presetName: "Preset name",
    custom: "Your presets",
    noCustom: "You have not saved a preset for this effect yet.",
    apply: "Apply",
    delete: "Delete preset",
    addCollection: "Add to a collection",
    chooseCollection: "Choose collection",
    noCollection: "You have no collections yet.",
    createCollection: "Create a collection",
    added: "Added to the collection.",
    boardSaved: "Preset saved and added to the board.",
    saveToBoard: "Save preset to board",
    saved: "Preset saved in this browser.",
    applied: "Preset applied.",
    resetDone: "Values reset.",
    copied: "Copied.",
    copyFailed: "The browser did not allow copying.",
    compareOn: "A is pinned. Adjust B to compare.",
    compareOff: "Comparison closed.",
    fullscreenFailed: "Fullscreen is not available in this browser.",
    onlySupported: "Only controls this demonstration reads are shown. Every change updates the stage immediately.",
    compareNote: "While comparing, two graphics contexts are open. Closing A/B releases the second one.",
    references: "References and licences",
    promptNote: "The prompt includes only the visible parameters and the criteria the demonstration actually has to meet.",
    openVideo: "Open in Video Playground",
    completePrompt: "Full prompt",
    config: "JSON configuration",
    generated: "Generated from the current values.",
    source: "Technique and sources",
    related: "Related effects",
    tier: { webgl: "WebGL", canvas: "Canvas 2D", css: "CSS + JS" },
    impacts: "graphics cost",
    plain: "In plain language",
    goodFor: "Good for",
    quality: "Stage quality",
    qualityAuto: "Automatic",
    qualityNote:
      "Quality is not part of the preset or the prompt: it belongs to the machine. The profile controls resolution, particle count, raymarching steps and the frame ceiling.",
    preferenceLabel: "Motion preference",
    preference: { full: "Full", balanced: "Balanced", reduced: "Reduced", off: "Off" },
    preferenceEffect: {
      full: "uses the detected profile, with no extra ceiling",
      balanced: "uses the detected profile, with no extra ceiling",
      reduced: "caps the stage at Low and a static composition",
      off: "starts no animations",
    },
    slow: "The stage is drawing at {fps} fps. Lower the quality to keep the controls responsive.",
    slowAction: "Apply Low",
    detected: "Detected",
    cores: "cores",
    memory: "GB of memory",
    memoryUnknown: "memory not exposed by the browser",
    mobile: "mobile or touch device",
    desktop: "pointer and large screen",
    reasons: {
      software: "software rendering",
      "reduced-motion": "system reduced motion",
      "save-data": "data saver on",
      "few-cores": "few cores",
      "low-memory": "low memory",
      mobile: "touch screen",
      capable: "capable machine",
      "very-capable": "very capable machine",
      default: "safe default profile",
    } as Record<RenderReason, string>,
    meter: "measured cadence",
    meterFps: "fps",
    meterScale: "scale",
    export: "Export",
    exportNote:
      "PNG and WebM are real and validated before download. Video is a real-time recording at the chosen resolution, not a deterministic render. CSS-only demonstrations have no canvas for image or video.",
    size: "Resolution",
    duration: "Duration",
    exportPng: "PNG",
    exportWebm: "WebM",
    stopRecording: "Stop and validate",
    exportJson: "JSON",
    exportCss: "CSS",
    exportPrompt: "Prompt",
    exportPresets: "Presets",
    exporting: "Preparing the file…",
    recording: "Recording in real time…",
    noCanvas: "This demonstration has no canvas: export JSON, CSS or the prompt.",
    noRecorder: "This browser cannot record the canvas. Export a PNG or a text format.",
    pngFailed: "The PNG was not validated. Nothing was downloaded.",
    recordFailed: "The WebM was not validated. Nothing was downloaded.",
    durationUnknown: "streaming duration",
    exact: "pixels re-rendered",
    scaled: "composed from the stage",
    presetFile: "Download presets",
  },
} as const;

function ParamControl({
  param,
  values,
  locale,
  onChange,
}: {
  param: SignatureParam;
  values: SignatureValues;
  locale: "pt" | "en";
  onChange: (key: string, value: string | number) => void;
}) {
  if (param.kind === "palette") {
    const selected = String(values[param.key] ?? "");
    return (
      <div className="sig-control sig-control--palette">
        <span className="sig-control__label">{param[locale]}</span>
        <div className="sig-swatches" role="group" aria-label={param[locale]}>
          {param.options.map((option) => (
            <button
              key={option.id}
              type="button"
              className={selected === option.id ? "is-active" : ""}
              aria-pressed={selected === option.id}
              onClick={() => onChange(param.key, option.id)}
              title={option[locale]}
            >
              <span className="sig-swatches__chips" aria-hidden="true">
                <i style={{ background: option.colors[0] }} />
                <i style={{ background: option.colors[1] }} />
                <i style={{ background: option.colors[2] }} />
              </span>
              <span>{option[locale]}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (param.kind === "select") {
    return (
      <label className="sig-control">
        <span className="sig-control__label">{param[locale]}</span>
        <select value={String(values[param.key] ?? "")} onChange={(event) => onChange(param.key, event.target.value)}>
          {param.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option[locale]}
            </option>
          ))}
        </select>
      </label>
    );
  }
  if (param.kind === "text") {
    return (
      <label className="sig-control">
        <span className="sig-control__label">{param[locale]}</span>
        <input
          type="text"
          maxLength={param.maxLength}
          value={String(values[param.key] ?? "")}
          placeholder={locale === "en" ? param.placeholderEn : param.placeholderPt}
          onChange={(event) => onChange(param.key, event.target.value.slice(0, param.maxLength))}
        />
      </label>
    );
  }
  const value = Number(values[param.key] ?? param.min);
  return (
    <label className="sig-control sig-control--range">
      <span className="sig-control__label">{param[locale]}</span>
      <input
        type="range"
        min={param.min}
        max={param.max}
        step={param.step}
        value={value}
        aria-valuetext={`${value}${param.unit ?? ""}`}
        onChange={(event) => onChange(param.key, Number(event.target.value))}
      />
      <output>
        {value}
        {param.unit ?? ""}
      </output>
    </label>
  );
}

export function SignatureStage({ demo }: { demo: SignatureDemo }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const { collections } = useSaved();
  const { preferences } = usePreferences();
  const render = useRenderProfile();
  const [slow, setSlow] = useState<{ profile: RenderProfileId; fps: number } | null>(null);
  const [values, setValues] = useState<SignatureValues>(() => clampSignature(demo, demo.defaults));
  const [compare, setCompare] = useState<SignatureValues | null>(null);
  const [playing, setPlaying] = useState(true);
  const [presets, setPresets] = useState<SignatureSavedPreset[]>([]);
  const [presetName, setPresetName] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [exportSize, setExportSize] = useState<ExportSizeId>("stage");
  const [exportDuration, setExportDuration] = useState<string>("5s");
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  const recordingRef = useRef<StageRecording | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setPresets(readSignaturePresets());
      recordSignatureVisit(demo.id);
    });
    return () => cancelAnimationFrame(frame);
  }, [demo.id]);

  // The stage reports sustained slowness instead of switching levels on its
  // own. The visitor sees the measured number and applies a lower profile with
  // one action; a manual choice is respected until it is changed again.
  useEffect(() => {
    const onSlow = (event: Event) => {
      const detail = (event as CustomEvent<{ profile: RenderProfileId; fps: number }>).detail;
      if (detail && detail.profile !== "low") setSlow(detail);
    };
    window.addEventListener(STAGE_SLOW_EVENT, onSlow);
    return () => window.removeEventListener(STAGE_SLOW_EVENT, onSlow);
  }, []);

  const activeCanvas = () =>
    stageRef.current?.querySelector<HTMLCanvasElement>(".sig__pane--b canvas") ?? canvasForStage(stageRef.current);

  // One sampler for every tier: it measures the stage's real cadence and the
  // backing-store scale, so the interface reports what happened rather than
  // what the profile was asked to do. It writes to a DOM node instead of React
  // state, so the controls do not re-render once per second.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let start = performance.now();
    const loop = (now: number) => {
      if (now - start >= 900) {
        const canvas = activeCanvas();
        const rect = canvas?.getBoundingClientRect();
        // The stage publishes the frames it actually painted; rAF keeps ticking
        // at 60 even when a shader is capped at 12. Never report the latter.
        const measured = canvas ? Number(canvas.dataset.stageFps) : Number.NaN;
        const fps = Number.isFinite(measured) && measured > 0 ? measured : null;
        const scale = canvas && rect && rect.width > 0 ? canvas.width / rect.width : 1;
        if (meterRef.current) {
          meterRef.current.textContent = `${fps === null ? "—" : fps} ${copy.meterFps} · ${copy.meterScale} ${scale.toFixed(2)}×${
            canvas ? ` · ${canvas.width}×${canvas.height}` : ""
          }`;
        }
        start = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // copy is derived from the locale and is stable between renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, demo.id, locale]);

  useEffect(() => {
    return () => {
      recordingRef.current?.stop();
      recordingRef.current = null;
    };
  }, []);

  const activeCollectionId = collectionId || collections[0]?.id || "";
  const palette = paletteOption(demo, values.palette);
  const colors = palette.colors;
  const comparePalette = compare ? paletteOption(demo, compare.palette) : null;
  const compareColors = comparePalette?.colors;
  const custom = signaturePresetsFor(presets, demo.id);
  const visibleParams = demo.params.filter((param) => isParamVisible(param, values));
  const summary = signatureSummary(demo, values, locale);
  const prompt = signaturePrompt({ demo, values, locale });
  const config = signatureConfig(demo, values);
  const css = signatureCss(demo, values, locale);
  const impact = IMPACT_COPY[demo.impact];
  const usage = [
    "// DevDocX Signature Lab — reference configuration",
    `// Technique: ${locale === "en" ? demo.techniqueEn : demo.techniquePt}`,
    "// Stage quality is independent from these values: read the render profile at runtime.",
    "// One graphics context per instance. Release it on unmount, pause off-screen,",
    "// and keep prefers-reduced-motion honest with a static frame.",
    `const demo = ${JSON.stringify(demo.id)};`,
    `const values = ${JSON.stringify(clampSignature(demo, values), null, 2)};`,
  ].join("\n");

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2400);
  };

  const update = (key: string, value: string | number) => {
    setValues((current) => clampSignature(demo, { ...current, [key]: value }));
  };

  const copyText = async (text: string, key: string, message = copy.copied) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      flash(message);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      flash(copy.copyFailed);
    }
  };

  const reset = () => {
    setValues(clampSignature(demo, demo.defaults));
    setCompare(null);
    setPlaying(true);
    flash(copy.resetDone);
  };

  const fullscreen = async () => {
    try {
      await stageRef.current?.requestFullscreen();
    } catch {
      flash(copy.fullscreenFailed);
    }
  };

  const saveCurrentPreset = () => {
    const name = presetName.trim() || `${locale === "en" ? demo.nameEn : demo.namePt} · ${palette[locale]}`;
    setPresets(saveSignaturePreset({ demo, name, values }));
    setPresetName("");
    flash(copy.saved);
  };

  const addToBoard = () => {
    if (!activeCollectionId) return;
    addToCollection(activeCollectionId, libraryRef(demo.libraryItemId));
    flash(copy.added);
  };

  // One action that cannot lose the parameters: the preset is written to
  // storage first, then the library item joins the board. The board reads the
  // saved preset verbatim, so the exact values travel with it.
  const savePresetToBoard = () => {
    if (!activeCollectionId) return;
    const name = presetName.trim() || `${locale === "en" ? demo.nameEn : demo.namePt} · ${palette[locale]}`;
    setPresets(saveSignaturePreset({ demo, name, values }));
    setPresetName("");
    addToCollection(activeCollectionId, libraryRef(demo.libraryItemId));
    flash(copy.boardSaved);
  };

  const exportPng = async () => {
    const canvas = activeCanvas();
    if (!canvas) {
      setExportStatus(copy.noCanvas);
      return;
    }
    setExportStatus(copy.exporting);
    // A gated stage has not compiled its shader yet; copying the poster-sized
    // canvas here produced a dark frame that the validator correctly rejected.
    const ready = await prepareStageCanvas(canvas);
    if (!ready) {
      setExportStatus(copy.pngFailed);
      return;
    }
    const target = resolveExportSize(exportSize, canvas.width || 1280, canvas.height || 720);
    const result = await exportStagePng(canvas, target);
    if (!result) {
      setExportStatus(copy.pngFailed);
      return;
    }
    downloadBlob(result.blob, exportFileName(demo.id, exportSize, "png"));
    setExportStatus(
      `${result.width}×${result.height} · ${formatBytes(result.bytes)} · ${result.exact ? copy.exact : copy.scaled}`,
    );
  };

  const stopRecording = () => {
    recordingRef.current?.stop();
  };

  const startRecording = async () => {
    const canvas = activeCanvas();
    if (!canvas) {
      setExportStatus(copy.noCanvas);
      return;
    }
    // A deferred stage has not compiled yet; recording an empty canvas would
    // produce a file the validator rejects. Become ready first, then record.
    setExportStatus(copy.exporting);
    const ready = await prepareStageCanvas(canvas);
    if (!ready) {
      setExportStatus(copy.recordFailed);
      return;
    }
    const target = resolveExportSize(exportSize, canvas.width || 1280, canvas.height || 720);
    const duration: ExportDuration = EXPORT_DURATIONS.find((entry) => entry.id === exportDuration) ?? EXPORT_DURATIONS[1]!;
    const handle = recordStageCanvas(canvas, {
      width: target.width,
      height: target.height,
      fps: 30,
      durationMs: duration.ms,
    });
    if (!handle) {
      setExportStatus(copy.noRecorder);
      return;
    }
    setPlaying(true);
    recordingRef.current = handle;
    setRecording(true);
    setExportStatus(copy.recording);
    void handle.done.then((result) => {
      recordingRef.current = null;
      setRecording(false);
      if (!result) {
        setExportStatus(copy.recordFailed);
        return;
      }
      downloadBlob(result.blob, exportFileName(demo.id, exportSize, "webm"));
      const seconds = result.metadata.durationKnown
        ? `${result.metadata.duration.toFixed(1)} s`
        : copy.durationUnknown;
      setExportStatus(`${result.metadata.width}×${result.metadata.height} · ${seconds} · ${formatBytes(result.bytes)}`);
    });
  };

  return (
    <div className="sig" data-demo={demo.id}>
      <div className="sig__head">
        <div>
          <p className="sig__kicker">
            {demo.familyPt && (locale === "en" ? demo.familyEn : demo.familyPt)} · {copy.tier[demo.tier]}
          </p>
          <h2 className="sig__title">{locale === "en" ? demo.nameEn : demo.namePt}</h2>
          <p className="sig__tagline">{locale === "en" ? demo.taglineEn : demo.taglinePt}</p>
        </div>
        <div className="sig__tags">
          {demo.tags.slice(0, 4).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>

      <div className="sig__stage-wrap">
        <div ref={stageRef} className="sig__stage" data-compare={Boolean(compare)} aria-label={copy.stage}>
          {compare && compareColors && (
            <div className="sig__pane sig__pane--a">
              <span className="sig__pane-tag">{copy.pinned}</span>
              <DemoView
                id={demo.id}
                values={compare}
                colors={compareColors}
                playing={playing}
                locale={locale}
                label={`${locale === "en" ? demo.nameEn : demo.namePt} A`}
              />
            </div>
          )}
          <div className="sig__pane sig__pane--b">
            {compare && <span className="sig__pane-tag">{copy.current}</span>}
            <DemoView
              id={demo.id}
              values={values}
              colors={colors}
              playing={playing}
              locale={locale}
              label={`${locale === "en" ? demo.nameEn : demo.namePt} B`}
            />
          </div>
          <div className="sig__stage-bar">
            <span className="sig__dot" style={{ background: colors[0] }} aria-hidden="true" />
            <span className="sig__stage-name">{locale === "en" ? demo.nameEn : demo.namePt}</span>
            <span className="sig__stage-summary">{summary}</span>
            <span className="sig__meter" title={copy.meter}>
              <Gauge size={11} aria-hidden="true" />
              <span ref={meterRef}>{copy.meter}</span>
            </span>
          </div>
        </div>

        <div className="sig__transport" role="toolbar" aria-label={copy.stage}>
          <button type="button" onClick={() => setPlaying((value) => !value)} aria-pressed={!playing}>
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? copy.pause : copy.play}
          </button>
          <button type="button" onClick={reset}>
            <RotateCcw size={14} /> {copy.reset}
          </button>
          <button type="button" onClick={fullscreen}>
            <Expand size={14} /> {copy.fullscreen}
          </button>
          <button
            type="button"
            aria-pressed={Boolean(compare)}
            onClick={() => {
              if (compare) {
                setCompare(null);
                flash(copy.compareOff);
              } else {
                setCompare({ ...values });
                flash(copy.compareOn);
              }
            }}
          >
            <GitCompare size={14} /> {compare ? copy.closeCompare : copy.compare}
          </button>
          <button type="button" onClick={() => copyText(config, "config")}>
            {copied === "config" ? <Check size={14} /> : <Clipboard size={14} />} {copy.copyConfig}
          </button>
          <button type="button" onClick={() => copyText(usage, "snippet")}>
            {copied === "snippet" ? <Check size={14} /> : <Copy size={14} />} {copy.copySnippet}
          </button>
          <span className="sig__notice" role="status" aria-live="polite">
            {notice}
          </span>
        </div>
        {compare && <p className="sig__compare-note">{copy.compareNote}</p>}
      </div>

      <div className="sig__plain">
        <p className="sig__plain-label">
          <Lightbulb size={13} aria-hidden="true" /> {copy.plain}
        </p>
        <p className="sig__plain-text">{locale === "en" ? demo.plainEn : demo.plainPt}</p>
        <div className="sig__plain-meta">
          <div>
            <span className="sig__side-label">{copy.goodFor}</span>
            <ul className="sig__uses">
              {(locale === "en" ? demo.useCasesEn : demo.useCasesPt).map((use) => (
                <li key={use}>{use}</li>
              ))}
            </ul>
          </div>
          <div className="sig__impact" data-impact={demo.impact}>
            <span className="sig__side-label">{copy.impacts}</span>
            <strong>{impact[locale]}</strong>
            <p>{locale === "en" ? demo.impactEn : demo.impactPt}</p>
          </div>
        </div>
      </div>

      <div className="sig__body">
        <section className="sig__panel" aria-labelledby="sig-params">
          <h3 id="sig-params" className="sig__panel-title">
            <SlidersHorizontal size={13} /> {copy.parameters}
          </h3>
          <div className="sig__quality">
            <div className="sig__quality-head">
              <span className="sig__side-label">
                <Gauge size={11} /> {copy.quality}
              </span>
              <span className="sig__quality-current">
                {render.ready ? renderProfileLabel(render.profile, locale) : "—"}
              </span>
            </div>
            <div className="sig__quality-row" role="group" aria-label={copy.quality}>
              <button
                type="button"
                aria-pressed={render.choice === "auto"}
                onClick={() => setRenderChoice("auto")}
              >
                {copy.qualityAuto}
                {render.ready ? ` · ${renderProfileLabel(render.profile, locale)}` : ""}
              </button>
              {RENDER_PROFILES.map((profile) => (
                <button
                  key={profile}
                  type="button"
                  aria-pressed={render.choice === profile}
                  onClick={() => setRenderChoice(profile)}
                >
                  {renderProfileLabel(profile, locale)}
                </button>
              ))}
            </div>
            <p className="sig__quality-detected">
              {copy.detected}: {render.signals.cores} {copy.cores} ·{" "}
              {render.signals.memory !== null ? `${render.signals.memory} ${copy.memory}` : copy.memoryUnknown} ·{" "}
              {render.signals.mobile || render.signals.coarse ? copy.mobile : copy.desktop} ·{" "}
              {render.reasons.map((reason) => copy.reasons[reason]).join(", ")}
            </p>
            <p className="sig__quality-preference">
              {copy.preferenceLabel}: <strong>{copy.preference[preferences.quality]}</strong> —{" "}
              {copy.preferenceEffect[preferences.quality]}
            </p>
            <p className="sig__hint">{copy.qualityNote}</p>
            {slow && (
              <div className="sig__quality-slow" role="status">
                <p>{copy.slow.replace("{fps}", String(slow.fps))}</p>
                <button
                  type="button"
                  onClick={() => {
                    setRenderChoice("low");
                    setSlow(null);
                  }}
                >
                  {copy.slowAction}
                </button>
              </div>
            )}
          </div>
          <div className="sig__controls">
            {visibleParams.map((param) => (
              <ParamControl key={param.key} param={param} values={values} locale={locale} onChange={update} />
            ))}
          </div>
          <p className="sig__hint">{copy.onlySupported}</p>
          <p className="sr-only" aria-live="polite">
            {summary}
          </p>
        </section>

        <aside className="sig__side">
          <section aria-labelledby="sig-presets">
            <h3 id="sig-presets" className="sig__panel-title">
              <Save size={13} /> {copy.presets}
            </h3>
            <div className="sig__preset-grid">
              {demo.presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="sig__preset"
                  onClick={() => {
                    setValues(clampSignature(demo, preset.values));
                    setCompare(null);
                    setPlaying(true);
                    flash(copy.applied);
                  }}
                >
                  <strong>{locale === "en" ? preset.en : preset.pt}</strong>
                  <span>{paletteOption(demo, preset.values.palette)[locale]}</span>
                </button>
              ))}
            </div>
            {custom.length > 0 && (
              <>
                <p className="sig__side-label">{copy.custom}</p>
                <ul className="sig__custom">
                  {custom.map((preset) => (
                    <li key={preset.id}>
                      <button
                        type="button"
                        className="sig__custom-apply"
                        onClick={() => {
                          setValues(clampSignature(demo, preset.values));
                          setCompare(null);
                          flash(copy.applied);
                        }}
                      >
                        <strong>{preset.name}</strong>
                        <span>{signatureSummary(demo, preset.values, locale)}</span>
                      </button>
                      <button
                        type="button"
                        className="sig__custom-delete"
                        onClick={() => setPresets(deleteSignaturePreset(preset.id))}
                        aria-label={`${copy.delete}: ${preset.name}`}
                        title={copy.delete}
                      >
                        <Trash2 size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="sig__save-row">
              <input
                value={presetName}
                onChange={(event) => setPresetName(event.target.value)}
                placeholder={copy.presetName}
                aria-label={copy.presetName}
                maxLength={80}
              />
              <button type="button" onClick={saveCurrentPreset}>
                <Save size={13} /> {copy.savePreset}
              </button>
            </div>
            {custom.length === 0 && <p className="sig__hint">{copy.noCustom}</p>}
            <button
              type="button"
              className="sig__text-action"
              onClick={() =>
                downloadText(
                  signaturePresetFile(demo, presets),
                  exportFileName(demo.id, "presets", "json"),
                  "application/json",
                )
              }
            >
              <Download size={13} /> {copy.presetFile}
            </button>
          </section>

          <section aria-labelledby="sig-collection">
            <h3 id="sig-collection" className="sig__panel-title">
              <Sparkles size={13} /> {copy.addCollection}
            </h3>
            {collections.length === 0 ? (
              <p className="sig__hint">
                {copy.noCollection}{" "}
                <Link href="/favorites">{copy.createCollection}</Link>
              </p>
            ) : (
              <div className="sig__collection-row">
                <label className="sr-only" htmlFor="sig-collection-select">
                  {copy.chooseCollection}
                </label>
                <select id="sig-collection-select" value={activeCollectionId} onChange={(event) => setCollectionId(event.target.value)}>
                  {collections.map((collection) => (
                    <option key={collection.id} value={collection.id}>
                      {collection.name}
                    </option>
                  ))}
                </select>
                <button type="button" onClick={addToBoard}>
                  {copy.addCollection}
                </button>
                <button type="button" onClick={savePresetToBoard}>
                  <Save size={12} /> {copy.saveToBoard}
                </button>
              </div>
            )}
          </section>

          <section aria-labelledby="sig-export">
            <h3 id="sig-export" className="sig__panel-title">
              <Download size={13} /> {copy.export}
            </h3>
            <p className="sig__hint">{copy.exportNote}</p>
            <div className="sig__export-grid">
              <label className="sig-control">
                <span className="sig-control__label">{copy.size}</span>
                <select value={exportSize} onChange={(event) => setExportSize(event.target.value as ExportSizeId)}>
                  {EXPORT_SIZES.map((size) => (
                    <option key={size.id} value={size.id}>
                      {size.label} · {size.hint}
                    </option>
                  ))}
                </select>
              </label>
              <label className="sig-control">
                <span className="sig-control__label">{copy.duration}</span>
                <select value={exportDuration} onChange={(event) => setExportDuration(event.target.value)}>
                  {EXPORT_DURATIONS.map((duration) => (
                    <option key={duration.id} value={duration.id}>
                      {duration[locale]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="sig__export-actions">
              <button type="button" onClick={() => void exportPng()}>
                <Download size={13} /> {copy.exportPng}
              </button>
              <button type="button" onClick={recording ? stopRecording : () => void startRecording()} aria-pressed={recording}>
                {recording ? <Pause size={13} /> : <Video size={13} />}
                {recording ? copy.stopRecording : copy.exportWebm}
              </button>
              <button
                type="button"
                onClick={() => downloadText(config, exportFileName(demo.id, "config", "json"), "application/json")}
              >
                {copy.exportJson}
              </button>
              <button type="button" onClick={() => downloadText(css, exportFileName(demo.id, "tokens", "css"), "text/css")}>
                {copy.exportCss}
              </button>
              <button
                type="button"
                onClick={() => downloadText(prompt, exportFileName(demo.id, "prompt", "md"), "text/markdown")}
              >
                {copy.exportPrompt}
              </button>
            </div>
            <p className="sig__export-status" role="status" aria-live="polite">
              {exportStatus}
            </p>
          </section>

          <section aria-labelledby="sig-prompt">
            <h3 id="sig-prompt" className="sig__panel-title">
              <Clipboard size={13} /> {copy.prompt}
            </h3>
            <p className="sig__hint">{copy.promptNote}</p>
            <details className="sig__details">
              <summary>{copy.completePrompt}</summary>
              <pre>{prompt}</pre>
            </details>
            <button type="button" className="sig__copy-prompt" onClick={() => copyText(prompt, "prompt", copy.copied)}>
              {copied === "prompt" ? <Check size={13} /> : <Copy size={13} />} {copy.copyPrompt}
            </button>
            <details className="sig__details">
              <summary>{copy.config}</summary>
              <pre>{config}</pre>
            </details>
            <p className="sig__hint">{copy.generated}</p>
          </section>

          <section aria-labelledby="sig-source">
            <h3 id="sig-source" className="sig__panel-title">
              <ArrowUpRight size={13} /> {copy.source}
            </h3>
            <p className="sig__hint">{locale === "en" ? demo.techniqueEn : demo.techniquePt}</p>
            <div className="sig__source-links">
              {demo.componentIds.map((id) => (
                <Link key={id} href={`/design/components/${id}`}>
                  {id}
                </Link>
              ))}
            </div>
            {demo.id === "cinematic-motion" && (
              <Link href="/video" className="sig__video-link">
                {copy.openVideo} <ArrowUpRight size={12} />
              </Link>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
