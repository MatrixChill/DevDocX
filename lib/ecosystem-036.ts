/**
 * Stable references and lookups for the 0.36 discovery areas.
 *
 * A new area is useful only when the saved store, the command palette and the
 * Creative Board can name it. Every row here points at its own page; nothing is
 * copied into a second table.
 */
import {
  CAREER,
  CHALLENGES,
  DOCUMENTATION,
  FEED_ITEMS,
  FEED_SOURCES,
  PACKAGES,
  REPOSITORIES,
  type CareerEntry,
  type ChallengeEntry,
  type DocumentationEntry,
  type FeedItem,
  type FeedSource,
  type PackageEntry,
  type RepoEntry,
} from "@/lib/data/ecosystem-036";

export type EcosystemKind = "feed" | "package" | "repo" | "challenge" | "career" | "doc";

export type EcosystemEntry =
  | { kind: "feed"; ref: `feed:${string}`; id: string; name: string; source: string; href: string; descriptionPt: string; descriptionEn: string; metaPt: string; metaEn: string }
  | { kind: "package"; ref: `package:${string}`; id: string; name: string; source: string; href: string; descriptionPt: string; descriptionEn: string; metaPt: string; metaEn: string }
  | { kind: "repo"; ref: `repo:${string}`; id: string; name: string; source: string; href: string; descriptionPt: string; descriptionEn: string; metaPt: string; metaEn: string }
  | { kind: "challenge"; ref: `challenge:${string}`; id: string; name: string; source: string; href: string; descriptionPt: string; descriptionEn: string; metaPt: string; metaEn: string }
  | { kind: "career"; ref: `career:${string}`; id: string; name: string; source: string; href: string; descriptionPt: string; descriptionEn: string; metaPt: string; metaEn: string }
  | { kind: "doc"; ref: `doc:${string}`; id: string; name: string; source: string; href: string; descriptionPt: string; descriptionEn: string; metaPt: string; metaEn: string };

const sourceName = (id: string) => FEED_SOURCES.find((source) => source.id === id)?.name ?? "RSS";

export const ECOSYSTEM_ENTRIES: EcosystemEntry[] = [
  ...FEED_ITEMS.map((item) => ({
    kind: "feed" as const,
    ref: `feed:${item.id}` as const,
    id: item.id,
    name: item.title,
    source: sourceName(item.sourceId),
    href: `/feed#${item.id}`,
    descriptionPt: item.summaryPt,
    descriptionEn: item.summaryEn,
    metaPt: `${item.published} · ${item.domain}`,
    metaEn: `${item.published} · ${item.domain}`,
  })),
  ...PACKAGES.map((entry) => ({
    kind: "package" as const,
    ref: `package:${entry.id}` as const,
    id: entry.id,
    name: entry.name,
    source: entry.ecosystem,
    href: `/packages#${entry.id}`,
    descriptionPt: entry.summaryPt,
    descriptionEn: entry.summaryEn,
    metaPt: `${entry.ecosystem} · ${entry.version} · ${entry.license}`,
    metaEn: `${entry.ecosystem} · ${entry.version} · ${entry.license}`,
  })),
  ...REPOSITORIES.map((entry) => ({
    kind: "repo" as const,
    ref: `repo:${entry.id}` as const,
    id: entry.id,
    name: entry.name,
    source: "Open Source Hub",
    href: `/open-source#${entry.id}`,
    descriptionPt: entry.summaryPt,
    descriptionEn: entry.summaryEn,
    metaPt: `${entry.language} · ${entry.license}`,
    metaEn: `${entry.language} · ${entry.license}`,
  })),
  ...CHALLENGES.map((entry) => ({
    kind: "challenge" as const,
    ref: `challenge:${entry.id}` as const,
    id: entry.id,
    name: entry.name,
    source: "Challenges & Events",
    href: `/challenges#${entry.id}`,
    descriptionPt: entry.summaryPt,
    descriptionEn: entry.summaryEn,
    metaPt: `${entry.mode === "permanent" ? "permanente" : "eventos"} · ${entry.pricing}`,
    metaEn: `${entry.mode === "permanent" ? "permanent" : "events"} · ${entry.pricing}`,
  })),
  ...CAREER.map((entry) => ({
    kind: "career" as const,
    ref: `career:${entry.id}` as const,
    id: entry.id,
    name: entry.name,
    source: "Career Hub",
    href: `/career#${entry.id}`,
    descriptionPt: entry.summaryPt,
    descriptionEn: entry.summaryEn,
    metaPt: entry.audience,
    metaEn: entry.audience,
  })),
  ...DOCUMENTATION.map((entry) => ({
    kind: "doc" as const,
    ref: `doc:${entry.id}` as const,
    id: entry.id,
    name: entry.name,
    source: entry.technology,
    href: `/documentation#${entry.id}`,
    descriptionPt: entry.summaryPt,
    descriptionEn: entry.summaryEn,
    metaPt: `${entry.level} · ${entry.purpose}`,
    metaEn: `${entry.level} · ${entry.purpose}`,
  })),
];

