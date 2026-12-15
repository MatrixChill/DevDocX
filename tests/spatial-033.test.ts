import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COMPONENT_BY_ID, DESIGN_COMPONENTS } from "@/lib/components";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";
import { LIBRARY_ITEMS } from "@/lib/library";

const demoSource = readFileSync(
  path.join(process.cwd(), "components", "design", "component-demo.tsx"),
  "utf8",
);

const threePage = readFileSync(path.join(process.cwd(), "app", "library", "3d", "page.tsx"), "utf8");

const FUNCTIONAL_DEMOS = ["liquid-button", "tooltip", "search", "carousel", "chat", "form"] as const;
const SPATIAL_EFFECTS = [
  "crystal-lattice",
  "ringed-planet",
  "procedural-terrain",
  "torus-knot",
] as const;

describe("0.33 creative expansion", () => {
  it("registers the functional components with a real local demo", () => {
    const components = DESIGN_COMPONENTS.filter((component) =>
      (FUNCTIONAL_DEMOS as readonly string[]).includes(component.demo),
    );
    expect(components.length).toBe(FUNCTIONAL_DEMOS.length);
    for (const demo of FUNCTIONAL_DEMOS) {
      const component = components.find((entry) => entry.demo === demo);
      expect(component, demo).toBeDefined();
      expect(demoSource.includes(`case "${demo}"`), demo).toBe(true);
      expect(component!.usage.length, demo).toBeGreaterThan(20);
      expect(component!.sourceUrl.startsWith("https://"), demo).toBe(true);
      expect(COMPONENT_BY_ID.has(component!.id), demo).toBe(true);
    }
  });

  it("registers four WebGL effects and lists them in the 3D gallery", () => {
    for (const id of SPATIAL_EFFECTS) {
      const effect = EFFECT_BY_ID.get(id);
      expect(effect, id).toBeDefined();
      expect(effect!.tier, id).toBe("webgl");
      expect(demoSource.includes(`case "${effect!.demo}"`), id).toBe(true);
      expect(threePage.includes(`"effect-${id}"`), id).toBe(true);
      expect(effect!.technique, id).toMatch(/three\.js/i);
    }
    // The gallery keeps the older entries too: the new four are an addition.
    const listed = threePage.match(/"effect-[a-z-]+"/g) ?? [];
    expect(listed.length).toBeGreaterThanOrEqual(13);
  });

  it("gives every new entry Portuguese and English editorial copy", () => {
    const items = [
      ...LIBRARY_ITEMS.filter((entry) =>
        (FUNCTIONAL_DEMOS as readonly string[]).includes(entry.demo ?? ""),
      ),
      ...SPATIAL_EFFECTS.map((id) => LIBRARY_ITEMS.find((entry) => entry.id === `effect-${id}`)),
    ];
    expect(items.length).toBe(FUNCTIONAL_DEMOS.length + SPATIAL_EFFECTS.length);
    for (const item of items) {
      expect(item, "item").toBeDefined();
      expect(item!.descriptionPt.length, item!.id).toBeGreaterThan(40);
      expect(item!.descriptionEn, item!.id).toBeTruthy();
      expect(item!.translated, item!.id).toBe(true);
      expect(item!.preview, item!.id).toBe("interactive");
    }
  });
});
