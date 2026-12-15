/**
 * Icon set metadata shared by the server and the browser.
 *
 * The SVG data stays on the server. This file only carries the licence facts
 * and the ref grammar, so a client bundle never includes an icon set.
 */
export type IconSetId =
  | "lucide"
  | "ph"
  | "tabler"
  | "iconoir"
  | "heroicons"
  | "material-symbols"
  | "ri"
  | "bi"
  | "simple-icons";

export type IconSet = {
  id: IconSetId;
  name: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  notePt: string;
  noteEn: string;
  brand: boolean;
};

export const ICON_SETS: IconSet[] = [
  {
    id: "lucide",
    name: "Lucide",
    license: "ISC",
    licenseUrl: "https://github.com/lucide-icons/lucide/blob/main/LICENSE",
    sourceUrl: "https://lucide.dev/",
    notePt: "Traço uniforme, 24 px, desenhado para interfaces.",
    noteEn: "Uniform stroke, 24 px, drawn for interfaces.",
    brand: false,
  },
  {
    id: "ph",
    name: "Phosphor",
    license: "MIT",
    licenseUrl: "https://github.com/phosphor-icons/core/blob/main/LICENSE",
    sourceUrl: "https://phosphoricons.com/",
    notePt: "Seis pesos por ícone, com famílias de traço e preenchimento.",
    noteEn: "Six weights per icon, with stroke and fill families.",
    brand: false,
  },
  {
    id: "tabler",
    name: "Tabler Icons",
    license: "MIT",
    licenseUrl: "https://github.com/tabler/tabler-icons/blob/main/LICENSE",
    sourceUrl: "https://tabler.io/icons",
    notePt: "Traço de 2 px com um conjunto muito amplo de ações.",
    noteEn: "2 px stroke with a very broad action set.",
    brand: false,
  },
  {
    id: "iconoir",
    name: "Iconoir",
    license: "MIT",
    licenseUrl: "https://github.com/iconoir-icons/iconoir/blob/main/LICENSE",
    sourceUrl: "https://iconoir.com/",
    notePt: "Desenho aberto e geométrico, com variantes sólidas.",
    noteEn: "Open geometric drawing, with solid variants.",
    brand: false,
  },
  {
    id: "heroicons",
    name: "Heroicons",
    license: "MIT",
    licenseUrl: "https://github.com/tailwindlabs/heroicons/blob/master/LICENSE",
    sourceUrl: "https://heroicons.com/",
    notePt: "Outline, solid e mini, feitos para o Tailwind.",
    noteEn: "Outline, solid and mini, made for Tailwind.",
    brand: false,
  },
  {
    id: "material-symbols",
    name: "Material Symbols",
    license: "Apache 2.0",
    licenseUrl: "https://github.com/google/material-design-icons/blob/master/LICENSE",
    sourceUrl: "https://fonts.google.com/icons",
    notePt: "O conjunto variável da Google, com estilos e preenchimentos.",
    noteEn: "Google's variable set, with styles and fills.",
    brand: false,
  },
  {
    id: "ri",
    name: "Remix Icon",
    license: "Apache 2.0",
    licenseUrl: "https://github.com/Remix-Design/RemixIcon/blob/master/License",
    sourceUrl: "https://remixicon.com/",
    notePt: "Linhas e preenchimentos emparelhados, com nomes neutros.",
    noteEn: "Paired line and fill icons, with neutral names.",
    brand: false,
  },
  {
    id: "bi",
    name: "Bootstrap Icons",
    license: "MIT",
    licenseUrl: "https://github.com/twbs/icons/blob/main/LICENSE.md",
    sourceUrl: "https://icons.getbootstrap.com/",
    notePt: "Conjunto consistente para Bootstrap e aplicações web.",
    noteEn: "A consistent set for Bootstrap and web applications.",
    brand: false,
  },
  {
    id: "simple-icons",
    name: "Simple Icons",
    license: "CC0 1.0",
    licenseUrl: "https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md",
    sourceUrl: "https://simpleicons.org/",
    notePt: "Marcas oficiais simplificadas. A marca pertence ao titular; respeita as regras de uso.",
    noteEn: "Simplified official brand marks. The mark belongs to its owner; follow their usage rules.",
    brand: true,
  },
];

export const ICON_SET_BY_ID = new Map(ICON_SETS.map((set) => [set.id, set]));

export function isIconSet(value: string | undefined | null): value is IconSetId {
  return Boolean(value && ICON_SET_BY_ID.has(value as IconSetId));
}

export type IconCategoryId =
  | "navigation"
  | "development"
  | "ai"
  | "security"
  | "networks"
  | "communication"
  | "multimedia"
  | "design"
  | "devices"
  | "files"
  | "ecommerce"
  | "gaming"
  | "social"
  | "brands"
  | "arrows"
  | "actions"
  | "states"
  | "accessibility";

