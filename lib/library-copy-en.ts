/**
 * English editorial copy for the universal library.
 *
 * The Portuguese description stays the source of truth in `lib/components.ts`
 * and `lib/effect-atlas.ts`. This file is the only place where the English
 * version lives, so a missing translation is a type error at build time and a
 * test failure, never a silent fallback presented as English.
 *
 * Brand names, package names and technical terms are not translated.
 */
import type { ComponentDemo } from "@/lib/components";

type EnglishCopy = {
  description: string;
  /** Short phrase used to explain where the technique fits. */
  usage: string;
};

/** Set licences that exist only in Portuguese in the data, rendered in English. */
export const LIBRARY_LICENSE_EN: Record<string, string> = {
  "gratuita com restrições": "free with restrictions",
  "Sites proprietários; referência apenas": "proprietary sites; reference only",
};

export const COMPONENT_COPY_EN: Record<string, EnglishCopy> = {
  "aurora-text": {
    description: "An animated gradient inside the text, with a highlight that travels across the letters.",
    usage: "a headline that needs colour movement without an extra canvas or video file",
  },
  "animated-beam": {
    description: "A beam that travels between two points, useful for showing real integrations.",
    usage: "an integration or data-flow diagram where the connection itself is the message",
  },
  "animated-grid": {
    description: "An SVG grid background with cells that light up and fade away.",
    usage: "a technical hero that needs texture behind the copy instead of a flat surface",
  },
  "bento-grid": {
    description: "A modular grid with cells of different sizes, each carrying one argument.",
    usage: "a feature overview where one idea deserves more space than the others",
  },
  "border-beam": {
    description: "A light beam runs along the border of a card without changing its content.",
    usage: "a card that should draw the eye while staying still and readable",
  },
  dock: {
    description: "An icon bar that magnifies in proportion to the pointer's distance.",
    usage: "compact navigation where a small target still needs to feel generous",
  },
  "flickering-grid": {
    description: "A grid of dots with a slow flicker, drawn on canvas.",
    usage: "a calm animated background behind a product or documentation section",
  },
  globe: {
    description: "An interactive globe that rotates and responds to dragging.",
    usage: "a global audience, network or coverage story that benefits from a spatial map",
  },
  marquee: {
    description: "An endless strip of content that pauses when the pointer rests on it.",
    usage: "logos, tags or a short list that would otherwise take several rows",
  },
  "number-ticker": {
    description: "A counter that rises to the real value when it enters the viewport.",
    usage: "a metric that should feel measured, with the final number still in the HTML",
  },
  "orbit-circles": {
    description: "Icons orbiting a centre, with configurable radii.",
    usage: "a stack or ecosystem diagram where the centre is the product",
  },
  particles: {
    description: "A particle field with links between points that are close together.",
    usage: "a background for a technical or scientific subject",
  },
  "shimmer-button": {
    description: "A button with a highlight that crosses its surface at intervals.",
    usage: "one primary action per screen, never a whole row of them",
  },
  "shiny-text": {
    description: "A band of light that moves across the text, like polished metal.",
    usage: "a single word or label that should read as a material, not a colour",
  },
  spotlight: {
    description: "A radial light that illuminates one area of the background.",
    usage: "a hero where a single element should receive the light",
  },
  "text-reveal": {
    description: "Text revealed word by word as you scroll into it.",
    usage: "a paragraph that introduces a section, not body copy people need to skim",
  },
  "typing-animation": {
    description: "A typewriter effect with an optional caret.",
    usage: "a command, terminal or short phrase that benefits from being written out",
  },
  "magic-card": {
    description: "A card with a radial glow that follows the pointer and a lit border.",
    usage: "a grid of features or plans where hover should reveal attention",
  },
  "blur-fade": {
    description: "Content entering with a short blur and offset.",
    usage: "sections that should arrive after the first paint without a long delay",
  },
  "split-text": {
    description: "Splits text into characters or words for a staggered entrance.",
    usage: "a display headline where the timing of each letter matters",
  },
  "blur-text": {
    description: "Text resolves from blurred to sharp, word by word.",
    usage: "a quote or statement that should feel discovered rather than pasted",
  },
  "decrypted-text": {
    description: "Random glyphs that resolve into the real text, terminal style.",
    usage: "a technical or security-flavoured headline with a short reveal",
  },
  "gradient-text": {
    description: "A living gradient inside the text: sweep, mesh or conical fan.",
    usage: "a brand word or metric that needs depth without an image",
  },
  "count-up": {
    description: "An animated number with formatting, decimals and separators.",
    usage: "statistics that should read as data rather than decoration",
  },
  "variable-proximity": {
    description: "Each letter changes weight or axis according to the pointer's distance.",
    usage: "a variable font headline where the interaction is the demonstration",
  },
  "animated-content": {
    description: "A scroll entrance wrapper with slide, blur, tilt or wipe.",
    usage: "a reusable entrance for cards and sections across a marketing page",
  },
  "blob-cursor": {
    description: "A liquid-metal cursor that stretches and splashes on click.",
    usage: "an experimental portfolio or launch page with a custom pointer",
  },
  "click-spark": {
    description: "Sparks at the click point, in several shapes.",
    usage: "a playful confirmation on a canvas or creative tool",
  },
  "electric-border": {
    description: "An electric current that runs along the border and reacts to the cursor.",
    usage: "a highlighted plan or call to action that should feel energised",
  },
  magnet: {
    description: "An element pulled toward the cursor that springs back into place.",
    usage: "a single button or icon that should feel physically present",
  },
  "pixel-trail": {
    description: "Pixels that merge into a fluid trail behind the cursor.",
    usage: "a creative background or hero where the pointer leaves a mark",
  },
  "ripple-distortion": {
    description: "Water ripples that distort the image under the pointer.",
    usage: "a product image or artwork that rewards exploration",
  },
  "scroll-expand": {
    description: "A media frame that grows to fill the screen as you scroll.",
    usage: "a case study or launch page with one strong image or video",
  },
  "logo-loop": {
    description: "A logo marquee with continuous repetition and pause.",
    usage: "customer or technology logos in a limited horizontal strip",
  },
  "image-trail": {
    description: "Images that appear and fade as they follow the cursor.",
    usage: "a portfolio index that previews work without opening each case",
  },
  noise: {
    description: "Film grain over images or whole pages.",
    usage: "a photographic or editorial surface that feels less synthetic",
  },
  "background-beams": {
    description: "Curved beams of light rising through the hero background.",
    usage: "a dark hero that needs movement without a video",
  },
  "card-spotlight": {
    description: "A card whose border and surface react to the pointer's position.",
    usage: "a premium plan or feature card in a dark interface",
  },
  "3d-card": {
    description: "A card that tilts in 3D with layers at different depths.",
    usage: "a product or collectible that should feel like an object",
  },
  "moving-border": {
    description: "A border with a gradient that moves continuously around the button.",
    usage: "a primary action that must stand out among flat buttons",
  },
  "text-generate-effect": {
    description: "Words that appear with blur in sequence, like an answer forming.",
    usage: "an AI or streaming interface where the text is the event",
  },
  "flip-words": {
    description: "Switches words with a vertical flip transition.",
    usage: "a headline that alternates benefits or audiences",
  },
  "container-scroll": {
    description: "A device tilts and straightens as the scroll advances.",
    usage: "a product demo where the screen is the hero",
  },
  "tracing-beam": {
    description: "A vertical line that follows the reading progress of a long article.",
    usage: "documentation or a long-form case study with clear headings",
  },
  "wobble-card": {
    description: "A card that wobbles slightly with the pointer.",
    usage: "a playful feature tile in a dense grid",
  },
  compare: {
    description: "A before/after comparison with a draggable divider.",
    usage: "a design or image change where the difference must be seen",
  },
  lens: {
    description: "A lens that magnifies an area of the image under the cursor.",
    usage: "a detailed screenshot or artwork with small features",
  },
  "floating-dock": {
    description: "A floating dock with icons that magnify near the cursor.",
    usage: "app-level navigation that stays within reach on a large screen",
  },
  timeline: {
    description: "A timeline with milestones, dates and expandable content.",
    usage: "a release history, process or project story",
  },
  "3d-globe": {
    description: "A 3D globe with points and arcs between locations.",
    usage: "a network, logistics or community map with real places",
  },
  "fluid-orb": {
    description: "A liquid orb that breathes and reacts to the pointer's proximity.",
    usage: "an AI or ambient product hero with a single living object",
  },
  "matrix-orb": {
    description: "A sphere of characters with activity states.",
    usage: "a status or agent indicator in a technical product",
  },
  "gravity-letters": {
    description: "Letters that fall and settle with physics on entrance.",
    usage: "a short display word in a game or experimental interface",
  },
  "bounce-sidebar": {
    description: "Vertical navigation with an active indicator that springs between items.",
    usage: "a dashboard sidebar with a small number of sections",
  },
  "scroll-progress": {
    description: "A progress pill that expands into a section menu.",
    usage: "a long page where orientation matters more than a percentage",
  },
  "otp-input": {
    description: "A six-digit code field with automatic navigation.",
    usage: "two-factor authentication and device pairing",
  },
  "rare-toast": {
    description: "A compact notification with an elastic entrance and an action.",
    usage: "saving, copying or a reversible action confirmation",
  },
  "ai-prompt-box": {
    description: "A prompt field with attachments, model choice and sending states.",
    usage: "an AI assistant composer with more than one input mode",
  },
  "streaming-response": {
    description: "A response that grows in real time with a generation indicator.",
    usage: "an assistant answer where waiting must be visible",
  },
  "codrops-ghost-trails": {
    description: "Ghost trails in typography driven by scroll.",
    usage: "an editorial story or portfolio with a strong typographic sequence",
  },
  "codrops-page-transitions": {
    description: "Route transitions with parallel layers and arriving content.",
    usage: "a multi-page site where navigation itself is part of the identity",
  },
  "codrops-scroll-layout": {
    description: "An image grid that changes composition as you scroll.",
    usage: "a gallery or case study with images of different formats",
  },
  command: {
    description: "A command palette with search, groups and shortcuts.",
    usage: "power-user navigation in a tool with many destinations",
  },
  "data-table": {
    description: "A sortable, filterable, paginated table with TanStack Table.",
    usage: "operational data that people need to scan and compare",
  },
  sonner: {
    description: "Stacked notifications with actions and configurable duration.",
    usage: "background results that should not interrupt the current task",
  },
  skeleton: {
    description: "A placeholder with a soft pulse during loading.",
    usage: "content that is known to be coming and has a stable shape",
  },
  accordion: {
    description: "Expandable sections with one or several items open.",
    usage: "FAQs, settings groups and dense documentation",
  },
  tabs: {
    description: "Alternating panels with an animated indicator.",
    usage: "views of the same object that should not reload the page",
  },
  "liquid-button": {
    description: "A glass button with a highlight that follows the pointer and real states for sending, done and disabled.",
    usage: "one primary action that benefits from a material, not a whole toolbar",
  },
  tooltip: {
    description: "A short label that appears on hover or keyboard focus and can be pinned on touch.",
    usage: "icon-only controls whose meaning is not obvious",
  },
  "search-field": {
    description: "A search field that filters a list as you type, with clear and empty states.",
    usage: "a local list or gallery where results must appear immediately",
  },
  carousel: {
    description: "A slide sequence with arrows, dots and keyboard navigation.",
    usage: "a small set of equal-weight items, not a long gallery",
  },
  "validated-form": {
    description: "A form validated in the browser, with the error tied to the field and a local confirmation.",
    usage: "short forms where the visitor must see the mistake before submitting",
  },
  "chat-composer": {
    description: "A compact chat interface with local history, Enter to send and a reply indicator.",
    usage: "an assistant entry point or an AI product demo",
  },
  "motion-spring": {
    description: "A button with a spring transition on press, with controlled overshoot.",
    usage: "tactile feedback on buttons and selectable cards",
  },
  "motion-gesture": {
    description: "A draggable element that springs back to its origin when released.",
    usage: "draggable cards, reorderable lists and sliding sheets",
  },
  "figma-frame": {
    description: "A frame with selection handles and a size label, as in a design editor.",
    usage: "documenting visual editors and layout systems",
  },
  "figma-variables": {
    description: "Token swatches with visible values and a colour mode selector.",
    usage: "documenting design tokens and themes",
  },
  "framer-scroll": {
    description: "A card that tilts and shifts with scroll progress.",
    usage: "sections with light parallax and content entry",
  },
  "framer-stack": {
    description: "A grid that switches from two columns to one at the chosen breakpoint.",
    usage: "responsive layout and stack demonstrations",
  },
  "penpot-grid": {
    description: "An adjustable column grid with visible guides, as in Penpot.",
    usage: "explaining layout grids and vertical rhythm",
  },
  "penpot-tokens": {
    description: "A token set with a light and dark mode switch.",
    usage: "introducing themes and tokens to design teams",
  },
  "blender-viewport": {
    description: "A 3D cube that rotates by dragging the pointer, like a 3D viewport.",
    usage: "explaining 3D navigation and cameras",
  },
  "blender-modifier": {
    description: "A stack of blocks that grows with an array modifier.",
    usage: "teaching modifiers and procedural repetition",
  },
  "spline-scene": {
    description: "A glowing object that tilts with the pointer position.",
    usage: "covers and cards with a light 3D scene",
  },
  "spline-event": {
    description: "An object that changes state and rotates when it receives a click event.",
    usage: "simple interactions on 3D scenes and icons",
  },
  "rive-state": {
    description: "A state machine that transitions between idle and active.",
    usage: "animated buttons and state indicators",
  },
  "rive-timeline": {
    description: "A progress bar that scrubs a timeline frame by frame.",
    usage: "explaining frame-by-frame animation and keyframes",
  },
  "gsap-timeline": {
    description: "Three steps that light up in sequence as the timeline progresses.",
    usage: "entry sequences and chained animations",
  },
  "gsap-scroll": {
    description: "A pinned area that shows scroll progress in real time.",
    usage: "narratives with pinned sections and progress",
  },
  "three-material": {
    description: "A sphere with adjustable gloss and roughness, like a PBR material.",
    usage: "introducing materials, roughness and gloss",
  },
  "three-light": {
    description: "A sphere lit by a directional light whose angle can be changed.",
    usage: "explaining lighting and shading",
  },
  "babylon-scene": {
    description: "A scene with a continuously rotating cube and a pause control.",
    usage: "introducing 3D engines and render loops",
  },
  "babylon-physics": {
    description: "Spheres that drop and settle with a spring when a button is pressed.",
    usage: "explaining gravity and collisions in 3D engines",
  },
  "uiverse-switch": {
    description: "A toggle switch with a real checkbox and a sliding indicator.",
    usage: "preferences and binary options",
  },
  "uiverse-loader": {
    description: "A circular loading indicator with adjustable speed.",
    usage: "short loading states",
  },
  "21st-pricing": {
    description: "A pricing card with a monthly and yearly billing toggle.",
    usage: "pricing pages and plan comparison",
  },
  "21st-testimonial": {
    description: "A testimonial card with manual advance between quotes.",
    usage: "social proof on product pages",
  },
  "codrops-reveal": {
    description: "An image revealed by clip-path as a progress control moves.",
    usage: "image reveals and before/after comparisons",
  },
  "codrops-scramble": {
    description: "Text that swaps glyphs until it reveals the final phrase on click.",
    usage: "short titles and text transitions",
  },
  "tw-hero": {
    description: "A marketing hero block with an eyebrow, title, copy and button.",
    usage: "product pages and landing pages",
  },
  "tw-shell": {
    description: "An application shell with a collapsible sidebar and content area.",
    usage: "dashboard and internal application layouts",
  },
  "hyperui-cta": {
    description: "A call-to-action banner with local confirmation on click.",
    usage: "page endings and calls to action",
  },
  "hyperui-newsletter": {
    description: "A newsletter form with local validation and an honest confirmation.",
    usage: "email capture with browser validation",
  },
  "shadcn-dialog-pattern": {
    description: "A modal dialog with a title, description and close action.",
    usage: "confirmations and forms in an overlay",
  },
  "shadcn-select-field": {
    description: "A native select with options and the current value visible.",
    usage: "choosing one option from a few",
  },
  "shadcn-progress-bar": {
    description: "A progress bar with an adjustable value and role=progressbar.",
    usage: "task progress and loading states",
  },
  "shadcn-alert-box": {
    description: "A dismissible alert with a title, description and close button.",
    usage: "status messages and confirmations",
  },
};

