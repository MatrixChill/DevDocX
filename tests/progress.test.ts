import { describe, expect, it } from "vitest";
import { TRAILS } from "@/lib/trails";
import { completedCount, resumeCandidate } from "@/lib/progress";

const CARDS = TRAILS.map((trail) => ({ slug: trail.slug, steps: trail.steps }));

describe("trail resume card (D14)", () => {
  it("never appears for a trail with no completed steps, on any card", () => {
    expect(resumeCandidate({}, CARDS)).toBeNull();
    for (const trail of TRAILS) {
      expect(resumeCandidate({ [trail.slug]: [] }, CARDS), trail.slug).toBeNull();
    }
  });

  it("never appears for a finished trail, on any card", () => {
    for (const trail of TRAILS) {
      const all = trail.steps.map((_, index) => index);
      expect(resumeCandidate({ [trail.slug]: all }, CARDS), trail.slug).toBeNull();
    }
  });

  it("appears for every trail as soon as one step is done and one remains", () => {
    for (const trail of TRAILS) {
      const candidate = resumeCandidate({ [trail.slug]: [0] }, CARDS);
      expect(candidate, trail.slug).toEqual({
        slug: trail.slug,
        done: 1,
        total: trail.steps.length,
      });
    }
  });

  it("picks the in-progress trail with the most completed steps", () => {
    const [first, second] = TRAILS;
    expect(first && second).toBeTruthy();
    const progress = {
      [first!.slug]: [0],
      [second!.slug]: [0, 1, 2],
    };
    const candidate = resumeCandidate(progress, CARDS);
    expect(candidate?.slug).toBe(second!.slug);
    expect(candidate?.done).toBe(completedCount(progress, second!.slug));
  });
});
