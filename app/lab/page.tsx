import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ScanEye } from "lucide-react";
import { LabClient } from "./lab-client";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "Design Lab — geradores visuais ao vivo",
    description:
      "Gera glassmorphism, gradientes, sombras, paletas e grelhas Bento com CSS copiável. Tudo corre no browser.",
    heading: "Ajusta, vê, copia o CSS.",
    intro:
      "Cada gerador produz CSS padrão, sem dependências. Os valores ficam no URL? Não — este laboratório é local e não persiste nada. Copia o que precisas antes de sair.",
    glassTitle: "Liquid Glass Lab",
    glassBody:
      "Seis métodos com o mesmo fundo: blur, espessura, SVG, shader, transmissão 3D e híbrido.",
  },
  en: {
    title: "Design Lab — live visual generators",
    description:
      "Generate glassmorphism, gradients, shadows, palettes and Bento grids with copyable CSS. Everything runs in the browser.",
    heading: "Tune it, see it, copy the CSS.",
    intro:
      "Every generator produces standard CSS with no dependencies. Are values kept in the URL? No — this laboratory is local and persists nothing. Copy what you need before you leave.",
    glassTitle: "Liquid Glass Lab",
    glassBody: "Six methods on the same background: blur, thickness, SVG, shader, 3D transmission and hybrid.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.title, description: copy.description };
}

export default async function LabPage() {
  const copy = COPY[await getServerLocale()];
  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8">
      <p className="kicker">DevDocX Design Lab</p>
      <h1 className="display mt-2 text-[calc(32px*var(--ts))] sm:text-[calc(40px*var(--ts))]">{copy.heading}</h1>
      <p className="mt-2 max-w-[64ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
      <Link
        href="/lab/glass"
        className="mt-4 flex max-w-[64ch] flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/25 bg-accent/[0.05] px-4 py-3 transition hover:border-accent/50"
      >
        <span className="flex items-start gap-2.5">
          <ScanEye size={16} className="mt-0.5 shrink-0 text-accent" />
          <span>
            <span className="block text-[calc(13px*var(--ts))] font-semibold text-fg">{copy.glassTitle}</span>
            <span className="mt-0.5 block text-[calc(12px*var(--ts))] text-fg-muted">{copy.glassBody}</span>
          </span>
        </span>
        <ArrowUpRight size={14} className="text-fg-faint" />
      </Link>
      <LabClient />
    </div>
  );
}
