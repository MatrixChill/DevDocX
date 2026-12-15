"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Pause, Pin, Play, Wand2 } from "lucide-react";
import clsx from "clsx";
import dynamic from "next/dynamic";
import type { ShowcaseCard } from "@/lib/showcase";
import { useI18n } from "@/lib/i18n";
import { useGraphicsPlan } from "@/lib/use-graphics-plan";
import { Magnetic } from "@/components/motion/pointer-fx";
import POSTERS from "@/lib/posters.generated.json";

const POSTER_BY_ID = new Map(POSTERS.map((poster) => [poster.id, poster]));

/** Engines load when a card is activated, not with the page. */
const Demo = dynamic(() => import("@/components/design/component-demo").then((mod) => mod.Demo), {
  ssr: false,
  loading: () => null,
});

/**
 * Creative Showcase — the best real demonstrations, on request.
 *
 * Selection is editorial, but every card is a real DevDocX demonstration from
 * the library; no external preview is implied. Only the demos the visitor
 * activates are mounted, at most `plan.maxLiveStages` at once, and only while
 * the card is near the viewport. Leaving the card or the section unmounts the
 * engine, which releases its canvas and listeners.
 */



const COPY = {
  pt: {
    kicker: "Creative Showcase",
    title: "As demonstrações reais, a correr quando pedes.",
    body:
      "Oito efeitos originais do DevDocX. Passa o cursor, foca ou toca para ativar; a demonstração pára quando sais. Nada é copiado de terceiros.",
    demo: "Ver demonstração",
    keep: "Manter",
    pause: "Pausar",
    open: "Abrir laboratório",
    live: "demonstração real",
    poster: "poster",
    essential: "Modo essencial: as demonstrações abrem na ficha, sem motores gráficos nesta página.",
    budget: (live: number) =>
      live === 1 ? "Uma demonstração de cada vez, conforme o modo gráfico." : `${live} demonstrações em simultâneo, conforme o modo gráfico.`,
    all: "Ver todas as experiências",
    mixer: "Compor no Mixer",
  },
  en: {
    kicker: "Creative Showcase",
    title: "The real demonstrations, running when you ask.",
    body:
      "Eight original DevDocX effects. Hover, focus or tap to activate; the demo stops when you leave. Nothing is copied from a third party.",
    demo: "View demo",
    keep: "Keep",
    pause: "Pause",
    open: "Open the lab",
    live: "real demo",
    poster: "poster",
    essential: "Essential mode: demos open on the detail page, with no graphics engines here.",
    budget: (live: number) =>
      live === 1 ? "One demo at a time, according to the graphics mode." : `${live} demos at once, according to the graphics mode.`,
    all: "See every experience",
    mixer: "Compose in the Mixer",
  },
} as const;

