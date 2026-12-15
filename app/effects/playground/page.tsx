import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FlaskConical, GitCompare, Layers } from "lucide-react";
import { MotionPlayground } from "@/components/motion-playground";
import "@/app/styles/playground.css";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "Motion Playground — transições reais",
    description:
      "Compara shared element morph, layout reorder, máscara, tipografia Matrix e profundidade com dois layouts reais e parâmetros ajustáveis.",
    kicker: "laboratório de movimento",
    heading: "Duas composições. A transição entre elas.",
    intro:
      "Este laboratório compara os candidatos à transição global com conteúdo real do DevDocX. Muda o layout, ajusta duração, easing e intensidade, e observa o que se move — não apenas uma caixa a alterar a opacidade.",
    atlas: "Atlas completo",
    budget: "Orçamento de movimento",
  },
  en: {
    title: "Motion Playground — real transitions",
    description:
      "Compare shared element morph, layout reorder, a mask, Matrix typography and depth with two real layouts and adjustable parameters.",
    kicker: "motion laboratory",
    heading: "Two compositions. The transition between them.",
    intro:
      "This laboratory compares candidates for the global transition against real DevDocX content. Change the layout, adjust duration, easing and intensity, and watch what actually moves — not just a box fading.",
    atlas: "Full atlas",
    budget: "Motion budget",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.title, description: copy.description };
}

export default async function PlaygroundPage() {
  const copy = COPY[await getServerLocale()];
  return (
    <div>
      <div data-route="design" className="page-hero border-b border-line bg-surface/25">
        <div className="mx-auto max-w-[1240px] px-5 py-8">
          <Link href="/effects" className="inline-flex min-h-9 items-center gap-1.5 text-[calc(13px*var(--ts))] text-fg-muted hover:text-fg">
            <ArrowLeft size={14} /> Effect Atlas
          </Link>
          <p className="kicker mt-5 flex items-center gap-1.5">
            <FlaskConical size={11} className="text-accent" /> {copy.kicker}
          </p>
          <h1 className="display mt-2 max-w-[22ch] text-[calc(36px*var(--ts))] leading-[1.02] sm:text-[calc(52px*var(--ts))]">
            {copy.heading}
          </h1>
          <p className="mt-3 max-w-[70ch] text-[calc(15px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/effects" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12.5px*var(--ts))] text-fg-muted hover:text-fg">
              <Layers size={12} /> {copy.atlas}
            </Link>
            <Link href="/dev/motion" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12.5px*var(--ts))] text-fg-muted hover:text-fg">
              <GitCompare size={12} /> {copy.budget}
            </Link>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1240px] px-5 py-8">
        <MotionPlayground />
      </div>
    </div>
  );
}
