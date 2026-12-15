import type { VisualStyle } from "@/lib/styles";
import type { Locale } from "@/lib/i18n";

type StyleCopy = {
  tagline: string;
  description: string;
  traits: string[];
  techniques: string[];
  caveats: string[];
  keywords: string[];
};

/**
 * English editorial copy for the twelve Design Explorer styles. Written for
 * DevDocX, not machine-translated: technical terms keep their official form.
 */
export const STYLE_COPY_EN: Record<string, StyleCopy> = {
  "liquid-glass": {
    tagline: "Translucency with refraction, introduced with iOS 26.",
    description:
      "An Apple material announced in 2025: surfaces that behave like glass, bending the light of the content underneath and responding to movement. The native material does not exist on the web — what exists are approximations with blur, specular gradients and, in the most ambitious cases, shaders or SVG displacement.",
    traits: [
      "Translucent layers over real content, not empty backgrounds",
      "Specular highlight on edges and variation in thickness",
      "Refraction that displaces the content underneath",
      "Response to tilt, scroll and depth",
    ],
    techniques: [
      "backdrop-filter: blur() saturate() over a semi-transparent surface",
      "Gradient border with a composite mask to suggest the glass edge",
      "SVG feDisplacementMap or a WebGL shader for convincing refraction",
    ],
    caveats: [
      "backdrop-filter over large areas is expensive: measure INP on mobile before rolling it out",
      "Without a fallback, content becomes unreadable on slow browsers or GPUs",
      "Text contrast over glass easily fails WCAG AA",
    ],
    keywords: ["liquid glass", "glass", "apple", "refraction", "translucency"],
  },
  glassmorphism: {
    tagline: "Blurred panels with bright edges.",
    description:
      "The web interpretation that became popular around 2020: semi-transparent panels, background blur and a luminous border to separate layers. It is cheap to implement and works well in small overlays, but turns into noise when applied to whole pages.",
    traits: ["Blurred backgrounds", "Bright 1px borders", "Soft shadows", "Saturated palettes underneath"],
    techniques: [
      "background: color-mix(in oklab, white 8%, transparent) + backdrop-filter",
      "border with a light rgba and an inset box-shadow",
      "Gradient layers behind the panel to give the blur something to work with",
    ],
    caveats: [
      "With no content underneath, the effect disappears — it needs texture or colour",
      "Too many nested panels destroy hierarchy",
    ],
    keywords: ["glassmorphism", "blur", "panel", "translucent"],
  },
  bento: {
    tagline: "A modular grid with blocks of different weight.",
    description:
      "Inspired by Japanese bento boxes: a grid where each cell is sized in proportion to the importance of its content. Used well, it solves hierarchy and density at once; used badly, it produces dashboards of identical cards with no focus.",
    traits: ["Cells of different sizes", "Visual rhythm through density", "Heterogeneous content per block", "Aligned edges"],
    techniques: [
      "CSS Grid with named grid-template-areas",
      "grid-column / grid-row spans defined per breakpoint",
      "Consistent gap and uniform radius for cohesion",
    ],
    caveats: [
      "On mobile it collapses badly if the areas are rigid: plan the reading order",
      "Empty cells left unfilled are the most common mistake",
    ],
    keywords: ["bento", "grid", "dashboard", "modular"],
  },
  minimal: {
    tagline: "Few elements, hierarchy through scale and space.",
    description:
      "It is not the absence of design: it is control. Typography with a clear scale, generous white space and a single accent colour. It is the hardest style to execute well because there are no effects to hide weak decisions.",
    traits: ["Strong type scale", "Lots of negative space", "One accent colour", "Hairline rules instead of boxes"],
    techniques: ["Modular type scale", "8px spacing grid", "Contrast through weight and size, not colour"],
    caveats: ["Low density can hide useful information", "Requires content discipline"],
    keywords: ["minimalism", "whitespace", "editorial", "restraint"],
  },
  brutalism: {
    tagline: "Exposed structure, high contrast, zero polish.",
    description:
      "It embraces the material of the interface: hard borders, system typography, flat colours and asymmetric compositions. On the web it works as a statement of intent and resists the sameness of generated themes, but it needs clear content to avoid looking careless.",
    traits: ["Thick borders", "Mono or system typography", "Flat saturated colours", "Deliberate asymmetry"],
    techniques: ["border: 2px solid currentColor", "No radii or shadows", "Underlines and solid blocks"],
    caveats: ["Contrast accessibility must be checked by hand", "It does not scale to dense products without rules"],
    keywords: ["brutalism", "neubrutalism", "raw", "anti-design"],
  },
  aurora: {
    tagline: "Blurred colour fields as a background.",
    description:
      "Heavily blurred radial gradients create atmosphere without competing with the content. Popular on product landing pages; the risk is falling into the purple-blue generic look used by almost every AI-generated site.",
    traits: ["Radial blobs", "Moderate saturation", "Noise overlay", "Text always on top"],
    techniques: ["Layered radial-gradient with filter: blur()", "SVG noise to avoid banding", "mix-blend-mode used sparingly"],
    caveats: ["Large blur costs GPU time on mobile", "Banding is visible without grain"],
    keywords: ["aurora", "gradient", "blob", "ambient"],
  },
  "terminal-ui": {
    tagline: "Density, monospace and colour with meaning.",
    description:
      "Interfaces that treat the screen like a terminal: monospace, a rigid grid, visible shortcuts and colour used as a signal, not decoration. It is the natural style for developer tools because it communicates precision.",
    traits: ["Monospace throughout the UI", "Semantic colour", "High density", "Explicit states"],
    techniques: ["font-variant-numeric: tabular-nums", "ANSI palette mapped to tokens", "1px borders and no radii"],
    caveats: ["Long reading in mono is tiring: reserve it for data", "Colour as the only signal fails accessibility"],
    keywords: ["terminal", "tui", "mono", "cli"],
  },
  material: {
    tagline: "Elevation, tonal colour and motion with intent.",
    description:
      "Google's system formalised elevation, tonal layers and purposeful motion. The current version (Material 3) uses dynamic colour and generous shapes; applied well, it is predictable and accessible by construction.",
    traits: ["Tonal layers instead of hard shadows", "Motion with defined durations", "Components with complete states", "Dynamic colour"],
    techniques: ["Elevation tokens", "Ripple as feedback", "Typography by role"],
    caveats: ["The look reveals its origin unless adapted to the brand", "Excessive shadow in dark mode"],
    keywords: ["material", "google", "elevation", "material 3"],
  },
  spatial: {
    tagline: "Depth, layers and physical light.",
    description:
      "Interfaces designed for space rather than a screen: floating panels, parallax, shadows consistent with one light source and materials that react to the environment. visionOS made this native; on the web it is an approximation with 3D and blur.",
    traits: ["Layers with real depth", "Consistent light", "Motion tied to the point of view", "Glass over content"],
    techniques: ["CSS 3D transforms with perspective", "React Three Fiber for true depth", "Multi-layer shadows"],
    caveats: ["Vestibular safety: motion must be switchable off", "High GPU cost on mobile"],
    keywords: ["spatial", "visionos", "depth", "3d"],
  },
  neumorphism: {
    tagline: "Dual shadows that extrude the surface.",
    description:
      "Elements that look carved out of the background through two opposing shadows. Visually distinctive but structurally fragile: the contrast between control and background is minimal by definition.",
    traits: ["Paired light and dark shadows", "Single background", "Soft shapes", "Subtle states"],
    techniques: ["box-shadow with two opposing offsets", "Large radii", "Very slight gradients"],
    caveats: ["Fails WCAG contrast in most implementations", "Focus states are almost invisible"],
    keywords: ["neumorphism", "shadows", "soft ui"],
  },
  claymorphism: {
    tagline: "Friendly shapes with plasticine volume.",
    description:
      "Very rounded corners and inset and outer shadows that give a clay-like volume. It works in playful products and onboarding; in dense tools it becomes tiring.",
    traits: ["Very large radii", "Light inset shadow", "Pastel colours", "Compatible illustrations"],
    techniques: ["Inner + outer box-shadow", "border-radius 24px+", "Soft gradients"],
    caveats: ["Low contrast by nature", "Scales poorly to tables"],
    keywords: ["clay", "friendly", "volume", "playful"],
  },
  editorial: {
    tagline: "A magazine grid, serifed, with visible rules.",
    description:
      "It inherits print logic: clear typographic hierarchy, columns, horizontal rules and a deliberate relationship between text and image. It stands apart immediately from generic SaaS interfaces and ages well.",
    traits: ["Display serif", "Columns with a controlled measure", "Rules and numbering", "Captioned images"],
    techniques: ["max-width in ch for reading measure", "font-optical-sizing", "Grid with asymmetric columns"],
    caveats: ["High content density demands curation", "Mobile needs a careful column reflow"],
    keywords: ["editorial", "magazine", "serif", "print"],
  },
  matrix: {
    tagline: "Phosphor green on black, glyph rain and terminal reading.",
    description:
      "The phosphor-screen language: near-black background, acid green, monospace and moving glyphs. It works when the interface has a reason to look like a running system; used as decoration, it makes any page unreadable.",
    traits: ["Phosphor green on black", "Monospace and character grid", "Digital rain and scanlines", "Explicit system states"],
    techniques: ["Canvas 2D with glyph columns", "Layered text-shadow for glow", "Character grid with fixed tracking"],
    caveats: ["Green on black fails contrast when the tone is too dark", "Rain costs CPU: pause off-screen and respect reduced motion", "It is a recognisable aesthetic; do not use it as a substitute for hierarchy"],
    keywords: ["matrix", "terminal", "green", "digital rain", "cyber"],
  },
  futurism: {
    tagline: "Depth, volumetric light and interfaces that feel like instruments.",
    description:
      "An art direction for technical products: layers with depth, light crossing the scene, legible data and restrained motion. On the web it is an approximation with gradients, shaders and 3D composition, not a native material.",
    traits: ["Layers with real depth", "Volumetric light and reflections", "Condensed type for data", "Slow, deliberate motion"],
    techniques: ["WebGL with capped DPR", "conic and radial gradients", "CSS variables for light and depth"],
    caveats: ["WebGL drains battery: offer a static alternative", "Do not place small text over light gradients", "Too much glow erases hierarchy"],
    keywords: ["futurism", "futuristic", "sci-fi", "3d", "hud"],
  },
  cyberpunk: {
    tagline: "Neon, glitch and controlled density.",
    description:
      "High contrast, saturated colour and signs of a broken system. The web version lives on condensed type, luminous borders, chromatic aberration and noise. It is easy to overdo: density has to be designed, not accumulated.",
    traits: ["Neon on dark surfaces", "Glitch and chromatic aberration", "Condensed typography", "System signage"],
    techniques: ["Offset RGB text-shadow", "clip-path glitch cuts", "Scanlines with a repeating gradient"],
    caveats: ["Flashing and glitch can cause discomfort: keep frequency low", "Neon is not a small-text colour", "The aesthetic does not justify hiding information"],
    keywords: ["cyberpunk", "neon", "glitch", "hacker"],
  },
  retro: {
    tagline: "Analogue warmth, grain and heavy type.",
    description:
      "A bridge between print and screen: warm palette, grain, simple geometry and large typography. It works for brands with personality and editorial content; dense dashboards need a calmer version.",
    traits: ["Warm, limited palette", "Grain and texture", "Heavy display type", "Simple geometric shapes"],
    techniques: ["SVG feTurbulence for grain", "Two-colour gradients", "Large display face with a short measure"],
    caveats: ["Animated grain costs CPU", "Yellow and orange contrast must be measured", "Texture does not replace a grid"],
    keywords: ["retro", "vintage", "grain", "analogue"],
  },
  premium: {
    tagline: "Restraint, space and detail where nobody is looking.",
    description:
      "It is not an effect: it is a discipline. Few colours, careful typography, generous space, almost invisible borders and short motion. What looks expensive is usually what was removed, not what was added.",
    traits: ["Neutral palette with one accent", "Clear type scale", "Space instead of dividers", "Short, precise motion"],
    techniques: ["Modular type scale", "Low-contrast 1px borders", "120–180ms transitions"],
    caveats: ["Space without hierarchy reads as emptiness", "Low-contrast greys are a real risk", "Do not confuse premium with paid fonts"],
    keywords: ["premium", "luxury", "minimal", "elegant"],
  },
  cinematic: {
    tagline: "Wide framing, colour grading and the rhythm of a shot.",
    description:
      "It brings cinema grammar to the screen: wide proportions, letterboxing, depth of field and graded colour. On the web it demands quality media and a plan for people who cannot load it.",
    traits: ["Wide ratio and letterbox", "Graded colour", "Depth of field", "Slow rhythm between sections"],
    techniques: ["Video with poster and metadata preload", "Overlay gradients", "Snap scroll and long durations"],
    caveats: ["Background video costs data and battery", "Captions and contrast must exist from the start", "Autoplay with sound is unacceptable"],
    keywords: ["cinema", "film", "letterbox", "colour", "video"],
  },
  holographic: {
    tagline: "Iridescent, changing colour with the angle.",
    description:
      "Surfaces that shift colour with light: metallic foil, holographic print and rainbow reflections. On the web it is an approximation with conic gradients, blend modes and 3D tilt; without restraint it becomes noise.",
    traits: ["Iridescent gradients", "Colour shift with tilt", "Metallic surfaces", "Sober typography for contrast"],
    techniques: ["conic-gradient with slow hue-rotate", "mix-blend-mode", "3D transform with perspective"],
    caveats: ["Text over iridescence loses contrast", "The effect is hard to reproduce in print", "Hue motion can be uncomfortable"],
    keywords: ["holographic", "iridescent", "metal", "foil"],
  },
  swiss: {
    tagline: "Grid, neutral type and deliberate asymmetry.",
    description:
      "The Swiss typographic tradition: visible grid, neutral sans-serif, left alignment and one strong accent. It is one of the easiest systems to make accessible and one of the hardest to give a personality.",
    traits: ["Modular grid", "Neutral sans-serif", "Intentional asymmetry", "One accent colour"],
    techniques: ["CSS grid with explicit columns", "Consistent type scale", "White space as structure"],
    caveats: ["The grid is no excuse for small text", "Neutral type demands strong content", "Do not imitate a poster without adapting the reading"],
    keywords: ["swiss", "grid", "typography", "international"],
  },
  y2k: {
    tagline: "Chrome, bubbles and the digital optimism of 2000.",
    description:
      "A transitional aesthetic: liquid metal, blue gradients, bubbles, pixels and interfaces that felt like the future. Today it works as a nostalgic reference and as a counterpoint to flat interfaces.",
    traits: ["Chrome and electric blue", "Beveled edges", "Bubbles and organic shapes", "Wide typography"],
    techniques: ["Layered metallic gradients", "Bevel with inset box-shadow", "Organic SVG shapes"],
    caveats: ["Bevels and gloss reduce legibility", "The palette saturates easily", "It is not a licence to use brand images"],
    keywords: ["y2k", "2000", "chrome", "bubble", "nostalgia"],
  },
  "pixel-art": {
    tagline: "Low resolution as a decision, not a limitation.",
    description:
      "Graphics drawn pixel by pixel, with a limited palette and dithering. In interfaces it lives on crisp icons, bitmap type and exact grids; outside games, it is best in small doses.",
    traits: ["Visible pixel grid", "Limited palette", "Dithering", "Bitmap typography"],
    techniques: ["image-rendering: pixelated", "SVG with shape-rendering: crispEdges", "Integer scaling without interpolation"],
    caveats: ["Scaling without integer multiples distorts", "Bitmap text is hard to read at small sizes", "Do not use game images without a licence"],
    keywords: ["pixel", "8-bit", "sprite", "bitmap", "game"],
  },
  apple: {
    tagline: "Clarity, materials and hierarchy that disappears.",
    description:
      "A product reference, not an official design system: system typography, generous space, translucent materials and purposeful motion. Apple does not license its visual identity; what can be learned are principles, not copied screens.",
    traits: ["System typography", "Space and optical alignment", "Translucent materials", "Purposeful motion"],
    techniques: ["-apple-system and font-optical-sizing", "backdrop-filter with an opaque fallback", "Springs instead of linear easing"],
    caveats: ["It is not a licensed design system; do not copy assets", "Translucent materials need tested contrast", "Minimalism does not compensate for missing content"],
    keywords: ["apple", "ios", "macos", "clarity", "system"],
  },
};

export function styleForLocale(style: VisualStyle, locale: Locale): VisualStyle {
  if (locale === "pt") return style;
  const copy = STYLE_COPY_EN[style.id];
  if (!copy) return style;
  return { ...style, ...copy };
}
