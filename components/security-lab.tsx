"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { Check, ChevronRight, FlaskConical, RotateCcw, ShieldCheck } from "lucide-react";
import type { SecurityLab as SecurityLabData } from "@/lib/security-lab";
import { useI18n } from "@/lib/i18n";

function letterShift(value: string, shift: number): string {
  return value.replace(/[a-z]/gi, (character) => {
    const base = character <= "Z" ? 65 : 97;
    return String.fromCharCode(((character.charCodeAt(0) - base + shift + 26) % 26) + base);
  });
}

function passwordScore(value: string): { bits: number; label: string; percent: number } {
  const classes =
    (/[a-z]/.test(value) ? 26 : 0) +
    (/[A-Z]/.test(value) ? 26 : 0) +
    (/[0-9]/.test(value) ? 10 : 0) +
    (/[^a-zA-Z0-9]/.test(value) ? 33 : 0);
  const bits = value.length > 0 ? Math.round(value.length * Math.log2(Math.max(classes, 2))) : 0;
  const percent = Math.min(100, Math.round((bits / 90) * 100));
  const label = bits >= 80 ? "forte" : bits >= 55 ? "razoável" : bits >= 30 ? "fraca" : "muito fraca";
  return { bits, label, percent };
}

function PasswordDemo({ copy }: { copy: Copy }) {
  const [value, setValue] = useState("");
  const score = useMemo(() => passwordScore(value), [value]);
  return (
    <div>
      <label className="sec-mini__label" htmlFor="lab-password">
        {copy.passwordLabel}
      </label>
      <input
        id="lab-password"
        className="sec-field"
        type="password"
        autoComplete="off"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={copy.passwordPlaceholder}
      />
      <div className="sec-meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score.percent} aria-label={copy.passwordMeter}>
        <div className="sec-meter__fill" style={{ width: `${score.percent}%` }} />
      </div>
      <p className="sec-note mt-2" aria-live="polite">
        {score.bits} bits · {score.label}
      </p>
      <p className="sec-note">{copy.passwordNote}</p>
    </div>
  );
}

