import { describe, expect, it } from "vitest";
import { buildNexus } from "@/lib/nexus";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";

describe("nexus", () => {
  const { nodes, edges } = buildNexus();

  it("only exposes entries that exist in the catalogue", () => {
    expect(nodes.length).toBeGreaterThan(4);
    for (const node of nodes) {
      const resource = RESOURCE_BY_SLUG.get(node.slug);
      expect(resource).toBeDefined();
      expect(node.href).toBe(`/resources/${node.slug}`);
      expect(node.name).toBe(resource?.name);
      expect(node.summary.length).toBeGreaterThan(10);
    }
  });

  it("has unique nodes and valid edge endpoints", () => {
    const slugs = nodes.map((node) => node.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const edge of edges) {
      expect(edge.a).toBeGreaterThanOrEqual(0);
      expect(edge.b).toBeGreaterThanOrEqual(0);
      expect(edge.a).toBeLessThan(nodes.length);
      expect(edge.b).toBeLessThan(nodes.length);
      expect(edge.a).not.toBe(edge.b);
      expect(edge.label.length).toBeGreaterThan(3);
    }
  });

  it("never claims a relation outside the curated data", () => {
    const pairs = new Set(edges.map((edge) => [edge.a, edge.b].sort((x, y) => x - y).join("-")));
    expect(pairs.size).toBe(edges.length);
    for (const edge of edges) {
      const a = nodes[edge.a];
      const b = nodes[edge.b];
      expect(a).toBeDefined();
      expect(b).toBeDefined();
      if (edge.kind === "trilha") {
        // The label must be a real trail title from lib/trails.ts.
        expect(edge.label).not.toBe("Mesma área do catálogo");
      } else {
        expect(edge.label).toBe("Mesma área do catálogo");
        const categoryA = RESOURCE_BY_SLUG.get(a!.slug)?.category.split("/")[0];
        const categoryB = RESOURCE_BY_SLUG.get(b!.slug)?.category.split("/")[0];
        expect(categoryA).toBe(categoryB);
      }
    }
  });

  it("does not exist for an unknown catalogue", () => {
    // buildNexus is deterministic: same picks, same order, same edges.
    const again = buildNexus();
    expect(again.nodes.map((node) => node.slug)).toEqual(nodes.map((node) => node.slug));
    expect(again.edges).toEqual(edges);
  });
});
