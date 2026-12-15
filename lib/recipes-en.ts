import type { Locale } from "@/lib/i18n";
import type { DesignRecipe, RecipeMotion } from "@/lib/recipes";
import { COMPONENT_BY_ID, COMPONENT_SOURCES } from "@/lib/components";
import { COMPONENT_COPY_EN } from "@/lib/library-copy-en";
import { STYLE_BY_ID } from "@/lib/styles";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";

type RecipeCopy = {
  title: string;
  intent: string;
  summary: string;
  motion: Record<string, string>;
  rules: string[];
  avoid: string;
};

/**
 * English edition of the fifteen recipes. Written for DevDocX, not machine
 * translated; a missing recipe is a build/test error, never a silent fallback.
 */
export const RECIPE_EN: Record<string, RecipeCopy> = {
  "product-landing": {
    title: "Product landing with proof",
    intent: "First visit · conversion",
    summary:
      "An entrance that shows the product before explaining it: a calm background, one real number and a single button with a glow. The rest of the page stays still so the eye can rest.",
    motion: { "--motion-scene": "hero entrance, once", "--motion-base": "button and card hover" },
    rules: [
      "The ticker number is the real catalogue value, not a decorative one.",
      "One element with a continuous glow; everything else reacts only to hover or focus.",
      "The button keeps AA contrast without depending on the shimmer.",
    ],
    avoid: "Stacking aurora, beam and particles on the same screen: the text stops being the focus.",
  },
  "dense-dashboard": {
    title: "Dense technical dashboard",
    intent: "Daily use · lots of information",
    summary:
      "Density without noise: a sortable table, a command palette and honest placeholders while data arrives. Motion is reduced to state transitions.",
    motion: { "--motion-fast": "opening and closing menus", "--motion-instant": "press feedback" },
    rules: [
      "Table headers with scope and announced sorting.",
      "The palette opens by shortcut and by button; focus returns to the trigger.",
      "Skeletons only where there is real waiting.",
    ],
    avoid: "Animating table rows while filtering: it breaks reading and triggers layout.",
  },
  "editorial-portfolio": {
    title: "Editorial portfolio",
    intent: "Author work · slow reading",
    summary:
      "Large typography, scroll reveal and a project strip that pauses. The goal is for the page to feel like an article, not a control panel.",
    motion: { "--motion-slow": "block reveal", "--motion-stagger": "delay between words or cards" },
    rules: [
      "The full text is in the DOM; nothing depends on scroll to be read.",
      "The strip pauses on hover and on keyboard focus.",
      "One 3D tilt per screen, with a version that has no tilt.",
    ],
    avoid: "Revealing the title word by word with more than 400 ms of total delay.",
  },
  "saas-home": {
    title: "SaaS home with restrained motion",
    intent: "Marketing · demonstration",
    summary:
      "A slowly moving background, a beam connecting two real points and a title with shine. Motion exists to show relations, not to fill the screen.",
    motion: { "--motion-cinematic": "section entrance, once", "--ease-emphasis": "motion with a long deceleration" },
    rules: [
      "Particles and orbits stop off screen and under reduced motion.",
      "The beam connects entities that actually exist on the page.",
      "Text stays readable over the lightest background, measured in the paper theme.",
    ],
    avoid: "Using WebGL for a background a CSS gradient can solve.",
  },
  "catalog-navigation": {
    title: "Catalogue with fast navigation",
    intent: "Discovery · many items",
    summary:
      "A modular grid, side-by-side comparison and a command palette on top. Ideal for catalogues where the visitor already knows what they are looking for.",
    motion: { "--motion-base": "opening panels and filters", "--ease-standard": "predictable motion, no overshoot" },
    rules: [
      "DOM order matches visual order on mobile.",
      "The comparison works by keyboard and labels both sides.",
      "Applied filters update the URL so they can be shared.",
    ],
    avoid: "Grids whose spans move when filtering without reserving space.",
  },
  "spatial-experience": {
    title: "Spatial experience with restraint",
    intent: "Demonstration · storytelling",
    summary:
      "Real depth in a few elements: a card that tilts, a dock that magnifies and a device that straightens with scroll. Three gestures, not thirty.",
    motion: { "--motion-scene": "entrance and scene change", "--motion-slow": "transition between sections" },
    rules: [
      "Touch targets at 44 px even with the dock magnified.",
      "Perspective disabled under prefers-reduced-motion and on small screens.",
      "A text alternative for the globe and for any 3D scene.",
    ],
    avoid: "Hijacked scroll: the visitor must be able to leave the scene at any moment.",
  },
  "liquid-glass-surface": {
    title: "Glass surface over real content",
    intent: "Product · floating layer",
    summary:
      "A glass panel that reads what is underneath: body gradient, specular rim and refraction only on the edge. The background must have something for the glass to show.",
    motion: { "--motion-base": "panel entrance and hover", "--motion-fast": "rim highlight" },
    rules: [
      "Text contrast measured against the worst case of the background, not against the glass.",
      "One glass panel per screen; two compete for attention and for the compositor.",
      "Refraction is decorative: without it the panel stays readable and opaque enough.",
    ],
    avoid: "Glass over a flat background: without content underneath it is just a grey rectangle.",
  },
  "glassmorphism-shell": {
    title: "Shell with translucent panels",
    intent: "App · persistent structure",
    summary:
      "Sidebar and cards with controlled transparency, where hierarchy comes from the thickness of the glass rather than heavy shadows.",
    motion: { "--motion-fast": "opening and closing panels", "--motion-instant": "pressure on controls" },
    rules: [
      "Reduced transparency increases opacity; it never removes content.",
      "Stacked glass layers become opaque: two at most.",
      "Small text never sits on the lightest part of the gradient.",
    ],
    avoid: "Using blur to hide a lack of hierarchy — the panel looks pretty and reads badly.",
  },
  "matrix-terminal": {
    title: "Readable Matrix terminal",
    intent: "Brand · system state",
    summary:
      "Glyph rain as a background, monospaced content with clear hierarchy. The effect supplies atmosphere; the text is still the product.",
    motion: { "--motion-base": "revealing log lines", "--motion-stagger": "sequential glyph entrance" },
    rules: [
      "Rain masked before the text column so it does not compete with reading.",
      "Paused on document.hidden and under prefers-reduced-motion.",
      "Never the only state signal: colour accompanied by a word.",
    ],
    avoid: "Saturated green on small text over black: measure contrast first.",
  },
  "particles-atmosphere": {
    title: "Particle atmosphere",
    intent: "Hero · depth",
    summary:
      "Few particles, slow movement and a background beam. It gives depth to a page that would otherwise be flat.",
    motion: { "--motion-scene": "hero entrance", "--motion-slow": "layer displacement" },
    rules: [
      "Around 60 particles at most; beyond that the compositing cost shows on mobile.",
      "Static grain instead of animated grain: animating noise repaints the whole area.",
      "With reduced motion the particles stop and still provide texture.",
    ],
    avoid: "Particles on top of text: they lower contrast without adding information.",
  },
  "ai-workspace": {
    title: "AI workspace with honest state",
    intent: "Tool · conversation and streaming",
    summary:
      "Prompt field, streamed answer, skeletons and quiet confirmations. The user always knows whether it is thinking, writing or waiting for them.",
    motion: { "--motion-fast": "send button state", "--motion-instant": "press feedback" },
    rules: [
      "Error state visible and recoverable; never an endless spinner.",
      "Streaming with a restrained aria-live region, without announcing every token.",
      "API cost and limits declared before the first request.",
    ],
    avoid: "Animating the answer word by word with artificial delay: it slows reading down.",
  },
  "mobile-first-flow": {
    title: "One-handed mobile flow",
    intent: "Mobile · primary action",
    summary:
      "Thumb-reachable navigation, one primary target per screen and short transitions between steps. No hover as the only cue.",
    motion: { "--motion-fast": "tab change", "--motion-base": "next step entrance" },
    rules: [
      "Targets ≥44 px and 8 px separation between destructive and primary actions.",
      "Tested at 360 px wide, not only in the 390 px emulator.",
      "Numeric keyboard and autofill on code fields.",
    ],
    avoid: "500 ms transitions between steps: on a phone they feel slow, not elegant.",
  },
  "bento-overview": {
    title: "Bento overview",
    intent: "Dashboard · first read",
    summary:
      "A grid of blocks with different weights: one large number, two contexts and one detail. The grid explains priority before the text does.",
    motion: { "--motion-base": "hover on a block", "--motion-stagger": "block entrance" },
    rules: [
      "Every block answers a question; if it does not, remove it.",
      "Skeletons match the content height so the grid does not shift.",
      "On mobile, one column and the same priority order.",
    ],
    avoid: "Numbers counting from zero on every load: false information for 300 ms.",
  },
  "page-transition-bridge": {
    title: "Bridge between pages",
    intent: "Navigation · continuity",
    summary:
      "The next page enters with a short displacement and the old content leaves quickly. Continuity without hiding the real loading.",
    motion: { "--motion-slow": "page exit", "--motion-base": "new content entrance" },
    rules: [
      "Focus moved to the new page title and announced.",
      "No transition when the URL is opened directly or with reduced motion.",
      "Reserved height so the entrance does not cause layout shift.",
    ],
    avoid: "Blocking navigation while the animation finishes: the visitor wants the page, not the show.",
  },
  "liquid-navigation-bar": {
    title: "Liquid navigation with an indicator",
    intent: "App · orientation",
    summary:
      "A dock that magnifies near the pointer and an indicator that slides to the active item. The current state is readable without hover.",
    motion: { "--motion-fast": "indicator slide", "--motion-instant": "touch response" },
    rules: [
      "aria-current on the active item and an accessible name on every icon.",
      "Magnification by transform, with targets that stay ≥44 px.",
      "The dock does not cover essential content on short screens.",
    ],
    avoid: "Magnifying icons to the point where the neighbouring item becomes unreachable.",
  },
};

