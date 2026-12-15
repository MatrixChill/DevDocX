import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ListChecks } from "lucide-react";
import { COLLECTIONS } from "@/lib/collections";
import { COLLECTION_EN, collectionFor } from "@/lib/collections-en";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { categoryName } from "@/lib/taxonomy";
import { getServerLocale } from "@/lib/locale-server";
import { RevealText } from "@/components/reveal-text";
import { CollectionBoard } from "@/components/collections/collection-board";
import { groupForKind } from "@/lib/creative-board";

const COPY = {
  pt: {
    metadataTitle: "Seleções editoriais",
    metadataDescription:
      "Seleções editoriais com critério declarado: ferramentas de base, gratuitas, skills, MCPs, extensões, open source, design, computadores modestos, iniciantes, backend, creative coding, IA local e segurança.",
    kicker: "Curadoria",
    title: "Seleções com um critério que podes contestar.",
    accent: "que podes contestar",
    intro:
      "Não são rankings de popularidade. Cada lista responde a uma necessidade concreta e cada escolha tem uma razão; preço, licença, plataformas e estado de verificação continuam visíveis na ficha de cada recurso.",
    nav: "Índice das seleções",
    picks: "escolhas",
    criteria: "Critério:",
    boardNote: "Transforma uma seleção num plano ou num prompt, sem sair da página.",
    footer:
      "As listas são editoriais e datam de dezembro de 2026. Não apresentamos números de downloads ou estrelas que não medimos; a verificação de links e o estado de manutenção estão em cada ficha. Discorda de uma escolha? A ficha do recurso tem os dados para a contestar.",
  },
  en: {
    metadataTitle: "Editorial selections",
    metadataDescription:
      "Editorial selections with a stated criterion: foundational and free tools, skills, MCP servers, extensions, open source, design, modest computers, beginners, backend, creative coding, local AI and security.",
    kicker: "Curation",
    title: "Selections with a criterion you can challenge.",
    accent: "you can challenge",
    intro:
      "These are not popularity rankings. Each list answers a concrete need and every pick has a reason; price, licence, platforms and verification state stay visible on each resource record.",
    nav: "Selections index",
    picks: "picks",
    criteria: "Criterion:",
    boardNote: "Turn a selection into a plan or a prompt without leaving the page.",
    footer:
      "The lists are editorial and dated December 2026. We do not show download or star counts we have not measured; link verification and maintenance state live on each record. Disagree with a pick? The resource record has the data to challenge it.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.metadataTitle, description: copy.metadataDescription };
}

export default async function CollectionsPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const collections = COLLECTIONS.map((collection) => collectionFor(collection, locale));

  return (
    <div>
      <div data-route="catalogue" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-7">
          <p className="kicker">{copy.kicker}</p>
          <h1 className="page-title display mt-2 max-w-[26ch] text-[calc(32px*var(--ts))] leading-[1.04] sm:text-[calc(44px*var(--ts))]">
            <RevealText text={copy.title} accent={copy.accent} />
          </h1>
          <p className="mt-3 max-w-[70ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 py-8">
        <nav aria-label={copy.nav} className="mb-7 flex flex-wrap gap-1.5">
          {collections.map((collection) => (
            <a
              key={collection.id}
              href={`#${collection.id}`}
              className="rounded-full border border-line px-2.5 py-1 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
            >
              {collection.kicker}
            </a>
          ))}
        </nav>

        <div className="space-y-8">
          {collections.map((collection) => {
            const items = collection.picks.flatMap((pick) => {
              const resource = RESOURCE_BY_SLUG.get(pick.slug);
              if (!resource) return [];
              return [
                {
                  name: resource.name,
                  source: categoryName(resource.category, locale),
                  href: `/resources/${resource.slug}`,
                  meta: `${resource.pricing} · ${resource.license}`,
                  description: pick.reason,
                  group: groupForKind("resource"),
                },
              ];
            });

            return (
              <section key={collection.id} id={collection.id} className="scroll-mt-24" aria-labelledby={`${collection.id}-title`}>
                <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-2">
                  <div>
                    <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-accent">
                      {collection.kicker}
                    </p>
                    <h2 id={`${collection.id}-title`} className="display mt-1 text-[calc(24px*var(--ts))]">
                      {collection.title}
                    </h2>
                  </div>
                  <span className="font-mono text-[calc(11.5px*var(--ts))] text-fg-faint">
                    {collection.picks.length} {copy.picks}
                  </span>
                </div>
                <p className="mt-2 max-w-[70ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{collection.intro}</p>
                <p className="mt-2 flex max-w-[78ch] items-start gap-1.5 rounded-lg border border-line bg-surface/40 px-2.5 py-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
                  <ListChecks size={11} className="mt-0.5 shrink-0 text-accent" />
                  <span>
                    <span className="font-medium text-fg-muted">{copy.criteria}</span> {collection.criteria}
                  </span>
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {collection.picks.map((pick) => {
                    const resource = RESOURCE_BY_SLUG.get(pick.slug);
                    if (!resource) return null;
                    return (
                      <article key={pick.slug} className="flex flex-col rounded-xl border border-line bg-surface/50 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/resources/${resource.slug}`}
                            className="text-[calc(13px*var(--ts))] font-semibold leading-snug transition hover:text-accent"
                          >
                            {resource.name}
                          </Link>
                          <ArrowUpRight size={11} className="mt-1 shrink-0 text-fg-faint" />
                        </div>
                        <p className="mt-1 text-[calc(11.5px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
                          {categoryName(resource.category, locale)} · {resource.pricing} · {resource.license}
                        </p>
                        <p className="mt-1.5 flex-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{pick.reason}</p>
                      </article>
                    );
                  })}
                </div>

                <p className="mt-3 text-[calc(11.5px*var(--ts))] text-fg-faint">{copy.boardNote}</p>
                <CollectionBoard
                  board={{
                    name: collection.title,
                    note: collection.criteria,
                    tags: [collection.kicker],
                    items,
                  }}
                  locale={locale}
                />
              </section>
            );
          })}
        </div>

        <p className="mt-10 rounded-xl border border-line bg-surface/30 px-3 py-2.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
          {copy.footer}
        </p>
      </div>
    </div>
  );
}
