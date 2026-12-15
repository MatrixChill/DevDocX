/**
 * Video playground data.
 *
 * Every preset is drawn by `components/video/video-lab.tsx` on a single canvas
 * at the requested aspect ratio. Nothing is pre-rendered and nothing is
 * promised that the browser cannot do: WebM recording depends on
 * `MediaRecorder`, and PNG export is a single frame at the current time.
 */
export const MOTION_PRESETS = [
  {
    id: "matrix-intro",
    pt: "Intro Matrix",
    en: "Matrix intro",
    hintPt: "Colunas de glifos e um título que descodifica.",
    hintEn: "Columns of glyphs and a title that decodes.",
    duration: 4.2,
  },
  {
    id: "kinetic-title",
    pt: "Título cinético",
    en: "Kinetic title",
    hintPt: "Duas linhas de tipografia em direções opostas.",
    hintEn: "Two type lines moving in opposite directions.",
    duration: 3.6,
  },
  {
    id: "lower-third",
    pt: "Lower third líquido",
    en: "Liquid lower third",
    hintPt: "Placa de vidro com nome e função a entrar.",
    hintEn: "Glass plate with a name and role sliding in.",
    duration: 4,
  },
  {
    id: "rgb-glitch",
    pt: "RGB Glitch",
    en: "RGB glitch",
    hintPt: "Separação de canais e cortes de sinal.",
    hintEn: "Channel separation and signal cuts.",
    duration: 2.8,
  },
  {
    id: "light-sweep",
    pt: "Light Sweep",
    en: "Light sweep",
    hintPt: "Um logótipo atravessado por uma faixa de luz.",
    hintEn: "A wordmark crossed by a band of light.",
    duration: 3.2,
  },
  {
    id: "pixel-dissolve",
    pt: "Pixel Dissolve",
    en: "Pixel dissolve",
    hintPt: "Uma grelha de pixéis que resolve no texto.",
    hintEn: "A grid of pixels resolving into text.",
    duration: 3.4,
  },
  {
    id: "logo-reveal",
    pt: "Revelação de logótipo",
    en: "Logo reveal",
    hintPt: "Anéis ópticos e um wordmark que assenta com brilho.",
    hintEn: "Optical rings and a wordmark settling with a glow.",
    duration: 3.8,
  },
  {
    id: "cinematic-title",
    pt: "Título cinematográfico",
    en: "Cinematic title",
    hintPt: "Barras letterbox, tracking e um subtítulo discreto.",
    hintEn: "Letterbox bars, expanding tracking and a quiet subtitle.",
    duration: 5,
  },
  {
    id: "audio-bars",
    pt: "Visualizador de áudio",
    en: "Audio visualiser",
    hintPt: "Barras espelhadas com amplitude determinística.",
    hintEn: "Mirrored bars with deterministic amplitude.",
    duration: 4,
  },
  {
    id: "product-intro",
    pt: "Intro de produto",
    en: "Product intro",
    hintPt: "Um painel de interface inclinado atravessado por luz.",
    hintEn: "A tilted interface panel crossed by light.",
    duration: 4.6,
  },
  {
    id: "animated-captions",
    pt: "Legendas animadas",
    en: "Animated captions",
    hintPt: "Palavras reveladas ao ritmo da fala, com destaque e placa legível.",
    hintEn: "Words revealed at speech pace, with a highlight and a readable plate.",
    duration: 4.4,
  },
  {
    id: "particle-field",
    pt: "Campo de partículas",
    en: "Particle field",
    hintPt: "Ligações de proximidade e deriva parallax por trás do título.",
    hintEn: "Proximity links and parallax drift behind the title.",
    duration: 4.2,
  },
  {
    id: "liquid-transition",
    pt: "Transição líquida",
    en: "Liquid transition",
    hintPt: "Uma cena entrega o ecrã à seguinte através de uma borda líquida com gotas.",
    hintEn: "One scene hands the frame to the next through a liquid edge with droplets.",
    duration: 5,
  },
  {
    id: "audio-radial",
    pt: "Espectro radial",
    en: "Radial spectrum",
    hintPt: "Um anel de frequências em volta do título, com o centro estável.",
    hintEn: "A ring of frequencies around the title, with a stable centre.",
    duration: 4.6,
  },
  {
    id: "holographic-title",
    pt: "Título holográfico",
    en: "Holographic title",
    hintPt: "Banda iridescente, varrimento e scanlines sobre o título.",
    hintEn: "An iridescent band, sweep and scanlines over the title.",
    duration: 4.4,
  },
  {
    id: "depth-transition",
    pt: "Transição em profundidade",
    en: "Depth transition",
    hintPt: "Painéis que atravessam o ponto de fuga até ao título.",
    hintEn: "Panels crossing the vanishing point into the title.",
    duration: 4.8,
  },
  {
    id: "animated-aurora",
    pt: "Fundo aurora",
    en: "Aurora background",
    hintPt: "Campos de cor em movimento lento com grão.",
    hintEn: "Slow-moving colour fields with grain.",
    duration: 6,
  },
  {
    id: "hud-sequence",
    pt: "Sequência HUD",
    en: "HUD sequence",
    hintPt: "Gauges, leituras e um alvo a estabilizar.",
    hintEn: "Gauges, readouts and a target settling.",
    duration: 5,
  },
  {
    id: "ui-assembly",
    pt: "Interface a montar",
    en: "Interface assembly",
    hintPt: "Painéis de produto que entram e formam um ecrã.",
    hintEn: "Product panels entering and forming one screen.",
    duration: 5.2,
  },
  {
    id: "liquid-logo",
    pt: "Logótipo líquido",
    en: "Liquid logo",
    hintPt: "Gotas metálicas que fundem num anel e revelam a marca.",
    hintEn: "Metal droplets merging into a ring and revealing the mark.",
    duration: 5,
  },
  {
    id: "signature-cinematic",
    pt: "Cinematic Signature",
    en: "Cinematic Signature",
    hintPt: "A composição do Signature Lab: anel de vidro, tipografia, partículas e barra anamórfica.",
    hintEn: "The Signature Lab composition: glass ring, typography, particles and an anamorphic streak.",
    duration: 6,
  },
  {
    id: "product-reveal",
    pt: "Revelação de produto",
    en: "Product Reveal",
    hintPt: "Um produto que entra em cena com luz, sombra e título.",
    hintEn: "A product entering the frame with light, shadow and title.",
    duration: 4.8,
  },
  {
    id: "app-showcase",
    pt: "Mostruário de aplicação",
    en: "App Showcase",
    hintPt: "Ecrãs de aplicação que se montam em perspetiva.",
    hintEn: "App screens assembling in perspective.",
    duration: 5.2,
  },
  {
    id: "feature-presentation",
    pt: "Apresentação de funcionalidade",
    en: "Feature Presentation",
    hintPt: "Uma funcionalidade destacada com zoom e legenda.",
    hintEn: "A feature highlighted with zoom and caption.",
    duration: 4.6,
  },
] as const;

