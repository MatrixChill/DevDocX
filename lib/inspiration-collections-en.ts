/**
 * English edition of the inspiration pick notes. The Portuguese file stays the
 * editorial source; this map is keyed by `collection:item` so a missing note is
 * a test failure rather than a silent Portuguese leak.
 */
export type InspirationPickEn = { note: string; study: string };

export const INSPIRATION_PICKS_EN: Record<string, InspirationPickEn> = {
  "portfolios:inspiration-awwwards": {
    note: "Useful for studying composition and rhythm, not for copying the effect of the week.",
    study: "Open three sites and count how many visual ideas each uses before the first proof of work.",
  },
  "portfolios:inspiration-behance": {
    note: "Shows the process behind the result; use it to choose what to document in a project.",
    study: "Compare the cover with the detail page and note what is missing for someone to judge your contribution.",
  },
  "portfolios:component-3d-card": {
    note: "A local demonstration of contained depth: tilt and light without hijacking the pointer.",
    study: "Notice how the text stays selectable and legible while the card tilts.",
  },
  "portfolios:effect-transitions": {
    note: "The transition between projects is where a portfolio gains continuity.",
    study: "Notice that click origin, title and colour travel together; it is not just a fade.",
  },
  "landing-pages:inspiration-lapa": {
    note: "Industry filters make visible what changes between similar products.",
    study: "Compare the first fold of five SaaS sites and count how many promises each tries to prove.",
  },
  "landing-pages:inspiration-saaslanding": {
    note: "Good references for hierarchy between price, proof and features.",
    study: "Note where social proof sits and whether it appears before or after the price.",
  },
  "landing-pages:component-bento-grid": {
    note: "The modular grid forces one idea per cell instead of a list of features.",
    study: "Check reading order on mobile: do the DOM and the grid tell the same story?",
  },
  "landing-pages:effect-aurora": {
    note: "A background with enough colour to set the mood without competing with the text.",
    study: "Turn the animation off and confirm the hero contrast still holds.",
  },
  "dashboards:inspiration-refero": {
    note: "Real product screens show how the same metric appears in different contexts.",
    study: "Find a screen with three levels of detail and describe what each level answers.",
  },
  "dashboards:inspiration-mobbin": {
    note: "Complete flows, including empty and error states — the part marketing screenshots hide.",
    study: "Find an empty state and note what the interface offers instead of showing a zero.",
  },
  "dashboards:component-data-table": {
    note: "A table with sorting and states; this is where most dashboards fail accessibility.",
    study: "Navigate with the keyboard and confirm order and focus remain visible.",
  },
  "dashboards:component-number-ticker": {
    note: "A large number comes alive when the animation helps comparison, not when it celebrates.",
    study: "Check that the final value is readable without waiting for the animation.",
  },
  "mobile:inspiration-mobbin": {
    note: "Real iOS and Android patterns, useful for comparing conventions instead of inventing them.",
    study: "Choose a checkout flow and count how many screens it takes to go back.",
  },
  "mobile:inspiration-pageflows": {
    note: "Flow recordings reveal what a static capture does not: waiting, error and recovery.",
    study: "Watch an error state and note whether the recovery action is on the same screen.",
  },
  "mobile:component-dock": {
    note: "Navigation with clear targets and a position indicator; useful for checking thumb reach.",
    study: "Test with keyboard and screen reader: does the visual indicator have a semantic equivalent?",
  },
  "mobile:effect-liquid-navigation": {
    note: "Navigation motion that confirms the section change without delaying content.",
    study: "Count the duration and try it with reduced motion enabled.",
  },
  "ai-interfaces:component-ai-prompt-box": {
    note: "A composer with attachments, submission state and shortcuts — the entry point of an AI interface.",
    study: "Confirm the button disables while sending and the text is recoverable after an error.",
  },
  "ai-interfaces:component-streaming-response": {
    note: "A streaming response with explicit state instead of an indefinite spinner.",
    study: "Interrupt a response midway and check whether the received content stays.",
  },
  "ai-interfaces:inspiration-refero": {
    note: "Product references for comparing how other tools expose sources and limits.",
    study: "Find a screen that shows sources or citations and note where they sit relative to the answer.",
  },
  "ai-interfaces:component-shiny-text": {
    note: "Subtle motion to signal activity without simulating progress that does not exist.",
    study: "Turn the animation off: is the state still perceptible?",
  },
  "ecommerce:inspiration-landbook": {
    note: "Product landing pages focused on conversion and proof.",
    study: "Compare the position of price, proof and guarantee across three stores.",
  },
  "ecommerce:inspiration-landingfolio": {
    note: "Real page components, useful for studying trust and shipping sections.",
    study: "Count how many sections answer doubts and how many only repeat the promise.",
  },
  "ecommerce:component-shimmer-button": {
    note: "A button with contained motion; focus remains the primary signal.",
    study: "Test hover, focus and disabled without colour — does the button still communicate state?",
  },
  "ecommerce:effect-glass-cards": {
    note: "Depth for presenting a product without disconnecting the photograph from its context.",
    study: "Check whether the tilt reveals a useful face or only decorates.",
  },
  "experimental:inspiration-godly": {
    note: "Strong art direction with unusual interaction, organised for comparison.",
    study: "Identify each site's rule and the moment it is broken.",
  },
  "experimental:inspiration-awwwards": {
    note: "Broad curation for studying composition, not for copying isolated effects.",
    study: "Choose a site and describe its hierarchy without mentioning the animation.",
  },
  "experimental:effect-flow-field": {
    note: "A local simulation with a visible rule: particles follow a field, not chance.",
    study: "Move the pointer and observe how the rule holds while the field changes.",
  },
  "experimental:effect-rgb-glitch": {
    note: "Distortion with a controllable amount; excess is a decision, not the default.",
    study: "Increase the intensity until the text stops being legible and note the limit.",
  },
  "editorial:inspiration-minimal": {
    note: "Typography and composition with little noise, ideal for studying scale.",
    study: "Measure the difference between headline, standfirst and body across three references.",
  },
  "editorial:inspiration-siteinspire": {
    note: "Selection by style and industry, useful for isolating editorial solutions.",
    study: "Find a page with image and text and note how the caption relates to the photo.",
  },
  "editorial:component-split-text": {
    note: "A grapheme entrance with the original text accessible; motion does not remove content.",
    study: "Enable reduced motion and confirm the sentence remains complete.",
  },
  "editorial:effect-kinetic-type": {
    note: "Type in motion for headlines and video, not for paragraphs.",
    study: "Observe where the animation ends and the text becomes stable for reading.",
  },
  "liquid-glass:effect-liquid-glass": {
    note: "A local demonstration with body, edge and refraction separable in the parameters.",
    study: "Increase refraction and check whether the content behind remains identifiable.",
  },
  "liquid-glass:effect-refraction": {
    note: "Shows the difference between blur and real displacement of the image.",
    study: "Compare edge and centre: is thickness visible at the rim?",
  },
  "liquid-glass:effect-glass-cube": {
    note: "A 3D object with faces and light, for studying glass as material rather than filter.",
    study: "Rotate it and observe where refraction reveals the opposite face.",
  },
  "liquid-glass:component-fluid-orb": {
    note: "An orb with organic deformation that reacts to the pointer without capturing clicks.",
    study: "Confirm the orb stays behind content and pauses off screen.",
  },
  "animation:component-scroll-expand": {
    note: "A scroll-linked transformation that keeps content at the centre of the decision.",
    study: "Scroll slowly and note whether the transformation reveals or merely delays.",
  },
  "animation:component-marquee": {
    note: "Continuous motion with pause on hover; good for lists, bad for essential text.",
    study: "Confirm the pause also works for keyboard and screen readers.",
  },
  "animation:effect-transitions": {
    note: "Continuity between pages with coordinated origin, colour and title.",
    study: "Identify what travels and what disappears; does the new content arrive too late?",
  },
  "animation:effect-microinteractions": {
    note: "Short responses that confirm a gesture without competing with the task.",
    study: "Measure the duration: under 220 ms, confirmation feels immediate.",
  },
  "creative-coding:effect-flow-field": {
    note: "A deterministic flow field with a short trail; the rule is visible in the motion.",
    study: "Change density and force and observe whether the drawing stays legible.",
  },
  "creative-coding:effect-particles": {
    note: "Particles with depth and performance limits, not an infinite swarm.",
    study: "Count how many particles survive on low quality and whether the scene still reads.",
  },
  "creative-coding:effect-matrix-rain": {
    note: "DevDocX's signature effect, useful for studying layers and opacity.",
    study: "Notice how the text stays legible despite the rain behind it.",
  },
  "creative-coding:video-motion-canvas": {
    note: "A programmatic timeline for explaining an animation, not just running it.",
    study: "Compare the visual easing curve with the curve declared in code.",
  },
  "three-d:effect-depth-3d": {
    note: "Perspective and layers that create space without requiring a full engine.",
    study: "Identify the plane that moves slowest and why.",
  },
  "three-d:effect-orbs": {
    note: "Orbs with light and material; good for studying focus and distance.",
    study: "Observe where the specular light sits and whether it explains the curvature.",
  },
  "three-d:component-3d-globe": {
    note: "Procedural geometry applied to data, with contained interaction.",
    study: "Confirm rotation stops when the pointer leaves and labels remain legible.",
  },
  "three-d:video-blender": {
    note: "An open pipeline for producing and exporting the assets the web scene will use.",
    study: "Note the polygon and texture budget before promising the scene on mobile.",
  },
  "motion-graphics:video-remotion": {
    note: "Video as React components: versionable, testable and re-renderable.",
    study: "Find a data-driven sequence and check whether the text keeps pace with the duration.",
  },
  "motion-graphics:video-after-effects": {
    note: "A compositing and curve reference; useful for comparing with a programmatic timeline.",
    study: "Note what requires an artist and what can be generated from code.",
  },
  "motion-graphics:effect-kinetic-type": {
    note: "Kinetic typography with real parameters, for testing rhythm before rendering.",
    study: "Adjust the speed until the text stops being legible and fix that limit.",
  },
  "motion-graphics:effect-holographic-card": {
    note: "A controllable holographic material, useful for openings and product cards.",
    study: "Observe how the foil reacts to tilt without hiding the name.",
  },
  "video:video-remotion": {
    note: "The closest option to a React app when video depends on data.",
    study: "Check how the project handles fonts and images during render.",
  },
  "video:video-motion-canvas": {
    note: "A TypeScript timeline for explaining systems and animations precisely.",
    study: "Compare the legibility of an explanatory scene with a screen recording.",
  },
  "video:video-rive": {
    note: "Interactive state for products and logos, not only a linear file.",
    study: "Identify which parts of the animation respond to input and which are passive.",
  },
  "video:video-ffmpeg": {
    note: "The tool that finishes delivery: codecs, captions and reproducible batches.",
    study: "Note the complete command and confirm the codec with `ffprobe`, not the file name.",
  },
};
