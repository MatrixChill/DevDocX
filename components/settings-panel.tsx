"use client";

import { useRef, useState } from "react";
import { Check, Download, RotateCcw, Upload } from "lucide-react";
import clsx from "clsx";
import { useSyncExternalStore } from "react";
import { usePreferences, savePreferences, resetPreferences, type TextSize, type Transparency } from "@/lib/preferences";
import { GRAPHICS_MODES, GRAPHICS_MODE_DEFINITIONS, renderReasonLabel } from "@/lib/adaptive";
import { useGraphicsPlan } from "@/lib/use-graphics-plan";
import { renderProfileLabel } from "@/lib/graphics-quality";
import { capabilityNotes, detectCapabilities, probeWebGL, type Capabilities } from "@/lib/capabilities";
import { useProfile, setLevel, resetProfile, type Level } from "@/lib/profile";
import { openOnboarding } from "@/lib/onboarding-events";
import { LocaleToggle } from "@/components/locale-toggle";
import { useI18n } from "@/lib/i18n";
import { importLimitMessage, importTooLarge } from "@/lib/import-guard";

const THEMES = [
  { id: "ink", label: "Escuro", enLabel: "Dark", hint: "Carvão com verde de sinal. O tema por omissão.", enHint: "Charcoal with signal green. The default theme." },
  { id: "paper", label: "Claro", enLabel: "Light", hint: "Fundo claro para ambientes luminosos.", enHint: "A light background for bright rooms." },
  { id: "amoled", label: "AMOLED", enLabel: "AMOLED", hint: "Preto puro, para ecrãs OLED.", enHint: "Pure black for OLED screens." },
] as const;

const TEXT_SIZES: { id: TextSize; label: string; enLabel: string; hint: string; enHint: string }[] = [
  { id: "normal", label: "Normal", enLabel: "Normal", hint: "A escala base do sistema.", enHint: "The system's base scale." },
  { id: "comfortable", label: "Confortável", enLabel: "Comfortable", hint: "8% maior. Bom para leitura longa.", enHint: "8% larger. Good for long reading." },
  { id: "large", label: "Maior", enLabel: "Larger", hint: "16% maior, sem alterar o layout.", enHint: "16% larger without changing the layout." },
];

const TRANSPARENCY: { id: Transparency; label: string; enLabel: string; hint: string; enHint: string }[] = [
  { id: "full", label: "Vidro completo", enLabel: "Full glass", hint: "Desfoque, refração e brilho especular.", enHint: "Blur, refraction and specular highlights." },
  { id: "reduced", label: "Sólido", enLabel: "Solid", hint: "Superfícies opacas. Melhor em GPUs lentas.", enHint: "Opaque surfaces. Better on slow GPUs." },
];

const COMPATIBILITY_IDS = [
  "webgl",
  "webgl2",
  "backdropFilter",
  "viewTransitions",
  "mediaRecorder",
  "webm",
  "avif",
  "touch",
  "localStorage",
  "saveData",
] as const;

const LOCAL_KEYS = [
  "ddx-profile",
  "ddx-preferences",
  "ddx-effects",
  "ddx-graphics-mode-v1",
  "ddx-quality-origin",
  "ddx-theme",
  "ddx-onboarding-skip",
  "ddx-favorites",
  "ddx-trail-progress",
  "ddx-prompt-drafts",
  "ddx-recent-searches",
  "ddx-sidebar",
] as const;

