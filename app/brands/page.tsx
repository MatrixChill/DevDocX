import type { Metadata } from "next";
import Link from "next/link";
import { Info, ShieldCheck } from "lucide-react";
import { RESOURCES } from "@/lib/catalog";
import { getServerLocale } from "@/lib/locale-server";
import { Badge } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "Brand marks and monograms" : "Logótipos e monogramas",
    description: en
      ? "The public open-source edition does not redistribute third-party logo files; every resource uses a text monogram and links to its official site."
      : "A edição pública open source não redistribui ficheiros de logótipos de terceiros; cada recurso usa um monograma textual e liga ao site oficial.",
  };
}

export default async function BrandsPage() {
  const locale = await getServerLocale();
  const en = locale === "en";
  const total = RESOURCES.length;

  return (
    <div>
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-10 sm:py-14">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              <ShieldCheck size={10} /> {en ? "public edition" : "edição pública"}
            </Badge>
            <Badge tone="outline">{total} {en ? "resources" : "recursos"}</Badge>
          </div>
          <h1 className="hero-type mt-4 max-w-[28ch] text-[clamp(2.1rem,4.6vw,3.4rem)]">
            {en ? "Brand marks and monograms." : "Logótipos e monogramas."}
          </h1>
          <p className="mt-4 max-w-[68ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? "The public open-source edition does not redistribute third-party logo files. Each resource is identified by a text monogram, and its own record links to the official site, where the current product mark is published by its owner. No unrelated logo is borrowed or substituted."
              : "A edição pública open source não redistribui ficheiros de logótipos de terceiros. Cada recurso é identificado por um monograma textual e a sua ficha liga ao site oficial, onde a marca atual do produto é publicada pelo titular. Nenhum logótipo não relacionado é emprestado ou substituído."}
          </p>
          <p className="mt-3 max-w-[68ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-faint">
            {en
              ? "Brand names and marks belong to their respective owners. Their appearance in the catalogue as text identifies the product only and does not imply endorsement. The development edition keeps the stored mark registry locally for demonstration; see docs/ASSET-PROVENANCE.md."
              : "Os nomes e marcas pertencem aos respetivos titulares. A sua presença no catálogo como texto identifica apenas o produto e não implica apoio. A edição de desenvolvimento mantém localmente o registo de marcas para demonstração; ver docs/ASSET-PROVENANCE.md."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 py-8">
        <div className="rounded-xl border border-line bg-surface/40 p-5">
          <p className="flex items-center gap-2 text-[calc(13px*var(--ts))] font-semibold">
            <Info size={14} className="text-accent" /> {en ? "What this edition includes" : "O que esta edição inclui"}
          </p>
          <ul className="mt-3 space-y-2 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
            <li>
              {en
                ? "Monogram fallback for every catalogue entry: the first letters of the resource name, in the same visual plate."
                : "Fallback de monograma para cada entrada do catálogo: as primeiras letras do nome do recurso, na mesma placa visual."}
            </li>
            <li>
              {en
                ? "Direct link to the official site on every record; the product mark is not copied into this repository."
                : "Ligação direta ao site oficial em cada ficha; a marca do produto não é copiada para este repositório."}
            </li>
            <li>
              {en
                ? "Icon Studio still includes the open icon sets listed in docs/THIRD-PARTY-LICENSES.md, with their attributions."
                : "O Icon Studio mantém os conjuntos abertos de ícones listados em docs/THIRD-PARTY-LICENSES.md, com as respetivas atribuições."}
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/explore" className="library-cta inline-flex">
              {en ? "Explore the catalogue" : "Explorar o catálogo"}
            </Link>
            <Link href="/docs/limitations" className="library-cta inline-flex">
              {en ? "Known limitations" : "Limitações conhecidas"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
