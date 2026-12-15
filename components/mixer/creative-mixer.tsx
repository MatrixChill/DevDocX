"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Download, Dices, RotateCcw, Save, Sparkles } from "lucide-react";
import { MixerStage } from "@/components/mixer/mixer-stage";
import { SelectControl } from "@/components/ui/select-control";
import { useI18n } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/lib/effects";
import { useGraphicsPlan } from "@/lib/use-graphics-plan";
import { deleteMixerRecipe, findMixerRecipe, mixerRef, saveMixerRecipe, useMixerSaved } from "@/lib/mixer-store";
import { addToCollection, createCollection, readSaved, toggleSaved, useSaved } from "@/lib/saved";
import {
  BACKGROUND_LABELS,
  KINETIC_LABELS,
  MIXER_PALETTES,
  MIXER_PALETTE_BY_ID,
  MIXER_PRESETS,
  MOTION_LABELS,
  SCENARIO_LABELS,
  TEXTURE_LABELS,
  TYPE_LABELS,
  buildMixerHtml,
  buildMixerJson,
  buildMixerPrompt,
  buildMixerTokensCss,
  clampNumber,
  defaultRecipe,
  presetRecipe,
  isPaletteId,
  mixerFilename,
  type MixerBackground,
  type MixerKinetic,
  type MixerMotion,
  type MixerRecipe,
  type MixerScenario,
  type MixerTexture,
  type MixerTypeFamily,
} from "@/lib/mixer";

