import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Token-level contrast check for the page themes and the isolated 3D stage.
 *
 * This is deliberately narrow: it proves the declared semantic pairs, not every
 * rendered surface. axe and the Playwright visual audit cover the rendered UI.
 */
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8").replaceAll("\r\n", "\n");

function blocks(selector: string) {
  const found: string[] = [];
  let at = css.indexOf(selector);
  while (at !== -1) {
    const end = css.indexOf("}", at);
    if (end === -1) break;
    found.push(css.slice(at, end));
    at = css.indexOf(selector, end);
  }
  return found;
}

function token(selector: string, name: string, required: string) {
  const block = blocks(selector).find((candidate) => candidate.includes(required));
  expect(block, `${selector} must declare ${required}`).toBeTruthy();
  const match = block!.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  expect(match, `${name} must be a six-digit hex token`).toBeTruthy();
  return match![1]!;
}

function luminance(hex: string) {
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function ratio(foreground: string, background: string) {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe("semantic theme contrast", () => {
  it("keeps body text at WCAG AA in Matrix Dark", () => {
    const fg = token(":root {", "--fg", "--bg:");
    const bg = token(":root {", "--bg", "--bg:");
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps body text at WCAG AA in Matrix Light", () => {
    const fg = token('[data-theme="paper"] {', "--fg", "--bg:");
    const bg = token('[data-theme="paper"] {', "--bg", "--bg:");
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps stage text readable on the dark stage, independent of the page theme", () => {
    const fg = token(":root,\n[data-theme=\"ink\"],\n[data-theme=\"amoled\"] {", "--stage-fg", "--stage-bg:");
    const bg = token(":root,\n[data-theme=\"ink\"],\n[data-theme=\"amoled\"] {", "--stage-bg", "--stage-bg:");
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps stage text readable on the light stage, independent of the page theme", () => {
    const fg = token('[data-theme="paper"] {', "--stage-fg", "--stage-bg:");
    const bg = token('[data-theme="paper"] {', "--stage-bg", "--stage-bg:");
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps the accent usable as a control colour on both page backgrounds", () => {
    const darkAccent = token(":root {", "--accent", "--accent:");
    const darkBg = token(":root {", "--bg", "--bg:");
    const lightAccent = token('[data-theme="paper"] {', "--accent", "--accent:");
    const lightBg = token('[data-theme="paper"] {', "--bg", "--bg:");
    expect(ratio(darkAccent, darkBg)).toBeGreaterThanOrEqual(3);
    expect(ratio(lightAccent, lightBg)).toBeGreaterThanOrEqual(3);
  });
});
