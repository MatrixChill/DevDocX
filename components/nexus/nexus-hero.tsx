"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowUpRight, BookOpen, MessageSquare, X } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Nebula } from "@/components/nexus/nebula";
import { usePreferences } from "@/lib/preferences";
import { usePrefersReducedMotion } from "@/lib/effects";
import { useI18n } from "@/lib/i18n";
import type { NexusEdge, NexusLens, NexusNode } from "@/lib/nexus";

const HERO_COPY = {
  pt: {
    lenses: "Lentes do Nexus",
    exploreNode: (name: string, summary: string) => `Explorar ${name} no Nexus — ${summary}`,
    close: "Fechar detalhe",
    similar: "semelhantes",
    openRecord: "Abrir ficha",
    trail: "trilha",
    prompt: "prompt",
    inTrails: "Nas trilhas",
    idle:
      "Um mapa de entradas reais. Muda de lente, passa o cursor para ver relações e escolhe um nó para explorar.",
  },
  en: {
    lenses: "Nexus lenses",
    exploreNode: (name: string, summary: string) => `Explore ${name} in Nexus — ${summary}`,
    close: "Close detail",
    similar: "similar",
    openRecord: "Open record",
    trail: "trail",
    prompt: "prompt",
    inTrails: "In trails",
    idle:
      "A map of real entries. Change lens, hover to see relations and pick a node to explore.",
  },
} as const;

type Point = { x: number; y: number; z: number };

/** Ring positions in percentages. Shared by the DOM nodes and the canvas. */
function layoutNodes(count: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = ((-90 + (360 / count) * i) * Math.PI) / 180;
    const ring = i % 2 === 0 ? 1 : 0.84;
    return {
      x: 50 + Math.cos(angle) * 37 * ring,
      y: 50 + Math.sin(angle) * 34 * ring,
      z: i % 3 === 0 ? 1 : i % 3 === 1 ? 0.55 : 0.25,
    };
  });
}

type Particle = { x: number; y: number; vx: number; vy: number; depth: number };

/**
 * DevDocX Nexus — an interactive map of real catalogue entries.
 *
 * Depth is real (each node carries a z value that changes scale, blur and
 * parallax); the beams are real relations taken from `lib/nexus.ts` (trail
 * co-occurrence or same catalogue category), never invented compatibility.
 *
 * Rendering tiers are explicit: one WebGL backdrop at `full`, a 2D particle
 * canvas at `full`/`balanced`, and a static, fully navigable scene at `reduced`
 * or `off`. Links remain real anchors, so keyboard, screen readers and no-JS
 * navigation keep working.
 */
type NexusLensData = NexusLens & { nodes: NexusNode[]; edges: NexusEdge[] };

