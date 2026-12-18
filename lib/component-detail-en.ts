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
  "motion-spring": {
    technique: "CSS transition with a spring cubic-bezier; click toggles the state and the label shows the scale.",
    a11y: "The button keeps a visible focus ring and the state is announced with aria-pressed.",
    usage: "Tactile feedback on buttons and selectable cards.",
  },
  "motion-gesture": {
    technique: "Pointer events with capture, a travel limit and a spring snap back; works with mouse and touch.",
    a11y: "Dragging is optional; the same content stays readable without interaction.",
    usage: "Draggable cards, reorderable lists and sliding sheets.",
  },
  "figma-frame": {
    technique: "A box with pseudo corner handles and a size label; clicking toggles selection.",
    a11y: "Handles are decorative; real selection uses a button with aria-pressed.",
    usage: "Documenting visual editors and layout systems.",
  },
  "figma-variables": {
    technique: "Token list in local state; each swatch is a button with a name and hex value.",
    a11y: "Each swatch has an accessible name with the token and value; text contrast does not depend on colour.",
    usage: "Documenting design tokens and themes.",
  },
  "framer-scroll": {
    technique: "Progress 0–100 mapped to rotateX and translateY with a short transition.",
    a11y: "The control is a named range input; the transform is decorative.",
    usage: "Sections with light parallax and content entry.",
  },
  "framer-stack": {
    technique: "Breakpoint buttons change grid-template-columns and width with a transition.",
    a11y: "Buttons use aria-pressed and DOM order is preserved at every size.",
    usage: "Responsive layout and stack demonstrations.",
  },
  "penpot-grid": {
    technique: "A range from 2 to 12 columns changes grid-template-columns; columns are decorative.",
    a11y: "The range has a name; the grid is not the only way to understand the structure.",
    usage: "Explaining layout grids and vertical rhythm.",
  },
  "penpot-tokens": {
    technique: "Three swatches and a mode button; values are fixed and visible.",
    a11y: "The button states the current mode and swatches have borders so colour is not the only cue.",
    usage: "Introducing themes and tokens to design teams.",
  },
  "blender-viewport": {
    technique: "CSS 3D with six faces and pointer-event rotation; no WebGL.",
    a11y: "Rotation is optional; the cube is decorative and carries no essential information.",
    usage: "Explaining 3D navigation and cameras.",
  },
  "blender-modifier": {
    technique: "A range from 1 to 8 changes the element count and height with a transition.",
    a11y: "The range has a name and the element count is shown as text.",
    usage: "Teaching modifiers and procedural repetition.",
  },
  "spline-scene": {
    technique: "Coordinates relative to the container mapped to rotateX/rotateY with a short transition.",
    a11y: "The effect is decorative and turns off under prefers-reduced-motion.",
    usage: "Covers and cards with a light 3D scene.",
  },
  "spline-event": {
    technique: "A button with aria-pressed toggles colour, rotation and scale with a spring.",
    a11y: "The state is announced with aria-pressed and the text changes from ON to OFF.",
    usage: "Simple interactions on 3D scenes and icons.",
  },
  "rive-state": {
    technique: "A button with aria-pressed toggles scale and colour of an indicator with a spring.",
    a11y: "The current state appears as text and in aria-pressed, not only by colour.",
    usage: "Animated buttons and state indicators.",
  },
  "rive-timeline": {
    technique: "A range from 0 to 100 controls the width of a fill with a linear transition.",
    a11y: "The range has a name and the percentage value is shown as text.",
    usage: "Explaining frame-by-frame animation and keyframes.",
  },
  "gsap-timeline": {
    technique: "A range from 0 to 100 activates each step by threshold; short transitions per step.",
    a11y: "Each step is readable text; colour is not the only progress cue.",
    usage: "Entry sequences and chained animations.",
  },
  "gsap-scroll": {
    technique: "A container with internal scroll; onScroll computes the percentage and updates the text.",
    a11y: "Scrolling is native and progress is shown as text, not only through motion.",
    usage: "Narratives with pinned sections and progress.",
  },
  "three-material": {
    technique: "Radial gradient and saturation filter controlled by a roughness range.",
    a11y: "The control has a name; the sphere is decorative and the value is shown as text.",
    usage: "Introducing materials, roughness and gloss.",
  },
  "three-light": {
    technique: "A range from 0 to 100 moves the centre of the radial gradient that simulates the light.",
    a11y: "The range has a name and the angle is shown as text.",
    usage: "Explaining lighting and shading.",
  },
  "babylon-scene": {
    technique: "A CSS 3D rotation animation with a pause button; the state is visible in the text.",
    a11y: "The button says pause or continue; the animation turns off under reduced motion.",
    usage: "Introducing 3D engines and render loops.",
  },
  "babylon-physics": {
    technique: "Local state adds spheres up to five; each enters with a drop animation.",
    a11y: "The button has a name and the sphere counter is shown as text.",
    usage: "Explaining gravity and collisions in 3D engines.",
  },
  "uiverse-switch": {
    technique: "A visually hidden native input, a clickable label and an indicator transition.",
    a11y: "Uses a real checkbox, so it works with keyboard and screen readers.",
    usage: "Preferences and binary options.",
  },
  "uiverse-loader": {
    technique: "A partially coloured border in rotation; a range changes the animation duration.",
    a11y: "The loader is decorative; the loading state must be announced as text.",
    usage: "Short loading states.",
  },
  "21st-pricing": {
    technique: "Local state toggles the value and caption; the button states the current period.",
    a11y: "The button has a name and the current period appears as text.",
    usage: "Pricing pages and plan comparison.",
  },
  "21st-testimonial": {
    technique: "Local index state and a next button; the quote and name change together.",
    a11y: "The button has a name; the quote is plain text and does not auto-advance.",
    usage: "Social proof on product pages.",
  },
  "codrops-reveal": {
    technique: "A range from 0 to 100 changes the clip-path inset; the background stays visible.",
    a11y: "The range has a name and the percentage is shown as text.",
    usage: "Image reveals and before/after comparisons.",
  },
  "codrops-scramble": {
    technique: "A short interval swaps characters for glyphs and resolves them one by one; cleared at the end.",
    a11y: "The final text is readable and the button allows a replay without automatic motion.",
    usage: "Short titles and text transitions.",
  },
  "tw-hero": {
    technique: "A column container with typographic hierarchy and an action button; no external images.",
    a11y: "Hierarchy uses a single h1 on the page and the button is a real interactive element.",
    usage: "Product pages and landing pages.",
  },
  "tw-shell": {
    technique: "A button toggles the sidebar column with a grid transition.",
    a11y: "The button states open or close and focus stays visible.",
    usage: "Dashboard and internal application layouts.",
  },
  "hyperui-cta": {
    technique: "Local state changes the button label; no request is sent.",
    a11y: "The button has a name and the confirmation is announced as text.",
    usage: "Page endings and calls to action.",
  },
  "hyperui-newsletter": {
    technique: "Required email input, submit with preventDefault and a message stating that nothing was sent.",
    a11y: "The field has an accessible label and the native browser error is kept.",
    usage: "Email capture with browser validation.",
  },
  "shadcn-dialog-pattern": {
    technique: "Local state opens an overlay panel with role=dialog and a close button.",
    a11y: "The dialog has an accessible name and closes by button; focus must be managed in the real component.",
    usage: "Confirmations and forms in an overlay.",
  },
  "shadcn-select-field": {
    technique: "A styled select element with controlled state; the value appears in the caption.",
    a11y: "Uses a native select, so it works with keyboard and screen readers.",
    usage: "Choosing one option from a few.",
  },
  "shadcn-progress-bar": {
    technique: "A range controls the fill width; aria-valuenow reflects the value.",
    a11y: "Progress has role=progressbar and an updated accessible value.",
    usage: "Task progress and loading states.",
  },
  "shadcn-alert-box": {
    technique: "Local state shows or hides the alert with role=status; the button restores it.",
    a11y: "The alert uses role=status and the close button has an accessible name.",
    usage: "Status messages and confirmations.",
  },
};
