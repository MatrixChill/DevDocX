/**
 * Dedicated pages for the libraries and ecosystems represented in the
 * universal library.
 *
 * A source page is a view over LIBRARY_ITEMS, not a second catalogue: the
 * count, licences and previews come from the same rows as the item pages. The
 * prose below states what is actually catalogued and never claims complete
 * coverage of an upstream library.
 */
import { LIBRARY_ITEMS, type LibraryItem } from "@/lib/library";

export type LibrarySourceProfile = {
  key: string;
  name: string;
  descriptionPt: string;
  descriptionEn: string;
  siteUrl: string;
  docsUrl?: string;
  license: string;
  licenseNotePt: string;
  licenseNoteEn: string;
  author?: string;
  technologies: string[];
};

/** Base components and the expansion used different keys for the same source. */
const SOURCE_ALIASES: Record<string, string> = {
  "react-bits": "reactbits",
  "rare-ui": "rareui",
  "magic-ui": "magic",
  // Three.js and three.js were imported with two spellings; one source page now
  // owns both sets while the old /library/source/threejs link keeps working.
  threejs: "three-js",
  three: "three-js",
  babylon: "babylonjs",
  "tailwindplus": "tailwind-plus",
  twentyfirst: "21st",
  "motion-dev": "motion",
};

/** Aliases kept as valid routes after sources are consolidated. */
export const LIBRARY_SOURCE_ALIASES = Object.keys(SOURCE_ALIASES);

export function librarySourceKey(key: string): string {
  return SOURCE_ALIASES[key] ?? key;
}

