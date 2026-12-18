"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { ComponentDemo } from "@/lib/components";

const Demo = dynamic(() => import("@/components/design/component-demo").then((mod) => mod.Demo), {
  ssr: false,
  loading: () => <div className="home-library__preview-poster" aria-hidden="true" />,
});

/**
 * Homepage library previews are below the fold. The engine chunk is only
 * requested when the card approaches the viewport, so the first paint and
 * hydration do not carry every interactive demo module.
 */
export function InteractivePreview({ demo }: { demo: ComponentDemo }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(() => typeof window !== "undefined" && typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120px 0px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef} className="library-card__preview-demo" aria-hidden="true">
      {near ? <Demo kind={demo} /> : <div className="home-library__preview-poster" aria-hidden="true" />}
    </div>
  );
}
