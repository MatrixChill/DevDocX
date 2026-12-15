"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import clsx from "clsx";
import { usePreferences } from "@/lib/preferences";

/**
 * Card with pointer-tracked light and an optional 3D tilt.
 *
 * The light is a CSS radial gradient driven by two custom properties, so
 * hovering never re-renders React and never changes the card's layout. Tilt is
 * limited to 2 degrees and disabled under reduced/off quality: the click target
 * moves by a few pixels at most, never enough to miss a tap.
 */
export function SpotlightCard({
  children,
  className,
  tilt = true,
}: {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { preferences } = usePreferences();
  const canTilt = tilt && preferences.quality === "full" && !preferences.focus;

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    node.style.setProperty("--sx", `${(x * 100).toFixed(2)}%`);
    node.style.setProperty("--sy", `${(y * 100).toFixed(2)}%`);
    if (canTilt) {
      node.style.transform = `perspective(900px) rotateX(${((0.5 - y) * 3).toFixed(2)}deg) rotateY(${((x - 0.5) * 3).toFixed(2)}deg)`;
    }
  }

  function onPointerLeave() {
    const node = ref.current;
    if (!node) return;
    node.style.transform = "";
  }

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={clsx("spot-card", className)}
      style={{ "--sx": "50%", "--sy": "0%" } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
