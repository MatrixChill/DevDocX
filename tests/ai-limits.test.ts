import { describe, expect, it } from "vitest";
import {
  CHAT_LIMITS,
  CHAT_TOKEN_DEFAULT,
  CHAT_TOKEN_MAX,
  CHAT_TOKEN_MIN,
  maxOutputTokens,
  trimConversation,
} from "@/lib/ai/limits";

describe("output token cap", () => {
  it("uses 600 by default and clamps to 128–1200", () => {
    expect(maxOutputTokens({})).toBe(CHAT_TOKEN_DEFAULT);
    expect(maxOutputTokens({ AI_MAX_TOKENS: "abc" })).toBe(CHAT_TOKEN_DEFAULT);
    expect(maxOutputTokens({ AI_MAX_TOKENS: "50" })).toBe(CHAT_TOKEN_MIN);
    expect(maxOutputTokens({ AI_MAX_TOKENS: "9999" })).toBe(CHAT_TOKEN_MAX);
    expect(maxOutputTokens({ AI_MAX_TOKENS: "450" })).toBe(450);
  });

  it("keeps the defaults inside the free-plan request allowance", () => {
    expect(CHAT_LIMITS.globalPerMinute).toBeLessThanOrEqual(10);
    expect(CHAT_LIMITS.globalPerDay).toBeLessThanOrEqual(100);
    expect(CHAT_LIMITS.concurrentStreams).toBeLessThanOrEqual(2);
  });
});

describe("conversation trimming", () => {
  it("keeps the latest message in full and drops older turns beyond the budget", () => {
    const messages = [
      { role: "user", content: "a".repeat(40) },
      { role: "assistant", content: "b".repeat(40) },
      { role: "user", content: "c".repeat(40) },
      { role: "assistant", content: "d".repeat(40) },
      { role: "user", content: "e".repeat(50) },
    ];
    const kept = trimConversation(messages, 140);
    expect(kept.map((message) => message.role)).toEqual(["user", "assistant", "user"]);
    expect(kept[kept.length - 1]?.content).toBe("e".repeat(50));
    const total = kept.reduce((sum, message) => sum + message.content.length, 0);
    expect(total).toBeLessThanOrEqual(140);
  });

  it("keeps the latest message even when it alone exceeds the budget", () => {
    const long = "x".repeat(3000);
    const kept = trimConversation(
      [
        { role: "assistant", content: "old" },
        { role: "user", content: long },
      ],
      100,
    );
    expect(kept).toEqual([{ role: "user", content: long }]);
  });
});
