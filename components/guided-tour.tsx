"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Compass, GraduationCap, Pause, Play, RotateCcw, X } from "lucide-react";
import clsx from "clsx";
import { useI18n } from "@/lib/i18n";
import {
  TOUR_OPEN_EVENT,
  TOUR_STEPS,
  advanceTour,
  leaveTour,
  openTour,
  pauseTour,
  setTourStep,
  startTour,
  tourProgress,
  useTour,
} from "@/lib/tutorial";

type Rect = { top: number; left: number; width: number; height: number };

/**
 * Non-blocking guide. The scrim does not capture clicks: the person can use the
 * real element the step points at. The card is a non-modal dialog, so Tab moves
 * into the page instead of being trapped inside an overlay.
 */
export function GuidedTour() {
  const pathname = usePathname();
  const router = useRouter();
  const { locale } = useI18n();
  const en = locale === "en";
  const { state, ready } = useTour();
  const [welcome, setWelcome] = useState(false);
  // The ring is tied to the step it was measured for, so a new step never
  // draws a highlight at the previous element's coordinates.
  const [ring, setRing] = useState<{ step: number; rect: Rect } | null>(null);
  const rect = ring && ring.step === state.step ? ring.rect : null;
  const cardRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const active = ready && state.status === "active";
  const step = TOUR_STEPS[state.step] ?? TOUR_STEPS[0]!;
  const isLast = state.step === TOUR_STEPS.length - 1;
  const percent = tourProgress(state);

  // First visit: offer the tour once, without covering the page.
  useEffect(() => {
    if (!ready || pathname !== "/" || state.status !== "new") return;
    const timer = window.setTimeout(() => setWelcome(true), 1100);
    return () => window.clearTimeout(timer);
  }, [ready, pathname, state.status]);

  useEffect(() => {
    const onOpen = (event: Event) => {
      const mode = (event as CustomEvent<string>).detail;
      setWelcome(false);
      // Starting or resuming never moves the page: it raced the first click and
      // contradicted the rule that only a step advance may navigate. The card
      // explains the step on the current page; "Next" opens its route.
      if (mode === "welcome" || mode === "restart") startTour(0);
      else if (state.status !== "active") startTour(state.status === "done" ? 0 : state.step);
    };
    window.addEventListener(TOUR_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(TOUR_OPEN_EVENT, onOpen);
  }, [pathname, router, state.status, state.step]);

  // Navigation belongs to the button that advances the step. An effect that
  // watched the step raced the first paint and could skip or repeat a route;
  // it also had to guess whether a document load was a step change.

  const measure = useCallback(() => {
    if (!active || !step.target) {
      setRing(null);
      return;
    }
    const element = document.querySelector<HTMLElement>(step.target);
    if (!element) {
      setRing(null);
      return;
    }
    const style = window.getComputedStyle(element);
    let box = element.getBoundingClientRect();
    // A section taller than the screen cannot be highlighted as a whole; its
    // first actionable item is the useful target.
    if (box.height > window.innerHeight * 0.6) {
      const first = element.querySelector<HTMLElement>("a, button, [data-index]");
      if (first) box = first.getBoundingClientRect();
    }
    // An element below the fold is not missing: the effect scrolls it into
    // view first. Only a styled-hidden or zero-size element has no target.
    const hidden = style.display === "none" || style.visibility === "hidden" || box.width < 8 || box.height < 8;
    setRing(
      hidden
        ? null
        : { step: state.step, rect: { top: box.top, left: box.left, width: box.width, height: box.height } },
    );
  }, [active, step.target, state.step]);

  // The page may still be painting after a route change, so measure twice and
  // then follow scroll and resize until the target is found or the step ends.
  useEffect(() => {
    if (!active) return;
    const timers = [80, 400, 1200].map((delay) => window.setTimeout(measure, delay));
    // Bring the target into view before drawing the ring, once per step.
    const reveal = window.setTimeout(() => {
      const element = step.target ? document.querySelector<HTMLElement>(step.target) : null;
      if (!element) return;
      const style = window.getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") return;
      let box = element.getBoundingClientRect();
      let anchor = element;
      if (box.height > window.innerHeight * 0.6) {
        const first = element.querySelector<HTMLElement>("a, button, [data-index]");
        if (first) {
          anchor = first;
          box = first.getBoundingClientRect();
        }
      }
      // On a phone the card can cover most of the screen, so the target moves
      // above the card instead of to the centre of the viewport.
      const cardHeight = cardRef.current?.offsetHeight ?? 0;
      const safeBottom = window.innerHeight - cardHeight - 24;
      if (box.top > window.innerHeight - 8 || box.bottom < 8) {
        anchor.scrollIntoView({ block: "center", behavior: "auto" });
        window.setTimeout(measure, 120);
      } else if (cardHeight > 0 && box.bottom > safeBottom && safeBottom > 80) {
        window.scrollBy({ top: box.bottom - safeBottom + 8, behavior: "auto" });
        window.setTimeout(measure, 120);
      }
    }, 160);
    timers.push(reveal);
    const onScroll = () => measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [active, measure, pathname, step.id, step.target]);

  useEffect(() => {
    if (!active) return;
    if (!previousFocus.current) previousFocus.current = document.activeElement as HTMLElement | null;
    cardRef.current?.focus({ preventScroll: true });
  }, [active, state.step]);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        pauseTour();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);

  const close = useCallback(() => {
    leaveTour();
    previousFocus.current?.focus?.();
    previousFocus.current = null;
  }, []);

  const next = () => {
    const result = advanceTour();
    setWelcome(false);
    if (result && !result.done && pathname !== result.href) router.push(result.href);
  };

  const back = () => {
    const target = Math.max(0, state.step - 1);
    setTourStep(target);
    const href = TOUR_STEPS[target]?.href;
    if (href && pathname !== href) router.push(href);
  };

  const card = (() => {
    if (!active) return null;
    // The card sits at the bottom even when the step has no target: a centred
    // card covered the page the step was telling the person to look at.
    const missingTarget = !rect && Boolean(step.target) && pathname === step.href;
    return (
      <div
        className="fixed bottom-20 left-1/2 z-101 w-[min(420px,calc(100vw-1.5rem))] -translate-x-1/2 sm:bottom-24 sm:left-auto sm:right-6 sm:translate-x-0"
      >
        <div
          ref={cardRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby="tour-title"
          tabIndex={-1}
          className="glass-panel max-h-[72vh] overflow-y-auto rounded-2xl p-4 shadow-2xl outline-none anim-in motion-reduce:animate-none sm:max-h-none sm:overflow-visible"
          style={{
            background:
              "linear-gradient(160deg, color-mix(in oklab, var(--surface) 98%, transparent), color-mix(in oklab, var(--surface-2) 96%, transparent))",
          }}
        >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.14em] text-accent">
              {en ? "Guided tour" : "Tutorial guiado"} · {state.step + 1}/{TOUR_STEPS.length}
            </p>
            <h2 id="tour-title" className="mt-1 text-[calc(16px*var(--ts))] font-semibold leading-snug">
              {step.title[locale]}
            </h2>
          </div>
          <button
            type="button"
            onClick={pauseTour}
            aria-label={en ? "Pause the tour" : "Interromper o tutorial"}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-fg-faint transition hover:text-fg"
          >
            <Pause size={13} />
          </button>
        </div>

        <div
          className="mt-2 h-1 overflow-hidden rounded-full bg-surface-3"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={en ? "Tour progress" : "Progresso do tutorial"}
        >
          <span className="block h-full rounded-full bg-accent transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
        </div>

        <p className="mt-2.5 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{step.why[locale]}</p>
        <div className="mt-2.5 rounded-xl border border-accent/25 bg-accent/[0.05] px-3 py-2.5">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-accent/90">
            {en ? "Do this" : "Faz isto"}
          </p>
          <p className="mt-1 text-[calc(13px*var(--ts))] leading-relaxed text-fg">{step.task[locale]}</p>
        </div>
        <p className="mt-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
          <Check size={11} className="mr-1 inline text-ok" />
          {step.verify[locale]}
        </p>

        {(missingTarget || (!rect && !step.target && pathname !== step.href)) && (
          <p className="mt-2 rounded-lg border border-line bg-surface/60 px-2.5 py-2 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">
            {pathname === step.href
              ? en
                ? "This element is not visible right now. The step still works: follow the instruction on this page."
                : "Este elemento não está visível agora. A etapa continua válida: segue a instrução nesta página."
              : en
                ? "The next step opens another page. Use the button below and the guide continues there."
                : "A etapa seguinte abre outra página. Usa o botão abaixo e o guia continua lá."}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
          <button
            type="button"
            onClick={back}
            disabled={state.step === 0}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-2.5 text-[calc(12.5px*var(--ts))] text-fg-muted transition enabled:hover:text-fg disabled:opacity-40"
          >
            <ArrowLeft size={13} /> {en ? "Back" : "Voltar"}
          </button>
          {pathname !== step.href ? (
            <Link
              href={step.href}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-2.5 text-[calc(12.5px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
            >
              <Compass size={13} /> {en ? "Open page" : "Abrir página"}
            </Link>
          ) : null}
          <button
            type="button"
            onClick={next}
            className="ml-auto inline-flex h-9 items-center gap-1 rounded-lg bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
          >
            {isLast ? (en ? "Finish" : "Concluir") : en ? "Next" : "Seguir"} <ArrowRight size={13} />
          </button>
          <button type="button" onClick={close} className="px-1 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg">
            {en ? "Exit" : "Sair"}
          </button>
        </div>
        </div>
      </div>
    );
  })();

  return (
    <>
      {active && (
        <>
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-100 bg-bg-deep/35 motion-reduce:bg-bg-deep/20" />
          {rect && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed z-100 rounded-xl ring-2 ring-accent transition-[top,left,width,height] duration-200 motion-reduce:transition-none"
              style={{
                top: Math.max(4, rect.top - 6),
                left: Math.max(4, rect.left - 6),
                width: Math.min(window.innerWidth - 8, rect.width + 12),
                height: rect.height + 12,
              }}
            />
          )}
          {card}
        </>
      )}

      {welcome && !active && (
        <div className="fixed bottom-20 left-1/2 z-[60] w-[min(460px,calc(100vw-1.5rem))] -translate-x-1/2 sm:bottom-24 sm:left-auto sm:right-6 sm:translate-x-0">
          <div
            role="region"
            aria-labelledby="tour-welcome-title"
            className="glass-panel anim-in rounded-2xl p-4 shadow-2xl motion-reduce:animate-none"
            style={{
              background:
                "linear-gradient(160deg, color-mix(in oklab, var(--surface) 98%, transparent), color-mix(in oklab, var(--surface-2) 96%, transparent))",
            }}
          >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.14em] text-accent">
                {en ? "First visit" : "Primeira visita"}
              </p>
              <h2 id="tour-welcome-title" className="mt-1 text-[calc(16px*var(--ts))] font-semibold leading-snug">
                {en ? "Want a short tour of the real interface?" : "Queres um tutorial curto pela interface real?"}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setWelcome(false)}
              aria-label={en ? "Close" : "Fechar"}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-fg-faint hover:text-fg"
            >
              <X size={13} />
            </button>
          </div>
          <p className="mt-1.5 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? "Nine short steps: choose a goal, search, try a demo, save a resource and start a project. About four minutes, and it never blocks the site."
              : "Nove etapas curtas: escolher um objetivo, pesquisar, experimentar uma demonstração, guardar um recurso e começar um projeto. Cerca de quatro minutos, sem bloquear o site."}
          </p>
          <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setWelcome(false);
                startTour(0);
              }}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
            >
              <GraduationCap size={14} /> {en ? "Start guided tour" : "Iniciar tutorial guiado"}
            </button>
            <button
              type="button"
              onClick={() => {
                setWelcome(false);
                leaveTour();
              }}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12.5px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
            >
              <Compass size={14} /> {en ? "Explore on my own" : "Explorar por conta própria"}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setWelcome(false);
              pauseTour();
            }}
            className="mt-2 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg"
          >
            {en ? "See it later" : "Ver mais tarde"}
          </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Small button that restarts or resumes the tour from settings and help. */
export function TourLauncher({ compact = false, label }: { compact?: boolean; label?: string }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const { state, ready } = useTour();
  const running = state.status === "active";
  const text = label ?? (running ? (en ? "Tour running" : "Tutorial a correr") : en ? "Repeat tour" : "Repetir tutorial");
  return (
    <button
      type="button"
      onClick={() => openTour(running ? "resume" : state.status === "paused" ? "resume" : "restart")}
      disabled={!ready}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-lg border px-3 text-[calc(12.5px*var(--ts))] transition disabled:opacity-50",
        compact ? "h-9" : "h-10",
        running ? "border-accent/40 bg-accent/10 text-accent" : "border-line text-fg-muted hover:border-accent/40 hover:text-fg",
      )}
    >
      {running ? <Play size={13} /> : state.status === "done" ? <RotateCcw size={13} /> : <GraduationCap size={13} />}
      {text}
    </button>
  );
}

export { openTour };
