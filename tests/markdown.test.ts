import { describe, expect, it } from "vitest";
import { parseBlocks, parseInline, safeHref } from "@/lib/markdown";

describe("assistant markdown", () => {
  it("turns bold, italic and code into tokens, never raw asterisks", () => {
    const tokens = parseInline("**Requisitos** e *risco* com `npm run dev`.");
    expect(tokens.map((token) => token.type)).toEqual(["strong", "text", "em", "text", "code", "text"]);
    expect(tokens.some((token) => token.text.includes("**"))).toBe(false);
  });

  it("keeps partial streaming markers as text instead of breaking the line", () => {
    const tokens = parseInline("Uma API **sem");
    expect(tokens.map((token) => token.text).join("")).toBe("Uma API **sem");
    expect(tokens.every((token) => token.type === "text")).toBe(true);
  });

  it("accepts relative links and rejects script URLs", () => {
    expect(safeHref("/resources/yara")).toBe("/resources/yara");
    expect(safeHref("https://example.com/doc")).toBe("https://example.com/doc");
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("//evil.example")).toBeNull();
    const tokens = parseInline("[a](javascript:alert(1))");
    expect(tokens.every((token) => token.type !== "link")).toBe(true);
  });

  it("reads headings, lists, quotes, rules and fenced code", () => {
    const blocks = parseBlocks(
      ["## Plano", "", "- analisar ficheiros", "1. escrever regras", "> cuidado", "---", "```ts", "const x = 1;", "```"].join("\n"),
    );
    expect(blocks.map((block) => block.type)).toEqual([
      "heading",
      "blank",
      "bullet",
      "number",
      "quote",
      "rule",
      "code",
    ]);
    const code = blocks.at(-1);
    expect(code?.type === "code" && code.text).toBe("const x = 1;");
  });

  it("does not treat an asterisk list marker as emphasis", () => {
    const blocks = parseBlocks("* primeiro\n* segundo");
    expect(blocks).toEqual([
      { type: "bullet", text: "primeiro" },
      { type: "bullet", text: "segundo" },
    ]);
    for (const block of blocks) {
      if (block.type === "bullet") expect(parseInline(block.text)[0]?.type).toBe("text");
    }
  });

  it("reads a Markdown table into header and rows, including inline names", () => {
    const blocks = parseBlocks(
      ["| Ferramenta | Preço |", "| --- | --- |", "| YARA (yara) | Gratuito |", "| ClamAV (clamav) | Gratuito |"].join("\n"),
    );
    expect(blocks).toEqual([
      {
        type: "table",
        header: ["Ferramenta", "Preço"],
        rows: [
          ["YARA (yara)", "Gratuito"],
          ["ClamAV (clamav)", "Gratuito"],
        ],
      },
    ]);
  });

  it("does not turn a half-streamed table into a broken block", () => {
    const blocks = parseBlocks("| Ferramenta | Preço |\n| --- |");
    expect(blocks.every((block) => block.type !== "table")).toBe(true);
  });

  it("keeps an unterminated code fence while the answer streams", () => {
    const blocks = parseBlocks("```sh\nnpm test");
    expect(blocks).toEqual([{ type: "code", text: "npm test", language: "sh" }]);
  });
});
