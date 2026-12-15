/** English sentences for the Effect Atlas discovery intents. */
export type IntentCopyEn = { question: string; why: string; combination: string };

export const EFFECT_INTENT_COPY: Record<string, IntentCopyEn> = {
  pointer: {
    question: "I want elements to follow the pointer.",
    why: "Light, tilt and magnetism add relief without turning every interaction into a trap.",
    combination: "Ambient light explains where the card's relief comes from.",
  },
  text: {
    question: "I want animated letters.",
    why: "Headlines can enter word by word or reveal through a gradient; body text stays still so it can be read.",
    combination: "The headline gets its own entrance while the button answers the gesture, without competing with reading.",
  },
  transitions: {
    question: "I want impressive page transitions.",
    why: "Navigation can reveal continuity — title, colour and click origin — without delaying the content.",
    combination: "The transition carries the section colour and navigation keeps the indicator in the right place.",
  },
  glass: {
    question: "I want glass effects.",
    why: "Glass is a material, not a filter: a translucent body, a refracting rim and contrast measured underneath.",
    combination: "The translucent body and displaced rim become one coherent lens instead of two loose layers.",
  },
  particles: {
    question: "I want particles.",
    why: "Particles give an empty background depth, as long as they stay behind the text and stop off screen.",
    combination: "Particles provide scale and the interactive background answers the cursor with soft light.",
  },
  depth: {
    question: "I want to create depth.",
    why: "Perspective, shadows and parallax layers make a flat grid feel like a space.",
    combination: "The tilted plane creates the space and the orb provides a light source with distance.",
  },
  backgrounds: {
    question: "I want interactive backgrounds.",
    why: "A background can answer the cursor and scroll without capturing clicks or lowering text contrast.",
    combination: "The aurora sets the base colour and the interactive grid adds a local response to the pointer.",
  },
  apple: {
    question: "I want animations similar to Apple's.",
    why: "The feeling comes from continuity and restraint: short springs, glass with a purpose and nothing competing with content.",
    combination: "Navigation gains continuity and controls confirm every gesture in under 220 ms.",
  },
  futuristic: {
    question: "I want a futuristic experience.",
    why: "Matrix, shaders and orbs work when science fiction serves orientation, not when it covers the text.",
    combination: "The rain supplies the data background and the orb gives a luminous focus with hierarchy.",
  },
  showpiece: {
    question: "I want impressive effects for my site.",
    why: "A graphic moment works when it has a job: give the opening scale, prove a material or pull attention to the main action.",
    combination: "The shader sets the environment and the orb supplies an object with material and light, not a decorative backdrop.",
  },
  "video-intro": {
    question: "I want to create an intro for a video.",
    why: "A short intro needs one visual idea, a rhythm and a legible ending; effects without a storyboard become noise in the first seconds.",
    combination: "The type carries the name and the transition hands over to the content without a hard cut.",
  },
  logo: {
    question: "I want to animate a logo.",
    why: "An animated mark must remain recognisable on its last frame; the motion extends the geometry instead of masking it.",
    combination: "The geometry enters and the wordmark reveals over the same duration, so the two do not compete.",
  },
  portfolio: {
    question: "I want inspiration for a portfolio.",
    why: "A portfolio convinces through evidence: project, decision and result. Motion only starts after the grid makes the work clear.",
    combination: "Depth gives the work a stage and the transition keeps continuity between projects.",
  },
  cinematic: {
    question: "I want a cinematic transition.",
    why: "Cinema is continuity: camera, light and sound must arrive together. A long transition unrelated to the content reads as a delay.",
    combination: "A camera move in depth and an environment shader make the cut feel like a change of shot.",
  },
  "glass-object": {
    question: "I want a 3D glass object.",
    why: "3D glass needs thickness, refraction and a directional light source; blur over a flat shape does not produce the material.",
    combination: "The cube supplies a body with faces and refraction offsets what sits behind it, revealing thickness.",
  },
  navigation: {
    question: "I want to improve navigation.",
    why: "Good navigation answers three questions: where am I, where can I go and what happens when I click.",
    combination: "The indicator shows the current position and the transition confirms the section change.",
  },
};
