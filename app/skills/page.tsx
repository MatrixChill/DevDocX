import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, PenLine, Search, ShieldAlert, SlidersHorizontal, TrendingUp } from "lucide-react";
import { RESOURCES_BY_CATEGORY, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { Badge } from "@/components/ui";
import { CopyButton } from "@/components/copy-button";
import { HeroMotif } from "@/components/hero-motif";
import { RevealText } from "@/components/reveal-text";
import {
  EXCLUSION_COUNT,
  EXCLUSION_REVIEWS,
  POPULARITY_METHOD,
  RECLASSIFIED_COUNT,
  SKILL_SECTIONS,
  SKILL_SECTION_BY_ID,
  formatInstalls,
  isPromoted,
  popularSlugs,
  reviewFor,
  sectionSkillSlugs,
  type SkillSectionId,
} from "@/lib/skill-curation";
import {
  EXCLUSION_EN,
  POPULARITY_METHOD_EN,
  SECTION_EN,
  basisFor,
  formatInstallsFor,
  rationaleFor,
} from "@/lib/skill-curation-en";
import { getServerLocale } from "@/lib/locale-server";
import { categoryLabel } from "@/lib/taxonomy";
import type { Resource } from "@/lib/types";

const SKILLS = RESOURCES_BY_CATEGORY.get("integrations/skills") ?? [];
const SKILL_BY_SLUG = new Map(SKILLS.map((skill) => [skill.slug, skill]));
const PROMOTED = SKILLS.filter((skill) => isPromoted(skill.slug));
const IMPORTED = SKILLS.length - PROMOTED.length;

const COPY = {
  pt: {
    metadataTitle: "Catálogo de Skills para agentes",
    metadataDescription: `${PROMOTED.length} skills escolhidas por adoção medida ou revisão editorial, dentro de um catálogo de ${SKILLS.length} entradas verificadas para Claude Code, Codex, Cursor, OpenCode e Copilot.`,
    heading: "Poucas skills, escolhidas a sério.",
    accent: "a sério",
    intro: (promoted: number, imported: number) =>
      `O catálogo deixou de perseguir um número. ${promoted} skills foram promovidas por adoção medida ou por uma razão editorial escrita; as restantes ${imported} entradas continuam visíveis como importações de coleção, sem receberem uma recomendação que não podemos justificar. Popularidade e recomendação são eixos separados.`,
    inSelection: "na seleção",
    measured: "com instalações medidas",
    linkVerified: "com link verificado",
    outside: "fora da seleção",
    searchPlaceholder: "Procurar skill, técnica ou origem…",
    searchLabel: "Procurar skill",
    filter: "Filtrar",
    clear: "limpar",
    sectionsLabel: "Secções de skills",
    popularityTitle: "Popularidade comprovada",
    popularityBody: (method: string) =>
      `Instalações contabilizadas no skills.sh, com fonte e data em cada ficha. ${method} É por isso que a secção “Mais populares” não é a mesma coisa que “Recomendadas”.`,
    editorialTitle: "Recomendação editorial",
    editorialBody:
      "Uma skill pode ser excelente sem número (ou popular sem ser boa). A seleção editorial exige instruções legíveis, origem identificável, manutenção e uma razão escrita — nunca estrelas de repositório como prova de qualidade individual.",
    warningTitle: "Skills são conteúdo não confiável.",
    warningBodyPre:
      "Instruções podem pedir ao agente para ler ficheiros, executar comandos ou enviar dados. Lê o",
    warningBodyPost:
      "antes de ativar, prefere repositórios com licença explícita e mantém aprovação por passo quando a origem não é oficial. Uma promoção editorial não é uma auditoria de segurança.",
    fullKicker: "Catálogo completo",
    fullHeading: "Todas as entradas, com o estado à vista",
    fullBody:
      "As importações não foram apagadas. Cada cartão diz se está na seleção ou apenas no catálogo, para que a diferença entre “existe” e “recomendamos” nunca desapareça.",
    scope: "Âmbito do catálogo",
    scopes: { all: "Tudo", selection: "Seleção", imported: "Importadas" },
    origin: "Filtrar por origem",
    allOrigins: "Todas as origens",
    compat: "Filtrar por compatibilidade",
    compatible: "compatível:",
    entries: (shown: number, total: number) =>
      `${total} ${total === 1 ? "entrada" : "entradas"} · a mostrar ${shown}`,
    selectionBadge: "seleção",
    outsideBadge: "fora da seleção",
    linkOk: "link ok",
    reviewing: "em revisão",
    individual: "individual",
    collection: "coleção",
    unrated: "por avaliar",
    installs: "instalações",
    unknownLicence: "licença por confirmar",
    verified: "verificado",
    source: "fonte",
    copyUrl: "Copiar URL",
    more: (count: number) => `Mostrar mais ${count} entradas →`,
    empty: "Nenhuma skill com estes filtros.",
    seeAll: "Ver todas as skills",
    audit: (reviewed: number, reclassified: number) =>
      `Auditoria: ${reviewed} entradas revistas, 0 removidas (${reclassified} reclassificadas)`,
    auditBody:
      "Cada proposta foi relida contra a linha do catálogo e o repositório de origem. Seis mantêm-se porque a descrição original não se confirmou; duas estavam na categoria errada e passaram para MCP. Nenhuma entrada foi apagada: a remoção continua a exigir autorização do proprietário.",
    outcomes: { reclassify: "reclassificada", remove: "a remover", keep: "manter" },
    relatedAlternative: "alternativa relacionada",
    finding: "Constatado:",
    decision: "Decisão:",
    whereTitle: "Onde vive uma skill",
    whereBodyPre:
      "O formato é uma pasta com",
    whereBodyPost:
      "e recursos opcionais. Confirma o caminho na documentação oficial do teu agente — isto muda depressa.",
    howTitle: "Como avaliar antes de instalar",
    howSteps: [
      "Lê o SKILL.md completo e os scripts que ele manda executar.",
      "Confirma a licença no repositório. “Grátis” não é o mesmo que “open source”, e uso comercial pode estar restringido.",
      "Verifica o que a skill pode aceder: rede, ficheiros, credenciais, browser.",
      "Testa num repositório descartável, com aprovação por passo.",
      "Fixa a versão que reviste e revê as atualizações.",
    ],
    copy: "Copiar",
    commandNote: "Comando do CLI oficial do diretório; instala o conjunto, não uma skill isolada.",
    editorialTitleAttr: "Recomendação editorial sem contagem de instalações",
    official: "oficial",
    individualSkill: "skill individual",
    collectionSkill: "coleção",
    noCount: "sem contagem",
    measuredAt: (date: string) => `medido ${date}`,
    record: "ficha →",
  },
  en: {
    metadataTitle: "Skills catalogue for agents",
    metadataDescription: `${PROMOTED.length} skills chosen by measured adoption or editorial review, inside a catalogue of ${SKILLS.length} entries verified for Claude Code, Codex, Cursor, OpenCode and Copilot.`,
    heading: "Few skills, chosen seriously.",
    accent: "seriously",
    intro: (promoted: number, imported: number) =>
      `The catalogue stopped chasing a number. ${promoted} skills were promoted through measured adoption or a written editorial reason; the other ${imported} entries stay visible as collection imports, without receiving a recommendation we cannot justify. Popularity and recommendation are separate axes.`,
    inSelection: "in the selection",
    measured: "with measured installs",
    linkVerified: "with a verified link",
    outside: "outside the selection",
    searchPlaceholder: "Search skill, technique or origin…",
    searchLabel: "Search skills",
    filter: "Filter",
    clear: "clear",
    sectionsLabel: "Skill sections",
    popularityTitle: "Proven popularity",
    popularityBody: (method: string) =>
      `Installs counted on skills.sh, with source and date on each record. ${method} That is why “Most popular” is not the same thing as “Recommended”.`,
    editorialTitle: "Editorial recommendation",
    editorialBody:
      "A skill can be excellent without a number (or popular without being good). The editorial selection requires readable instructions, identifiable origin, maintenance and a written reason — never repository stars as proof of individual quality.",
    warningTitle: "Skills are untrusted content.",
    warningBodyPre:
      "Instructions may ask the agent to read files, run commands or send data. Read",
    warningBodyPost:
      "before enabling it, prefer repositories with an explicit licence and keep step-by-step approval when the origin is not official. An editorial promotion is not a security audit.",
    fullKicker: "Full catalogue",
    fullHeading: "Every entry, with its state in plain sight",
    fullBody:
      "Imports were not deleted. Every card says whether it is in the selection or only in the catalogue, so the difference between “exists” and “we recommend it” never disappears.",
    scope: "Catalogue scope",
    scopes: { all: "Everything", selection: "Selection", imported: "Imported" },
    origin: "Filter by origin",
    allOrigins: "All origins",
    compat: "Filter by compatibility",
    compatible: "compatible:",
    entries: (shown: number, total: number) =>
      `${total} ${total === 1 ? "entry" : "entries"} · showing ${shown}`,
    selectionBadge: "selection",
    outsideBadge: "outside the selection",
    linkOk: "link ok",
    reviewing: "under review",
    individual: "individual",
    collection: "collection",
    unrated: "not rated",
    installs: "installs",
    unknownLicence: "licence to confirm",
    verified: "verified",
    source: "source",
    copyUrl: "Copy URL",
    more: (count: number) => `Show ${count} more entries →`,
    empty: "No skill matches these filters.",
    seeAll: "See all skills",
    audit: (reviewed: number, reclassified: number) =>
      `Audit: ${reviewed} entries reviewed, 0 removed (${reclassified} reclassified)`,
    auditBody:
      "Each proposal was re-read against the catalogue row and the source repository. Six are kept because the original description was not confirmed; two were in the wrong category and moved to MCP. No entry was deleted: removal still requires the owner's authorisation.",
    outcomes: { reclassify: "reclassified", remove: "to remove", keep: "keep" },
    relatedAlternative: "related alternative",
    finding: "Found:",
    decision: "Decision:",
    whereTitle: "Where a skill lives",
    whereBodyPre: "The format is a folder containing",
    whereBodyPost:
      "and optional resources. Confirm the path in your agent's official documentation — it changes quickly.",
    howTitle: "How to assess before installing",
    howSteps: [
      "Read the whole SKILL.md and the scripts it tells the agent to run.",
      "Confirm the licence in the repository. “Free” is not the same as “open source”, and commercial use may be restricted.",
      "Check what the skill can access: network, files, credentials, browser.",
      "Test it in a disposable repository, with step-by-step approval.",
      "Pin the version you reviewed and review updates.",
    ],
    copy: "Copy",
    commandNote: "Official directory CLI command; it installs the set, not an isolated skill.",
    editorialTitleAttr: "Editorial recommendation without an install count",
    official: "official",
    individualSkill: "individual skill",
    collectionSkill: "collection",
    noCount: "no count",
    measuredAt: (date: string) => `measured ${date}`,
    record: "record →",
  },
} as const;

const VENDOR_LABEL: Record<string, string> = {
  anthropic: "Anthropic",
  voltagent: "VoltAgent",
  angular: "Angular",
  supabase: "Supabase",
  gemini: "Gemini",
  stripe: "Stripe",
  "better-auth": "Better Auth",
  hashicorp: "HashiCorp",
  sanity: "Sanity",
  firecrawl: "Firecrawl",
  neon: "Neon",
  clickhouse: "ClickHouse",
  vercel: "Vercel",
  cloudflare: "Cloudflare",
  netlify: "Netlify",
  stitch: "Stitch",
  expo: "Expo",
  "hugging-face": "Hugging Face",
  "trail-of-bits": "Trail of Bits",
  sentry: "Sentry",
  microsoft: "Microsoft",
  "fal-ai": "fal.ai",
  wordpress: "WordPress",
  openai: "OpenAI",
  figma: "Figma",
  apollo: "Apollo",
  auth0: "Auth0",
  brave: "Brave",
  browserbase: "Browserbase",
  firebase: "Firebase",
  flutter: "Flutter",
  gsap: "GSAP",
  notion: "Notion",
  resend: "Resend",
  chrome: "Chrome",
  mongodb: "MongoDB",
  "google-cloud": "Google Cloud",
  comunidade: "Community",
  n8n: "n8n",
  mattpocock: "Matt Pocock",
  superpowers: "Superpowers",
  pbakaus: "Paul Bakaus",
  nextlevelbuilder: "NextLevelBuilder",
  emilkowalski: "Emil Kowalski",
  addyosmani: "Addy Osmani",
  remotion: "Remotion",
  impeccable: "Impeccable",
};

const COMPAT = [
  { id: "claude-code", label: "Claude Code", path: "~/.claude/skills/" },
  { id: "codex", label: "Codex", path: "~/.agents/skills/" },
  { id: "cursor", label: "Cursor", path: "~/.cursor/skills/" },
  { id: "opencode", label: "OpenCode", path: "~/.config/opencode/skills/" },
  { id: "copilot", label: "Copilot", path: "~/.copilot/skills/" },
];

const PAGE_SIZE = 48;

function vendorOf(tags: string[]): string {
  const known = tags.find((tag) => tag in VENDOR_LABEL);
  return known ?? "comunidade";
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.metadataTitle, description: copy.metadataDescription };
}

