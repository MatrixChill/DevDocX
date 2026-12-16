/**
 * Policy for the public AI assistant.
 *
 * Groq free-plan limits measured on 2026-12-16 (account headers) and published
 * (200,000 tokens/day; 10 requests/minute from 2026-12-14): 100 requests/day
 * and 8,000 tokens/minute. The defaults keep a 20–25% safety margin on requests
 * and tokens; every request also reserves a conservative token cost in the
 * shared daily and per-minute budgets, so long prompts or conversations cannot
 * exhaust the provider quota unexpectedly.
 */
export const CHAT_TOKEN_MIN = 128;
export const CHAT_TOKEN_MAX = 1200;
export const CHAT_TOKEN_DEFAULT = 600;

export const CHAT_LIMITS = {
  perIpTenMinutes: 4,
  perIpDay: 12,
  globalPerMinute: 2,
  globalPerDay: 75,
  concurrentStreams: 2,
  historyChars: 3000,
  upstreamTimeoutMs: 30_000,
  maxChars: 80_000,
} as const;

/** Token budgets: 75% of the 8,000 TPM and 80% of the 200,000 TPD free plan. */
export const CHAT_TOKEN_BUDGET = {
  perMinute: 6_000,
  perDay: 160_000,
} as const;

/**
 * Conservative reservation for one request. The o200k_harmony tokenizer
 * averaged about 4.25 characters per token on the measured prompts; dividing
 * by 4 slightly overestimates input tokens. The 100-token headroom covers the
 * chat template and a small reasoning allowance; the output cap is included
 * in full.
 */
export function estimateRequestTokens(inputChars: number, outputTokens: number): number {
  return Math.ceil(Math.max(0, inputChars) / 4) + Math.max(0, Math.round(outputTokens)) + 100;
}

/** UTC day key used by daily counters, aligned with the provider reset. */
export function utcDayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

/** Milliseconds until the next UTC midnight, at least one second. */
export function msUntilUtcMidnight(now = Date.now()): number {
  const date = new Date(now);
  const next = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1);
  return Math.max(1_000, next - now);
}

/** Output token cap per reply. Operators can lower or raise it inside 128–1200. */
export function maxOutputTokens(env: Record<string, string | undefined> = process.env): number {
  const raw = Number(env.AI_MAX_TOKENS ?? CHAT_TOKEN_DEFAULT);
  if (!Number.isFinite(raw)) return CHAT_TOKEN_DEFAULT;
  return Math.min(CHAT_TOKEN_MAX, Math.max(CHAT_TOKEN_MIN, Math.round(raw)));
}

export type ConversationMessage = { role: string; content: string };

/**
 * Keep the latest message in full and add earlier turns only while they fit
 * the character budget. Older turns are dropped first; a leading assistant
 * turn is removed so the transcript still starts with a user message.
 */
export function trimConversation<T extends ConversationMessage>(
  messages: T[],
  maxChars: number = CHAT_LIMITS.historyChars,
): T[] {
  if (messages.length === 0) return [];
  const kept: T[] = [];
  let total = 0;
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (!message) continue;
    const isLatest = index === messages.length - 1;
    if (!isLatest && total + message.content.length > maxChars) break;
    kept.unshift(message);
    total += message.content.length;
    if (!isLatest && total >= maxChars) break;
  }
  while (kept.length > 1 && kept[0]?.role !== "user") kept.shift();
  return kept;
}
