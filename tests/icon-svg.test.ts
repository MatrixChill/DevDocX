import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MAX_ICON_ATTRIBUTE_LENGTH,
  MAX_ICON_BODY_LENGTH,
  MAX_ICON_TAGS,
  sanitizeIconBody,
} from "@/lib/icon-svg";

describe("icon SVG sanitiser", () => {
  it("keeps the geometry the nine installed sets actually use", () => {
    const bodies = [
      '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12h18"/>',
      '<g fill="currentColor"><circle cx="12" cy="12" r="3"/><rect x="2" y="2" width="4" height="4" rx="1"/></g>',
      '<g fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M0 0h24v24H0z" opacity=".4"/></g>',
      '<defs><path id="a" d="M0 0h10v10z"/></defs><use href="#a" x="2" y="2"/>',
      '<ellipse cx="6" cy="6" rx="4" ry="2" transform="rotate(15 6 6)"/>',
      '<polyline points="0,0 4,4 8,0" stroke-dasharray="2 2"/>',
    ];
    for (const body of bodies) {
      expect(sanitizeIconBody(body), body).not.toBeNull();
    }
  });

  it("refuses active content instead of injecting it", () => {
    const hostile = [
      '<script>alert(1)</script>',
      '<path d="M0 0" onclick="alert(1)"/>',
      '<path d="M0 0"><animate attributeName="d" to="M1 1"/></path>',
      '<foreignObject><div>text</div></foreignObject>',
      '<image href="https://example.com/x.png"/>',
      '<use href="https://example.com/x#a"/>',
      '<path d="M0 0" style="background:url(https://example.com)"/>',
      '<a href="javascript:alert(1)"><path d="M0 0"/></a>',
      '<path d="M0 0" fill="javascript:alert(1)"/>',
      '<path d="M0 0" data-x="1"/>',
      '<!-- comment --><path d="M0 0"/>',
      '<path d="M0 0">text</path>',
      '<g><path d="M0 0"/></g></g>',
      "",
    ];
    for (const body of hostile) {
      expect(sanitizeIconBody(body), body).toBeNull();
    }
  });

  it("bounds the work a single body can cause", () => {
    // Many small elements: under the length cap, over the element cap.
    const manyTags = `<g>${'<circle cx="1" cy="1" r="1"/>'.repeat(MAX_ICON_TAGS + 1)}</g>`;
    expect(manyTags.length).toBeLessThan(MAX_ICON_BODY_LENGTH);
    expect(sanitizeIconBody(manyTags)).toBeNull();

    // One enormous attribute value: under the length cap, over the value cap.
    const longPath = `<path d="${"M0 0".repeat(Math.ceil(MAX_ICON_ATTRIBUTE_LENGTH / 4) + 1)}"/>`;
    expect(longPath.length).toBeLessThan(MAX_ICON_BODY_LENGTH);
    expect(sanitizeIconBody(longPath)).toBeNull();

    // A body just under the element cap still passes.
    const allowed = `<g>${'<circle cx="1" cy="1" r="1"/>'.repeat(MAX_ICON_TAGS - 2)}</g>`;
    expect(sanitizeIconBody(allowed)).not.toBeNull();
  });

  it("accepts every body in the lucide package", () => {
    const file = JSON.parse(
      readFileSync("node_modules/@iconify-json/lucide/icons.json", "utf8"),
    ) as { icons: Record<string, { body: string }> };
    const rejected: string[] = [];
    for (const [name, icon] of Object.entries(file.icons)) {
      if (sanitizeIconBody(icon.body) === null) rejected.push(name);
    }
    expect(rejected).toEqual([]);
  });
});
