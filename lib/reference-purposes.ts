/**
 * Editorial purposes for the reference gallery.
 *
 * A purpose is a filter over the tags and intents that already exist on each
 * library row; it never adds a claim about a site. A reference can serve more
 * than one purpose, and the gallery shows the counts it actually has rather
 * than promising a full category.
 *
 * `technique` and `prompt` connect a direction of work to something executable:
 * the effect is chosen because the same tags describe it, and the prompt is the
 * one that already covers that kind of interface.
 */
export type ReferencePurpose = {
  id: string;
  pt: string;
  en: string;
  tags: string[];
  technique?: string;
  prompt?: string;
};

export const REFERENCE_PURPOSES: ReferencePurpose[] = [
  { id: "portfolio", pt: "Portfólios", en: "Portfolios", tags: ["portfolio"], technique: "transitions", prompt: "portfolio-com-provas" },
  { id: "landing", pt: "Landing pages", en: "Landing pages", tags: ["landing", "landing-page"], technique: "aurora", prompt: "website-produto-identidade" },
  { id: "dashboard", pt: "Dashboards", en: "Dashboards", tags: ["dashboard"], technique: "microinteractions", prompt: "refinar-interface-existente" },
  { id: "saas", pt: "SaaS", en: "SaaS", tags: ["saas"], technique: "microinteractions", prompt: "website-produto-identidade" },
  { id: "ecommerce", pt: "E-commerce", en: "E-commerce", tags: ["ecommerce", "commerce"], technique: "glass-cards", prompt: "website-produto-identidade" },
  { id: "mobile", pt: "Aplicações mobile", en: "Mobile apps", tags: ["mobile", "mobile-app", "ios", "android"], technique: "liquid-navigation", prompt: "app-mobile-primeiro-ecra" },
  { id: "desktop", pt: "Aplicações desktop", en: "Desktop apps", tags: ["desktop", "desktop-app", "macos"], technique: "liquid-navigation", prompt: "refinar-interface-existente" },
  { id: "ai", pt: "Interfaces de IA", en: "AI interfaces", tags: ["ai", "ai-interface", "prompt", "chat"], technique: "text-animations", prompt: "refinar-interface-existente" },
  { id: "experimental", pt: "Websites experimentais", en: "Experimental websites", tags: ["experimental"], technique: "flow-field", prompt: "motion-graphics-cinetica" },
  { id: "cinematic", pt: "Websites cinematográficos", en: "Cinematic websites", tags: ["cinematic"], technique: "depth-3d", prompt: "motion-graphics-cinetica" },
  { id: "animation", pt: "Websites com animação", en: "Animated websites", tags: ["animation", "motion", "scroll-animation"], technique: "transitions", prompt: "motion-graphics-cinetica" },
  { id: "three-d", pt: "Websites com 3D", en: "3D websites", tags: ["3d", "webgl"], technique: "depth-3d", prompt: "cena-3d-otica-web" },
  { id: "apple", pt: "Design Apple", en: "Apple design", tags: ["apple-design", "spatial"], technique: "liquid-glass", prompt: "liquid-glass-controlado" },
  { id: "glass", pt: "Liquid Glass", en: "Liquid Glass", tags: ["liquid-glass", "glass"], technique: "liquid-glass", prompt: "liquid-glass-controlado" },
  { id: "minimal", pt: "Minimalismo", en: "Minimalism", tags: ["minimal"], technique: "transitions", prompt: "portfolio-com-provas" },
  { id: "brutalism", pt: "Brutalismo", en: "Brutalism", tags: ["brutalism"], technique: "rgb-glitch", prompt: "motion-graphics-cinetica" },
  { id: "editorial", pt: "Design editorial", en: "Editorial design", tags: ["editorial", "typography"], technique: "text-animations", prompt: "portfolio-com-provas" },
  { id: "startup", pt: "Startups", en: "Startups", tags: ["startup"], technique: "aurora", prompt: "website-produto-identidade" },
  { id: "gaming", pt: "Gaming", en: "Gaming", tags: ["gaming", "game"], technique: "rgb-glitch", prompt: "motion-graphics-cinetica" },
  { id: "interactive", pt: "Websites interativos", en: "Interactive websites", tags: ["interactive", "interaction"], technique: "magnetic", prompt: "motion-graphics-cinetica" },
  { id: "futurism", pt: "Futurismo", en: "Futurism", tags: ["futurism", "cyberpunk"], technique: "particle-sphere", prompt: "cena-3d-otica-web" },
  { id: "cyberpunk", pt: "Cyberpunk", en: "Cyberpunk", tags: ["cyberpunk"], technique: "matrix-rain", prompt: "motion-graphics-cinetica" },
];

export const REFERENCE_PURPOSE_BY_ID = new Map(REFERENCE_PURPOSES.map((purpose) => [purpose.id, purpose]));

/** A row belongs to a purpose when one of its tags or intents carries it. */
export function purposeMatches(
  purpose: ReferencePurpose,
  item: { tags: string[]; intents: string[]; subcategory: string },
): boolean {
  const pool = new Set([...item.tags, ...item.intents, item.subcategory].map((tag) => tag.toLowerCase()));
  return purpose.tags.some((tag) => pool.has(tag));
}