export function recipeFor(recipe: DesignRecipe, locale: Locale): DesignRecipe {
  if (locale === "pt") return recipe;
  const copy = RECIPE_EN[recipe.id];
  if (!copy) throw new Error(`Missing English recipe: ${recipe.id}`);
  const motion: RecipeMotion[] = recipe.motion.map((item) => ({
    ...item,
    use: copy.motion[item.token] ?? item.use,
  }));
  return {
    ...recipe,
    title: copy.title,
    intent: copy.intent,
    summary: copy.summary,
    motion,
    rules: copy.rules,
    avoid: copy.avoid,
  };
}

export function recipeSpecFor(recipe: DesignRecipe, locale: Locale): string {
  if (locale === "pt") {
    // Imported lazily to keep this module free of a circular import at load.
    return buildSpecPt(recipe);
  }
  const localized = recipeFor(recipe, locale);
  const style = STYLE_BY_ID.get(localized.styleId);
  const components = localized.componentIds.map((id) => {
    const component = COMPONENT_BY_ID.get(id);
    if (!component) return `- ${id} (not found in the catalogue)`;
    const english = COMPONENT_COPY_EN[component.demo];
    return `- ${component.name} — ${COMPONENT_SOURCES[component.source].name} · ${english?.description ?? component.technique}`;
  });
  const effects = (localized.effectIds ?? []).flatMap((id) => {
    const effect = EFFECT_BY_ID.get(id);
    return effect ? [`- ${effect.name} — ${effect.family} (/effects/${effect.id})`] : [];
  });

  return [
    `DevDocX recipe — ${localized.title}`,
    `Intent: ${localized.intent}`,
    `Base style: ${style?.name ?? localized.styleId} (/design/${localized.styleId})`,
    "",
    "Components:",
    ...components,
    "",
    "Motion:",
    ...localized.motion.map((item) => `- ${item.token} · ${item.duration} — ${item.use}`),
    ...(effects.length > 0 ? ["", "Effects demonstrated in the Effect Atlas:", ...effects] : []),
    "",
    "Rules:",
    ...localized.rules.map((rule) => `- ${rule}`),
    "",
    `Avoid: ${localized.avoid}`,
    "",
    "Note: an editorial DevDocX composition. Each component keeps the licence of its stated source;",
    "check the component record and the Style page before implementing it in your project.",
  ].join("\n");
}

