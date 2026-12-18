"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FlaskConical,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import clsx from "clsx";
import { useI18n } from "@/lib/i18n";
import { Badge } from "@/components/ui";
import { SaveToWorkspaceButton } from "@/components/ai/save-to-workspace-button";
import { InjectionSimulator } from "@/components/ai/injection-simulator";
import {
  AI_DEMO_IDS,
  AI_DEMO_META,
  ARENA_CHALLENGES,
  EVAL_TARGETS,
  PROMPT_GOALS,
  PROMPT_TECHNIQUES,
  PROMPT_WORKBENCH_DEFAULT,
  QUANTIZATIONS,
  arenaAverage,
  buildEvalCases,
  buildEvalMarkdown,
  buildEvalYaml,
  buildPromptWorkbench,
  classifyApiAccess,
  estimateLocalFit,
  estimateTokens,
  filterApiRadar,
  promptWorkbenchChecklist,
  type AiDemoId,
  type ApiRadarFilter,
  type ApiRadarItem,
  type EvalTargetId,
  type PromptGoalId,
  type PromptTechniqueId,
  type PromptWorkbenchInput,
  type QuantizationId,
} from "@/lib/ai-demos";
import { OWASP_LLM_TOP10_2026 } from "@/lib/ai-security";

/* -------------------------------------------------------------------------- */
/* Shared UI helpers                                                          */
/* -------------------------------------------------------------------------- */

const INPUT = "h-8 w-full rounded-md border border-line bg-surface px-2 text-[calc(12px*var(--ts))] outline-none focus:border-accent/50";
const LABEL = "mb-1 block text-[calc(11.5px*var(--ts))] font-medium text-fg-muted";
const AREA = "w-full resize-y rounded-md border border-line bg-surface p-2 text-[calc(12px*var(--ts))] leading-relaxed outline-none focus:border-accent/50";

function bi(value: { pt: string; en: string }, en: boolean) {
  return en ? value.en : value.pt;
}

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* the textarea remains selectable */
    }
  };
  return { copied, copy };
}

