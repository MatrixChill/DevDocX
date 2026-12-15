"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Compass, GraduationCap, Hammer, Sparkles, X } from "lucide-react";
import clsx from "clsx";
import { useI18n } from "@/lib/i18n";
import {
  recommend,
  saveProfile,
  skipOnboarding,
  useProfile,
  type Budget,
  type Experience,
  type Goal,
  type Level,
} from "@/lib/profile";

const OPEN_EVENT = "ddx-onboarding-open";

export function openOnboarding() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** Question 1 — how much programming the visitor already does. */
const EXPERIENCES: { id: Experience; label: string; labelEn: string; hint: string; hintEn: string; level: Level }[] = [
  { id: "never", label: "Nunca programei", labelEn: "I have never coded", hint: "Começamos pelo que é um programa e pelo que instalar.", hintEn: "We start with what a program is and what to install.", level: "guided" },
  { id: "learning", label: "Estou a aprender", labelEn: "I am learning", hint: "Ordem sugerida e explicações curtas em cada passo.", hintEn: "A suggested order and short explanations at each step.", level: "guided" },
  { id: "projects", label: "Já desenvolvo projetos", labelEn: "I already build projects", hint: "Menos explicações, mais filtros e detalhe técnico.", hintEn: "Fewer explanations, more filters and technical detail.", level: "direct" },
  { id: "experienced", label: "Tenho bastante experiência", labelEn: "I am experienced", hint: "Densidade total, comandos e comparações à frente.", hintEn: "Full density, commands and comparisons first.", level: "direct" },
];

/** Question 2 — what the visitor wants to do, in everyday words. */
const GOALS: { id: Goal; label: string; labelEn: string; hint: string; hintEn: string; icon: typeof Compass }[] = [
  { id: "learn", label: "Aprender a programar", labelEn: "Learn to code", hint: "Do primeiro passo à primeira publicação.", hintEn: "From the first step to the first deploy.", icon: GraduationCap },
  { id: "websites", label: "Criar websites", labelEn: "Build websites", hint: "Frontend, design e publicação.", hintEn: "Frontend, design and publishing.", icon: Compass },
  { id: "apps", label: "Criar aplicações", labelEn: "Build applications", hint: "Backend, dados e telemóvel.", hintEn: "Backend, data and mobile.", icon: Hammer },
  { id: "ai", label: "Utilizar inteligência artificial", labelEn: "Use artificial intelligence", hint: "Assistentes, agentes e modelos.", hintEn: "Assistants, agents and models.", icon: Sparkles },
  { id: "design", label: "Melhorar o design", labelEn: "Improve design", hint: "Estilos, componentes e tipografia.", hintEn: "Styles, components and typography.", icon: Sparkles },
  { id: "tools", label: "Descobrir ferramentas", labelEn: "Discover tools", hint: "Comparar e escolher sem perder tempo.", hintEn: "Compare and choose without wasting time.", icon: Compass },
  { id: "unknown", label: "Ainda não sei", labelEn: "I am not sure yet", hint: "Mostra-me o essencial e eu decido depois.", hintEn: "Show me the essentials and I will decide later.", icon: Compass },
];

/** Question 3 — budget, stated plainly. */
const BUDGETS: { id: Budget; label: string; labelEn: string; hint: string; hintEn: string }[] = [
  { id: "free", label: "Sim, quero gastar zero", labelEn: "Yes, I want to spend nothing", hint: "Só opções gratuitas ou com plano gratuito real.", hintEn: "Only free options or ones with a real free plan." },
  { id: "mixed", label: "Aceito gratuitas e pagas", labelEn: "Free and paid are both fine", hint: "Mostrar pagas quando são claramente melhores.", hintEn: "Show paid options when they are clearly better." },
  { id: "any", label: "Não tenho preferência", labelEn: "No preference", hint: "Sem filtro de orçamento nas recomendações.", hintEn: "No budget filter on recommendations." },
];