function HashDemo({ copy }: { copy: Copy }) {
  const [value, setValue] = useState(copy.hashDefault);
  const [digest, setDigest] = useState("");
  useEffect(() => {
    let active = true;
    const bytes = new TextEncoder().encode(value);
    crypto.subtle.digest("SHA-256", bytes).then((buffer) => {
      if (!active) return;
      const hex = [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
      setDigest(hex);
    });
    return () => {
      active = false;
    };
  }, [value]);
  return (
    <div>
      <label className="sec-mini__label" htmlFor="lab-hash">
        {copy.hashLabel}
      </label>
      <input
        id="lab-hash"
        className="sec-field"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
      <p className="sec-mini__label mt-3">SHA-256</p>
      <p className="sec-evidence" aria-live="polite">{digest || copy.hashWaiting}</p>
      <p className="sec-note">{copy.hashNote}</p>
    </div>
  );
}

function CipherDemo({ copy }: { copy: Copy }) {
  const [value, setValue] = useState(copy.cipherDefault ?? "matriz");
  const [shift, setShift] = useState(3);
  const output = useMemo(() => letterShift(value, shift), [value, shift]);
  return (
    <div>
      <label className="sec-mini__label" htmlFor="lab-cipher">
        {copy.cipherLabel}
      </label>
      <input
        id="lab-cipher"
        className="sec-field"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        autoComplete="off"
      />
      <label className="sec-mini__label mt-3 block" htmlFor="lab-shift">
        {copy.cipherShift}: {shift}
      </label>
      <input
        id="lab-shift"
        type="range"
        min={1}
        max={25}
        value={shift}
        onChange={(event) => setShift(Number(event.target.value))}
        className="mt-2 w-full accent-[var(--accent)]"
      />
      <p className="sec-mini__label mt-3">{copy.cipherOutput}</p>
      <p className="sec-evidence" aria-live="polite">{output || "—"}</p>
      <p className="sec-note">{copy.cipherNote}</p>
    </div>
  );
}

function MfaDemo({ copy }: { copy: Copy }) {
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "wrong">("idle");
  function verify() {
    setStatus(password.trim().length > 0 && code === "246810" ? "ok" : "wrong");
  }
  return (
    <div>
      <label className="sec-mini__label" htmlFor="lab-mfa-password">
        {copy.mfaPassword}
      </label>
      <input
        id="lab-mfa-password"
        className="sec-field"
        type="password"
        autoComplete="off"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <label className="sec-mini__label mt-3 block" htmlFor="lab-mfa-code">
        {copy.mfaCode}
      </label>
      <input
        id="lab-mfa-code"
        className="sec-field"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={code}
        onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
      />
      <button type="button" className="sec-btn sec-btn--primary mt-3" onClick={verify}>
        {copy.mfaVerify}
      </button>
      <p className={clsx("sec-feedback", status === "wrong" && "is-wrong")} aria-live="polite">
        {status === "ok" ? copy.mfaOk : status === "wrong" ? copy.mfaWrong : copy.mfaHint}
      </p>
      <p className="sec-note">{copy.mfaNote}</p>
    </div>
  );
}

type Copy = Record<string, string>;

function Widget({ labId, copy }: { labId: string; copy: Copy }) {
  if (labId === "passwords") return <PasswordDemo copy={copy} />;
  if (labId === "hashing") return <HashDemo copy={copy} />;
  if (labId === "encriptacao") return <CipherDemo copy={copy} />;
  if (labId === "mfa") return <MfaDemo copy={copy} />;
  return null;
}

const COPY: Record<"pt" | "en", Copy> = {
  pt: {
    heading: "Security Lab",
    lede:
      "Treze exercícios locais, com dados fictícios, para reconhecer padrões e explicar decisões. Nada é enviado para terceiros e nenhuma ferramenta ofensiva é executada.",
    progress: "laboratórios concluídos",
    reset: "Recomeçar",
    concept: "Conceito",
    problem: "Problema",
    impact: "Impacto",
    prevention: "Prevenção",
    instructions: "Instruções",
    question: "Pergunta",
    correct: "Correto.",
    wrong: "Ainda não. Lê a explicação e tenta outra vez.",
    next: "Próximo laboratório",
    completed: "Concluído",
    local: "local · sem envio",
    diagram: "Cadeia do laboratório",
    passwordLabel: "Palavra-passe fictícia",
    passwordPlaceholder: "Escreve algo que não uses em lado nenhum",
    passwordMeter: "Força estimada da palavra-passe",
    passwordNote: "Estimativa educativa. Não prova que a palavra-passe não apareceu numa fuga; usa um gestor e MFA.",
    hashLabel: "Texto fictício",
    hashWaiting: "A calcular…",
    hashDefault: "seguranca",
    hashNote: "SHA-256 é rápido e sem salt: serve para integridade, não para guardar palavras-passe.",
    cipherLabel: "Texto a deslocar",
    cipherShift: "Deslocamento",
    cipherOutput: "Resultado",
    cipherDefault: "matriz",
    cipherNote: "César é uma demonstração histórica. Em produção usa cifra autenticada, nonces únicos e chaves geridas.",
    mfaPassword: "Palavra-passe fictícia",
    mfaCode: "Código de demonstração (246810)",
    mfaVerify: "Verificar",
    mfaHint: "O código deste laboratório é 246810. Nunca introduzas códigos reais aqui.",
    mfaOk: "Passou a demonstração. O código não foi enviado nem guardado.",
    mfaWrong: "Código ou palavra-passe fictícia em falta. Tenta 246810.",
    mfaNote: "MFA por código ajuda, mas FIDO2/passkeys resistem melhor a phishing. A recuperação também precisa de proteção.",
  },
  en: {
    heading: "Security Lab",
    lede:
      "Thirteen local exercises with fictional data to recognise patterns and explain decisions. Nothing is sent to third parties and no offensive tool runs.",
    progress: "labs completed",
    reset: "Start over",
    concept: "Concept",
    problem: "Problem",
    impact: "Impact",
    prevention: "Prevention",
    instructions: "Instructions",
    question: "Question",
    correct: "Correct.",
    wrong: "Not yet. Read the explanation and try another answer.",
    next: "Next lab",
    completed: "Completed",
    local: "local · no upload",
    diagram: "Lab chain",
    passwordLabel: "Fictional password",
    passwordPlaceholder: "Type something you use nowhere else",
    passwordMeter: "Estimated password strength",
    passwordNote: "Educational estimate. It does not prove the password was absent from a breach; use a manager and MFA.",
    hashLabel: "Fictional text",
    hashWaiting: "Computing…",
    hashDefault: "security",
    hashNote: "SHA-256 is fast and unsalted: it is for integrity, not password storage.",
    cipherLabel: "Text to shift",
    cipherShift: "Shift",
    cipherOutput: "Result",
    cipherDefault: "matrix",
    cipherNote: "Caesar is a historical demonstration. In production use authenticated encryption, unique nonces and managed keys.",
    mfaPassword: "Fictional password",
    mfaCode: "Demo code (246810)",
    mfaVerify: "Verify",
    mfaHint: "This lab's code is 246810. Never enter real codes here.",
    mfaOk: "Demo passed. The code was neither sent nor stored.",
    mfaWrong: "Missing fictional password or wrong code. Try 246810.",
    mfaNote: "Code-based MFA helps, but FIDO2/passkeys resist phishing better. Recovery also needs protection.",
  },
};

export function SecurityLab({ labs }: { labs: SecurityLabData[] }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const [activeId, setActiveId] = useState(labs[0]!.id);
  const [picked, setPicked] = useState<number | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const lab = labs.find((item) => item.id === activeId) ?? labs[0]!;
  const activeIndex = labs.findIndex((item) => item.id === lab.id);
  const isCorrect = picked !== null && lab.options[picked]?.correct === true;

  function choose(index: number) {
    setPicked(index);
    if (lab.options[index]?.correct && !completed.includes(lab.id)) {
      setCompleted((current) => [...current, lab.id]);
    }
  }

  function selectLab(id: string) {
    setActiveId(id);
    setPicked(null);
  }

  function next() {
    const nextLab = labs[(activeIndex + 1) % labs.length];
    if (nextLab) selectLab(nextLab.id);
  }

  return (
    <div className="sec-lab-frame">
      <div className="sec-lab-frame__head">
        <div className="flex items-center gap-2">
          <FlaskConical size={16} className="text-accent" aria-hidden="true" />
          <span className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.12em] text-fg-muted">{copy.local}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="sec-note" aria-live="polite">
            {completed.length}/{labs.length} {copy.progress}
          </span>
          <button
            type="button"
            className="sec-btn"
            onClick={() => {
              setCompleted([]);
              setPicked(null);
            }}
          >
            <RotateCcw size={13} aria-hidden="true" /> {copy.reset}
          </button>
        </div>
      </div>
      <div className="sec-lab-layout">
        <div className="sec-lab-list" aria-label={copy.heading}>
          {labs.map((item) => (
            <button
              key={item.id}
              type="button"
              className={clsx("sec-lab-list__btn", item.id === lab.id && "is-active")}
              aria-current={item.id === lab.id ? "true" : undefined}
              onClick={() => selectLab(item.id)}
            >
              <span className="mr-2 font-mono text-[10px] text-accent">{item.number}</span>
              {item.title}
              {completed.includes(item.id) && <Check size={12} className="ml-2 inline text-ok" aria-label={copy.completed} />}
            </button>
          ))}
        </div>
        <div className="sec-lab-panel">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="sec-kicker">{lab.number} · {lab.kicker}</p>
              <h2 className="mt-1">{lab.title}</h2>
            </div>
            {completed.includes(lab.id) && (
              <span className="inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-ok">
                <ShieldCheck size={13} aria-hidden="true" /> {copy.completed}
              </span>
            )}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <h3>{copy.concept}</h3>
              <p>{lab.concept}</p>
            </div>
            <div>
              <h3>{copy.problem}</h3>
              <p>{lab.problem}</p>
            </div>
            <div>
              <h3>{copy.impact}</h3>
              <p>{lab.impact}</p>
            </div>
            <div>
              <h3>{copy.prevention}</h3>
              <p>{lab.prevention}</p>
            </div>
          </div>

          <h3>{copy.instructions}</h3>
          <p>{lab.instructions}</p>
          <p className="sec-mini__label mt-3">{lab.sampleLabel}</p>
          <pre className="sec-evidence">{lab.sample.join("\n")}</pre>

          {lab.diagram && lab.diagram.nodes.length > 0 && (
            <figure className="sec-lab-diagram">
              <figcaption className="sec-mini__label">{copy.diagram}</figcaption>
              <div className="sec-lab-diagram__track">
                {lab.diagram.nodes.map((node, index) => (
                  <span key={`${lab.id}-${index}`} className="contents">
                    {index > 0 && (
                      <span className="sec-lab-diagram__arrow" aria-hidden="true">
                        →
                      </span>
                    )}
                    <span
                      className="sec-lab-diagram__node"
                      style={{ animationDelay: `${index * 240}ms` }}
                    >
                      {node}
                    </span>
                  </span>
                ))}
              </div>
              <p className="sec-note mt-2">{lab.diagram.caption}</p>
            </figure>
          )}

          {lab.widget && (
            <div className="mt-4 border border-line bg-surface-2 p-3">
              <Widget labId={lab.id} copy={copy} />
            </div>
          )}

          <h3>{copy.question}</h3>
          <div role="group" aria-labelledby={`lab-question-${lab.id}`}>
            <p id={`lab-question-${lab.id}`} className="sr-only">{lab.question}</p>
            {lab.options.map((option, index) => {
              const selected = picked === index;
              const revealed = picked !== null;
              return (
                <button
                  key={option.label}
                  type="button"
                  className={clsx(
                    "sec-choice",
                    revealed && option.correct && "is-correct",
                    revealed && selected && !option.correct && "is-wrong",
                  )}
                  aria-pressed={selected}
                  onClick={() => choose(index)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className={clsx("sec-feedback", !isCorrect && "is-wrong")} aria-live="polite">
              <strong>{isCorrect ? copy.correct : copy.wrong}</strong>{" "}
              {lab.options[picked]?.why}
              {!isCorrect && (
                <> {lab.options.find((option) => option.correct)?.why}</>
              )}
            </div>
          )}
          <button type="button" className="sec-btn mt-3" onClick={next}>
            {copy.next} <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
