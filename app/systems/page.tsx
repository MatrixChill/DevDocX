import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATALOG_STATS, RESOURCES } from "@/lib/catalog";
import {
  RUN_MODES,
  SYSTEM_TARGETS,
  TARGET_GROUP_LABELS,
  TARGET_GROUP_ORDER,
  crossPlatformRows,
  declaresTarget,
  targetCounts,
  targetsInGroup,
} from "@/lib/systems";
import { PLATFORM_LABELS } from "@/lib/types";
import { getServerLocale } from "@/lib/locale-server";
import { categoryLabel } from "@/lib/taxonomy";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "Systems and targets" : "Sistemas e alvos",
    description: en
      ? "Which systems and runtimes each catalogue record declares, counted from the same data the catalogue uses."
      : "Que sistemas e alvos cada ficha do catálogo declara, contados a partir dos mesmos dados que o catálogo usa.",
  };
}

export default async function SystemsPage() {
  const locale = await getServerLocale();
  const en = locale === "en";
  const counts = targetCounts();
  const rows = crossPlatformRows();

  return (
    <div className="mx-auto max-w-[1120px] px-5 pb-20 pt-8">
      <header className="max-w-[72ch]">
        <p className="kicker">{en ? "Declared compatibility" : "Compatibilidade declarada"}</p>
        <h1 className="page-title display mt-2 text-[calc(30px*var(--ts))] leading-tight sm:text-[calc(38px*var(--ts))]">
          {en ? "Systems and targets" : "Sistemas e alvos"}
        </h1>
        <p className="mt-3 text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
          {en
            ? "Every number below comes from the same platforms field the catalogue filters use. A filled cell means the record declares that target; it does not mean we ran the tool there."
            : "Todos os números abaixo vêm do mesmo campo de plataformas que os filtros do catálogo usam. Uma célula marcada significa que a ficha declara esse alvo; não significa que tenhamos executado a ferramenta nele."}
        </p>
      </header>

      <section aria-labelledby="alvos" className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
          <div>
            <h2 id="alvos" className="display text-[calc(21px*var(--ts))]">
              {en ? `${counts.length} targets, ${CATALOG_STATS.total} records` : `${counts.length} alvos, ${CATALOG_STATS.total} fichas`}
            </h2>
            <p className="mt-1 text-[calc(11.5px*var(--ts))] text-fg-muted">
              {en
                ? "Operating systems, one browser platform and two run environments. The three are not the same kind of thing."
                : "Sistemas operativos, uma plataforma de browser e dois ambientes de execução. Não são a mesma coisa."}
            </p>
          </div>
        </div>

        {TARGET_GROUP_ORDER.map((group) => {
          const groupTargets = targetsInGroup(group);
          if (groupTargets.length === 0) return null;
          return (
            <div key={group} className="mt-5">
              <h3 className="text-[calc(11px*var(--ts))] font-semibold uppercase tracking-[0.12em] text-fg-faint">
                {TARGET_GROUP_LABELS[group][locale]}
              </h3>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {groupTargets.map((target) => {
                  const count = counts.find((item) => item.id === target.id)?.count ?? 0;
                  return (
                    <li key={target.id}>
                      <Link
                        href={`/explore?platform=${target.id}`}
                        className="group flex h-full flex-col justify-between gap-2 rounded-md border border-line bg-surface/60 p-3 no-underline hover:border-line-strong"
                      >
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="text-[calc(13px*var(--ts))] font-semibold text-fg">{PLATFORM_LABELS[target.id]}</span>
                          <span className="font-mono text-[calc(17px*var(--ts))] tabular-nums text-fg">{count}</span>
                        </span>
                        <span className="text-[calc(11px*var(--ts))] leading-snug text-fg-muted">{target.note[locale]}</span>
                        <span className="inline-flex items-center gap-1 text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint group-hover:text-fg">
                          {en ? "Open records" : "Ver fichas"}
                          <ArrowUpRight className="size-3" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="modos" className="mt-10">
        <div className="border-b border-line pb-3">
          <h2 id="modos" className="display text-[calc(21px*var(--ts))]">
            {en ? "How a program reaches a machine" : "Como um programa chega a uma máquina"}
          </h2>
          <p className="mt-1 max-w-[74ch] text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? "A declared target is not a delivery method. Native, browser, WSL, Wine, virtualisation and containers change what actually runs — and the catalogue records only the target, never the method."
              : "Um alvo declarado não é um método de entrega. Nativo, browser, WSL, Wine, virtualização e contentores mudam o que corre de facto — e o catálogo regista só o alvo, nunca o método."}
          </p>
        </div>
        <dl className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {RUN_MODES.map((mode) => (
            <div key={mode.id} className="rounded-md border border-line bg-surface/40 p-3">
              <dt className="flex items-baseline justify-between gap-2">
                <span className="text-[calc(12.5px*var(--ts))] font-semibold text-fg">{mode.name[locale]}</span>
                <span className="font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
                  {mode.targets.length ? mode.targets.map((id) => PLATFORM_LABELS[id]).join(" · ") : en ? "not recorded" : "não registado"}
                </span>
              </dt>
              <dd className="mt-1 text-[calc(11px*var(--ts))] leading-snug text-fg-muted">{mode.what[locale]}</dd>
              <dd className="mt-2 border-t border-line/60 pt-2 text-[calc(10.5px*var(--ts))] leading-snug text-fg-faint">{mode.limit[locale]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 max-w-[78ch] text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">
          {en
            ? "Linux distributions are one target here on purpose. Package names and install commands differ between Debian/Ubuntu (apt), Fedora/RHEL (dnf) and Arch (pacman); the catalogue does not claim one command works on all of them."
            : "As distribuições Linux são um só alvo, de propósito. Os nomes de pacotes e os comandos de instalação diferem entre Debian/Ubuntu (apt), Fedora/RHEL (dnf) e Arch (pacman); o catálogo não afirma que um comando sirva em todas."}
        </p>
      </section>

      <section aria-labelledby="matriz" className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="matriz" className="display text-[calc(21px*var(--ts))]">
              {en ? "Declared on three targets or more" : "Declarados em três alvos ou mais"}
            </h2>
            <p className="mt-1 max-w-[70ch] text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
              {en
                ? "The widest declarations in the catalogue, ordered by breadth and then name. This is coverage of platforms, not a quality ranking."
                : "As declarações mais amplas do catálogo, ordenadas por amplitude e depois por nome. É cobertura de plataformas, não um ranking de qualidade."}
            </p>
          </div>
        </div>

        {/* `relative` keeps the absolutely positioned screen-reader labels inside
            this scroll container; without it they extended the document at 390 px. */}
        <div className="relative mt-3 overflow-x-auto rounded-md border border-line">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <caption className="sr-only">
              {en ? "Records and the targets each one declares" : "Fichas e os alvos que cada uma declara"}
            </caption>
            <thead>
              <tr className="border-b border-line bg-surface/80">
                <th scope="col" className="sticky left-0 z-10 bg-surface px-3 py-2 text-[calc(10.5px*var(--ts))] font-semibold uppercase tracking-[0.1em] text-fg-faint">
                  {en ? "Record" : "Ficha"}
                </th>
                {SYSTEM_TARGETS.map((target) => (
                  <th key={target.id} scope="col" className="px-2 py-2 text-center text-[calc(10px*var(--ts))] font-semibold uppercase tracking-[0.08em] text-fg-faint">
                    {PLATFORM_LABELS[target.id]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((resource) => (
                <tr key={resource.id} className="border-b border-line/70 last:border-0">
                  <th scope="row" className="sticky left-0 z-10 bg-bg px-3 py-2 font-normal">
                    <Link href={`/library/item/${resource.slug}`} className="text-[calc(12px*var(--ts))] font-medium text-fg underline decoration-dotted decoration-line-strong underline-offset-2 hover:text-accent">
                      {resource.name}
                    </Link>
                    <span className="block text-[calc(10px*var(--ts))] text-fg-faint">{categoryLabel(resource.category, locale)}</span>
                  </th>
                  {SYSTEM_TARGETS.map((target) => {
                    const declared = declaresTarget(resource, target.id);
                    return (
                      <td key={target.id} className="px-2 py-2 text-center">
                        {declared ? (
                          <>
                            <span aria-hidden="true" className="text-accent">✓</span>
                            <span className="sr-only">{en ? "declared" : "declarado"}</span>
                          </>
                        ) : (
                          <span aria-hidden="true" className="text-fg-faint">·</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[calc(10.5px*var(--ts))] text-fg-faint">
          {en
            ? `Showing ${rows.length} of ${RESOURCES.filter((resource) => resource.platforms.length >= 3).length} records with three or more declared targets.`
            : `A mostrar ${rows.length} de ${RESOURCES.filter((resource) => resource.platforms.length >= 3).length} fichas com três ou mais alvos declarados.`}
        </p>
      </section>

      <section aria-labelledby="limites" className="mt-10 max-w-[78ch] border-t border-line pt-5">
        <h2 id="limites" className="display text-[calc(16px*var(--ts))]">{en ? "What this hub does not say" : "O que este hub não diz"}</h2>
        <ul className="mt-2 space-y-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
          <li>{en ? "It does not say a tool was tested on a system; only that the record lists it." : "Não diz que uma ferramenta foi testada num sistema; só que a ficha o lista."}</li>
          <li>{en ? "It does not carry minimum versions, architectures or hardware requirements: the catalogue does not store them." : "Não traz versões mínimas, arquiteturas nem requisitos de hardware: o catálogo não os guarda."}</li>
          <li>{en ? "It shows no third-party logos: the project has no authorisation to redistribute them, so the names stay as text." : "Não mostra logótipos de terceiros: o projeto não tem autorização para os redistribuir, por isso os nomes ficam em texto."}</li>
        </ul>
      </section>

      <section className="mt-8 flex flex-wrap gap-2 border-t border-line pt-5 text-[calc(12px*var(--ts))]">
        <Link href="/explore" className="rounded-md border border-line px-3 py-1.5 no-underline hover:border-line-strong">
          {en ? "Browse the catalogue" : "Explorar o catálogo"}
        </Link>
        <Link href="/documentation" className="rounded-md border border-line px-3 py-1.5 no-underline hover:border-line-strong">
          {en ? "How records are verified" : "Como as fichas são verificadas"}
        </Link>
      </section>
    </div>
  );
}
