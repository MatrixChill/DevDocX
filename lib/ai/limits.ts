/**
 * Policy for the public AI assistant.
 *
 * The defaults stay well below the Groq free-plan allowance measured on
 * 2026-12-16 (100 requests/day, 8,000 tokens/minute in the account response
 * headers; Groq also publishes 200,000 tokens/day on its free plan). A typical
 * catalog-backed prompt uses about 2,000–2,800 tokens, so two replies per minute
 * and 40 per day keep headroom for retries and for concurrent testers.
 */
export const CHAT_TOKEN_MIN = 128;
export const CHAT_TOKEN_MAX = 1200;
export const CHAT_TOKEN_DEFAULT = 600;

export const CHAT_LIMITS = {
  perIpTenMinutes: 4,
  perIpDay: 12,
  globalPerMinute: 2,
  globalPerDay: 40,
  concurrentStreams: 2,
  historyChars: 3000,
  upstreamTimeoutMs: 30_000,
  maxChars: 80_000,
} as const;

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