const PROFILES: Record<string, Omit<LibrarySourceProfile, "key" | "name"> & { displayName?: string; displayNameEn?: string }> = {
  reactbits: {
    descriptionPt:
      "Componentes React de efeito visual, texto animado, fundos e interações, documentados individualmente com o ficheiro de origem e a técnica usada.",
    descriptionEn:
      "React components for visual effects, animated text, backgrounds and interactions, catalogued individually with their source file and technique.",
    siteUrl: "https://www.reactbits.dev/",
    docsUrl: "https://www.reactbits.dev/",
    license: "MIT + Commons Clause",
    licenseNotePt:
      "MIT com Commons Clause: podes usar os componentes em produtos, mas não vender nem redistribuir os componentes como biblioteca.",
    licenseNoteEn:
      "MIT with Commons Clause: you may use the components in products, but may not sell or redistribute the components as a library.",
    author: "David Haz",
    technologies: ["React", "CSS", "WebGL", "GSAP"],
  },
  rareui: {
    descriptionPt:
      "Uma coleção pequena de componentes React com movimento e superfícies cuidadosamente trabalhadas, incluindo orbs, cartões e transições.",
    descriptionEn:
      "A small collection of React components with motion and carefully crafted surfaces, including orbs, cards and transitions.",
    siteUrl: "https://rareui.com/",
    docsUrl: "https://rareui.com/components/",
    license: "MIT + Commons Clause + atribuição",
    licenseNotePt:
      "MIT com Commons Clause e crédito visível à Rare UI. Podes integrar num produto; não podes revender ou republicar como biblioteca.",
    licenseNoteEn:
      "MIT with Commons Clause and visible credit to Rare UI. You may embed it in a product; you may not resell or republish it as a library.",
    author: "Swami Malode",
    technologies: ["React", "Motion", "Tailwind CSS"],
  },
  magic: {
    descriptionPt:
      "Componentes React copiáveis para interfaces de marketing, dashboards e portfólios: marquee, shimmer, órbitas, grelhas e efeitos de destaque.",
    descriptionEn:
      "Copy-paste React components for marketing interfaces, dashboards and portfolios: marquee, shimmer, orbits, grids and highlight effects.",
    siteUrl: "https://magicui.design/",
    docsUrl: "https://magicui.design/docs/components/",
    license: "MIT",
    licenseNotePt:
      "MIT: copia o componente para o projeto e mantém o aviso de copyright. A maioria precisa de Tailwind e Motion.",
    licenseNoteEn:
      "MIT: copy the component into your project and keep the copyright notice. Most need Tailwind and Motion.",
    author: "Magic UI contributors",
    technologies: ["React", "Tailwind CSS", "Motion"],
  },
  aceternity: {
    descriptionPt:
      "Componentes React com foco em apresentação visual: beams, auroras, cartões 3D, fundos animados e padrões de destaque.",
    descriptionEn:
      "React components focused on visual presentation: beams, auroras, 3D cards, animated backgrounds and highlight patterns.",
    siteUrl: "https://ui.aceternity.com/",
    docsUrl: "https://ui.aceternity.com/components/",
    license: "gratuita com restrições",
    licenseNotePt:
      "Gratuita para projetos pessoais e comerciais, mas os componentes não podem ser revendidos ou redistribuídos como biblioteca concorrente.",
    licenseNoteEn:
      "Free for personal and commercial projects, but the components may not be resold or redistributed as a competing library.",
    author: "Aceternity",
    technologies: ["React", "Tailwind CSS", "Motion"],
  },
  motion: {
    descriptionPt:
      "Motion Primitives reúne blocos de interface com animação expressiva, documentados com dependências e instruções de instalação.",
    descriptionEn:
      "Motion Primitives collects interface blocks with expressive animation, documented with dependencies and installation instructions.",
    siteUrl: "https://motion-primitives.com/",
    docsUrl: "https://motion-primitives.com/docs/",
    license: "MIT",
    licenseNotePt:
      "MIT (© Julien Thibeaut). Copia o ficheiro e mantém o aviso; alguns componentes precisam de Motion e Tailwind.",
    licenseNoteEn:
      "MIT (© Julien Thibeaut). Copy the file and keep the notice; some components need Motion and Tailwind.",
    author: "Julien Thibeaut (ibelick)",
    technologies: ["React", "Motion", "Tailwind CSS"],
  },
  animata: {
    descriptionPt:
      "Animata documenta componentes React de animação e interação, muitos deles construídos com Tailwind e Motion.",
    descriptionEn:
      "Animata documents React animation and interaction components, many built with Tailwind and Motion.",
    siteUrl: "https://animata.design/",
    docsUrl: "https://animata.design/docs/",
    license: "MIT",
    licenseNotePt:
      "MIT (© codse). Copia e adapta os componentes; confirma as dependências de cada um antes de instalar.",
    licenseNoteEn:
      "MIT (© codse). Copy and adapt the components; check each component's dependencies before installing.",
    author: "Animata contributors",
    technologies: ["React", "Tailwind CSS", "Motion"],
  },
  shadcn: {
    descriptionPt:
      "Componentes acessíveis que passam a fazer parte do teu código, construídos sobre primitivas Radix ou Base UI e estilizados com Tailwind.",
    descriptionEn:
      "Accessible components that become part of your codebase, built on Radix or Base UI primitives and styled with Tailwind.",
    siteUrl: "https://ui.shadcn.com/",
    docsUrl: "https://ui.shadcn.com/docs/components/",
    license: "MIT",
    licenseNotePt:
      "MIT: o código é copiado para o projeto e passa a ser teu. As primitivas por baixo mantêm as suas próprias licenças.",
    licenseNoteEn:
      "MIT: the code is copied into your project and becomes yours. The primitives underneath keep their own licences.",
    author: "shadcn",
    technologies: ["React", "Radix UI", "Base UI", "Tailwind CSS"],
  },
  liquidglass: {
    descriptionPt:
      "Uma implementação web de Liquid Glass com Web Components e filtros SVG, focada em manter os controlos nativos acessíveis por baixo do vidro.",
    descriptionEn:
      "A web implementation of Liquid Glass using Web Components and SVG filters, focused on keeping native controls accessible beneath the glass.",
    siteUrl: "https://liquidglass.dev/",
    docsUrl: "https://liquidglass.dev/docs/",
    license: "MIT",
    licenseNotePt:
      "MIT (© gentpan). Dois módulos ES sem dependências; confirma o suporte do browser a filtros SVG e backdrop-filter.",
    licenseNoteEn:
      "MIT (© gentpan). Two dependency-free ES modules; check browser support for SVG filters and backdrop-filter.",
    author: "gentpan",
    technologies: ["Web Components", "SVG filters", "CSS"],
  },
  inspiration: {
    displayName: "Plataformas de inspiração",
    displayNameEn: "Inspiration platforms",
    descriptionPt:
      "Plataformas de curadoria onde se estudam sites, ecrãs e padrões reais: galerias de websites, arquivos de fluxos e comunidades de design. Cada plataforma mantém os seus termos de utilização.",
    descriptionEn:
      "Curation platforms for studying real sites, screens and patterns: website galleries, flow archives and design communities. Each platform keeps its own terms of use.",
    siteUrl: "/library/inspiration",
    // Shown in both languages: the licence field is not localised, so it states
    // the same fact twice instead of leaking Portuguese into the English UI.
    license: "Per-platform terms / Termos por plataforma · © authors / autores",
    licenseNotePt:
      "A referência não transfere direitos: os sites e os trabalhos ligados pertencem aos autores. Confirma os termos da plataforma antes de reutilizar qualquer material.",
    licenseNoteEn:
      "A reference transfers no rights: linked sites and work belong to their authors. Check the platform's terms before reusing any material.",
    technologies: ["Web"],
  },
  reference: {
    displayName: "Referências de sites",
    displayNameEn: "Website references",
    descriptionPt:
      "Referências individuais de websites para estudo: portfólios, produtos, estúdios e páginas editoriais. São ligações públicas, sem captura nem miniatura, e cada ficha declara que o trabalho pertence ao autor.",
    descriptionEn:
      "Individual website references for study: portfolios, products, studios and editorial pages. These are public links with no screenshot or thumbnail, and every record states that the work belongs to its author.",
    siteUrl: "/library/inspiration",
    license: "Sites proprietários; referência apenas",
    licenseNotePt:
      "Nada aqui é uma licença de reutilização. Observa a estrutura, a tipografia e o movimento; não copies a identidade nem os assets do site.",
    licenseNoteEn:
      "Nothing here is a licence to reuse. Study structure, typography and motion; do not copy the site's identity or assets.",
    technologies: ["Web"],
  },
  devdocx: {
    descriptionPt:
      "Recreações próprias do DevDocX para demonstrar técnicas de interface, efeitos e movimento sem copiar o código de terceiros.",
    descriptionEn:
      "DevDocX's own recreations demonstrating interface, effect and motion techniques without copying third-party code.",
    siteUrl: "/library",
    license: "Código DevDocX",
    licenseNotePt: "As demonstrações são implementações próprias; as bibliotecas referidas mantêm as suas licenças.",
    licenseNoteEn: "The demos are our own implementations; the referenced libraries keep their own licences.",
    technologies: ["CSS", "React", "Canvas", "SVG"],
  },
};

