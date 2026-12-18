import { describe, expect, it } from "vitest";
import { GOAL_BY_ID, goalsForQuery } from "@/lib/goals";
import { INTENT_BY_ID, INTENT_ENTRIES, intentsForQuery, validIntentEntries } from "@/lib/intent-navigator";

describe("navigation by intent", () => {
  it("has ten unique entries with bilingual copy and real goals", () => {
    expect(INTENT_ENTRIES).toHaveLength(10);
    expect(new Set(INTENT_ENTRIES.map((entry) => entry.id)).size).toBe(10);
    expect(validIntentEntries()).toHaveLength(10);
    for (const entry of INTENT_ENTRIES) {
      expect(GOAL_BY_ID.has(entry.goalId), entry.id).toBe(true);
      expect(entry.phrase.pt.length, entry.id).toBeGreaterThan(15);
      expect(entry.phrase.en.length, entry.id).toBeGreaterThan(15);
      expect(entry.outcome.pt.length, entry.id).toBeGreaterThan(20);
      expect(entry.outcome.en.length, entry.id).toBeGreaterThan(20);
      expect(INTENT_BY_ID.get(entry.id)).toBe(entry);
    }
  });

  it("maps every Portuguese phrase to its own goal", () => {
    for (const entry of INTENT_ENTRIES) {
      const goals = goalsForQuery(entry.phrase.pt, 5).map((goal) => goal.id);
      expect(goals, entry.phrase.pt).toContain(entry.goalId);
      const intents = intentsForQuery(entry.phrase.pt, 5).map((item) => item.id);
      expect(intents, entry.phrase.pt).toContain(entry.id);
    }
  });

  it("maps every English phrase to its own goal", () => {
    for (const entry of INTENT_ENTRIES) {
      const goals = goalsForQuery(entry.phrase.en, 5).map((goal) => goal.id);
      expect(goals, entry.phrase.en).toContain(entry.goalId);
    }
  });

  it("returns no duplicate intents and respects the limit", () => {
    const matches = intentsForQuery("Quero criar um site impressionante com vidro líquido", 2);
    expect(matches.length).toBeLessThanOrEqual(2);
    expect(new Set(matches.map((entry) => entry.id)).size).toBe(matches.length);
    expect(intentsForQuery("   ", 3)).toEqual([]);
  });
});