const BY_REF = new Map(ECOSYSTEM_ENTRIES.map((entry) => [entry.ref, entry]));
export const ECOSYSTEM_BY_REF = BY_REF;

export function getEcosystem(ref: string): EcosystemEntry | undefined {
  return BY_REF.get(ref as EcosystemEntry["ref"]);
}

export function ecosystemForRefs(refs: string[]): EcosystemEntry[] {
  return refs.map(getEcosystem).filter((entry): entry is EcosystemEntry => Boolean(entry));
}

const DOMAIN_LABEL: Record<FeedItem["domain"], { pt: string; en: string }> = {
  ai: { pt: "Inteligência artificial", en: "Artificial intelligence" },
  web: { pt: "Web", en: "Web" },
  languages: { pt: "Linguagens", en: "Languages" },
  frameworks: { pt: "Frameworks", en: "Frameworks" },
  creative: { pt: "Creative coding", en: "Creative coding" },
  security: { pt: "Segurança", en: "Security" },
  games: { pt: "Jogos", en: "Games" },
  "open-source": { pt: "Open source", en: "Open source" },
  devops: { pt: "DevOps", en: "DevOps" },
  tools: { pt: "Ferramentas", en: "Tools" },
};

export function feedDomainLabel(domain: FeedItem["domain"], locale: "pt" | "en") {
  return DOMAIN_LABEL[domain][locale];
}

/** A feed item is dated, not "live": after 30 days it is historical here. */
export function feedFreshness(published: string, now = new Date("2026-12-10T00:00:00Z")): "recent" | "historical" {
  const time = Date.parse(published);
  if (Number.isNaN(time)) return "historical";
  return now.getTime() - time <= 30 * 86_400_000 ? "recent" : "historical";
}

export const PACKAGE_BY_ID = new Map(PACKAGES.map((entry) => [entry.id, entry]));
export const REPO_BY_ID = new Map(REPOSITORIES.map((entry) => [entry.id, entry]));
export const CHALLENGE_BY_ID = new Map(CHALLENGES.map((entry) => [entry.id, entry]));
export const CAREER_BY_ID = new Map(CAREER.map((entry) => [entry.id, entry]));
export const DOC_BY_ID = new Map(DOCUMENTATION.map((entry) => [entry.id, entry]));

export type EcosystemSavedKind = EcosystemKind;

export function ecosystemFromSaved(ref: string): EcosystemEntry | undefined {
  return getEcosystem(ref);
}

export function packagePrompt(entry: PackageEntry, locale: "pt" | "en"): string {
  const en = locale === "en";
  return [
    `# ${entry.name}`,
    "",
    en ? entry.summaryEn : entry.summaryPt,
    "",
    `- Ecosystem: ${entry.ecosystem}`,
    `- Version checked: ${entry.version} (${entry.checkedAt})`,
    `- Licence: ${entry.license}`,
    `- Docs: ${entry.docsUrl}`,
    `- Repository: ${entry.repoUrl}`,
    "",
    en ? "Install (official registry command):" : "Instalar (comando do registo oficial):",
    "```",
    entry.install,
    "```",
    "",
    en
      ? "Before adding it, confirm the installed version, the licence and the compatibility list in the project. Do not assume a security guarantee from this card."
      : "Antes de adicionar, confirma a versão instalada, a licença e a lista de compatibilidade no projeto. Não assumes uma garantia de segurança a partir desta ficha.",
  ].join("\n");
}

export function repoPrompt(entry: RepoEntry, locale: "pt" | "en"): string {
  const en = locale === "en";
  return [
    `# ${entry.name}`,
    "",
    en ? entry.summaryEn : entry.summaryPt,
    "",
    `- Repository: https://github.com/${entry.repo}`,
    `- Licence: ${entry.license}${entry.licenseNote ? ` — ${entry.licenseNote}` : ""}`,
    `- Stars on ${entry.checkedAt}: ${entry.stars.toLocaleString("en-GB")} (popularity, not quality)`,
    "",
    en ? "Architecture" : "Arquitetura",
    en ? entry.architectureEn : entry.architecturePt,
    "",
    en ? "Learning opportunities" : "Oportunidades de aprendizagem",
    ...(en ? entry.learningEn : entry.learningPt).map((line) => `- ${line}`),
    "",
    en
      ? "Confirm the licence and the current contribution guide in the repository. Do not run untrusted code."
      : "Confirma a licença e o guia de contribuição atual no repositório. Não executes código não confiável.",
  ].join("\n");
}

export function ecosystemStats() {
  return {
    feedItems: FEED_ITEMS.length,
    feedSources: FEED_SOURCES.length,
    packages: PACKAGES.length,
    packageEcosystems: new Set(PACKAGES.map((entry) => entry.ecosystem)).size,
    repos: REPOSITORIES.length,
    challenges: CHALLENGES.length,
    career: CAREER.length,
    docs: DOCUMENTATION.length,
    total: ECOSYSTEM_ENTRIES.length,
  };
}

export type { CareerEntry, ChallengeEntry, DocumentationEntry, FeedItem, FeedSource, PackageEntry, RepoEntry };
