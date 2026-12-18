/**
 * Marks added by hand, with a source that the generated registry cannot reach.
 *
 * The generator (`scripts/fetch-brands.mjs`) reads SVG Logos, Devicon and Simple
 * Icons only. A brand that is absent from those sets keeps its monogram unless
 * the project can point at an authorised copy. Each entry here names that copy,
 * its licence and the file served from `public/brands/`.
 *
 * Rules: an icon-only mark (a wordmark is unreadable in a 34 px box), no script,
 * no event handler, no external reference, and one tone only, so the CSS can
 * invert it once per theme.
 */
export type ExtraBrand = {
  key: string;
  /** Catalogue names that resolve to this mark. */
  names: string[];
  title: string;
  tone: "color" | "dark" | "light";
  sourceName: string;
  license: string;
  licenseUrl: string;
};

export const EXTRA_BRANDS: ExtraBrand[] = [
  {
    key: "reactbits",
    names: ["React Bits"],
    title: "React Bits",
    // White mark on a transparent field: inverted once on the light theme.
    tone: "light",
    sourceName: "React Bits repository",
    license: "MIT + Commons Clause (repository); the mark remains a trademark",
    licenseUrl: "https://github.com/DavidHDev/react-bits/blob/main/LICENSE",
  },
  {
    key: "owasp",
    names: ["OWASP GenAI Security Project", "OWASP"],
    title: "OWASP",
    // Black mark from Simple Icons' CC0 set; inverted once on dark themes.
    tone: "dark",
    sourceName: "Simple Icons 16.40.0",
    license: "CC0-1.0 (repository); the mark remains a trademark",
    licenseUrl: "https://simpleicons.org/?q=owasp",
  },
];
