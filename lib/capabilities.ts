/**
 * Feature detection with an honest fallback for every gap.
 *
 * The rule is progressive enhancement: the page never depends on a graphics
 * feature to reach search, documentation, favourites, the workspace or the
 * assistant. Detection is deliberately narrow and local; nothing is collected,
 * stored remotely or used as a fingerprint.
 *
 * `webgl` and `webgl2` stay "unverified" until a component that already needs a
 * context probes it. Detection never creates a context on its own: compiling a
 * shader to answer a question would cost exactly what the check tries to save.
 */

export const CAPABILITY_IDS = [
  "canvas2d",
  "webgl",
  "webgl2",
  "backdropFilter",
  "viewTransitions",
  "crossDocumentTransitions",
  "mediaRecorder",
  "webm",
  "avif",
  "webp",
  "pointerEvents",
  "touch",
  "containerQueries",
  "offscreenCanvas",
  "intersectionObserver",
  "resizeObserver",
  "localStorage",
  "reducedMotion",
  "saveData",
] as const;

export type CapabilityId = (typeof CAPABILITY_IDS)[number];
export type CapabilityState = "supported" | "unsupported" | "unverified";
export type Capabilities = Record<CapabilityId, CapabilityState>;

export const UNVERIFIED_CAPABILITIES: Capabilities = Object.fromEntries(
  CAPABILITY_IDS.map((id) => [id, "unverified"]),
) as Capabilities;

/** Result of an explicit probe; the caller owns when this cost is acceptable. */
export type WebGLProbe = { webgl: boolean; webgl2: boolean; software: boolean };

const SOFTWARE_PATTERNS = /swiftshader|llvmpipe|software|basic render|microsoft basic/i;

export function isSoftwareRenderer(renderer: string | null | undefined): boolean {
  return typeof renderer === "string" && SOFTWARE_PATTERNS.test(renderer);
}

function readRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): string | null {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (!ext) return null;
    return String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? "");
  } catch {
    return null;
  }
}

function release(gl: WebGLRenderingContext | WebGL2RenderingContext | null) {
  if (!gl) return;
  try {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    /* the context disappears with the canvas anyway */
  }
}

/**
 * Creates two short-lived contexts to answer a direct question, then releases
 * them. Only call this from an explicit action (for example a "check" button).
 */
export function probeWebGL(): WebGLProbe {
  if (typeof document === "undefined") return { webgl: false, webgl2: false, software: false };
  let software = false;
  const first = document.createElement("canvas");
  const second = document.createElement("canvas");
  let gl2: WebGL2RenderingContext | null = null;
  let gl1: WebGLRenderingContext | null = null;
  try {
    gl2 = first.getContext("webgl2");
    gl1 = second.getContext("webgl");
    const renderer = readRenderer(gl2 ?? gl1!);
    software = isSoftwareRenderer(renderer);
  } catch {
    /* treated below as unsupported */
  }
  const result = { webgl: Boolean(gl1 || gl2), webgl2: Boolean(gl2), software };
  release(gl2);
  release(gl1);
  return result;
}

const BACKDROP =
  typeof CSS !== "undefined" && typeof CSS.supports === "function"
    ? CSS.supports("backdrop-filter", "blur(1px)") || CSS.supports("-webkit-backdrop-filter", "blur(1px)")
    : null;

function mediaType(type: string): boolean {
  try {
    return typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type);
  } catch {
    return false;
  }
}

function toDataUrl(type: string): boolean {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL(type, 0.5).startsWith(`data:image/${type.split("/")[1]}`);
  } catch {
    return false;
  }
}