export const EFFECT_COPY_EN: Record<string, EnglishCopy> = {
  "crystal-lattice": {
    description: "A faceted crystal with transmission, a luminous rim and shards floating around the form.",
    usage: "a product scene or empty state that needs a real object instead of an illustration",
  },
  "ringed-planet": {
    description: "A planet with a translucent ring, a star field and rim light, turning slowly.",
    usage: "a science or space context where the object is the content",
  },
  "procedural-terrain": {
    description: "A wireframe terrain generated from waves, with relief that follows the chosen speed.",
    usage: "a technical hero, data landscape or loading scene with no external model",
  },
  "torus-knot": {
    description: "A metallic torus knot with hard reflections and three finishes: gold, steel and cobalt.",
    usage: "a material study for a product page or a 3D portfolio section",
  },
  gooey: {
    description: "Separate shapes that merge when they come close, like liquid held together by surface tension.",
    usage: "a cursor, loader or orb where shapes should feel like one material",
  },
  moire: {
    description: "Two nearly aligned grids produce a moving interference pattern without a shader.",
    usage: "a printed or technical texture behind type, with almost no rendering cost",
  },
  halftone: {
    description: "A gradient rebuilt from dots of varying size, like single-colour printing.",
    usage: "an editorial hero or image treatment that needs print texture",
  },
  caustics: {
    description: "Light patterns a water surface throws onto a background, slow and concentrated.",
    usage: "a dark section that needs depth and light without a 3D scene",
  },
  ripple: {
    description: "Rings born at the click point and dissipated, confirming where the surface was touched.",
    usage: "a tactile surface where a click deserves a local response",
  },
  isometric: {
    description: "An axonometric grid with extruded blocks, readable depth without perspective.",
    usage: "a system or architecture illustration built with CSS instead of an image",
  },
  "wave-grid": {
    description: "A perspective dot grid whose rows rise into a wave and follow the pointer.",
    usage: "a technical background for a hero or a data-flow section",
  },
  morph: {
    description: "An organic surface that changes silhouette between four border-radius shapes.",
    usage: "a soft brand object, avatar frame or ambient background element",
  },
  prism: {
    description: "A white beam crossing a glass prism and leaving split into a spectrum.",
    usage: "an optical hero for a product about light, glass or colour",
  },
  ascii: {
    description: "Text rebuilt from characters of varying density, like a terminal drawing an image.",
    usage: "a terminal or developer-tool hero that needs a recognisable wordmark",
  },
  "liquid-glass": {
    description:
      "A surface that reads as glass over the content: translucent body, gradient rim and a reflection that follows the pointer.",
    usage: "navigation, panels and cards that should reveal the material behind them",
  },
  refraction: {
    description:
      "The rim of a surface displaces what sits behind it, like a thin lens, instead of only darkening the edge.",
    usage: "an optical edge on a glass panel, button or lens",
  },
  particles: {
    description: "Slow points that give a background depth without competing with the text.",
    usage: "a quiet hero or diagram background",
  },
  "matrix-rain": {
    description: "Columns of glyphs that fall and fade before touching the text: the DevDocX Matrix background.",
    usage: "a terminal-flavoured hero where the falling code stays behind the copy",
  },
  "pointer-follow": {
    description: "Light, lens or trail that follows the pointer and returns to rest when it leaves.",
    usage: "a hero or card that should respond to the visitor without hiding the native cursor",
  },
  shaders: {
    description: "A fragment shader paints an animated colour field without leaving the GPU.",
    usage: "a full-bleed background where CPU work would be too expensive",
  },
  "depth-3d": {
    description: "Perspective, rotation and layers at different depths to give a surface volume.",
    usage: "a product card, device frame or spatial scene",
  },
  orbs: {
    description: "Spheres with a luminous core, orbital rings and reflections: volume without WebGL.",
    usage: "an AI or ambient identity built around one object",
  },
  "text-animations": {
    description: "Text that types itself, resolves from blur or receives a band of light without blocking reading.",
    usage: "a headline or short statement that deserves a deliberate entrance",
  },
  transitions: {
    description: "Continuity between states or routes: content enters with a short displacement instead of appearing dry.",
    usage: "navigation between pages, panels or steps in a flow",
  },
  magnetic: {
    description: "A control that moves slightly toward the pointer and returns with a spring.",
    usage: "a single primary button or icon in a sparse interface",
  },
  "interactive-backgrounds": {
    description: "A grid, light or field that reacts to the pointer without becoming the subject of the page.",
    usage: "a technical hero that needs life behind the copy",
  },
  "glass-cards": {
    description: "Cards with layers at different depths, a small tilt and a lit border.",
    usage: "pricing, features or a workspace where cards are objects",
  },
  "liquid-navigation": {
    description: "An indicator that slides between items and a dock that magnifies near the cursor without losing the target.",
    usage: "app navigation in a shell with few but important destinations",
  },
  aurora: {
    description: "Bands of colour that drift slowly behind the content, with grain to avoid banding in the gradients.",
    usage: "an atmospheric background for a launch or AI product",
  },
  microinteractions: {
    description: "Press, confirmation and copy: short responses that confirm an action without a spectacle.",
    usage: "buttons, copy actions and any state change that needs acknowledgement",
  },
  "particle-text": {
    description: "Text drawn into a buffer and rebuilt by hundreds of particles that move away from the pointer and return to place.",
    usage: "a hero word that should feel made of matter, not a font",
  },
  "liquid-metal": {
    description: "A metallic surface that breathes and ripples, with a reflection travelling across the material.",
    usage: "a product object, badge or button that should read as chrome",
  },
  "holographic-card": {
    description: "A card with iridescent foil: the spectrum shifts with the tilt and the glare follows the pointer.",
    usage: "a collectible, pricing card or product label with a premium material",
  },
  "particle-sphere": {
    description: "A rotating sphere of points, with perspective and depth read through opacity and size.",
    usage: "a network, AI or data hero that needs volume without a 3D engine",
  },
  "rgb-glitch": {
    description: "Channel separation and horizontal cuts that break the text for an instant, like a lost signal.",
    usage: "a technical or security headline with a short, deliberate interruption",
  },
  "kinetic-type": {
    description: "Three lines of typography at different speeds and scales, masked at the edges so movement never cuts reading.",
    usage: "a brand statement, event title or video-style transition frame",
  },
  constellation: {
    description: "A network of points connected by proximity, drifting and moving away from the pointer like a living constellation.",
    usage: "an AI, network or data hero that should feel alive behind the copy",
  },
  "flow-field": {
    description: "Hundreds of particles following a vector field, leaving colour trails while the pointer bends the current.",
    usage: "an atmospheric technical background or a launch hero with motion",
  },
  "glass-cube": {
    description: "A translucent optical cube with six refractive faces, a luminous core and a slow rotation in perspective.",
    usage: "a product hero, 3D object showcase or premium empty state",
  },
  "fluid-ink": {
    description: "Glowing ink particles move through a noise field and swirl around the pointer, leaving a fading trail.",
    usage: "an atmospheric hero or a creative coding study where the pointer is part of the composition",
  },
  dispersion: {
    description: "A glass sphere refracts a lit room and separates red, green and blue at the rim, like a real lens.",
    usage: "a material study, a product close-up or a 3D showcase that needs believable glass",
  },
  "magnetic-field": {
    description: "Field lines between two poles bend toward the pointer, like iron filings on paper.",
    usage: "a technical or science-led hero, or a teaching visual for fields and forces",
  },
  "type-particles": {
    description: "Sampled letters become thousands of particles that form a word, change shape and flee the pointer.",
    usage: "a launch title, a logo reveal or an interactive poster with a short message",
  },
  ferrofluid: {
    description: "A dark liquid mass with a green sheen stretches magnetic-looking spikes toward the pointer.",
    usage: "a material-led hero, a music cover or a science-inspired interactive poster",
  },
  "volumetric-light": {
    description: "Layered light beams cross suspended dust while the pointer moves the source through the scene.",
    usage: "a cinematic section opener, a product stage or a title sequence with atmosphere",
  },
};

export const COMPONENT_DEMO_KEYS = Object.keys(COMPONENT_COPY_EN) as ComponentDemo[];
