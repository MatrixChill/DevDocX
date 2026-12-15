import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { PACKS, PACK_BY_SLUG } from "@/lib/packs";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { Badge, PricingBadge } from "@/components/ui";
import { CopyButton } from "@/components/copy-button";
import { PackExport } from "./pack-export";
import { getServerLocale } from "@/lib/locale-server";
import { summaryFor } from "@/lib/localized";
import { packFor } from "@/lib/support-editorial";
import { TRAIL_LEVEL_LABELS_EN } from "@/lib/editorial";

export const dynamicParams = false;

export function generateStaticParams() {
  return PACKS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const basePack = PACK_BY_SLUG.get(slug);
  const locale = await getServerLocale();
  if (!basePack) return { title: locale === "en" ? "Pack not found" : "Pack não encontrado" };
  const pack = packFor(basePack, locale);
  return { title: `${pack.name} — pack`, description: pack.summary };
}

export default async function PackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const basePack = PACK_BY_SLUG.get(slug);
  if (!basePack) notFound();
  const locale = await getServerLocale();
  const en = locale === "en";
  const pack = packFor(basePack, locale);

  const items = basePack.items
    .map((s) => RESOURCE_BY_SLUG.get(s))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map((r) => ({
      slug: r.slug,
      name: r.name,
      summary: summaryFor(r, locale),
      url: r.url,
      pricing: r.pricing,
      license: r.license,
      install: r.install ?? [],
    }));

  const commands = items.flatMap((i) => i.install.map((c) => c.command));

  return (
    <div>
      <div data-route="tools" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-8">
          <Link href="/packs" className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg">
            <ArrowLeft size={12} /> Packs
          </Link>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="display text-[calc(38px*var(--ts))] leading-none sm:text-[calc(48px*var(--ts))]">{pack.name}</h1>
              <p className="mt-3 max-w-[62ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">{pack.summary}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone="accent">{en ? TRAIL_LEVEL_LABELS_EN[pack.level] : pack.level}</Badge>
                <Badge tone="outline">{en ? `${items.length} resources` : `${items.length} recursos`}</Badge>
                <Badge tone="outline">{en ? `${commands.length} official commands` : `${commands.length} comandos oficiais`}</Badge>
              </div>
              <p className="mt-3 text-[calc(12px*var(--ts))] text-fg-faint">{en ? "For" : "Para"}: {pack.audience}</p>
            </div>
            <PackExport pack={{ slug: pack.slug, name: pack.name, items }} />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1120px] gap-8 px-5 py-8 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="kicker mb-3">{en ? "Pack tools" : "Ferramentas do pack"}</h2>
          <div className="divide-y divide-line rounded-lg border border-line">
            {items.map((item) => (
              <div key={item.slug} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link href={`/resources/${item.slug}`} className="text-[calc(13.5px*var(--ts))] font-semibold hover:text-accent">
                      {item.name}
                    </Link>
                    <p className="mt-1 max-w-[62ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{item.summary}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <PricingBadge pricing={item.pricing} locale={locale} />
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-fg-faint hover:text-fg"
                      aria-label={`${en ? "Open" : "Abrir"} ${item.name}`}
                    >
                      <ArrowUpRight size={13} />
                    </a>
                  </div>
                </div>
                {item.install.length > 0 && (
                  <div className="mt-2 flex items-center gap-2 rounded border border-line bg-surface-2 px-2 py-1.5">
                    <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-[calc(12px*var(--ts))] text-fg-muted">
                      {item.install[0]!.command}
                    </code>
                    <CopyButton value={item.install[0]!.command} compact label={en ? "Copy command" : "Copiar comando"} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg border border-line bg-surface p-4">
            <h2 className="kicker mb-2">{en ? "Why these choices" : "Porque estas escolhas"}</h2>
            <ul className="space-y-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {pack.rationale.map((r) => (
                <li key={r} className="flex gap-2">
                  <Check size={12} className="mt-0.5 shrink-0 text-accent" />
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-line bg-surface p-4">
            <h2 className="kicker mb-2">{en ? "Commands" : "Comandos"}</h2>
            {commands.length === 0 ? (
              <p className="text-[calc(12px*var(--ts))] text-fg-faint">{en ? "This pack has no recorded install commands." : "Este pack não tem comandos de instalação registados."}</p>
            ) : (
              <div className="rounded border border-line bg-surface-2 p-2">
                <pre className="max-h-52 overflow-auto whitespace-pre-wrap font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {commands.join("\n")}
                </pre>
                <CopyButton value={commands.join("\n")} label={en ? "Copy all" : "Copiar todos"} className="mt-2" />
              </div>
            )}
            <p className="mt-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
              {en ? "Run only what you understand. Some commands install software globally." : "Executa apenas o que compreendes. Alguns comandos instalam software globalmente."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
