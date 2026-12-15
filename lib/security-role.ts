/**
 * The layer a security resource occupies in a project. A systems language is
 * not an antivirus engine, and an engine is not a rule set: the assistant says
 * which is which instead of showing four cards with the same weight.
 *
 * Derived from the catalogue category and the row's own tags — never from a
 * guess about popularity. Returns null outside security and languages.
 */
export type SecurityLayer = "language" | "engine" | "rules" | "intel" | "support";

const LABELS: Record<SecurityLayer, { pt: string; en: string }> = {
  language: { pt: "Linguagem de implementação", en: "Implementation language" },
  engine: { pt: "Motor de análise", en: "Analysis engine" },
  rules: { pt: "Regras de deteção", en: "Detection rules" },
  intel: { pt: "Inteligência externa", en: "External intelligence" },
  support: { pt: "Ferramenta de apoio", en: "Supporting tool" },
};

export function securityLayer(resource: {
  category: string;
  tags: string[];
  name: string;
}): SecurityLayer | null {
  if (resource.category === "development/languages") return "language";
  if (!resource.category.startsWith("security/")) return null;
  const haystack = `${resource.name} ${resource.tags.join(" ")}`.toLowerCase();
  if (/\brules?\b|regras|yara/.test(haystack)) return "rules";
  if (/intelligence|virustotal|sandbox|threat intel/.test(haystack)) return "intel";
  if (/antivirus|antivírus|scan engine|scanning|scanner/.test(haystack)) return "engine";
  return "support";
}

export function securityLayerLabel(layer: SecurityLayer, locale: "pt" | "en"): string {
  return LABELS[layer][locale];
}
