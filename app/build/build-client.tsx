"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Download, Loader2, Sparkles, Wand2 } from "lucide-react";
import clsx from "clsx";
import type { ArchitectPlan } from "@/lib/architect";
import { addPlanToWorkspace, planMarkdown, readDraft, writeDraft, type BlueprintDraft } from "@/lib/blueprint";
import { ArchitectPlanView } from "@/components/architect-plan";
import { SelectControl } from "@/components/ui/select-control";
import { useI18n } from "@/lib/i18n";

type StyleOption = { id: string; name: string };

const EXAMPLES = {
  pt: [
    "Quero criar um antivírus defensivo",
    "Uma aplicação desktop para organizar ficheiros",
    "Uma aplicação mobile para treinos",
    "Um jogo 2D para o browser",
    "Um SaaS para pequenas clínicas",
    "Um editor de vídeo simples",
    "Um assistente de IA sobre os meus documentos",
    "Um sistema operativo para aprender",
  ],
  en: [
    "I want to build a defensive antivirus",
    "A desktop app to organise files",
    "A mobile app for workouts",
    "A 2D browser game",
    "A SaaS for small clinics",
    "A simple video editor",
    "An AI assistant over my documents",
    "An operating system to learn from",
  ],
};

const FEATURES = {
  pt: ["contas", "offline", "sincronização", "pagamentos", "tempo real", "multi-idioma"],
  en: ["accounts", "offline", "sync", "payments", "real time", "multi-language"],
};

const OS_OPTIONS = [
  { id: "win", pt: "Windows", en: "Windows" },
  { id: "mac", pt: "macOS", en: "macOS" },
  { id: "linux", pt: "Linux", en: "Linux" },
  { id: "android", pt: "Android", en: "Android" },
  { id: "ios", pt: "iOS", en: "iOS" },
];

const EXPERIENCE = [
  { id: "beginner" as const, pt: "Estou a começar", en: "I am starting" },
  { id: "intermediate" as const, pt: "Já fiz alguns projetos", en: "I have built some projects" },
  { id: "expert" as const, pt: "Trabalho nisto", en: "I work in this field" },
];

const STEP_LABELS = {
  pt: ["Ideia", "Requisitos", "Tecnologias", "Plano", "Tarefas"],
  en: ["Idea", "Requirements", "Technologies", "Plan", "Tasks"],
};