export type LibrarySource = LibrarySourceProfile & {
  /** English source name when the Portuguese name is a category label. */
  nameEn: string;
  count: number;
  items: LibraryItem[];
  categories: string[];
  previews: { interactive: number; external: number; authorized: number; audiovisual: number };
};

export function librarySourceName(source: Pick<LibrarySource, "name" | "nameEn">, locale: "pt" | "en"): string {
  return locale === "en" ? source.nameEn : source.name;
}

function buildSources(): LibrarySource[] {
  const grouped = new Map<string, LibraryItem[]>();
  for (const item of LIBRARY_ITEMS) {
    const key = librarySourceKey(item.source);
    const list = grouped.get(key) ?? [];
    list.push(item);
    grouped.set(key, list);
  }

  return [...grouped.entries()]
    .map(([key, items]) => {
      const profile = PROFILES[key];
      const first = items[0];
      if (!first) return null;
      const fallback: LibrarySourceProfile = {
        key,
        name: first.sourceName,
        descriptionPt: `${items.length} ${items.length === 1 ? "recurso catalogado" : "recursos catalogados"} desta fonte, com licença e preview declarados.`,
        descriptionEn: `${items.length} catalogued ${items.length === 1 ? "resource" : "resources"} from this source, with its licence and preview mode stated.`,
        siteUrl: first.sourceUrl,
        docsUrl: first.docsUrl,
        license: first.license,
        licenseNotePt: "A licença é definida pelo autor original; confirma a fonte antes de reutilizar.",
        licenseNoteEn: "The licence is set by the original author; check the source before reuse.",
        technologies: [...new Set(items.flatMap((item) => item.technologies))],
      };
      const merged = profile
        ? (() => {
            const { displayName, displayNameEn, ...rest } = profile;
            const name = displayName ?? first.sourceName;
            return { ...fallback, ...rest, key, name, nameEn: displayNameEn ?? name };
          })()
        : { ...fallback, nameEn: fallback.name };
      return {
        ...merged,
        count: items.length,
        items: [...items].sort((a, b) => a.name.localeCompare(b.name)),
        categories: [...new Set(items.map((item) => item.subcategory || item.category))].sort(),
        previews: {
          interactive: items.filter((item) => item.preview === "interactive").length,
          external: items.filter((item) => item.preview === "external").length,
          authorized: items.filter((item) => item.preview === "authorized").length,
          audiovisual: items.filter((item) => item.preview === "audiovisual").length,
        },
      };
    })
    .filter((source): source is LibrarySource => source !== null)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export const LIBRARY_SOURCES = buildSources();
export const LIBRARY_SOURCE_BY_KEY = new Map(LIBRARY_SOURCES.map((source) => [source.key, source]));

export function librarySourceFor(key: string): LibrarySource | undefined {
  return LIBRARY_SOURCE_BY_KEY.get(librarySourceKey(key));
}

/** Other sources worth opening after this one, preferring shared technologies. */
export function relatedLibrarySources(source: LibrarySource, limit = 4): LibrarySource[] {
  const own = new Set(source.technologies);
  return LIBRARY_SOURCES.filter((entry) => entry.key !== source.key)
    .map((entry) => ({
      entry,
      shared: entry.technologies.filter((tech) => own.has(tech)).length,
    }))
    .sort((a, b) => b.shared - a.shared || b.entry.count - a.entry.count)
    .slice(0, limit)
    .map(({ entry }) => entry);
}
