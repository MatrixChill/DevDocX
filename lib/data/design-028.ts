import type { Row } from "./rows";

/**
 * Typography, colour and icon batch for 0.28.
 *
 * These are individual resources with their own official page, not library
 * landing pages: each font has a specimen, each palette a reference, each icon
 * set a searchable index. URLs were fetched on 2026-12-08.
 *
 * Fonts are under the SIL Open Font License 1.1, which permits embedding and
 * redistribution but forbids selling the font by itself. Palettes and icon sets
 * keep their own licences; proprietary tools say so in the summary.
 */
export const design028Rows: Row[] = [
  // ------------------------------------------------------------ typefaces
  ["Inter (typeface)", "https://fonts.google.com/specimen/Inter", "design/typography", "Tipo sans-serif desenhado para interfaces densas, com eixo variável e bom desempenho em ecrãs pequenos", "free", "ofl-1.1", "web", "typography font sans variable ui", { repo: "https://github.com/rsms/inter", docs: "https://rsms.me/inter/", maint: "active", feat: true }],
  ["JetBrains Mono", "https://fonts.google.com/specimen/JetBrains+Mono", "design/typography", "Monospace para código com altura de x generosa e formas que reduzem confusões entre caracteres", "free", "ofl-1.1", "win mac linux web", "typography font mono code", { repo: "https://github.com/JetBrains/JetBrainsMono", docs: "https://www.jetbrains.com/lp/mono/", maint: "active" }],
  ["Space Grotesk", "https://fonts.google.com/specimen/Space+Grotesk", "design/typography", "Sans com detalhes geométricos e terminais recortados, para títulos com carácter técnico", "free", "ofl-1.1", "web", "typography font display grotesk", { repo: "https://github.com/floriankarsten/space-grotesk", maint: "active" }],
  ["Instrument Serif", "https://fonts.google.com/specimen/Instrument+Serif", "design/typography", "Serif de display com contraste alto, pensada para uma linha grande e não para texto corrido", "free", "ofl-1.1", "web", "typography font serif display editorial", { maint: "active" }],
  ["Geist (typeface)", "https://vercel.com/font", "design/typography", "Família sans e mono da Vercel, desenhada para interfaces de produto e código", "free", "ofl-1.1", "web", "typography font sans mono vercel", { repo: "https://github.com/vercel/geist-font", maint: "active" }],
  ["IBM Plex", "https://www.ibm.com/plex/", "design/typography", "Superfamília com sans, serif, mono e condensed, coerente entre produto e documentação", "free", "ofl-1.1", "web", "typography font sans serif mono corporate", { repo: "https://github.com/IBM/plex", maint: "active" }],
  ["Fraunces", "https://fonts.google.com/specimen/Fraunces", "design/typography", "Serif variável com eixos de peso, ótica e suavidade, para títulos editoriais expressivos", "free", "ofl-1.1", "web", "typography font serif variable editorial", { repo: "https://github.com/undercasetype/Fraunces", maint: "active" }],
  ["Sora (typeface)", "https://fonts.google.com/specimen/Sora", "design/typography", "Sans geométrica com formas abertas, adequada a títulos de produto e interfaces tecnológicas", "free", "ofl-1.1", "web", "typography font sans geometric futurism", { maint: "active" }],

  // -------------------------------------------------------------- palettes
  ["Tailwind CSS Colors", "https://tailwindcss.com/docs/colors", "design/colors", "Escala de cores por passo com contraste previsível entre tons próximos", "free", "mit", "web", "palette colors tailwind tokens", { docs: "https://tailwindcss.com/docs/customizing-colors", maint: "active" }],
  ["Nord", "https://www.nordtheme.com/", "design/colors", "Paleta ártica de dezasseis cores, com contraste suave pensado para sessões longas", "free", "mit", "win mac linux web", "palette colors theme dark", { repo: "https://github.com/nordtheme/nord", maint: "active" }],
  ["Catppuccin", "https://catppuccin.com/", "design/colors", "Paleta com quatro variantes de luminosidade e regras de contraste documentadas por porto", "free", "mit", "win mac linux web", "palette colors theme pastel", { repo: "https://github.com/catppuccin/catppuccin", maint: "active" }],
  ["Open Color", "https://yeun.github.io/open-color/", "design/colors", "Doze tons por cor, pensados para interfaces, com valores prontos para CSS e Sass", "free", "mit", "web", "palette colors ui tokens", { repo: "https://github.com/yeun/open-color", maint: "steady" }],
  ["Coolors", "https://coolors.co/", "design/colors", "Gerador e explorador de paletas com verificador de contraste e exportação", "freemium", "proprietary", "web", "palette colors generator contrast", { free: "Geração e exportação básicas gratuitas; contas e funcionalidades de equipa pagas.", maint: "active" }],
  ["Happy Hues", "https://www.happyhues.co/", "design/colors", "Paletas aplicadas a uma interface de exemplo, para ver hierarquia e contraste em contexto", "free", "proprietary", "web", "palette colors examples contrast", { maint: "steady" }],

  // ----------------------------------------------------------------- icons
  ["Iconoir", "https://iconoir.com/", "design/icons", "Conjunto aberto de ícones de contorno, com pacotes para React, Vue, Svelte e SVG", "free", "mit", "web", "icons svg set outline react", { repo: "https://github.com/iconoir-icons/iconoir", maint: "active" }],
];
