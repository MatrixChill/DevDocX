import clsx from "clsx";
import type { ReactNode } from "react";
import { PRICING_LABELS, PRICING_LABELS_EN, type PricingModel } from "@/lib/types";
import { PLATFORM_LABELS, type Platform } from "@/lib/types";

type BadgeLocale = "pt" | "en";

export function Badge({
  children,
  tone = "neutral",
  title,
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "accent" | "copper" | "ok" | "warn" | "danger" | "outline";
  title?: string;
  className?: string;
}) {
  return (
    <span
      title={title}
      style={tone === "accent" ? { color: "color-mix(in oklab, var(--accent) 78%, var(--fg))" } : undefined}
      className={clsx(
        "inline-flex items-center gap-1 rounded-full border px-2 py-[3px] text-[calc(12px*var(--ts))] font-medium leading-none tracking-[0.01em] whitespace-nowrap",
        tone === "neutral" && "border-line bg-surface-2 text-fg-muted",
        tone === "outline" && "border-line-strong bg-transparent text-fg-muted",
        tone === "accent" && "border-transparent bg-accent/15 text-accent",
        tone === "copper" && "border-transparent bg-copper/15 text-copper",
        tone === "ok" && "border-transparent bg-ok/15 text-ok",
        tone === "warn" && "border-transparent bg-warn/15 text-warn",
        tone === "danger" && "border-transparent bg-danger/15 text-danger",
        className,
      )}
    >
      {children}
    </span>
  );
}

const PRICING_TONE: Record<PricingModel, "accent" | "copper" | "warn" | "neutral" | "danger"> = {
  free: "accent",
  student: "accent",
  freemium: "copper",
  trial: "warn",
  usage: "warn",
  paid: "neutral",
  unknown: "neutral",
};

/** The locale is a prop, not a hook: these badges render on the server too. */
export function PricingBadge({
  pricing,
  freeTierNotes,
  locale = "pt",
}: {
  pricing: PricingModel;
  freeTierNotes?: string;
  locale?: BadgeLocale;
}) {
  const labels = locale === "en" ? PRICING_LABELS_EN : PRICING_LABELS;
  return (
    <Badge tone={PRICING_TONE[pricing]} title={freeTierNotes}>
      {labels[pricing]}
    </Badge>
  );
}

export function LicenseBadge({
  group,
  license,
  locale = "pt",
}: {
  group: string;
  license: string;
  locale?: BadgeLocale;
}) {
  const label =
    group === "open"
      ? license.toUpperCase()
      : group === "source-available"
        ? "Source available"
        : group === "proprietary"
          ? locale === "en"
            ? "Proprietary"
            : "Proprietário"
          : locale === "en"
            ? "Unknown licence"
            : "Licença ?";
  return <Badge tone={group === "open" ? "ok" : group === "proprietary" ? "neutral" : "outline"}>{label}</Badge>;
}

export function PlatformList({ platforms, max = 5 }: { platforms: string[]; max?: number }) {
  const shown = platforms.slice(0, max);
  const rest = platforms.length - shown.length;
  return (
    <span className="flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-faint">
      {shown.map((p) => (
        <span key={p} className="rounded border border-line px-1.5 py-[1px] font-mono text-[calc(12px*var(--ts))] uppercase tracking-wide">
          {PLATFORM_LABELS[p as Platform] ?? p}
        </span>
      ))}
      {rest > 0 && <span>+{rest}</span>}
    </span>
  );
}

export function SectionHeading({
  kicker,
  title,
  description,
  action,
}: {
  kicker?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
      <div className="max-w-2xl">
        {kicker && <p className="kicker mb-2">{kicker}</p>}
        <h2 className="display text-2xl text-fg sm:text-[calc(28px*var(--ts))]">{title}</h2>
        {description && <p className="mt-1.5 text-sm text-fg-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-line-strong px-6 py-14">
      <p className="font-mono text-[calc(12px*var(--ts))] uppercase tracking-widest text-fg-faint">Sem resultados</p>
      <h3 className="display text-xl">{title}</h3>
      <p className="max-w-md text-sm text-fg-muted">{description}</p>
      {action}
    </div>
  );
}

export function Stat({ value, label, hint }: { value: string | number; label: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-[calc(22px*var(--ts))] leading-none text-fg tabular-nums" title={hint}>
        {value}
      </span>
      <span className="text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">{label}</span>
    </div>
  );
}
