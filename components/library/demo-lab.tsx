"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clipboard,
  Copy,
  Expand,
  FolderPlus,
  GitCompare,
  Pause,
  Play,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Demo } from "@/components/design/component-demo";
import type { LibraryItem } from "@/lib/library";
import { DEMO_PALETTES, nameFor, paletteForItem } from "@/lib/library";
import { useI18n } from "@/lib/i18n";
import {
  DEFAULT_LAB_VALUES,
  LAB_RANGES,
  deletePreset,
  duplicatePreset,
  labControls,
  labCss,
  labPrompt,
  labStyle,
  labSummary,
  paletteFor,
  paletteName,
  presetsFor,
  readPresets,
  savePreset,
  supportsTransport,
  type DemoLabControl,
  type DemoLabValues,
  type DemoPreset,
} from "@/lib/demo-lab";
import { addItem, commitWorkspace, createProject, getWorkspaceSnapshot } from "@/lib/workspace";
import { signatureForDemo } from "@/lib/signature-lab";

type PanelTab = "params" | "presets" | "prompt";

const CONTROL_LABEL: Record<DemoLabControl, { pt: string; en: string }> = {
  palette: { pt: "Paleta", en: "Palette" },
  speed: { pt: "Velocidade", en: "Speed" },
  glow: { pt: "Intensidade", en: "Intensity" },
  blur: { pt: "Desfoque", en: "Blur" },
  scale: { pt: "Escala", en: "Scale" },
};

/**
 * The item page as a real laboratory: every control writes a CSS variable that
 * the demonstration reads, and the same values feed the snippet, the saved
 * preset and the generated prompt.
 */