export type MotionPresetId = (typeof MOTION_PRESETS)[number]["id"];

export const MOTION_RATIOS = [
  { id: "16:9", width: 1280, height: 720 },
  { id: "9:16", width: 720, height: 1280 },
  { id: "1:1", width: 900, height: 900 },
] as const;

export type MotionRatio = (typeof MOTION_RATIOS)[number]["id"];

export const MOTION_FONTS = [
  { id: "sans", pt: "Sans", en: "Sans" },
  { id: "serif", pt: "Serif", en: "Serif" },
  { id: "mono", pt: "Mono", en: "Mono" },
] as const;

export type MotionFont = (typeof MOTION_FONTS)[number]["id"];

export const MOTION_EASES = [
  { id: "linear", pt: "Linear", en: "Linear" },
  { id: "smooth", pt: "Suave", en: "Smooth" },
  { id: "snap", pt: "Rápida", en: "Snap" },
] as const;

export type MotionEase = (typeof MOTION_EASES)[number]["id"];

export type MotionPreset = {
  id: string;
  preset: MotionPresetId;
  name: string;
  text: string;
  sub: string;
  accent: string;
  seconds: number;
  ratio: MotionRatio;
  font?: MotionFont;
  ease?: MotionEase;
  scale?: number;
  createdAt: string;
};

