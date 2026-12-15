import { describe, expect, it } from "vitest";
import { answerLanguageInstruction, detectAnswerLanguage } from "@/lib/question-language";

describe("assistant answer language", () => {
  it("answers a Portuguese question in Portuguese even with English interface", () => {
    expect(detectAnswerLanguage("quero criar um antivírus para Windows", "en")).toBe("pt");
    expect(detectAnswerLanguage("APIs gratuitas sem cartão", "en")).toBe("pt");
    expect(detectAnswerLanguage("skills de design para Claude Code", "en")).toBe("pt");
  });

  it("answers an English question in English even with Portuguese interface", () => {
    expect(detectAnswerLanguage("free API no credit card", "pt")).toBe("en");
    expect(detectAnswerLanguage("How do I learn HTML and CSS?", "pt")).toBe("en");
  });

  it("does not pretend to know a language it cannot detect", () => {
    expect(detectAnswerLanguage("zorblaxtron", "pt")).toBe("other");
  });

  it("tells the model which language wins over the prompt", () => {
    // The bug found live: an English question got a Portuguese answer because
    // the whole system prompt was Portuguese.
    expect(answerLanguageInstruction("en", "pt")).toMatch(/entire answer in English/i);
    expect(answerLanguageInstruction("en", "pt")).toMatch(/even though/i);
    expect(answerLanguageInstruction("pt", "en")).toMatch(/português de Portugal/);
    expect(answerLanguageInstruction("other", "pt")).toMatch(/same language as the question/i);
  });
});
