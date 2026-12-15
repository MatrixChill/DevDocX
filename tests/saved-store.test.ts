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

  it("rejects invalid JSON without wiping the current state", async () => {
    const { importSaved, createCollection, readSaved } = await import("@/lib/saved");
    createCollection("Importante");
    const before = readSaved();
    const result = importSaved("{not-json");
    expect(result.error).toBeTruthy();
    expect(result.state.collections).toHaveLength(before.collections.length);
  });
});
