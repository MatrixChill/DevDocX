/**
 * English editorial copy for the Effect Atlas.
 *
 * Kept separate from the PT source so a missing translation is a visible gap
 * in one typed record, never a silent fallback presented as English. Names of
 * techniques, APIs and CSS properties are not translated.
 */
export type EffectCopyEn = {
  name: string;
  summary: string;
  technique: string;
  requirements: string[];
  performance: string[];
  accessibility: string;
};

export const EFFECT_COPY: Record<string, EffectCopyEn> = {
  "crystal-lattice": {
    name: "Crystal Lattice",
    summary:
      "A faceted crystal with transmission, a luminous rim and shards floating around the form.",
    technique:
      "Three.js with an IcosahedronGeometry, a MeshPhysicalMaterial with transmission and IOR, EdgesGeometry for the edges and orbiting tetrahedra. Colour and speed are real controls.",
    requirements: [
      "WebGL 2 available; without a context the frame shows the description instead of a fake object.",
      "Loaded on demand: three.js is imported only when the demo enters the screen.",
    ],
    performance: [
      "The draw loop stops off-screen and when the tab is hidden.",
      "DPR capped at 2 and one geometry per scene; nothing is rebuilt per frame.",
    ],
    accessibility:
      "The canvas is decorative and carries a text description; controls are named buttons and a range. Reduced motion disables automatic rotation.",
  },
  "ringed-planet": {
    name: "Ringed Planet",
    summary: "A planet with a translucent ring, a star field and rim light, turning slowly.",
    technique:
      "Three.js: a sphere with MeshStandardMaterial, an inclined RingGeometry and a BufferGeometry of 420 points for the stars. Directional key light plus a coloured rim point light.",
    requirements: [
      "WebGL 2; without it the description and source link remain, never a CSS planet shown as 3D.",
      "Drag rotates the object; the wheel zooms between 2.6 and 6.8 units.",
    ],
    performance: [
      "The stars are one points object, not 420 DOM elements.",
      "The loop stops off-screen; the ring is a 96-segment geometry and does not grow with zoom.",
    ],
    accessibility:
      "The canvas takes no focus; controls have names and states. Automatic rotation stops with reduced motion.",
  },
  "procedural-terrain": {
    name: "Procedural Terrain",
    summary: "A wireframe terrain generated from waves, with relief that follows the chosen speed.",
    technique:
      "Three.js: a PlaneGeometry with 78×78 segments displaced on Y by sine and cosine; wireframe material and a perspective camera.",
    requirements: [
      "WebGL 2 and a GPU that can draw 6 084 vertices at 60 fps; DPR is capped at 2.",
      "The geometry updates in its existing buffer, with no objects created per frame.",
    ],
    performance: [
      "Displacement is O(n) per frame; pause stops the loop completely.",
      "With reduced motion the wave does not advance on its own.",
    ],
    accessibility:
      "The scene is decorative and described in text; speed and colour are real controls, not hidden gestures.",
  },
  "torus-knot": {
    name: "Metal Torus Knot",
    summary: "A metallic torus knot with hard reflections and three finishes: gold, steel and cobalt.",
    technique:
      "Three.js: a TorusKnotGeometry with 220 tubular segments and a metallic MeshStandardMaterial; three lights create the contrast between lit and dark faces.",
    requirements: [
      "WebGL 2; a metallic material needs directional and rim light to read.",
      "Drag rotates; the wheel zooms; Reset returns to the initial camera.",
    ],
    performance: [
      "A 220×32 segment geometry is created once and reused.",
      "The loop stops off-screen and, with reduced motion, draws only on interaction.",
    ],
    accessibility:
      "Finishes are named buttons with aria-pressed; the canvas is decorative and the description is text.",
  },
  "liquid-glass": {
    name: "Liquid Glass",
    summary:
      "A surface that reads as glass over the content: translucent body, gradient rim and a reflection that follows the pointer.",
    technique:
      "backdrop-filter with blur and saturation, a body gradient, a 1px rim built with a composite mask and a radial reflection positioned by CSS variables.",
    requirements: [
      "backdrop-filter support (Chrome, Edge, Safari 16.4+, Firefox 103+).",
      "A surface with enough contrast underneath; glass over a flat background does not read.",
    ],
    performance: [
      "Blur is the expensive part: one large backdrop-filter layer forces the compositor to resample the area.",
      "Prefer one panel per screen and never animate the blur; animate opacity or transform instead.",
    ],
    accessibility:
      "Text must keep AA contrast against the worst case of the background. With reduced transparency the surface becomes opaque without changing the layout.",
  },
  refraction: {
    name: "Optical Refraction",
    summary:
      "The rim of a surface displaces what sits behind it, like a thin lens, instead of only darkening the edge.",
    technique:
      "An SVG feTurbulence + feDisplacementMap filter applied to the rim, masked so distortion stays on the edge. Fallback: a static gradient rim.",
    requirements: [
      "SVG filters on HTML elements (not only inside SVG).",
      "One filter per page: every new filter costs GPU memory.",
    ],
    performance: [
      "feDisplacementMap over a large area is recomputed when the content underneath changes; keep the area small.",
      "At reduced quality the filter is replaced by a static border.",
    ],
    accessibility:
      "Distortion is decorative and never carries information. With reduced motion or transparency, the opaque rim remains.",
  },
  particles: {
    name: "Particles",
    summary: "Slow points that give a background depth without competing with the text.",
    technique:
      "Elements positioned by percentage with CSS animations of varying duration. Nothing is computed per frame; the field pauses off screen.",
    requirements: ["No dependencies."],
    performance: [
      "Every particle is a composited element: above roughly 60, style and paint cost shows on mobile.",
      "With reduced motion the particles stay still.",
    ],
    accessibility:
      "Decorative: every particle is aria-hidden, and the content above keeps its contrast.",
  },
  "matrix-rain": {
    name: "Matrix Digital Rain",
    summary:
      "Columns of glyphs that fall and fade before reaching the text: the DevDocX Matrix background.",
    technique:
      "Canvas 2D with three depth planes. Each plane has its own glyph size, opacity, speed and alphabet; the near plane bends around the pointer. A single rAF loop, stopped while the tab is hidden.",
    requirements: [
      "Canvas 2D.",
      "Prefer a mask that clears the rain before the text column.",
    ],
    performance: [
      "Cost is per frame: reducing columns is more effective than reducing glyphs.",
      "Pauses when document.hidden or with reduced motion; in the Off mode it is not drawn.",
    ],
    accessibility:
      "Purely decorative and aria-hidden; the text never depends on the rain to be readable.",
  },
  "pointer-follow": {
    name: "Pointer-following effects",
    summary:
      "Light, lens or trail that follows the pointer and resets on leave, without trapping the cursor.",
    technique:
      "pointermove measured against the element and written to CSS variables; the drawing is CSS, not a canvas per frame.",
    requirements: ["Pointer events; touch has no hover, so the effect turns off."],
    performance: [
      "Updating CSS variables on pointermove is cheap when the drawing is a gradient, not a filter.",
      "Avoid forcing layout inside the handler; only write properties.",
    ],
    accessibility:
      "The native cursor stays visible and the effect is never the only state indicator.",
  },
  shaders: {
    name: "Shaders and WebGL",
    summary:
      "A fragment shader draws an animated colour field without leaving the GPU; this entry covers shaders and WebGL in general.",
    technique:
      "One WebGL context, a full-screen quad and a fragment shader with a time uniform. If the context fails, a CSS gradient remains.",
    requirements: [
      "WebGL 1 or 2. Without a context, a static fallback is mandatory.",
      "DPR capped at 1.5–2 so pixels are not multiplied without visible gain.",
    ],
    performance: [
      "Cost is resolution × shader complexity; cutting resolution is the first brake.",
      "Pauses when the tab is hidden and with reduced motion.",
    ],
    accessibility:
      "Decorative motion: off under reduced-motion. The page loses no information without it.",
  },
  "depth-3d": {
    name: "3D animation",
    summary:
      "Perspective, rotation and layers at different depths to give a surface volume.",
    technique:
      "perspective on the container and rotateX/rotateY calculated from the pointer, with an angle limit and a smooth return.",
    requirements: ["No dependencies; CSS transforms."],
    performance: [
      "Animate transform only: it stays on the compositor. Shadows and blur on layers are what cost.",
      "On mobile, reduce or disable the tilt.",
    ],
    accessibility:
      "Decorative depth: a version without tilt always exists and content is never clipped.",
  },
  orbs: {
    name: "Orbs",
    summary: "Spheres with a luminous core, orbital rings and reflections: volume without WebGL.",
    technique:
      "Layered radial gradients, inner shadow, continuously rotating rings and a highlight that travels across the surface.",
    requirements: ["No dependencies."],
    performance: [
      "Rotating rings are cheap (transform). The blurred halo is what costs.",
      "Limit the number of animated orbs per screen.",
    ],
    accessibility:
      "Decorative; if it represents state, it needs a text label beyond colour.",
  },
  "text-animations": {
    name: "Text animation",
    summary:
      "Text that types itself, resolves from a blur or receives a band of light without blocking reading.",
    technique:
      "Per-character interval or a background-clip: text gradient; the final text exists in the DOM and is announced.",
    requirements: ["No dependencies."],
    performance: [
      "Animating background-position is cheaper than repainting text word by word.",
      "Avoid long text animations in dense paragraphs.",
    ],
    accessibility:
      "aria-label or the full visible text; the reader never waits for the animation to read.",
  },
  transitions: {
    name: "Transitions",
    summary:
      "Continuity between states or routes: content enters with a short displacement instead of appearing dry.",
    technique:
      "View Transitions when available; the fallback is an instant swap. The demo uses CSS transitions with state.",
    requirements: [
      "View Transitions is progressive: without support, navigation stays instant.",
      "Reserved height so no layout shift is caused.",
    ],
    performance: [
      "One transition per navigation; never chain entrance animations on every element.",
      "Short duration (≤320 ms) so reading is not delayed.",
    ],
    accessibility:
      "Respects reduced-motion and keeps focus at the destination; the animation is not announced.",
  },
  magnetic: {
    name: "Magnetic effects",
    summary:
      "A control that moves slightly toward the pointer and returns into place with a spring.",
    technique:
      "Distance to the centre converted into translate, with a limit and a transition back. The attraction area is limited.",
    requirements: ["No dependencies; disabled on touch."],
    performance: ["Transform only; if the target is large, limit the handler to the button."],
    accessibility:
      "The target never leaves pointer reach and keyboard focus stays visible.",
  },
  "interactive-backgrounds": {
    name: "Interactive backgrounds",
    summary:
      "A grid, light or field that reacts to the pointer without becoming the subject of the page.",
    technique:
      "A radial gradient positioned by CSS variables over a static grid; the gradient moves, not the grid.",
    requirements: ["No dependencies."],
    performance: [
      "Repainting a large gradient on every pointermove costs: use will-change sparingly.",
      "On mobile, place the light once and disable following.",
    ],
    accessibility:
      "Never place small text on the brightest area without measuring contrast.",
  },
  "glass-cards": {
    name: "3D cards",
    summary:
      "Cards with layers at different depths, a small tilt and a lit border.",
    technique:
      "translateZ per layer inside a container with perspective, limited tilt and a transition back.",
    requirements: ["CSS 3D transforms; without support the card stays flat."],
    performance: [
      "Promoted layers: two or three, not ten.",
      "Disable the tilt on small screens so content is not clipped.",
    ],
    accessibility:
      "A state without tilt is mandatory; keyboard focus cannot depend on motion.",
  },
  "liquid-navigation": {
    name: "Animated navigation",
    summary:
      "An indicator that slides between items and a dock that magnifies near the cursor without losing the target.",
    technique:
      "Indicator positioned from measured layout and scale calculated from distance; aria-current marks the active item.",
    requirements: ["Targets ≥44 px, even when magnified."],
    performance: [
      "Measure positions only when layout changes, not on every frame.",
      "Magnify with transform so no layout is triggered.",
    ],
    accessibility:
      "Accessible name per icon, aria-current on the active item and visible focus; the dock never covers essential content.",
  },
  aurora: {
    name: "Aurora",
    summary:
      "Bands of colour that drift slowly behind the content, with grain to avoid banding in the gradients.",
    technique:
      "Conic and radial gradient layers in screen blend mode, moved with transform animations, with a static noise texture on top.",
    requirements: [
      "No dependencies.",
      "A dark background underneath; on light backgrounds saturated bands lower text contrast.",
    ],
    performance: [
      "Two or three layers animated with transform; blur on each layer multiplies the cost.",
      "Inline SVG grain instead of an image removes requests, but it must be small and repeated.",
    ],
    accessibility:
      "Bands stay behind text with measured contrast; motion is disabled under reduced-motion.",
  },
  "particle-text": {
    name: "Particle Text",
    summary:
      "Text drawn into a buffer and rebuilt by hundreds of particles that move away from the pointer and return to place.",
    technique:
      "Canvas 2D: the text is drawn off screen, pixels with alpha are sampled into points, and each particle chases its target with a spring while a radial repulsion pushes it away from the pointer.",
    requirements: [
      "Canvas 2D and an off-screen buffer the size of the stage.",
      "The real text in the DOM, for screen readers and for when the canvas fails.",
    ],
    performance: [
      "Cost is particles × frame: 1500 is the safe limit on this stage; above it, increase the sampling gap.",
      "Colour is re-read every 90 frames instead of every frame so style recalculation is avoided.",
    ],
    accessibility:
      "The full text lives in an sr-only element; the canvas is aria-hidden and reduced motion draws the same text as static particles.",
  },
  "liquid-metal": {
    name: "Liquid Metal",
    summary:
      "A metallic surface that breathes and ripples, with a reflection travelling across the material.",
    technique:
      "A conic gradient with light and dark stops to read as metal, displaced by feTurbulence + feDisplacementMap, plus a highlight band in screen blend mode.",
    requirements: [
      "SVG filters on HTML, with a fallback to the gradient without displacement.",
      "One filter per page; every new filter costs GPU memory.",
    ],
    performance: [
      "feDisplacementMap over a large area is recomputed when the content changes: keep the blob small.",
      "The highlight is a composited gradient, not an animated blur.",
    ],
    accessibility:
      "Purely decorative material; with reduced motion the shape stays static and the contrast of nearby text does not depend on it.",
  },
  "holographic-card": {
    name: "Holographic Card",
    summary:
      "A card with iridescent foil: the spectrum shifts with the tilt and the glare follows the pointer.",
    technique:
      "A multicolour conic gradient in color-dodge blend mode, 3D tilt from the pointer and a radial reflection in overlay.",
    requirements: ["CSS 3D transforms and mix-blend-mode; without support, a flat card with the gradient remains."],
    performance: [
      "Transform and opacity only: rotating the gradient is a composited animation.",
      "Avoid a large blur over the gradient; the glare is a small radial-gradient.",
    ],
    accessibility:
      "Tilt is decorative and a still state exists; card text keeps contrast against the worst case of the gradient.",
  },
  "particle-sphere": {
    name: "Particle Sphere",
    summary:
      "A rotating sphere of points, with perspective and depth read through opacity and size.",
    technique:
      "A golden-spiral distribution over the sphere, two-axis rotation and perspective projection onto a 2D canvas; tilt follows the pointer.",
    requirements: ["Canvas 2D; no 3D dependency is required for this effect."],
    performance: [
      "620 points drawn per frame is cheap; the hidden cost is sorting the list by depth.",
      "DPR capped at 2 and painting stopped while the tab is hidden.",
    ],
    accessibility:
      "Decorative and aria-hidden; if it represents data, the same information must exist as text.",
  },
  "rgb-glitch": {
    name: "RGB Glitch",
    summary:
      "Channel separation and horizontal cuts that break the text for an instant, like a lost signal.",
    technique:
      "Two copies of the text in pseudo-elements, offset in X and clipped with stepped clip-path keyframes at irregular intervals.",
    requirements: ["Pseudo-elements with content: attr(data-text); no dependencies."],
    performance: ["Transform and clip-path only; it does not repaint layout or measure text per frame."],
    accessibility:
      "The base text stays readable and static under reduced-motion; the decorative animation is hidden in pseudo-elements.",
  },
  "kinetic-type": {
    name: "Kinetic Typography",
    summary:
      "Three lines of typography at different speeds and scales, masked at the edges so movement never cuts reading.",
    technique:
      "CSS marquee with duplicated content, mask-image at the ends and distinct durations per line; the third line uses an outline instead of fill.",
    requirements: ["No dependencies; the strip stays static when motion is reduced."],
    performance: ["Two copies per line, animated with transform; nothing is measured in JavaScript."],
    accessibility:
      "Purely decorative and aria-hidden; any real message exists outside the animated strip.",
  },
  constellation: {
    name: "Constellation Network",
    summary:
      "A network of points that connect by proximity and move away from the pointer, like a living constellation.",
    technique:
      "Canvas 2D with slowly moving nodes, edges drawn only below a radius, and radial repulsion near the pointer. Density adapts to the stage area.",
    requirements: [
      "Canvas 2D; no dependencies.",
      "The node count is capped by area so the pairwise loop cannot grow unchecked.",
    ],
    performance: [
      "Cost is nodes squared: 96 nodes is the limit on this stage; above it the edge list dominates the frame.",
      "With reduced motion it draws the static network and never starts the loop.",
    ],
    accessibility:
      "Decorative canvas, aria-hidden; information never depends on the links or the pointer.",
  },
  "flow-field": {
    name: "Flow Field",
    summary:
      "Hundreds of particles follow a vector field and leave colour trails; the pointer bends the current.",
    technique:
      "Canvas 2D with an angle field built from sine and cosine, short-lived particles and trails drawn between the previous and current position. Colour mixes the palette accent with blue.",
    requirements: ["Canvas 2D; speed reads the --ddx-speed variable."],
    performance: [
      "A trail is one line per particle: 640 particles is the ceiling on this stage.",
      "The field is evaluated per particle and per frame; there is no physics or collision step.",
    ],
    accessibility:
      "Decorative and aria-hidden; with reduced motion a single static frame is drawn.",
  },
  "glass-cube": {
    name: "Glass Cube",
    summary:
      "A glass cube with six translucent faces, a luminous core and a slow rotation in perspective.",
    technique:
      "CSS 3D transforms with six backdrop-filter faces, specular gradients and a radial halo. Rotation is a composited animation; the core reads --ddx-glow.",
    requirements: [
      "transform-style: preserve-3d and backdrop-filter; without support it becomes an opaque cube.",
      "One face per side, with no additional SVG filters.",
    ],
    performance: [
      "Six backdrop-filter faces are the main cost; keep the cube below 180 px.",
      "Rotation runs in transform and stops under reduced motion.",
    ],
    accessibility:
      "Purely decorative object, aria-hidden; the page loses no information without it.",
  },
  microinteractions: {
    name: "Microinteractions",
    summary:
      "Press, confirmation and copy: short responses that confirm an action without a spectacle.",
    technique:
      "Explicit hover, press and confirmation states with 90–220 ms durations and textual feedback as well.",
    requirements: ["No dependencies."],
    performance: ["Opacity and transform transitions; nothing that repaints the page."],
    accessibility:
      "Confirmation cannot be colour alone: change the text or use aria-live. Focus stays visible.",
  },
  gooey: {
    name: "Gooey Filter",
    summary:
      "Separate shapes that merge when they come close and pull apart again, like liquid with surface tension.",
    technique:
      "An SVG filter with feGaussianBlur followed by an feColorMatrix that amplifies alpha, applied to a group of blobs. The pointer moves the group through CSS variables without recomputing the filter in JavaScript.",
    requirements: [
      "SVG filters applied to HTML, with a unique id per instance of the demonstration.",
      "Opaque shapes: the filter uses alpha to build the bridge between blobs.",
    ],
    performance: [
      "The blur radius sets the cost; keeping the filter limited to the blob area avoids resampling the whole stage.",
      "Moving the group with transform does not re-evaluate the filter.",
    ],
    accessibility:
      "Decorative shapes, aria-hidden. Under reduced motion they stay still and no information depends on the merge.",
  },
  moire: {
    name: "Moiré",
    summary:
      "Two nearly aligned grids produce an interference pattern that moves while neither line travels far.",
    technique:
      "Two layers with repeating-linear-gradient rotate in opposite directions and combine with mix-blend-mode. The illusion comes from the difference in angle and frequency, not from a shader.",
    requirements: [
      "No dependencies; mix-blend-mode is supported in every current browser.",
      "Thin lines: below 2 px the pattern disappears on high-density screens.",
    ],
    performance: [
      "Only transform and opacity are animated; the blend is resolved during composition.",
      "Two full-screen layers are cheap; many stacked copies stop being cheap.",
    ],
    accessibility:
      "Purely decorative pattern. Motion stops under prefers-reduced-motion and it is never the only state indicator.",
  },
  halftone: {
    name: "Halftone",
    summary: "An image or gradient rebuilt from dots of varying size, like single-colour printing.",
    technique:
      "A repeated radial-gradient grid used as a mask over a gradient shape; the mask position animates to give the sense of a moving print.",
    requirements: [
      "mask-image with support for repeated gradients.",
      "A background with enough contrast for the dots to remain visible.",
    ],
    performance: [
      "The mask is a composited image: animating its position is cheap, changing dot size forces a repaint.",
      "On large areas, keep the demonstration to a block instead of the whole page.",
    ],
    accessibility:
      "Decorative texture, aria-hidden; adjacent text keeps its own contrast and does not depend on the dots.",
  },
  caustics: {
    name: "Caustics",
    summary: "Light patterns a water surface projects onto a background, with slow movement and concentrated brightness.",
    technique:
      "Three wide radial gradients, blurred and combined with color-dodge over a dark base, moved by transform animations at different durations.",
    requirements: [
      "mix-blend-mode and filter: blur on large elements.",
      "A dark base: caustics need contrast to read as light.",
    ],
    performance: [
      "Blur is the main cost; three blurred layers on a small stage are acceptable, full screen is not.",
      "Animating transform instead of the blur radius keeps the layer composited.",
    ],
    accessibility:
      "Decorative light: the demonstration is aria-hidden and becomes static under reduced motion without changing text contrast.",
  },
  ripple: {
    name: "Click Ripple",
    summary: "Rings born at the exact click point that dissipate, confirming where the surface was touched.",
    technique:
      "pointerdown measures the position relative to the stage, creates a ring with percentage coordinates and removes it after the animation. Old rings are capped so elements do not pile up.",
    requirements: [
      "Pointer events; on keyboards the confirmation must exist through another channel.",
      "Timers cleared on unmount, so state is never updated after leaving.",
    ],
    performance: [
      "Each ring is a composited element with a short animation; the cap of six prevents accumulation.",
      "Nothing is measured per frame: only at the moment of the click.",
    ],
    accessibility:
      "The effect is decorative and never replaces focus or press feedback. Under reduced motion the rings appear without expanding.",
  },
  isometric: {
    name: "Isometric Scene",
    summary: "An axonometric grid with extruded volumes, without perspective and with immediate depth.",
    technique:
      "A container with fixed rotateX and rotateZ, a grid drawn with repeated gradients and blocks built from translateZ and side faces. A scan line crosses the scene.",
    requirements: [
      "transform-style: preserve-3d and a perspective set on the container.",
      "Explicit paint order: without it the blocks overlap incorrectly.",
    ],
    performance: [
      "Static geometry: only the scan line and the slow rotation animate through transform.",
      "Avoid blur on the faces; depth comes from geometry and colour, not filters.",
    ],
    accessibility:
      "Decorative scene, aria-hidden. Rotation stops under reduced motion and no content exists only in 3D.",
  },
  "wave-grid": {
    name: "Wave Grid",
    summary: "A perspective dot grid whose rows rise and fall like a wave and respond to the pointer.",
    technique:
      "Canvas 2D: rows projected with squared depth, a sine displacement depending on depth and a local lift when the pointer sits near that row.",
    requirements: [
      "Canvas 2D and a fixed horizon height for the projection.",
      "DPR capped at 2 so points are not multiplied without visible gain.",
    ],
    performance: [
      "The cost is rows × columns per frame; 30 × 16 points is cheap and enough for the illusion.",
      "The loop stops when the tab is hidden and draws a single frame under reduced motion.",
    ],
    accessibility:
      "Decorative background, aria-hidden; the pointer only changes amplitude and no information depends on the wave.",
  },
  morph: {
    name: "Shape Morph",
    summary: "An organic surface that changes silhouette without jumps, between four different border-radius shapes.",
    technique:
      "Four border-radius values in keyframes, combined with a conic gradient and an inner rim; the browser interpolates between compatible shapes.",
    requirements: [
      "No dependencies; border-radius animates in every current browser.",
      "Shapes with the same number of corners so interpolation stays predictable.",
    ],
    performance: [
      "An animated border-radius repaints the shape; keeping the element small avoids visible cost.",
      "The rim and the core use opacity and transform, which stay composited.",
    ],
    accessibility:
      "Decorative shape, aria-hidden; under reduced motion it settles on one silhouette and stops.",
  },
  prism: {
    name: "Prism Dispersion",
    summary: "A white beam crosses a glass prism and leaves split into a spectrum, with the glass read through light.",
    technique:
      "A clip-path triangle with backdrop-filter, a white gradient beam and a blurred conic-gradient spectral fan, combined with mix-blend-mode: screen.",
    requirements: [
      "clip-path and backdrop-filter on the same element may need an extra layer in some browsers.",
      "A dark base: the spectrum only reads as light against a dark background.",
    ],
    performance: [
      "The blur on the spectral fan is the main cost; one blurred element is enough.",
      "The beam and the glass are static; only intensity changes with the glow parameter.",
    ],
    accessibility:
      "Decorative optical illustration, aria-hidden; it carries no information and stays static under reduced motion.",
  },
  ascii: {
    name: "ASCII Render",
    summary: "Text rebuilt from characters of varying density, like a terminal drawing an image.",
    technique:
      "The text is drawn to an offscreen canvas, pixels are sampled on a grid and each cell receives a glyph from a density ramp. A scan line changes local brightness.",
    requirements: [
      "Canvas 2D with pixel reading (getImageData).",
      "The real text in the DOM, for screen readers and for when the canvas fails.",
    ],
    performance: [
      "Sampling only happens on resize; per frame only the precomputed glyphs are drawn.",
      "Under reduced motion a single frame is drawn with a fixed scan line.",
    ],
    accessibility:
      "The canvas is aria-hidden and the complete text exists in an sr-only element; the ASCII version is a representation, not the content.",
  },
  "fluid-ink": {
    name: "Fluid Ink",
    summary:
      "Luminous ink advected by a noise field, swirling around the pointer and leaving a fading trail.",
    technique:
      "Canvas 2D with particles advected by a trigonometric noise field and a local pointer vortex. The trail comes from a translucent fill each frame, not from a Navier–Stokes solver.",
    requirements: ["Canvas 2D, with no external dependency.", "A container with a defined height so the field can be measured."],
    performance: [
      "Cost scales with particles per frame; the 220-particle ceiling is deliberate.",
      "The loop stops when the tab is hidden; reduced motion draws one static field.",
    ],
    accessibility:
      "The canvas is decorative and has a text description. The ink never carries state and never replaces visible focus.",
  },
  dispersion: {
    name: "Chromatic Dispersion",
    summary:
      "A glass sphere refracting a lit room, separating red, green and blue at the rim like a real lens.",
    technique:
      "A WebGL fragment shader derives the sphere normal, refracts the environment three times with slightly different indices and recombines the channels. Fresnel, highlight and rim complete the material.",
    requirements: [
      "WebGL 1 with high-precision shaders; the fallback gradient remains when no context exists.",
      "DPR capped at 2; the shader creates no external textures.",
    ],
    performance: [
      "One triangle covers the screen: cost sits in the shader, not in geometry.",
      "The loop stops when the tab is hidden; reduced motion draws one static frame.",
    ],
    accessibility:
      "The sphere is decorative and carries a text description. Colour is never the only signal and page text stays outside the canvas.",
  },
  "magnetic-field": {
    name: "Magnetic Field",
    summary:
      "Field lines between two poles bend toward the pointer, like iron filings on paper.",
    technique:
      "Canvas 2D: each grid point sums the field of two dipoles and the pointer, then draws a segment aligned with the resulting vector. The poles orbit slowly.",
    requirements: ["Canvas 2D; the field is recalculated per frame over a fixed grid."],
    performance: [
      "The grid is limited to roughly 1 400 segments; more points add visual noise and paint cost.",
      "The loop stops off-screen; reduced motion draws a static field.",
    ],
    accessibility:
      "The field is decorative and described in text; pointer interaction reveals no exclusive information.",
  },
  "type-particles": {
    name: "Type to Particles",
    summary: "Sampled letters become thousands of particles that form a word, change shape and flee the pointer.",
    technique:
      "Text is drawn into an off-screen canvas and opaque pixels become targets. Each particle chases its target with damping and receives local pointer repulsion.",
    requirements: [
      "Canvas 2D with pixel reading; the same word also exists as an accessible name.",
      "A system font is sampled, with no external font file.",
    ],
    performance: [
      "Particle count is capped at 2 400 and the sampling step grows with width.",
      "The loop stops when the tab is hidden; reduced motion shows the word already formed.",
    ],
    accessibility:
      "The canvas is decorative, the sentence exists in text for screen readers and the pointer is not needed to read the word.",
  },
  ferrofluid: {
    name: "Ferrofluid Surface",
    summary:
      "A dark liquid with a green sheen forms an organic mass and spikes that move with the pointer.",
    technique:
      "Canvas 2D with eighteen soft metaballs, a soft halo, a sheen clipped to the silhouette and tapered spikes. It is a visual approximation of ferrofluid, not a magnetohydrodynamic simulation.",
    requirements: [
      "Canvas 2D with an off-screen canvas to clip the sheen to the silhouette.",
      "A container with a defined height; no external image or font is required.",
    ],
    performance: [
      "Eighteen metaballs and seven spikes per frame; drawing stops off-screen.",
      "Reduced motion draws one static mass with no animation loop.",
    ],
    accessibility:
      "The canvas is decorative and carries a text description. The pointer changes the shape but never reveals required information.",
  },
  "volumetric-light": {
    name: "Volumetric Light",
    summary:
      "Light beams cross suspended dust; the pointer moves the source and reveals the volume of the scene.",
    technique:
      "Canvas 2D with 26 additive beams, 120 dust particles and a luminous core. The light is layered translucency, not a 3D raymarch.",
    requirements: ["Canvas 2D with no dependency; the source starts at the top-left corner."],
    performance: [
      "Twenty-six beams and 120 particles are recalculated per frame, with a pause off-screen.",
      "Reduced motion draws a static composition; opacity follows the intensity control.",
    ],
    accessibility:
      "The scene is decorative and described in text; the light position carries no state and does not affect reading contrast.",
  },
};

/** English labels for the descriptive effect names only. */
export const EFFECT_NAMES_EN: Record<string, string> = {
  particles: "Particles",
  "pointer-follow": "Pointer-following effects",
  shaders: "Shaders and WebGL",
  "depth-3d": "3D animation",
  orbs: "Orbs",
  "text-animations": "Text animation",
  transitions: "Transitions",
  magnetic: "Magnetic effects",
  "interactive-backgrounds": "Interactive backgrounds",
  "glass-cards": "3D cards",
  "liquid-navigation": "Animated navigation",
  microinteractions: "Microinteractions",
  constellation: "Constellation Network",
  "flow-field": "Flow Field",
  "glass-cube": "Glass Cube",
};

export function effectCopy(id: string, locale: "pt" | "en", fallback: EffectCopyEn): EffectCopyEn {
  if (locale === "pt") return fallback;
  return EFFECT_COPY[id] ?? fallback;
}
