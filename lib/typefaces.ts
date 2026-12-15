/**
 * Typography Studio — the real faces, their sources and what they can do.
 *
 * Every family below is a genuine typeface, self-hosted from the latin WOFF2
 * subset that Google Fonts serves and distributed under the SIL Open Font
 * Licence 1.1. `axes` lists only the variation axes the served font actually
 * exposes; the studio never offers a slider for an axis it cannot set.
 */

export type TypeCategory =
  | "serif"
  | "sans"
  | "mono"
  | "display"
  | "editorial"
  | "futurist"
  | "gaming"
  | "retro"
  | "minimal"
  | "handwritten"
  | "variable";

export type TypeRole = "heading" | "body" | "ui" | "code";

export type FontAxis = {
  tag: string;
  label: string;
  min: number;
  max: number;
  value: number;
};

export type Typeface = {
  id: string;
  name: string;
  category: TypeCategory;
  roles: TypeRole[];
  /** Google Fonts family slug, used for the official specimen link. */
  familyUrl: string;
  license: "OFL-1.1";
  licenseUrl: string;
  /** Fontsource package name, when the family is published there. */
  fontsource: string;
  files: { normal: string; italic?: string };
  weight: { min: number; max: number };
  axes: FontAxis[];
  notePt: string;
  noteEn: string;
  tags: string[];
};

export const TYPE_LICENSE_URL = "https://openfontlicense.org";
export const GOOGLE_LICENSE_URL = "https://fonts.google.com";

