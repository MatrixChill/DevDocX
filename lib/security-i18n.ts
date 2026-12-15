import { SECURITY_TRAILS, type SecurityTrail } from "@/lib/security-trails";
import { SECURITY_TRAILS_EN } from "@/lib/security-trails-en";
import { SECURITY_LABS, type SecurityLab } from "@/lib/security-lab";
import { SECURITY_LABS_EN } from "@/lib/security-lab-en";
import { securityLabDiagram } from "@/lib/security-lab-diagrams";
import { securityTrailGuide } from "@/lib/security-trail-guides";

export type SecurityLocale = "pt" | "en";

export const SECURITY_LEVEL_EN = {
  Iniciação: "Foundation",
  Intermédio: "Intermediate",
  Avançado: "Advanced",
} as const;

export function securityTrailsFor(locale: SecurityLocale): SecurityTrail[] {
  return SECURITY_TRAILS.map((trail) => {
    const translation = locale === "en" ? SECURITY_TRAILS_EN[trail.slug] : undefined;
    const merged = translation ? { ...trail, ...translation, slug: trail.slug } : trail;
    return { ...merged, guide: securityTrailGuide(trail.slug, locale) };
  });
}

export function securityLabsFor(locale: SecurityLocale): SecurityLab[] {
  return SECURITY_LABS.map((lab) => {
    const translation = locale === "en" ? SECURITY_LABS_EN[lab.id] : undefined;
    const merged = translation
      ? { ...lab, ...translation, id: lab.id, number: lab.number, widget: lab.widget }
      : lab;
    return { ...merged, diagram: securityLabDiagram(lab.id, locale) };
  });
}
