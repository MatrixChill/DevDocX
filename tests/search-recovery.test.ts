import { describe, expect, it } from "vitest";
import { assistantHref, correctQuery, recoverSearch } from "@/lib/search-recovery";

describe("search recovery", () => {
  it("suggests a correction for a likely typo", () => {
    const corrected = correctQuery("reakt");
    expect(corrected).not.toBeNull();
    expect(corrected?.toLowerCase()).toContain("react");
  });

  it("turns a natural futuristic-site query into real, labelled paths", () => {
    const recovery = recoverSearch("quero criar um site futurista com bolas de vidro animadas", "pt");
    expect(recovery.honest).toBe(false);
    expect(recovery.groups.length).toBeGreaterThan(0);
    const labels = recovery.groups.flatMap((group) => group.items.map((item) => item.label.toLowerCase()));
    expect(labels.some((label) => label.includes("glass") || label.includes("orb") || label.includes("three"))).toBe(true);
    expect(recovery.reformulations.length).toBeGreaterThan(0);
  });

  it("routes an ethical-hacking query to defensive learning and authorised labs", () => {
    const recovery = recoverSearch("quero aprender hacking ético", "pt");
    expect(recovery.groups.some((group) => group.id === "trails")).toBe(true);
    const resources = recovery.groups
      .flatMap((group) => group.items)
      .filter((item) => item.kind === "resource" && item.href.startsWith("/resources/"));
    expect(resources.every((item) => !item.href.includes("threat-analysis"))).toBe(true);
  });

  it("says honestly when there is no useful match", () => {
    const recovery = recoverSearch("zqvx plok", "pt");
    expect(recovery.honest).toBe(true);
    expect(recovery.groups.some((group) => group.id === "near" && group.items.length > 0)).toBe(false);
  });

  it("does not present a partial match as an exact result", () => {
    const recovery = recoverSearch("shader", "pt");
    for (const group of recovery.groups) {
      expect(group.note.pt.length).toBeGreaterThan(10);
      expect(group.note.en.length).toBeGreaterThan(10);
    }
  });

  it("builds a local assistant link from the query", () => {
    expect(assistantHref("liquid glass")).toBe("/assistant?q=liquid%20glass");
  });
});
