import { describe, expect, it } from "vitest";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";
import { INSPIRATION_COLLECTIONS, INSPIRATION_COLLECTION_BY_ID } from "@/lib/inspiration-collections";
import { INSPIRATION_PICKS_EN } from "@/lib/inspiration-collections-en";
import { LIBRARY_ITEMS } from "@/lib/library";
import { PROMPT_BY_SLUG } from "@/lib/prompts";

const ITEM_IDS = new Set(LIBRARY_ITEMS.map((item) => item.id));

describe("inspiration collections", () => {
  it("keeps fourteen uniquely identified collections", () => {
    expect(INSPIRATION_COLLECTIONS).toHaveLength(14);
    expect(INSPIRATION_COLLECTION_BY_ID.size).toBe(14);
    expect(new Set(INSPIRATION_COLLECTIONS.map((collection) => collection.id)).size).toBe(14);
  });

  it("only references library rows that exist", () => {
    for (const collection of INSPIRATION_COLLECTIONS) {
      expect(collection.picks.length, collection.id).toBeGreaterThanOrEqual(3);
      for (const pick of collection.picks) {
        expect(ITEM_IDS.has(pick.itemId), `${collection.id} → ${pick.itemId}`).toBe(true);
      }
    }
  });

  it("only points at effects and prompts that exist", () => {
    for (const collection of INSPIRATION_COLLECTIONS) {
      expect(collection.effectIds.length, collection.id).toBeGreaterThanOrEqual(3);
      for (const id of collection.effectIds) {
        expect(EFFECT_BY_ID.has(id), `${collection.id} → ${id}`).toBe(true);
      }
      expect(PROMPT_BY_SLUG.has(collection.promptSlug), `${collection.id} prompt`).toBe(true);
    }
  });

  it("has a bilingual thesis, avoid note, pick note and study for every reference", () => {
    for (const collection of INSPIRATION_COLLECTIONS) {
      expect(collection.titleEn.length).toBeGreaterThan(10);
      expect(collection.thesisEn.length).toBeGreaterThan(40);
      expect(collection.avoidEn.length).toBeGreaterThan(40);
      for (const pick of collection.picks) {
        expect(pick.note.length, pick.itemId).toBeGreaterThan(25);
        expect(pick.study.length, pick.itemId).toBeGreaterThan(25);
        const english = INSPIRATION_PICKS_EN[`${collection.id}:${pick.itemId}`];
        expect(english, `${collection.id}:${pick.itemId}`).toBeDefined();
        expect(english!.note.length).toBeGreaterThan(25);
        expect(english!.study.length).toBeGreaterThan(25);
        expect(english!.note).not.toMatch(/\b(para|não|com|uma|página)\b/i);
      }
    }
    expect(Object.keys(INSPIRATION_PICKS_EN)).toHaveLength(
      INSPIRATION_COLLECTIONS.reduce((sum, collection) => sum + collection.picks.length, 0),
    );
  });
});
