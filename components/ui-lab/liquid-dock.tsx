"use client";

import { useRef, useState } from "react";

const ITEMS = ["⌂", "⌕", "◈", "◎", "✦", "☰", "⚙"];

export function LiquidDockDemo() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  function scaleFor(index: number) {
    if (hovered === null) return index === active ? 1.25 : 1;
    const distance = Math.abs(hovered - index);
    if (distance === 0) return 1.45;
    if (distance === 1) return 1.2;
    if (distance === 2) return 1.08;
    return 1;
  }

  return (
    <div className="ddx-demo !block !p-3">
      <div
        ref={containerRef}
        className="flex items-end justify-center gap-2 rounded-xl border border-line bg-surface/60 p-3 backdrop-blur"
        onMouseLeave={() => setHovered(null)}
      >
        {ITEMS.map((icon, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Item ${index + 1}`}
            aria-current={active === index ? "true" : undefined}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                const next = (index + 1) % ITEMS.length;
                setActive(next);
                (event.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
              } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                const previous = (index - 1 + ITEMS.length) % ITEMS.length;
                setActive(previous);
                (event.currentTarget.parentElement?.children[previous] as HTMLElement | undefined)?.focus();
              }
            }}
            onMouseEnter={() => setHovered(index)}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-[16px] transition-transform"
            style={{
              transform: `scale(${scaleFor(index)}) translateY(${hovered === index ? -6 : 0}px)`,
              boxShadow: active === index ? "0 0 0 2px var(--accent)" : undefined,
            }}
          >
            <span aria-hidden="true">{icon}</span>
            {active === index && <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-accent" />}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.1em] text-fg-faint">
        <span>Ativo: {active + 1}</span>
        <span>Ampliação por distância · indicador ativo · navegação por teclado</span>
      </div>
      <span className="ddx-demo-label">dock liquid glass · magnificação, seleção, foco</span>
    </div>
  );
}
