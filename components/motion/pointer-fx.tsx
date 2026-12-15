"use client";

import { useCallback, useRef, type CSSProperties, type ReactNode } from "react";
import clsx from "clsx";
import { useGraphicsPlan } from "@/lib/use-graphics-plan";
import { usePrefersReducedMotion } from "@/lib/effects";

/**
 * Pointer motion, gated by the same plan as every other effect.
 *
 * These components only write CSS custom properties on the element under the
 * pointer, so the browser owns the paint. No React state changes per move, no
 * layout reads in a loop, and the layers sit behind content (never over text).
 */
export function usePointerMotion() {
  const { plan } = useGraphicsPlan();
  const reduced = usePrefersReducedMotion();
  return !reduced && plan.maxLiveStages > 0;
}

type FieldStyle = CSSProperties & { "--px"?: string; "--py"?: string };

/** A spotlight that follows the pointer inside a title or panel. */
export function CursorSpotlight({
  children,
  className,
  radius = 220,
}: {
  children: ReactNode;
  className?: string;
  radius?: number;
}) {
  const enabled = usePointerMotion();
  const ref = useRef<HTMLDivElement>(null);

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node || event.pointerType === "touch") return;
    const rect = node.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    node.style.setProperty("--px", `${x.toFixed(2)}%`);
    node.style.setProperty("--py", `${y.toFixed(2)}%`);
  }, []);

  const onPointerLeave = useCallback(() => {
    const node = ref.current;
    node?.style.removeProperty("--px");
    node?.style.removeProperty("--py");
  }, []);

  return (
    <div
      ref={ref}
      onPointerMove={enabled ? onPointerMove : undefined}
      onPointerLeave={enabled ? onPointerLeave : undefined}
      className={clsx("cursor-spot", className)}
      style={{ "--spot-radius": `${radius}px` } as FieldStyle}
      data-live={enabled ? "true" : "false"}
    >
      {children}
      <span className="cursor-spot__glow" aria-hidden="true" />
    </div>
  );
}

/** A small pull toward the pointer. The pure offset returns when it leaves. */
export function Magnetic({
  children,
  className,
  strength = 8,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const enabled = usePointerMotion();
  const ref = useRef<HTMLSpanElement>(null);

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLSpanElement>) => {
      const node = ref.current;
      if (!node || event.pointerType === "touch") return;
      const rect = node.getBoundingClientRect();
      const dx = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const dy = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      node.style.transform = `translate3d(${(dx * strength).toFixed(2)}px, ${(dy * strength).toFixed(2)}px, 0)`;
    },
    [strength],
  );

  const reset = useCallback(() => {
    if (ref.current) ref.current.style.transform = "";
  }, []);

  return (
    <span
      ref={ref}
      className={clsx("magnetic", className)}
      onPointerMove={enabled ? onPointerMove : undefined}
      onPointerLeave={enabled ? reset : undefined}
      onBlur={reset}
    >
      {children}
    </span>
  );
}

/**
 * One listener for a whole grid of cards. The hovered card gets `--px`/`--py`,
 * which the CSS uses for a reflection and a reactive gradient.
 */
export function PointerCards({ children, className }: { children: ReactNode; className?: string }) {
  const enabled = usePointerMotion();
  const ref = useRef<HTMLDivElement>(null);

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const root = ref.current;
    if (!root) return;
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-pointer-card]");
    if (!target) return;
    if (root.dataset.activeCard && root.dataset.activeCard !== target.dataset.pointerCard) {
      const previous = root.querySelector<HTMLElement>(`[data-pointer-card="${root.dataset.activeCard}"]`);
      previous?.style.removeProperty("--px");
      previous?.style.removeProperty("--py");
    }
    root.dataset.activeCard = target.dataset.pointerCard ?? "";
    const rect = target.getBoundingClientRect();
    target.style.setProperty("--px", `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(2)}%`);
    target.style.setProperty("--py", `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(2)}%`);
  }, []);

  const clear = useCallback(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>("[data-pointer-card]").forEach((card) => {
      card.style.removeProperty("--px");
      card.style.removeProperty("--py");
    });
    delete root.dataset.activeCard;
  }, []);

  return (
    <div
      ref={ref}
      className={clsx("pointer-cards", className)}
      onPointerMove={enabled ? onPointerMove : undefined}
      onPointerLeave={enabled ? clear : undefined}
      data-live={enabled ? "true" : "false"}
    >
      {children}
    </div>
  );
}
