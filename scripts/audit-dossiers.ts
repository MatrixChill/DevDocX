import { PLATFORM_DOSSIERS } from "../lib/platform-dossiers";
import { RESOURCE_BY_SLUG } from "../lib/catalog";
import { EFFECT_BY_ID } from "../lib/effect-atlas";
import { COMPONENT_SOURCES } from "../lib/components";
import { PLATFORM_SLUG_BY_SOURCE } from "../lib/platform-meta";

const problems: string[] = [];
const dossiers = Object.values(PLATFORM_DOSSIERS);
const designSlugs = new Set(Object.values(PLATFORM_SLUG_BY_SOURCE));

const norm = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const words = (value: string) => new Set(norm(value).split(" ").filter((word) => word.length > 3));
const jaccard = (a: Set<string>, b: Set<string>) => {
  let shared = 0;
  for (const word of a) if (b.has(word)) shared += 1;
  return shared / Math.max(1, new Set([...a, ...b]).size);
};

const seen = {
  role: new Map<string, string>(),
  whenUse: new Map<string, string>(),
  assistantPrompt: new Map<string, string>(),
  standOut: new Map<string, string>(),
  project: new Map<string, string>(),
  alternativeText: new Map<string, string>(),
};

function requireLength(value: string | undefined, min: number, label: string) {
  if (!value || value.trim().length < min) problems.push(`${label}: too short (${value?.length ?? 0} < ${min})`);
}

for (const dossier of dossiers) {
  const key = dossier.slug;
  if (!dossier.role?.pt || !dossier.role?.en) problems.push(`${key}: missing role`);
  if (!dossier.whenUse?.pt || !dossier.whenUse?.en) problems.push(`${key}: missing whenUse`);
  requireLength(dossier.role.pt, 70, `${key}.role.pt`);
  requireLength(dossier.role.en, 70, `${key}.role.en`);
  requireLength(dossier.whenUse.pt, 50, `${key}.whenUse.pt`);
  requireLength(dossier.whenUse.en, 50, `${key}.whenUse.en`);
  if (dossier.standsOut.length < 3) problems.push(`${key}: only ${dossier.standsOut.length} advantages`);
  if (dossier.projects.length < 2) problems.push(`${key}: only ${dossier.projects.length} concrete projects`);
  if (dossier.whenOther.length < 2) problems.push(`${key}: only ${dossier.whenOther.length} alternatives with context`);
  if (dossier.alternatives.length < 2) problems.push(`${key}: only ${dossier.alternatives.length} alternatives`);

  const fields: Array<[keyof typeof seen, string, string]> = [
    ["role", dossier.role.pt, `${key}.role.pt`],
    ["role", dossier.role.en, `${key}.role.en`],
    ["whenUse", dossier.whenUse.pt, `${key}.whenUse.pt`],
    ["whenUse", dossier.whenUse.en, `${key}.whenUse.en`],
    ["assistantPrompt", dossier.assistantPrompt.pt, `${key}.assistantPrompt.pt`],
    ["assistantPrompt", dossier.assistantPrompt.en, `${key}.assistantPrompt.en`],
  ];
  for (const [bucket, text, label] of fields) {
    const signature = norm(text);
    const previous = seen[bucket].get(signature);
    if (previous) problems.push(`${label}: duplicate of ${previous}`);
    else seen[bucket].set(signature, label);
    requireLength(text, bucket === "assistantPrompt" ? 40 : 50, label);
  }

  for (const item of dossier.standsOut) {
    requireLength(item.pt, 24, `${key}.standsOut.pt`);
    requireLength(item.en, 24, `${key}.standsOut.en`);
    for (const [locale, text] of [["pt", item.pt], ["en", item.en]] as const) {
      const signature = norm(text);
      const previous = seen.standOut.get(`${locale}:${signature}`);
      if (previous) problems.push(`${key}.standsOut.${locale}: duplicate of ${previous}`);
      else seen.standOut.set(`${locale}:${signature}`, `${key}.standsOut.${locale}`);
    }
  }
  for (const project of dossier.projects) {
    requireLength(project.pt, 28, `${key}.projects.pt`);
    requireLength(project.en, 28, `${key}.projects.en`);
    for (const [locale, text] of [["pt", project.pt], ["en", project.en]] as const) {
      const signature = norm(text);
      const previous = seen.project.get(`${locale}:${signature}`);
      if (previous) problems.push(`${key}.projects.${locale}: duplicate of ${previous}`);
      else seen.project.set(`${locale}:${signature}`, `${key}.projects.${locale}`);
    }
  }
  for (const other of dossier.whenOther) {
    requireLength(other.text.pt, 28, `${key}.whenOther.pt`);
    requireLength(other.text.en, 28, `${key}.whenOther.en`);
    if (!other.slug) problems.push(`${key}: whenOther without slug`);
    else if (other.slug === key) problems.push(`${key}: whenOther points to itself`);
    else if (!PLATFORM_DOSSIERS[other.slug] && !RESOURCE_BY_SLUG.has(other.slug)) {
      problems.push(`${key}: whenOther slug "${other.slug}" not found`);
    }
    for (const [locale, text] of [["pt", other.text.pt], ["en", other.text.en]] as const) {
      const signature = norm(text);
      const previous = seen.alternativeText.get(`${locale}:${signature}`);
      if (previous) problems.push(`${key}.whenOther.${locale}: duplicate of ${previous}`);
      else seen.alternativeText.set(`${locale}:${signature}`, `${key}.whenOther.${locale}`);
    }
  }
  for (const alternative of dossier.alternatives) {
    if (alternative === key) problems.push(`${key}: alternative points to itself`);
    if (!PLATFORM_DOSSIERS[alternative] && !RESOURCE_BY_SLUG.has(alternative)) {
      problems.push(`${key}: alternative "${alternative}" not found`);
    }
  }
  if (!dossier.assistantPrompt.pt || !dossier.assistantPrompt.en) problems.push(`${key}: missing assistantPrompt`);
  if (dossier.gallery.componentSource) {
    if (!(dossier.gallery.componentSource in COMPONENT_SOURCES)) issuesSource(key, dossier.gallery.componentSource);
  }
  for (const effectId of dossier.gallery.effectIds ?? []) {
    if (!EFFECT_BY_ID.has(effectId)) problems.push(`${key}: gallery effect "${effectId}" not found`);
  }
  for (const resourceSlug of dossier.gallery.resourceSlugs ?? []) {
    if (!RESOURCE_BY_SLUG.has(resourceSlug)) problems.push(`${key}: gallery resource "${resourceSlug}" not found`);
  }
  if (dossier.demoEffectId && !EFFECT_BY_ID.has(dossier.demoEffectId)) {
    problems.push(`${key}: demoEffectId "${dossier.demoEffectId}" not found`);
  }
  if (!dossier.gallery.componentSource && !(dossier.gallery.effectIds?.length) && !(dossier.gallery.resourceSlugs?.length)) {
    problems.push(`${key}: gallery is empty`);
  }
}

