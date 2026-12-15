"use client";

import { useEffect, useRef, useState } from "react";
import type { ComponentDemo } from "@/lib/components";
import { Demo } from "@/components/design/component-demo";

/**
 * Only mount an animated demonstration when its card approaches the viewport.
 * The placeholder keeps the exact card height, so activating a demo never
 * shifts the grid. This prevents dozens of rAF loops and timers starting at
 * once on a page with 68 components.
 */
export function LazyDemo({ kind }: { kind: ComponentDemo }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Defer one frame: setting state synchronously in an effect forces a
      // second render pass before paint.
      const frame = requestAnimationFrame(() => setActive(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "220px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="h-full w-full">
      {active ? (
        <Demo kind={kind} />
      ) : (
        <div className="ddx-demo ddx-demo-placeholder" aria-hidden="true">
          <span className="ddx-demo-placeholder__line" />
          <span className="ddx-demo-placeholder__line short" />
        </div>
      )}
    </div>
  );
}
