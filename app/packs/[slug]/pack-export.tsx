"use client";

import { Download, Link2 } from "lucide-react";
import { useState } from "react";

type PackItem = {
  slug: string;
  name: string;
  url: string;
  install: { label: string; command: string }[];
};

export function PackExport({ pack }: { pack: { slug: string; name: string; items: PackItem[] } }) {
  const [copied, setCopied] = useState(false);

  function download() {
    const payload = {
      name: pack.name,
      slug: pack.slug,
      generatedBy: "DevDocX",
      generatedAt: new Date().toISOString().slice(0, 10),
      items: pack.items.map((i) => ({ name: i.name, url: i.url, install: i.install })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devdocx-pack-${pack.slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={download}
        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-3 text-[calc(12px*var(--ts))] font-semibold text-accent-ink hover:brightness-110"
      >
        <Download size={13} /> Exportar JSON
      </button>
      <button
        onClick={share}
        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted hover:border-line-strong hover:text-fg"
      >
        <Link2 size={13} /> {copied ? "copiado" : "partilhar"}
      </button>
    </div>
  );
}