function issuesSource(key: string, source: string) {
  problems.push(`${key}: componentSource "${source}" not found`);
}

// Pairwise similarity on the longest descriptive fields, to catch near-copies.
let maxSimilarity = 0;
let maxPair = "";
for (let i = 0; i < dossiers.length; i += 1) {
  for (let j = i + 1; j < dossiers.length; j += 1) {
    const a = dossiers[i]!;
    const b = dossiers[j]!;
    for (const [label, left, right] of [
      ["role.pt", a.role.pt, b.role.pt],
      ["role.en", a.role.en, b.role.en],
      ["whenUse.pt", a.whenUse.pt, b.whenUse.pt],
      ["whenUse.en", a.whenUse.en, b.whenUse.en],
    ] as const) {
      const score = jaccard(words(left), words(right));
      if (score > 0.6) problems.push(`similarity ${label}: ${a.slug} vs ${b.slug} = ${score.toFixed(2)}`);
      if (score > maxSimilarity) {
        maxSimilarity = score;
        maxPair = `${a.slug}/${b.slug} ${label}`;
      }
    }
  }
}

const designDossiers = dossiers.filter((dossier) => designSlugs.has(dossier.slug));
const missingDesign = [...designSlugs].filter((slug) => !PLATFORM_DOSSIERS[slug]);
if (missingDesign.length > 0) problems.push(`missing design platform dossiers: ${missingDesign.join(", ")}`);

console.log(
  JSON.stringify(
    {
      total: dossiers.length,
      designDossiers: designDossiers.length,
      otherDossiers: dossiers.length - designDossiers.length,
      withGallery: dossiers.filter((d) => d.gallery.componentSource || d.gallery.effectIds?.length || d.gallery.resourceSlugs?.length).length,
      withDemo: dossiers.filter((d) => d.demoEffectId).length,
      advantages: dossiers.reduce((sum, d) => sum + d.standsOut.length, 0),
      concreteProjects: dossiers.reduce((sum, d) => sum + d.projects.length, 0),
      alternativeNotes: dossiers.reduce((sum, d) => sum + d.whenOther.length, 0),
      alternatives: dossiers.reduce((sum, d) => sum + d.alternatives.length, 0),
      maxPairwiseSimilarity: Number(maxSimilarity.toFixed(3)),
      maxSimilarityPair: maxPair,
      problems,
    },
    null,
    2,
  ),
);
if (problems.length > 0) process.exitCode = 1;
