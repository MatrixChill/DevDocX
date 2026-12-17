import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FlaskConical, ShieldCheck } from "lucide-react";
import { GlassLab } from "@/components/glass-lab";
import "@/app/styles/glass-lab.css";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "Liquid Glass Lab — refração real vs blur",
    description:
      "Compara seis implementações de vidro na web: backdrop blur, espessura, refração SVG, shader WebGL, transmissão 3D e um híbrido — com fundo de teste e parâmetros reais.",
    kicker: "laboratório ótico",
    heading: "Vidro que dobra a luz. Ou apenas a desfoca.",
    intro:
      "O material nativo da Apple não existe na web. Esta página compara o que é honestamente reproduzível: desfoque, espessura, refração SVG, shader e transmissão tridimensional. O fundo de teste tem texto, grelha e cor para que a diferença seja visível.",
    note: "todas as amostras correm localmente, sem imagens externas",
  },
  en: {
    title: "Liquid Glass Lab — real refraction vs blur",
    description:
      "Compare six glass implementations on the web: backdrop blur, thickness, SVG refraction, WebGL shader, 3D transmission and a hybrid — with a test background and real parameters.",
    kicker: "optical laboratory",
    heading: "Glass that bends light. Or just blurs it.",
    intro:
      "Apple's native material does not exist on the web. This page compares what is honestly reproducible: blur, thickness, SVG refraction, a shader and 3D transmission. The test background has text, a grid and colour so the difference is visible.",
    note: "every sample runs locally, with no external images",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.title, description: copy.description };
}

export default async function GlassLabPage() {
  const copy = COPY[await getServerLocale()];
  return (
    <div>
      <div data-route="design" className="page-hero border-b border-line bg-surface/25">
        <div className="mx-auto max-w-[1240px] px-5 py-8">
          <Link href="/lab" className="inline-flex min-h-9 items-center gap-1.5 text-[calc(13px*var(--ts))] text-fg-muted hover:text-fg">
            <ArrowLeft size={14} /> Design Lab
          </Link>
          <p className="kicker mt-5 flex items-center gap-1.5">
            <FlaskConical size={11} className="text-accent" /> {copy.kicker}
          </p>
          <h1 className="display mt-2 max-w-[24ch] text-[calc(36px*var(--ts))] leading-[1.02] sm:text-[calc(52px*var(--ts))]">
            {copy.heading}
          </h1>
          <p className="mt-3 max-w-[72ch] text-[calc(16px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-[calc(12.5px*var(--ts))] text-fg-muted">
            <ShieldCheck size={12} className="text-ok" /> {copy.note}
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-[1240px] px-5 py-8">
        <GlassLab />
      </div>
    </div>
  );
}