export const TYPEFACES: Typeface[] = [
  {
    id: "inter",
    name: "Inter",
    category: "sans",
    roles: ["body", "ui"],
    familyUrl: "https://fonts.google.com/specimen/Inter",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/inter",
    files: { normal: "/fonts/inter-100.woff2" },
    weight: { min: 100, max: 900 },
    axes: [],
    notePt:
      "Desenhada para ecrãs: altura-x alta e formas abertas. É a base neutra que deixa a fonte de título falar.",
    noteEn:
      "Designed for screens: tall x-height and open shapes. It is the neutral base that lets the heading face speak.",
    tags: ["interface", "leitura", "grelha", "figuras"],
  },
  {
    id: "fraunces",
    name: "Fraunces",
    category: "serif",
    roles: ["heading", "body"],
    familyUrl: "https://fonts.google.com/specimen/Fraunces",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/fraunces",
    files: { normal: "/fonts/fraunces-100.woff2", italic: "/fonts/fraunces-100-italic.woff2" },
    weight: { min: 100, max: 900 },
    axes: [
      { tag: "opsz", label: "Optical size", min: 9, max: 144, value: 72 },
      { tag: "SOFT", label: "Softness", min: 0, max: 100, value: 30 },
      { tag: "WONK", label: "Wonk", min: 0, max: 1, value: 0 },
    ],
    notePt:
      "Serifada expressiva com eixos ópticos reais. Em tamanhos grandes, o eixo SOFT suaviza os remates; WONK ativa formas alternativas.",
    noteEn:
      "An expressive serif with real optical axes. At large sizes SOFT rounds the terminals; WONK turns on alternate shapes.",
    tags: ["editorial", "título", "eixos", "display"],
  },
  {
    id: "newsreader",
    name: "Newsreader",
    category: "editorial",
    roles: ["heading", "body"],
    familyUrl: "https://fonts.google.com/specimen/Newsreader",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/newsreader",
    files: { normal: "/fonts/newsreader-200.woff2", italic: "/fonts/newsreader-200-italic.woff2" },
    weight: { min: 200, max: 800 },
    axes: [{ tag: "opsz", label: "Optical size", min: 6, max: 72, value: 20 }],
    notePt:
      "Feita para texto longo e para manchetes. O eixo opsz muda o contraste e o espaçamento entre o corpo e o título.",
    noteEn:
      "Built for long text and headlines. The opsz axis changes contrast and spacing between body copy and display sizes.",
    tags: ["jornal", "artigo", "leitura", "contraste"],
  },
  {
    id: "jetbrains-mono",
    name: "JetBrains Mono",
    category: "mono",
    roles: ["code", "ui"],
    familyUrl: "https://fonts.google.com/specimen/JetBrains+Mono",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/jetbrains-mono",
    files: { normal: "/fonts/jetbrains-mono-100.woff2" },
    weight: { min: 100, max: 800 },
    axes: [],
    notePt:
      "Largura fixa com caracteres altos e pontos claros. Ideal para código, mas também para pequenos rótulos técnicos.",
    noteEn:
      "Monospaced with tall characters and clear dots. Good for code, and also for small technical labels.",
    tags: ["código", "terminal", "mono", "editor"],
  },
  {
    id: "space-grotesk",
    name: "Space Grotesk",
    category: "display",
    roles: ["heading", "ui"],
    familyUrl: "https://fonts.google.com/specimen/Space+Grotesk",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/space-grotesk",
    files: { normal: "/fonts/space-grotesk-300.woff2" },
    weight: { min: 300, max: 700 },
    axes: [],
    notePt:
      "Grotesca com detalhes geométricos e um pouco de estranheza nas terminações. Funciona bem em títulos de produto.",
    noteEn:
      "A grotesque with geometric details and slightly odd terminals. It works well in product headlines.",
    tags: ["produto", "tecnologia", "título", "geométrica"],
  },
  {
    id: "orbitron",
    name: "Orbitron",
    category: "futurist",
    roles: ["heading", "ui"],
    familyUrl: "https://fonts.google.com/specimen/Orbitron",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/orbitron",
    files: { normal: "/fonts/orbitron-400.woff2" },
    weight: { min: 400, max: 900 },
    axes: [],
    notePt:
      "Formas quadradas e abertas, inspiradas em interfaces técnicas. Brilha em maiúsculas curtas, cansa em parágrafos.",
    noteEn:
      "Square, open shapes inspired by technical interfaces. It shines in short uppercase labels and tires in paragraphs.",
    tags: ["ficção científica", "hud", "maiúsculas", "técnica"],
  },
  {
    id: "oxanium",
    name: "Oxanium",
    category: "gaming",
    roles: ["heading", "ui"],
    familyUrl: "https://fonts.google.com/specimen/Oxanium",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/oxanium",
    files: { normal: "/fonts/oxanium-200.woff2" },
    weight: { min: 200, max: 800 },
    axes: [],
    notePt:
      "Angular e rápida, com cortes diagonais. Feita para HUDs e títulos de jogo, não para leitura contínua.",
    noteEn:
      "Angular and fast, with diagonal cuts. Made for HUDs and game titles, not continuous reading.",
    tags: ["jogo", "hud", "angular", "arcade"],
  },
  {
    id: "bungee",
    name: "Bungee",
    category: "retro",
    roles: ["heading"],
    familyUrl: "https://fonts.google.com/specimen/Bungee",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource/bungee",
    files: { normal: "/fonts/bungee-400.woff2" },
    weight: { min: 400, max: 400 },
    axes: [],
    notePt:
      "Letras de sinalética urbana, só em maiúsculas por desenho. Um peso único: para contraste, usa tamanho e cor.",
    noteEn:
      "Urban sign lettering, uppercase by design. One weight only: use size and colour for contrast.",
    tags: ["sinalética", "urbano", "bloco", "peso único"],
  },
  {
    id: "dm-sans",
    name: "DM Sans",
    category: "minimal",
    roles: ["body", "ui"],
    familyUrl: "https://fonts.google.com/specimen/DM+Sans",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/dm-sans",
    files: { normal: "/fonts/dm-sans-100.woff2", italic: "/fonts/dm-sans-100-italic.woff2" },
    weight: { min: 100, max: 1000 },
    axes: [{ tag: "opsz", label: "Optical size", min: 9, max: 40, value: 14 }],
    notePt:
      "Geométrica e calma, com um eixo óptico que ajusta o desenho entre legendas e títulos. Boa para interfaces densas.",
    noteEn:
      "Geometric and calm, with an optical axis that adjusts drawing between captions and headings. Good for dense interfaces.",
    tags: ["minimal", "interface", "legendas", "limpo"],
  },
  {
    id: "caveat",
    name: "Caveat",
    category: "handwritten",
    roles: ["heading"],
    familyUrl: "https://fonts.google.com/specimen/Caveat",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/caveat",
    files: { normal: "/fonts/caveat-400.woff2" },
    weight: { min: 400, max: 700 },
    axes: [],
    notePt:
      "Manuscrita rápida e legível, com ritmo irregular. Usa como acento ou anotação, nunca para texto corrido.",
    noteEn:
      "Fast, readable handwriting with an uneven rhythm. Use it as an accent or a note, never for running text.",
    tags: ["acento", "nota", "pessoal", "esboço"],
  },
  {
    id: "roboto-flex",
    name: "Roboto Flex",
    category: "variable",
    roles: ["heading", "body", "ui"],
    familyUrl: "https://fonts.google.com/specimen/Roboto+Flex",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource-variable/roboto-flex",
    files: { normal: "/fonts/roboto-flex-100.woff2" },
    weight: { min: 100, max: 1000 },
    axes: [
      { tag: "wdth", label: "Width", min: 25, max: 151, value: 100 },
      { tag: "opsz", label: "Optical size", min: 8, max: 144, value: 14 },
    ],
    notePt:
      "Família variável de trabalho: largura e tamanho óptico mudam o esqueleto da letra sem trocar de ficheiro.",
    noteEn:
      "A variable workhorse: width and optical size change the skeleton of the letter without a second file.",
    tags: ["variável", "largura", "sistema", "flexível"],
  },
  {
    id: "instrument-serif",
    name: "Instrument Serif",
    category: "serif",
    roles: ["heading"],
    familyUrl: "https://fonts.google.com/specimen/Instrument+Serif",
    license: "OFL-1.1",
    licenseUrl: TYPE_LICENSE_URL,
    fontsource: "@fontsource/instrument-serif",
    files: {
      normal: "/fonts/instrument-serif-400.woff2",
      italic: "/fonts/instrument-serif-400-italic.woff2",
    },
    weight: { min: 400, max: 400 },
    axes: [],
    notePt:
      "Serifada de display com contraste alto e itálico elegante. Um peso, dois estilos: título e citação.",
    noteEn:
      "A display serif with high contrast and an elegant italic. One weight, two styles: headline and pull quote.",
    tags: ["display", "citação", "itálico", "contraste"],
  },
];

