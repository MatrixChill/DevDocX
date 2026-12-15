/**
 * English editorial copy for the component detail page.
 *
 * The Portuguese source stays in `lib/components.ts`. A missing id here is a
 * gap, not a reason to render Portuguese on the English page: the coverage test
 * asserts one entry per component.
 */
export type ComponentDetailEn = {
  technique: string;
  a11y: string;
  usage: string;
};

export const COMPONENT_DETAIL_EN: Record<string, ComponentDetailEn> = {
  "aurora-text": {
    technique: "background-clip: text with an animated gradient; motion is off under prefers-reduced-motion.",
    a11y: "The text stays selectable; never use it as the only state indicator.",
    usage: "One accent headline, not body copy.",
  },
  "animated-beam": {
    technique: "SVG path with a moving gradient and a mask; endpoints are measured with refs.",
    a11y: "The beam is decorative: the text beside it explains the relationship.",
    usage: "Show a real integration between two named tools.",
  },
  "animated-grid": {
    technique: "Animated SVG pattern with a radial mask and per-cell opacity.",
    a11y: "Keep contrast: the grid stays below 8% opacity under text.",
    usage: "A background behind a hero, never behind dense text.",
  },
  "bento-grid": {
    technique: "grid-template-areas with spans per breakpoint and a planned reading order.",
    a11y: "On mobile, DOM order must match the visual order.",
    usage: "Features with different weights in one block.",
  },
  "border-beam": {
    technique: "Pseudo-element with an animated conic gradient and a border mask.",
    a11y: "It is not a focus state; real focus still needs an outline.",
    usage: "One highlighted card per view.",
  },
  dock: {
    technique: "Scale calculated from pointer distance in rAF; no animation on touch.",
    a11y: "Every icon needs an accessible name; magnification must not clip the target.",
    usage: "A short set of primary destinations.",
  },
  "flickering-grid": {
    technique: "Canvas 2D grid with random alpha; paused off screen.",
    a11y: "Off under prefers-reduced-motion; no information travels by flicker.",
    usage: "A quiet background behind a single message.",
  },
  globe: {
    technique: "WebGL with a capped DPR; a static fallback when the context fails.",
    a11y: "Decorative: give a text description of what it represents.",
    usage: "A global network or location story.",
  },
  marquee: {
    technique: "Content duplication and a linear translateX; pause on hover and reduced motion.",
    a11y: "Avoid perpetual motion when the content must be read; always allow pause.",
    usage: "Logos or tags, not paragraphs.",
  },
  "number-ticker": {
    technique: "IntersectionObserver plus rAF easing; the final value is in the HTML.",
    a11y: "The final value must be available without animation and to screen readers.",
    usage: "A real statistic with a stated source.",
  },
  "orbit-circles": {
    technique: "CSS transforms with duration and delay per index; no per-frame JavaScript.",
    a11y: "Decorative orbit: the same items must exist in an accessible list.",
    usage: "Tools around a central product.",
  },
  particles: {
    technique: "Canvas 2D, distance cutoff, pause off screen and a capped DPR.",
    a11y: "Decorative motion: off under reduced motion; keep text above it.",
    usage: "A background for a short hero.",
  },
  "shimmer-button": {
    technique: "Animated gradient on a pseudo-element; explicit hover and focus states.",
    a11y: "The highlight does not replace focus; label contrast stays.",
    usage: "The single primary action in a view.",
  },
  "shiny-text": {
    technique: "background-clip: text and a gradient driven by animation-play-state.",
    a11y: "The text stays legible when the animation is stopped.",
    usage: "A short label or badge.",
  },
  spotlight: {
    technique: "Radial gradient positioned with CSS variables.",
    a11y: "Do not place small text in the brightest area without checking contrast.",
    usage: "A hero background, below the content layer.",
  },
  "text-reveal": {
    technique: "IntersectionObserver with per-word opacity; the final content needs no JavaScript.",
    a11y: "The full text is in the DOM; screen readers do not depend on scroll.",
    usage: "A manifesto or a single editorial line.",
  },
  "typing-animation": {
    technique: "Per-character interval with cleanup; the final text is in aria-label.",
    a11y: "Give assistive technology the full text and allow it to stop.",
    usage: "A command or terminal line.",
  },
  "magic-card": {
    technique: "CSS variables updated on pointermove; masked gradient.",
    a11y: "The highlight is progressive; content keeps contrast at rest.",
    usage: "A feature card with one call to action.",
  },
  "blur-fade": {
    technique: "IntersectionObserver plus filter and transform transitions.",
    a11y: "Content is visible without animation; nothing important appears only at the end.",
    usage: "Sections entering once on scroll.",
  },
  "split-text": {
    technique: "Grapheme split with a per-index transition; aria-label keeps the original text.",
    a11y: "Never hide the text: aria-label on the container and real text in the DOM.",
    usage: "A short headline with a staged entrance.",
  },
  "blur-text": {
    technique: "filter: blur() per word with stagger and layout clipping.",
    a11y: "Without animation the text appears sharp; do not blur small text.",
    usage: "A pull quote or section opener.",
  },
  "decrypted-text": {
    technique: "Substitution interval with random glyphs and a stop at the final text.",
    a11y: "Offer the final text immediately to screen readers.",
    usage: "A terminal or security-themed label.",
  },
  "gradient-text": {
    technique: "background-clip: text with an animated gradient and colours from variables.",
    a11y: "Contrast is calculated against the real background, not the gradient average.",
    usage: "A brand word inside a larger heading.",
  },
  "count-up": {
    technique: "rAF with easing; the final value is deterministic.",
    a11y: "Final value in the HTML; aria-live off so it is not announced repeatedly.",
    usage: "Metrics with a real source.",
  },
  "variable-proximity": {
    technique: "font-variation-settings per letter, calculated in rAF.",
    a11y: "Do not use on long text; keep a minimum size and contrast.",
    usage: "A short display word in a variable font.",
  },
  "animated-content": {
    technique: "IntersectionObserver with configurable distance and direction.",
    a11y: "Once visible, it stays visible; no layout jumps.",
    usage: "A wrapper for cards entering a section.",
  },
  "blob-cursor": {
    technique: "Blobs with a gooey filter and a spring; off on touch.",
    a11y: "The native cursor stays visible; nothing depends on the effect.",
    usage: "A playful portfolio, not a form.",
  },
  "click-spark": {
    technique: "Canvas overlay with particles and decay; removed after the click.",
    a11y: "Purely decorative; respect reduced motion.",
    usage: "A single playful action.",
  },
  "electric-border": {
    technique: "SVG with animated displacement plus glow; moderate GPU cost.",
    a11y: "Decorative; provide a static border when motion is reduced.",
    usage: "One high-energy call to action.",
  },
  magnet: {
    technique: "Translate by distance with a spring; a limited attraction area.",
    a11y: "The target never moves outside the pointer's reach.",
    usage: "A primary button or a single icon.",
  },
  "pixel-trail": {
    technique: "Cell grid with a gradient and a gooey blur.",
    a11y: "Do not cover controls; off on touch and reduced motion.",
    usage: "A hero area with no controls underneath.",
  },
  "ripple-distortion": {
    technique: "WebGL shader with a displacement buffer and a capped DPR.",
    a11y: "Provide the undistorted image when WebGL is unavailable.",
    usage: "A media-led hero.",
  },
  "scroll-expand": {
    technique: "Scroll-driven transforms with sticky positioning and reserved height.",
    a11y: "Reserve space to avoid CLS; motion can be turned off.",
    usage: "One strong image or video.",
  },
  "logo-loop": {
    technique: "Duplicated content with translateX and edge masks.",
    a11y: "Logos need accessible names; pause on hover and keyboard focus.",
    usage: "Customer or tool logos.",
  },
  "image-trail": {
    technique: "Element pool with positions and rotation per index.",
    a11y: "Decorative; never the only way to see the images.",
    usage: "A gallery hint, not the gallery itself.",
  },
  noise: {
    technique: "SVG feTurbulence overlay with mix-blend-mode.",
    a11y: "Static grain or off under reduced motion; do not reduce contrast.",
    usage: "A texture over a photographic surface.",
  },
  "background-beams": {
    technique: "SVG paths with animated gradients and a mask.",
    a11y: "Decorative background: content carries its own contrast.",
    usage: "A hero behind one headline.",
  },
  "card-spotlight": {
    technique: "Radial gradient with CSS variables and a border mask.",
    a11y: "Contrast holds; keyboard focus stays visible.",
    usage: "A pricing or feature card.",
  },
  "3d-card": {
    technique: "perspective plus rotateX/Y from the pointer; translateZ per layer.",
    a11y: "Provide a state without tilt and respect reduced motion.",
    usage: "A product card with layered content.",
  },
  "moving-border": {
    technique: "SVG rect with an animated stroke-dashoffset and blur.",
    a11y: "Motion is not the only action cue; focus is explicit.",
    usage: "A primary button in a dark interface.",
  },
  "text-generate-effect": {
    technique: "Per-word stagger with filter blur and opacity.",
    a11y: "All text is in the DOM; do not block reading until the end.",
    usage: "An AI or streaming answer.",
  },
  "flip-words": {
    technique: "Index state with a vertical layout animation and optional aria-live.",
    a11y: "Announce the current word deliberately; no rapid changes.",
    usage: "A rotating adjective in a headline.",
  },
  "container-scroll": {
    technique: "Scroll progress mapped to rotateX and scale with sticky positioning.",
    a11y: "Large motion: offer a static version and avoid it on small screens.",
    usage: "A device or product mockup.",
  },
  "tracing-beam": {
    technique: "Scroll progress with a gradient and a position relative to the container.",
    a11y: "Decorative; the heading structure provides orientation.",
    usage: "A long article or changelog.",
  },
  "wobble-card": {
    technique: "3D transform with a spring and a limited angle.",
    a11y: "Small tilt only; content is never clipped.",
    usage: "A testimonial or a single feature.",
  },
  compare: {
    technique: "Two stacked layers and a clip-path controlled by a range input.",
    a11y: "Works with the keyboard through the range; label both sides.",
    usage: "Before/after on a real edit.",
  },
  lens: {
    technique: "Two aligned images with scale and a circular clip.",
    a11y: "The original image stays accessible without the lens.",
    usage: "Detail inspection on a product shot.",
  },
  "floating-dock": {
    technique: "Scale by distance and a spring; fixed position with safe-area padding.",
    a11y: "Targets at least 44 px with accessible names; never covers essential content.",
    usage: "A short primary navigation.",
  },
  timeline: {
    technique: "Grid with a continuous line and sticky markers.",
    a11y: "Semantic list order; dates are text, not only position.",
    usage: "Release history or a process.",
  },
  "3d-globe": {
    technique: "Three.js with a spherical geometry and lines; paused off screen.",
    a11y: "A text alternative with the list of locations.",
    usage: "A network or coverage story.",
  },
  "fluid-orb": {
    technique: "Blobs with an SVG filter and gradients; animation can pause.",
    a11y: "Decorative; measure text contrast over the orb.",
    usage: "An AI or ambient background.",
  },
  "matrix-orb": {
    technique: "Canvas 2D with points and glyphs; states come from props.",
    a11y: "Every state has a text label, not only colour or speed.",
    usage: "A system status indicator.",
  },
  "gravity-letters": {
    technique: "Per-letter spring with limits; the final text is stable.",
    a11y: "Full text present and selectable; reduced motion removes the fall.",
    usage: "A short logo or title.",
  },
  "bounce-sidebar": {
    technique: "Layout animation with a spring; the active item is marked by aria-current.",
    a11y: "The indicator does not replace aria-current or visible focus.",
    usage: "A documentation sidebar.",
  },
  "scroll-progress": {
    technique: "Passive scroll listener with a transform; the menu manages focus.",
    a11y: "A button with an accessible name; never hijack the scroll.",
    usage: "A long page with a few sections.",
  },
  "otp-input": {
    technique: "Individual inputs with keyboard and paste handling.",
    a11y: "one-time-code autocomplete, a group label and announced errors.",
    usage: "A six-digit verification code.",
  },
  "rare-toast": {
    technique: "Queued state with pausable timers; role=status.",
    a11y: "Not for critical errors; dismissible and paused on hover.",
    usage: "A short confirmation.",
  },
  "ai-prompt-box": {
    technique: "Auto-sizing textarea plus an accessible model menu.",
    a11y: "Documented send shortcut and a path without a mouse.",
    usage: "A prompt composer for an assistant.",
  },
  "streaming-response": {
    technique: "Text stream with a cursor and a completion state.",
    a11y: "aria-live=polite with a stop control; do not announce every token.",
    usage: "A generated answer.",
  },
  "codrops-ghost-trails": {
    technique: "GSAP ScrollTrigger with staggered copies and opacity.",
    a11y: "Strong motion: limit duration and turn it off under reduced motion.",
    usage: "An editorial intro.",
  },
  "codrops-page-transitions": {
    technique: "GSAP plus the router with timelines and scroll cleanup.",
    a11y: "Respect focus and navigation announcements; keep transitions short.",
    usage: "Moving between major sections.",
  },
  "codrops-scroll-layout": {
    technique: "ScrollTrigger with flipped positions and reserved heights.",
    a11y: "Avoid layout jumps; images need alt text and dimensions.",
    usage: "A project gallery.",
  },
  command: {
    technique: "cmdk with text filtering, arrow navigation and managed focus.",
    a11y: "Opens by shortcut and by button; focus returns to the trigger on close.",
    usage: "Global navigation and actions.",
  },
  "data-table": {
    technique: "Headless table plus styled components; no hidden logic.",
    a11y: "Scoped headers, announced sorting and keyboard navigation.",
    usage: "Dense records with sorting and filters.",
  },
  sonner: {
    technique: "Toast queue with pause and swipe; an aria-live region.",
    a11y: "Short, dismissible messages; never essential information.",
    usage: "Save confirmations and background results.",
  },
  skeleton: {
    technique: "Block with an opacity animation; aria-hidden on the placeholder.",
    a11y: "Announce loading in text and avoid an infinite pulse.",
    usage: "The first paint of a data list.",
  },
  accordion: {
    technique: "Radix Accordion with aria-expanded and a height animation.",
    a11y: "Real headings and full keyboard support; never hide essential content.",
    usage: "FAQs and dense settings.",
  },
  tabs: {
    technique: "Radix Tabs with a roving tabindex and aria-controls.",
    a11y: "Arrow keys move between tabs; panel association and visible focus.",
    usage: "Related views of the same data.",
  },
  "liquid-button": {
    technique:
      "Translucent layer with backdrop-filter, a gradient rim and CSS variables updated on pointermove; state controlled by React.",
    a11y:
      "The label changes to “saving” and “saved”; the state is announced by aria-live and the disabled button takes no clicks.",
    usage: "One primary action that earns the material, not a whole toolbar.",
  },
  tooltip: {
    technique:
      "aria-describedby plus role=tooltip; visibility from :hover and :focus-visible, with a short delay and no per-frame JavaScript.",
    a11y:
      "The trigger is a real button with an accessible name; the tooltip text is in the DOM and announced through describedby.",
    usage: "Icon-only controls whose meaning is not obvious.",
  },
  "search-field": {
    technique:
      "Controlled state, normalised substring filter and an announced count; no debounce because the list is local.",
    a11y:
      "The empty result explains what to do; the count uses aria-live and the clear button has an accessible name.",
    usage: "Local lists where results must appear immediately.",
  },
  carousel: {
    technique:
      "translateX by index, a short transition and arrow keys on the container; inactive slides leave the accessibility tree.",
    a11y:
      "Arrows are named buttons; left/right keys work and the current index is announced.",
    usage: "A few items of equal weight, not a long gallery.",
  },
  "validated-form": {
    technique:
      "Validation on submit, aria-invalid, aria-describedby and role=alert; no network request is made.",
    a11y:
      "The error has its own id and is announced; success states that nothing was sent.",
    usage: "Short forms where the error must appear before sending.",
  },
  "chat-composer": {
    technique:
      "Message list in local state, a textarea with Enter/Shift+Enter and a three-dot indicator; the demo reply is fixed.",
    a11y:
      "History is a list; sending has a name and a documented shortcut, and the false reply identifies itself as a demo.",
    usage: "Input for an assistant or an AI product demo.",
  },
};
