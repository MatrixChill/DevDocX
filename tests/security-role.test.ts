import { describe, expect, it } from "vitest";
import { securityLayer, securityLayerLabel } from "@/lib/security-role";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";

const row = (slug: string) => {
  const resource = RESOURCE_BY_SLUG.get(slug);
  expect(resource, slug).toBeTruthy();
  return resource!;
};

describe("security layers", () => {
  it("separates a language from an engine, a rule set and an external service", () => {
    expect(securityLayer(row("rust"))).toBe("language");
    expect(securityLayer(row("c-sharp"))).toBe("language");
    expect(securityLayer(row("clamav"))).toBe("engine");
    expect(securityLayer(row("yara"))).toBe("rules");
    expect(securityLayer(row("virustotal"))).toBe("intel");
  });

  it("returns null outside security and languages", () => {
    expect(securityLayer(row("sqlite"))).toBeNull();
    expect(securityLayer({ category: "design/effects", tags: ["glass"], name: "Glass" })).toBeNull();
  });

  it("labels each layer in both languages", () => {
    expect(securityLayerLabel("rules", "pt")).toBe("Regras de deteção");
    expect(securityLayerLabel("rules", "en")).toBe("Detection rules");
  });
});