export function DemoLab({ item }: { item: LibraryItem }) {
  const { locale, t } = useI18n();
  const demo = item.demo;
  const [values, setValues] = useState<DemoLabValues>(() => ({
    ...DEFAULT_LAB_VALUES,
    palette: paletteForItem(item.id),
  }));
  const [playing, setPlaying] = useState(true);
  const [compareValues, setCompareValues] = useState<DemoLabValues | null>(null);
  const [tab, setTab] = useState<PanelTab>("params");
  const [presets, setPresets] = useState<DemoPreset[]>([]);
  const [presetName, setPresetName] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setPresets(readPresets()));
    return () => cancelAnimationFrame(frame);
  }, []);

  const controls = useMemo(() => (demo ? labControls(demo) : []), [demo]);
  const signature = demo ? signatureForDemo(demo) : undefined;
  const itemPresets = presetsFor(presets, item.id);
  const css = demo ? labCss(demo, values) : "";
  const prompt = demo
    ? labPrompt({ kind: demo, name: nameFor(item, locale), values, locale, sourceUrl: item.sourceUrl })
    : "";

  if (!demo) return null;
  const kind = demo;

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2200);
  }

  async function copy(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  function setControl(control: DemoLabControl, raw: number) {
    setValues((current) => ({ ...current, [control]: raw }));
  }

  function reset() {
    setValues({ ...DEFAULT_LAB_VALUES, palette: paletteForItem(item.id) });
    setCompareValues(null);
    setPlaying(true);
    flash(locale === "en" ? "Values reset." : "Valores repostos.");
  }

  async function fullscreen() {
    try {
      await stageRef.current?.requestFullscreen();
    } catch {
      flash(locale === "en" ? "Fullscreen is not available in this browser." : "O ecrã inteiro não está disponível neste browser.");
    }
  }

  function persistPreset() {
    const name = presetName.trim() || `${nameFor(item, locale)} · ${paletteName(values.palette, locale)}`;
    setPresets(savePreset({ itemId: item.id, demo: kind, name, values }));
    setPresetName("");
    flash(locale === "en" ? "Preset saved in this browser." : "Preset guardado neste browser.");
  }

  function addToWorkspace() {
    let state = getWorkspaceSnapshot();
    let project = state.projects[0];
    if (!project) {
      state = createProject(state, {
        name: locale === "en" ? "Library experiments" : "Experiências da biblioteca",
        summary: locale === "en" ? "Effects and components gathered from the library." : "Efeitos e componentes reunidos a partir da biblioteca.",
      });
      project = state.projects[0]!;
    }
    state = addItem(state, project.id, {
      kind: item.kind === "effect" ? "effect" : "library",
      title: `${nameFor(item, locale)} — ${paletteName(values.palette, locale)}`,
      slug: item.id,
      url: item.href,
      note: `${labSummary(kind, values, locale)}\n\n${css}`,
    });
    commitWorkspace(state);
    flash(locale === "en" ? `Added to “${project.name}”.` : `Adicionado a «${project.name}».`);
  }

  const palette = DEMO_PALETTES.find((entry) => entry.id === values.palette) ?? DEMO_PALETTES[0]!;

  return (
    <div className="demo-lab" data-demo-kind={kind}>
      <div className="demo-lab__stage-wrap">
        <div className="demo-lab__stages" data-compare={Boolean(compareValues)}>
          {compareValues && (
            <div className="demo-lab__stage ddx-stage demo-lab__stage--snapshot" data-palette={compareValues.palette} data-playing={playing} style={labStyle(kind, compareValues)}>
              <span className="demo-lab__stage-tag">A · {locale === "en" ? "reference" : "referência"}</span>
              <div className="demo-lab__preview">
                <Demo kind={kind} />
              </div>
              <div className="demo-lab__stage-bar">
                <span className="demo-lab__palette-dot" style={{ background: paletteFor(compareValues.palette).accent }} aria-hidden="true" />
                <span className="demo-lab__stage-name">{nameFor(item, locale)}</span>
                <span className="demo-lab__stage-summary">{labSummary(kind, compareValues, locale)}</span>
              </div>
            </div>
          )}
          <div ref={stageRef} className="demo-lab__stage ddx-stage" data-palette={values.palette} data-playing={playing} style={labStyle(kind, values)}>
            {compareValues && <span className="demo-lab__stage-tag">B · {locale === "en" ? "current" : "atual"}</span>}
            <div className="demo-lab__preview">
              <Demo kind={kind} />
            </div>
            <div className="demo-lab__stage-bar">
              <span className="demo-lab__palette-dot" style={{ background: palette.accent }} aria-hidden="true" />
              <span className="demo-lab__stage-name">{nameFor(item, locale)}</span>
              <span className="demo-lab__stage-summary">{labSummary(kind, values, locale)}</span>
            </div>
          </div>
        </div>

        <div className="demo-lab__transport">
          {supportsTransport(kind) && (
            <button type="button" onClick={() => setPlaying((value) => !value)} className="demo-lab__icon" aria-pressed={!playing}>
              {playing ? <Pause size={14} /> : <Play size={14} />}
              <span>{playing ? (locale === "en" ? "Pause" : "Pausar") : locale === "en" ? "Play" : "Reproduzir"}</span>
            </button>
          )}
          <button type="button" onClick={reset} className="demo-lab__icon">
            <RotateCcw size={14} />
            <span>{locale === "en" ? "Reset" : "Repor"}</span>
          </button>
          <button type="button" onClick={fullscreen} className="demo-lab__icon">
            <Expand size={14} />
            <span>{locale === "en" ? "Fullscreen" : "Ecrã inteiro"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (compareValues) {
                setCompareValues(null);
                flash(locale === "en" ? "Comparison closed." : "Comparação fechada.");
              } else {
                setCompareValues(values);
                flash(locale === "en" ? "A is pinned. Adjust B to compare." : "A fixado. Ajusta B para comparar.");
              }
            }}
            className="demo-lab__icon"
            aria-pressed={Boolean(compareValues)}
          >
            <GitCompare size={14} />
            <span>{compareValues ? (locale === "en" ? "Close A/B" : "Fechar A/B") : locale === "en" ? "Compare A/B" : "Comparar A/B"}</span>
          </button>
          <button type="button" onClick={() => copy(css, "css")} className="demo-lab__icon">
            {copied === "css" ? <Check size={14} /> : <Copy size={14} />}
            <span>{locale === "en" ? "Copy CSS" : "Copiar CSS"}</span>
          </button>
          <button type="button" onClick={() => copy(JSON.stringify({ demo: kind, ...values }, null, 2), "json")} className="demo-lab__icon">
            {copied === "json" ? <Check size={14} /> : <Clipboard size={14} />}
            <span>{locale === "en" ? "Copy parameters" : "Copiar parâmetros"}</span>
          </button>
          <button type="button" onClick={addToWorkspace} className="demo-lab__icon">
            <FolderPlus size={14} />
            <span>{locale === "en" ? "Add to Workspace" : "Adicionar ao Workspace"}</span>
          </button>
          {notice && <span className="demo-lab__notice" role="status">{notice}</span>}
        </div>
      </div>

      <div
        className="demo-lab__panel"
        tabIndex={0}
        role="region"
        aria-label={locale === "en" ? "Laboratory parameters" : "Parâmetros do laboratório"}
      >
        <div className="demo-lab__tabs" role="tablist" aria-label={locale === "en" ? "Laboratory panels" : "Painéis do laboratório"}>
          {(["params", "presets", "prompt"] as PanelTab[]).map((entry) => (
            <button
              key={entry}
              type="button"
              role="tab"
              aria-selected={tab === entry}
              className={tab === entry ? "is-active" : ""}
              onClick={() => setTab(entry)}
            >
              {entry === "params"
                ? locale === "en" ? "Parameters" : "Parâmetros"
                : entry === "presets"
                  ? locale === "en" ? "Presets" : "Presets"
                  : locale === "en" ? "Prompt" : "Prompt"}
            </button>
          ))}
        </div>

        <section className="demo-lab__section" data-tab="params" data-active={tab === "params"}>
          <h2 className="demo-lab__title">
            <SlidersHorizontal size={13} /> {locale === "en" ? "Parameters" : "Parâmetros"}
          </h2>
          <div className="demo-lab__palettes" role="group" aria-label={CONTROL_LABEL.palette[locale]}>
            {DEMO_PALETTES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={values.palette === entry.id ? "is-active" : ""}
                aria-pressed={values.palette === entry.id}
                onClick={() => setValues((current) => ({ ...current, palette: entry.id }))}
                title={locale === "en" ? entry.en : entry.pt}
              >
                <span style={{ background: entry.accent }} aria-hidden="true" />
                <span className="demo-lab__palette-label">{locale === "en" ? entry.en : entry.pt}</span>
              </button>
            ))}
          </div>

          {controls.filter((control) => control !== "palette").map((control) => {
            const range = LAB_RANGES[control as Exclude<DemoLabControl, "palette">];
            const value = values[control as "speed" | "glow" | "blur" | "scale"];
            return (
              <label key={control} className="demo-lab__range">
                <span>{CONTROL_LABEL[control][locale]}</span>
                <input
                  type="range"
                  min={range.min}
                  max={range.max}
                  step={range.step}
                  value={value}
                  onChange={(event) => setControl(control, Number(event.target.value))}
                />
                <output>
                  {control === "glow" ? `${Math.round(value * 100)}%` : `${value}${range.unit}`}
                </output>
              </label>
            );
          })}

          <p className="demo-lab__hint">
            {locale === "en"
              ? "Only controls this demonstration reads are shown. Nothing here is decorative."
              : "Só aparecem controlos que esta demonstração lê. Nada aqui é decorativo."}
          </p>
        </section>

        <section className="demo-lab__section" data-tab="presets" data-active={tab === "presets"}>
          <h2 className="demo-lab__title">
            <Save size={13} /> {locale === "en" ? "Your presets" : "Os teus presets"}
          </h2>
          <div className="demo-lab__save-row">
            <input
              value={presetName}
              onChange={(event) => setPresetName(event.target.value)}
              placeholder={locale === "en" ? "Preset name" : "Nome do preset"}
              aria-label={locale === "en" ? "Preset name" : "Nome do preset"}
              maxLength={80}
            />
            <button type="button" onClick={persistPreset}>
              <Save size={13} /> {locale === "en" ? "Save" : "Guardar"}
            </button>
          </div>
          {itemPresets.length === 0 ? (
            <p className="demo-lab__hint">
              {locale === "en"
                ? "No preset for this resource yet. Save the current configuration to recover it later."
                : "Ainda não há presets deste recurso. Guarda a configuração atual para a recuperares depois."}
            </p>
          ) : (
            <ul className="demo-lab__presets">
              {itemPresets.map((preset) => (
                <li key={preset.id}>
                  <button
                    type="button"
                    className="demo-lab__preset-apply"
                    onClick={() => {
                      setValues(preset.values);
                      setCompareValues(null);
                      setPlaying(true);
                      flash(locale === "en" ? `Applied “${preset.name}”.` : `Aplicado «${preset.name}».`);
                    }}
                  >
                    <strong>{preset.name}</strong>
                    <span>{labSummary(kind, preset.values, locale)}</span>
                  </button>
                  <button
                    type="button"
                    className="demo-lab__preset-action"
                    title={locale === "en" ? "Duplicate preset" : "Duplicar preset"}
                    aria-label={locale === "en" ? "Duplicate preset" : "Duplicar preset"}
                    onClick={() => setPresets(duplicatePreset(preset, `${preset.name} +1`))}
                  >
                    <Copy size={12} />
                  </button>
                  <button
                    type="button"
                    className="demo-lab__preset-action"
                    title={locale === "en" ? "Delete preset" : "Eliminar preset"}
                    aria-label={locale === "en" ? "Delete preset" : "Eliminar preset"}
                    onClick={() => setPresets(deletePreset(preset.id))}
                  >
                    <Trash2 size={12} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="demo-lab__hint">
            {locale === "en"
              ? "Presets live in this browser, separate from saving the resource itself."
              : "Os presets ficam neste browser e são distintos de guardar o próprio recurso."}
          </p>
          {signature && (
            <Link href={`/effects/lab/${signature.id}`} className="demo-lab__signature">
              <span>
                {locale === "en" ? "Signature Lab" : "Signature Lab"} · {locale === "en" ? signature.nameEn : signature.namePt}
              </span>
              <span>
                {locale === "en"
                  ? "Advanced parameters, presets and A/B comparison"
                  : "Parâmetros avançados, presets e comparação A/B"} <ArrowUpRight size={12} />
              </span>
            </Link>
          )}
        </section>

        <section className="demo-lab__section" data-tab="prompt" data-active={tab === "prompt"}>
          <h2 className="demo-lab__title">
            <Sparkles size={13} /> {t("library.generatePrompt")}
          </h2>
          <pre className="demo-lab__prompt" tabIndex={0}>
            {prompt}
          </pre>
          <div className="demo-lab__prompt-actions">
            <button type="button" onClick={() => copy(prompt, "prompt")}>
              {copied === "prompt" ? <Check size={13} /> : <Clipboard size={13} />}
              {copied === "prompt" ? t("library.promptCopied") : t("library.copyPrompt")}
            </button>
            <Link href="/prompts/studio">
              Prompt Studio <ArrowUpRight size={12} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
