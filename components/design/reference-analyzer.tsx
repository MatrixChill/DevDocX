"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, Copy, ImageUp, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import clsx from "clsx";
import { Demo } from "@/components/design/component-demo";
import { useI18n } from "@/lib/i18n";
import {
  analyzeReference,
  paletteToCss,
  readableInk,
  sampleImageGrid,
  type ReferenceAnalysis,
} from "@/lib/reference-image";
import { galleryItemHref, referenceRecipe } from "@/lib/gallery-integration";
import { galleryItemByComponentId } from "@/lib/platform-galleries";
import { mixerRef, saveMixerRecipe } from "@/lib/mixer-store";
import { readSaved, toggleSaved } from "@/lib/saved";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const PREVIEW_MAX = 280;
const SAMPLE_MAX_DIMENSION = 160;

export function ReferenceAnalyzer() {
  const { locale } = useI18n();
  const en = locale === "en";
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const [analysis, setAnalysis] = useState<ReferenceAnalysis | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setCopied(false);
    if (!file.type.startsWith("image/")) {
      setError(en ? "Choose an image file (PNG, JPEG, WebP or GIF)." : "Escolhe um ficheiro de imagem (PNG, JPEG, WebP ou GIF).");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError(en ? "The image is larger than 8 MB. Choose a smaller file." : "A imagem tem mais de 8 MB. Escolhe um ficheiro menor.");
      return;
    }
    setBusy(true);
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("decode"));
        image.src = url;
      });
      if (canvasRef.current) {
        const scale = Math.min(1, PREVIEW_MAX / Math.max(image.naturalWidth, image.naturalHeight));
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvasRef.current.width = width;
        canvasRef.current.height = height;
        const preview = canvasRef.current.getContext("2d");
        preview?.drawImage(image, 0, 0, width, height);
      }
      const sampleScale = Math.min(1, SAMPLE_MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
      const sampleWidth = Math.max(1, Math.round(image.naturalWidth * sampleScale));
      const sampleHeight = Math.max(1, Math.round(image.naturalHeight * sampleScale));
      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = sampleWidth;
      sampleCanvas.height = sampleHeight;
      const context = sampleCanvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("canvas");
      context.drawImage(image, 0, 0, sampleWidth, sampleHeight);
      const data = context.getImageData(0, 0, sampleWidth, sampleHeight).data;
      const grid = sampleImageGrid(data, sampleWidth, sampleHeight, 2400);
      setAnalysis(analyzeReference(grid.pixels, { width: grid.width, height: grid.height }));
      setFileName(file.name);
      if (window.matchMedia("(max-width: 1023px)").matches) {
        window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
      }
    } catch {
      setError(en ? "The image could not be decoded in this browser." : "Não foi possível descodificar a imagem neste browser.");
      setAnalysis(null);
    } finally {
      URL.revokeObjectURL(url);
      setBusy(false);
    }
  }

  function reset() {
    setAnalysis(null);
    setFileName("");
    setError("");
    setCopied(false);
    if (inputRef.current) inputRef.current.value = "";
    const canvas = canvasRef.current;
    if (canvas) {
      const context = canvas.getContext("2d");
      context?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  async function copyCss() {
    if (!analysis) return;
    const css = `:root {\n${paletteToCss(analysis.palette)}\n}`;
    try {
      await navigator.clipboard.writeText(css);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const css = analysis ? `:root {\n${paletteToCss(analysis.palette)}\n}` : "";

  function composeInMixer() {
    if (!analysis) return;
    const recipe = referenceRecipe(analysis, locale);
    const entry = saveMixerRecipe(recipe);
    const ref = mixerRef(entry.id);
    if (!readSaved().items.some((item) => item.ref === ref)) toggleSaved(ref);
    router.push(`/mixer?recipe=${encodeURIComponent(entry.id)}`);
  }

  async function copyPrompt() {
    if (!analysis) return;
    const styleName = analysis.style.styleName;
    const lines = en
      ? [
          "# Reference implementation brief",
          `Estimated style: ${styleName} (heuristic, ${Math.round(analysis.style.confidence * 100)}% confidence). The image does not prove which technology was used.`,
          `Measured palette: ${analysis.palette.map((colour) => colour.hex).join(", ")}`,
          `Measured metrics: luminance ${analysis.metrics.averageLuminance}, saturation ${analysis.metrics.averageSaturation}, contrast ${analysis.metrics.contrast}.`,
          `Candidate components (real catalogue items): ${analysis.components.map((component) => component.name).join(", ")}`,
          `Candidate effects: ${analysis.effects.map((effect) => effect.name).join(", ")}`,
          "Steps:",
          ...analysis.implementation.map((step, index) => `${index + 1}. ${step.en}`),
          "Keep keyboard focus, semantic structure and prefers-reduced-motion; confirm each source licence before installing anything.",
        ]
      : [
          "# Brief de implementação a partir de referência",
          `Estilo estimado: ${styleName} (heurística, confiança ${Math.round(analysis.style.confidence * 100)}%). A imagem não prova que tecnologia foi usada.`,
          `Paleta medida: ${analysis.palette.map((colour) => colour.hex).join(", ")}`,
          `Métricas medidas: luminância ${analysis.metrics.averageLuminance}, saturação ${analysis.metrics.averageSaturation}, contraste ${analysis.metrics.contrast}.`,
          `Componentes candidatos (itens reais do catálogo): ${analysis.components.map((component) => component.name).join(", ")}`,
          `Efeitos candidatos: ${analysis.effects.map((effect) => effect.name).join(", ")}`,
          "Passos:",
          ...analysis.implementation.map((step, index) => `${index + 1}. ${step.pt}`),
          "Mantém foco de teclado, estrutura semântica e prefers-reduced-motion; confirma a licença de cada fonte antes de instalar.",
        ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1600);
    } catch {
      setCopiedPrompt(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-surface p-4" aria-labelledby="ref-upload-title">
        <h2 id="ref-upload-title" className="text-[calc(15px*var(--ts))] font-semibold">
          {en ? "1. Load a reference image" : "1. Carregar uma imagem de referência"}
        </h2>
        <p className="mt-1 max-w-[70ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
          {en
            ? "The image is read in this browser, scaled to a small sample and never uploaded. Nothing is sent to a server."
            : "A imagem é lida neste browser, reduzida para uma amostra pequena e nunca é enviada. Nada sai para um servidor."}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-accent px-3 py-2 text-[calc(12px*var(--ts))] font-semibold text-accent-ink transition hover:opacity-90 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
            <ImageUp size={14} aria-hidden="true" />
            {en ? "Choose image" : "Escolher imagem"}
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={(event) => void handleFile(event.target.files?.[0])}
              aria-label={en ? "Choose reference image" : "Escolher imagem de referência"}
            />
          </label>
          {(analysis || error) && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
            >
              <RotateCcw size={13} aria-hidden="true" />
              {en ? "Clear" : "Limpar"}
            </button>
          )}
          {fileName && (
            <span className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
              {fileName}
            </span>
          )}
        </div>
        {busy && (
          <p role="status" className="mt-3 text-[calc(12px*var(--ts))] text-fg-muted">
            {en ? "Analysing pixels locally…" : "A analisar os píxeus localmente…"}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-[calc(12px*var(--ts))] text-danger">
            {error}
          </p>
        )}
        <div className={clsx("mt-4 grid gap-4", analysis ? "md:grid-cols-[minmax(0,280px)_minmax(0,1fr)]" : "hidden")}>
          <div className="overflow-hidden rounded-lg border border-line bg-surface-2">
            <canvas ref={canvasRef} className="block h-auto w-full" aria-label={en ? "Reference image preview" : "Pré-visualização da imagem de referência"} />
          </div>
          {analysis && (
            <div>
              <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? "Measured palette" : "Paleta medida"}
              </p>
              <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {analysis.palette.map((color) => (
                  <li key={color.hex} className="overflow-hidden rounded-lg border border-line">
                    <div className="flex h-14 items-end justify-between p-1.5" style={{ background: color.hex, color: readableInk(color.hex) }}>
                      <span className="font-mono text-[calc(9px*var(--ts))] font-semibold">{Math.round(color.share * 100)}%</span>
                    </div>
                    <div className="bg-surface px-2 py-1.5">
                      <p className="font-mono text-[calc(10px*var(--ts))] text-fg">{color.hex}</p>
                      <p className="text-[calc(9px*var(--ts))] text-fg-faint">
                        {en ? "luminance" : "luminância"} {color.luminance}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
          <ShieldCheck size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
          {analysis
            ? en
              ? analysis.disclaimer.en
              : analysis.disclaimer.pt
            : en
              ? "Local processing only. The analysis is an estimate, never a claim about the technology used."
              : "Só processamento local. A análise é uma estimativa, nunca uma afirmação sobre a tecnologia usada."}
        </p>
      </section>

      {analysis && (
        <>
          <section ref={resultsRef} className="scroll-mt-20 rounded-xl border border-line bg-surface p-4" aria-labelledby="ref-style-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="kicker">{en ? "2. Visual style estimate" : "2. Estimativa de estilo visual"}</p>
                <h2 id="ref-style-title" className="display mt-1 text-[calc(24px*var(--ts))]">
                  {analysis.style.styleName}
                </h2>
                <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
                  {en ? "Confidence" : "Confiança"}: {Math.round(analysis.style.confidence * 100)}% ·{" "}
                  {en ? "heuristic from measured pixels" : "heurística a partir dos píxeis medidos"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-lg border border-line bg-surface-2 p-2.5 text-[calc(10.5px*var(--ts))] text-fg-muted sm:grid-cols-3">
                <span>{en ? "Avg. luminance" : "Luminância média"}: <strong className="text-fg">{analysis.metrics.averageLuminance}</strong></span>
                <span>{en ? "Avg. saturation" : "Saturação média"}: <strong className="text-fg">{analysis.metrics.averageSaturation}</strong></span>
                <span>{en ? "Contrast" : "Contraste"}: <strong className="text-fg">{analysis.metrics.contrast}</strong></span>
                <span>{en ? "Dark area" : "Área escura"}: <strong className="text-fg">{Math.round(analysis.metrics.darkRatio * 100)}%</strong></span>
                <span>{en ? "Light area" : "Área clara"}: <strong className="text-fg">{Math.round(analysis.metrics.lightRatio * 100)}%</strong></span>
                <span>{en ? "Warmth" : "Temperatura"}: <strong className="text-fg">{analysis.metrics.warmth}</strong></span>
              </div>
            </div>
            <ul className="mt-3 space-y-1.5">
              {analysis.style.reasons.map((reason) => (
                <li key={reason.pt} className="flex items-start gap-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  <Check size={12} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                  {en ? reason.en : reason.pt}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={composeInMixer}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-[calc(11.5px*var(--ts))] font-semibold text-accent-ink transition hover:opacity-90"
              >
                <Sparkles size={12} aria-hidden="true" />
                {en ? "Compose editable version in Creative Mixer" : "Compor versão editável no Creative Mixer"}
              </button>
              <Link
                href={`/design/${analysis.style.styleId}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 px-3 py-1.5 text-[calc(11.5px*var(--ts))] font-medium text-accent transition hover:bg-accent/10"
              >
                {en ? "Open style page" : "Abrir página do estilo"} <ArrowUpRight size={12} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => void copyCss()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[calc(11.5px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
              >
                {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                {copied ? (en ? "CSS copied" : "CSS copiado") : en ? "Copy CSS tokens" : "Copiar tokens CSS"}
              </button>
              <button
                type="button"
                onClick={() => void copyPrompt()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[calc(11.5px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
              >
                {copiedPrompt ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                {copiedPrompt ? (en ? "Prompt copied" : "Prompt copiado") : en ? "Copy implementation prompt" : "Copiar prompt de implementação"}
              </button>
            </div>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 font-mono text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-muted">
              <code>{css}</code>
            </pre>
          </section>

          <div className="grid gap-4 lg:grid-cols-3">
            <section className="rounded-xl border border-line bg-surface p-4" aria-labelledby="ref-type-title">
              <p className="kicker">{en ? "3. Similar typefaces" : "3. Tipografias semelhantes"}</p>
              <h2 id="ref-type-title" className="mt-1 text-[calc(14px*var(--ts))] font-semibold">
                {en ? "Candidates, not a match" : "Candidatas, não uma correspondência"}
              </h2>
              <ul className="mt-2 space-y-2">
                {analysis.typefaces.map((typeface) => (
                  <li key={typeface.id} className="rounded-lg border border-line bg-surface-2 p-2.5">
                    <p className="text-[calc(12.5px*var(--ts))] font-semibold">{typeface.name}</p>
                    <p className="font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">{typeface.category}</p>
                    <p className="mt-1 text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-muted">
                      {en ? typeface.reason.en : typeface.reason.pt}
                    </p>
                    <Link href={`/design/typography?font=${typeface.id}`} className="mt-1 inline-block text-[calc(10px*var(--ts))] text-accent hover:underline">
                      {en ? "Open typeface demo" : "Abrir demonstração da fonte"}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/design/typography" className="mt-2 inline-block text-[calc(11.5px*var(--ts))] text-accent hover:underline">
                {en ? "Compare in Typography Studio →" : "Comparar no Typography Studio →"}
              </Link>
            </section>

            <section className="rounded-xl border border-line bg-surface p-4" aria-labelledby="ref-mat-title">
              <p className="kicker">{en ? "4. Effects and materials" : "4. Efeitos e materiais"}</p>
              <h2 id="ref-mat-title" className="mt-1 text-[calc(14px*var(--ts))] font-semibold">
                {en ? "From the real catalogue" : "Do catálogo real"}
              </h2>
              <p className="mt-2 font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? "Materials" : "Materiais"}
              </p>
              <ul className="mt-1.5 space-y-1.5">
                {analysis.materials.map((material) => (
                  <li key={material.id} className="rounded-lg border border-line bg-surface-2 p-2 text-[calc(11.5px*var(--ts))]">
                    <p className="font-medium text-fg">{material.name}</p>
                    <p className="mt-0.5 text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-muted">
                      {en ? material.reason.en : material.reason.pt}
                    </p>
                    <Link href={`/design/materials?material=${material.id}`} className="mt-1 inline-flex items-center gap-1 text-[calc(10px*var(--ts))] text-accent hover:underline">
                      {en ? "Open material demo" : "Abrir demonstração do material"} <ArrowUpRight size={9} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? "Effects" : "Efeitos"}
              </p>
              <ul className="mt-1.5 space-y-1">
                {analysis.effects.map((effect) => (
                  <li key={effect.id}>
                    <Link href={`/effects/${effect.id}`} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-[calc(11.5px*var(--ts))] text-fg transition hover:border-accent/50 hover:text-accent">
                      <span>{effect.name}</span>
                      <ArrowUpRight size={11} className="shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/design/materials" className="mt-2 inline-block text-[calc(11.5px*var(--ts))] text-accent hover:underline">
                {en ? "Open Materials Studio →" : "Abrir Materials Studio →"}
              </Link>
            </section>

            <section className="rounded-xl border border-line bg-surface p-4" aria-labelledby="ref-impl-title">
              <p className="kicker">{en ? "5. Implementation suggestions" : "5. Sugestões de implementação"}</p>
              <h2 id="ref-impl-title" className="mt-1 text-[calc(14px*var(--ts))] font-semibold">
                {en ? "Steps, with estimates marked" : "Passos, com estimativas assinaladas"}
              </h2>
              <ol className="mt-2 space-y-2">
                {analysis.implementation.map((step, index) => (
                  <li key={step.pt} className="flex items-start gap-2 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                    <span className="mt-0.5 inline-grid h-4 w-4 shrink-0 place-items-center rounded-full border border-line font-mono text-[calc(9px*var(--ts))] text-accent">
                      {index + 1}
                    </span>
                    {en ? step.en : step.pt}
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <section className="rounded-xl border border-line bg-surface p-4" aria-labelledby="ref-components-title">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="kicker">{en ? "6. Equivalent components in the library" : "6. Componentes equivalentes na biblioteca"}</p>
                <h2 id="ref-components-title" className="mt-1 text-[calc(14px*var(--ts))] font-semibold">
                  {en ? "Real components to start from" : "Componentes reais para começar"}
                </h2>
              </div>
              <Link href="/design/components" className="text-[calc(11.5px*var(--ts))] text-accent hover:underline">
                {en ? "See all components →" : "Ver todos os componentes →"}
              </Link>
            </div>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {analysis.components.map((component) => (
                <li key={component.id} className="overflow-hidden rounded-lg border border-line bg-surface-2">
                  <div className="h-[150px] border-b border-line">
                    <Demo kind={component.demo} />
                  </div>
                  <div className="p-2.5">
                    <p className="text-[calc(12px*var(--ts))] font-semibold">{component.name}</p>
                    <p className="mt-0.5 font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                      {component.license}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                      {(() => {
                        const hit = galleryItemByComponentId(component.id);
                        return hit ? (
                          <Link
                            href={galleryItemHref(hit)}
                            className="inline-flex items-center gap-1 text-[calc(11px*var(--ts))] font-medium text-accent hover:underline"
                          >
                            {en ? "Open live demo" : "Abrir demonstração ao vivo"} <ArrowUpRight size={10} aria-hidden="true" />
                          </Link>
                        ) : null;
                      })()}
                      <Link
                        href={`/design/components/${component.id}`}
                        className="inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-fg-muted hover:text-accent hover:underline"
                      >
                        {en ? "Component page" : "Página do componente"}
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