export const TYPEFACE_BY_ID = new Map(TYPEFACES.map((face) => [face.id, face]));

export const TYPE_CATEGORIES: { id: TypeCategory; pt: string; en: string }[] = [
  { id: "serif", pt: "Serifada", en: "Serif" },
  { id: "sans", pt: "Sem serifa", en: "Sans-serif" },
  { id: "mono", pt: "Monoespaçada", en: "Monospace" },
  { id: "display", pt: "Display", en: "Display" },
  { id: "editorial", pt: "Editorial", en: "Editorial" },
  { id: "futurist", pt: "Futurista", en: "Futurist" },
  { id: "gaming", pt: "Gaming", en: "Gaming" },
  { id: "retro", pt: "Retro", en: "Retro" },
  { id: "minimal", pt: "Minimalista", en: "Minimal" },
  { id: "handwritten", pt: "Manuscrita", en: "Handwritten" },
  { id: "variable", pt: "Variável", en: "Variable" },
];

export const TYPE_ROLES: { id: TypeRole; pt: string; en: string }[] = [
  { id: "heading", pt: "Títulos", en: "Headings" },
  { id: "body", pt: "Texto", en: "Body" },
  { id: "ui", pt: "Interface", en: "Interface" },
  { id: "code", pt: "Código", en: "Code" },
];

export type Pairing = {
  heading: string;
  body: string;
  rationalePt: string;
  rationaleEn: string;
};

/** Curated pairs of real faces, each with the reason it works. */
export const PAIRINGS: Pairing[] = [
  {
    heading: "fraunces",
    body: "inter",
    rationalePt:
      "Contraste de contraste: a serifada traz personalidade no título, a sem serifa mantém o texto neutro e legível.",
    rationaleEn:
      "Contrast of contrast: the serif carries personality in the heading, the sans keeps the text neutral and readable.",
  },
  {
    heading: "instrument-serif",
    body: "dm-sans",
    rationalePt:
      "Display com contraste alto sobre uma geométrica calma. O itálico da Instrument serve para citações.",
    rationaleEn:
      "High-contrast display over a calm geometric. Instrument's italic works for pull quotes.",
  },
  {
    heading: "space-grotesk",
    body: "newsreader",
    rationalePt:
      "Uma grotesca técnica para a marca e uma serifada editorial para a leitura: o contraste vem da estrutura, não da cor.",
    rationaleEn:
      "A technical grotesque for the brand and an editorial serif for reading: the contrast comes from structure, not colour.",
  },
  {
    heading: "orbitron",
    body: "jetbrains-mono",
    rationalePt:
      "HUD futurista com texto monoespaçado. Funciona em painéis de dados curtos; não uses Orbitron em parágrafos.",
    rationaleEn:
      "Futurist HUD with monospaced text. Works in short data panels; do not set paragraphs in Orbitron.",
  },
  {
    heading: "oxanium",
    body: "inter",
    rationalePt:
      "A angularidade do título de jogo fica controlada por um corpo neutro. Deixa o Oxanium só para o topo.",
    rationaleEn:
      "Game-title angularity is controlled by a neutral body. Keep Oxanium for the top only.",
  },
  {
    heading: "bungee",
    body: "space-grotesk",
    rationalePt:
      "Bloco retro para o nome, grotesca para a interface. O peso único do Bungee pede uma segunda voz mais discreta.",
    rationaleEn:
      "Retro block for the name, grotesque for the interface. Bungee's single weight needs a quieter second voice.",
  },
  {
    heading: "newsreader",
    body: "jetbrains-mono",
    rationalePt:
      "Artigo editorial com dados técnicos em mono. Separa o ensaio da tabela sem mudar a paleta.",
    rationaleEn:
      "An editorial article with technical data in mono. It separates the essay from the table without changing the palette.",
  },
  {
    heading: "roboto-flex",
    body: "caveat",
    rationalePt:
      "Sistema variável com uma nota manuscrita. A Caveat entra só em anotações marginais, com cor de acento.",
    rationaleEn:
      "A variable system with a handwritten note. Caveat appears only in margin notes, in an accent colour.",
  },
];

