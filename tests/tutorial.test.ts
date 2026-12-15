import { describe, expect, it } from "vitest";
import { EMPTY_TOUR, TOUR_STEPS, advanceTour, parseTour, resetTour, tourProgress } from "@/lib/tutorial";

function stubStorage() {
  const map = new Map<string, string>();
  globalThis.localStorage = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, String(value)),
    removeItem: (key: string) => void map.delete(key),
    clear: () => map.clear(),
    key: () => null,
    length: 0,
  } as unknown as Storage;
  // The store notifies listeners; there is no DOM in this test, only the event.
  (globalThis as unknown as { window: { dispatchEvent: () => boolean } }).window = {
    dispatchEvent: () => true,
  };
  return map;
}

describe("tutorial — advancing", () => {
  it("reads the stored step, so two quick presses do not lose a step", () => {
    const map = stubStorage();
    resetTour();
    expect(advanceTour()?.step).toBe(1);
    expect(advanceTour()?.step).toBe(2);
    const state = parseTour(map.get("ddx-tour-v1") ?? "");
    expect(state.step).toBe(2);
    expect(state.seen).toEqual(["intent", "search"]);
  });

  it("completes on the ninth advance with every step seen", () => {
    const map = stubStorage();
    resetTour();
    let result = advanceTour();
    for (let index = 0; index < 8; index += 1) result = advanceTour();
    expect(result?.done).toBe(true);
    const state = parseTour(map.get("ddx-tour-v1") ?? "");
    expect(state.status).toBe("done");
    expect(state.seen).toHaveLength(9);
  });
});

describe("tutorial — steps", () => {
  it("has nine unique steps on real routes", () => {
    expect(TOUR_STEPS).toHaveLength(9);
    expect(new Set(TOUR_STEPS.map((step) => step.id)).size).toBe(9);
    for (const step of TOUR_STEPS) {
      expect(step.href.startsWith("/")).toBe(true);
      expect(step.title.pt.length).toBeGreaterThan(3);
      expect(step.title.en.length).toBeGreaterThan(3);
      expect(step.task.pt.length).toBeGreaterThan(10);
      expect(step.verify.en.length).toBeGreaterThan(10);
    }
  });

  it("can survive a missing target: only some steps point at an element", () => {
    expect(TOUR_STEPS.some((step) => step.target)).toBe(true);
    expect(TOUR_STEPS.some((step) => !step.target)).toBe(true);
  });

  it("covers the nine required tasks", () => {
    expect(TOUR_STEPS.map((step) => step.id)).toEqual([
      "intent",
      "search",
      "category",
      "demo",
      "personalise",
      "save",
      "collection",
      "assistant",
      "project",
    ]);
  });
});

describe("tutorial — stored progress", () => {
  it("falls back to the empty state for corrupt or missing data", () => {
    expect(parseTour("")).toEqual(EMPTY_TOUR);
    expect(parseTour("not json")).toEqual(EMPTY_TOUR);
    expect(parseTour("{}")).toEqual(EMPTY_TOUR);
  });

  it("clamps a step outside the range instead of breaking the overlay", () => {
    expect(parseTour(JSON.stringify({ status: "active", step: 999 })).step).toBe(TOUR_STEPS.length - 1);
    expect(parseTour(JSON.stringify({ status: "active", step: -4 })).step).toBe(0);
  });

  it("drops unknown step ids and unknown statuses", () => {
    const state = parseTour(JSON.stringify({ status: "bogus", step: 2, seen: ["intent", "nope", 42] }));
    expect(state.status).toBe("new");
    expect(state.seen).toEqual(["intent"]);
    expect(state.step).toBe(2);
  });

  it("reports progress from the seen steps", () => {
    const state = { ...EMPTY_TOUR, seen: ["intent", "search", "category"] };
    expect(tourProgress(state)).toBe(33);
    expect(tourProgress({ ...EMPTY_TOUR, seen: [] })).toBe(0);
  });
});
