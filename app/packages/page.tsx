import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Box, CircleAlert, PackageSearch } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ResourceMark } from "@/components/resource-mark";
import { SavedButton } from "@/components/saved-button";
import { getServerLocale } from "@/lib/locale-server";
import { PACKAGES, type PackageEcosystem } from "@/lib/data/ecosystem-036";

const ECOSYSTEMS: { id: PackageEcosystem; label: string }[] = [
  { id: "npm", label: "npm" },
  { id: "pypi", label: "PyPI" },
  { id: "nuget", label: "NuGet" },
  { id: "crates", label: "crates.io" },
  { id: "maven", label: "Maven Central" },
  { id: "packagist", label: "Packagist" },
  { id: "go", label: "Go Packages" },
  { id: "rubygems", label: "RubyGems" },
  { id: "pub", label: "pub.dev" },
  { id: "swift", label: "Swift PM" },
];

const COPY = {
  pt: {
    kicker: "Package Explorer",
    title: "Pacotes reais, versões datadas.",
    intro:
      "Uma entrada por ecossistema, com a versão lida no registo oficial em 2026-12-10, licença, comando de instalação e ligações. Não medimos downloads nem prometemos segurança.",
    search: "Pesquisar pacote, linguagem ou finalidade",
    all: "Todos",
    results: "pacotes",
    ecosystems: "ecossistemas",
    install: "Instalação oficial",
    compatibility: "Compatibilidade",
    alternatives: "Alternativas",
    complements: "Complementares",
    version: "Versão verificada",
    checked: "lida em",
    docs: "Documentação",
    repo: "Repositório",
    maintenance: "Manutenção",
    maintenanceUnknown: "Não avaliada",
    maintenanceNote: "Só a versão foi confirmada. Estrelas, downloads e cadência não provam qualidade.",
    empty: "Nenhum pacote corresponde a estes filtros.",
    emptyHint: "Limpa um filtro ou procura o ecossistema pelo nome. Nada foi adicionado para preencher a lista.",
    popularity: "Popularidade não é qualidade. Vulnerabilidades não foram verificadas nesta ficha.",
    allLicenses: "Qualquer licença",
    purpose: "Finalidade",
  },
  en: {
    kicker: "Package Explorer",
    title: "Real packages, dated versions.",
    intro:
      "One entry per ecosystem, with the version read from the official registry on 2026-12-10, licence, install command and links. We do not measure downloads or promise security.",
    search: "Search package, language or purpose",
    all: "All",
    results: "packages",
    ecosystems: "ecosystems",
    install: "Official install",
    compatibility: "Compatibility",
    alternatives: "Alternatives",
    complements: "Complements",
    version: "Checked version",
    checked: "read on",
    docs: "Documentation",
    repo: "Repository",
    maintenance: "Maintenance",
    maintenanceUnknown: "Not assessed",
    maintenanceNote: "Only the version was confirmed. Stars, downloads and cadence do not prove quality.",
    empty: "No package matches these filters.",
    emptyHint: "Clear a filter or search the ecosystem by name. Nothing was added to fill the list.",
    popularity: "Popularity is not quality. Vulnerabilities were not checked on this card.",
    allLicenses: "Any licence",
    purpose: "Purpose",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  return {
    title: en ? "Package Explorer" : "Package Explorer",
    description: en
      ? "Packages from ten official registries with dated versions, licences and install commands."
      : "Pacotes de dez registos oficiais com versões datadas, licenças e comandos de instalação.",
    alternates: { canonical: "/packages" },
  };
}

type Params = { q?: string; ecosystem?: string; license?: string; purpose?: string };

export default async function PackagesPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;
  const q = params.q?.trim().toLowerCase() ?? "";
  const purposes = Array.from(new Set(PACKAGES.map((entry) => entry.purpose))).sort();
  const licenses = Array.from(new Set(PACKAGES.map((entry) => entry.license))).sort();
  const visible = PACKAGES.filter((entry) => {
    if (params.ecosystem && params.ecosystem !== "all" && entry.ecosystem !== params.ecosystem) return false;
    if (params.license && params.license !== "all" && entry.license !== params.license) return false;
    if (params.purpose && params.purpose !== "all" && entry.purpose !== params.purpose) return false;
    if (q && !`${entry.name} ${entry.language} ${entry.purpose} ${entry.summaryPt} ${entry.summaryEn} ${entry.tags.join(" ")}`.toLowerCase().includes(q)) return false;
    return true;
  });

  function href(patch: Partial<Params>) {
    const merged = { ...params, ...patch };
    const search = new URLSearchParams();
    for (const key of ["q", "ecosystem", "license", "purpose"] as const) {
      const value = merged[key];
      if (value && value !== "all") search.set(key, value);
    }
    return search.size ? `/packages?${search.toString()}` : "/packages";
  }

  return (
    <main className="mx-auto max-w-[1180px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><PackageSearch size={10} /> {copy.kicker}</span>
        <span className="badge">{PACKAGES.length} {copy.results}</span>
        <span className="badge">{ECOSYSTEMS.length} {copy.ecosystems}</span>
        <span className="badge">{copy.checked} 2026-12-10</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2rem,4.4vw,3.2rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[72ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

      <form action="/packages" method="get" className="mt-6 rounded-xl border border-line bg-surface p-4">
        <div className="grid gap-3 lg:grid-cols-[1.7fr_1fr_1fr_1fr_auto]">
          <label className="flex items-center gap-2 rounded-lg border border-line bg-bg px-3 py-2">
            <Box size={14} className="text-fg-faint" />
            <input name="q" defaultValue={params.q ?? ""} placeholder={copy.search} aria-label={copy.search} className="w-full bg-transparent text-[13px] text-fg outline-none placeholder:text-fg-faint" />
          </label>
          <select name="ecosystem" defaultValue={params.ecosystem ?? "all"} aria-label={copy.ecosystems} className="rounded-lg border border-line bg-bg px-3 py-2 text-[13px]">
            <option value="all">{copy.all}</option>
            {ECOSYSTEMS.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
          </select>
          <select name="purpose" defaultValue={params.purpose ?? "all"} aria-label={copy.purpose} className="rounded-lg border border-line bg-bg px-3 py-2 text-[13px]">
            <option value="all">{copy.purpose}: {copy.all}</option>
            {purposes.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
          </select>
          <select name="license" defaultValue={params.license ?? "all"} aria-label="Licence" className="rounded-lg border border-line bg-bg px-3 py-2 text-[13px]">
            <option value="all">{copy.allLicenses}</option>
            {licenses.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
          </select>
          <button type="submit" className="library-cta justify-center whitespace-nowrap">{en ? "Filter" : "Filtrar"} <ArrowRight size={14} className="shrink-0" /></button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Link href={href({ ecosystem: "all" })} className={`badge ${!params.ecosystem || params.ecosystem === "all" ? "badge--accent" : ""}`}>{copy.all}</Link>
          {ECOSYSTEMS.map((entry) => (
            <Link key={entry.id} href={href({ ecosystem: entry.id })} className={`badge ${params.ecosystem === entry.id ? "badge--accent" : ""}`}>{entry.label}</Link>
          ))}
        </div>
      </form>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-dashed border-line-strong p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/packages" className="library-cta mt-4 inline-flex">{en ? "Clear filters" : "Limpar filtros"}</Link>
        </section>
      ) : (
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {visible.map((entry) => {
            const ecosystem = ECOSYSTEMS.find((item) => item.id === entry.ecosystem)?.label ?? entry.ecosystem;
            return (
              <li key={entry.id} id={entry.id} className="min-w-0 scroll-mt-24 rounded-xl border border-line bg-surface p-4">
                <div className="flex items-start gap-3">
                  <ResourceMark slug={`package-${entry.id}`} name={entry.name} aliases={[entry.id]} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[calc(16px*var(--ts))] font-semibold">{entry.name}</h2>
                      <span className="badge">{ecosystem}</span>
                      <span className="badge">{entry.license}</span>
                      <SavedButton itemRef={`package:${entry.id}`} name={entry.name} compact className="ml-auto" />
                    </div>
                    <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{en ? entry.summaryEn : entry.summaryPt}</p>
                  </div>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-2 text-[calc(11px*var(--ts))] sm:grid-cols-3">
                  <div><dt className="text-fg-faint">{copy.version}</dt><dd className="font-mono text-fg">{entry.version}</dd></div>
                  <div><dt className="text-fg-faint">{copy.maintenance}</dt><dd className="text-fg">{copy.maintenanceUnknown}</dd></div>
                  <div><dt className="text-fg-faint">{copy.checked}</dt><dd className="font-mono text-fg">{entry.checkedAt}</dd></div>
                </dl>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {entry.compatibility.map((item) => <span key={item} className="badge">{item}</span>)}
                </div>

                <div className="mt-3 rounded-lg border border-line bg-bg p-2.5">
                  <p className="kicker">{copy.install}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <code tabIndex={0} aria-label={en ? "Install command" : "Comando de instalação"} className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[calc(11.5px*var(--ts))] text-fg-muted">{entry.install}</code>
                    <CopyButton value={entry.install} compact label={en ? "Copy command" : "Copiar comando"} />
                  </div>
                </div>

                <details className="mt-3 rounded-lg border border-line bg-bg p-2.5">
                  <summary className="cursor-pointer text-[calc(12px*var(--ts))] font-medium text-fg-muted">{en ? "Compatibility and alternatives" : "Compatibilidade e alternativas"}</summary>
                  <div className="mt-2 space-y-2 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                    <p><strong className="text-fg">{copy.alternatives}:</strong> {entry.alternatives.join(", ") || "—"}</p>
                    <p><strong className="text-fg">{copy.complements}:</strong> {entry.complements.join(", ") || "—"}</p>
                    <p>{en ? entry.maintenanceNoteEn : entry.maintenanceNotePt}</p>
                  </div>
                </details>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[calc(12px*var(--ts))]">
                  <a href={entry.docsUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-accent">{copy.docs} <ArrowUpRight size={11} /></a>
                  <a href={entry.repoUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">{copy.repo} <ArrowUpRight size={11} /></a>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 flex max-w-[82ch] items-start gap-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
        <CircleAlert size={13} className="mt-0.5 shrink-0" /> {copy.popularity}
      </p>
    </main>
  );
}
