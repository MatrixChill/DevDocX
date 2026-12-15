"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

export function CopyButton({
  value,
  label = "Copiar",
  className,
  compact = false,
}: {
  value: string;
  label?: string;
  className?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copiado" : label}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-2 text-fg-muted transition hover:border-line-strong hover:text-fg focus-visible:outline-2",
        compact ? "px-1.5 py-1 text-[calc(12px*var(--ts))]" : "px-2.5 py-1.5 text-xs",
        copied && "border-accent/40 text-accent",
        className,
      )}
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {!compact && <span>{copied ? "Copiado" : label}</span>}
    </button>
  );
}
