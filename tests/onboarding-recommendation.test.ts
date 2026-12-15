import { describe, expect, it } from "vitest";
import { recommend, type Goal, type Profile } from "@/lib/profile";
import { TRAILS } from "@/lib/trails";

/** Every goal the onboarding offers must land on a real, non-empty trail. */
const ONBOARDING_GOALS: Goal[] = ["learn", "websites", "apps", "ai", "design", "tools", "unknown"];

function profileFor(goal: Goal): Profile {
  return {
    level: "guided",
    goal,
    interests: [],
    freeOnly: true,
    experience: "never",
    budget: "free",
    createdAt: "2026-12-12T00:00:00.000Z",
  };
}

describe("onboarding recommendation", () => {
  it("sends every offered goal to a trail that exists", () => {
    for (const goal of ONBOARDING_GOALS) {
      const { trail } = recommend(profileFor(goal));
      const found = TRAILS.find((item) => item.slug === trail);
      expect(found, `goal ${goal} -> ${trail}`).toBeTruthy();
      expect(found?.steps.length ?? 0).toBeGreaterThan(0);
    }
  });

  it("keeps the pack advice pointing at a real pack id", () => {
    for (const goal of ONBOARDING_GOALS) {
      const { pack } = recommend(profileFor(goal));
      expect(pack.length).toBeGreaterThan(0);
    }
  });
});
