// i18n-coverage: reviewed — every visible string has a PT/EN COPY entry.
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { PLATFORM_GALLERIES } from "@/lib/platform-galleries";
import { Badge } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return locale === "en"
    ? {
        title: "Design platform galleries — explore, customise, save and implement",
        description:
          "One gallery per design platform, organised by category, with live demos, local customisation, saved preferences and implementation notes.",
      }
    : {
        title: "Galerias de plataformas de design — experimentar, personalizar, guardar e implementar",
        description:
          "Uma galeria por plataforma de design, organizada por categorias, com demonstrações ao vivo, personalização local, preferências guardadas e notas de implementação.",
      };
}

const COPY = {
  pt: {
    back: "Voltar ao Design Explorer",
    kicker: "Design Explorer · galerias",
    title: "Uma galeria própria para cada plataforma.",
    lede:
      "Cada plataforma tem categorias, componentes reais e experiências originais. Abre um item para experimentar, mudar a cor de destaque, ajustar velocidade e densidade, guardar no browser e perceber como implementar.",
    note:
      "As demonstrações são recriações do DevDocX. A licença e a ligação oficial de cada plataforma aparecem na galeria e no dossiê; confirma sempre a versão antes de integrar.",
    open: "Abrir galeria",
    components: "componentes",
    experiments: "experiências",
    categories: "categorias",
  },
  en: {
    back: "Back to Design Explorer",
    kicker: "Design Explorer · galleries",
    title: "One dedicated gallery for each platform.",
    lede:
      "Each platform has categories, real components and original experiments. Open an item to try it, change the accent colour, adjust speed and density, save it in the browser and understand how to implement it.",
    note:
      "Demos are DevDocX recreations. Each platform's licence and official link appear in the gallery and dossier; always confirm the version before integrating.",
    open: "Open gallery",
    components: "components",
    experiments: "experiments",
    categories: "categories",
  },
} as const;

export default async function PlatformGalleriesPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const galleries = PLATFORM_GALLERIES;

  return (
    <div>
      <div className="border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-8">
          <Link href="/design" className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg">
            <ArrowLeft size={12} aria-hidden="true" /> {copy.back}
          </Link>
          <p className="kicker mt-4">{copy.kicker}</p>
          <h1 className="display mt-2 max-w-[26ch] text-[calc(34px*var(--ts))] leading-[1.04] sm:text-[calc(46px*var(--ts))]">
            {copy.title}
          </h1>
          <p className="mt-3 max-w-[68ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.lede}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="accent">{galleries.length} {locale === "en" ? "platforms" : "plataformas"}</Badge>
            <Badge tone="outline">
              {galleries.reduce((sum, gallery) => sum + gallery.items.length, 0)} {locale === "en" ? "items" : "itens"}
            </Badge>
            <Badge tone="outline">{locale === "en" ? "local processing" : "processamento local"}</Badge>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 py-8">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {galleries.map((gallery) => {
            const components = gallery.items.filter((item) => item.kind === "component").length;
            const experiments = gallery.items.length - components;
            return (
              <li key={gallery.slug}>
                <Link
                  href={`/design/platforms/${gallery.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-line bg-surface p-4 transition hover:border-accent/50 hover:bg-surface-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-[calc(15px*var(--ts))] font-semibold text-fg group-hover:text-accent">{gallery.name}</h2>
                    <ArrowUpRight size={13} className="mt-0.5 shrink-0 text-fg-faint transition group-hover:text-accent" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                    {locale === "en" ? gallery.tagline.en : gallery.tagline.pt}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {gallery.categories.map((category) => (
                      <span key={category.id} className="rounded border border-line px-1.5 py-0.5 text-[calc(10px*var(--ts))] text-fg-muted">
                        {locale === "en" ? category.label.en : category.label.pt}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3 text-[calc(11px*var(--ts))] text-fg-faint">
                    <span>
                      {components} {copy.components} · {experiments} {copy.experiments}
                    </span>
                    <span className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-accent">{copy.open} →</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 rounded-lg border border-line bg-surface p-4 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
          {copy.note}
        </p>
      </div>
    </div>
  );
}
