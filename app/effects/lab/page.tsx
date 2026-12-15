// i18n-coverage: reviewed — every visible string is in the PT/EN COPY map.
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowUpRight, Boxes, Gauge, Layers, Sparkles } from "lucide-react";
import { SIGNATURE_COUNT } from "@/lib/signature-lab";
import { SignatureBrowser } from "@/components/signature/signature-browser";
import { Badge } from "@/components/ui";
import { RevealText } from "@/components/reveal-text";
import "./lab.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  return {
    title: locale === "en" ? "Signature Lab — twenty advanced demonstrations" : "Signature Lab — vinte demonstrações avançadas",
    description:
      locale === "en"
        ? "Raymarched orbs and liquid metal, optical glass, particle morphing, gravity fields, procedural stained glass, kinetic and 3D typography, holographic cards, logo reveals, cinematic tunnels, advanced transitions and magnetic interfaces. Try them, change every parameter and save a preset."
        : "Orbs com raymarching e metal líquido, vidro ótico, partículas que se transformam, campos gravitacionais, vitral procedural, tipografia cinética e 3D, cartões holográficos, revelações de logótipo, túneis cinematográficos, transições avançadas e interfaces magnéticas. Experimenta, muda cada parâmetro e guarda um preset.",
    alternates: { canonical: "/effects/lab" },
  };
}

const COPY = {
  pt: {
    back: "Effect Atlas",
    kicker: "Signature Lab",
    title: "Vinte efeitos que podes experimentar a sério.",
    accent: "experimentar a sério",
    intro:
      "Não são capturas nem links: são implementações originais que correm neste palco. Cada uma tem parâmetros que mudam o que vês, presets com identidade própria e uma ficha com técnica, custo, requisitos e limites. As fontes que informaram a técnica aparecem na ficha, com a sua licença.",
    original: "implementação original",
    noCopy: "sem copiar código de terceiros",
    params: "parâmetros reais",
    stage: "palco com intenção",
    note:
      "A composição cinematográfica é a mesma que o Video Playground desenha e exporta. Os orbs usam raymarching num único contexto WebGL; as partículas e o fluido usam Canvas 2D com orçamento fixo. Com movimento reduzido, cada demonstração desenha uma composição estática.",
    counts: [
      { value: SIGNATURE_COUNT.demos, pt: "demonstrações", en: "demonstrations" },
      { value: SIGNATURE_COUNT.presets, pt: "presets", en: "presets" },
      { value: SIGNATURE_COUNT.webgl, pt: "shaders WebGL", en: "WebGL shaders" },
      { value: SIGNATURE_COUNT.canvas + SIGNATURE_COUNT.css, pt: "canvas e DOM", en: "canvas and DOM" },
    ],
    backEffects: "Ver o Effect Atlas completo",
  },
  en: {
    back: "Effect Atlas",
    kicker: "Signature Lab",
    title: "Twenty effects you can genuinely try.",
    accent: "genuinely try",
    intro:
      "These are not screenshots or links: they are original implementations running on this stage. Each has parameters that change what you see, presets with their own identity and a page with technique, cost, requirements and limits. The sources that informed the technique appear on the page with their licence.",
    original: "original implementation",
    noCopy: "no third-party code copied",
    params: "real parameters",
    stage: "a stage with intent",
    note:
      "The cinematic composition is the same one the Video Playground draws and exports. The orbs use raymarching in a single WebGL context; particles and fluid use Canvas 2D with a fixed budget. With reduced motion, every demonstration draws a static composition.",
    counts: [
      { value: SIGNATURE_COUNT.demos, pt: "demonstrações", en: "demonstrations" },
      { value: SIGNATURE_COUNT.presets, pt: "presets", en: "presets" },
      { value: SIGNATURE_COUNT.webgl, pt: "shaders WebGL", en: "WebGL shaders" },
      { value: SIGNATURE_COUNT.canvas + SIGNATURE_COUNT.css, pt: "canvas e DOM", en: "canvas and DOM" },
    ],
    backEffects: "See the complete Effect Atlas",
  },
} as const;

export default async function SignatureLabPage() {
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  const copy = COPY[locale];

  return (
    <div className="sig-page">
      <section className="sig-hero">
        <div className="sig-hero__aura" aria-hidden="true" />
        <div className="sig-hero__inner">
          <Link href="/effects" className="sig-hero__back">
            ← {copy.back}
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone="accent">{copy.kicker}</Badge>
            <Badge tone="outline">{copy.original}</Badge>
            <Badge tone="outline">{copy.noCopy}</Badge>
            <Badge tone="outline">{copy.params}</Badge>
          </div>
          <h1 className="sig-hero__title">
            <RevealText text={copy.title} accent={copy.accent} />
          </h1>
          <p className="sig-hero__intro">{copy.intro}</p>
          <div className="sig-hero__counts">
            {copy.counts.map((entry) => (
              <div key={entry.en}>
                <strong>{entry.value}</strong>
                <span>{locale === "en" ? entry.en : entry.pt}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sig-section">
        <SignatureBrowser />
      </section>

      <section className="sig-notes">
        <div className="sig-notes__icons" aria-hidden="true">
          <Sparkles size={16} />
          <Boxes size={16} />
          <Layers size={16} />
          <Gauge size={16} />
        </div>
        <p>{copy.note}</p>
        <Link href="/effects" className="sig-notes__link">
          {copy.backEffects} <ArrowUpRight size={13} />
        </Link>
      </section>
    </div>
  );
}
