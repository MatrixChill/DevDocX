import type { Metadata } from "next";
import { CreativeMixer } from "@/components/mixer/creative-mixer";
import { getServerLocale } from "@/lib/locale-server";
import "@/app/styles/mixer.css";

const COPY = {
  pt: {
    title: "DevDocX Creative Mixer — composição ao vivo",
    description:
      "Combina paleta, fundo, orbe, aura, partículas, vidro e tipografia numa composição ao vivo, com cenários reais. Guarda no board e exporta prompt, tokens CSS e JSON com os valores exatos.",
    kicker: "Creative Mixer",
    heading: "Compor, ver e levar.",
    intro:
      "Escolhe um cenário e uma paleta, ajusta o material e a tipografia, e vê o resultado enquanto mexes. Cada exportação guarda exatamente os valores que escolheste — sem arredondamentos.",
    note: "A pré-visualização é CSS puro: nenhum motor gráfico arranca nesta página. Com movimento reduzido ou modo Essencial, a composição fica parada e continua a responder a cor, vidro, tipografia e disposição.",
  },
  en: {
    title: "DevDocX Creative Mixer — live composition",
    description:
      "Combine palette, background, orb, aura, particles, glass and typography in a live composition with real scenarios. Save to a board and export a prompt, CSS tokens and JSON with the exact values.",
    kicker: "Creative Mixer",
    heading: "Compose, see, take it.",
    intro:
      "Pick a scenario and a palette, tune the material and the type, and watch the result while you change it. Every export keeps exactly the values you chose — nothing is rounded.",
    note: "The preview is pure CSS: no graphics engine starts on this page. With reduced motion or Essential mode the composition stays still and still answers to colour, glass, type and layout.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.title, description: copy.description };
}

export default async function MixerPage() {
  const copy = COPY[await getServerLocale()];
  return (
    <div className="mx-page">
      <header className="mx-page__head">
        <p className="kicker">{copy.kicker}</p>
        <h1 className="display mt-2 text-[calc(30px*var(--ts))] sm:text-[calc(40px*var(--ts))]">{copy.heading}</h1>
        <p className="mt-2 max-w-[70ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
        <p className="mx-page__note">{copy.note}</p>
      </header>
      <CreativeMixer />
    </div>
  );
}
