import type { Metadata } from "next";
import "@/app/styles/nexus.css";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buildNexusLenses } from "@/lib/nexus";
import { NexusHero } from "@/components/nexus/nexus-hero";
import { NexusExplorer } from "@/components/nexus/nexus-explorer";
import { Badge } from "@/components/ui";
import { RevealText } from "@/components/reveal-text";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "Nexus Explorer — o catálogo visto como rede",
    description:
      "Mapa interativo de ferramentas reais: relações por trilha e por categoria, com uma lista acessível das mesmas ligações, procura e alternativas.",
    back: "Explorar",
    heading: "O catálogo visto como rede.",
    accent: "rede",
    intro:
      "Cada ligação vem de um facto do catálogo: duas ferramentas na mesma trilha ou na mesma área. Não há compatibilidades inferidas nem parcerias sugeridas. O mapa é uma forma de ler; a lista abaixo é a mesma informação, acessível por teclado.",
    entries: "entradas",
    lenses: "lentes",
    relations: "relações",
    hint:
      "Arrasta para explorar · seleciona um nó para ver trilhas, prompts e alternativas · com movimento reduzido o mapa fica estático e continua navegável.",
  },
  en: {
    title: "Nexus Explorer — the catalogue as a network",
    description:
      "An interactive map of real tools: relations by trail and category, with an accessible list of the same links, search and alternatives.",
    back: "Explore",
    heading: "The catalogue as a network.",
    accent: "network",
    intro:
      "Every link comes from a catalogue fact: two tools on the same trail or in the same area. There are no inferred compatibilities or suggested partnerships. The map is one way to read it; the list below is the same information, reachable by keyboard.",
    entries: "entries",
    lenses: "lenses",
    relations: "relations",
    hint:
      "Drag to explore · select a node to see trails, prompts and alternatives · with reduced motion the map stays static and fully navigable.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function NexusPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const lenses = buildNexusLenses();
  const relations = lenses.reduce((total, lens) => total + lens.edges.length, 0);
  const entries = new Set(lenses.flatMap((lens) => lens.nodes.map((node) => node.slug))).size;

  return (
    <div>
      <div data-route="nexus" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-8">
          <Link href="/explore" className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg">
            <ArrowLeft size={12} /> {copy.back}
          </Link>
          <p className="kicker mt-3">Nexus Explorer</p>
          <h1 className="display mt-2 max-w-[24ch] text-[calc(36px*var(--ts))] leading-[1.03] sm:text-[calc(48px*var(--ts))]">
            <RevealText text={copy.heading} accent={copy.accent} />
          </h1>
          <p className="mt-3 max-w-[68ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Badge tone="accent">{entries} {copy.entries}</Badge>
            <Badge tone="outline">{lenses.length} {copy.lenses}</Badge>
            <Badge tone="outline">{relations} {copy.relations}</Badge>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 py-6">
        <div className="h-[420px] overflow-hidden rounded-xl border border-line sm:h-[520px]">
          <NexusHero lenses={lenses} />
        </div>
        <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-faint">{copy.hint}</p>

        <div className="mt-8">
          <NexusExplorer lenses={lenses} />
        </div>
      </div>
    </div>
  );
}
