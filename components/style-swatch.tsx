import clsx from "clsx";

/**
 * Pure-CSS previews of each visual style. No images, no external assets:
 * the swatch is the actual technique, so the preview stays honest and fast.
 */
export function StyleSwatch({ id, className }: { id: string; className?: string }) {
  const base = clsx("relative isolate h-full w-full overflow-hidden bg-surface-2", className);

  switch (id) {
    case "liquid-glass":
      return (
        <div className={base}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,#3f6b2a_0%,transparent_55%),radial-gradient(circle_at_80%_70%,#7a3f2a_0%,transparent_50%),radial-gradient(circle_at_50%_50%,#1c2a3f_0%,transparent_70%)]" />
          <div className="absolute left-1/2 top-1/2 h-[52%] w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-[18px] border border-white/25 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,.55),0_18px_40px_-20px_rgba(0,0,0,.9)] backdrop-blur-md" />
          <div className="absolute left-1/2 top-1/2 h-[20%] w-[38%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-white/8 backdrop-blur-sm" />
          <div className="absolute bottom-2 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-full bg-white/40" />
        </div>
      );
    case "glassmorphism":
      return (
        <div className={base}>
          <div className="absolute -left-4 top-2 h-16 w-16 rounded-full bg-accent/50 blur-xl" />
          <div className="absolute bottom-0 right-0 h-20 w-20 rounded-full bg-copper/50 blur-xl" />
          <div className="absolute inset-x-6 top-1/2 h-16 -translate-y-1/2 rounded-xl border border-white/30 bg-white/10 backdrop-blur-md" />
        </div>
      );
    case "bento":
      return (
        <div className={clsx(base, "grid grid-cols-3 grid-rows-3 gap-1.5 p-2")}>
          <div className="col-span-2 row-span-2 rounded-md border border-line-strong bg-surface-3" />
          <div className="rounded-md border border-accent/30 bg-accent/15" />
          <div className="rounded-md border border-line-strong bg-surface" />
          <div className="rounded-md border border-copper/30 bg-copper/15" />
          <div className="col-span-2 rounded-md border border-line-strong bg-surface-3" />
        </div>
      );
    case "minimal":
      return (
        <div className={clsx(base, "flex flex-col justify-center gap-2 px-5")}>
          <div className="h-[1px] w-full bg-line-strong" />
          <div className="h-2 w-3/4 rounded-sm bg-fg/75" />
          <div className="h-1.5 w-1/2 rounded-sm bg-fg/20" />
          <div className="mt-2 h-[1px] w-8 bg-accent" />
        </div>
      );
    case "brutalism":
      return (
        <div className={clsx(base, "p-2.5")}>
          <div className="h-full w-full border-2 border-fg bg-accent p-1.5">
            <div className="h-2 w-2/3 bg-accent-ink" />
            <div className="mt-1 h-1.5 w-1/2 bg-accent-ink/50" />
            <div className="mt-3 h-5 w-full border-2 border-accent-ink" />
          </div>
        </div>
      );
    case "aurora":
      return (
        <div className={base}>
          <div className="absolute -left-6 top-0 h-24 w-32 rounded-full bg-[#4e7a3e] opacity-70 blur-2xl" />
          <div className="absolute -right-4 bottom-0 h-24 w-28 rounded-full bg-[#8a5a35] opacity-60 blur-2xl" />
          <div className="absolute left-1/3 top-1/3 h-16 w-20 rounded-full bg-[#3b5a7a] opacity-60 blur-2xl" />
          <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:3px_3px]" />
        </div>
      );
    case "terminal-ui":
      return (
        <div
          className={clsx(base, "p-3 font-mono text-[calc(11px*var(--ts))] leading-[1.6] text-[#8fbf6a]")}
          style={{ backgroundColor: "#08090a" }}
        >
          <div className="flex gap-1.5">
            <span className="text-[#d8d4c8]">~/dev</span>
            <span className="text-[#7dff8a]">$</span>
            <span>serve --port 3000</span>
          </div>
          <div className="mt-1 text-[#93b07f]">ready in 412ms</div>
          <div className="text-[#93b07f]">▲ localhost:3000</div>
          <div className="mt-1 h-1.5 w-2 bg-[#7dff8a]/80" />
        </div>
      );
    case "material":
      return (
        <div className={clsx(base, "flex items-end gap-2 p-3")}>
          <div className="h-10 flex-1 rounded-xl bg-surface-3 shadow-lg" />
          <div className="h-14 flex-1 rounded-xl bg-accent/25 shadow-xl" />
          <div className="h-7 flex-1 rounded-full bg-copper/25" />
        </div>
      );
    case "spatial":
      return (
        <div className={base}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,#26332a_0%,transparent_60%)]" />
          <div className="absolute left-4 top-5 h-9 w-20 rounded-lg border border-white/20 bg-white/10 shadow-2xl backdrop-blur-sm [transform:rotateY(-18deg)_rotateX(6deg)]" />
          <div className="absolute bottom-4 right-5 h-10 w-16 rounded-lg border border-white/25 bg-white/15 shadow-2xl backdrop-blur-md [transform:rotateY(16deg)]" />
          <div className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/50 bg-accent/30 blur-[1px]" />
        </div>
      );
    case "neumorphism":
      return (
        <div className={clsx(base, "flex items-center justify-center bg-[#1a1d20]")}>
          <div className="h-12 w-20 rounded-xl bg-[#1a1d20] shadow-[8px_8px_16px_#0d0f10,-8px_-8px_16px_#272b2f]" />
        </div>
      );
    case "claymorphism":
      return (
        <div className={clsx(base, "flex items-end justify-center gap-2 p-3")}>
          <div className="h-10 w-10 rounded-[40%] bg-accent/60 shadow-[inset_-3px_-3px_8px_rgba(0,0,0,.25),inset_3px_3px_8px_rgba(255,255,255,.35),4px_8px_16px_rgba(0,0,0,.4)]" />
          <div className="h-14 w-12 rounded-[38%] bg-copper/60 shadow-[inset_-3px_-3px_8px_rgba(0,0,0,.25),inset_3px_3px_8px_rgba(255,255,255,.3),4px_8px_16px_rgba(0,0,0,.4)]" />
        </div>
      );
    case "editorial":
      return (
        <div className={clsx(base, "flex flex-col gap-1.5 p-3")}>
          <div className="font-serif text-[calc(18px*var(--ts))] leading-none text-fg">Aa</div>
          <div className="h-[1px] w-full bg-line-strong" />
          <div className="grid grid-cols-3 gap-1.5">
            <div className="col-span-2 space-y-1">
              <div className="h-1 w-full bg-fg/30" />
              <div className="h-1 w-5/6 bg-fg/20" />
              <div className="h-1 w-full bg-fg/20" />
            </div>
            <div className="h-8 border border-line-strong bg-surface-3" />
          </div>
        </div>
      );
    case "matrix":
      return (
        <div className={clsx(base, "p-3 font-mono text-[calc(10px*var(--ts))] leading-[1.45] text-[#7dff8a]")} style={{ backgroundColor: "#05080a" }}>
          <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(125,255,138,.12)_1px,transparent_1px)] [background-size:100%_6px]" />
          <div className="relative flex justify-between">
            <span>01</span><span className="opacity-90">10</span><span>11</span>
          </div>
          <div className="relative mt-1 text-[#b9ffc0]">WAKE UP</div>
          <div className="relative mt-0.5 opacity-80">follow the white rabbit_</div>
          <div className="absolute bottom-2 right-2 h-1.5 w-1.5 rounded-full bg-[#7dff8a] shadow-[0_0_10px_#7dff8a]" />
        </div>
      );
    case "futurism":
      return (
        <div className={base}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,#2b4a5a_0%,#0b1216_55%,#06090b_100%)]" />
          <div className="absolute left-1/2 top-[38%] h-[1px] w-[70%] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#9fe8ff] to-transparent opacity-70" />
          <div className="absolute left-1/2 top-[38%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#9fe8ff]/40 bg-[#9fe8ff]/10 blur-[1px]" />
          <div className="absolute bottom-2 left-3 rounded bg-[#06090b] px-1.5 py-0.5 font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.24em] text-[#9fe8ff]">vector / 04</div>
          <div className="absolute right-3 top-2 h-1 w-8 bg-[#9fe8ff]/60" />
        </div>
      );
    case "cyberpunk":
      return (
        <div className={clsx(base, "p-3")} style={{ backgroundColor: "#0a0710" }}>
          <div className="absolute -left-4 top-4 h-10 w-24 rotate-[-8deg] bg-[#ff2e88]/20 blur-md" />
          <div className="absolute bottom-5 right-0 h-12 w-20 rotate-[10deg] bg-[#00e5ff]/15 blur-md" />
          <div className="relative text-[calc(13px*var(--ts))] font-black uppercase leading-none tracking-[-0.04em] text-[#f5e9ff] [text-shadow:2px_0_#ff2e88,-2px_0_#00e5ff]">neon<br />error</div>
          <div className="relative mt-2 h-[1px] w-2/3 bg-[#00e5ff]/70" />
          <div className="relative mt-1 font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.2em] text-[#ff5aa2]">sector 7 // 0x2f</div>
        </div>
      );
    case "retro":
      return (
        <div className={clsx(base, "flex flex-col justify-between p-3")} style={{ backgroundColor: "#e8d7b8" }}>
          <div className="font-serif text-[calc(26px*var(--ts))] leading-none text-[#3b2a1a]">Aa</div>
          <div>
            <div className="h-[2px] w-full bg-[#b34a2a]" />
            <div className="mt-1 font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.18em] text-[#4c3622]">slow press / 1974</div>
          </div>
          <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#3b2a1a_0.5px,transparent_0.5px)] [background-size:3px_3px]" />
        </div>
      );
    case "premium":
      return (
        <div className={clsx(base, "flex flex-col justify-between p-3")} style={{ backgroundColor: "#121110" }}>
          <div className="font-serif text-[calc(22px*var(--ts))] leading-none text-[#e8e2d6]">Atelier</div>
          <div className="space-y-1.5">
            <div className="h-[1px] w-full bg-[#e8e2d6]/20" />
            <div className="flex items-center justify-between font-mono text-[calc(8px*var(--ts))] uppercase tracking-[0.18em] text-[#b8ae9d]">
              <span>collection 01</span><span>↗</span>
            </div>
          </div>
        </div>
      );
    case "cinematic":
      return (
        <div className={base}>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#f0a35e_0%,#8a4a3c_55%,#1b1218_100%)]" />
          <div className="absolute inset-x-0 top-0 h-[14%] bg-black" />
          <div className="absolute inset-x-0 bottom-0 h-[14%] bg-black" />
          <div className="absolute left-1/2 top-[52%] h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe6b8] blur-[2px]" />
          <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.28em] text-black/80">take 03</div>
        </div>
      );
    case "holographic":
      return (
        <div className={clsx(base, "flex items-center justify-center")} style={{ backgroundColor: "#0c0c12" }}>
          <div className="absolute inset-0 bg-[conic-gradient(from_200deg_at_50%_50%,#ff8ad8_0%,#8ad8ff_18%,#b8ff8a_36%,#fff08a_54%,#ff8ad8_72%,#8ad8ff_100%)] opacity-45 blur-xl" />
          <div className="relative h-14 w-24 rounded-lg border border-white/50 bg-[linear-gradient(130deg,rgba(255,255,255,.55),rgba(255,255,255,.05)_35%,rgba(255,255,255,.35)_60%,rgba(255,255,255,.08))] shadow-[0_10px_30px_-12px_rgba(255,138,216,.8)] backdrop-blur-sm" />
          <div className="absolute bottom-2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.24em] text-white">foil / 02</div>
        </div>
      );
    case "swiss":
      return (
        <div className={clsx(base, "p-3")} style={{ backgroundColor: "#f2f0eb" }}>
          <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(#111_1px,transparent_1px),linear-gradient(90deg,#111_1px,transparent_1px)] [background-size:20px_20px]" />
          <div className="relative text-[calc(24px*var(--ts))] font-bold leading-[0.85] tracking-[-0.06em] text-[#111]">Neue<br />Ordnung</div>
          <div className="relative mt-2 h-3 w-3 bg-[#d0342c]" />
          <div className="absolute bottom-2 right-3 font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.16em] text-[#111]/80">grid 12 / 1961</div>
        </div>
      );
    case "y2k":
      return (
        <div className={clsx(base, "flex items-center justify-center")} style={{ background: "linear-gradient(160deg,#061a4a,#0b6cff 55%,#8fd6ff)" }}>
          <div className="absolute h-16 w-16 rounded-full border border-white/60 bg-[radial-gradient(circle_at_32%_28%,#ffffff_0%,#c9e6ff_18%,#5b8fd6_48%,#1b2f6b_100%)] shadow-[0_8px_24px_rgba(0,0,0,.45)]" />
          <div className="absolute right-2 top-2 h-4 w-4 rounded-full border border-white/50 bg-white/25 backdrop-blur-sm" />
          <div className="absolute bottom-2 left-3 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.2em] text-white">online / 2000</div>
          <div className="absolute left-2 top-1/2 h-6 w-6 rounded-full border border-white/40 bg-white/10" />
        </div>
      );
    case "pixel-art":
      return (
        <div className={clsx(base, "grid grid-cols-8 grid-rows-5")} style={{ backgroundColor: "#14121f" }}>
          {Array.from({ length: 40 }, (_, index) => (
            <div
              key={index}
              className={clsx(
                "border-[0.5px] border-black/20",
                [10, 11, 18, 19, 20, 21, 26, 27, 28, 29].includes(index)
                  ? "bg-[#8be36a]"
                  : [5, 12, 13, 14, 22, 30].includes(index)
                    ? "bg-[#3f6b2a]"
                    : index === 21
                      ? "bg-[#ffd166]"
                      : "bg-transparent",
              )}
            />
          ))}
        </div>
      );
    case "apple":
      return (
        <div className={clsx(base, "p-3")} style={{ backgroundColor: "#e9e6df" }}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#c9d8e8_0%,transparent_55%),radial-gradient(circle_at_80%_80%,#d8c9b8_0%,transparent_50%)]" />
          <div className="relative flex items-center justify-between">
            <div className="text-[calc(13px*var(--ts))] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Library</div>
            <div className="h-5 w-5 rounded-full border border-black/10 bg-white/40 backdrop-blur-sm" />
          </div>
          <div className="relative mt-4 rounded-xl border border-white/70 bg-white/45 p-2 shadow-[0_8px_20px_-12px_rgba(0,0,0,.35)] backdrop-blur-md">
            <div className="h-1.5 w-16 rounded-full bg-[#1d1d1f]/70" />
            <div className="mt-1.5 h-1 w-24 rounded-full bg-[#1d1d1f]/25" />
          </div>
          <div className="absolute bottom-2 left-3 font-mono text-[calc(9px*var(--ts))] uppercase tracking-[0.16em] text-[#1d1d1f]/80">clarity / space</div>
        </div>
      );
    default:
      return <div className={clsx(base, "dotgrid")} />;
  }
}