export const VIDEO_PRESETS_KEY = "ddx-video-presets-v1";

export function readVideoPresets(): MotionPreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(VIDEO_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { version?: number; presets?: MotionPreset[] };
    if (parsed.version !== 1 || !Array.isArray(parsed.presets)) return [];
    return parsed.presets
      .filter((preset) => typeof preset?.id === "string" && typeof preset?.text === "string")
      .slice(0, 40);
  } catch {
    return [];
  }
}

export function saveVideoPreset(input: Omit<MotionPreset, "id" | "createdAt">): MotionPreset[] {
  const preset: MotionPreset = {
    ...input,
    id: `video-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  const next = [preset, ...readVideoPresets()].slice(0, 40);
  try {
    localStorage.setItem(VIDEO_PRESETS_KEY, JSON.stringify({ version: 1, presets: next }));
  } catch {
    /* private mode: the preset is not persisted */
  }
  return next;
}

export function deleteVideoPreset(id: string): MotionPreset[] {
  const next = readVideoPresets().filter((preset) => preset.id !== id);
  try {
    localStorage.setItem(VIDEO_PRESETS_KEY, JSON.stringify({ version: 1, presets: next }));
  } catch {
    /* ignore */
  }
  return next;
}

/** How to reproduce this frame in code, named honestly per preset. */
export function motionRecipe(preset: MotionPresetId, locale: "pt" | "en") {
  const recipes: Record<MotionPresetId, { pt: string; en: string }> = {
    "matrix-intro": {
      pt: "Canvas 2D com colunas e glifos, ou Remotion (`useCurrentFrame` + `<AbsoluteFill>`). Em edição: títulos gerados com partículas em After Effects ou Blender.",
      en: "Canvas 2D with columns and glyphs, or Remotion (`useCurrentFrame` + `<AbsoluteFill>`). In editing tools: particle-generated titles in After Effects or Blender.",
    },
    "kinetic-title": {
      pt: "Duas camadas com `transform: translateX` e máscara; em vídeo, Motion Canvas ou Remotion com easing por frame.",
      en: "Two layers with `transform: translateX` and a mask; for video, Motion Canvas or Remotion with per-frame easing.",
    },
    "lower-third": {
      pt: "Placa desenhada no canvas com gradiente e transparência. Para vidro real, compõe o lower third sobre a imagem em DaVinci Resolve ou After Effects.",
      en: "A plate drawn on canvas with gradient and transparency. For real glass, composite the lower third over the footage in DaVinci Resolve or After Effects.",
    },
    "rgb-glitch": {
      pt: "Três cópias do texto deslocadas por canal; em vídeo, um effect de channel offset no After Effects ou FFmpeg (`rgbashift`).",
      en: "Three copies of the text offset per channel; for video, a channel-offset effect in After Effects or FFmpeg (`rgbashift`).",
    },
    "light-sweep": {
      pt: "Uma faixa de gradiente recortada pelo texto com `globalCompositeOperation = 'source-in'`; em edição, um sweep de luz com máscara de luminância.",
      en: "A gradient band clipped by the text with `globalCompositeOperation = 'source-in'`; in editing tools, a light sweep with a luminance matte.",
    },
    "pixel-dissolve": {
      pt: "Grelha de células com um limiar por índice; em vídeo, um dissolve em blocos no After Effects ou um filtro de pixelização animado.",
      en: "A grid of cells with a per-index threshold; for video, a block dissolve in After Effects or an animated pixelate filter.",
    },
    "logo-reveal": {
      pt: "Canvas 2D com arcos concêntricos, glow e um wordmark com tracking; em vídeo, um reveal de logótipo no After Effects com máscara radial.",
      en: "Canvas 2D with concentric arcs, glow and a tracked wordmark; for video, a logo reveal in After Effects with a radial matte.",
    },
    "cinematic-title": {
      pt: "Barras letterbox, tracking progressivo e linhas finas; em vídeo, Motion Canvas com easing por frame ou um title tool no DaVinci Resolve.",
      en: "Letterbox bars, progressive tracking and hairline rules; for video, Motion Canvas with per-frame easing or a DaVinci Resolve title tool.",
    },
    "audio-bars": {
      pt: "Barras espelhadas a partir de uma amplitude determinística; para áudio real, analisa as frequências com a Web Audio API e usa o mesmo desenho.",
      en: "Mirrored bars from a deterministic amplitude; for real audio, analyse frequencies with the Web Audio API and reuse the same drawing.",
    },
    "product-intro": {
      pt: "Placa de interface inclinada com gradientes e um sweep de luz; em 3D, um mockup no Blender ou Spline renderizado com alpha.",
      en: "A tilted interface plate with gradients and a light sweep; in 3D, a Blender or Spline mockup rendered with alpha.",
    },
    "animated-captions": {
      pt: "Palavras medidas com `measureText` e reveladas por um limiar temporal; em vídeo, usa legendas queimadas com keyframes por palavra no DaVinci Resolve ou After Effects.",
      en: "Words measured with `measureText` and revealed by a time threshold; for video, burn in per-word keyframed captions in DaVinci Resolve or After Effects.",
    },
    "particle-field": {
      pt: "Partículas determinísticas com ligações de proximidade desenhadas em canvas; em vídeo, um sistema de partículas no Blender, Cavalry ou After Effects com o mesmo número de pontos.",
      en: "Deterministic particles with proximity links drawn on canvas; for video, a particle system in Blender, Cavalry or After Effects using the same point count.",
    },
    "liquid-transition": {
      pt: "Duas cenas no mesmo canvas; a primeira é recortada por um caminho bezier com ruído lento e gotas desenhadas na borda. Em vídeo, uma máscara líquida animada no After Effects ou um `displacementMap` no FFmpeg.",
      en: "Two scenes on one canvas; the first is clipped by a bezier path with slow noise and droplets on the edge. For video, an animated liquid matte in After Effects or a `displacementMap` in FFmpeg.",
    },
    "audio-radial": {
      pt: "Barras radiais a partir de uma amplitude determinística, com o título dentro do anel. Para áudio real, liga a Web Audio API e usa a mesma função de desenho.",
      en: "Radial bars from a deterministic amplitude, with the title inside the ring. For real audio, connect the Web Audio API and reuse the same drawing function.",
    },
    "signature-cinematic": {
      pt: "A mesma função `drawCinematicFrame` do Signature Lab: anel em gradiente, tipografia com tracking, partículas com hash e grão. Em Remotion, reproduz a função por frame; em Motion Canvas, usa a timeline para o tracking e a máscara.",
      en: "The same `drawCinematicFrame` function as the Signature Lab: gradient ring, tracked typography, hashed particles and grain. In Remotion, reproduce the function per frame; in Motion Canvas, drive tracking and the mask from the timeline.",
    },
    "holographic-title": {
      pt: "Gradiente cónico e linear recortado pelo texto, com três cópias desalinhadas e scanlines determinísticas. Em vídeo, um sweep de foil no After Effects ou um shader de holograma no Blender.",
      en: "A conic and linear gradient clipped by the text, with three offset copies and deterministic scanlines. For video, a foil sweep in After Effects or a hologram shader in Blender.",
    },
    "depth-transition": {
      pt: "Painéis desenhados em perspetiva com um ponto de fuga comum; o progresso move a profundidade e a escala. Em 3D, keyframes de câmara no Blender ou um push-in no After Effects.",
      en: "Panels drawn in perspective around a shared vanishing point; progress drives depth and scale. In 3D, Blender camera keyframes or a push-in in After Effects.",
    },
    "animated-aurora": {
      pt: "Gradientes radiais em movimento aditivo sobre negro, com grão para evitar banding. Em vídeo, blobs desfocados animados no After Effects ou volumetria no Blender.",
      en: "Radial gradients moving additively over black, with grain to avoid banding. For video, animated blurred blobs in After Effects or volumetrics in Blender.",
    },
    "hud-sequence": {
      pt: "Arcos, marcas e leituras desenhados por frame a partir de uma fase comum; o alvo fecha no fim. Em vídeo, um HUD no After Effects ou um overlay 3D no Blender.",
      en: "Arcs, ticks and readouts drawn per frame from one shared phase; the target closes at the end. For video, a HUD in After Effects or a 3D overlay in Blender.",
    },
    "ui-assembly": {
      pt: "Cartões com posições e atrasos determinísticos que entram de fora do ecrã. Em vídeo, um mockup de produto animado no After Effects ou uma cena no Blender.",
      en: "Cards with deterministic positions and delays entering from off-screen. For video, an animated product mockup in After Effects or a Blender scene.",
    },
    "liquid-logo": {
      pt: "Gotas desenhadas como círculos com gradiente que convergem num anel, seguidas do wordmark. Em vídeo, metaballs no Blender ou um líquido simulado no After Effects.",
      en: "Droplets drawn as gradient circles converging into a ring, followed by the wordmark. For video, Blender metaballs or a simulated liquid in After Effects.",
    },
    "product-reveal": {
      pt: "Um painel de produto que entra com rotação e luz; em vídeo, um mockup animado no After Effects ou Blender.",
      en: "A product panel entering with rotation and light; for video, an animated mockup in After Effects or Blender.",
    },
    "app-showcase": {
      pt: "Ecrãs de aplicação que se montam em perspetiva; em vídeo, captures animadas no Figma ou After Effects.",
      en: "App screens assembling in perspective; for video, animated captures in Figma or After Effects.",
    },
    "feature-presentation": {
      pt: "Uma funcionalidade destacada com zoom e legenda; em vídeo, um callout animado no After Effects.",
      en: "A feature highlighted with zoom and caption; for video, an animated callout in After Effects.",
    },
  };
  return recipes[preset][locale];
}

export function motionPrompt({
  preset,
  locale,
  text,
  sub,
  accent,
  seconds,
  ratio,
  font = "sans",
  ease = "smooth",
  scale = 1,
}: {
  preset: MotionPresetId;
  locale: "pt" | "en";
  text: string;
  sub: string;
  accent: string;
  seconds: number;
  ratio: MotionRatio;
  font?: MotionFont;
  ease?: MotionEase;
  scale?: number;
}) {
  const name = MOTION_PRESETS.find((entry) => entry.id === preset);
  const label = locale === "en" ? name?.en ?? preset : name?.pt ?? preset;
  const recipe = motionRecipe(preset, locale);
  if (locale === "pt") {
    return [
      `Cria uma animação de ${seconds}s em ${ratio} inspirada em “${label}”.`,
      ``,
      `Texto principal: ${text}`,
      sub ? `Texto secundário: ${sub}` : "",
      `Cor de destaque: ${accent}`,
      `Tipografia: ${font} · easing: ${ease} · escala de exportação: ${scale}×`,
      ``,
      `Técnica: ${recipe}`,
      ``,
      `Requisitos:`,
      `- Loop ou fim determinístico; a composição tem de ser reproduzível a partir de um tempo t.`,
      `- Respeita prefers-reduced-motion com um poster estático.`,
      `- Sem marcas de água e sem assets de terceiros sem licença.`,
      `- Exporta a 30 fps com resolução nativa do formato escolhido.`,
      ``,
      `Critérios de aceitação:`,
      `- O texto está legível em todos os frames, incluindo o primeiro.`,
      `- A animação fecha com o último frame intencional, não a meio de uma transição.`,
      `- Indica a ferramenta usada e o comando de exportação.`,
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    `Create a ${seconds}s ${ratio} animation inspired by “${label}”.`,
    ``,
    `Main text: ${text}`,
    sub ? `Secondary text: ${sub}` : "",
    `Accent colour: ${accent}`,
    `Typography: ${font} · easing: ${ease} · export scale: ${scale}×`,
    ``,
    `Technique: ${recipe}`,
    ``,
    `Requirements:`,
    `- Deterministic loop or ending; the composition must be reproducible from a time t.`,
    `- Respect prefers-reduced-motion with a static poster.`,
    `- No watermarks and no third-party assets without a licence.`,
    `- Export at 30 fps at the native resolution of the chosen format.`,
    ``,
    `Acceptance criteria:`,
    `- The text is readable in every frame, including the first.`,
    `- The animation ends on an intentional frame, not mid-transition.`,
    `- Name the tool used and the export command.`,
  ]
    .filter(Boolean)
    .join("\n");
}
