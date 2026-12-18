import { beforeEach, describe, expect, it, vi } from "vitest";

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string) {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.values.set(key, String(value));
  }
  removeItem(key: string) {
    this.values.delete(key);
  }
  clear() {
    this.values.clear();
  }
}

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("localStorage", new MemoryStorage());
  vi.stubGlobal("window", new EventTarget());
});

describe("universal saved store", () => {
  it("migrates legacy favourites without deleting the old key", async () => {
    localStorage.setItem("ddx-favorites", JSON.stringify(["react", "figma"]));
    const { readSaved, LEGACY_FAVORITES_KEY } = await import("@/lib/saved");
    const state = readSaved();
    expect(state.items.map((entry) => entry.ref)).toEqual(["resource:react", "resource:figma"]);
    expect(localStorage.getItem(LEGACY_FAVORITES_KEY)).toContain("react");
    expect(JSON.parse(localStorage.getItem("ddx-saved-v1") ?? "{}").version).toBe(1);
  });

  it("saves and removes a library resource with a stable ref", async () => {
    const { readSaved, toggleSaved, libraryRef } = await import("@/lib/saved");
    toggleSaved(libraryRef("effect-liquid-glass"));
    expect(readSaved().items[0]?.ref).toBe("library:effect-liquid-glass");
    toggleSaved(libraryRef("effect-liquid-glass"));
    expect(readSaved().items).toHaveLength(0);
  });

  it("creates a collection and adds a resource to it", async () => {
    const { readSaved, createCollection, addToCollection, libraryRef } = await import("@/lib/saved");
    createCollection("Portfólio");
    const collection = readSaved().collections[0]!;
    addToCollection(collection.id, libraryRef("component-split-text"));
    const next = readSaved();
    expect(next.collections[0]?.items).toEqual(["library:component-split-text"]);
    expect(next.items.some((entry) => entry.ref === "library:component-split-text")).toBe(true);
  });

  it("exports and imports a versioned file", async () => {
    const { exportSaved, importSaved, readSaved, createCollection, libraryRef, addToCollection } = await import("@/lib/saved");
    createCollection("Vídeo");
    addToCollection(readSaved().collections[0]!.id, libraryRef("video-remotion"));
    const exported = exportSaved();
    expect(JSON.parse(exported).format).toBe("devdocx-saved-library");

    localStorage.clear();
    vi.resetModules();
    const fresh = await import("@/lib/saved");
    const result = fresh.importSaved(exported);
    expect(result.error).toBeUndefined();
    expect(result.state.collections[0]?.name).toBe("Vídeo");
    expect(result.state.collections[0]?.items).toEqual(["library:video-remotion"]);
  });

  it("carries mixer recipes in the file and hands them back on import", async () => {
    const { exportSaved, importSaved, readSaved } = await import("@/lib/saved");
    const exported = exportSaved(readSaved(), { mixers: [{ id: "mx-abc-1234", recipe: { version: 1 } }] });
    expect(JSON.parse(exported).mixers).toHaveLength(1);

    localStorage.clear();
    vi.resetModules();
    const fresh = await import("@/lib/saved");
    const result = fresh.importSaved(exported);
    expect(result.error).toBeUndefined();
    expect(result.mixers).toHaveLength(1);
  });

  it("drops a mixer ref with no recipe from the list and from the board", async () => {
    const { readSaved, createCollection, addToCollection, pruneRefs, libraryRef } = await import("@/lib/saved");
    createCollection("Creative Mixer");
    const board = readSaved().collections[0]!;
    addToCollection(board.id, "mixer:mx-gone" as never);
    addToCollection(board.id, libraryRef("component-split-text"));
    expect(readSaved().collections[0]?.items).toHaveLength(2);

    pruneRefs((ref) => ref !== "mixer:mx-gone");
    const state = readSaved();
    expect(state.items.map((entry) => entry.ref)).toEqual(["library:component-split-text"]);
    expect(state.collections[0]?.items).toEqual(["library:component-split-text"]);
  });

  it("migrates the legacy gallery store into one shared saved store", async () => {
    localStorage.setItem(
      "ddx-gallery-saved-v1",
      JSON.stringify({ "shadcn-ui-x-dialog-focus": { accent: "#336699", speed: 1.4, density: 3, label: "shadcn/ui · dialog-focus" } }),
    );
    const { readSaved } = await import("@/lib/saved");
    const state = readSaved();
    expect(state.items.map((entry) => entry.ref)).toContain("gallery:shadcn-ui-x-dialog-focus");
    expect(state.gallery["shadcn-ui-x-dialog-focus"]).toEqual({
      accent: "#336699",
      speed: 1.4,
      density: 3,
      label: "shadcn/ui · dialog-focus",
    });
    expect(localStorage.getItem("ddx-gallery-saved-v1")).toBeNull();
    expect(JSON.parse(localStorage.getItem("ddx-saved-v1") ?? "{}").gallery["shadcn-ui-x-dialog-focus"].accent).toBe("#336699");
  });

  it("saves, updates, exports and removes a gallery configuration without a parallel key", async () => {
    const { readSaved, toggleGallerySaved, updateGalleryConfig, readGalleryConfig, exportSaved, toggleSaved } = await import("@/lib/saved");
    toggleGallerySaved("shadcn-ui-x-dialog-focus", { accent: "#336699", speed: 1.4, density: 3, label: "Dialog" });
    expect(readGalleryConfig("shadcn-ui-x-dialog-focus")?.density).toBe(3);
    updateGalleryConfig("shadcn-ui-x-dialog-focus", { accent: "#112233", speed: 0.8, density: 1, label: "Dialog" });
    const state = readSaved();
    expect(state.gallery["shadcn-ui-x-dialog-focus"]).toEqual({ accent: "#112233", speed: 0.8, density: 1, label: "Dialog" });
    expect(Object.keys(state.gallery)).toHaveLength(1);
    expect(JSON.parse(exportSaved()).gallery).toHaveProperty("shadcn-ui-x-dialog-focus");
    expect(localStorage.getItem("ddx-gallery-saved-v1")).toBeNull();
    toggleSaved("gallery:shadcn-ui-x-dialog-focus");
    expect(readSaved().gallery["shadcn-ui-x-dialog-focus"]).toBeUndefined();
    expect(readSaved().items).toHaveLength(0);
  });

  it("imports a 0.69.0 saved file with no gallery or mixers field", async () => {
    const legacyFile = JSON.stringify({
      format: "devdocx-saved-library",
      version: 1,
      exportedAt: "2026-12-15T10:00:00.000Z",
      items: [{ ref: "resource:react", addedAt: "2026-12-15T10:00:00.000Z" }],
      collections: [
        {
          id: "c-old",
          name: "Portfólio",
          items: ["resource:react"],
          note: "nota",
          tags: ["beta"],
          createdAt: "2026-12-15T10:00:00.000Z",
          updatedAt: "2026-12-15T10:00:00.000Z",
        },
      ],
    });
    const { importSaved, readSaved } = await import("@/lib/saved");
    const result = importSaved(legacyFile);
    expect(result.error).toBeUndefined();
    expect(result.mixers).toEqual([]);
    expect(readSaved().items.map((entry) => entry.ref)).toEqual(["resource:react"]);
    expect(readSaved().collections[0]).toMatchObject({ id: "c-old", name: "Portfólio", items: ["resource:react"] });
    expect(readSaved().gallery).toEqual({});
  });

  it("reads a 0.69.0 localStorage state without a gallery field and keeps it", async () => {
    localStorage.setItem(
      "ddx-saved-v1",
      JSON.stringify({
        version: 1,
        items: [{ ref: "library:effect-liquid-glass", addedAt: "2026-12-15T10:00:00.000Z" }],
        collections: [{ id: "c-old", name: "Efeitos", items: ["library:effect-liquid-glass"] }],
      }),
    );
    const { readSaved } = await import("@/lib/saved");
    const state = readSaved();
    expect(state.items).toHaveLength(1);
    expect(state.collections[0]?.id).toBe("c-old");
    expect(state.gallery).toEqual({});
  });

  it("rejects invalid JSON without wiping the current state", async () => {
    const { importSaved, createCollection, readSaved } = await import("@/lib/saved");
    createCollection("Importante");
    const before = readSaved();
    const result = importSaved("{not-json");
    expect(result.error).toBeTruthy();
    expect(result.state.collections).toHaveLength(before.collections.length);
  });
});
