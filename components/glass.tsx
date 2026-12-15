"use client";

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import clsx from "clsx";

type Quality = "high" | "medium" | "low";

/**
 * Reusable glass surface.
 *
 * Quality tiers:
 *  - high:   rim refraction (SVG displacement) + pointer-tracked specular light
 *  - medium: gradient rim + specular light, no filter
 *  - low:    flat translucent surface (also used under prefers-reduced-motion)
 *
 * The refraction is applied to the rim highlight layer only. Blurring the
 * backdrop stays a plain backdrop-filter so dense text never gets distorted.
 */
export function GlassSurface({
  children,
  className,
  contentClassName,
  quality = "high",
  interactive = true,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  quality?: Quality;
  interactive?: boolean;
  as?: "div" | "section" | "aside";
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!interactive) return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--gx", `${((event.clientX - rect.left) / rect.width) * 100}%`);
    node.style.setProperty("--gy", `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }

  return (
    <Tag
      ref={ref}
      onPointerMove={onPointerMove}
      className={clsx("ddx-glass", quality === "high" && "ddx-glass--refract", className)}
      style={{ "--gx": "50%", "--gy": "0%" } as CSSProperties}
    >
      <span className="ddx-glass__rim" aria-hidden="true" />
      {interactive && <span className="ddx-glass__specular" aria-hidden="true" />}
      <div className={clsx("ddx-glass__content", contentClassName)}>{children}</div>
    </Tag>
  );
}