/** Plain CSS a reader can take into a project; the values are the live ones. */
export function buildFontCss(
  face: Typeface,
  settings: {
    size: number;
    weight: number;
    tracking: number;
    leading: number;
    italic: boolean;
    axes: Record<string, number>;
  },
) {
  const family = face.name;
  const variation = face.axes
    .filter((axis) => typeof settings.axes[axis.tag] === "number")
    .map((axis) => `"${axis.tag}" ${settings.axes[axis.tag]}`)
    .join(", ");
  return `/* ${family} — SIL Open Font License 1.1 — ${face.familyUrl} */
@font-face {
  font-family: "${family}";
  src: url("${face.files.normal}") format("woff2");
  font-weight: ${face.weight.min} ${face.weight.max};
  font-display: swap;
}${
    face.files.italic
      ? `
@font-face {
  font-family: "${family}";
  src: url("${face.files.italic}") format("woff2");
  font-weight: ${face.weight.min} ${face.weight.max};
  font-style: italic;
  font-display: swap;
}`
      : ""
  }

.type-sample {
  font-family: "${family}", ${face.category === "mono" ? "ui-monospace, monospace" : "system-ui, sans-serif"};
  font-size: ${settings.size}px;
  font-weight: ${settings.weight};
  font-style: ${settings.italic ? "italic" : "normal"};
  letter-spacing: ${settings.tracking}em;
  line-height: ${settings.leading};${variation ? `\n  font-variation-settings: ${variation};` : ""}
}`;
}

export function buildTypographyPrompt(
  face: Typeface,
  settings: {
    size: number;
    weight: number;
    tracking: number;
    leading: number;
    italic: boolean;
    axes: Record<string, number>;
  },
  locale: "pt" | "en",
) {
  const axes = face.axes
    .map((axis) => `${axis.tag}=${settings.axes[axis.tag] ?? axis.value}`)
    .join(", ");
  if (locale === "en") {
    return [
      "Use this typeface direction in an existing interface.",
      `Family: ${face.name} (${face.familyUrl}, SIL Open Font License 1.1, package ${face.fontsource}).`,
      `Settings: size ${settings.size}px, weight ${settings.weight}, letter-spacing ${settings.tracking}em, line-height ${settings.leading}${settings.italic ? ", italic" : ""}.`,
      axes ? `Variable axes: ${axes}.` : "No variable axes: do not invent a weight or width the family does not ship.",
      `Role: ${face.roles.join(", ")}. ${face.noteEn}`,
      "Deliver the CSS with a self-hosted woff2 and a system fallback. Keep the licence notice in the project.",
      "Verify: contrast AA, no line longer than 75 characters, and a readable static fallback with prefers-reduced-motion.",
    ].join("\n");
  }
  return [
    "Usa esta direção tipográfica numa interface que já existe.",
    `Família: ${face.name} (${face.familyUrl}, SIL Open Font License 1.1, pacote ${face.fontsource}).`,
    `Definições: tamanho ${settings.size}px, peso ${settings.weight}, espaçamento ${settings.tracking}em, altura de linha ${settings.leading}${settings.italic ? ", itálico" : ""}.`,
    axes
      ? `Eixos variáveis: ${axes}.`
      : "Sem eixos variáveis: não inventes um peso ou largura que a família não tem.",
    `Função: ${face.roles.join(", ")}. ${face.notePt}`,
    "Entrega o CSS com woff2 servido localmente e um fallback de sistema. Mantém o aviso de licença no projeto.",
    "Verifica: contraste AA, linhas com menos de 75 caracteres e um fallback estático legível com prefers-reduced-motion.",
  ].join("\n");
}