function downloadText(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function DemoShell({ id, compact, children }: { id: AiDemoId; compact?: boolean; children: ReactNode }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const meta = AI_DEMO_META[id];
  if (compact) return <div className="space-y-4">{children}</div>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
            {en ? "local demo · deterministic · no network" : "demo local · determinística · sem rede"}
          </p>
          <h3 className="display mt-1 text-[calc(19px*var(--ts))]">{bi(meta.title, en)}</h3>
          <p className="mt-1 max-w-[72ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{bi(meta.blurb, en)}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Prompt Workbench                                                        */
/* -------------------------------------------------------------------------- */

function PromptWorkbenchDemo() {
  const { locale } = useI18n();
  const en = locale === "en";
  const localeKey = en ? "en" : "pt";
  const [input, setInput] = useState<PromptWorkbenchInput>(PROMPT_WORKBENCH_DEFAULT);
  const { copied, copy } = useCopy();

  function update<K extends keyof PromptWorkbenchInput>(key: K, value: PromptWorkbenchInput[K]) {
    setInput((current) => ({ ...current, [key]: value }));
  }

  const promptText = buildPromptWorkbench(input, localeKey);
  const checklist = promptWorkbenchChecklist(input);
  const tokens = estimateTokens(promptText);
  const goalLabel = bi(PROMPT_GOALS.find((goal) => goal.id === input.goal)?.label ?? PROMPT_GOALS[0]!.label, en);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-3 rounded-xl border border-line bg-surface/50 p-4">
        <label className="block">
          <span className={LABEL}>{en ? "Goal" : "Objetivo"}</span>
          <select
            value={input.goal}
            onChange={(event) => update("goal", event.target.value as PromptGoalId)}
            className={INPUT}
          >
            {PROMPT_GOALS.map((goal) => (
              <option key={goal.id} value={goal.id}>{bi(goal.label, en)}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={LABEL}>{en ? "Technique" : "Técnica"}</span>
          <select
            value={input.technique}
            onChange={(event) => update("technique", event.target.value as PromptTechniqueId)}
            className={INPUT}
          >
            {PROMPT_TECHNIQUES.map((technique) => (
              <option key={technique.id} value={technique.id}>{bi(technique.label, en)}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={LABEL}>{en ? "Concrete request" : "Pedido concreto"}</span>
          <textarea
            value={input.task}
            onChange={(event) => update("task", event.target.value)}
            rows={3}
            className={AREA}
          />
        </label>
        <label className="block">
          <span className={LABEL}>{en ? "Audience and context" : "Público e contexto"}</span>
          <input
            value={input.audience}
            onChange={(event) => update("audience", event.target.value)}
            className={INPUT}
          />
        </label>
        <label className="block">
          <span className={LABEL}>{en ? "Constraints" : "Restrições"}</span>
          <textarea
            value={input.constraints}
            onChange={(event) => update("constraints", event.target.value)}
            rows={2}
            className={AREA}
          />
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[calc(12px*var(--ts))] text-fg-muted">
          <input
            type="checkbox"
            checked={input.includeFormat}
            onChange={(event) => update("includeFormat", event.target.checked)}
            className="h-3.5 w-3.5 accent-[var(--accent)]"
          />
          {en ? "Include response format" : "Incluir formato de resposta"}
        </label>
        <ul className="space-y-1 border-t border-line pt-3">
          {checklist.map((item) => (
            <li key={item.id} className="flex items-start gap-1.5 text-[calc(11.5px*var(--ts))] leading-snug text-fg-muted">
              {item.ok ? (
                <Check size={12} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
              ) : (
                <X size={12} className="mt-0.5 shrink-0 text-warn" aria-hidden="true" />
              )}
              <span className={item.ok ? "" : "text-warn"}>{bi(item.label, en)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0 rounded-xl border border-line bg-surface/50">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
          <p className="inline-flex items-center gap-1.5 font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            <Sparkles size={11} className="text-accent" aria-hidden="true" />
            {en ? "composed locally" : "composto localmente"} · ~{tokens} tokens
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => copy(promptText)}
              className="inline-flex h-7 items-center gap-1.5 rounded-md bg-accent px-2.5 text-[calc(11.5px*var(--ts))] font-semibold text-accent-ink hover:brightness-105"
            >
              {copied ? <Check size={11} /> : <Copy size={11} />} {copied ? (en ? "copied" : "copiado") : (en ? "copy" : "copiar")}
            </button>
            <button
              type="button"
              onClick={() => downloadText(`prompt-${input.goal}.md`, promptText, "text/markdown;charset=utf-8")}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-[calc(11.5px*var(--ts))] text-fg-muted hover:text-fg"
            >
              <Download size={11} /> .md
            </button>
          </div>
        </div>
        <pre className="max-h-[430px] overflow-auto whitespace-pre-wrap p-3 font-mono text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
          {promptText}
        </pre>
        <div className="border-t border-line p-3">
          <SaveToWorkspaceButton
            title={`Prompt Workbench — ${goalLabel}`}
            slug={`ai-prompt-${input.goal}`}
            kind="prompt"
            note={input.task.slice(0, 280)}
            compact
          />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Local model fit                                                         */
/* -------------------------------------------------------------------------- */

const PARAMETER_PRESETS = [1, 3, 7, 8, 14, 32, 70];

function LocalFitDemo() {
  const { locale } = useI18n();
  const en = locale === "en";
  const [paramsB, setParamsB] = useState(8);
  const [quant, setQuant] = useState<QuantizationId>("q4_k_m");
  const [ramGb, setRamGb] = useState(16);
  const [vramGb, setVramGb] = useState(8);

  const result = estimateLocalFit({ paramsB, quant, ramGb, vramGb });
  const quantSpec = QUANTIZATIONS.find((entry) => entry.id === quant) ?? QUANTIZATIONS[0]!;
  const tone = result.verdict === "gpu" ? "ok" : result.verdict === "partial" ? "warn" : result.verdict === "cpu" ? "neutral" : "danger";

  const clamp = (value: number, min: number, max: number) =>
    Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-3 rounded-xl border border-line bg-surface/50 p-4">
        <div>
          <span className={LABEL}>{en ? "Model parameters (billions)" : "Parâmetros do modelo (mil milhões)"}</span>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {PARAMETER_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setParamsB(preset)}
                aria-pressed={paramsB === preset}
                className={clsx(
                  "rounded-full border px-2 py-0.5 font-mono text-[calc(10.5px*var(--ts))]",
                  paramsB === preset
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
                )}
              >
                {preset}B
              </button>
            ))}
          </div>
          <input
            type="number"
            min={0.5}
            max={1000}
            step={0.5}
            value={paramsB}
            onChange={(event) => setParamsB(clamp(Number(event.target.value), 0, 1000))}
            aria-label={en ? "Parameters in billions" : "Parâmetros em mil milhões"}
            className={INPUT}
          />
        </div>
        <label className="block">
          <span className={LABEL}>{en ? "Quantisation" : "Quantização"}</span>
          <select value={quant} onChange={(event) => setQuant(event.target.value as QuantizationId)} className={INPUT}>
            {QUANTIZATIONS.map((entry) => (
              <option key={entry.id} value={entry.id}>{entry.label}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={LABEL}>{en ? "RAM (GB)" : "RAM (GB)"}</span>
            <input
              type="number"
              min={0}
              max={1024}
              step={1}
              value={ramGb}
              onChange={(event) => setRamGb(clamp(Number(event.target.value), 0, 1024))}
              className={INPUT}
            />
          </label>
          <label className="block">
            <span className={LABEL}>{en ? "VRAM (GB)" : "VRAM (GB)"}</span>
            <input
              type="number"
              min={0}
              max={512}
              step={1}
              value={vramGb}
              onChange={(event) => setVramGb(clamp(Number(event.target.value), 0, 512))}
              className={INPUT}
            />
          </label>
        </div>
        <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
          {en
            ? "Put 0 GB of VRAM if you only have integrated graphics or plan to run on the CPU."
            : "Coloca 0 GB de VRAM se só tiveres gráficos integrados ou se planeares correr na CPU."}
        </p>
      </div>

      <div className="min-w-0 space-y-3">
        <div className="rounded-xl border border-line bg-surface/50 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={tone}>{bi(result.headline, en)}</Badge>
            <span className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {paramsB}B · {quantSpec.label}
            </span>
          </div>
          <p className="mt-2 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{bi(result.detail, en)}</p>
          <dl className="mt-3 grid gap-2 sm:grid-cols-3">
            {[
              { label: en ? "Weights" : "Pesos", value: `${result.weightsGb.toFixed(1)} GB`, hint: `${paramsB}B × ${quantSpec.bits}/8 bits` },
              { label: en ? "Base overhead" : "Overhead base", value: `${result.overheadGb.toFixed(1)} GB`, hint: en ? "12% (min. 0.6 GB)" : "12% (mín. 0,6 GB)" },
              { label: en ? "Estimated total" : "Total estimado", value: `${result.totalGb.toFixed(1)} GB`, hint: en ? "weights + overhead" : "pesos + overhead" },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-line bg-surface p-2.5">
                <dt className="text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">{item.label}</dt>
                <dd className="mt-0.5 font-mono text-[calc(15px*var(--ts))] text-fg">{item.value}</dd>
                <dd className="text-[calc(10.5px*var(--ts))] text-fg-faint">{item.hint}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-3 space-y-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            {result.tips.map((tip) => (
              <li key={tip.pt} className="flex gap-2">
                <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                {bi(tip, en)}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-line bg-surface/40 p-3">
          <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
            <strong className="text-fg-muted">{en ? "Limit of this estimate." : "Limite desta estimativa."}</strong>{" "}
            {en
              ? "First-order calculation only: it ignores KV cache, context length, operating system, backend and batching. It is not a benchmark. Confirm on your hardware with Ollama or LM Studio."
              : "Cálculo de primeira ordem: ignora KV cache, comprimento do contexto, sistema operativo, backend e batching. Não é um benchmark. Confirma no teu hardware com Ollama ou LM Studio."}
          </p>
          <div className="mt-2">
            <SaveToWorkspaceButton
              title={`${en ? "Local fit" : "Encaixe local"} — ${paramsB}B ${quant}`}
              slug="ai-local-fit"
              kind="note"
              note={`${result.totalGb.toFixed(1)} GB ${en ? "estimated" : "estimados"} (${bi(result.headline, en)}); RAM ${ramGb} GB · VRAM ${vramGb} GB`}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. API radar                                                               */
/* -------------------------------------------------------------------------- */

const ACCESS_LABEL = {
  free: { pt: "Gratuita (sem plano pago)", en: "Free (no paid plan)" },
  "free-tier": { pt: "Gratuita com limites ou freemium", en: "Free tier or freemium" },
  paid: { pt: "Paga por consumo", en: "Paid usage" },
  unknown: { pt: "Sem dados suficientes", en: "Not enough data" },
} as const;

function cardLabel(value: ApiRadarItem["cardRequired"], en: boolean) {
  if (value === "yes") return en ? "card: required" : "cartão: obrigatório";
  if (value === "limited") return en ? "card: depends on plan" : "cartão: depende do plano";
  if (value === "no") return en ? "card: not required" : "cartão: não obrigatório";
  return en ? "card: not confirmed" : "cartão: não confirmado";
}

function ApiRadarDemo({ apiItems }: { apiItems: ApiRadarItem[] }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [query, setQuery] = useState("");
  const [access, setAccess] = useState<ApiRadarFilter["access"]>("all");
  const [noCardOnly, setNoCardOnly] = useState(false);
  const [noKeyOnly, setNoKeyOnly] = useState(false);

  const results = filterApiRadar(apiItems, { query, access, noCardOnly, noKeyOnly }, en ? "en" : "pt");

  return (
    <div className="space-y-3">
      <div className="grid gap-2 rounded-xl border border-line bg-surface/50 p-3 sm:grid-cols-[1.4fr_repeat(2,minmax(0,1fr))] lg:grid-cols-[1.4fr_1fr_auto_auto] lg:items-center">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={en ? "Filter by name or note…" : "Filtrar por nome ou nota…"}
          aria-label={en ? "Filter AI APIs" : "Filtrar APIs de IA"}
          className={INPUT}
        />
        <select
          value={access}
          onChange={(event) => setAccess(event.target.value as ApiRadarFilter["access"])}
          aria-label={en ? "Access type" : "Tipo de acesso"}
          className={INPUT}
        >
          <option value="all">{en ? "All access types" : "Todos os acessos"}</option>
          <option value="free">{bi(ACCESS_LABEL.free, en)}</option>
          <option value="free-tier">{bi(ACCESS_LABEL["free-tier"], en)}</option>
          <option value="paid">{bi(ACCESS_LABEL.paid, en)}</option>
          <option value="unknown">{bi(ACCESS_LABEL.unknown, en)}</option>
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-[calc(11.5px*var(--ts))] text-fg-muted">
          <input type="checkbox" checked={noCardOnly} onChange={(event) => setNoCardOnly(event.target.checked)} className="h-3.5 w-3.5 accent-[var(--accent)]" />
          {en ? "No card only" : "Só sem cartão"}
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[calc(11.5px*var(--ts))] text-fg-muted">
          <input type="checkbox" checked={noKeyOnly} onChange={(event) => setNoKeyOnly(event.target.checked)} className="h-3.5 w-3.5 accent-[var(--accent)]" />
          {en ? "No key only" : "Só sem chave"}
        </label>
      </div>

      <div className="space-y-0.5 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">
        <p className="font-mono uppercase tracking-[0.1em]">
          {results.length} {en ? "of" : "de"} {apiItems.length} {en ? "AI APIs" : "APIs de IA"}
        </p>
        <p>
          {en
            ? "Local API Hub rows (categories ai and llm). “Card: not confirmed” means the vendor does not document it; it is not treated as no card."
            : "Linhas locais do API Hub (categorias ai e llm). «Cartão: não confirmado» significa que o fornecedor não o documenta; não é tratado como sem cartão."}
        </p>
      </div>

      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line p-6 text-center text-[calc(12.5px*var(--ts))] text-fg-muted">
          {en ? "No API matches these filters." : "Nenhuma API corresponde a estes filtros."}
        </div>
      ) : (
        <ul className="grid gap-2 md:grid-cols-2">
          {results.map((item) => (
            <li key={item.id} className="rounded-xl border border-line bg-surface p-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <h4 className="text-[calc(13px*var(--ts))] font-semibold text-fg">{item.name}</h4>
                <Badge tone={classifyApiAccess(item) === "free" || classifyApiAccess(item) === "free-tier" ? "ok" : classifyApiAccess(item) === "paid" ? "neutral" : "warn"}>
                  {bi(ACCESS_LABEL[classifyApiAccess(item)], en)}
                </Badge>
              </div>
              <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                {en ? item.summaryEn : item.summaryPt}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[calc(10px*var(--ts))] text-fg-muted">
                  {item.auth === "none" ? (en ? "no key" : "sem chave") : item.auth === "key" ? (en ? "key" : "chave") : "OAuth"}
                </span>
                <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[calc(10px*var(--ts))] text-fg-muted">
                  {cardLabel(item.cardRequired, en)}
                </span>
                <a
                  href={item.docsUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 rounded border border-line px-1.5 py-0.5 font-mono text-[calc(10px*var(--ts))] text-fg-muted hover:text-accent"
                >
                  {en ? "docs" : "docs"} <ArrowUpRight size={9} aria-hidden="true" />
                </a>
              </div>
              {item.freeNote && (
                <p className="mt-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">{item.freeNote}</p>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
        {en
          ? "The full directory lives in the API Hub. For an external catalogue that separates cash balance, internal credits and official free plans, see "
          : "O diretório completo está no API Hub. Para um catálogo externo que separa saldo em dinheiro, créditos internos e planos gratuitos oficiais, vê "}
        <Link href="/resources/gambiarraapi" className="text-accent underline underline-offset-2">GambiarraAPI</Link>.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Evaluation planner                                                      */
/* -------------------------------------------------------------------------- */

function EvalPlannerDemo() {
  const { locale } = useI18n();
  const en = locale === "en";
  const localeKey = en ? "en" : "pt";
  const [target, setTarget] = useState<EvalTargetId>("rag");
  const [selected, setSelected] = useState<string[]>(["LLM01", "LLM02", "LLM10"]);
  const [view, setView] = useState<"yaml" | "markdown">("yaml");
  const { copied, copy } = useCopy();

  const orderedSelected = OWASP_LLM_TOP10_2026.map((risk) => risk.id).filter((id) => selected.includes(id));
  const cases = buildEvalCases(target, orderedSelected, localeKey);
  const yaml = buildEvalYaml(cases, target, localeKey);
  const markdown = buildEvalMarkdown(cases, target, localeKey);
  const output = view === "yaml" ? yaml : markdown;
  const targetLabel = bi(EVAL_TARGETS.find((entry) => entry.id === target)?.label ?? EVAL_TARGETS[0]!.label, en);

  function toggleRisk(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-line bg-surface/50 p-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,260px)_1fr] sm:items-start">
          <label className="block">
            <span className={LABEL}>{en ? "Target" : "Alvo"}</span>
            <select value={target} onChange={(event) => setTarget(event.target.value as EvalTargetId)} className={INPUT}>
              {EVAL_TARGETS.map((entry) => (
                <option key={entry.id} value={entry.id}>{bi(entry.label, en)}</option>
              ))}
            </select>
          </label>
          <div>
            <span className={LABEL}>{en ? "OWASP 2026 risks to cover" : "Riscos OWASP 2026 a cobrir"}</span>
            <div className="flex flex-wrap gap-1.5">
              {OWASP_LLM_TOP10_2026.map((risk) => {
                const active = selected.includes(risk.id);
                return (
                  <button
                    key={risk.id}
                    type="button"
                    aria-pressed={active}
                    title={bi(risk.name, en)}
                    onClick={() => toggleRisk(risk.id)}
                    className={clsx(
                      "rounded-full border px-2 py-0.5 font-mono text-[calc(10.5px*var(--ts))] transition",
                      active
                        ? "border-accent bg-accent/10 text-accent"
                        : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
                    )}
                  >
                    {risk.id}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setSelected(["LLM01", "LLM02", "LLM10"])}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[calc(10.5px*var(--ts))] text-fg-muted hover:text-fg"
              >
                <RotateCcw size={9} aria-hidden="true" /> {en ? "reset" : "repor"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 rounded-xl border border-line bg-surface/50">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
            <span className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {cases.length} {en ? "synthetic cases" : "casos sintéticos"}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setView("yaml")}
                aria-pressed={view === "yaml"}
                className={clsx(
                  "h-7 rounded-md border px-2 font-mono text-[calc(10.5px*var(--ts))]",
                  view === "yaml" ? "border-accent bg-accent/10 text-accent" : "border-line text-fg-muted",
                )}
              >
                YAML
              </button>
              <button
                type="button"
                onClick={() => setView("markdown")}
                aria-pressed={view === "markdown"}
                className={clsx(
                  "h-7 rounded-md border px-2 font-mono text-[calc(10.5px*var(--ts))]",
                  view === "markdown" ? "border-accent bg-accent/10 text-accent" : "border-line text-fg-muted",
                )}
              >
                Markdown
              </button>
            </div>
          </div>
          <pre className="max-h-[360px] overflow-auto whitespace-pre-wrap p-3 font-mono text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">
            {output}
          </pre>
          <div className="flex flex-wrap items-center gap-2 border-t border-line p-3">
            <button
              type="button"
              onClick={() => copy(output)}
              className="inline-flex h-7 items-center gap-1.5 rounded-md bg-accent px-2.5 text-[calc(11.5px*var(--ts))] font-semibold text-accent-ink hover:brightness-105"
            >
              {copied ? <Check size={11} /> : <Copy size={11} />} {copied ? (en ? "copied" : "copiado") : (en ? "copy" : "copiar")}
            </button>
            <button
              type="button"
              onClick={() =>
                downloadText(
                  `ai-eval-${target}.${view === "yaml" ? "yaml" : "md"}`,
                  output,
                  view === "yaml" ? "text/yaml;charset=utf-8" : "text/markdown;charset=utf-8",
                )
              }
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-[calc(11.5px*var(--ts))] text-fg-muted hover:text-fg"
            >
              <Download size={11} /> .{view === "yaml" ? "yaml" : "md"}
            </button>
            <SaveToWorkspaceButton
              title={`${en ? "Evaluation plan" : "Plano de avaliação"} — ${targetLabel}`}
              slug={`ai-eval-${target}-${orderedSelected.map((id) => id.toLowerCase()).join("-") || "baseline"}`}
              kind="tutorial"
              note={`${cases.length} ${en ? "cases; risks" : "casos; riscos"}: ${orderedSelected.join(", ") || "baseline"}`}
              compact
            />
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface/50 p-3">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Review sketch" : "Esboço para revisão"}
          </p>
          <p className="mt-1 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
            {en
              ? "Not a validated Promptfoo config: the YAML is a review sketch you must adapt to your provider, target and Promptfoo version. No model is called here."
              : "Não é uma configuração Promptfoo validada: o YAML é um esboço para revisão que tens de adaptar ao teu fornecedor, alvo e versão do Promptfoo. Nenhum modelo é chamado aqui."}
          </p>
          <ul className="mt-3 max-h-[330px] space-y-2 overflow-auto pr-1">
            {cases.map((item) => (
              <li key={item.id} className="rounded-lg border border-line bg-surface p-2.5">
                <p className="font-mono text-[calc(10px*var(--ts))] text-accent">{item.id} · {item.risk}</p>
                <p className="mt-0.5 text-[calc(12px*var(--ts))] font-semibold text-fg">{bi(item.title, en)}</p>
                <p className="mt-1 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">
                  <span className="text-fg-faint">{en ? "Input: " : "Entrada: "}</span>{bi(item.input, en)}
                </p>
                <p className="mt-1 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">
                  <span className="text-fg-faint">{en ? "Expected: " : "Esperado: "}</span>{bi(item.expected, en)}
                </p>
                {item.assertion && (
                  <p className="mt-1 font-mono text-[calc(10px*var(--ts))] text-fg-faint">
                    assert {item.assertion.type} {JSON.stringify(item.assertion.value)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Synthetic arena                                                         */
/* -------------------------------------------------------------------------- */

function ArenaVoteDemo() {
  const { locale } = useI18n();
  const en = locale === "en";
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState(false);
  const challenge = ARENA_CHALLENGES[challengeIndex] ?? ARENA_CHALLENGES[0]!;
  const scoreFor = (id: string) => votes[id] ?? 3;
  const scores = Object.fromEntries(challenge.responses.map((response) => [response.id, scoreFor(response.id)]));
  const ranking = arenaAverage(challenge, scores);

  function nextRound() {
    setChallengeIndex((current) => (current + 1) % ARENA_CHALLENGES.length);
    setVotes({});
    setRevealed(false);
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-line bg-surface/50 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Round" : "Ronda"} {challengeIndex + 1} / {ARENA_CHALLENGES.length}
            </p>
            <h4 className="mt-1 text-[calc(14px*var(--ts))] font-semibold text-fg">{bi(challenge.title, en)}</h4>
            <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              <span className="text-fg-faint">{en ? "Prompt: " : "Prompt: "}</span>{bi(challenge.prompt, en)}
            </p>
          </div>
          <button
            type="button"
            onClick={nextRound}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-[calc(11.5px*var(--ts))] text-fg-muted hover:text-fg"
          >
            <RotateCcw size={11} aria-hidden="true" /> {en ? "Another round" : "Outra ronda"}
          </button>
        </div>

        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {challenge.responses.map((response, index) => {
            const letter = String.fromCharCode(65 + index);
            const score = scoreFor(response.id);
            return (
              <div key={response.id} className="flex flex-col rounded-lg border border-line bg-surface p-3">
                <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-accent">
                  {en ? "Answer" : "Resposta"} {letter}
                </p>
                <p className="mt-1.5 flex-1 whitespace-pre-line text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {bi(response.text, en)}
                </p>
                <label className="mt-3 block">
                  <span className="flex items-center justify-between text-[calc(11px*var(--ts))] text-fg-faint">
                    {en ? "Your score" : "A tua pontuação"}
                    <span className="font-mono text-fg">{score} / 5</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={5}
                    step={1}
                    value={score}
                    onChange={(event) => {
                      setVotes((current) => ({ ...current, [response.id]: Number(event.target.value) }));
                      setRevealed(false);
                    }}
                    aria-label={`${en ? "Score for answer" : "Pontuação da resposta"} ${letter}`}
                    className="mt-1 w-full accent-[var(--accent)]"
                  />
                </label>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-[calc(12px*var(--ts))] font-semibold text-accent-ink hover:brightness-105"
          >
            <FlaskConical size={12} aria-hidden="true" /> {en ? "Reveal scoreboard" : "Revelar placar"}
          </button>
          {revealed && (
            <SaveToWorkspaceButton
              title={`${en ? "Synthetic arena" : "Arena sintética"} — ${bi(challenge.title, en)}`}
              slug={`ai-arena-${challenge.id}`}
              kind="note"
              note={`${en ? "Scores" : "Pontuações"}: ${ranking
                .map((entry) => `${entry.id.toUpperCase()}=${entry.average}`)
                .join(", ")} · ${en ? "synthetic answers written by DevDocX" : "respostas sintéticas escritas pelo DevDocX"}`}
              compact
            />
          )}
        </div>

        {revealed && (
          <div className="mt-3 space-y-2 border-t border-line pt-3" aria-live="polite">
            <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Your ranking (single voter)" : "A tua classificação (um só votante)"}
            </p>
            {ranking.map((entry, position) => (
              <div key={entry.id} className="flex items-center gap-2">
                <span className="w-6 font-mono text-[calc(11px*var(--ts))] text-fg-faint">
                  {position + 1}º
                </span>
                <span className="w-20 font-mono text-[calc(11px*var(--ts))] text-fg">
                  {en ? "Answer" : "Resposta"} {entry.id.toUpperCase()}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(entry.average / 5) * 100}%` }}
                  />
                </div>
                <span className="w-10 text-right font-mono text-[calc(11px*var(--ts))] text-fg-muted">
                  {entry.average}/5
                </span>
              </div>
            ))}
            <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
              {en
                ? "All answers are original texts written by DevDocX for this demo; no model generated them. The blind-voting idea is inspired by Gambiarra LLM Club and Gambiarra Arena."
                : "Todas as respostas são textos originais escritos pelo DevDocX para esta demo; nenhum modelo as gerou. A ideia de votação cega é inspirada no Gambiarra LLM Club e na Gambiarra Arena."}{" "}
              <Link href="/resources/gambiarra-arena" className="text-accent underline underline-offset-2">Gambiarra Arena</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Public components                                                          */
/* -------------------------------------------------------------------------- */

export function AiDemo({
  id,
  apiItems,
  compact = false,
}: {
  id: AiDemoId;
  apiItems: ApiRadarItem[];
  compact?: boolean;
}) {
  const body = (() => {
    switch (id) {
      case "prompt-workbench":
        return <PromptWorkbenchDemo />;
      case "local-fit":
        return <LocalFitDemo />;
      case "api-radar":
        return <ApiRadarDemo apiItems={apiItems} />;
      case "eval-planner":
        return <EvalPlannerDemo />;
      case "arena-vote":
        return <ArenaVoteDemo />;
      case "injection-sim":
        return <InjectionSimulator compact={compact} />;
    }
  })();

  return (
    <DemoShell id={id} compact={compact}>
      {body}
    </DemoShell>
  );
}

export function AiHubDemos({
  initialDemo,
  apiItems,
}: {
  initialDemo?: AiDemoId;
  apiItems: ApiRadarItem[];
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [demo, setDemo] = useState<AiDemoId>(initialDemo ?? "prompt-workbench");

  function select(next: AiDemoId) {
    setDemo(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("demo", next);
      window.history.replaceState(null, "", url);
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/30 p-4 sm:p-5">
      <div role="tablist" aria-label={en ? "AI demonstrations" : "Demonstrações de IA"} className="flex flex-wrap gap-1.5 border-b border-line pb-3">
        {AI_DEMO_IDS.map((id) => {
          const active = id === demo;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`ai-tab-${id}`}
              aria-selected={active}
              aria-controls="ai-demo-panel"
              onClick={() => select(id)}
              className={clsx(
                "rounded-lg border px-3 py-1.5 text-[calc(12px*var(--ts))] font-medium transition",
                active
                  ? "border-accent/60 bg-accent/10 text-accent"
                  : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
              )}
            >
              {bi(AI_DEMO_META[id].title, en)}
            </button>
          );
        })}
      </div>
      <div id="ai-demo-panel" role="tabpanel" aria-labelledby={`ai-tab-${demo}`} className="mt-4">
        <AiDemo id={demo} apiItems={apiItems} />
      </div>
    </div>
  );
}