function supportsStorage(): boolean {
  try {
    const key = "__ddx_probe__";
    window.localStorage.setItem(key, "1");
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/** Real browser checks. Cheap; WebGL is included only when unavailable APIs say so. */
export function detectCapabilities(): Capabilities {
  if (typeof window === "undefined" || typeof document === "undefined") return UNVERIFIED_CAPABILITIES;

  const canvas = document.createElement("canvas");
  const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;

  return {
    canvas2d: typeof canvas.getContext === "function" ? "supported" : "unsupported",
    // Not probed here by design: see the module comment.
    webgl: "unverified",
    webgl2: "unverified",
    backdropFilter: BACKDROP === null ? "unverified" : BACKDROP ? "supported" : "unsupported",
    viewTransitions: "startViewTransition" in document ? "supported" : "unsupported",
    crossDocumentTransitions: "unverified",
    mediaRecorder: typeof MediaRecorder !== "undefined" ? "supported" : "unsupported",
    webm: typeof MediaRecorder === "undefined" ? "unsupported" : mediaType("video/webm;codecs=vp9") ? "supported" : "unsupported",
    avif: toDataUrl("image/avif") ? "supported" : "unsupported",
    webp: toDataUrl("image/webp") ? "supported" : "unsupported",
    pointerEvents: "PointerEvent" in window ? "supported" : "unsupported",
    touch: coarse || (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0) ? "supported" : "unsupported",
    containerQueries:
      typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("container-type", "inline-size")
        ? "supported"
        : "unsupported",
    offscreenCanvas: typeof OffscreenCanvas !== "undefined" ? "supported" : "unsupported",
    intersectionObserver: typeof IntersectionObserver !== "undefined" ? "supported" : "unsupported",
    resizeObserver: typeof ResizeObserver !== "undefined" ? "supported" : "unsupported",
    localStorage: supportsStorage() ? "supported" : "unsupported",
    reducedMotion:
      typeof window.matchMedia === "function" ? (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "supported" : "unsupported") : "unverified",
    saveData:
      typeof navigator !== "undefined" && Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)
        ? "supported"
        : "unsupported",
  };
}

export type CapabilityCopy = { label: { pt: string; en: string }; alternative: { pt: string; en: string } | null };

/** What the interface does when a feature is missing. Not a promise: an action. */
export const CAPABILITY_COPY: Record<CapabilityId, CapabilityCopy> = {
  canvas2d: {
    label: { pt: "Canvas 2D", en: "Canvas 2D" },
    alternative: { pt: "Sem canvas: posters estáticos e o conteúdo completo.", en: "Without canvas: static posters and all content." },
  },
  webgl: {
    label: { pt: "WebGL", en: "WebGL" },
    alternative: { pt: "Demonstrações em Canvas 2D, CSS ou poster real.", en: "Canvas 2D, CSS or a real poster instead." },
  },
  webgl2: {
    label: { pt: "WebGL 2", en: "WebGL 2" },
    alternative: { pt: "Shaders simples em WebGL 1 ou poster.", en: "Simple shaders on WebGL 1, or a poster." },
  },
  backdropFilter: {
    label: { pt: "Desfoque de fundo", en: "Backdrop blur" },
    alternative: { pt: "Superfícies opacas com o mesmo layout.", en: "Opaque surfaces with the same layout." },
  },
  viewTransitions: {
    label: { pt: "View Transitions", en: "View Transitions" },
    alternative: { pt: "Transição CSS curta, sem perda de estado.", en: "A short CSS transition, with no lost state." },
  },
  crossDocumentTransitions: {
    label: { pt: "Transições entre documentos", en: "Cross-document transitions" },
    alternative: { pt: "A navegação normal do browser mantém-se.", en: "Normal browser navigation stays." },
  },
  mediaRecorder: {
    label: { pt: "Gravação de vídeo", en: "Video recording" },
    alternative: { pt: "Exportação PNG, JSON e parâmetros reais.", en: "PNG, JSON and real parameter export." },
  },
  webm: {
    label: { pt: "WebM (VP9)", en: "WebM (VP9)" },
    alternative: { pt: "Escolhe outro formato suportado ou exporta imagens.", en: "Pick another supported format or export images." },
  },
  avif: {
    label: { pt: "Imagens AVIF", en: "AVIF images" },
    alternative: { pt: "WebP ou PNG, servidos pelo mesmo elemento.", en: "WebP or PNG, served by the same element." },
  },
  webp: {
    label: { pt: "Imagens WebP", en: "WebP images" },
    alternative: { pt: "PNG como origem de recurso.", en: "PNG as the fallback source." },
  },
  pointerEvents: {
    label: { pt: "Eventos de ponteiro", en: "Pointer events" },
    alternative: { pt: "Controlos explícitos por toque e teclado.", en: "Explicit touch and keyboard controls." },
  },
  touch: {
    label: { pt: "Toque", en: "Touch" },
    alternative: { pt: "Rato e teclado com as mesmas funções.", en: "Mouse and keyboard with the same functions." },
  },
  containerQueries: {
    label: { pt: "Container queries", en: "Container queries" },
    alternative: { pt: "Grelhas por largura de ecrã.", en: "Viewport-width grids." },
  },
  offscreenCanvas: {
    label: { pt: "OffscreenCanvas", en: "OffscreenCanvas" },
    alternative: { pt: "Desenho no canvas principal.", en: "Drawing on the main canvas." },
  },
  intersectionObserver: {
    label: { pt: "IntersectionObserver", en: "IntersectionObserver" },
    alternative: { pt: "As demonstrações carregam só a pedido.", en: "Demonstrations load only on request." },
  },
  resizeObserver: {
    label: { pt: "ResizeObserver", en: "ResizeObserver" },
    alternative: { pt: "Redesenho na alteração da janela.", en: "Redraw on window resize." },
  },
  localStorage: {
    label: { pt: "Armazenamento local", en: "Local storage" },
    alternative: { pt: "Preferências apenas nesta sessão.", en: "Preferences last for this session only." },
  },
  reducedMotion: {
    label: { pt: "Movimento reduzido", en: "Reduced motion" },
    alternative: { pt: "Respeitado: uma composição estática.", en: "Respected: one static composition." },
  },
  saveData: {
    label: { pt: "Poupança de dados", en: "Data saver" },
    alternative: { pt: "Pré-visualizações carregam a pedido.", en: "Previews load on request." },
  },
};

export type CapabilityNote = {
  id: CapabilityId;
  state: CapabilityState;
  label: string;
  alternative: string | null;
};

/** Compact list for a settings screen or a support page. */
export function capabilityNotes(capabilities: Capabilities, locale: "pt" | "en"): CapabilityNote[] {
  return CAPABILITY_IDS.map((id) => {
    const copy = CAPABILITY_COPY[id];
    return {
      id,
      state: capabilities[id],
      label: copy.label[locale],
      alternative: capabilities[id] === "supported" || !copy.alternative ? null : copy.alternative[locale],
    };
  });
}

/**
 * Which planned feature the site must avoid right now. `true` means "use the
 * fallback": the value is the question the UI asks before mounting an engine.
 */
export function shouldUseFallback(capabilities: Capabilities, feature: "webgl" | "glass" | "transition" | "video"): boolean {
  if (feature === "webgl") return capabilities.webgl === "unsupported" || capabilities.canvas2d === "unsupported";
  if (feature === "glass") return capabilities.backdropFilter === "unsupported";
  if (feature === "transition") return capabilities.viewTransitions === "unsupported";
  return capabilities.mediaRecorder === "unsupported" || capabilities.webm === "unsupported";
}