export function NexusHero({ lenses }: { lenses: NexusLensData[] }) {
  const { locale } = useI18n();
  const text = HERO_COPY[locale];
  const { preferences, ready } = usePreferences();
  const motionReduced = usePrefersReducedMotion();
  const quality = preferences.quality;
  const animated = ready && !motionReduced && quality !== "reduced" && quality !== "off" && !preferences.focus;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const hoveredRef = useRef<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [lensId, setLensId] = useState(lenses[0]?.id ?? "all");
  const [selected, setSelected] = useState<number | null>(null);

  const lens = lenses.find((item) => item.id === lensId) ?? lenses[0];
  const nodes = useMemo(() => lens?.nodes ?? [], [lens]);
  const edges = useMemo(() => lens?.edges ?? [], [lens]);
  const points = useMemo(() => layoutNodes(nodes.length), [nodes.length]);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;

    if (!animated) {
      stage.style.transform = "";
      return;
    }

    let raf = 0;
    let last = 0;
    let alive = true;
    let visible = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(root);

    function tick(now: number) {
      if (!alive) return;
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      if (now - last < 32) return;
      last = now;

      const p = pointer.current;
      p.x += (target.current.x - p.x) * 0.08;
      p.y += (target.current.y - p.y) * 0.08;

      const strength = quality === "full" ? 1 : 0.55;
      stage!.style.transform = `perspective(900px) rotateX(${(-p.y * 7 * strength).toFixed(2)}deg) rotateY(${(p.x * 9 * strength).toFixed(2)}deg)`;
      root!.style.setProperty("--nx", p.x.toFixed(3));
      root!.style.setProperty("--ny", p.y.toFixed(3));
    }
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [animated, quality]);

  useEffect(() => {
    if (!animated) return;
    const canvas = fieldRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const count = quality === "full" ? 48 : 24;
    const particles: Particle[] = [];
    const mouse = { x: -999, y: -999 };
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    let time = 0;
    let halo: CanvasGradient | null = null;

    function resize() {
      const rect = root!.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);
      halo = context!.createRadialGradient(
        width * 0.5,
        height * 0.5,
        4,
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.42,
      );
      halo.addColorStop(0, "rgba(0,255,65,0.16)");
      halo.addColorStop(0.4, "rgba(0,190,70,0.05)");
      halo.addColorStop(1, "rgba(0,0,0,0)");
      particles.length = 0;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          depth: 0.25 + Math.random() * 0.75,
        });
      }
    }

    function bezier(p1: { x: number; y: number }, c: { x: number; y: number }, p2: { x: number; y: number }, t: number) {
      const mt = 1 - t;
      return {
        x: mt * mt * p1.x + 2 * mt * t * c.x + t * t * p2.x,
        y: mt * mt * p1.y + 2 * mt * t * c.y + t * t * p2.y,
      };
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (now - last < 40) return;
      last = now;
      time += 16;

      const ctx = context!;
      ctx.clearRect(0, 0, width, height);

      // Ambient core glow (gradient cached in resize, not rebuilt per frame).
      const cx = width * 0.5;
      const cy = height * 0.5;
      if (halo) {
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      // Relations: the only lines drawn between brands, and all of them factual.
      const activeIndex = hoveredRef.current;
      edges.forEach((edge, index) => {
        const a = points[edge.a];
        const b = points[edge.b];
        if (!a || !b) return;
        const p1 = { x: (a.x / 100) * width, y: (a.y / 100) * height };
        const p2 = { x: (b.x / 100) * width, y: (b.y / 100) * height };
        const control = {
          x: (p1.x + p2.x) / 2 + (cy - (p1.y + p2.y) / 2) * 0.16,
          y: (p1.y + p2.y) / 2 + ((p1.x + p2.x) / 2 - cx) * 0.16,
        };
        const active = activeIndex !== null && (edge.a === activeIndex || edge.b === activeIndex);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(control.x, control.y, p2.x, p2.y);
        ctx.strokeStyle = active ? "rgba(0,255,65,0.6)" : "rgba(0,255,65,0.2)";
        ctx.lineWidth = active ? 1.4 : 0.8;
        if (active) {
          ctx.shadowColor = "rgba(0,255,65,0.9)";
          ctx.shadowBlur = 10;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        const t = (time * 0.00022 + index * 0.31) % 1;
        const dot = bezier(p1, control, p2, t);
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, active ? 2.6 : 1.7, 0, Math.PI * 2);
        ctx.fillStyle = active ? "rgba(180,255,200,0.95)" : "rgba(0,255,65,0.55)";
        ctx.fill();
      });

      // Drifting particles, linked when close, pushed by the pointer.
      for (const particle of particles) {
        const dx = particle.x - mouse.x;
        const dy = particle.y - mouse.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 96 && distance > 0.01) {
          const force = (1 - distance / 96) * 0.5;
          particle.vx += (dx / distance) * force * 0.16;
          particle.vy += (dy / distance) * force * 0.16;
        }
        particle.vx *= 0.985;
        particle.vy *= 0.985;
        particle.x += particle.vx * particle.depth;
        particle.y += particle.vy * particle.depth;
        if (particle.x < 0) particle.x = width;
        if (particle.x > width) particle.x = 0;
        if (particle.y < 0) particle.y = height;
        if (particle.y > height) particle.y = 0;
      }

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        if (!a) continue;
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          if (!b) continue;
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance < 66) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(0,255,65,${((1 - distance / 66) * 0.14).toFixed(3)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(a.x, a.y, 0.7 + a.depth * 1.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(120,255,160,${(0.18 + a.depth * 0.45).toFixed(3)})`;
        ctx.fill();
      }
    }

    function onPointer(event: PointerEvent) {
      const rect = root!.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    }
    function onLeave() {
      mouse.x = -999;
      mouse.y = -999;
    }

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(root);
    root.addEventListener("pointermove", onPointer, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      io.disconnect();
      root.removeEventListener("pointermove", onPointer);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [animated, quality, edges, points]);

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!animated) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    target.current = { x: (x - 0.5) * 2, y: (y - 0.5) * 2 };
    event.currentTarget.style.setProperty("--mx", `${(x * 100).toFixed(2)}%`);
    event.currentTarget.style.setProperty("--my", `${(y * 100).toFixed(2)}%`);
  }

  function onPointerLeave() {
    target.current = { x: 0, y: 0 };
    setHovered(null);
  }

  const activeIndex = selected ?? hovered;
  const active = activeIndex !== null ? nodes[activeIndex] : undefined;

  function chooseLens(next: NexusLensData) {
    setLensId(next.id);
    setHovered(null);
    setSelected(null);
  }

  return (
    <div
      ref={rootRef}
      className="nexus"
      data-motion={animated ? "on" : "off"}
      data-hover={hovered !== null ? "on" : "off"}
      data-selected={selected !== null ? "on" : "off"}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={{ "--mx": "50%", "--my": "38%" } as React.CSSProperties}
    >
      <div className="nexus-lenses" role="group" aria-label={text.lenses}>
        {lenses.map((item) => (
          <button
            key={item.id}
            type="button"
            className="nexus-lens pressable"
            aria-pressed={item.id === lensId}
            title={locale === "en" ? item.descriptionEn : item.description}
            onClick={() => chooseLens(item)}
          >
            {locale === "en" ? item.labelEn : item.label}
          </button>
        ))}
      </div>

      {animated && quality === "full" && <Nebula className="nexus-nebula" />}
      <span className="nexus-aura" aria-hidden="true" />
      {animated && <canvas ref={fieldRef} className="nexus-field" aria-hidden="true" />}

      <div ref={stageRef} className="nexus-stage">
        <span className="nexus-core" aria-hidden="true">
          <span className="nexus-core__halo" />
          <span className="nexus-core__glyphs">
            <span className="nexus-core__bracket">[</span>
            <span className="nexus-core__slash">/</span>
            <span className="nexus-core__bracket">]</span>
          </span>
          <span className="nexus-core__spec" />
          <span className="nexus-core__shadow" />
        </span>

        {nodes.map((node, index) => {
          const point = points[index];
          if (!point) return null;
          return (
            <button
              key={node.slug}
              type="button"
              className="nexus-node pressable"
              data-active={selected === index || hovered === index}
              style={
                {
                  left: `${point.x}%`,
                  top: `${point.y}%`,
                  "--z": point.z,
                } as React.CSSProperties
              }
              aria-label={text.exploreNode(node.name, locale === "en" ? node.summaryEn : node.summary)}
              aria-expanded={selected === index}
              onPointerEnter={() => setHovered(index)}
              onPointerLeave={() => setHovered(null)}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered(null)}
              onClick={() => setSelected((current) => (current === index ? null : index))}
            >
              <span className="nexus-node__lens">
                <BrandMark mark={node.mark} size={20} />
                <span className="nexus-node__ring" />
              </span>
              <span className="nexus-node__name">{node.name}</span>
            </button>
          );
        })}
      </div>

      <div className="nexus-hud" data-expanded={selected !== null ? "true" : "false"} aria-live="polite">
        {active ? (
          <>
            <div className="nexus-hud__head">
              <p className="nexus-hud__kicker">{active.group}</p>
              {selected !== null && (
                <button type="button" className="nexus-hud__close pressable" aria-label={text.close} onClick={() => setSelected(null)}>
                  <X size={13} />
                </button>
              )}
            </div>
            <p className="nexus-hud__title">
              {active.name}
              <Link href={`/explore?q=${encodeURIComponent(active.name)}`} className="nexus-hud__link">
                {text.similar} <ArrowUpRight size={11} />
              </Link>
            </p>
            <p className="nexus-hud__body">{locale === "en" ? active.summaryEn : active.summary}</p>
            {selected !== null && (
              <div className="nexus-hud__detail">
                <div className="nexus-hud__actions">
                  <Link href={active.href} className="nexus-hud__open">
                    {text.openRecord} <ArrowUpRight size={12} />
                  </Link>
                  {active.trails[0] && (
                    <Link href={`/tutorials/${active.trails[0].slug}`} className="nexus-hud__chip">
                      <BookOpen size={11} /> {text.trail}
                    </Link>
                  )}
                  {active.prompts[0] && (
                    <Link href={`/prompts/${active.prompts[0].slug}`} className="nexus-hud__chip">
                      <MessageSquare size={11} /> {text.prompt}
                    </Link>
                  )}
                </div>
                {(active.alternatives.length > 0 || active.trails.length > 1) && (
                  <div className="nexus-hud__related">
                    {active.alternatives.slice(0, 3).map((alternative) => (
                      <Link key={alternative.slug} href={`/resources/${alternative.slug}`} className="nexus-hud__related-link">
                        {alternative.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
            {active.trails.length > 0 && selected === null && (
              <p className="nexus-hud__meta">
                {text.inTrails}: {active.trails.slice(0, 2).map((trail) => (locale === "en" ? trail.titleEn : trail.title)).join(" · ")}
              </p>
            )}
          </>
        ) : (
          <>
            <p className="nexus-hud__kicker">DevDocX Nexus</p>
            <p className="nexus-hud__body">{text.idle}</p>
          </>
        )}
      </div>
    </div>
  );
}
