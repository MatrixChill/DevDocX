"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { usePrefersReducedMotion } from "@/lib/effects";
import { usePreferences } from "@/lib/preferences";

const SPECIAL_ROUTES = new Set(["/effects", "/vision"]);
const COLUMNS = ["0x1F 0x4A", "render();", "matrix / 6", "scrollY", "if (ready)", "dx://build"];
const FRAGMENTS = [
  "const world = create();\nworld.bind(catalog);\nworld.open();",
  "interface / surface\ntransition: morph\nfooter: stable",
  "camera.position.z = 9\nscene.add(surface)\nrenderer.render()",
  "grid / 42px\nmask / radial\nlight / #00FF41",
  "plan → stack → verify\nno timer before push\ncontent stays usable",
  "DEVDOCX\nDISCOVER\nBUILD\nEVOLVE",
];

/**
 * Matrix Morph is reserved for two signature destinations. Navigation is
 * never delayed: the overlay is decorative, non-interactive and disappears on
 * its own. Reduced motion, focus mode and lower quality never see it.
 */
export function MatrixMorph() {
  const pathname = usePathname();
  const motionReduced = usePrefersReducedMotion();
  const { preferences, ready } = usePreferences();
  const [run, setRun] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!ready || motionReduced || preferences.focus || preferences.quality !== "full") return;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (!SPECIAL_ROUTES.has(url.pathname) || url.pathname === pathname) return;
      setRun((value) => value + 1);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setRun(0), 650);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [motionReduced, pathname, preferences.focus, preferences.quality, ready]);

  if (!run) return null;

  return (
    <div key={run} className="matrix-morph" aria-hidden="true" data-testid="matrix-morph">
      {FRAGMENTS.map((fragment, index) => (
        <span
          key={COLUMNS[index]}
          className="matrix-morph__column"
          data-fragment={fragment}
          style={{ left: `${index * 16.7}%`, ["--i" as string]: index }}
        />
      ))}
      <span className="matrix-morph__scan" />
    </div>
  );
}