export function SettingsPanel() {
  const { preferences } = usePreferences();
  const { profile } = useProfile();
  const [status, setStatus] = useState<string | null>(null);
  const { locale, t } = useI18n();
  const en = locale === "en";
  const fileRef = useRef<HTMLInputElement>(null);
  const theme = useThemeChoice();
  const { plan, mode, setMode, offer, applyOffer, dismissOffer, detected, reasons, software } = useGraphicsPlan();
  const [caps, setCaps] = useState<Capabilities | null>(null);
  const [webglNote, setWebglNote] = useState<"hardware" | "software" | null>(null);
  const [checking, setChecking] = useState(false);

  function checkCompatibility() {
    setCaps(detectCapabilities());
    setWebglNote(null);
  }

  function checkWebGL() {
    setChecking(true);
    const result = probeWebGL();
    setCaps((previous) => ({
      ...(previous ?? detectCapabilities()),
      webgl: result.webgl ? "supported" : "unsupported",
      webgl2: result.webgl2 ? "supported" : "unsupported",
    }));
    setWebglNote(result.webgl ? (result.software ? "software" : "hardware") : null);
    setChecking(false);
  }

  function chooseTheme(id: string) {
    applyTheme(id);
  }

  function exportAll() {
    const data: Record<string, unknown> = { format: "devdocx-preferences", version: 1, exportedAt: new Date().toISOString() };
    for (const key of LOCAL_KEYS) {
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) data[key] = raw;
      } catch {
        /* skip unreadable key */
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "devdocx-preferencias.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus(en ? "Preferences exported." : "Preferências exportadas.");
  }

  async function importAll(file: File) {
    if (importTooLarge(file)) {
      setStatus(importLimitMessage(en ? "en" : "pt"));
      return;
    }
    try {
      const parsed = JSON.parse(await file.text()) as Record<string, unknown>;
      if (parsed.format !== "devdocx-preferences") {
        setStatus(en ? "This file was not exported by DevDocX." : "Este ficheiro não foi exportado pelo DevDocX.");
        return;
      }
      let restored = 0;
      for (const key of LOCAL_KEYS) {
        const value = parsed[key];
        if (typeof value === "string") {
          localStorage.setItem(key, value);
          restored += 1;
        }
      }
      setStatus(en ? `${restored} preferences imported. Reloading…` : `${restored} preferências importadas. A recarregar…`);
      window.setTimeout(() => window.location.reload(), 600);
    } catch {
      setStatus(en ? "The file could not be read. Use the JSON exported by this page." : "Não foi possível ler o ficheiro. Tem de ser o JSON exportado por esta página.");
    }
  }

  function clearEverything() {
    for (const key of LOCAL_KEYS) {
      try {
        localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
    }
    resetPreferences();
    resetProfile();
    setStatus(en ? "Local data cleared. Reloading…" : "Dados locais apagados. A recarregar…");
    window.setTimeout(() => window.location.reload(), 500);
  }

  return (
    <div className="space-y-4">
      <Section title={t("settings.language")} description={t("settings.languageHint")}>
        <div className="flex flex-wrap items-center gap-3">
          <LocaleToggle />
          <p className="text-[calc(12px*var(--ts))] text-fg-faint">
            {t("settings.portuguese")} · {t("settings.english")}
          </p>
        </div>
      </Section>

      <Section
        title={en ? "Appearance" : "Aparência"}
        description={en ? "These choices apply immediately and are stored in this browser." : "Estas escolhas aplicam-se imediatamente e ficam guardadas neste browser."}
      >
        <Field label={en ? "Theme" : "Tema"}>
          <div className="grid gap-2 sm:grid-cols-3">
            {THEMES.map((option) => (
              <Option
                key={option.id}
                active={theme === option.id}
                onClick={() => chooseTheme(option.id)}
                title={en ? option.enLabel : option.label}
                hint={en ? option.enHint : option.hint}
              />
            ))}
          </div>
        </Field>

        <Field
          label={en ? "Text size" : "Tamanho do texto"}
          hint={en ? "The scale changes type, not spacing — nothing overlaps." : "A escala muda a tipografia, não o espaçamento — nada se sobrepõe."}
        >
          <div className="grid gap-2 sm:grid-cols-3">
            {TEXT_SIZES.map((option) => (
              <Option
                key={option.id}
                active={preferences.textSize === option.id}
                onClick={() => savePreferences({ textSize: option.id })}
                title={en ? option.enLabel : option.label}
                hint={en ? option.enHint : option.hint}
              />
            ))}
          </div>
        </Field>

        <Field
          label={en ? "Transparency" : "Transparência"}
          hint={en ? "Solid mode removes blur and refraction while keeping the hierarchy." : "O modo sólido remove desfoque e refração, mantendo a hierarquia."}
        >
          <div className="grid gap-2 sm:grid-cols-2">
            {TRANSPARENCY.map((option) => (
              <Option
                key={option.id}
                active={preferences.transparency === option.id}
                onClick={() => savePreferences({ transparency: option.id })}
                title={en ? option.enLabel : option.label}
                hint={en ? option.enHint : option.hint}
              />
            ))}
          </div>
        </Field>
      </Section>

      <Section
        title={en ? "Motion and focus" : "Movimento e concentração"}
        description={en ? "No mode hides functionality: it only reduces what is decorative." : "Nenhum modo esconde funcionalidades: só reduz o que é decorativo."}
      >
        <Field
          label={en ? "Graphics mode" : "Modo gráfico"}
          hint={
            en
              ? "Sets how much the browser draws, never what you can reach. Automatic measures the device and the real frame rate."
              : "Define quanto o browser desenha, nunca o que podes alcançar. O automático mede o equipamento e a taxa de frames real."
          }
        >
          <div className="grid gap-2 sm:grid-cols-2">
            {GRAPHICS_MODES.map((id) => {
              const definition = GRAPHICS_MODE_DEFINITIONS[id];
              return (
                <Option
                  key={id}
                  active={mode === id}
                  onClick={() => setMode(id)}
                  title={definition.label[en ? "en" : "pt"]}
                  hint={definition.hint[en ? "en" : "pt"]}
                />
              );
            })}
          </div>
          <div className="mt-2 rounded-xl border border-line bg-surface/50 p-3 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
            <p>
              {en ? "Active budget" : "Orçamento ativo"}: <strong className="text-fg">{renderProfileLabel(plan.profile, en ? "en" : "pt")}</strong>{" "}
              · {plan.budget.maxFps} fps · DPR {plan.budget.maxDpr} · {plan.maxLiveStages}{" "}
              {en ? "live demos" : "demonstrações simultâneas"}
              {plan.measured ? (en ? " · lowered from measurement" : " · baixado pela medição") : null}
            </p>
            <p className="mt-1 text-fg-faint">
              {en ? "Detected" : "Detetado"}: {renderProfileLabel(detected, en ? "en" : "pt")}
              {reasons.length ? ` (${reasons.map((reason) => renderReasonLabel(reason, en ? "en" : "pt")).join(", ")})` : ""}
              {software ? (en ? " · software renderer" : " · renderizador por software") : ""}
            </p>
            {offer && (
              <p className="mt-2 flex flex-wrap items-center gap-2 text-fg">
                <span>
                  {en
                    ? `Measured ${offer.fps} fps at ${renderProfileLabel(offer.profile, "en")}. A lower level keeps the page smooth.`
                    : `${offer.fps} fps medidos em ${renderProfileLabel(offer.profile, "pt")}. Um nível abaixo mantém a página fluida.`}
                </span>
                <button
                  type="button"
                  onClick={applyOffer}
                  className="inline-flex h-8 items-center rounded-lg bg-accent px-2.5 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink"
                >
                  {en ? `Use ${renderProfileLabel(offer.suggestion, "en")}` : `Usar ${renderProfileLabel(offer.suggestion, "pt")}`}
                </button>
                <button type="button" onClick={dismissOffer} className="text-[calc(12.5px*var(--ts))] text-fg-faint hover:text-fg">
                  {en ? "Keep" : "Manter"}
                </button>
              </p>
            )}
          </div>
        </Field>

        <Field
          label={en ? "Focus mode" : "Modo foco"}
          hint={en ? "Hides atmosphere, rain and entrance animation." : "Esconde atmosfera, chuva e animações de entrada."}
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <Option
              active={!preferences.focus}
              onClick={() => savePreferences({ focus: false })}
              title={en ? "Off" : "Desligado"}
              hint={en ? "The full visual experience." : "A experiência visual completa."}
            />
            <Option
              active={preferences.focus}
              onClick={() => savePreferences({ focus: true })}
              title={en ? "On" : "Ligado"}
              hint={en ? "Content only. Useful for reading or saving resources." : "Só conteúdo. Útil para ler ou economizar recursos."}
            />
          </div>
        </Field>

        <Field
          label={en ? "Interface density" : "Densidade da interface"}
          hint={en ? "Changes how much explanation appears, not access to features." : "Muda a quantidade de explicações, não o acesso às funcionalidades."}
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <Option
              active={(profile?.level ?? "guided") === "guided"}
              onClick={() => setLevel("guided" as Level)}
              title={en ? "Guided" : "Guiado"}
              hint={en ? "Explanations and a suggested order on every page." : "Explicações e ordem sugerida em cada página."}
            />
            <Option
              active={profile?.level === "direct"}
              onClick={() => setLevel("direct" as Level)}
              title={en ? "Direct" : "Direto"}
              hint={en ? "More density, less supporting copy." : "Mais densidade, menos texto de apoio."}
            />
          </div>
        </Field>
      </Section>

      <Section
        title={en ? "Compatibility of this browser" : "Compatibilidade deste browser"}
        description={
          en
            ? "Checks run here, on demand. Nothing is sent or stored. A missing feature always has a working alternative."
            : "As verificações correm aqui, a pedido. Nada é enviado nem guardado. Uma funcionalidade em falta tem sempre uma alternativa funcional."
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={checkCompatibility}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line-strong px-3.5 text-[calc(13.5px*var(--ts))] transition hover:border-accent/50"
          >
            {en ? "Check features" : "Verificar funcionalidades"}
          </button>
          <button
            type="button"
            onClick={checkWebGL}
            disabled={checking}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line px-3.5 text-[calc(13.5px*var(--ts))] text-fg-muted transition hover:text-fg disabled:opacity-50"
          >
            {en ? "Test WebGL" : "Testar WebGL"}
          </button>
          <p className="text-[calc(12px*var(--ts))] text-fg-faint">
            {en ? "The WebGL test creates and releases one context." : "O teste WebGL cria e liberta um contexto."}
          </p>
        </div>
        {webglNote && (
          <p role="status" className="text-[calc(12.5px*var(--ts))] text-accent">
            {webglNote === "hardware"
              ? en
                ? "WebGL runs on the graphics card."
                : "O WebGL corre na placa gráfica."
              : en
                ? "WebGL runs in software: stages stay static until you ask to play."
                : "O WebGL corre por software: as demonstrações ficam estáticas até pedires para reproduzir."}
          </p>
        )}
        {caps ? (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
            {capabilityNotes(caps, en ? "en" : "pt")
              .filter((note) => (COMPATIBILITY_IDS as readonly string[]).includes(note.id))
              .map((note) => (
                <li key={note.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 py-2">
                  <span className="text-[calc(13px*var(--ts))] text-fg">{note.label}</span>
                  <span
                    className={clsx(
                      "font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.08em]",
                      note.state === "supported" ? "text-ok" : note.state === "unsupported" ? "text-danger" : "text-fg-faint",
                    )}
                  >
                    {note.state === "supported"
                      ? en
                        ? "supported"
                        : "suportado"
                      : note.state === "unsupported"
                        ? en
                          ? "missing"
                          : "em falta"
                        : en
                          ? "unverified"
                          : "não verificado"}
                  </span>
                  {note.alternative && (
                    <span className="w-full text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">{note.alternative}</span>
                  )}
                </li>
              ))}
          </ul>
        ) : (
          <p className="text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-faint">
            {en
              ? "Nothing has been checked yet. The site keeps working without this check: it uses posters and opacity fallbacks."
              : "Ainda nada foi verificado. O site continua a funcionar sem esta verificação: usa posters e superfícies opacas."}
          </p>
        )}
      </Section>

      <Section
        title={en ? "Personalisation" : "Personalização"}
        description={en ? "Your answers only order recommendations. You can change them at any time." : "As respostas servem para ordenar recomendações. Podes mudá-las quando quiseres."}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openOnboarding}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line-strong px-3.5 text-[calc(13.5px*var(--ts))] transition hover:border-accent/50"
          >
            {en ? "Retake the three questions" : "Refazer as três perguntas"}
          </button>
          <button
            type="button"
            onClick={() => {
              resetProfile();
              setStatus(en ? "Personalisation cleared. Onboarding opens on your next visit." : "Personalização apagada. O onboarding abre na próxima visita.");
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line px-3.5 text-[calc(13.5px*var(--ts))] text-fg-muted transition hover:text-danger"
          >
            <RotateCcw size={14} /> {en ? "Erase answers" : "Apagar respostas"}
          </button>
        </div>
        {profile && (
          <p className="mt-2 text-[calc(13px*var(--ts))] text-fg-muted">
            {en ? "Current profile" : "Perfil atual"}: {(profile.experience ?? (en ? "not provided" : "não indicado")).replace("never", en ? "never programmed" : "nunca programei")} ·{" "}
            {profile.goal} · {profile.freeOnly ? (en ? "free only" : "só gratuito") : (en ? "open to paid" : "aberto a pagos")}.
          </p>
        )}
      </Section>

      <Section
        title={en ? "Data in this browser" : "Dados neste browser"}
        description={en ? "Favourites, progress and preferences live only here. Export them so clearing the browser loses nothing." : "Favoritos, progresso e preferências vivem apenas aqui. Exporta para não perderes nada ao limpar o browser."}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportAll}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-[calc(13.5px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
          >
            <Download size={14} /> {en ? "Export preferences" : "Exportar preferências"}
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line-strong px-3.5 text-[calc(13.5px*var(--ts))] transition hover:border-accent/50"
          >
            <Upload size={14} /> {en ? "Import" : "Importar"}
          </button>
          <input
            ref={fileRef}
            type="file"
            aria-label={en ? "Import preferences from a JSON file" : "Importar preferências de um ficheiro JSON"}
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importAll(file);
              event.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={clearEverything}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line px-3.5 text-[calc(13.5px*var(--ts))] text-fg-muted transition hover:border-danger/50 hover:text-danger"
          >
            {en ? "Erase everything" : "Apagar tudo"}
          </button>
        </div>
        {status && (
          <p role="status" className="mt-2 text-[calc(13px*var(--ts))] text-accent">
            {status}
          </p>
        )}
        <p className="mt-2 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-faint">
          {en
            ? "There is no account or sync. The exported file contains only local preferences and favourites — never API keys."
            : "Não há conta nem sincronização. O ficheiro exportado contém apenas preferências e favoritos locais — nunca chaves de API."}
        </p>
      </Section>
    </div>
  );
}

let themeCache: string | null = null;
const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  window.addEventListener("ddx-theme-change", callback);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("ddx-theme-change", callback);
  };
}

function readTheme(): string {
  if (themeCache !== null) return themeCache;
  const value = document.documentElement.dataset.theme;
  themeCache = value === "paper" || value === "amoled" ? value : "ink";
  return themeCache;
}

function setThemeChoice(id: string) {
  themeCache = id;
  for (const listener of themeListeners) listener();
}

function applyTheme(id: string) {
  document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem("ddx-theme", id);
  } catch {
    /* session only */
  }
  setThemeChoice(id);
  window.dispatchEvent(new Event("ddx-theme-change"));
}

function useThemeChoice(): string {
  return useSyncExternalStore(subscribeTheme, readTheme, () => "ink");
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface/50 p-5">
      <h2 className="t-section">{title}</h2>
      <p className="t-small mt-1">{description}</p>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[calc(13.5px*var(--ts))] font-semibold text-fg">{label}</p>
      {hint && <p className="mt-0.5 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-faint">{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}

function Option({
  active,
  onClick,
  title,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  hint: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        "relative rounded-xl border p-3.5 text-left transition",
        active
          ? "border-accent/50 bg-accent/[0.07]"
          : "border-line bg-surface/60 hover:border-line-strong",
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-[calc(14px*var(--ts))] font-medium text-fg">{title}</span>
        {active && <Check size={14} className="text-accent" />}
      </span>
      <span className="mt-1 block text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{hint}</span>
    </button>
  );
}