type Slider = {
  key: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  apply: (recipe: MixerRecipe, value: number) => MixerRecipe;
};

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function CreativeMixer() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { plan } = useGraphicsPlan();
  const motionReduced = usePrefersReducedMotion();
  const [recipe, setRecipe] = useState<MixerRecipe>(() => defaultRecipe(locale));
  const [saved, setSaved] = useState<string | null>(null);
  const [savedBoard, setSavedBoard] = useState<string | null>(null);
  const [savedBoardId, setSavedBoardId] = useState<string | null>(null);
  const [boardId, setBoardId] = useState("auto");
  const [exported, setExported] = useState<string | null>(null);
  const boards = useMixerSaved();
  const { collections } = useSaved();

  // A saved recipe has a real address: /mixer?recipe=<id> opens it again, so a
  // link in a board or in the saved list returns to the exact composition.
  // The read happens after mount, in a timeout, because localStorage does not
  // exist on the server and rendering a different recipe there would mismatch.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("recipe");
    if (!id) return;
    const recipeFromUrl = findMixerRecipe(id);
    if (!recipeFromUrl) return;
    const timer = window.setTimeout(() => setRecipe(recipeFromUrl), 0);
    return () => window.clearTimeout(timer);
  }, []);

  // The stage never runs an animation the plan or the visitor does not allow.
  const forcedStill = plan.maxLiveStages === 0 || motionReduced;
  const shown = useMemo<MixerRecipe>(
    () => (forcedStill ? { ...recipe, motion: "off" } : recipe),
    [forcedStill, recipe],
  );

  const update = (patch: Partial<MixerRecipe>) => {
    setRecipe((current) => ({ ...current, ...patch }));
    setSaved(null);
    setExported(null);
  };

  const sliders: Slider[] = [
    {
      key: "orb-size",
      label: en ? "Orb size" : "Tamanho do orbe",
      value: recipe.orb.size,
      min: 10,
      max: 100,
      unit: "%",
      apply: (current, value) => ({ ...current, orb: { ...current.orb, size: value } }),
    },
    {
      key: "orb-glow",
      label: en ? "Orb glow" : "Brilho do orbe",
      value: recipe.orb.glow,
      min: 0,
      max: 100,
      unit: "%",
      apply: (current, value) => ({ ...current, orb: { ...current.orb, glow: value } }),
    },
    {
      key: "aura",
      label: en ? "Aura intensity" : "Intensidade da aura",
      value: recipe.aura.intensity,
      min: 0,
      max: 100,
      unit: "%",
      apply: (current, value) => ({ ...current, aura: { ...current.aura, intensity: value } }),
    },
    {
      key: "particles",
      label: en ? "Particle density" : "Densidade de partículas",
      value: recipe.particles.density,
      min: 0,
      max: 100,
      unit: "%",
      apply: (current, value) => ({ ...current, particles: { ...current.particles, density: value } }),
    },
    {
      key: "blur",
      label: en ? "Glass blur" : "Desfoque do vidro",
      value: recipe.glass.blur,
      min: 0,
      max: 48,
      unit: "px",
      apply: (current, value) => ({ ...current, glass: { ...current.glass, blur: value } }),
    },
    {
      key: "tint",
      label: en ? "Glass tint" : "Tinta do vidro",
      value: recipe.glass.tint,
      min: 0,
      max: 60,
      unit: "%",
      apply: (current, value) => ({ ...current, glass: { ...current.glass, tint: value } }),
    },
    {
      key: "border",
      label: en ? "Edge light" : "Luz da aresta",
      value: recipe.glass.border,
      min: 0,
      max: 100,
      unit: "%",
      apply: (current, value) => ({ ...current, glass: { ...current.glass, border: value } }),
    },
    {
      key: "radius",
      label: en ? "Corner radius" : "Raio dos cantos",
      value: recipe.glass.radius,
      min: 0,
      max: 40,
      unit: "px",
      apply: (current, value) => ({ ...current, glass: { ...current.glass, radius: value } }),
    },
    {
      key: "scale",
      label: en ? "Type scale" : "Escala tipográfica",
      value: recipe.type.scale,
      min: 70,
      max: 150,
      unit: "%",
      apply: (current, value) => ({ ...current, type: { ...current.type, scale: value } }),
    },
    {
      key: "tracking",
      label: en ? "Tracking" : "Espaçamento",
      value: recipe.type.tracking,
      min: -8,
      max: 4,
      step: 1,
      unit: "/100 em",
      apply: (current, value) => ({ ...current, type: { ...current.type, tracking: value } }),
    },
    {
      key: "texture-amount",
      label: en ? "Texture opacity" : "Opacidade da textura",
      value: recipe.texture.amount,
      min: 0,
      max: 50,
      unit: "%",
      apply: (current, value) => ({ ...current, texture: { ...current.texture, amount: value } }),
    },
  ];

  function surprise() {
    const palette = MIXER_PALETTES[Math.floor(Math.random() * MIXER_PALETTES.length)];
    const scenarios: MixerScenario[] = ["landing", "portfolio", "dashboard", "ai"];
    const backgrounds: MixerBackground[] = ["gradient", "aurora", "mesh", "none"];
    const families: MixerTypeFamily[] = ["display", "sans", "mono"];
    const textures: MixerTexture[] = ["none", "grain", "scan", "halftone"];
    const kinetics: MixerKinetic[] = ["still", "rise", "shimmer"];
    const picked = MIXER_PRESETS[Math.floor(Math.random() * MIXER_PRESETS.length)];
    const preset = picked ? presetRecipe(picked, locale) : defaultRecipe(locale);
    setRecipe({
      ...preset,
      name: `${palette?.name[locale] ?? "Nebula"} ${en ? "mix" : "mistura"}`,
      palette: palette?.id ?? "nebula",
      scenario: scenarios[Math.floor(Math.random() * scenarios.length)] ?? "landing",
      background: backgrounds[Math.floor(Math.random() * backgrounds.length)] ?? "aurora",
      type: {
        family: families[Math.floor(Math.random() * families.length)] ?? "display",
        scale: clampNumber(70 + Math.round(Math.random() * 70), 70, 150, 100),
        tracking: clampNumber(-6 + Math.round(Math.random() * 8), -8, 4, -3),
      },
      glass: {
        blur: clampNumber(8 + Math.round(Math.random() * 32), 0, 48, 24),
        tint: clampNumber(8 + Math.round(Math.random() * 30), 0, 60, 18),
        border: clampNumber(20 + Math.round(Math.random() * 60), 0, 100, 40),
        radius: clampNumber(8 + Math.round(Math.random() * 24), 0, 40, 22),
      },
      texture: {
        type: textures[Math.floor(Math.random() * textures.length)] ?? "grain",
        amount: clampNumber(12 + Math.round(Math.random() * 32), 0, 50, 30),
      },
      kinetic: kinetics[Math.floor(Math.random() * kinetics.length)] ?? "rise",
      motion: "full",
    });
    setSaved(null);
    setExported(null);
  }

  function saveToBoard() {
    if (!recipe.name.trim()) return;
    const entry = saveMixerRecipe(recipe);
    const ref = mixerRef(entry.id);
    // The recipe joins the same saved store as every other item, so the
    // Creative Board resolves it instead of keeping a parallel list.
    if (!readSaved().items.some((item) => item.ref === ref)) toggleSaved(ref);
    let target = boardId === "auto" ? undefined : collections.find((collection) => collection.id === boardId);
    if (!target) target = collections.find((collection) => collection.name === "Creative Mixer");
    if (!target) target = createCollection("Creative Mixer").collections.at(-1);
    if (target) addToCollection(target.id, ref);
    setSaved(entry.id);
    setSavedBoard(target?.name ?? null);
    setSavedBoardId(target?.id ?? null);
  }

  function exportFile(kind: "prompt" | "css" | "json" | "html") {
    const content =
      kind === "prompt"
        ? buildMixerPrompt(recipe, locale)
        : kind === "css"
          ? buildMixerTokensCss(recipe)
          : kind === "html"
            ? buildMixerHtml(recipe, locale)
            : buildMixerJson(recipe);
    const extension = kind === "prompt" ? "md" : kind;
    download(
      mixerFilename(recipe, extension),
      content,
      kind === "json" ? "application/json" : kind === "html" ? "text/html" : "text/plain",
    );
    setExported(kind);
  }

  const palette = MIXER_PALETTE_BY_ID.get(recipe.palette) ?? MIXER_PALETTES[0]!;

  return (
    <div className="mixer">
      <div className="mixer__stage-wrap">
        {/* The demo headline is an h3; this h2 keeps the document order valid. */}
        <h2 className="sr-only">{en ? "Composition preview" : "Pré-visualização da composição"}</h2>
        <MixerStage recipe={shown} locale={locale} />
        <div className="mixer__stage-bar">
          <span>{shown.name.trim() || (en ? "Untitled mix" : "Mistura sem nome")}</span>
          <span className="mixer__stage-state" data-still={forcedStill ? "true" : "false"}>
            {forcedStill ? (en ? "still (reduced motion or Essential)" : "parado (movimento reduzido ou Essencial)") : MOTION_LABELS[shown.motion][locale]}
          </span>
        </div>
      </div>

      <section className="mixer__panel" aria-label={en ? "Mixer controls" : "Controlos do mixer"}>
        <div className="mixer__row">
          <label className="mixer__field">
            <span>{en ? "Name" : "Nome"}</span>
            <input value={recipe.name} onChange={(event) => update({ name: event.target.value })} maxLength={60} />
          </label>
          <label className="mixer__field">
            <span>{en ? "Headline" : "Título"}</span>
            <input value={recipe.headline} onChange={(event) => update({ headline: event.target.value })} maxLength={90} />
          </label>
          <label className="mixer__field">
            <span>{en ? "Support line" : "Linha de apoio"}</span>
            <input value={recipe.sub} onChange={(event) => update({ sub: event.target.value })} maxLength={140} />
          </label>
        </div>

        <div className="mixer__row">
          <div className="mixer__field">
            <span>{en ? "Scenario" : "Cenário"}</span>
            <SelectControl
              label={en ? "Scenario" : "Cenário"}
              value={recipe.scenario}
              onChange={(value) => update({ scenario: value as MixerScenario })}
              options={(Object.keys(SCENARIO_LABELS) as MixerScenario[]).map((id) => ({ value: id, label: SCENARIO_LABELS[id][locale] }))}
            />
          </div>
          <div className="mixer__field">
            <span>{en ? "Palette" : "Paleta"}</span>
            <SelectControl
              label={en ? "Palette" : "Paleta"}
              value={recipe.palette}
              onChange={(value) => update({ palette: isPaletteId(value) ? value : "nebula" })}
              options={MIXER_PALETTES.map((item) => ({ value: item.id, label: item.name[locale] }))}
            />
          </div>
          <div className="mixer__field">
            <span>{en ? "Background" : "Fundo"}</span>
            <SelectControl
              label={en ? "Background" : "Fundo"}
              value={recipe.background}
              onChange={(value) => update({ background: value as MixerBackground })}
              options={(Object.keys(BACKGROUND_LABELS) as MixerBackground[]).map((id) => ({
                value: id,
                label: BACKGROUND_LABELS[id][locale],
              }))}
            />
          </div>
          <div className="mixer__field">
            <span>{en ? "Type" : "Tipografia"}</span>
            <SelectControl
              label={en ? "Type family" : "Família tipográfica"}
              value={recipe.type.family}
              onChange={(value) => update({ type: { ...recipe.type, family: value as MixerTypeFamily } })}
              options={(Object.keys(TYPE_LABELS) as MixerTypeFamily[]).map((id) => ({ value: id, label: TYPE_LABELS[id][locale] }))}
            />
          </div>
          <div className="mixer__field">
            <span>{en ? "Texture" : "Textura"}</span>
            <SelectControl
              label={en ? "Texture" : "Textura"}
              value={recipe.texture.type}
              onChange={(value) => update({ texture: { ...recipe.texture, type: value as MixerTexture } })}
              options={(Object.keys(TEXTURE_LABELS) as MixerTexture[]).map((id) => ({ value: id, label: TEXTURE_LABELS[id][locale] }))}
            />
          </div>
          <div className="mixer__field">
            <span>{en ? "Headline motion" : "Movimento do título"}</span>
            <SelectControl
              label={en ? "Headline motion" : "Movimento do título"}
              value={recipe.kinetic}
              onChange={(value) => update({ kinetic: value as MixerKinetic })}
              options={(Object.keys(KINETIC_LABELS) as MixerKinetic[]).map((id) => ({ value: id, label: KINETIC_LABELS[id][locale] }))}
            />
          </div>
        </div>

        <div className="mixer__toggles">
          {(
            [
              ["orb", recipe.orb.on, en ? "Orb" : "Orbe"],
              ["aura", recipe.aura.on, "Aura"],
              ["particles", recipe.particles.on, en ? "Particles" : "Partículas"],
            ] as const
          ).map(([key, on, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              className="mixer__toggle"
              onClick={() =>
                update(
                  key === "orb"
                    ? { orb: { ...recipe.orb, on: !recipe.orb.on } }
                    : key === "aura"
                      ? { aura: { ...recipe.aura, on: !recipe.aura.on } }
                      : { particles: { ...recipe.particles, on: !recipe.particles.on } },
                )
              }
            >
              {on ? <Check size={12} /> : <span className="mixer__dot" />} {label}
            </button>
          ))}
          <div className="mixer__field mixer__field--narrow">
            <span>{en ? "Motion" : "Movimento"}</span>
            <SelectControl
              label={en ? "Motion" : "Movimento"}
              value={forcedStill ? "off" : recipe.motion}
              onChange={(value) => update({ motion: value as MixerMotion })}
              options={(Object.keys(MOTION_LABELS) as MixerMotion[]).map((id) => ({ value: id, label: MOTION_LABELS[id][locale] }))}
            />
          </div>
        </div>

        <div className="mixer__sliders">
          {sliders.map((slider) => (
            <label key={slider.key} className="mixer__slider">
              <span>
                {slider.label}
                <em>
                  {slider.value}
                  {slider.unit ?? ""}
                </em>
              </span>
              <input
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step ?? 1}
                value={slider.value}
                onChange={(event) => {
                  const next = clampNumber(event.target.value, slider.min, slider.max, slider.value);
                  setRecipe((current) => slider.apply(current, next));
                  setSaved(null);
                  setExported(null);
                }}
              />
            </label>
          ))}
        </div>

        <div className="mixer__row mixer__row--single">
          <div className="mixer__field">
            <span>{en ? "Board for this recipe" : "Board desta receita"}</span>
            <SelectControl
              label={en ? "Board for this recipe" : "Board desta receita"}
              value={boardId}
              onChange={setBoardId}
              options={[
                { value: "auto", label: en ? "Creative Mixer (default board)" : "Creative Mixer (board predefinido)" },
                ...collections.map((collection) => ({ value: collection.id, label: collection.name })),
              ]}
            />
          </div>
        </div>

        <div className="mixer__actions">
          <div className="mixer__presets">
            {MIXER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="mixer__preset"
                onClick={() => {
                  setRecipe(presetRecipe(preset, locale));
                  setSaved(null);
                  setExported(null);
                }}
              >
                <Sparkles size={11} /> {preset.name[locale]}
              </button>
            ))}
            <button type="button" className="mixer__preset" onClick={surprise}>
              <Dices size={11} /> {en ? "Surprise" : "Surpreende"}
            </button>
            <button
              type="button"
              className="mixer__preset"
              onClick={() => {
                setRecipe(defaultRecipe(locale));
                setSaved(null);
                setExported(null);
              }}
            >
              <RotateCcw size={11} /> {en ? "Reset" : "Repor"}
            </button>
          </div>

          <div className="mixer__exports">
            <button type="button" className="mx-cta" onClick={saveToBoard}>
              <Save size={12} /> {en ? "Save to Creative Board" : "Guardar no Creative Board"}
            </button>
            <button type="button" className="mx-cta mx-cta--ghost" onClick={() => exportFile("prompt")}>
              <Download size={12} /> Prompt
            </button>
            <button type="button" className="mx-cta mx-cta--ghost" onClick={() => exportFile("css")}>
              <Download size={12} /> CSS
            </button>
            <button type="button" className="mx-cta mx-cta--ghost" onClick={() => exportFile("json")}>
              <Download size={12} /> JSON
            </button>
            <button type="button" className="mx-cta mx-cta--ghost" onClick={() => exportFile("html")}>
              <Download size={12} /> HTML
            </button>
          </div>

          {/* The mixer is one stop in a larger library. These links keep the
              next step one click away instead of hiding it in the rail. */}
          <nav className="mixer__discover" aria-label={en ? "Continue in the library" : "Continuar na biblioteca"}>
            <span>{en ? "Take it further" : "Levar mais longe"}</span>
            <Link href="/library?kind=effect">{en ? "Effects and materials" : "Efeitos e materiais"}</Link>
            <Link href="/effects">{en ? "Effect Atlas" : "Effect Atlas"}</Link>
            <Link href="/video">{en ? "Motion graphics" : "Motion graphics"}</Link>
          </nav>
        </div>

        <p className="mixer__status" aria-live="polite">
          {saved ? (
            <>
              {en ? "Saved" : "Guardado"}
              {savedBoard ? (en ? ` in “${savedBoard}”. ` : ` em “${savedBoard}”. `) : ". "}
              <Link
                href={savedBoardId ? `/favorites?board=${savedBoardId}` : "/favorites"}
                className="mixer__status-link"
              >
                {en ? "Open the board and its prompt" : "Abrir o board e o prompt"}
              </Link>
            </>
          ) : exported ? (
            en ? `Downloaded the ${exported.toUpperCase()} file with these exact values.` : `Transferiste o ficheiro ${exported.toUpperCase()} com estes valores exatos.`
          ) : forcedStill ? (
            en
              ? "Animation is off while reduced motion or Essential mode is active. Colour, glass, type and layout still respond."
              : "A animação está desligada com movimento reduzido ou modo Essencial. Cor, vidro, tipografia e composição continuam a responder."
          ) : (
            en
              ? "Every control changes only this stage. Nothing is saved until you press Save."
              : "Cada controlo muda apenas este palco. Nada é guardado até premires Guardar."
          )}
        </p>

        {boards.length > 0 && (
          <div className="mixer__boards">
            <p className="mixer__boards-title">
              {en ? "Saved boards" : "Boards guardados"} · {boards.length}
            </p>
            <ul>
              {boards.map((board) => (
                <li key={board.id}>
                  <button
                    type="button"
                    className="mixer__board-name"
                    onClick={() => {
                      setRecipe(board.recipe);
                      setSaved(null);
                      setExported(null);
                    }}
                  >
                    {board.name}
                    <span>
                      {SCENARIO_LABELS[board.recipe.scenario][locale]} · {board.recipe.palette}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="mixer__board-action"
                    onClick={() => {
                      // The copy joins the same board as the original, so it is
                      // visible where the visitor expects it and never floats as
                      // a recipe with no board.
                      const entry = saveMixerRecipe({ ...board.recipe, name: `${board.name} ${en ? "copy" : "cópia"}` });
                      const ref = mixerRef(entry.id);
                      if (!readSaved().items.some((item) => item.ref === ref)) toggleSaved(ref);
                      const parent = collections.find((collection) => collection.items.includes(mixerRef(board.id)));
                      const target = parent ?? collections[0];
                      if (target) addToCollection(target.id, ref);
                      setSaved(entry.id);
                    }}
                    aria-label={`${en ? "Duplicate" : "Duplicar"} ${board.name}`}
                  >
                    <Save size={11} />
                  </button>
                  <button
                    type="button"
                    className="mixer__board-action"
                    onClick={() => deleteMixerRecipe(board.id)}
                    aria-label={`${en ? "Delete" : "Apagar"} ${board.name}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