/** Local PT spec, duplicated deliberately so this module has no import cycle. */
function buildSpecPt(recipe: DesignRecipe): string {
  const style = STYLE_BY_ID.get(recipe.styleId);
  const components = recipe.componentIds.map((id) => {
    const component = COMPONENT_BY_ID.get(id);
    if (!component) return `- ${id} (não encontrado no catálogo)`;
    return `- ${component.name} — ${COMPONENT_SOURCES[component.source].name} · ${component.technique}`;
  });
  const effects = (recipe.effectIds ?? []).flatMap((id) => {
    const effect = EFFECT_BY_ID.get(id);
    return effect ? [`- ${effect.name} — ${effect.family} (/effects/${effect.id})`] : [];
  });
  return [
    `Receita DevDocX — ${recipe.title}`,
    `Intenção: ${recipe.intent}`,
    `Estilo base: ${style?.name ?? recipe.styleId} (/design/${recipe.styleId})`,
    "",
    "Componentes:",
    ...components,
    "",
    "Movimento:",
    ...recipe.motion.map((item) => `- ${item.token} · ${item.duration} — ${item.use}`),
    ...(effects.length > 0 ? ["", "Efeitos demonstrados no Effect Atlas:", ...effects] : []),
    "",
    "Regras:",
    ...recipe.rules.map((rule) => `- ${rule}`),
    "",
    `Evitar: ${recipe.avoid}`,
    "",
    "Nota: composição editorial do DevDocX. Cada componente mantém a licença da fonte indicada;",
    "confirma a ficha do componente e a página do estilo antes de implementar no teu projeto.",
  ].join("\n");
}
