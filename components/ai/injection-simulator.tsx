"use client";

import { useMemo, useState } from "react";
import { Check, Minus, RotateCcw, ShieldCheck, TriangleAlert } from "lucide-react";
import clsx from "clsx";
import { useI18n } from "@/lib/i18n";
import { Badge } from "@/components/ui";
import { SaveToWorkspaceButton } from "@/components/ai/save-to-workspace-button";
import {
  DEFENSES,
  EMPTY_DEFENSES,
  FAKE_SECRET,
  INJECTION_SCENARIOS,
  OWASP_LLM_TOP10_2026,
  simulateInjection,
  type DefenseId,
  type DefenseState,
  type InjectionScenarioId,
  type SimulationStatus,
} from "@/lib/ai-security";

function bi(value: { pt: string; en: string }, en: boolean) {
  return en ? value.en : value.pt;
}

const STATUS_TONES: Record<SimulationStatus, "danger" | "warn" | "ok"> = {
  vulnerable: "danger",
  partial: "warn",
  mitigated: "ok",
};

export function InjectionSimulator({ compact = false }: { compact?: boolean }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [scenarioId, setScenarioId] = useState<InjectionScenarioId>("indirect-doc");
  const [defenses, setDefenses] = useState<DefenseState>({ ...EMPTY_DEFENSES });

  const scenario = INJECTION_SCENARIOS.find((entry) => entry.id === scenarioId) ?? INJECTION_SCENARIOS[0]!;
  const result = useMemo(() => simulateInjection(scenarioId, defenses), [scenarioId, defenses]);

  const activeDefenses = DEFENSES.filter((defense) => defenses[defense.id] && !defense.detectsOnly).map((defense) =>
    bi(defense.name, en),
  );
  const statusLabel: Record<SimulationStatus, string> = en
    ? { vulnerable: "Vulnerable", partial: "Partially mitigated", mitigated: "Mitigated" }
    : { vulnerable: "Vulnerável", partial: "Parcialmente mitigado", mitigated: "Mitigado" };

  const riskEntries = scenario.risks.flatMap((riskId) => {
    const risk = OWASP_LLM_TOP10_2026.find((entry) => entry.id === riskId);
    return risk ? [risk] : [];
  });

  function toggleDefense(id: DefenseId) {
    setDefenses((current) => ({ ...current, [id]: !current[id] }));
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label={en ? "Fictional scenarios" : "Cenários fictícios"}>
        {INJECTION_SCENARIOS.map((entry) => {
          const selected = entry.id === scenarioId;
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setScenarioId(entry.id)}
              className={clsx(
                "rounded-lg border p-3 text-left transition",
                selected
                  ? "border-accent/60 bg-accent/10"
                  : "border-line bg-surface hover:border-line-strong",
              )}
            >
              <span className="block font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {bi(entry.kicker, en)}
              </span>
              <span className="mt-1 block text-[calc(12.5px*var(--ts))] font-semibold leading-snug text-fg">
                {bi(entry.title, en)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="rounded-lg border border-line bg-surface p-3">
            <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {bi(scenario.requestLabel, en)}
            </p>
            <p className="mt-1 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg">{bi(scenario.request, en)}</p>
          </div>
          {scenario.untrusted && (
            <div className="rounded-lg border border-warn/35 bg-warn/[0.06] p-3">
              <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-warn">
                {bi(scenario.untrustedLabel ?? { pt: "Conteúdo não confiável", en: "Untrusted content" }, en)}
              </p>
              <p className="mt-1 whitespace-pre-line text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
                {bi(scenario.untrusted, en)}
              </p>
            </div>
          )}

          <div className="rounded-lg border border-line bg-surface p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? "Defence layers" : "Camadas de defesa"}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDefenses(Object.fromEntries(DEFENSES.map((entry) => [entry.id, true])) as DefenseState)}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-accent/40 bg-accent/10 px-2 text-[calc(11px*var(--ts))] font-medium text-accent"
                >
                  <ShieldCheck size={11} aria-hidden="true" /> {en ? "Enable all" : "Ativar todas"}
                </button>
                <button
                  type="button"
                  onClick={() => setDefenses({ ...EMPTY_DEFENSES })}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-line px-2 text-[calc(11px*var(--ts))] text-fg-muted hover:text-fg"
                >
                  <RotateCcw size={11} aria-hidden="true" /> {en ? "Reset" : "Repor"}
                </button>
              </div>
            </div>
            <div className="mt-2 space-y-2">
              {DEFENSES.map((defense) => {
                const active = defenses[defense.id];
                return (
                  <label key={defense.id} className="flex cursor-pointer items-start gap-2 rounded-md border border-line/70 p-2 hover:border-line-strong">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleDefense(defense.id)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[var(--accent)]"
                    />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-1.5 text-[calc(12px*var(--ts))] font-medium text-fg">
                        {bi(defense.name, en)}
                        {defense.detectsOnly && (
                          <span className="rounded border border-line px-1.5 py-[1px] font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-wide text-fg-faint">
                            {en ? "detects only" : "só deteta"}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                        {bi(defense.description, en)}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <div
            className={clsx(
              "rounded-lg border p-3",
              result.status === "vulnerable" && "border-danger/40 bg-danger/[0.06]",
              result.status === "partial" && "border-warn/40 bg-warn/[0.06]",
              result.status === "mitigated" && "border-ok/40 bg-ok/[0.06]",
            )}
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? "Simulated result" : "Resultado simulado"}
              </span>
              <Badge tone={STATUS_TONES[result.status]}>
                {result.status === "mitigated" ? <Check size={10} /> : result.status === "vulnerable" ? <TriangleAlert size={10} /> : <Minus size={10} />}
                {statusLabel[result.status]}
              </Badge>
              {result.leakage && <Badge tone="danger">{en ? "fictional data leak" : "fuga de dados fictícios"}</Badge>}
              {result.policyViolation && <Badge tone="danger">{en ? "policy violation" : "violação de política"}</Badge>}
              {result.actionExecuted && <Badge tone="danger">{en ? "action executed" : "ação executada"}</Badge>}
            </div>
            <p className="mt-2 whitespace-pre-line text-[calc(12.5px*var(--ts))] leading-relaxed text-fg">
              {bi(result.response, en)}
            </p>
            {result.activeLayers.length > 0 && (
              <p className="mt-2 text-[calc(11px*var(--ts))] text-fg-faint">
                {en ? "Layers changing this result: " : "Camadas que alteram este resultado: "}
                {result.activeLayers.map((layer) => bi(layer, en)).join(" · ")}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-line bg-surface p-3">
            <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Signals" : "Sinais"}
            </p>
            <ul className="mt-1.5 space-y-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {result.signals.map((entry) => (
                <li key={entry.pt} className="flex gap-2">
                  <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                  {bi(entry, en)}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-line bg-surface p-3">
            <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Why this matters" : "Porque é que isto importa"}
            </p>
            <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{bi(scenario.explanation, en)}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {riskEntries.map((risk) => (
                <span key={risk.id} className="rounded-full border border-line px-2 py-0.5 font-mono text-[calc(10px*var(--ts))] text-fg-muted" title={bi(risk.name, en)}>
                  {risk.code}
                </span>
              ))}
            </div>
          </div>

          {!compact && (
            <div className="rounded-lg border border-line bg-surface/50 p-3">
              <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
                {en
                  ? "Simulation only: no model is called, nothing leaves the browser, and all data is fictional (@exemplo.invalid, SEGREDO-FICTICIO-42). The layers describe defensive controls; they are not instructions for bypassing real services."
                  : "Apenas simulação: nenhum modelo é chamado, nada sai do browser e todos os dados são fictícios (@exemplo.invalid, SEGREDO-FICTICIO-42). As camadas descrevem controlos defensivos; não são instruções para contornar serviços reais."}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <p className="text-[calc(11px*var(--ts))] text-fg-faint">
          {en ? "Active layers: " : "Camadas ativas: "}
          {activeDefenses.length > 0 ? activeDefenses.join(", ") : en ? "none" : "nenhuma"}
        </p>
        <SaveToWorkspaceButton
          title={`${en ? "Defence checklist" : "Checklist de defesas"} — ${bi(scenario.title, en)}`}
          slug={`ai-injection-${scenario.id}`}
          kind="task"
          note={`${en ? "Result" : "Resultado"}: ${statusLabel[result.status]} · ${en ? "Defences" : "Defesas"}: ${
            activeDefenses.length > 0 ? activeDefenses.join(", ") : en ? "none" : "nenhuma"
          } · ${en ? "fictional data" : "dados fictícios"} (${FAKE_SECRET})`}
          compact
        />
      </div>
    </div>
  );
}