export function BuildClient({ initialIdea, styles }: { initialIdea: string; styles: StyleOption[] }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [draft, setDraft] = useState<BlueprintDraft>(() => readDraft());
  const [plan, setPlan] = useState<ArchitectPlan | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [saved, setSaved] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const createLock = useRef(false);
  const createdRef = useRef(false);
  const planPanel = useRef<HTMLDivElement>(null);
  const suggestedOs = useMemo(() => {
    const idea = draft.idea.toLowerCase();
    const found: string[] = [];
    if (/\bwindows\b|\bwin32\b/.test(idea)) found.push("win");
    if (/\bmacos\b|\bmac os\b|\bapple\b/.test(idea)) found.push("mac");
    if (/\blinux\b|\bubuntu\b|\bdebian\b/.test(idea)) found.push("linux");
    if (/\bandroid\b/.test(idea)) found.push("android");
    if (/\bios\b|\biphone\b|\bipad\b/.test(idea)) found.push("ios");
    return found;
  }, [draft.idea]);
  // A keystroke that lands before the restore must win over the stored draft,
  // otherwise fast typing is silently replaced by what was read from storage.
  const touched = useRef(false);

  // Restore after the first paint so the server markup and the first client
  // render agree; reading storage during render would break hydration.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const restored = readDraft();
      setDraft((current) => {
        if (touched.current) return current;
        return initialIdea ? { ...restored, idea: initialIdea, name: restored.name || initialIdea.slice(0, 80) } : restored;
      });
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialIdea]);

  useEffect(() => {
    if (!hydrated) return;
    writeDraft(draft);
  }, [draft, hydrated]);

  const step = draft.step;

  // Advancing to the plan moves the reader to it, with focus, instead of
  // leaving the new panel below the fold.
  useEffect(() => {
    if (step !== 3) return;
    const frame = requestAnimationFrame(() => {
      planPanel.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      planPanel.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  function update(changes: Partial<BlueprintDraft>) {
    touched.current = true;
    setDraft((current) => ({ ...current, ...changes }));
    if (changes.idea !== undefined || changes.os || changes.budget || changes.experience) {
      setPlan(null);
      setQuestions([]);
      setSaved(null);
      createdRef.current = false;
    }
  }

  async function loadPlan() {
    if (draft.idea.trim().length < 8) {
      setError(en ? "Describe the project in at least one sentence." : "Descreve o projeto em pelo menos uma frase.");
      return;
    }
    setLoading(true);
    setError(null);
    setQuestions([]);
    try {
      const params = new URLSearchParams({
        q: draft.idea,
        locale,
        budget: draft.budget,
        experience: draft.experience,
      });
      if (draft.os.length > 0) params.set("os", draft.os.join(","));
      const response = await fetch(`/api/architect?${params.toString()}`);
      const data = (await response.json()) as { plan: ArchitectPlan | null; questions?: string[] };
      if (!data.plan) {
        setPlan(null);
        setQuestions(data.questions ?? []);
        setDraft((current) => ({ ...current, step: 1 }));
        return;
      }
      createdRef.current = false;
      setSaved(null);
      setPlan(data.plan);
      setSelectedTasks(data.plan.steps.flatMap((item) => item.tasks.map((task) => `${item.title}: ${task}`)));
      setDraft((current) => ({
        ...current,
        step: 2,
        name: current.name || data.plan!.title,
        selected: data.plan!.technologies.map((tech) => tech.slug),
      }));
    } catch {
      setError(en ? "Could not build the plan. The catalogue and search still work." : "Não foi possível criar o plano. O catálogo e a pesquisa continuam a funcionar.");
    } finally {
      setLoading(false);
    }
  }

  const filteredPlan = useMemo(() => {
    if (!plan) return null;
    if (draft.selected.length === 0) return plan;
    return { ...plan, technologies: plan.technologies.filter((tech) => draft.selected.includes(tech.slug)) };
  }, [plan, draft.selected]);

  function createProject() {
    // State updates are asynchronous: a synchronous ref blocks a double click
    // before React can disable the button.
    if (!plan || createLock.current || createdRef.current || saved) return;
    createLock.current = true;
    setCreating(true);
    try {
      const chosen = plan.steps.map((item) => ({
        ...item,
        tasks: item.tasks.filter((task) => selectedTasks.includes(`${item.title}: ${task}`)),
      }));
      const note = [
        `${en ? "Experience" : "Experiência"}: ${draft.experience}`,
        `${en ? "Budget" : "Orçamento"}: ${draft.budget}`,
        draft.os.length ? `${en ? "Systems" : "Sistemas"}: ${draft.os.join(", ")}` : "",
        draft.design ? `${en ? "Design reference" : "Referência de design"}: ${draft.design}` : "",
        draft.features.length ? `${en ? "Features" : "Funcionalidades"}: ${draft.features.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("\n");
      const id = addPlanToWorkspace({ ...plan, technologies: filteredPlan?.technologies ?? plan.technologies, steps: chosen }, {
        name: draft.name || plan.title,
        note,
      });
      if (!id) {
        setError(en ? "Could not create the project in this browser." : "Não foi possível criar o projeto neste browser.");
        return;
      }
      createdRef.current = true;
      setSaved(id);
      setDraft((current) => ({ ...current, step: 4 }));
    } finally {
      createLock.current = false;
      setCreating(false);
    }
  }

  function exportPlan() {
    const target = filteredPlan ?? plan;
    if (!target) return;
    const blob = new Blob([planMarkdown(target, { name: draft.name, design: draft.design, os: draft.os })], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(draft.name || target.title).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const canContinue = step === 0 ? draft.idea.trim().length >= 8 : true;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
      <div className="rounded-2xl border border-line bg-surface/55 p-4 sm:p-5">
        <ol className="flex flex-wrap gap-1.5" aria-label={en ? "Project steps" : "Etapas do projeto"}>
          {(en ? STEP_LABELS.en : STEP_LABELS.pt).map((label, index) => (
            <li key={label} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDraft((current) => ({ ...current, step: index }))}
                aria-current={step === index ? "step" : undefined}
                className={clsx(
                  "inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[calc(11.5px*var(--ts))]",
                  step === index
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : index < step
                      ? "border-ok/30 text-ok"
                      : "border-line text-fg-faint",
                )}
              >
                <span className="font-mono">0{index + 1}</span> {label}
              </button>
              {index < 4 && <span aria-hidden="true" className="text-fg-faint">→</span>}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="mt-5">
            <label htmlFor="idea" className="text-[calc(14px*var(--ts))] font-semibold">
              {en ? "Describe the project in your own words" : "Descreve o projeto por palavras tuas"}
            </label>
            <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
              {en
                ? "The plan is built from the catalogue and from what you write. Important gaps become questions, not guesses."
                : "O plano é construído a partir do catálogo e do que escreveres. Lacunas importantes tornam-se perguntas, não suposições."}
            </p>
            <textarea
              id="idea"
              value={draft.idea}
              onChange={(event) => update({ idea: event.target.value })}
              rows={4}
              maxLength={600}
              placeholder={en ? "Example: a desktop antivirus for learning how detection works." : "Exemplo: um antivírus desktop para aprender como funciona a deteção."}
              className="mt-3 w-full resize-y rounded-xl border border-line bg-bg/50 px-3 py-2.5 text-[calc(13px*var(--ts))] outline-none focus:border-accent/50"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(en ? EXAMPLES.en : EXAMPLES.pt).map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => update({ idea: example, name: example.slice(0, 80) })}
                  className="rounded-full border border-line px-2.5 py-1 text-[calc(11.5px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
                >
                  {example}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[calc(11.5px*var(--ts))] text-fg-faint">
              {en
                ? "This page creates no account, runs no command and changes no external project."
                : "Esta página não cria conta, não executa comandos e não altera projetos externos."}
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="mt-5 space-y-4">
            <fieldset>
              <legend className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Your experience" : "A tua experiência"}</legend>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {EXPERIENCE.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={draft.experience === option.id}
                    onClick={() => update({ experience: option.id })}
                    className={clsx(
                      "rounded-lg border px-2.5 py-1.5 text-[calc(12px*var(--ts))]",
                      draft.experience === option.id ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg",
                    )}
                  >
                    {en ? option.en : option.pt}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Budget" : "Orçamento"}</legend>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[
                  { id: "free" as const, pt: "Só gratuito", en: "Free only" },
                  { id: "mixed" as const, pt: "Gratuito e pago", en: "Free and paid" },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={draft.budget === option.id}
                    onClick={() => update({ budget: option.id })}
                    className={clsx(
                      "rounded-lg border px-2.5 py-1.5 text-[calc(12px*var(--ts))]",
                      draft.budget === option.id ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg",
                    )}
                  >
                    {en ? option.en : option.pt}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Systems" : "Sistemas"}</legend>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {OS_OPTIONS.map((option) => {
                  const active = draft.os.includes(option.id);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        update({ os: active ? draft.os.filter((item) => item !== option.id) : [...draft.os, option.id].slice(0, 4) })
                      }
                      className={clsx(
                        "rounded-lg border px-2.5 py-1.5 text-[calc(12px*var(--ts))]",
                        active ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg",
                      )}
                    >
                      {en ? option.en : option.pt}
                    </button>
                  );
                })}
              </div>
              {draft.os.length === 0 && suggestedOs.length > 0 && (
                <p className="mt-1.5 flex flex-wrap items-center gap-1 text-[calc(11.5px*var(--ts))] text-fg-faint">
                  {en ? "Mentioned in the description:" : "Mencionado na descrição:"}{" "}
                  {suggestedOs.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => update({ os: suggestedOs.slice(0, 4) })}
                      className="rounded-full border border-accent/30 px-2 py-0.5 text-accent transition hover:border-accent"
                    >
                      {OS_OPTIONS.find((option) => option.id === id)?.[en ? "en" : "pt"] ?? id}
                    </button>
                  ))}
                  <span>· {en ? "choose it, not applied automatically" : "escolhe tu, não é aplicado sozinho"}</span>
                </p>
              )}
            </fieldset>

            <fieldset>
              <legend className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Design reference (optional)" : "Referência de design (opcional)"}</legend>
              <SelectControl
                className="mt-1.5"
                label={en ? "Design reference (optional)" : "Referência de design (opcional)"}
                value={draft.design}
                onChange={(next) => update({ design: next })}
                buttonClassName="min-h-10 rounded-lg bg-bg/50"
                options={[
                  { value: "", label: en ? "No reference chosen" : "Sem referência escolhida" },
                  ...styles.map((style) => ({ value: style.name, label: style.name })),
                ]}
              />
            </fieldset>

            <fieldset>
              <legend className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Features you want" : "Funcionalidades que queres"}</legend>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(en ? FEATURES.en : FEATURES.pt).map((feature) => {
                  const active = draft.features.includes(feature);
                  return (
                    <button
                      key={feature}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        update({
                          features: active ? draft.features.filter((item) => item !== feature) : [...draft.features, feature].slice(0, 12),
                        })
                      }
                      className={clsx(
                        "rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))]",
                        active ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg",
                      )}
                    >
                      {feature}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {questions.length > 0 && (
              <div className="rounded-xl border border-warn/30 bg-warn/[0.06] px-3 py-2.5">
                <p className="text-[calc(12.5px*var(--ts))] font-semibold text-warn">
                  {en ? "I need more detail before proposing a stack" : "Preciso de mais detalhe antes de propor uma stack"}
                </p>
                <ul className="mt-1 space-y-0.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {questions.map((question) => (
                    <li key={question}>· {question}</li>
                  ))}
                </ul>
              </div>
            )}
            {error && <p className="text-[calc(12.5px*var(--ts))] text-warn">{error}</p>}
          </div>
        )}

        {step === 2 && plan && (
          <div className="mt-5">
            <p className="text-[calc(14px*var(--ts))] font-semibold">{en ? "Choose what goes into the project" : "Escolhe o que entra no projeto"}</p>
            <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
              {en
                ? "Each row comes from the catalogue. Uncheck what you do not need; nothing is installed."
                : "Cada linha vem do catálogo. Desmarca o que não precisas; nada é instalado."}
            </p>
            <ul className="mt-3 space-y-1.5">
              {plan.technologies.map((tech) => {
                const active = draft.selected.includes(tech.slug);
                return (
                  <li key={`${tech.role}-${tech.slug}`}>
                    <label
                      className={clsx(
                        "flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition",
                        active ? "border-accent/40 bg-accent/[0.05]" : "border-line bg-surface/50",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() =>
                          update({
                            selected: active ? draft.selected.filter((slug) => slug !== tech.slug) : [...draft.selected, tech.slug],
                          })
                        }
                        className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                      />
                      <span className="min-w-0">
                        <span className="block font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">{tech.role}</span>
                        <span className="text-[calc(13px*var(--ts))] font-semibold">{tech.name}</span>
                        <span className="mt-0.5 block text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">{tech.why}</span>
                        <Link href={`/resources/${tech.slug}`} className="mt-0.5 inline-block text-[calc(11px*var(--ts))] text-accent hover:underline">
                          {en ? "Open record" : "Abrir ficha"} →
                        </Link>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {step === 3 && filteredPlan && (
          <div className="mt-5 scroll-mt-24 outline-none" ref={planPanel} tabIndex={-1} aria-label={en ? "Project plan" : "Plano do projeto"}>
            <label htmlFor="project-name" className="text-[calc(13px*var(--ts))] font-semibold">
              {en ? "Project name" : "Nome do projeto"}
            </label>
            <input
              id="project-name"
              value={draft.name}
              onChange={(event) => update({ name: event.target.value })}
              maxLength={200}
              className="mt-1.5 h-9 w-full rounded-lg border border-line bg-bg/50 px-2.5 text-[calc(13px*var(--ts))] outline-none focus:border-accent/50"
            />
            <div className="mt-3">
              <ArchitectPlanView plan={filteredPlan} />
            </div>
            <p className="mt-2 text-[calc(11.5px*var(--ts))] text-fg-faint">
              {en
                ? "Review the architecture and the steps. The next screen lets you choose tasks before anything is created."
                : "Revê a arquitetura e os passos. O ecrã seguinte deixa-te escolher as tarefas antes de criar algo."}
            </p>
          </div>
        )}

        {step === 4 && plan && (
          <div className="mt-5">
            {saved ? (
              <div className="rounded-xl border border-ok/30 bg-ok/[0.06] p-4">
                <p className="text-[calc(13px*var(--ts))] font-semibold text-ok">{en ? "Project created in the Workspace" : "Projeto criado no Workspace"}</p>
                <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {en
                    ? "The technologies, notes and tasks you confirmed are saved in this browser. Nothing was installed or sent anywhere."
                    : "As tecnologias, notas e tarefas que confirmaste estão guardadas neste browser. Nada foi instalado nem enviado."}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Link
                    href={`/workspace?project=${saved}`}
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink"
                  >
                    {en ? "Open Workspace" : "Abrir Workspace"} <ArrowRight size={12} />
                  </Link>
                  <button type="button" onClick={exportPlan} className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-3 text-[calc(12.5px*var(--ts))] text-fg-muted hover:text-fg">
                    <Download size={12} /> {en ? "Export instructions" : "Exportar instruções"}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-[calc(14px*var(--ts))] font-semibold">{en ? "Choose the tasks to create" : "Escolhe as tarefas a criar"}</p>
                <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
                  {en ? "Nothing is created until you press the button below." : "Nada é criado até carregares no botão abaixo."}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {plan.steps.map((item) => (
                    <li key={item.title} className="rounded-xl border border-line bg-surface/50 p-2.5">
                      <p className="text-[calc(12.5px*var(--ts))] font-medium">{item.title}</p>
                      <ul className="mt-1 space-y-1">
                        {item.tasks.map((task) => {
                          const id = `${item.title}: ${task}`;
                          const active = selectedTasks.includes(id);
                          return (
                            <li key={task}>
                              <label className="flex cursor-pointer items-start gap-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                                <input
                                  type="checkbox"
                                  checked={active}
                                  disabled={creating || Boolean(saved)}
                                  onChange={() =>
                                    setSelectedTasks((current) =>
                                      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id],
                                    )
                                  }
                                  className="mt-0.5 h-3.5 w-3.5 accent-[var(--accent)] disabled:opacity-50"
                                />
                                {task}
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setDraft((current) => ({ ...current, step: Math.max(0, current.step - 1) }))}
            disabled={step === 0 || creating || Boolean(saved)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-3 text-[calc(12.5px*var(--ts))] text-fg-muted transition enabled:hover:text-fg disabled:opacity-40"
          >
            <ArrowLeft size={13} /> {en ? "Back" : "Voltar"}
          </button>

          {step === 0 && (
            <button
              type="button"
              disabled={!canContinue}
              onClick={() => setDraft((current) => ({ ...current, step: 1 }))}
              className="ml-auto inline-flex h-9 items-center gap-1 rounded-lg bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink disabled:opacity-40"
            >
              {en ? "Continue" : "Continuar"} <ArrowRight size={13} />
            </button>
          )}
          {step === 1 && (
            <button
              type="button"
              onClick={loadPlan}
              disabled={loading}
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink disabled:opacity-50"
            >
              {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
              {loading ? (en ? "Building plan…" : "A construir o plano…") : en ? "Build plan" : "Criar plano"}
            </button>
          )}
          {step === 2 && (
            <button
              type="button"
              onClick={() => setDraft((current) => ({ ...current, step: 3 }))}
              disabled={!plan}
              className="ml-auto inline-flex h-9 items-center gap-1 rounded-lg bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink disabled:opacity-40"
            >
              {en ? "Review plan" : "Rever plano"} <ArrowRight size={13} />
            </button>
          )}
          {step === 3 && (
            <div className="ml-auto flex flex-wrap gap-1.5">
              <button type="button" onClick={exportPlan} className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-3 text-[calc(12.5px*var(--ts))] text-fg-muted hover:text-fg">
                <Download size={12} /> {en ? "Export" : "Exportar"}
              </button>
              <button
                type="button"
                onClick={() => setDraft((current) => ({ ...current, step: 4 }))}
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink"
              >
                {en ? "Choose tasks" : "Escolher tarefas"} <ArrowRight size={13} />
              </button>
            </div>
          )}
          {step === 4 && !saved && (
            <button
              type="button"
              onClick={createProject}
              disabled={creating || Boolean(saved)}
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink disabled:opacity-50"
            >
              {creating ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
              {creating ? (en ? "Creating project…" : "A criar projeto…") : en ? "Create project in Workspace" : "Criar projeto no Workspace"}
            </button>
          )}
        </div>
      </div>

      <aside className="space-y-3">
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <h2 className="kicker mb-2">{en ? "What this does" : "O que isto faz"}</h2>
          <ul className="space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            <li>· {en ? "Turns one idea into requirements, technologies, architecture and tasks." : "Transforma uma ideia em requisitos, tecnologias, arquitetura e tarefas."}</li>
            <li>· {en ? "Every technology comes from the real catalogue." : "Cada tecnologia vem do catálogo real."}</li>
            <li>· {en ? "Answers are deterministic; they do not depend on an AI provider." : "As respostas são determinísticas; não dependem de um fornecedor de IA."}</li>
            <li>· {en ? "Saves the draft in this browser." : "Guarda o rascunho neste browser."}</li>
          </ul>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <h2 className="kicker mb-2">{en ? "What it does not do" : "O que não faz"}</h2>
          <ul className="space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            <li>· {en ? "It runs no commands and installs nothing." : "Não executa comandos nem instala nada."}</li>
            <li>· {en ? "It does not change external projects." : "Não altera projetos externos."}</li>
            <li>· {en ? "It does not promise compatibility it has not checked." : "Não promete compatibilidade que não verificou."}</li>
          </ul>
        </div>
        {plan && (
          <div className="rounded-xl border border-accent/25 bg-accent/[0.04] p-3">
            <p className="flex items-center gap-1 text-[calc(12px*var(--ts))] font-semibold text-accent">
              <Wand2 size={12} /> {plan.title}
            </p>
            <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">
              {plan.difficulty.label}
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
