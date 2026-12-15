import { describe, expect, it } from "vitest";
import { TRAILS } from "@/lib/trails";
import { TRAIL_NOTES } from "@/lib/trail-notes";

describe("trail teaching notes", () => {
  it("every trail has prerequisites, an exercise and at least two pitfalls", () => {
    for (const trail of TRAILS) {
      const notes = TRAIL_NOTES[trail.slug];
      if (!notes) throw new Error(`notes missing for ${trail.slug}`);
      expect(notes.prerequisites.length).toBeGreaterThan(0);
      expect(notes.exercise.length).toBeGreaterThan(40);
      expect(notes.pitfalls.length).toBeGreaterThanOrEqual(2);
      for (const pitfall of notes.pitfalls) {
        expect(pitfall.problem.length).toBeGreaterThan(5);
        expect(pitfall.fix.length).toBeGreaterThan(20);
      }
    }
  });

  it("has no notes for trails that do not exist", () => {
    const slugs = new Set(TRAILS.map((trail) => trail.slug));
    for (const slug of Object.keys(TRAIL_NOTES)) expect(slugs.has(slug)).toBe(true);
  });
});