export function CreativeShowcase({ cards }: { cards: ShowcaseCard[] }) {
  const { locale } = useI18n();
  const copy = COPY[locale === "en" ? "en" : "pt"];
  const { plan } = useGraphicsPlan();
  // Hover previews; the button pins a demo so it keeps running after the
  // pointer leaves. A pin is explicit and never removed by hover alone.
  const [pinned, setPinned] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  const [reduced, setReduced] = useState(true);
  // `?capture=<card>` lets scripts/capture-posters.mjs photograph one live
  // frame instead of the still it would otherwise see. Only that card mounts an
  // engine, so the capture path can never exceed the normal graphics budget.
  // Read through an external store so server and first client render agree.
  const capture = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("capture") ?? "",
    () => "",
  );
  const captureMode = capture !== "";
  const gridRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => cards.filter((card) => Boolean(card.demo)), [cards]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Only cards near the viewport may mount an engine.
  useEffect(() => {
    const root = gridRef.current;
    if (!root) return;
    const nodes = [...root.querySelectorAll<HTMLElement>("[data-showcase-card]")];
    if (typeof IntersectionObserver === "undefined") {
      setSeen(Object.fromEntries(nodes.map((node) => [node.dataset.showcaseCard ?? "", true])));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setSeen((previous) => {
          const next = { ...previous };
          for (const entry of entries) {
            const id = (entry.target as HTMLElement).dataset.showcaseCard;
            if (id) next[id] = entry.isIntersecting;
          }
          return next;
        });
      },
      { rootMargin: "240px 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [items.length]);

  // The cap follows the plan during render: a lower mode never runs more
  // engines than allowed, and no effect has to trim the list afterwards.
  const liveActive =
    plan.maxLiveStages === 0
      ? []
      : Array.from(new Set([...pinned, ...(hovered ? [hovered] : [])])).slice(0, plan.maxLiveStages);

  const toggle = useCallback(
    (id: string) => {
      if (plan.maxLiveStages === 0) return;
      setPinned((previous) => {
        if (previous.includes(id)) return previous.filter((entry) => entry !== id);
        return [id, ...previous.filter((entry) => entry !== id)].slice(0, plan.maxLiveStages);
      });
    },
    [plan.maxLiveStages],
  );

  const isRunning = (id: string) => liveActive.includes(id);
  const isPinned = (id: string) => pinned.includes(id);
  const canRun = plan.maxLiveStages > 0;

  return (
    <section className="showcase" aria-labelledby="showcase-title">
      <div className="home-head">
        <div>
          <p className="kicker">{copy.kicker}</p>
          <h2 id="showcase-title" className="mt-1.5">
            {copy.title}
          </h2>
          <p className="mt-2 max-w-[62ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">{copy.body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Magnetic strength={6}>
            <Link
              href="/mixer"
              className="liquid-link inline-flex min-h-9 items-center gap-1 text-[calc(13px*var(--ts))] font-medium text-fg"
            >
              {copy.mixer} <Wand2 size={13} />
            </Link>
          </Magnetic>
          <Link
            href="/library"
            className="liquid-link inline-flex min-h-9 items-center gap-1 text-[calc(13px*var(--ts))] text-accent"
          >
            {copy.all} <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>

      <p className={clsx("showcase__budget", !canRun && "is-muted")} role="status">
        {canRun ? copy.budget(plan.maxLiveStages) : copy.essential}
      </p>

      <div className="showcase__grid" ref={gridRef}>
        {items.map((item) => {
          const running = isRunning(item.id);
          const kept = isPinned(item.id);
          const description = locale === "en" ? item.descriptionEn : item.descriptionPt;
          const poster = POSTER_BY_ID.get(item.id);
          return (
            <article
              key={item.id}
              data-showcase-card={item.id}
              className={clsx("showcase__card", running && "is-running")}
              onPointerEnter={(event) => {
                if (reduced || event.pointerType !== "mouse" || !canRun) return;
                setHovered(item.id);
              }}
              onPointerLeave={(event) => {
                if (reduced || event.pointerType !== "mouse") return;
                setHovered((previous) => (previous === item.id ? null : previous));
              }}
            >
              <div className="showcase__stage" data-live={running ? "true" : "false"}>
                {running && seen[item.id] && item.demo ? (
                  <div className="showcase__engine">
                    <Demo kind={item.demo} />
                  </div>
                ) : (
                  <div className="showcase__poster" aria-hidden="true" data-poster={item.demo}>
                    {/* A captured still of this card's own demonstration, taken
                        after layout, with no engine mounted. The live markup is
                        the fallback until the capture exists, and under capture
                        it appears for the requested card only. */}
                    {poster && capture !== item.id ? (
                      <div className="showcase__poster-frame showcase__poster-frame--image" data-poster-src={poster.src}>
                        <Image
                          src={poster.src}
                          alt=""
                          width={poster.width}
                          height={poster.height}
                          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                          // 100 KB of already-optimised WebP: one cached request is
                          // cheaper than an optimiser round trip per card.
                          unoptimized
                        />
                      </div>
                    ) : captureMode && capture !== item.id ? (
                      <div className="showcase__poster-frame" />
                    ) : (
                      <div className="showcase__poster-frame">
                        <Demo kind={item.demo!} />
                      </div>
                    )}
                    <span className="showcase__poster-tag">{copy.poster}</span>
                  </div>
                )}
                <span className="showcase__badge">{running ? copy.live : copy.poster}</span>
                <button
                  type="button"
                  className="showcase__toggle"
                  aria-pressed={running}
                  aria-label={`${kept ? copy.pause : running ? copy.keep : copy.demo}: ${locale === "en" ? item.nameEn : item.namePt}`}
                  disabled={!canRun}
                  onClick={() => toggle(item.id)}
                >
                  {kept ? <Pause size={13} /> : running ? <Pin size={13} /> : <Play size={13} />}
                  <span>{kept ? copy.pause : running ? copy.keep : copy.demo}</span>
                </button>
              </div>
              <div className="showcase__body">
                <h3>{locale === "en" ? item.nameEn : item.namePt}</h3>
                <p>{description}</p>
                <Link href={item.href} className="showcase__open">
                  {copy.open} <ArrowUpRight size={12} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
