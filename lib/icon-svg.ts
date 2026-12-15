/**
 * Allow-list sanitiser for icon SVG bodies.
 *
 * The bodies come from pinned `@iconify-json/*` packages, so the input is
 * trusted today. This module is the second line of defence: if a package is
 * compromised or replaced, the API and the studio must still refuse active
 * content instead of injecting it with `dangerouslySetInnerHTML`.
 *
 * The allow list was derived from the nine installed sets: path, g, circle,
 * rect, ellipse, use, defs and text-free geometry. Anything else — a script, a
 * style, an image, a foreignObject, an event handler, an external href — makes
 * the whole body invalid, so a caller renders nothing rather than something
 * partly broken.
 */

const ALLOWED_TAGS = new Set([
  "path",
  "g",
  "circle",
  "rect",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "use",
  "defs",
  "title",
  "desc",
]);

const ALLOWED_ATTRIBUTES = new Set([
  "d",
  "fill",
  "fill-rule",
  "fill-opacity",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-miterlimit",
  "stroke-dasharray",
  "opacity",
  "clip-rule",
  "clip-path",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x",
  "y",
  "width",
  "height",
  "transform",
  "points",
  "href",
  "id",
  "class",
  "marker-start",
  "marker-mid",
  "marker-end",
  "vector-effect",
  "paint-order",
]);

const TAG = /<\s*(\/?)\s*([a-zA-Z][\w:-]*)([^<>]*?)(\/?)>/g;
const ATTRIBUTE = /([a-zA-Z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const UNSAFE_VALUE = /(?:javascript:|data:|url\s*\(|<|>|&#)/i;

/* The largest body in the installed sets is ~60 KB (a detailed Simple Icons
   mark). The cap stays generous but still bounded, so a malformed package
   cannot push an unbounded string into the response. */
export const MAX_ICON_BODY_LENGTH = 120_000;

/* The length cap alone is not a processing cap: one 120 KB string can still
   contain thousands of elements. These limits bound the work and the output,
   and every real icon is far below them (the largest body is ~60 KB with a
   handful of elements). */
export const MAX_ICON_TAGS = 4_000;
export const MAX_ICON_ATTRIBUTES = 16_000;
export const MAX_ICON_ATTRIBUTE_LENGTH = 65_536;
export const MAX_ICON_OUTPUT_LENGTH = 150_000;

export function sanitizeIconBody(body: string): string | null {
  if (typeof body !== "string" || body.length === 0 || body.length > MAX_ICON_BODY_LENGTH) return null;

  // Reject anything that is not markup this sanitiser understands.
  if (/<!--|<!DOCTYPE|<\?/i.test(body)) return null;
  if (
    /<\s*(script|style|foreignObject|iframe|image|animate|animateMotion|animateTransform|set|a|text|tspan)\b/i.test(
      body,
    )
  ) {
    return null;
  }

  let cursor = 0;
  let openTags = 0;
  let tagCount = 0;
  let attributeCount = 0;
  let out = "";

  for (const match of body.matchAll(TAG)) {
    tagCount += 1;
    if (tagCount > MAX_ICON_TAGS) return null;

    const index = match.index ?? 0;
    const literal = body.slice(cursor, index);
    if (literal.trim().length > 0) return null; // text nodes are not part of a geometry body
    cursor = index + match[0].length;

    const closing = match[1] === "/";
    const name = match[2] ?? "";
    const attributes = match[3] ?? "";
    const selfClosing = match[4] === "/";

    if (!ALLOWED_TAGS.has(name)) return null;

    if (closing) {
      openTags -= 1;
      if (openTags < 0) return null;
      out += `</${name}>`;
      continue;
    }

    // Every attribute must be well formed; leftover text is refused because it
    // can hide a second, malformed attribute from the matcher.
    if (attributes.replace(ATTRIBUTE, "").trim().length > 0) return null;

    let safeAttributes = "";
    for (const attribute of attributes.matchAll(ATTRIBUTE)) {
      const attributeName = attribute[1] ?? "";
      const value = attribute[2] ?? attribute[3] ?? "";
      if (!ALLOWED_ATTRIBUTES.has(attributeName)) return null;
      if (/^on/i.test(attributeName)) return null;
      if (value.length > MAX_ICON_ATTRIBUTE_LENGTH) return null;
      if (attributeName === "href" && !value.startsWith("#")) return null;
      if (UNSAFE_VALUE.test(value)) return null;
      attributeCount += 1;
      if (attributeCount > MAX_ICON_ATTRIBUTES) return null;
      safeAttributes += ` ${attributeName}="${value.replace(/"/g, "&quot;")}"`;
    }

    if (selfClosing) {
      out += `<${name}${safeAttributes}/>`;
    } else {
      openTags += 1;
      out += `<${name}${safeAttributes}>`;
    }
  }

  if (cursor !== body.length || openTags !== 0) return null;
  if (out.length > MAX_ICON_OUTPUT_LENGTH) return null;
  return out;
}