export const ICON_CATEGORIES: { id: IconCategoryId; pt: string; en: string; hintPt: string; hintEn: string }[] = [
  { id: "navigation", pt: "Navegação", en: "Navigation", hintPt: "Casas, menus, mapas e rotas.", hintEn: "Homes, menus, maps and routes." },
  { id: "development", pt: "Desenvolvimento", en: "Development", hintPt: "Código, terminais, git e dados.", hintEn: "Code, terminals, git and data." },
  { id: "ai", pt: "Inteligência artificial", en: "Artificial intelligence", hintPt: "Robôs, modelos, brilhos e automação.", hintEn: "Robots, models, sparkles and automation." },
  { id: "security", pt: "Segurança", en: "Security", hintPt: "Cadeados, escudos, chaves e análise.", hintEn: "Locks, shields, keys and analysis." },
  { id: "networks", pt: "Redes", en: "Networks", hintPt: "Rede, nuvem, servidores e sinal.", hintEn: "Network, cloud, servers and signal." },
  { id: "communication", pt: "Comunicação", en: "Communication", hintPt: "Correio, mensagens, chamadas e avisos.", hintEn: "Mail, messages, calls and alerts." },
  { id: "multimedia", pt: "Multimédia", en: "Multimedia", hintPt: "Reprodução, som, vídeo e imagem.", hintEn: "Playback, sound, video and image." },
  { id: "design", pt: "Design", en: "Design", hintPt: "Paletas, pincéis, camadas e vetores.", hintEn: "Palettes, brushes, layers and vectors." },
  { id: "devices", pt: "Dispositivos", en: "Devices", hintPt: "Telefones, ecrãs, teclados e bateria.", hintEn: "Phones, screens, keyboards and battery." },
  { id: "files", pt: "Ficheiros", en: "Files", hintPt: "Documentos, pastas, arquivos e livros.", hintEn: "Documents, folders, archives and books." },
  { id: "ecommerce", pt: "E-commerce", en: "E-commerce", hintPt: "Carrinho, preço, pagamento e entrega.", hintEn: "Cart, price, payment and delivery." },
  { id: "gaming", pt: "Gaming", en: "Gaming", hintPt: "Comandos, dados, troféus e mundos.", hintEn: "Controllers, dice, trophies and worlds." },
  { id: "social", pt: "Redes sociais", en: "Social", hintPt: "Partilha, pessoas, reações e comunidades.", hintEn: "Sharing, people, reactions and communities." },
  { id: "brands", pt: "Marcas", en: "Brands", hintPt: "Logótipos oficiais simplificados. Lê a licença e as regras da marca.", hintEn: "Simplified official marks. Read the licence and the brand rules." },
  { id: "arrows", pt: "Setas", en: "Arrows", hintPt: "Direção, chevrons e transferência.", hintEn: "Direction, chevrons and transfer." },
  { id: "actions", pt: "Ações", en: "Actions", hintPt: "Criar, editar, guardar, procurar e filtrar.", hintEn: "Create, edit, save, search and filter." },
  { id: "states", pt: "Estados", en: "States", hintPt: "Sucesso, erro, aviso, ajuda e espera.", hintEn: "Success, error, warning, help and loading." },
  { id: "accessibility", pt: "Acessibilidade", en: "Accessibility", hintPt: "Acesso, leitura de ecrã, audição e contraste.", hintEn: "Access, screen reading, hearing and contrast." },
];

export const ICON_CATEGORY_BY_ID = new Map(ICON_CATEGORIES.map((category) => [category.id, category]));

export function isIconCategory(value: string | undefined | null): value is IconCategoryId {
  return Boolean(value && ICON_CATEGORY_BY_ID.has(value as IconCategoryId));
}

/** `icon:<set>-<name>`, the same grammar used by the central Saved store. */
export function iconRef(set: string, name: string): `icon:${string}` {
  return `icon:${set}-${name}`;
}

/**
 * Set ids contain hyphens, so the split is resolved against the known sets
 * instead of the first hyphen. Longest id wins (`simple-icons-github`).
 */
export function parseIconRef(ref: string): { set: IconSetId; name: string } | null {
  if (!ref.startsWith("icon:")) return null;
  const rest = ref.slice("icon:".length);
  const sets = [...ICON_SETS].sort((a, b) => b.id.length - a.id.length);
  for (const set of sets) {
    if (rest.startsWith(`${set.id}-`) && rest.length > set.id.length + 1) {
      const name = rest.slice(set.id.length + 1);
      if (/^[a-z0-9][a-z0-9-]*$/.test(name)) return { set: set.id, name };
    }
  }
  return null;
}

export function iconNameLabel(name: string): string {
  return name
    .split("-")
    .map((part) => (part.length <= 2 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1)))
    .join(" ");
}

export function iconHref(set: string, name: string): string {
  return `/design/icons?icon=${encodeURIComponent(`${set}-${name}`)}`;
}