export function Onboarding() {
  const router = useRouter();
  const { profile } = useProfile();
  const { locale } = useI18n();
  const en = locale === "en";
  const [manualOpen, setManualOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [level, setLevelChoice] = useState<Level>("guided");
  const [experience, setExperience] = useState<Experience>("never");
  const [goal, setGoal] = useState<Goal>("learn");
  const [budget, setBudget] = useState<Budget>("free");
  const dialogRef = useRef<HTMLDivElement>(null);
  // Never auto-open: the homepage stays fully explorable on first visit.
  const open = manualOpen;

  useEffect(() => {
    const onOpen = () => {
      if (profile) {
        setLevelChoice(profile.level);
        setExperience(profile.experience ?? (profile.level === "guided" ? "learning" : "projects"));
        setGoal(profile.goal);
        setBudget(profile.budget ?? (profile.freeOnly ? "free" : "mixed"));
      }
      setStep(0);
      setManualOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [profile]);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setManualOpen(false);
        skipOnboarding();
        return;
      }
      if (event.key !== "Tab") return;

      const root = dialogRef.current;
      if (!root) return;
      const focusable = [...root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )].filter((node) => node.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      previousFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  function close() {
    setManualOpen(false);
    skipOnboarding();
  }

  /** The last button says “see my DevDocX”, so it now goes to the trail the
   *  answers point to instead of closing on the same page. */
  function finish() {
    const next = {
      level,
      goal,
      interests: [],
      freeOnly: budget === "free",
      experience,
      budget,
      createdAt: new Date().toISOString(),
    };
    saveProfile(next);
    close();
    router.push(`/tutorials/${recommend(next).trail}`);
  }

  function chooseExperience(option: (typeof EXPERIENCES)[number]) {
    setExperience(option.id);
    setLevelChoice(option.level);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-100 flex items-end justify-center p-0 sm:items-center sm:p-6"
    >
      <button type="button" aria-label={en ? "Close" : "Fechar"} onClick={close} className="absolute inset-0 bg-bg-deep/75 backdrop-blur-md" />

      <div
        ref={dialogRef}
        tabIndex={-1}
        className="glass-panel anim-in relative z-10 max-h-[92dvh] w-full max-w-[720px] overflow-y-auto rounded-t-[24px] p-5 outline-none sm:rounded-[24px] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="kicker">{en ? "Three questions" : "Três perguntas"}</p>
            <h2 id="onboarding-title" className="t-page mt-1.5">
              {en ? "So the site speaks your language." : "Assim o site fala a tua língua."}
            </h2>
            <p className="t-small mt-1.5 max-w-[52ch]">
              {en
                ? "Optional, with no account and no sign-up. You can change everything later in Settings."
                : "Opcional, sem conta e sem registo. Podes mudar tudo depois em Preferências."}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={en ? "Skip personalisation" : "Saltar personalização"}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-fg-faint transition hover:text-fg"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={clsx("h-1 flex-1 rounded-full transition-all duration-300", i <= step ? "bg-accent" : "bg-line-strong")}
            />
          ))}
        </div>

        <p className="sr-only">{en ? `Question ${step + 1} of 3` : `Pergunta ${step + 1} de 3`}</p>

        {step === 0 && (
          <div className="mt-6">
            <p className="text-[calc(16px*var(--ts))] font-semibold">{en ? "Do you already know how to code?" : "Já sabes programar?"}</p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {EXPERIENCES.map((option) => (
                <ChoiceCard
                  key={option.id}
                  active={experience === option.id}
                  onClick={() => chooseExperience(option)}
                  title={en ? option.labelEn : option.label}
                  description={en ? option.hintEn : option.hint}
                />
              ))}
            </div>
            <p className="t-label mt-3">
              {en
                ? "There is no wrong answer. “I have never coded” only means more context on the pages."
                : "Não há resposta errada. «Nunca programei» só significa mais contexto nas páginas."}
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="mt-6">
            <p className="text-[calc(16px*var(--ts))] font-semibold">{en ? "What would you like to do?" : "O que gostarias de fazer?"}</p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {GOALS.map((option) => {
                const IconTag = option.icon;
                const active = goal === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setGoal(option.id)}
                    aria-pressed={active}
                    className={clsx(
                      "flex items-start gap-2.5 rounded-xl border p-3.5 text-left transition",
                      active ? "border-accent/50 bg-accent/[0.07]" : "border-line bg-surface/60 hover:border-line-strong",
                    )}
                  >
                    <IconTag size={16} className={active ? "mt-0.5 shrink-0 text-accent" : "mt-0.5 shrink-0 text-fg-faint"} />
                    <span className="min-w-0">
                      <span className="block text-[calc(14px*var(--ts))] font-medium">{en ? option.labelEn : option.label}</span>
                      <span className="mt-0.5 block text-[calc(12.5px*var(--ts))] leading-snug text-fg-muted">{en ? option.hintEn : option.hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6">
            <p className="text-[calc(16px*var(--ts))] font-semibold">{en ? "Do you prefer free tools?" : "Preferes ferramentas gratuitas?"}</p>
            <div className="mt-3 grid gap-2.5">
              {BUDGETS.map((option) => (
                <ChoiceCard
                  key={option.id}
                  active={budget === option.id}
                  onClick={() => setBudget(option.id)}
                  title={en ? option.labelEn : option.label}
                  description={en ? option.hintEn : option.hint}
                />
              ))}
            </div>
            <div className="mt-4 rounded-xl border border-line bg-surface/50 p-3.5 text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
              {en
                ? "DevDocX creates no account and keeps no history. These answers stay in your browser and only change the order of recommendations."
                : "O DevDocX não cria conta e não guarda histórico. Estas respostas ficam no teu browser e só alteram a ordem das recomendações."}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line px-3.5 text-[calc(13px*var(--ts))] text-fg-muted transition enabled:hover:text-fg disabled:opacity-40"
          >
            <ArrowLeft size={14} /> {en ? "Back" : "Voltar"}
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={close} className="px-2 text-[calc(13px*var(--ts))] text-fg-faint hover:text-fg">
              {en ? "Not now" : "Agora não"}
            </button>
            {step < 2 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-[calc(14px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
              >
                {en ? "Continue" : "Continuar"} <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={finish}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-[calc(14px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
              >
                {en ? "See my DevDocX" : "Ver o meu DevDocX"} <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChoiceCard({
  active,
  onClick,
  title,
  description,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        "group relative overflow-hidden rounded-xl border p-3.5 text-left transition",
        active
          ? "border-accent/50 bg-accent/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
          : "border-line bg-surface/60 hover:border-line-strong",
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-[calc(14px*var(--ts))] font-medium">{title}</span>
        <span
          className={clsx(
            "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
            active ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-transparent",
          )}
        >
          <Check size={11} strokeWidth={3} />
        </span>
      </span>
      <span className="mt-1 block text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{description}</span>
    </button>
  );
}
