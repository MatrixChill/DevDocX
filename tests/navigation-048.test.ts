import { describe, expect, it } from "vitest";
import {
  NAV_AREAS,
  missingEnglishNavigation,
  navAreaForPath,
  navItemIsActive,
  pageLabel,
} from "@/lib/navigation";
import { GRAPHICS_MODE_DEFINITIONS, planFor, qualityPatchForMode } from "@/lib/adaptive";

describe("navigation names (0.48)", () => {
  it("separates the universal library from what the visitor saved", () => {
    expect(navAreaForPath("/library").id).toBe("library");
    expect(navAreaForPath("/library/item/anything").id).toBe("library");
    expect(navAreaForPath("/favorites").id).toBe("saved");
    expect(navAreaForPath("/workspace").id).toBe("saved");
    const library = NAV_AREAS.find((area) => area.id === "library");
    const saved = NAV_AREAS.find((area) => area.id === "saved");
    expect(library?.label).toBe("Biblioteca");
    expect(saved?.label).toBe("Guardados");
    expect(library?.href).toBe("/library");
    expect(saved?.href).toBe("/favorites");
    // The same destination cannot be named twice in the rail.
    const railHrefs = NAV_AREAS.filter((area) => area.rail !== false).map((area) => area.href);
    expect(new Set(railHrefs).size).toBe(railHrefs.length);
  });

  it("gives settings its own active area instead of borrowing the library", () => {
    expect(navAreaForPath("/settings").id).toBe("settings");
    expect(pageLabel("/settings", "pt")).toBe("Preferências");
    expect(navItemIsActive("/settings", "/settings")).toBe(true);
    // Settings is reached from the gear, not from a rail slot.
    expect(NAV_AREAS.find((area) => area.id === "settings")?.rail).toBe(false);
  });

  it("keeps every Portuguese destination translatable", () => {
    expect(missingEnglishNavigation()).toEqual([]);
  });
});

describe("graphics quality after leaving Essential (D18)", () => {
  it("restores the default display level when the mode wrote the quality", () => {
    expect(qualityPatchForMode("essential", "mode")).toEqual({ quality: "off", origin: "mode" });
    expect(qualityPatchForMode("auto", "mode")).toEqual({ quality: "balanced", origin: null });
    expect(qualityPatchForMode("economy", "mode").quality).toBe("reduced");
  });

  it("never overwrites a manual quality choice", () => {
    expect(qualityPatchForMode("auto", "manual")).toEqual({ quality: null, origin: "manual" });
  });

  it("keeps automatic mode derived from measurement, not from a fixed quality", () => {
    expect(GRAPHICS_MODE_DEFINITIONS.auto.quality).toBeNull();
    const plan = planFor("auto", "medium");
    expect(plan.mode).toBe("auto");
    expect(plan.preview).toBe("live");
    expect(GRAPHICS_MODE_DEFINITIONS.essential.maxLiveStages).toBe(0);
  });
});
