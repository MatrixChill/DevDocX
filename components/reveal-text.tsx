import clsx from "clsx";

/**
 * Server-rendered word reveal.
 *
 * The full sentence remains available to assistive technology and to search;
 * the animated words are hidden from the accessibility tree. Only transform is
 * animated, so the heading is painted immediately and never delays LCP.
 */
export function RevealText({
  text,
  accent,
  className,
  accentClassName,
}: {
  text: string;
  /** Optional substring rendered as the accent phrase. */
  accent?: string;
  className?: string;
  accentClassName?: string;
}) {
  const accentIndex = accent ? text.indexOf(accent) : -1;
  const before = accentIndex >= 0 ? text.slice(0, accentIndex) : text;
  const highlighted = accentIndex >= 0 ? text.slice(accentIndex, accentIndex + (accent?.length ?? 0)) : "";
  const after = accentIndex >= 0 ? text.slice(accentIndex + (accent?.length ?? 0)) : "";

  type Token = { text: string; tone?: "accent"; space?: boolean };
  const tokens: Token[] = [];
  const push = (value: string, tone?: "accent") => {
    for (const part of value.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        tokens.push({ text: " ", space: true });
        continue;
      }
      // A closing mark that begins a new token belongs to the word before it.
      // The accent cut used to leave the comma of "catálogo," as its own
      // inline-block, and the browser could start a line with it.
      if (/^[,.;:!?…»”’)\]]/.test(part)) {
        if (tokens[tokens.length - 1]?.space) tokens.pop();
        const previousWord = tokens[tokens.length - 1];
        if (previousWord && !previousWord.space) {
          previousWord.text += part;
          continue;
        }
      }
      tokens.push({ text: part, tone });
    }
  };
  push(before);
  if (highlighted) push(highlighted, "accent");
  push(after);

  let index = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={clsx("reveal-words", className)}>
        {tokens.map((token, position) =>
          token.space ? (
            " "
          ) : (
            <span
              key={`${token.tone ?? "plain"}-${position}`}
              className={clsx("reveal-word", token.tone === "accent" && (accentClassName ?? "text-accent"))}
              style={{ "--word-index": index++ } as React.CSSProperties}
            >
              {token.text}
            </span>
          ),
        )}
      </span>
    </>
  );
}
