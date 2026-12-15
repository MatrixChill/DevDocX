/**
 * Small, safe Markdown parser for assistant answers.
 *
 * It exists because a model writes Markdown and the interface must neither show
 * raw asterisks nor execute HTML. The parser returns plain data; the renderer
 * decides the elements. Only inline emphasis, code, simple lists, headings,
 * quotes, rules and fenced code are recognised. Links are validated by the
 * renderer, never here by trusting the model.
 *
 * A partial sentence (streaming) is parsed as text: an unfinished `**` shows as
 * itself until its closing marker arrives, instead of corrupting the block.
 */

export type InlineToken =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "em"; text: string }
  | { type: "code"; text: string }
  | { type: "link"; text: string; href: string }
  | { type: "slug"; text: string };

export type Block =
  | { type: "blank" }
  | { type: "heading"; depth: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "bullet"; text: string }
  | { type: "number"; text: string }
  | { type: "quote"; text: string }
  | { type: "rule" }
  | { type: "table"; header: string[]; rows: string[][] }
  | { type: "code"; text: string; language: string };

/** A slug is a catalogue identifier, not a word in parentheses. */
export function isSlug(value: string): boolean {
  return /^[a-z0-9][a-z0-9-]*$/.test(value);
}

/** Only same-origin paths and http(s) links survive. */
export function safeHref(href: string): string | null {
  const value = href.trim();
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  if (/^https?:\/\//i.test(value)) return value;
  return null;
}

const INLINE = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\([a-z0-9][a-z0-9-]*\))/g;

export function parseInline(text: string): InlineToken[] {
  // Models sometimes emit non-breaking or figure hyphens inside slugs. Normalise
  // only between ASCII letters/digits so prose dashes keep their meaning.
  const source = text.replace(/([A-Za-z0-9])[\u2010\u2011\u2012\u2013\u2014\u2212](?=[A-Za-z0-9])/g, "$1-");
  const tokens: InlineToken[] = [];
  let last = 0;
  for (const match of source.matchAll(INLINE)) {
    const start = match.index ?? 0;
    if (start > last) tokens.push({ type: "text", text: source.slice(last, start) });
    const raw = match[0]!;
    if (raw.startsWith("**") && raw.endsWith("**") && raw.length > 4) {
      tokens.push({ type: "strong", text: raw.slice(2, -2) });
    } else if (raw.startsWith("__") && raw.endsWith("__") && raw.length > 4) {
      tokens.push({ type: "strong", text: raw.slice(2, -2) });
    } else if (raw.startsWith("`") && raw.endsWith("`") && raw.length > 2) {
      tokens.push({ type: "code", text: raw.slice(1, -1) });
    } else if (raw.startsWith("[")) {
      const close = raw.indexOf("](");
      const href = safeHref(raw.slice(close + 2, -1));
      if (href) tokens.push({ type: "link", text: raw.slice(1, close), href });
      else tokens.push({ type: "text", text: raw.slice(1, close) });
    } else if (raw.startsWith("(")) {
      tokens.push({ type: "slug", text: raw.slice(1, -1) });
    } else if (raw.startsWith("*") && raw.endsWith("*") && raw.length > 2) {
      tokens.push({ type: "em", text: raw.slice(1, -1) });
    } else if (raw.startsWith("_") && raw.endsWith("_") && raw.length > 2) {
      tokens.push({ type: "em", text: raw.slice(1, -1) });
    } else {
      tokens.push({ type: "text", text: raw });
    }
    last = start + raw.length;
  }
  if (last < source.length) tokens.push({ type: "text", text: source.slice(last) });
  return tokens.length ? tokens : [{ type: "text", text: source }];
}

function tableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

const TABLE_ROW = /^\s*\|?.+\|.+\|?\s*$/;
const TABLE_RULE = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;

export function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let fence: { language: string; body: string[] } | null = null;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]!;
    const trimmedEnd = line.replace(/\s+$/, "");
    if (fence) {
      if (/^\s*```/.test(trimmedEnd)) {
        blocks.push({ type: "code", text: fence.body.join("\n"), language: fence.language });
        fence = null;
      } else {
        fence.body.push(line);
      }
      continue;
    }
    if (/^\s*```/.test(trimmedEnd)) {
      fence = { language: trimmedEnd.replace(/^\s*```/, "").trim(), body: [] };
      continue;
    }
    if (trimmedEnd.trim() === "") {
      blocks.push({ type: "blank" });
      continue;
    }
    // A Markdown table starts with a pipe row and a delimiter row. Only
    // complete rows become a table; a half-streamed row stays a paragraph.
    if (TABLE_ROW.test(trimmedEnd) && TABLE_RULE.test((lines[index + 1] ?? "").trim())) {
      const header = tableCells(trimmedEnd);
      const rows: string[][] = [];
      index += 2;
      while (index < lines.length && TABLE_ROW.test(lines[index]!) && !TABLE_RULE.test(lines[index]!)) {
        rows.push(tableCells(lines[index]!));
        index += 1;
      }
      index -= 1;
      blocks.push({ type: "table", header, rows });
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmedEnd);
    if (heading) {
      blocks.push({ type: "heading", depth: heading[1]!.length, text: heading[2]!.trim() });
      continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(trimmedEnd)) {
      blocks.push({ type: "rule" });
      continue;
    }
    const bullet = /^\s*[-*•·]\s+(.*)$/.exec(trimmedEnd);
    if (bullet) {
      blocks.push({ type: "bullet", text: bullet[1]!.trim() });
      continue;
    }
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(trimmedEnd);
    if (numbered) {
      blocks.push({ type: "number", text: numbered[1]!.trim() });
      continue;
    }
    const quote = /^\s*>\s?(.*)$/.exec(trimmedEnd);
    if (quote) {
      blocks.push({ type: "quote", text: quote[1]!.trim() });
      continue;
    }
    blocks.push({ type: "paragraph", text: trimmedEnd.trim() });
  }

  // An unterminated fence is still code: showing the text is better than
  // dropping it while the answer streams.
  if (fence) blocks.push({ type: "code", text: fence.body.join("\n"), language: fence.language });
  return blocks;
}