function SectionSkill({ skill, locale }: { skill: Resource; locale: "pt" | "en" }) {
  const copy = COPY[locale];
  const review = reviewFor(skill.slug);
  const rationale = rationaleFor(skill.slug, locale) ?? review.rationale;
  const vendor = vendorOf(skill.tags);
  const summary = locale === "en" ? skill.summaryEn : skill.summary;

  return (
    <article className="surface-card flex h-full flex-col rounded-xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/resources/${skill.slug}`} className="text-[calc(13.5px*var(--ts))] font-semibold leading-snug hover:text-accent">
            {skill.name}
          </Link>
          <p className="mt-1.5 line-clamp-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{summary}</p>
        </div>
        {review.popularity ? (
          <Badge tone="ok" className="shrink-0" title={`${review.popularity.source} · ${review.popularity.checkedAt}`}>
            <TrendingUp size={10} /> {formatInstallsFor(review.popularity.installs, locale, formatInstalls)}
          </Badge>
        ) : (
          <Badge tone="accent" className="shrink-0" title={copy.editorialTitleAttr}>
            <PenLine size={10} /> {locale === "en" ? "editorial" : "editorial"}
          </Badge>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge tone="outline">{VENDOR_LABEL[vendor] ?? vendor}</Badge>
        {review.official && <Badge tone="neutral">{copy.official}</Badge>}
        <Badge tone="outline">{review.kind === "individual" ? copy.individualSkill : copy.collectionSkill}</Badge>
      </div>
      <p className="mt-2.5 line-clamp-3 flex-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">{rationale}</p>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5">
        <span className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-wide text-fg-faint">
          {review.popularity ? copy.measuredAt(review.popularity.checkedAt) : copy.noCount}
        </span>
        <Link href={`/resources/${skill.slug}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent">
          {copy.record}
        </Link>
      </div>
    </article>
  );
}

function SectionBlock({ id, locale }: { id: SkillSectionId; locale: "pt" | "en" }) {
  const copy = COPY[locale];
  const section = SKILL_SECTION_BY_ID.get(id);
  if (!section) return null;
  const slugs = id === "populares" ? popularSlugs() : sectionSkillSlugs(id);
  const skills = slugs.flatMap((slug) => {
    const skill = SKILL_BY_SLUG.get(slug);
    return skill ? [skill] : [];
  });
  if (skills.length === 0) return null;
  const translation = SECTION_EN[section.id];

  return (
    <section id={`s-${section.id}`} className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div className="max-w-[70ch]">
          <h2 className="display text-[calc(23px*var(--ts))]">{locale === "en" ? translation?.title ?? section.title : section.title}</h2>
          <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            {locale === "en" ? translation?.blurb ?? section.blurb : section.blurb}
          </p>
        </div>
        <Badge tone={section.basis === "popularidade medida" ? "ok" : "outline"}>{basisFor(section.basis, locale)}</Badge>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((skill) => (
          <SectionSkill key={skill.slug} skill={skill} locale={locale} />
        ))}
      </div>
    </section>
  );
}

export default async function SkillsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; vendor?: string; compat?: string; page?: string; scope?: string }>;
}) {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const { q, vendor, compat, page, scope } = await searchParams;
  const query = (q ?? "").trim().toLowerCase();
  const view = scope === "selection" || scope === "imported" ? scope : "all";

  const vendors = new Map<string, number>();
  for (const skill of SKILLS) {
    const key = vendorOf(skill.tags);
    vendors.set(key, (vendors.get(key) ?? 0) + 1);
  }
  const topVendors = [...vendors.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 14);

  const filtered = SKILLS.filter((skill) => {
    const promoted = isPromoted(skill.slug);
    if (view === "selection" && !promoted) return false;
    if (view === "imported" && promoted) return false;
    const key = vendorOf(skill.tags);
    if (vendor && key !== vendor) return false;
    if (compat && !skill.compatibility.includes(compat)) return false;
    if (!query) return true;
    return `${skill.name} ${skill.summary} ${skill.summaryEn} ${key}`.toLowerCase().includes(query);
  }).sort((a, b) => {
    const ap = isPromoted(a.slug) ? 0 : 1;
    const bp = isPromoted(b.slug) ? 0 : 1;
    return ap - bp || a.name.localeCompare(b.name);
  });

  const current = Math.max(1, Number(page ?? 1) || 1);
  const visible = filtered.slice(0, current * PAGE_SIZE);
  const verified = SKILLS.filter((skill) => skill.verification === "link-verified").length;
  const popularityMethod = locale === "en" ? POPULARITY_METHOD_EN : POPULARITY_METHOD;

  const paramsFor = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const next = { q, vendor, compat, scope, ...patch };
    for (const [key, value] of Object.entries(next)) if (value) params.set(key, value);
    const search = params.toString();
    return `/skills${search ? `?${search}` : ""}`;
  };

  return (
    <div>
      <div data-route="skills" className="page-hero border-b border-line bg-surface/30">
        <HeroMotif variant="constellation" />
        <div className="mx-auto max-w-[1120px] px-5 py-10">
          <p className="kicker">DevDocX Skills</p>
          <h1 className="display mt-3 max-w-[30ch] text-[calc(36px*var(--ts))] leading-[1.03] sm:text-[calc(50px*var(--ts))]">
            <RevealText text={copy.heading} accent={copy.accent} />
          </h1>
          <p className="mt-4 max-w-[72ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">
            {copy.intro(PROMOTED.length, IMPORTED)}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge tone="accent">{PROMOTED.length} {copy.inSelection}</Badge>
            <Badge tone="ok">{popularSlugs().length} {copy.measured}</Badge>
            <Badge tone="outline">{verified} {copy.linkVerified}</Badge>
            <Badge tone="outline">{IMPORTED} {copy.outside}</Badge>
          </div>


          <form action="/skills" className="mt-6 flex flex-wrap items-center gap-2">
            {vendor && <input type="hidden" name="vendor" value={vendor} />}
            {compat && <input type="hidden" name="compat" value={compat} />}
            {scope && <input type="hidden" name="scope" value={scope} />}
            <div className="relative">
              <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-faint" />
              <input
                type="search"
                name="q"
                defaultValue={q ?? ""}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchLabel}
                className="h-9 w-[290px] rounded-lg border border-line bg-surface pl-8 pr-3 text-[calc(12px*var(--ts))] outline-none placeholder:text-fg-faint focus:border-accent/50"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
            >
              <SlidersHorizontal size={12} /> {copy.filter}
            </button>
            {(q || vendor || compat || scope) && (
              <Link href="/skills" className="text-[calc(12px*var(--ts))] text-accent hover:underline">
                {copy.clear}
              </Link>
            )}
          </form>

          <nav className="mt-5 flex flex-wrap gap-1.5" aria-label={copy.sectionsLabel}>
            {SKILL_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#s-${section.id}`}
                className="rounded-full border border-line px-2.5 py-1 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
              >
                {locale === "en" ? SECTION_EN[section.id]?.title ?? section.title : section.title}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 py-8">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-ok/25 bg-ok/[0.05] p-4">
            <p className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] font-semibold text-ok">
              <TrendingUp size={13} /> {copy.popularityTitle}
            </p>
            <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {copy.popularityBody(popularityMethod)}
            </p>
          </div>
          <div className="rounded-xl border border-accent/25 bg-accent/[0.05] p-4">
            <p className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] font-semibold text-accent">
              <PenLine size={13} /> {copy.editorialTitle}
            </p>
            <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.editorialBody}</p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-lg border border-copper/25 bg-copper/[0.06] p-4">
          <ShieldAlert size={16} className="mt-0.5 shrink-0 text-copper" />
          <div className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            <p className="font-medium text-fg">{copy.warningTitle}</p>
            <p className="mt-1">
              {copy.warningBodyPre}{" "}
              <code className="font-mono text-[calc(12px*var(--ts))]">SKILL.md</code> {copy.warningBodyPost}
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-8">
          {SKILL_SECTIONS.map((section) => (
            <SectionBlock key={section.id} id={section.id} locale={locale} />
          ))}
        </div>

        <section className="mt-12 border-t border-line pt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="kicker">{copy.fullKicker}</p>
              <h2 className="display mt-1.5 text-[calc(24px*var(--ts))]">{copy.fullHeading}</h2>
              <p className="mt-1.5 max-w-[72ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.fullBody}</p>
            </div>
            <div className="flex flex-wrap gap-1.5" aria-label={copy.scope}>
              {([
                { id: "all", label: copy.scopes.all },
                { id: "selection", label: copy.scopes.selection },
                { id: "imported", label: copy.scopes.imported },
              ] as const).map((item) => (
                <Link
                  key={item.id}
                  href={paramsFor({ scope: item.id === "all" ? undefined : item.id, page: undefined })}
                  className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                    view === item.id ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5" aria-label={copy.origin}>
            <Link
              href={paramsFor({ vendor: undefined, page: undefined })}
              className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                !vendor ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg"
              }`}
            >
              {copy.allOrigins}
            </Link>
            {topVendors.map(([key, count]) => (
              <Link
                key={key}
                href={paramsFor({ vendor: key, page: undefined })}
                className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                  vendor === key ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg"
                }`}
              >
                {VENDOR_LABEL[key] ?? key} <span className="text-fg-faint">{count}</span>
              </Link>
            ))}
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5" aria-label={copy.compat}>
            <span className="self-center pr-1 font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {copy.compatible}
            </span>
            {COMPAT.map((item) => (
              <Link
                key={item.id}
                href={paramsFor({ compat: compat === item.id ? undefined : item.id, page: undefined })}
                className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                  compat === item.id
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-line text-fg-muted hover:text-fg"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <p className="mt-5 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {copy.entries(visible.length, filtered.length)}
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {visible.map((skill) => {
              const vendorKey = vendorOf(skill.tags);
              const review = reviewFor(skill.slug);
              const rationale = rationaleFor(skill.slug, locale) ?? review.rationale;
              return (
                <article key={skill.slug} className="surface-card flex h-full flex-col rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          href={`/resources/${skill.slug}`}
                          className="text-[calc(13.5px*var(--ts))] font-semibold leading-snug hover:text-accent"
                        >
                          {skill.name}
                        </Link>
                        {isPromoted(skill.slug) ? (
                          <Badge tone="accent">{copy.selectionBadge}</Badge>
                        ) : (
                          <Badge tone="outline" title={rationale}>
                            {copy.outsideBadge}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1.5 line-clamp-3 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                        {locale === "en" ? skill.summaryEn : skill.summary}
                      </p>
                    </div>
                    <Badge tone={skill.verification === "link-verified" ? "ok" : "warn"} className="shrink-0">
                      {skill.verification === "link-verified" ? copy.linkOk : copy.reviewing}
                    </Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Badge tone="accent">{VENDOR_LABEL[vendorKey] ?? vendorKey}</Badge>
                    <Badge tone="outline">
                      {review.kind === "individual" ? copy.individual : review.kind === "collection" ? copy.collection : copy.unrated}
                    </Badge>
                    {review.popularity && (
                      <Badge tone="ok" title={`${review.popularity.source} · ${review.popularity.checkedAt}`}>
                        {formatInstallsFor(review.popularity.installs, locale, formatInstalls)} {copy.installs}
                      </Badge>
                    )}
                    <Badge tone={skill.licenseGroup === "open" ? "ok" : "neutral"}>
                      {skill.licenseGroup === "open" ? skill.license.toUpperCase() : copy.unknownLicence}
                    </Badge>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                    <span className="truncate font-mono text-[calc(11px*var(--ts))] uppercase tracking-wide text-fg-faint">
                      {copy.verified} {skill.verifiedAt}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <CopyButton value={skill.url} label={copy.copyUrl} compact />
                      <a
                        href={skill.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:border-line-strong hover:text-fg"
                      >
                        {copy.source} <ArrowUpRight size={10} />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {visible.length < filtered.length && (
            <div className="mt-5 text-center">
              <Link
                href={paramsFor({ page: String(current + 1) })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-4 py-2 text-[calc(12px*var(--ts))] font-medium hover:border-accent/40"
              >
                {copy.more(Math.min(PAGE_SIZE, filtered.length - visible.length))}
              </Link>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="rounded-xl border border-line bg-surface/40 p-8 text-center">
              <p className="text-[calc(13px*var(--ts))] font-medium">{copy.empty}</p>
              <Link href="/skills" className="mt-2 inline-flex text-[calc(12px*var(--ts))] text-accent hover:underline">
                {copy.seeAll}
              </Link>
            </div>
          )}
        </section>

        <section className="mt-10 rounded-xl border border-line bg-surface/40 p-5">
          <details>
            <summary className="cursor-pointer text-[calc(13px*var(--ts))] font-semibold">
              {copy.audit(EXCLUSION_COUNT, RECLASSIFIED_COUNT)}
            </summary>
            <p className="mt-2 max-w-[74ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.auditBody}</p>
            <ul className="mt-3 space-y-2">
              {EXCLUSION_REVIEWS.map((review) => {
                const resource = RESOURCE_BY_SLUG.get(review.slug);
                const translation = EXCLUSION_EN[review.slug];
                return (
                  <li key={review.slug} className="rounded-lg border border-line bg-surface-2 p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[calc(12px*var(--ts))] font-medium">
                        {resource ? (
                          <Link href={`/resources/${resource.slug}`} className="hover:text-accent">
                            {review.name}
                          </Link>
                        ) : (
                          review.name
                        )}
                      </span>
                      <Badge
                        tone={review.outcome === "reclassify" ? "copper" : review.outcome === "remove" ? "danger" : "ok"}
                      >
                        {copy.outcomes[review.outcome as keyof typeof copy.outcomes] ?? review.outcome}
                      </Badge>
                      {resource && <Badge tone="outline">{categoryLabel(resource.category, locale)}</Badge>}
                      {review.alternative && RESOURCE_BY_SLUG.has(review.alternative) && (
                        <Link
                          href={`/resources/${review.alternative}`}
                          className="text-[calc(12px*var(--ts))] text-accent hover:underline"
                        >
                          {copy.relatedAlternative}
                        </Link>
                      )}
                    </div>
                    <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                      <span className="font-medium text-fg">{copy.finding} </span>
                      {locale === "en" ? translation?.finding ?? review.finding : review.finding}
                    </p>
                    <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
                      <span className="font-medium text-fg-muted">{copy.decision} </span>
                      {locale === "en" ? translation?.action ?? review.action : review.action}
                    </p>
                  </li>
                );
              })}
            </ul>
          </details>
        </section>

        <section className="mt-8 grid gap-3 lg:grid-cols-2">
          <div className="min-w-0 rounded-lg border border-line bg-surface p-5">
            <h2 className="text-[calc(13px*var(--ts))] font-semibold">{copy.whereTitle}</h2>
            <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {copy.whereBodyPre} <code className="font-mono">SKILL.md</code> {copy.whereBodyPost}
            </p>
            <ul className="mt-3 space-y-1.5">
              {COMPAT.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface-2 px-3 py-1.5"
                >
                  <span className="text-[calc(12px*var(--ts))]">{item.label}</span>
                  <code className="truncate font-mono text-[calc(12px*var(--ts))] text-fg-faint">{item.path}</code>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 overflow-hidden rounded-lg border border-line bg-surface p-5">
            <h2 className="text-[calc(13px*var(--ts))] font-semibold">{copy.howTitle}</h2>
            <ol className="mt-2 space-y-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {copy.howSteps.map((step, index) => (
                <li key={step}>
                  <span className="font-mono text-accent">{String(index + 1).padStart(2, "0")}</span> {step}
                </li>
              ))}
            </ol>
            <div className="mt-3 flex items-center gap-3 rounded-md border border-line bg-surface-2 px-3 py-2">
              <code tabIndex={0} className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-[calc(12px*var(--ts))]">
                npx skills add obra/superpowers
              </code>
              <CopyButton value="npx skills add obra/superpowers" label={copy.copy} />
            </div>
            <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-faint">{copy.commandNote}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
