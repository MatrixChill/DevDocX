import { describe, expect, it } from "vitest";
import { GLOSSARY } from "../lib/glossary";
import { glossaryForLocale } from "../lib/glossary-copy-en";

/**
 * `glossaryForLocale` falls back to the Portuguese term when a name does not
 * map to an English key. Accented names and names with spaces silently took
 * that path before, so the English page showed Portuguese definitions.
 */
describe("glossary English coverage", () => {
  it("translates every term, including accented and hyphenated names", () => {
    for (const term of Object.values(GLOSSARY)) {
      const english = glossaryForLocale(term, "en");
      expect(english.short, `${term.term} short`).not.toBe(term.short);
      expect(english.long, `${term.term} long`).not.toBe(term.long);
    }
  });

  it("keeps the Portuguese definitions untouched", () => {
    for (const term of Object.values(GLOSSARY)) {
      expect(glossaryForLocale(term, "pt")).toEqual(term);
    }
  });
});
