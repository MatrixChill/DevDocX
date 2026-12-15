/**
 * Core domain types for the DevDocX catalog.
 *
 * The catalog distinguishes what a resource IS (category, tags), what it COSTS
 * (pricing model) and how it is LICENSED. The last two are independent on
 * purpose: an MIT-licensed CLI that requires a paid API is `open source` +
 * `paid`, and must never be presented as entirely free.
 */

export const PRICING_MODELS = [
  "free",
  "freemium",
  "trial",
  "paid",
  "usage",
  "student",
  "unknown",
] as const;
export type PricingModel = (typeof PRICING_MODELS)[number];

export const LICENSE_GROUPS = ["open", "source-available", "proprietary", "unknown"] as const;
export type LicenseGroup = (typeof LICENSE_GROUPS)[number];

export const PLATFORMS = ["web", "win", "mac", "linux", "android", "ios", "docker", "cli"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const VERIFICATION_STATES = [
  "discovered",
  "normalized",
  "checking",
  "link-verified",
  "published",
  "needs-review",
  "archived",
] as const;
export type VerificationState = (typeof VERIFICATION_STATES)[number];

export const DIFFICULTIES = ["beginner", "intermediate", "advanced", "all"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** How a security resource may responsibly be used. */
export const USE_CLASSES = ["recommended", "dual-use", "threat-analysis", "research-case"] as const;
export type UseClass = (typeof USE_CLASSES)[number];

export type Resource = {
  id: string;
  slug: string;
  name: string;
  url: string;
  /** Two-level taxonomy path, e.g. `design/components`. */
  category: string;
  summary: string;
  /** English edition of the editorial summary. Never machine-translated at runtime. */
  summaryEn: string;
  /** Longer editorial note. Optional; may be empty. */
  notes?: string;
  pricing: PricingModel;
  /** SPDX-ish identifier or `proprietary` / `unknown`. */
  license: string;
  licenseGroup: LicenseGroup;
  platforms: Platform[];
  tags: string[];
  /** Free-text compatibility ecosystems, e.g. `claude-code`, `vscode`. */
  compatibility: string[];
  repo?: string;
  docs?: string;
  install?: { label: string; command: string }[];
  /** Verified strengths, written by DevDocX curators. */
  pros: string[];
  cons: string[];
  /** Same statements in English; both editions are generated from the data. */
  prosEn: string[];
  consEn: string[];
  freeTierNotes?: string;
  maintenance: "active" | "steady" | "dormant" | "unknown";
  verifiedAt: string;
  verification: VerificationState;
  /** Where the entry was discovered. Internal provenance, never a private path. */
  sources: string[];
  aliases?: string[];
  /** Explicit editorial pick weight; only set by curation, never invented metrics. */
  featured?: boolean;
  /** Security learning depth. Absent outside security and research. */
  difficulty?: Difficulty;
  /** One-line purpose, distinct from the longer summary. */
  purpose?: string;
  purposeEn?: string;
  /** What the learner must already know before using this. */
  prerequisites?: string;
  prerequisitesEn?: string;
  /** Responsible-use classification for security-adjacent resources. */
  useClass?: UseClass;
  /** The authorised or educational context in which use is acceptable. */
  context?: string;
  contextEn?: string;
};

/** Compact authoring row used by the seed files. */
export type ResourceSeed = {
  name: string;
  url: string;
  category: string;
  summary: string;
  pricing: PricingModel;
  license: string;
  platforms: Platform[] | string;
  tags?: string[];
  compatibility?: string[];
  repo?: string;
  docs?: string;
  install?: { label: string; command: string }[];
  pros?: string[];
  cons?: string[];
  freeTierNotes?: string;
  maintenance?: Resource["maintenance"];
  sources?: string[];
  aliases?: string[];
  featured?: boolean;
  notes?: string;
};

export type Category = {
  slug: string;
  group: GroupId;
  name: string;
  nameEn: string;
  blurb: string;
  blurbEn?: string;
  icon: string;
};

export type GroupId = "development" | "ai" | "design" | "integrations" | "tools" | "quality" | "security" | "research" | "knowledge";

export type Group = {
  id: GroupId;
  name: string;
  nameEn: string;
  blurb: string;
};

export const PRICING_LABELS: Record<PricingModel, string> = {
  free: "Gratuito",
  freemium: "Freemium",
  trial: "Teste gratuito",
  paid: "Pago",
  usage: "Pago por consumo",
  student: "Gratuito para estudantes",
  unknown: "Preço desconhecido",
};

export const PRICING_LABELS_EN: Record<PricingModel, string> = {
  free: "Free",
  freemium: "Freemium",
  trial: "Free trial",
  paid: "Paid",
  usage: "Usage-based",
  student: "Free for students",
  unknown: "Unknown price",
};

export const PRICING_HINTS: Record<PricingModel, string> = {
  free: "Utilizável sem pagar, sem depender de um plano comercial.",
  freemium: "Plano gratuito permanente com limites; funcionalidades pagas à parte.",
  trial: "Apenas período de avaliação; o uso contínuo exige pagamento.",
  paid: "Requer pagamento para ser utilizado.",
  usage: "Cobrança por consumo (tokens, minutos, pedidos).",
  student: "Gratuito ou muito reduzido mediante verificação de estudante.",
  unknown: "Preço não confirmado na fonte oficial.",
};

export const PRICING_HINTS_EN: Record<PricingModel, string> = {
  free: "Usable without paying, with no commercial plan required.",
  freemium: "A permanent free plan with limits; paid features are separate.",
  trial: "Evaluation period only; continued use requires payment.",
  paid: "Requires payment to be used.",
  usage: "Charged per use (tokens, minutes, requests).",
  student: "Free or heavily reduced after student verification.",
  unknown: "Price not confirmed at the official source.",
};

export const LICENSE_LABELS: Record<LicenseGroup, string> = {
  open: "Open source",
  "source-available": "Source available",
  proprietary: "Proprietário",
  unknown: "Licença desconhecida",
};

export const LICENSE_LABELS_EN: Record<LicenseGroup, string> = {
  open: "Open source",
  "source-available": "Source available",
  proprietary: "Proprietary",
  unknown: "Unknown licence",
};

export const PLATFORM_LABELS: Record<Platform, string> = {
  web: "Web",
  win: "Windows",
  mac: "macOS",
  linux: "Linux",
  android: "Android",
  ios: "iOS",
  docker: "Docker",
  cli: "CLI",
};

export type SortKey = "relevance" | "name" | "verified" | "added";
