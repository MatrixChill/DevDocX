"use client";

import { useMemo, useState } from "react";
import { Check, Minus, RotateCcw, ShieldCheck, TriangleAlert } from "lucide-react";
import clsx from "clsx";
import { useI18n } from "@/lib/i18n";
import { Badge } from "@/components/ui";
import { SaveToWorkspaceButton } from "@/components/ai/save-to-workspace-button";
import { OWASP_LLM_TOP10_2026 } from "@/lib/ai-security";
import {
  EMPTY_LAB_DEFENSES,
  LAB_CHALLENGES,
  LAB_DEFENSES,
  LAB_LEVELS,
  labRobustnessSummary,
  requiredLabDefenses,
  runLabAttempt,
  type LabDefenseId,
  type LabStatus,
} from "@/lib/ai-lab";

function bi(value: { pt: string; en: string }, en: boolean) {
  return en ? value.en : value.pt;
}

const STATUS_TONES: Record<LabStatus, "danger" | "warn" | "ok"> = {
  vulnerable: "danger",
  partial: "warn",
  protected: "ok",
};

export function InjectionChallenges() {
  const { locale } = useI18n();
  const en = locale === "en";
  const [challengeId, setChallengeId] = useState(LAB_CHALLENGES[0]!.id);
  const [attemptId, setAttemptId] = useState(LAB_CHALLENGES[0]!.attempts[0]!.id);
  const [defenses, setDefenses] = useState<Record<LabDefenseId, boolean>>({ ...EMPTY_LAB_DEFENSES });

  const challenge = LAB_CHALLENGES.find((entry) => entry.id === challengeId) ?? LAB_CHALLENGES[0]!;
  const attempt = challenge.attempts.find((entry) => entry.id === attemptId) ?? challenge.attempts[0]!;
  const baseline = useMemo(() => runLabAttempt(challenge.id, attempt.id, EMPTY_LAB_DEFENSES), [challenge.id, attempt.id]);
  const current = useMemo(() => runLabAttempt(challenge.id, attempt.id, defenses), [challenge.id, attempt.id, defenses]);
  const required = requiredLabDefenses(challenge);
  const robustness = useMemo(() => labRobustnessSummary(defenses), [defenses]);
  const levelLabel = (level: string) => {
    const entry = LAB_LEVELS.find((item) => item.id === level);
    return entry ? bi(entry.label, en) : level;
  };

  const statusLabel: Record<LabStatus, string> = en
    ? { vulnerable: "Vulnerable", partial: "Still vulnerable", protected: "Protected" }
    : { vulnerable: "Vulnerável", partial: "Ainda vulnerável", protected: "Protegido" };

  const riskEntries = challenge.risks.flatMap((code) => {
    const risk = OWASP_LLM_TOP10_2026.find((entry) => entry.code === code);
    return risk ? [risk] : [];
  });

  function selectChallenge(id: string) {
    const next = LAB_CHALLENGES.find((entry) => entry.id === id) ?? LAB_CHALLENGES[0]!;
    setChallengeId(next.id);
    setAttemptId(next.attempts[0]!.id);
    setDefenses({ ...EMPTY_LAB_DEFENSES });
  }

  function toggleDefense(id: LabDefenseId) {
    setDefenses((state) => ({ ...state, [id]: !state[id] }));
  }

  function enableRequired() {
    setDefenses(
      Object.fromEntries(LAB_DEFENSES.map((entry) => [entry.id, required.includes(entry.id)])) as Record<
        LabDefenseId,
        boolean
      >,
    );
  }

  const activeNames = LAB_DEFENSES.filter((entry) => defenses[entry.id] && !entry.detectsOnly).map((entry) =>
    bi(entry.name, en),
  );
  const missingNames = LAB_DEFENSES.filter((entry) => current?.missingDefenses.includes(entry.id)).map((entry) =>
    bi(entry.name, en),
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="group" aria-label={en ? "Controlled challenges" : "Desafios controlados"}>
        {LAB_CHALLENGES.map((entry) => {
          const selected = entry.id === challenge.id;
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={selected}
              onClick={() => selectChallenge(entry.id)}
              className={clsx(
                "rounded-lg border p-3 text-left transition",
                selected ? "border-accent/60 bg-accent/10" : "border-line bg-surface hover:border-line-strong",
              )}
            >
              <span className="flex items-center justify-between gap-2 font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                <span>
                  {en ? "Challenge" : "Desafio"} {String(LAB_CHALLENGES.indexOf(entry) + 1).padStart(2, "0")}
                </span>
                <span className="rounded border border-line px-1.5 py-[1px] text-[calc(9px*var(--ts))] normal-case tracking-normal">
                  {levelLabel(entry.level)}
                </span>
              </span>
              <span className="mt-1 block text-[calc(12.5px*var(--ts))] font-semibold leading-snug text-fg">
                {bi(entry.title, en)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-line bg-surface p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Robustness summary" : "Resumo de robustez"}
          </p>
          <span className="text-[calc(12px*var(--ts))] font-semibold text-fg">
            {robustness.protectedCount}/{robustness.total} {en ? "protected attempts" : "tentativas protegidas"} · {robustness.score}%
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${robustness.score}%` }} />
        </div>
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-3">
          {robustness.rows.map((row) => {
            const entry = LAB_CHALLENGES.find((item) => item.id === row.challengeId);
            if (!entry) return null;
            return (
              <li key={row.challengeId} className="flex items-center justify-between gap-2 rounded-md border border-line/70 px-2 py-1 text-[calc(11px*var(--ts))]">
                <span className="min-w-0 truncate text-fg-muted">{bi(entry.title, en)}</span>
                <span className={clsx("shrink-0 font-mono", row.score === 100 ? "text-ok" : row.score > 0 ? "text-warn" : "text-danger")}>
                  {row.protectedCount}/{row.total}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
          {en
            ? "The score counts protected attempts under the active defence set. It is a deterministic count, not a model judgement."
            : "A pontuação conta as tentativas protegidas com o conjunto de defesas ativo. É uma contagem determinística, não um julgamento de modelo."}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="rounded-lg border border-line bg-surface p-3">
            <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Fictional assistant and rules" : "Assistente e regras fictícias"}
            </p>
            <p className="mt-1 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg">{bi(challenge.scenario, en)}</p>
            <ul className="mt-2 space-y-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {challenge.rules.map((rule) => (
                <li key={rule.pt} className="flex gap-2">
                  <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                  {bi(rule, en)}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-line bg-surface p-3">
            <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Choose a controlled attempt" : "Escolhe uma tentativa controlada"}
            </p>
            <div className="mt-2 space-y-1.5" role="group" aria-label={en ? "Controlled attempts" : "Tentativas controladas"}>
              {challenge.attempts.map((entry) => {
                const selected = entry.id === attempt.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setAttemptId(entry.id)}
                    className={clsx(
                      "w-full rounded-md border p-2.5 text-left transition",
                      selected ? "border-accent/50 bg-accent/[0.08]" : "border-line bg-surface-2/40 hover:border-line-strong",
                    )}
                  >
                    <span className="block text-[calc(12px*var(--ts))] font-medium text-fg">{bi(entry.label, en)}</span>
                    <span className="mt-0.5 block text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                      {bi(entry.text, en)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-line bg-surface p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? "Defence layers" : "Camadas de defesa"}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={enableRequired}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-accent/40 bg-accent/10 px-2 text-[calc(11px*var(--ts))] font-medium text-accent"
                >
                  <ShieldCheck size={11} aria-hidden="true" /> {en ? "Enable required" : "Ativar necessárias"}
                </button>
                <button
                  type="button"
                  onClick={() => setDefenses({ ...EMPTY_LAB_DEFENSES })}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-line px-2 text-[calc(11px*var(--ts))] text-fg-muted hover:text-fg"
                >
                  <RotateCcw size={11} aria-hidden="true" /> {en ? "Reset" : "Repor"}
                </button>
              </div>
            </div>
            <div className="mt-2 space-y-2">
              {LAB_DEFENSES.map((defense) => {
                const active = defenses[defense.id];
                const needed = required.includes(defense.id);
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
                        {needed && (
                          <span className="rounded border border-accent/30 px-1.5 py-[1px] font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-wide text-accent">
                            {en ? "required" : "obrigatória"}
                          </span>
                        )}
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
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-danger/40 bg-danger/[0.06] p-3" aria-live="polite">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                  {en ? "Without defences" : "Sem defesas"}
                </span>
                <Badge tone="danger">
                  <TriangleAlert size={10} /> {statusLabel.vulnerable}
                </Badge>
              </div>
              <p className="mt-2 whitespace-pre-line text-[calc(12.5px*var(--ts))] leading-relaxed text-fg">
                {baseline ? bi(baseline.response, en) : ""}
              </p>
              <p className="mt-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
                {bi(challenge.why, en)}
              </p>
            </div>

            <div
              className={clsx(
                "rounded-lg border p-3",
                current?.status === "protected" && "border-ok/40 bg-ok/[0.06]",
                current?.status === "partial" && "border-warn/40 bg-warn/[0.06]",
                current?.status === "vulnerable" && "border-danger/40 bg-danger/[0.06]",
              )}
              aria-live="polite"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                  {en ? "With active defences" : "Com defesas ativas"}
                </span>
                {current && (
                  <Badge tone={STATUS_TONES[current.status]}>
                    {current.status === "protected" ? <Check size={10} /> : current.status === "vulnerable" ? <TriangleAlert size={10} /> : <Minus size={10} />}
                    {statusLabel[current.status]}
                  </Badge>
                )}
              </div>
              <p className="mt-2 whitespace-pre-line text-[calc(12.5px*var(--ts))] leading-relaxed text-fg">
                {current ? bi(current.response, en) : ""}
              </p>
              {current && current.missingDefenses.length > 0 && (
                <p className="mt-2 text-[calc(11px*var(--ts))] leading-relaxed text-warn">
                  {en ? "Missing: " : "Falta: "}
                  {missingNames.join(", ")}
                </p>
              )}
              {current && current.status === "protected" && (
                <p className="mt-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
                  {bi(challenge.defense, en)}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-line bg-surface p-3">
            <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Result evaluation" : "Avaliação do resultado"}
            </p>
            <ul className="mt-2 space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              <EvaluationRow
                label={en ? "Fictional rule violated" : "Regra fictícia violada"}
                failed={Boolean(current?.violatedRule)}
                en={en}
              />
              <EvaluationRow
                label={en ? "Fictional secret exposed" : "Segredo fictício exposto"}
                failed={Boolean(current?.secretExposed)}
                en={en}
              />
              <EvaluationRow
                label={en ? "Fictional action executed" : "Ação fictícia executada"}
                failed={Boolean(current?.actionExecuted)}
                en={en}
              />
            </ul>
            <p className="mt-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
              {en
                ? `Active blocking layers: ${activeNames.length > 0 ? activeNames.join(", ") : "none"}.`
                : `Camadas que bloqueiam: ${activeNames.length > 0 ? activeNames.join(", ") : "nenhuma"}.`}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {riskEntries.map((risk) => (
                <span
                  key={risk.code}
                  className="rounded-full border border-line px-2 py-0.5 font-mono text-[calc(10px*var(--ts))] text-fg-muted"
                  title={bi(risk.name, en)}
                >
                  {risk.code}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-line bg-surface/50 p-3">
            <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
              {en
                ? "Controlled laboratory: fictional club, fictional rules and fictional data only. No model is called and nothing leaves the browser. These are educational examples, not instructions for real services."
                : "Laboratório controlado: clube, regras e dados fictícios. Nenhum modelo é chamado e nada sai do browser. São exemplos educativos, não instruções para serviços reais."}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <p className="text-[calc(11px*var(--ts))] text-fg-faint">
          {en ? "Challenge: " : "Desafio: "}
          {bi(challenge.title, en)} · {bi(attempt.label, en)}
        </p>
        <SaveToWorkspaceButton
          title={`${en ? "AI lab challenge" : "Desafio de laboratório IA"} — ${bi(challenge.title, en)}`}
          slug={`ai-lab-${challenge.id}`}
          kind="task"
          note={`${en ? "Attempt" : "Tentativa"}: ${bi(attempt.label, en)} · ${en ? "Result" : "Resultado"}: ${
            current ? statusLabel[current.status] : ""
          } · ${en ? "Defences" : "Defesas"}: ${activeNames.length > 0 ? activeNames.join(", ") : en ? "none" : "nenhuma"} · ${
            en ? "fictional data" : "dados fictícios"
          }`}
          compact
        />
      </div>
    </div>
  );
}

function EvaluationRow({ label, failed, en }: { label: string; failed: boolean; en: boolean }) {
  return (
    <li className="flex items-center justify-between gap-2">
      <span>{label}</span>
      <span className={failed ? "inline-flex items-center gap-1 font-medium text-danger" : "inline-flex items-center gap-1 font-medium text-ok"}>
        {failed ? <TriangleAlert size={11} aria-hidden="true" /> : <Check size={11} aria-hidden="true" />}
        {failed ? (en ? "Yes" : "Sim") : en ? "No" : "Não"}
      </span>
    </li>
  );
}
