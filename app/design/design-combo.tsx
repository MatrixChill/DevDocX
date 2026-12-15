"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Shuffle } from "lucide-react";
import { VISUAL_STYLES } from "@/lib/styles";
import { SelectControl } from "@/components/ui/select-control";
import { useI18n } from "@/lib/i18n";

const TECHS = ["react", "nextjs", "vue", "svelte", "tailwind", "css", "three"] as const;

export function DesignCombo() {
  const router = useRouter();
  const { locale } = useI18n();
  const en = locale === "en";
  const [style, setStyle] = useState("liquid-glass");
  const [tech, setTech] = useState("");
  const [price, setPrice] = useState("");

  const priceOptions = [
    { value: "", label: en ? "Any price" : "Qualquer preço" },
    { value: "free", label: en ? "Free" : "Gratuito" },
    { value: "freemium", label: "Freemium" },
  ];

  function open() {
    const params = new URLSearchParams();
    params.set("tag", style);
    if (tech) params.append("tag", tech);
    if (price) params.set("pricing", price);
    router.push(`/explore?${params.toString()}`);
  }

  function surprise() {
    const nextStyle = VISUAL_STYLES[Math.floor(Math.random() * VISUAL_STYLES.length)];
    const params = new URLSearchParams();
    params.set("tag", nextStyle?.id ?? "liquid-glass");
    router.push(`/explore?${params.toString()}`);
  }

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-[180px] flex-1 flex-col gap-1.5">
          <span className="kicker">{en ? "Style" : "Estilo"}</span>
          <SelectControl
            label={en ? "Style" : "Estilo"}
            value={style}
            onChange={setStyle}
            options={VISUAL_STYLES.map((item) => ({ value: item.id, label: item.name }))}
          />
        </div>
        <div className="flex min-w-[140px] flex-col gap-1.5">
          <span className="kicker">{en ? "Technology" : "Tecnologia"}</span>
          <SelectControl
            label={en ? "Technology" : "Tecnologia"}
            value={tech}
            onChange={setTech}
            options={[
              { value: "", label: en ? "Any" : "Qualquer" },
              ...TECHS.map((item) => ({ value: item, label: item })),
            ]}
          />
        </div>
        <div className="flex min-w-[140px] flex-col gap-1.5">
          <span className="kicker">{en ? "Price" : "Preço"}</span>
          <SelectControl
            label={en ? "Price" : "Preço"}
            value={price}
            onChange={setPrice}
            options={priceOptions}
          />
        </div>
        <button
          onClick={open}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink hover:brightness-110"
        >
          {en ? "Combine" : "Combinar"} <ArrowRight size={13} />
        </button>
        <button
          onClick={surprise}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
          title={en ? "Random style" : "Estilo aleatório"}
        >
          <Shuffle size={13} /> {en ? "surprise me" : "surpreende-me"}
        </button>
      </div>
      <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-faint">
        {en
          ? "The combination uses real catalogue filters. If no resource matches every criterion, the catalogue says so instead of inventing results."
          : "A combinação usa filtros reais do catálogo. Se nenhum recurso corresponder a todos os critérios, o catálogo di-lo em vez de inventar resultados."}
      </p>
    </div>
  );
}
