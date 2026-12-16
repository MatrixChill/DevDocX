import { describe, expect, it } from "vitest";
import {
  CHAT_LIMITS,
  CHAT_TOKEN_BUDGET,
  CHAT_TOKEN_DEFAULT,
  CHAT_TOKEN_MAX,
  CHAT_TOKEN_MIN,
  estimateRequestTokens,
  maxOutputTokens,
  msUntilUtcMidnight,
  trimConversation,
  utcDayKey,
} from "@/lib/ai/limits";

describe("output token cap", () => {
  it("uses 600 by default and clamps to 128–1200", () => {
    expect(maxOutputTokens({})).toBe(CHAT_TOKEN_DEFAULT);
    expect(maxOutputTokens({ AI_MAX_TOKENS: "abc" })).toBe(CHAT_TOKEN_DEFAULT);
    expect(maxOutputTokens({ AI_MAX_TOKENS: "50" })).toBe(CHAT_TOKEN_MIN);
    expect(maxOutputTokens({ AI_MAX_TOKENS: "9999" })).toBe(CHAT_TOKEN_MAX);
    expect(maxOutputTokens({ AI_MAX_TOKENS: "450" })).toBe(450);
  });

  it("keeps 70–80 daily questions inside the measured free-plan margins", () => {
    expect(CHAT_LIMITS.globalPerDay).toBeGreaterThanOrEqual(70);
    expect(CHAT_LIMITS.globalPerDay).toBeLessThanOrEqual(80);
    // Groq free plan: 100 requests/day, 8,000 tokens/minute, 200,000 tokens/day.
    expect(CHAT_LIMITS.globalPerDay).toBeLessThanOrEqual(100);
    expect(CHAT_LIMITS.globalPerMinute).toBeLessThanOrEqual(10);
    expect(CHAT_LIMITS.concurrentStreams).toBeLessThanOrEqual(2);
    expect(CHAT_TOKEN_BUDGET.perMinute).toBeLessThanOrEqual(6_000);
    expect(CHAT_TOKEN_BUDGET.perDay).toBeLessThanOrEqual(160_000);
  });
});

describe("request token reservation", () => {
  it("overestimates the measured tokenizer ratio and includes the output cap", () => {
    // A measured 10,230-char prompt was 2,402 o200k_harmony tokens.
    expect(estimateRequestTokens(10_230, 600)).toBe(Math.ceil(10_230 / 4) + 700);
    expect(estimateRequestTokens(10_230, 600)).toBeGreaterThan(2_402 + 600);
    expect(estimateRequestTokens(0, 600)).toBe(700);
    expect(estimateRequestTokens(-5, -10)).toBe(100);
  });
});

describe("UTC day window", () => {
  it("aligns the daily reset with UTC midnight", () => {
    const now = Date.UTC(2026, 11, 16, 23, 59, 30);
    expect(utcDayKey(now)).toBe("2026-12-16");
    expect(msUntilUtcMidnight(now)).toBe(30_000);
    expect(utcDayKey(Date.UTC(2026, 11, 17, 0, 0, 0))).toBe("2026-12-17");
    expect(msUntilUtcMidnight(Date.UTC(2026, 11, 17, 0, 0, 0))).toBe(86_400_000);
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
