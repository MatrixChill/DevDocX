"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";

type LiquidNavItem = { href: string; label: string; active: boolean };

/**
 * Navigation with one shared liquid indicator.
 *
 * The indicator is measured from the real active link (so it adapts to the
 * label width, font scale and text-size preference) and moves with a damped
 * spring. It is purely decorative: links keep their native hit area, focus and
 * keyboard behaviour, and the indicator is hidden until measurement completes.
 */
export function LiquidNav({ items, label }: { items: LiquidNavItem[]; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [box, setBox] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [ready, setReady] = useState(false);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const index = items.findIndex((item) => item.active);
    const link = index >= 0 ? linkRefs.current[index] : null;
    if (!track || !link) return;
    const trackRect = track.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    setBox({
      x: linkRect.left - trackRect.left,
      y: linkRect.top - trackRect.top,
      width: linkRect.width,
      height: linkRect.height,
    });
    setReady(true);
  }, [items]);

  useEffect(() => {
    measure();
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    for (const link of linkRefs.current) if (link) observer.observe(link);
    window.addEventListener("resize", measure, { passive: true });
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  return (
    <div ref={trackRef} className="liquid-nav gap-0.5" data-ready={ready ? "true" : "false"} aria-label={label} role="navigation">
      <span
        className="liquid-nav__indicator"
        aria-hidden="true"
        style={{
          width: box.width,
          height: box.height,
          transform: `translate3d(${box.x}px, ${box.y}px, 0)`,
        }}
      />
      {items.map((item, index) => (
        <Link
          key={item.href}
          ref={(node) => {
            linkRefs.current[index] = node;
          }}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={clsx(
            "liquid-nav__link px-2.5 py-2 text-[calc(14px*var(--ts))]",
            item.active ? "text-fg" : "text-fg-muted hover:text-fg",
          )}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
