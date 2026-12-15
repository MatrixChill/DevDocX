import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { PACKS } from "@/lib/packs";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { Badge } from "@/components/ui";
import { getServerLocale } from "@/lib/locale-server";
import { packFor } from "@/lib/support-editorial";
import { TRAIL_LEVEL_LABELS_EN } from "@/lib/editorial";

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  return {
    title: en ? "DevDocX Packs — ready-made stacks" : "DevDocX Packs — stacks prontas",
    description: en
      ? "Curated tool collections for frontend, full stack, C#, Python, AI agents, design, security, games and students."
      : "Coleções curadas de ferramentas para frontend, full stack, C#, Python, agentes de IA, design, segurança, jogos e estudantes.",
  };
}

export default async function PacksPage() {
  const locale = await getServerLocale();
  const en = locale === "en";
  const packs = PACKS.map((pack) => packFor(pack, locale));
  return (
    <div>
      <div data-route="tools" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-10">
          <p className="kicker">DevDocX Packs</p>
          <h1 className="display mt-3 max-w-[24ch] text-[calc(38px*var(--ts))] leading-[1.02] sm:text-[calc(52px*var(--ts))]">
            {en ? "A whole stack, with " : "Uma stack inteira, com "}<span className="text-accent">{en ? "reasons" : "razões"}</span>.
          </h1>
          <p className="mt-4 max-w-[68ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? "Each pack chooses tools that work together and explains why. Commands come from each project's official documentation. You can export the pack or build your own collection in favourites."
              : "Cada pack escolhe ferramentas que funcionam em conjunto e explica porquê. Os comandos vêm da documentação oficial de cada projeto. Podes exportar o pack ou criar a tua coleção nos favoritos."}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 py-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {packs.map((pack) => {
            const resolved = pack.items.map((s) => RESOURCE_BY_SLUG.get(s)).filter(Boolean);
            return (
              <Link
                key={pack.slug}
                href={`/packs/${pack.slug}`}
                className="group flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition hover:border-line-strong"
              >
                <div className="flex items-center justify-between">
                  <Layers size={15} className="text-accent" />
                  <Badge tone="outline">{en ? TRAIL_LEVEL_LABELS_EN[pack.level] : pack.level}</Badge>
                </div>
                <h2 className="mt-3 text-[calc(15px*var(--ts))] font-semibold">{pack.name}</h2>
                <p className="mt-1.5 flex-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{pack.summary}</p>
                <div className="mt-4 flex flex-wrap gap-1">
                  {resolved.slice(0, 4).map((r) => (
                    <span key={r!.slug} className="rounded border border-line px-1.5 py-0.5 text-[calc(12px*var(--ts))] text-fg-faint">
                      {r!.name}
                    </span>
                  ))}
                  {resolved.length > 4 && (
                    <span className="px-1 py-0.5 text-[calc(12px*var(--ts))] text-fg-faint">+{resolved.length - 4}</span>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                  <span className="font-mono text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint">
                    {en ? `${resolved.length} resources` : `${resolved.length} recursos`}
                  </span>
                  <ArrowUpRight size={13} className="text-fg-faint group-hover:text-accent" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-8 rounded-lg border border-line bg-surface p-5">
          <h2 className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Personal collections" : "Coleções pessoais"}</h2>
          <p className="mt-1.5 max-w-[70ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? "Save resources with the bookmark button on any entry. Favourites stay in your browser (localStorage), with no account and no data upload. The favourites page exports the list as JSON and opens comparison directly."
              : "Guarda recursos com o botão de marcador em qualquer ficha. Os favoritos ficam no teu browser (localStorage), sem conta e sem envio de dados. A página de favoritos permite exportar a lista em JSON e abrir a comparação diretamente."}
          </p>
          <div className="mt-3 flex gap-3 text-[calc(12px*var(--ts))]">
            <Link href="/favorites" className="text-accent hover:underline">{en ? "My favourites" : "Os meus favoritos"} →</Link>
            <Link href="/compare" className="text-fg-muted hover:text-fg">{en ? "Compare" : "Comparar"} →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
