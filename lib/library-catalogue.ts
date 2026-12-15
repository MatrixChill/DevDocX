/**
 * Second catalogue batch — individual components from the major UI libraries
 * and design systems.
 *
 * Each row names a component that the library's own documentation lists, with
 * the documentation path checked against the published index during this
 * phase. Where the path could not be confirmed, the row links the library's
 * component index instead of inventing a URL; that is why some rows share a
 * docs URL.
 *
 * Preview is always `external`: the demonstration lives with the author and
 * DevDocX does not copy it. Local interactive recreations stay in
 * `lib/components.ts` and `lib/effect-atlas.ts`.
 */
import type { LibraryArea, LibraryItem } from "@/lib/library";

type SourceProfile = {
  label: string;
  siteUrl: string;
  /** Prefix for a row's documentation path; empty when rows carry a full URL. */
  docsBase: string;
  /** The per-component path is not stable: link the verified index instead. */
  docsIndexOnly?: boolean;
  license: string;
  licenseNote: string;
  author: string;
  technologies: readonly string[];
  area: LibraryArea;
  category: string;
  pricing?: "free" | "freemium" | "paid" | "unknown";
};

const SOURCE_DEFS = {
  shadcn: {
    label: "shadcn/ui",
    siteUrl: "https://ui.shadcn.com/",
    docsBase: "https://ui.shadcn.com/docs/components/",
    license: "MIT",
    licenseNote:
      "MIT. The source is copied into your project and becomes yours; Radix or Base UI primitives underneath keep their own licences.",
    author: "shadcn",
    technologies: ["React", "Radix UI", "Tailwind CSS"],
    area: "interface",
    category: "interface-components",
  },
  radix: {
    label: "Radix Primitives",
    siteUrl: "https://www.radix-ui.com/primitives",
    docsBase: "https://www.radix-ui.com/primitives/docs/components/",
    license: "MIT",
    licenseNote:
      "MIT. Unstyled primitives: you own the visual layer, the accessible behaviour comes from the primitive.",
    author: "WorkOS",
    technologies: ["React", "TypeScript"],
    area: "interface",
    category: "interface-components",
  },
  baseui: {
    label: "Base UI",
    siteUrl: "https://base-ui.com/",
    docsBase: "https://base-ui.com/react/components/",
    license: "MIT",
    licenseNote:
      "MIT. Headless components from the team behind Radix and MUI; styling stays in your codebase.",
    author: "MUI",
    technologies: ["React", "TypeScript"],
    area: "interface",
    category: "interface-components",
  },
  ant: {
    label: "Ant Design",
    siteUrl: "https://ant.design/",
    docsBase: "https://ant.design/components/",
    license: "MIT",
    licenseNote:
      "MIT for the React implementation. Enterprise data components with their own visual language.",
    author: "Ant Group",
    technologies: ["React", "TypeScript", "CSS-in-JS"],
    area: "interface",
    category: "interface-components",
  },
  mantine: {
    label: "Mantine",
    siteUrl: "https://mantine.dev/",
    docsBase: "https://mantine.dev/core/",
    license: "MIT",
    licenseNote:
      "MIT. A full component set with hooks and a styling system; some extensions ship as separate packages.",
    author: "Mantine",
    technologies: ["React", "TypeScript", "CSS Modules"],
    area: "interface",
    category: "interface-components",
  },
  mui: {
    label: "Material UI",
    siteUrl: "https://mui.com/material-ui/",
    docsBase: "https://mui.com/material-ui/",
    license: "MIT",
    licenseNote:
      "MIT for the community edition. MUI X advanced data components have separate paid licences.",
    author: "MUI",
    technologies: ["React", "Emotion", "Material Design"],
    area: "interface",
    category: "interface-components",
  },
  chakra: {
    label: "Chakra UI",
    siteUrl: "https://chakra-ui.com/",
    docsBase: "https://chakra-ui.com/docs/components/",
    license: "MIT",
    licenseNote:
      "MIT. Styling through props and tokens; v3 changed several component names, so check the version you install.",
    author: "Chakra Systems",
    technologies: ["React", "TypeScript", "Emotion"],
    area: "interface",
    category: "interface-components",
  },
  flowbite: {
    label: "Flowbite",
    siteUrl: "https://flowbite.com/",
    docsBase: "https://flowbite.com/docs/components/",
    license: "MIT",
    licenseNote:
      "MIT for the open-source components. The Figma kit and some blocks are separate paid products.",
    author: "Flowbite",
    technologies: ["Tailwind CSS", "JavaScript", "HTML"],
    area: "interface",
    category: "interface-components",
    pricing: "freemium",
  },
  daisyui: {
    label: "daisyUI",
    siteUrl: "https://daisyui.com/",
    docsBase: "https://daisyui.com/components/",
    license: "MIT",
    licenseNote:
      "MIT. Pure CSS component classes on top of Tailwind; no JavaScript runtime is added.",
    author: "Pouya Saadeghi",
    technologies: ["Tailwind CSS", "CSS"],
    area: "interface",
    category: "interface-components",
  },
  preline: {
    label: "Preline UI",
    siteUrl: "https://preline.co/",
    docsBase: "https://preline.co/docs/",
    license: "MIT (open-source core)",
    licenseNote:
      "The open-source components are MIT; Preline Pro templates and some advanced blocks are paid. Confirm which tier a block belongs to.",
    author: "Preline Labs",
    technologies: ["Tailwind CSS", "JavaScript", "HTML"],
    area: "interface",
    category: "interface-components",
    pricing: "freemium",
  },
  hyperui: {
    label: "HyperUI",
    siteUrl: "https://www.hyperui.dev/",
    docsBase: "https://www.hyperui.dev/",
    docsIndexOnly: true,
    license: "MIT",
    licenseNote: "MIT. Copy-paste Tailwind sections with no JavaScript dependency.",
    author: "Mark Mead",
    technologies: ["Tailwind CSS", "HTML"],
    area: "interface",
    category: "interface-components",
  },
  originui: {
    label: "Origin UI",
    siteUrl: "https://originui.com/",
    docsBase: "https://originui.com/",
    license: "MIT",
    licenseNote:
      "MIT. React and Tailwind components built on the shadcn pattern; copy the file and keep the notice.",
    author: "Origin Space",
    technologies: ["React", "Tailwind CSS", "Radix UI"],
    area: "interface",
    category: "interface-components",
  },
  tailwindplus: {
    label: "Tailwind Plus",
    siteUrl: "https://tailwindcss.com/plus",
    docsBase: "https://tailwindcss.com/plus",
    license: "Proprietary (paid)",
    licenseNote:
      "Paid product from Tailwind Labs. The licence allows use in unlimited projects but not redistribution of the blocks themselves.",
    author: "Tailwind Labs",
    technologies: ["Tailwind CSS", "React", "HTML"],
    area: "interface",
    category: "interface-components",
    pricing: "paid",
  },
  hover: {
    label: "Hover.dev",
    siteUrl: "https://www.hover.dev/",
    docsBase: "https://www.hover.dev/components",
    license: "Proprietary (free and premium components)",
    licenseNote:
      "Component source is provided for use in your projects; some components are premium. Confirm the terms on the component page before shipping.",
    author: "Hover.dev",
    technologies: ["React", "Tailwind CSS", "Motion"],
    area: "interface",
    category: "interface-components",
    pricing: "freemium",
  },
  uiverse: {
    label: "UIverse",
    siteUrl: "https://uiverse.io/",
    docsBase: "https://uiverse.io/",
    license: "Per-element licence",
    licenseNote:
      "Community elements, each published by its author. The element page states the licence; confirm it before copying.",
    author: "UIverse community",
    technologies: ["CSS", "HTML"],
    area: "interface",
    category: "interface-components",
  },
  twentyfirst: {
    label: "21st.dev",
    siteUrl: "https://21st.dev/",
    docsBase: "https://21st.dev/",
    license: "Per-component licence",
    licenseNote:
      "A registry of community and vendor components; the licence and dependencies are declared on each component page.",
    author: "21st.dev community",
    technologies: ["React", "Tailwind CSS", "shadcn/ui"],
    area: "interface",
    category: "interface-components",
    pricing: "freemium",
  },
  nuxtui: {
    label: "Nuxt UI",
    siteUrl: "https://ui.nuxt.com/",
    docsBase: "https://ui.nuxt.com/components/",
    license: "MIT",
    licenseNote:
      "MIT. Vue components for Nuxt with Tailwind and Reka UI underneath; the Pro tier adds templates, not the components.",
    author: "Nuxt Labs",
    technologies: ["Vue", "Nuxt", "Tailwind CSS"],
    area: "interface",
    category: "interface-components",
    pricing: "freemium",
  },
  reactaria: {
    label: "React Aria",
    siteUrl: "https://react-spectrum.adobe.com/react-aria/",
    docsBase: "https://react-spectrum.adobe.com/react-aria/",
    license: "Apache-2.0",
    licenseNote:
      "Apache-2.0. Hooks and components that implement WAI-ARIA patterns; styling is entirely yours.",
    author: "Adobe",
    technologies: ["React", "TypeScript"],
    area: "interface",
    category: "interface-components",
  },
  headlessui: {
    label: "Headless UI",
    siteUrl: "https://headlessui.com/",
    docsBase: "https://headlessui.com/react/",
    license: "MIT",
    licenseNote:
      "MIT. Unstyled, accessible components for React and Vue; the design is your responsibility.",
    author: "Tailwind Labs",
    technologies: ["React", "Vue", "TypeScript"],
    area: "interface",
    category: "interface-components",
  },
  ariakit: {
    label: "Ariakit",
    siteUrl: "https://ariakit.com/",
    docsBase: "https://ariakit.com/reference/",
    license: "MIT",
    licenseNote:
      "MIT. Accessible primitives with a strong focus on keyboard interaction and composition.",
    author: "Diego Haz",
    technologies: ["React", "TypeScript"],
    area: "interface",
    category: "interface-components",
  },
  tremor: {
    label: "Tremor",
    siteUrl: "https://tremor.so/",
    docsBase: "https://blocks.tremor.so/",
    docsIndexOnly: true,
    license: "Apache-2.0",
    licenseNote:
      "Apache-2.0 for the copy-paste chart and dashboard components; check the current package split before installing.",
    author: "Tremor",
    technologies: ["React", "Tailwind CSS", "Recharts"],
    area: "interface",
    category: "interface-components",
  },
  bootstrap: {
    label: "Bootstrap",
    siteUrl: "https://getbootstrap.com/",
    docsBase: "https://getbootstrap.com/docs/5.3/components/",
    license: "MIT",
    licenseNote:
      "MIT. Framework-agnostic CSS and JavaScript components with a documented accessibility baseline.",
    author: "Bootstrap team",
    technologies: ["CSS", "JavaScript", "HTML"],
    area: "interface",
    category: "interface-components",
  },
  codrops: {
    label: "Codrops",
    siteUrl: "https://tympanus.net/codrops/",
    docsBase: "https://tympanus.net/codrops/hub/",
    license: "MIT (per demo repository)",
    licenseNote:
      "Tutorials and demos are published with their own repository and licence; check the demo's repository before reuse.",
    author: "Codrops",
    technologies: ["CSS", "JavaScript", "GSAP", "WebGL"],
    area: "interface",
    category: "interface-components",
  },
} as const;

type SourceKey = keyof typeof SOURCE_DEFS;

const SOURCES: Record<SourceKey, SourceProfile> = SOURCE_DEFS;

type Row = [
  name: string,
  path: string,
  subcategory: string,
  tags: string,
  pt: string,
  en: string,
  extra?: {
    area?: LibraryArea;
    intents?: string;
    featured?: boolean;
    docs?: string;
    license?: string;
    licenseNote?: string;
    pricing?: "free" | "freemium" | "paid" | "unknown";
    needsReview?: boolean;
  },
];

function splitWords(value: string): string[] {
  return value.split(/\s+/).filter(Boolean);
}

function itemFor(source: SourceKey, row: Row): LibraryItem {
  const [name, path, subcategory, tags, pt, en, extra = {}] = row;
  const profile = SOURCES[source];
  const docsUrl = extra.docs ?? (path && !profile.docsIndexOnly ? `${profile.docsBase}${path}` : profile.docsBase);
  const slug = path
    ? path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase()
    : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const id = `component-${source}-${slug}`;
  return {
    id,
    kind: "component",
    area: extra.area ?? profile.area,
    name,
    source,
    sourceName: profile.label,
    descriptionPt: pt,
    descriptionEn: en,
    translated: true,
    category: profile.category,
    subcategory,
    tags: splitWords(tags),
    intents: splitWords(extra.intents ?? tags),
    technologies: [...profile.technologies],
    license: extra.license ?? profile.license,
    licenseNote: extra.licenseNote ?? profile.licenseNote,
    pricing: extra.pricing ?? profile.pricing ?? "free",
    preview: "external",
    href: `/library/item/${id}`,
    sourceUrl: profile.siteUrl,
    docsUrl,
    demoUrl: docsUrl,
    author: profile.author,
    featured: extra.featured,
    needsReview: extra.needsReview,
  };
}

const SHADCN_ROWS: Row[] = [
  ["Button", "button", "buttons", "button action variants", "Botão com variantes, tamanhos e estado de foco visível; o código passa a fazer parte do projeto.", "A button with variants, sizes and a visible focus ring; the code becomes part of your project.", { featured: true }],
  ["Card", "card", "cards", "card surface container", "Cartão com cabeçalho, conteúdo e rodapé separados, pronto a receber qualquer composição.", "A card with header, content and footer kept separate, ready for any composition."],
  ["Dialog", "dialog", "overlays", "dialog modal focus overlay", "Diálogo modal com foco preso, fecho por Escape e conteúdo anunciado ao abrir.", "A modal dialog with trapped focus, Escape to close and content announced on open."],
  ["Dropdown Menu", "dropdown-menu", "navigation", "menu dropdown keyboard actions", "Menu de ações com navegação por setas, separadores e itens desativados.", "An action menu with arrow-key navigation, separators and disabled items."],
  ["Select", "select", "forms", "select listbox form options", "Seleção com lista pesquisável, teclado completo e valor visível no gatilho.", "A selection control with a searchable list, full keyboard support and the value visible in the trigger."],
  ["Table", "table", "data", "table data rows headers", "Tabela semântica com cabeçalhos, legendas e estados de linha, sem lógica de ordenação escondida.", "A semantic table with headers, captions and row states, without hidden sorting logic."],
  ["Calendar", "calendar", "calendars", "calendar date month", "Calendário mensal com navegação por teclado e dias fora do mês marcados.", "A month calendar with keyboard navigation and out-of-month days marked."],
  ["Popover", "popover", "overlays", "popover floating anchor", "Painel flutuante ancorado a um elemento, com posicionamento e foco geridos.", "A floating panel anchored to an element, with managed positioning and focus."],
  ["Form", "form", "forms", "form validation labels errors", "Campos com rótulo, descrição e mensagem de erro ligados ao input por atributos.", "Fields whose label, description and error message are tied to the input through attributes."],
  ["Breadcrumb", "breadcrumb", "navigation", "breadcrumb hierarchy trail", "Trilha de navegação com separadores e página atual marcada por aria-current.", "A navigation trail with separators and the current page marked by aria-current."],
  ["Avatar", "avatar", "feedback", "avatar image initials fallback", "Imagem de perfil com iniciais de fallback e estado de carregamento.", "A profile image with initials as fallback and a loading state."],
  ["Badge", "badge", "feedback", "badge status label", "Etiqueta compacta para estado ou categoria, com variantes de cor legíveis.", "A compact label for status or category, with legible colour variants."],
  ["Carousel", "carousel", "carousels", "carousel slides scroll snap", "Carrossel com scroll snap, navegação por botões e suporte de teclado.", "A carousel with scroll snap, button navigation and keyboard support."],
  ["Resizable", "resizable", "layout", "resizable panels split layout", "Painéis redimensionáveis com limites mínimos e manipulação por teclado.", "Resizable panels with minimum sizes and keyboard handling."],
  ["Navigation Menu", "navigation-menu", "navigation", "menu navigation mega dropdown", "Navegação principal com submenus, indicador de seção ativa e teclado completo.", "Primary navigation with submenus, an active-section indicator and full keyboard support."],
  ["Pagination", "pagination", "navigation", "pagination pages next previous", "Paginação com páginas, anterior e seguinte, e estado atual anunciado.", "Pagination with pages, previous and next, and the current state announced."],
  ["Progress", "progress", "feedback", "progress bar value loading", "Barra de progresso com valor acessível e modo indeterminado distinto.", "A progress bar with an accessible value and a distinct indeterminate mode."],
  ["Radio Group", "radio-group", "forms", "radio group form choice", "Escolha única com setas para navegar e o grupo identificado por rótulo.", "A single choice with arrow-key navigation and the group identified by a label."],
  ["Switch", "switch", "forms", "switch toggle state form", "Interruptor de dois estados com rótulo clicável e estado lido por tecnologias de apoio.", "A two-state switch with a clickable label and its state exposed to assistive technology."],
  ["Alert", "alert", "feedback", "alert message status inline", "Mensagem inline com variantes de informação, aviso e erro, sem interromper a leitura.", "An inline message with info, warning and error variants that does not interrupt reading."],
  ["Alert Dialog", "alert-dialog", "overlays", "confirm dialog destructive action", "Confirmação modal para ações destrutivas, com foco no botão seguro.", "A modal confirmation for destructive actions, with focus on the safe button."],
  ["Hover Card", "hover-card", "overlays", "hover card preview profile", "Pré-visualização rica ao focar um nome ou ligação, sem esconder o conteúdo principal.", "A rich preview when focusing a name or link, without hiding the main content."],
  ["Input OTP", "input-otp", "forms", "otp code input verification", "Código de verificação em dígitos separados, com colar e navegação automática.", "A verification code in separate digits, with paste and automatic navigation."],
];

const RADIX_ROWS: Row[] = [
  ["Accordion", "accordion", "layout", "accordion disclosure expand", "Secções expansíveis com um ou vários itens abertos e alturas animadas.", "Expandable sections with one or several items open and animated heights."],
  ["Dialog", "dialog", "overlays", "dialog modal focus trap", "Primitiva de diálogo modal com foco preso e retorno do foco ao gatilho.", "A modal dialog primitive with trapped focus and focus returned to the trigger."],
  ["Dropdown Menu", "dropdown-menu", "navigation", "menu dropdown submenu keyboard", "Menu com submenus, atalhos e navegação por setas e typeahead.", "A menu with submenus, shortcuts and arrow-key plus typeahead navigation."],
  ["Popover", "popover", "overlays", "popover floating collision anchor", "Popover com ancoragem e deteção de colisão contra as margens do ecrã.", "A popover with anchoring and collision detection against the screen edges."],
  ["Tooltip", "tooltip", "overlays", "tooltip hover focus label", "Dica acessível com atraso, fecho por Escape e associação ao controlo.", "An accessible tooltip with a delay, Escape to close and association to the control."],
  ["Select", "select", "forms", "select listbox typeahead options", "Seleção com typeahead, grupos e navegação por teclado.", "A select with typeahead, groups and keyboard navigation."],
  ["Slider", "slider", "forms", "slider range value keyboard", "Controlo de intervalo com passos, teclado e valor anunciado.", "A range control with steps, keyboard support and the value announced."],
  ["Switch", "switch", "forms", "switch toggle form", "Interruptor acessível com estado e rótulo associados.", "An accessible switch with its state and label associated."],
  ["Tabs", "tabs", "navigation", "tabs panels roving focus", "Separadores com roving tabindex e painéis ligados por aria-controls.", "Tabs with roving tabindex and panels linked by aria-controls."],
  ["Toast", "toast", "feedback", "toast notification queue", "Notificações temporárias com fila, pausa e região viva.", "Temporary notifications with a queue, pause and a live region."],
  ["Navigation Menu", "navigation-menu", "navigation", "navigation menu mega keyboard", "Navegação com painéis, indicador ativo e navegação por setas.", "Navigation with panels, an active indicator and arrow-key navigation."],
  ["Context Menu", "context-menu", "navigation", "context menu right click actions", "Menu de contexto no botão direito, com o mesmo suporte de teclado do menu normal.", "A right-click context menu with the same keyboard support as the regular menu."],
  ["Hover Card", "hover-card", "overlays", "hover card preview link", "Cartão de pré-visualização que abre ao focar ou passar o ponteiro.", "A preview card that opens on focus or hover."],
  ["Scroll Area", "scroll-area", "layout", "scroll custom scrollbar area", "Área com scroll próprio e barras estilizadas, mantendo o scroll nativo.", "An area with its own scroll and styled bars while keeping native scrolling."],
  ["Menubar", "menubar", "navigation", "menubar application menu", "Barra de menus de aplicação com submenus e navegação entre menus.", "An application menu bar with submenus and navigation between menus."],
  ["Progress", "progress", "feedback", "progress value loading", "Barra de progresso com valor determinado ou indeterminado.", "A progress bar with a determinate or indeterminate value."],
  ["Checkbox", "checkbox", "forms", "checkbox form multiple", "Caixa de seleção com estado misto e rótulo clicável.", "A checkbox with an indeterminate state and a clickable label."],
  ["Toggle Group", "toggle-group", "forms", "toggle group segmented choice", "Grupo de botões de alternância para escolha única ou múltipla.", "A group of toggle buttons for single or multiple choice."],
];

const BASEUI_ROWS: Row[] = [
  ["Dialog", "dialog", "overlays", "dialog modal focus", "Diálogo modal sem estilo, com foco e empilhamento resolvidos pela primitiva.", "An unstyled modal dialog with focus and stacking handled by the primitive."],
  ["Popover", "popover", "overlays", "popover floating anchor", "Popover com posicionamento automático e fecho por interação exterior.", "A popover with automatic positioning and close on outside interaction."],
  ["Select", "select", "forms", "select listbox options", "Seleção sem estilo com teclado, typeahead e grupos.", "An unstyled select with keyboard, typeahead and groups."],
  ["Combobox", "combobox", "forms", "combobox autocomplete list", "Campo com lista filtrável, valores múltiplos e estado vazio.", "A field with a filterable list, multiple values and an empty state."],
  ["Menu", "menu", "navigation", "menu actions submenu", "Menu de ações com submenus, atalhos e foco gerido.", "An action menu with submenus, shortcuts and managed focus."],
  ["Tabs", "tabs", "navigation", "tabs panels keyboard", "Separadores com painéis e navegação por setas.", "Tabs with panels and arrow-key navigation."],
  ["Tooltip", "tooltip", "overlays", "tooltip hover label", "Dica com atraso configurável e associação ao gatilho.", "A tooltip with a configurable delay and association to the trigger."],
  ["Slider", "slider", "forms", "slider range value", "Controlo de intervalo com múltiplos valores e teclado.", "A range control with multiple values and keyboard support."],
  ["Switch", "switch", "forms", "switch toggle state", "Interruptor com estado acessível e rótulo.", "A switch with an accessible state and label."],
  ["Progress", "progress", "feedback", "progress loading value", "Indicador de progresso com valor e estado indeterminado.", "A progress indicator with a value and an indeterminate state."],
  ["Toast", "toast", "feedback", "toast notification stack", "Notificações empilhadas com temporizador e ação.", "Stacked notifications with a timer and an action."],
  ["Number Field", "number-field", "forms", "number input stepper value", "Campo numérico com passos, limites e formatação.", "A numeric field with steps, bounds and formatting."],
  ["Accordion", "accordion", "layout", "accordion disclosure expand", "Secções expansíveis com animação e estado controlável.", "Expandable sections with animation and controllable state."],
  ["Field", "field", "forms", "field label description error", "Agrupamento de rótulo, descrição e erro para um controlo.", "A grouping of label, description and error for one control."],
  ["Avatar", "avatar", "feedback", "avatar image fallback", "Imagem de perfil com fallback e estado de carregamento.", "A profile image with a fallback and a loading state."],
];

const ANT_ROWS: Row[] = [
  ["Table", "table", "data", "table data sort filter pagination", "Tabela com ordenação, filtros, seleção de linhas e paginação integradas.", "A table with sorting, filters, row selection and pagination built in."],
  ["Form", "form", "forms", "form validation fields rules", "Formulário com regras de validação declarativas e mensagens por campo.", "A form with declarative validation rules and per-field messages."],
  ["DatePicker", "date-picker", "calendars", "date picker range calendar", "Seletor de data e intervalo com calendário e entrada por teclado.", "A date and range picker with a calendar and keyboard entry."],
  ["Calendar", "calendar", "calendars", "calendar date month events", "Calendário com vista mensal e marcadores de conteúdo por dia.", "A calendar with a month view and per-day content markers."],
  ["Carousel", "carousel", "carousels", "carousel slides autoplay", "Carrossel com navegação, autoplay opcional e conteúdo arbitrário.", "A carousel with navigation, optional autoplay and arbitrary content."],
  ["Modal", "modal", "overlays", "modal dialog confirm", "Diálogo modal com rodapé de ações e controlo de foco.", "A modal dialog with an action footer and focus control."],
  ["Drawer", "drawer", "overlays", "drawer panel side", "Painel deslizante com posição configurável e conteúdo longo.", "A sliding panel with configurable placement and long content."],
  ["Menu", "menu", "navigation", "menu navigation dropdown", "Menu de navegação com submenus, ícones e seleção.", "A navigation menu with submenus, icons and selection."],
  ["Tree", "tree", "data", "tree hierarchy expand nodes", "Árvore hierárquica com expansão, seleção e verificação de nós.", "A hierarchical tree with expansion, selection and node checking."],
  ["Transfer", "transfer", "data", "transfer list move items", "Listas emparelhadas para mover itens entre origem e destino.", "Paired lists for moving items between source and destination."],
  ["Upload", "upload", "forms", "upload files drag drop", "Envio de ficheiros com arrastar, progresso e lista de erros.", "File upload with drag and drop, progress and an error list."],
  ["Steps", "steps", "navigation", "steps progress wizard", "Indicador de passos com estado atual, concluído e erro.", "A step indicator with current, completed and error states."],
  ["Timeline", "timeline", "layout", "timeline events history", "Linha temporal com eventos, ícones e conteúdo alternado.", "A timeline with events, icons and alternating content."],
  ["Descriptions", "descriptions", "data", "descriptions key value details", "Lista de pares chave-valor para fichas de detalhe.", "A key-value list for detail records."],
  ["Statistic", "statistic", "dashboards", "statistic metric number trend", "Número de destaque com prefixo, sufixo e precisão configuráveis.", "A headline number with configurable prefix, suffix and precision."],
];

const MANTINE_ROWS: Row[] = [
  ["AppShell", "app-shell", "layout", "appshell layout sidebar header", "Estrutura de aplicação com cabeçalho, barra lateral e conteúdo responsivo.", "An application frame with header, sidebar and responsive content."],
  ["Combobox", "combobox", "forms", "combobox autocomplete options", "Campo com lista filtrável e opções agrupadas.", "A field with a filterable list and grouped options."],
  ["Spotlight", "spotlight", "command", "command palette search actions", "Paleta de comandos com pesquisa e ações, instalada como pacote próprio.", "A command palette with search and actions, shipped as its own package."],
  ["Menu", "menu", "navigation", "menu dropdown context", "Menu com submenus, atalhos e posicionamento automático.", "A menu with submenus, shortcuts and automatic positioning."],
  ["Modal", "modal", "overlays", "modal dialog overlay", "Diálogo modal com transições e foco gerido.", "A modal dialog with transitions and managed focus."],
  ["Drawer", "drawer", "overlays", "drawer panel side", "Painel lateral com posições e transições configuráveis.", "A side panel with configurable positions and transitions."],
  ["Tabs", "tabs", "navigation", "tabs panels keyboard", "Separadores com painéis e indicador ativo.", "Tabs with panels and an active indicator."],
  ["Stepper", "stepper", "navigation", "stepper steps wizard", "Passos com estados, descrição e navegação controlada.", "Steps with states, description and controlled navigation."],
  ["Timeline", "timeline", "layout", "timeline events history", "Linha temporal com itens ativos e conteúdo rico.", "A timeline with active items and rich content."],
  ["Carousel", "carousel", "carousels", "carousel slides controls", "Carrossel com controlos, indicadores e arrastar.", "A carousel with controls, indicators and drag."],
  ["HoverCard", "hover-card", "overlays", "hover card preview", "Cartão de pré-visualização ao passar o ponteiro.", "A preview card on hover."],
  ["SegmentedControl", "segmented-control", "forms", "segmented control choice tabs", "Escolha segmentada com indicador deslizante e teclado.", "A segmented choice with a sliding indicator and keyboard support."],
  ["ColorPicker", "color-picker", "forms", "color picker palette input", "Seletor de cor com saturação, matiz e entrada hexadecimal.", "A colour picker with saturation, hue and hex input."],
  ["Notification", "notification", "feedback", "notification toast system", "Notificações do sistema com posições e fila.", "System notifications with positions and a queue."],
  ["DatePicker", "date-picker", "calendars", "date picker calendar range", "Seletor de data com calendário e intervalos.", "A date picker with a calendar and ranges."],
  ["Charts", "charts", "dashboards", "charts dashboard data", "Gráficos para dashboards, instalados como pacote separado.", "Charts for dashboards, installed as a separate package."],
  ["NumberInput", "number-input", "forms", "number input stepper format", "Campo numérico com passos, limites, formatação e teclado.", "A numeric field with steps, limits, formatting and keyboard support."],
  ["PinInput", "pin-input", "forms", "pin code one-time input", "Entrada de código curto com campos encadeados e colagem automática.", "A short-code input with chained fields and paste handling."],
  ["Tree", "tree", "data", "tree hierarchy expand nodes", "Árvore com expansão, seleção e navegação por teclado em hierarquias profundas.", "A tree with expansion, selection and keyboard navigation for deep hierarchies."],
  ["Dropzone", "dropzone", "forms", "dropzone upload files drag", "Área de arrastar e largar com estados de aceitação e rejeição de ficheiros.", "A drag-and-drop area with accepted and rejected file states."],
  ["RichTextEditor", "rich-text-editor", "forms", "editor rich text toolbar", "Editor de texto com barra de ferramentas, atalhos e conteúdo controlado.", "A text editor with a toolbar, shortcuts and controlled content."],
  ["Pill", "pill", "feedback", "pill tag removable", "Etiqueta removível com ícone e ação de fecho acessível.", "A removable tag with an icon and an accessible close action."],
  ["Spoiler", "spoiler", "layout", "spoiler collapse show more", "Conteúdo longo com expansão controlada e altura animada.", "Long content with controlled expansion and animated height."],
  ["Affix", "affix", "layout", "affix sticky floating action", "Elemento fixo numa posição do ecrã, útil para ações persistentes.", "An element pinned to a screen position, useful for persistent actions."],
];

const MUI_ROWS: Row[] = [
  ["Autocomplete", "react-autocomplete/", "forms", "autocomplete combobox suggestions", "Campo com sugestões, seleção múltipla e estados de carregamento.", "A field with suggestions, multiple selection and loading states."],
  ["Dialog", "react-dialog/", "overlays", "dialog modal scroll", "Diálogo modal com conteúdo deslizante e ações no rodapé.", "A modal dialog with scrollable content and footer actions."],
  ["Drawer", "react-drawer/", "overlays", "drawer navigation panel", "Painel lateral permanente, temporário ou responsivo.", "A permanent, temporary or responsive side panel."],
  ["Table", "react-table/", "data", "table data sort select", "Tabela com ordenação, seleção e paginação.", "A table with sorting, selection and pagination."],
  ["Snackbar", "react-snackbar/", "feedback", "snackbar toast message", "Mensagem breve com ação e posicionamento configurável.", "A brief message with an action and configurable placement."],
  ["Stepper", "react-stepper/", "navigation", "stepper steps wizard", "Passos horizontais ou verticais com estados.", "Horizontal or vertical steps with states."],
  ["Tabs", "react-tabs/", "navigation", "tabs panels navigation", "Separadores com painéis e indicador animado.", "Tabs with panels and an animated indicator."],
  ["TextField", "react-text-field/", "forms", "input field label validation", "Campo de texto com rótulo, ajuda e erro.", "A text field with label, helper text and error."],
  ["Slider", "react-slider/", "forms", "slider range value", "Controlo de intervalo com marcas e valor.", "A range control with marks and a value."],
  ["Tooltip", "react-tooltip/", "overlays", "tooltip label hover", "Dica com posicionamento e atraso configuráveis.", "A tooltip with configurable placement and delay."],
  ["Badge", "react-badge/", "feedback", "badge status count", "Etiqueta de estado ou contagem com variantes e posicionamento sobre um ícone.", "A status or count badge with variants and positioning over an icon."],
  ["Divider", "react-divider/", "layout", "divider separator spacing", "Separador horizontal ou vertical com variantes e texto central.", "A horizontal or vertical divider with variants and centred text."],
  ["Skeleton", "react-skeleton/", "feedback", "skeleton loading placeholder", "Placeholder de carregamento com formas que preservam a grelha final.", "A loading placeholder whose shapes preserve the final grid."],
  ["SpeedDial", "react-speed-dial/", "navigation", "speed dial floating actions", "Ações flutuantes que se abrem a partir de um botão principal.", "Floating actions that open from a primary button."],
  ["TransferList", "react-transfer-list/", "data", "transfer list move items", "Listas emparelhadas para mover itens entre origem e destino.", "Paired lists for moving items between source and destination."],
  ["Masonry", "react-masonry/", "layout", "masonry grid columns", "Grelha em colunas com alturas variáveis e ordem de leitura preservada.", "A column grid with variable heights and preserved reading order."],
  ["Popover", "react-popover/", "overlays", "popover floating anchor", "Painel flutuante ancorado com foco e fecho exterior geridos.", "An anchored floating panel with managed focus and outside close."],
  ["Menu", "react-menu/", "navigation", "menu actions keyboard", "Menu de ações com teclado, separadores e itens desativados.", "An action menu with keyboard support, separators and disabled items."],
  ["Select", "react-select/", "forms", "select listbox options", "Seleção com lista, valor visível e teclado completo.", "A selection control with a list, visible value and full keyboard support."],
];

const CHAKRA_ROWS: Row[] = [
  ["Accordion", "accordion", "layout", "accordion disclosure", "Secções expansíveis com ícones e conteúdo animado.", "Expandable sections with icons and animated content."],
  ["Dialog", "dialog", "overlays", "dialog modal focus", "Diálogo modal com foco preso e fecho por Escape.", "A modal dialog with trapped focus and Escape to close."],
  ["Drawer", "drawer", "overlays", "drawer panel side", "Painel deslizante com posições e tamanhos.", "A sliding panel with positions and sizes."],
  ["Menu", "menu", "navigation", "menu actions submenu", "Menu de ações com submenus e teclado.", "An action menu with submenus and keyboard support."],
  ["Popover", "popover", "overlays", "popover floating anchor", "Popover ancorado com fecho exterior.", "An anchored popover that closes on outside interaction."],
  ["Tabs", "tabs", "navigation", "tabs panels indicator", "Separadores com painéis e indicador ativo.", "Tabs with panels and an active indicator."],
  ["Table", "table", "data", "table data rows", "Tabela com cabeçalhos, estados e scroll horizontal.", "A table with headers, states and horizontal scroll."],
  ["Form", "field", "forms", "form field label error", "Campos com rótulo, ajuda e erro ligados ao controlo.", "Fields with label, helper text and error tied to the control."],
  ["Toast", "toast", "feedback", "toast notification", "Notificações com posições, duração e ação.", "Notifications with placement, duration and an action."],
  ["Card", "card", "cards", "card surface layout", "Cartão com cabeçalho, corpo e rodapé.", "A card with header, body and footer."],
  ["Badge", "badge", "feedback", "badge status label", "Etiqueta compacta de estado com variantes legíveis.", "A compact status label with legible variants."],
  ["Skeleton", "skeleton", "feedback", "skeleton loading placeholder", "Placeholder de carregamento com formas e animação contida.", "A loading placeholder with shapes and restrained animation."],
  ["Progress", "progress", "feedback", "progress value loading", "Barra de progresso determinada ou indeterminada com valor acessível.", "A determinate or indeterminate progress bar with an accessible value."],
  ["Avatar", "avatar", "feedback", "avatar image fallback", "Imagem de perfil com iniciais de fallback e estado de erro.", "A profile image with initials as fallback and an error state."],
  ["Breadcrumb", "breadcrumb", "navigation", "breadcrumb trail hierarchy", "Trilha de navegação com separadores e página atual marcada.", "A navigation trail with separators and the current page marked."],
];

const FLOWBITE_ROWS: Row[] = [
  ["Accordion", "accordion/", "layout", "accordion disclosure", "Secções expansíveis com controlo por botão e ícone.", "Expandable sections controlled by a button and icon."],
  ["Alert", "alerts/", "feedback", "alert message status", "Mensagens com ícones e variantes de estado.", "Messages with icons and state variants."],
  ["Breadcrumb", "breadcrumb/", "navigation", "breadcrumb trail hierarchy", "Trilha de navegação com ícones e separadores.", "A navigation trail with icons and separators."],
  ["Carousel", "carousel/", "carousels", "carousel slides controls", "Carrossel com controlos, indicadores e transições.", "A carousel with controls, indicators and transitions."],
  ["Chat Bubble", "chat-bubble/", "chat", "chat bubble message conversation", "Balões de conversa com avatar, hora e estados de entrega.", "Chat bubbles with avatar, time and delivery states."],
  ["Datepicker", "datepicker/", "calendars", "date picker calendar", "Seletor de data com calendário e limites.", "A date picker with a calendar and bounds."],
  ["Drawer", "drawer/", "overlays", "drawer panel side", "Painel deslizante com posições e conteúdo longo.", "A sliding panel with positions and long content."],
  ["Dropdown", "dropdowns/", "navigation", "dropdown menu actions", "Menu de ações com ícones, separadores e atalhos.", "An action menu with icons, separators and shortcuts."],
  ["Modal", "modal/", "overlays", "modal dialog confirm", "Diálogo modal com tamanhos e ações.", "A modal dialog with sizes and actions."],
  ["Navbar", "navbar/", "navigation", "navbar header navigation", "Cabeçalho com navegação, menu móvel e ações.", "A header with navigation, a mobile menu and actions."],
  ["Pagination", "pagination/", "navigation", "pagination pages", "Paginação com anterior, seguinte e páginas.", "Pagination with previous, next and pages."],
  ["Sidebar", "sidebar/", "navigation", "sidebar navigation layout", "Barra lateral com grupos e estado ativo.", "A sidebar with groups and an active state."],
  ["Table", "tables/", "data", "table data rows", "Tabela com cabeçalhos e estados de linha.", "A table with headers and row states."],
  ["Timeline", "timeline/", "layout", "timeline events history", "Linha temporal com ícones e conteúdo.", "A timeline with icons and content."],
  ["Toast", "toast/", "feedback", "toast notification", "Notificações temporárias com ícone e ação.", "Temporary notifications with an icon and action."],
];

const DAISYUI_ROWS: Row[] = [
  ["Accordion", "accordion/", "layout", "accordion disclosure", "Acordeão em CSS puro com radio ou checkbox como estado.", "A pure-CSS accordion using a radio or checkbox as state."],
  ["Alert", "alert/", "feedback", "alert message status", "Mensagens com variantes de cor e ícone.", "Messages with colour variants and an icon."],
  ["Avatar", "avatar/", "feedback", "avatar image placeholder", "Avatar com imagem, iniciais ou placeholder e estados.", "An avatar with an image, initials or placeholder and states."],
  ["Badge", "badge/", "feedback", "badge label status", "Etiqueta compacta com variantes e posicionamento.", "A compact label with variants and positioning."],
  ["Button", "button/", "buttons", "button action variants", "Botões com variantes, tamanhos e estados, sem JavaScript.", "Buttons with variants, sizes and states, without JavaScript."],
  ["Card", "card/", "cards", "card surface layout", "Cartão com corpo, título e ações opcionais.", "A card with body, title and optional actions."],
  ["Carousel", "carousel/", "carousels", "carousel slides scroll", "Carrossel com scroll horizontal e indicadores.", "A carousel with horizontal scroll and indicators."],
  ["Chat", "chat/", "chat", "chat message conversation", "Bolhas de conversa com cabeçalho e rodapé.", "Chat bubbles with header and footer."],
  ["Drawer", "drawer/", "overlays", "drawer panel side", "Painel lateral com overlay e fecho.", "A side panel with an overlay and close control."],
  ["Menu", "menu/", "navigation", "menu navigation vertical", "Menu vertical com submenus e estado ativo.", "A vertical menu with submenus and an active state."],
  ["Modal", "modal/", "overlays", "modal dialog", "Diálogo modal com backdrop e ações.", "A modal dialog with a backdrop and actions."],
  ["Navbar", "navbar/", "navigation", "navbar header", "Cabeçalho com marca, navegação e menu móvel.", "A header with brand, navigation and a mobile menu."],
  ["Rating", "rating/", "forms", "rating stars input", "Classificação por estrelas com meio passo.", "A star rating with half steps."],
  ["Skeleton", "skeleton/", "loading", "skeleton loading placeholder", "Placeholders com pulso para conteúdo em carregamento.", "Pulsing placeholders for loading content."],
  ["Stat", "stat/", "dashboards", "stat metric number", "Bloco de métrica com título, valor e descrição.", "A metric block with title, value and description."],
  ["Steps", "steps/", "navigation", "steps progress wizard", "Passos com estados e conteúdo associado.", "Steps with states and associated content."],
  ["Table", "table/", "data", "table data rows zebra", "Tabela com cabeçalho fixo e linhas alternadas.", "A table with a fixed header and zebra rows."],
  ["Tabs", "tab/", "navigation", "tabs panels", "Separadores em caixa ou sublinhado.", "Boxed or underlined tabs."],
  ["Timeline", "timeline/", "layout", "timeline events vertical", "Linha temporal vertical com marcadores.", "A vertical timeline with markers."],
  ["Toggle", "toggle/", "forms", "toggle switch state", "Interruptor com ícones e estado.", "A switch with icons and state."],
  ["Tooltip", "tooltip/", "overlays", "tooltip label hover", "Dica em CSS puro, ativada por hover e foco.", "A pure-CSS tooltip triggered by hover and focus."],
];

const PRELINE_ROWS: Row[] = [
  ["Accordion", "accordion.html", "layout", "accordion disclosure", "Acordeão com abertura animada e controlo por botão.", "An accordion with animated opening and button control."],
  ["Alert", "alerts.html", "feedback", "alert message status", "Alertas inline com ícones e variantes.", "Inline alerts with icons and variants."],
  ["Badge", "badges.html", "feedback", "badge label status", "Etiquetas com variantes e ícones.", "Labels with variants and icons."],
  ["Breadcrumb", "breadcrumb.html", "navigation", "breadcrumb trail", "Trilha com separadores e página atual.", "A trail with separators and the current page."],
  ["Card", "card.html", "cards", "card surface layout", "Cartões com media, conteúdo e ações.", "Cards with media, content and actions."],
  ["Carousel", "carousel.html", "carousels", "carousel slides controls", "Carrossel com controlos e indicadores.", "A carousel with controls and indicators."],
  ["Chat Bubble", "chat-bubble.html", "chat", "chat message conversation", "Bolhas de conversa com avatar e estado.", "Chat bubbles with avatar and state."],
  ["Drawer", "drawer.html", "overlays", "drawer panel side", "Painel lateral com overlay e foco.", "A side panel with overlay and focus."],
  ["Dropdown", "dropdown.html", "navigation", "dropdown menu actions", "Menu com submenus e posicionamento.", "A menu with submenus and positioning."],
  ["Modal", "modal.html", "overlays", "modal dialog", "Diálogo modal com tamanhos e scroll.", "A modal dialog with sizes and scroll."],
  ["Pagination", "pagination.html", "navigation", "pagination pages", "Paginação com anterior, seguinte e números.", "Pagination with previous, next and numbers."],
  ["Progress", "progress.html", "feedback", "progress loading value", "Barras de progresso com valor e indeterminadas.", "Progress bars with a value and indeterminate ones."],
  ["Stepper", "stepper.html", "navigation", "stepper steps wizard", "Passos com estados e navegação.", "Steps with states and navigation."],
  ["Table", "tables.html", "data", "table data rows", "Tabelas com seleção, ordenação e estados.", "Tables with selection, sorting and states."],
  ["Timeline", "timeline.html", "layout", "timeline events history", "Linha temporal com ícones e conteúdo.", "A timeline with icons and content."],
  ["Toast", "toast.html", "feedback", "toast notification", "Notificações com posições e duração.", "Notifications with positions and duration."],
];

const HYPERUI_ROWS: Row[] = [
  ["Marketing headers", "marketing/headers", "navigation", "header marketing navigation", "Conjunto de cabeçalhos de marketing com navegação e chamada à ação.", "A set of marketing headers with navigation and a call to action."],
  ["Hero sections", "marketing/hero-sections", "layout", "hero landing headline", "Heróis de landing page com título, prova e ação.", "Landing-page heroes with headline, proof and action."],
  ["Feature sections", "marketing/feature-sections", "layout", "features landing grid", "Secções de funcionalidades com grelhas e ícones.", "Feature sections with grids and icons."],
  ["Pricing sections", "marketing/pricing-sections", "layout", "pricing plans comparison", "Tabelas de preços com planos e comparação.", "Pricing tables with plans and comparison."],
  ["Testimonials", "marketing/testimonials", "layout", "testimonials proof quotes", "Depoimentos com citações, avatares e logótipos.", "Testimonials with quotes, avatars and logos."],
  ["FAQ sections", "marketing/faq-sections", "layout", "faq questions accordion", "Perguntas frequentes com acordeão e contacto.", "Frequently asked questions with an accordion and contact."],
  ["Footers", "marketing/footers", "layout", "footer links newsletter", "Rodapés com colunas, newsletter e redes.", "Footers with columns, newsletter and social links."],
  ["Application buttons", "application-ui/buttons", "buttons", "button action variants", "Botões de aplicação com ícones e estados.", "Application buttons with icons and states."],
  ["Application forms", "application-ui/forms", "forms", "form input label validation", "Formulários com rótulos, ajuda e erros.", "Forms with labels, helper text and errors."],
  ["Application tables", "application-ui/tables", "data", "table data rows", "Tabelas de aplicação com ações por linha.", "Application tables with per-row actions."],
  ["Application modals", "application-ui/modals", "overlays", "modal dialog confirm", "Modais de confirmação e formulários curtos.", "Confirmation modals and short forms."],
  ["Application empty states", "application-ui/empty-states", "feedback", "empty state onboarding", "Estados vazios com explicação e próxima ação.", "Empty states with an explanation and next action."],
];

const ORIGINUI_ROWS: Row[] = [
  ["Button variants", "", "buttons", "button variants states", "Botões com variantes, tamanhos e estados completos, prontos a copiar.", "Buttons with variants, sizes and complete states, ready to copy.", { docs: "https://originui.com/" }],
  ["Input group", "", "forms", "input group prefix suffix", "Campos com prefixo, sufixo, ícones e botões associados.", "Fields with prefix, suffix, icons and attached buttons.", { docs: "https://originui.com/" }],
  ["Select and combobox", "", "forms", "select combobox options", "Seleções e combobox com estados de erro e desativado.", "Selects and comboboxes with error and disabled states.", { docs: "https://originui.com/" }],
  ["Dialog and sheet", "", "overlays", "dialog sheet overlay", "Diálogos e painéis laterais com formulários e confirmação.", "Dialogs and side panels with forms and confirmation.", { docs: "https://originui.com/" }],
  ["Table and pagination", "", "data", "table pagination data", "Tabelas com paginação, seleção e estados vazios.", "Tables with pagination, selection and empty states.", { docs: "https://originui.com/" }],
  ["Toast and alert", "", "feedback", "toast alert feedback", "Notificações e alertas com variantes e ações.", "Notifications and alerts with variants and actions.", { docs: "https://originui.com/" }],
];

const TAILWINDPLUS_ROWS: Row[] = [
  ["Application UI", "application-ui", "layout", "application ui dashboard form", "Coleção paga de ecrãs de aplicação: navegação, formulários, tabelas e detalhe.", "A paid collection of application screens: navigation, forms, tables and detail.", { docs: "https://tailwindcss.com/plus/ui-blocks/application-ui", featured: true }],
  ["Marketing", "marketing", "layout", "marketing landing sections", "Coleção paga de secções de marketing, do herói ao rodapé.", "A paid collection of marketing sections, from hero to footer.", { docs: "https://tailwindcss.com/plus/ui-blocks/marketing" }],
  ["Ecommerce", "ecommerce", "layout", "ecommerce product checkout", "Coleção paga de ecrãs de e-commerce: listagem, produto e checkout.", "A paid collection of ecommerce screens: listing, product and checkout.", { docs: "https://tailwindcss.com/plus/ui-blocks/ecommerce" }],
  ["Headers", "marketing/headers", "navigation", "header navigation marketing", "Cabeçalhos com navegação, banners e variantes claras e escuras.", "Headers with navigation, banners and light and dark variants.", { docs: "https://tailwindcss.com/plus/ui-blocks/marketing/sections/headers" }],
  ["Hero sections", "marketing/hero-sections", "layout", "hero landing headline", "Heróis com imagem, gradiente ou composição tipográfica.", "Heroes with imagery, gradients or type-led composition.", { docs: "https://tailwindcss.com/plus/ui-blocks/marketing/sections/heroes" }],
  ["Pricing", "marketing/pricing", "layout", "pricing plans comparison", "Tabelas de preços com planos, comparação e FAQ.", "Pricing tables with plans, comparison and FAQ.", { docs: "https://tailwindcss.com/plus/ui-blocks/marketing/sections/pricing" }],
];

const HOVER_ROWS: Row[] = [
  ["Animated Tabs", "", "navigation", "tabs animation indicator", "Separadores com indicador que desliza entre painéis.", "Tabs with an indicator that slides between panels.", { docs: "https://www.hover.dev/components" }],
  ["Card Stack", "", "cards", "cards stack scroll", "Cartões empilhados que se revelam com o scroll.", "Stacked cards revealed as you scroll.", { docs: "https://www.hover.dev/components" }],
  ["Image Reveal", "", "cards", "image reveal hover mask", "Imagem revelada por máscara ao passar o ponteiro.", "An image revealed by a mask on hover.", { docs: "https://www.hover.dev/components" }],
  ["Marquee", "", "motion", "marquee loop logos", "Faixa contínua com pausa e velocidade configurável.", "A continuous strip with pause and configurable speed.", { docs: "https://www.hover.dev/components" }],
  ["Parallax Scroll", "", "motion", "parallax scroll depth", "Camadas com velocidades diferentes ligadas ao scroll.", "Layers moving at different speeds, tied to scroll.", { docs: "https://www.hover.dev/components" }],
  ["Video Mask", "", "motion", "video mask reveal", "Vídeo revelado através de uma forma ou texto.", "Video revealed through a shape or text.", { docs: "https://www.hover.dev/components" }],
];

const UIVERSE_ROWS: Row[] = [
  ["Buttons", "buttons", "buttons", "button css creative", "Galeria de botões em CSS, cada um com o código e o autor.", "A gallery of CSS buttons, each with its code and author.", { docs: "https://uiverse.io/buttons" }],
  ["Loaders", "loaders", "loading", "loader spinner animation", "Indicadores de carregamento em CSS, do spinner ao esqueleto.", "CSS loading indicators, from spinners to skeletons.", { docs: "https://uiverse.io/loaders" }],
  ["Inputs", "inputs", "forms", "input field css", "Campos de formulário com estilos e estados variados.", "Form fields with varied styles and states.", { docs: "https://uiverse.io/inputs" }],
  ["Cards", "cards", "cards", "card css surface", "Cartões com hover, profundidade e composições invulgares.", "Cards with hover, depth and unusual compositions.", { docs: "https://uiverse.io/cards" }],
  ["Checkboxes", "checkboxes", "forms", "checkbox css toggle", "Caixas de seleção e interruptores em CSS.", "CSS checkboxes and switches.", { docs: "https://uiverse.io/checkboxes" }],
  ["Tooltips", "tooltips", "overlays", "tooltip css hover", "Dicas em CSS com posições e animações variadas.", "CSS tooltips with varied placements and animations.", { docs: "https://uiverse.io/tooltips" }],
];

const TWENTYFIRST_ROWS: Row[] = [
  ["Component registry", "", "design-system", "registry components shadcn", "Registo de componentes compatíveis com shadcn, com instalação por CLI.", "A registry of shadcn-compatible components, installable through the CLI.", { docs: "https://21st.dev/", featured: true }],
  ["Heroes and landing blocks", "", "layout", "hero landing sections", "Blocos de herói e secções de landing submetidos pela comunidade.", "Hero blocks and landing sections submitted by the community.", { docs: "https://21st.dev/" }],
  ["AI chat interfaces", "", "chat", "ai chat prompt interface", "Interfaces de chat e prompt para produtos de IA.", "Chat and prompt interfaces for AI products.", { docs: "https://21st.dev/" }],
  ["Dashboards", "", "dashboards", "dashboard charts admin", "Blocos de dashboard com gráficos, tabelas e navegação.", "Dashboard blocks with charts, tables and navigation.", { docs: "https://21st.dev/" }],
  ["Motion components", "", "motion", "motion animation transitions", "Componentes com movimento, transições e microinterações.", "Components with motion, transitions and microinteractions.", { docs: "https://21st.dev/" }],
];

const NUXTUI_ROWS: Row[] = [
  ["Button", "button", "buttons", "button action variants", "Botão Vue com variantes, ícones e estados de carregamento.", "A Vue button with variants, icons and loading states."],
  ["Card", "card", "cards", "card surface layout", "Cartão com media, conteúdo e ações.", "A card with media, content and actions."],
  ["Modal", "modal", "overlays", "modal dialog overlay", "Diálogo modal com foco e fecho por Escape.", "A modal dialog with focus and Escape to close."],
  ["Table", "table", "data", "table data rows sorting", "Tabela com ordenação, seleção e estados.", "A table with sorting, selection and states."],
  ["Command Palette", "command-palette", "command", "command palette search", "Paleta de comandos com pesquisa e grupos.", "A command palette with search and groups."],
  ["Navigation Menu", "navigation-menu", "navigation", "navigation menu dropdown", "Navegação com submenus e indicador ativo.", "Navigation with submenus and an active indicator."],
];

const REACTARIA_ROWS: Row[] = [
  ["Dialog", "Dialog.html", "overlays", "dialog modal focus", "Diálogo modal com foco preso e leitura de conteúdo.", "A modal dialog with trapped focus and readable content.", { docs: "https://react-spectrum.adobe.com/react-aria/Dialog.html" }],
  ["ComboBox", "ComboBox.html", "forms", "combobox autocomplete list", "Campo com lista filtrável e suporte de teclado.", "A field with a filterable list and keyboard support.", { docs: "https://react-spectrum.adobe.com/react-aria/ComboBox.html" }],
  ["Menu", "Menu.html", "navigation", "menu actions keyboard", "Menu acessível com submenus e atalhos de teclado.", "An accessible menu with submenus and keyboard shortcuts.", { docs: "https://react-spectrum.adobe.com/react-aria/Menu.html" }],
  ["Table", "Table.html", "data", "table data grid selection", "Tabela com seleção, ordenação e navegação por células.", "A table with selection, sorting and cell navigation.", { docs: "https://react-spectrum.adobe.com/react-aria/Table.html" }],
];

const HEADLESSUI_ROWS: Row[] = [
  ["Dialog", "dialog", "overlays", "dialog modal focus", "Diálogo sem estilo com foco preso e transições.", "An unstyled dialog with trapped focus and transitions."],
  ["Menu", "menu", "navigation", "menu dropdown actions", "Menu com teclado, submenus e posicionamento.", "A menu with keyboard, submenus and positioning."],
  ["Combobox", "combobox", "forms", "combobox autocomplete", "Campo com sugestões e navegação por setas.", "A field with suggestions and arrow-key navigation."],
  ["Tabs", "tabs", "navigation", "tabs panels keyboard", "Separadores com painéis e foco gerido.", "Tabs with panels and managed focus."],
];

const ARIAKIT_ROWS: Row[] = [
  ["Dialog", "dialog", "overlays", "dialog modal focus", "Diálogo acessível com foco e fecho controlados.", "An accessible dialog with controlled focus and closing."],
  ["Combobox", "combobox", "forms", "combobox autocomplete", "Combobox com filtragem e teclado.", "A combobox with filtering and keyboard support."],
  ["Menu", "menu", "navigation", "menu actions submenu", "Menu com submenus e navegação por typeahead.", "A menu with submenus and typeahead navigation."],
  ["Toolbar", "toolbar", "navigation", "toolbar actions keyboard", "Barra de ferramentas com navegação por setas entre grupos.", "A toolbar with arrow-key navigation between groups."],
];

const TREMOR_ROWS: Row[] = [
  ["Area Chart", "area-chart", "dashboards", "chart area time series", "Gráfico de área com eixos, legenda e tooltip.", "An area chart with axes, legend and tooltip."],
  ["Bar Chart", "bar-chart", "dashboards", "chart bar categories", "Gráfico de barras com agrupamento e valores.", "A bar chart with grouping and values."],
  ["Donut Chart", "donut-chart", "dashboards", "chart donut proportion", "Gráfico circular com rótulos e percentagens.", "A donut chart with labels and percentages."],
  ["KPI Card", "kpi-card", "dashboards", "kpi metric card trend", "Cartão de métrica com variação e contexto.", "A metric card with change and context."],
  ["Spark Chart", "spark-chart", "dashboards", "sparkline trend inline", "Mini-gráfico para tendência dentro de uma linha de tabela.", "A tiny chart for a trend inside a table row."],
];

const BOOTSTRAP_ROWS: Row[] = [
  ["Navbar", "navbar/", "navigation", "navbar header navigation", "Cabeçalho responsivo com marca, navegação e colapso.", "A responsive header with brand, navigation and collapse."],
  ["Modal", "modal/", "overlays", "modal dialog", "Diálogo modal com tamanhos e scroll no corpo.", "A modal dialog with sizes and a scrollable body."],
  ["Carousel", "carousel/", "carousels", "carousel slides controls", "Carrossel com controlos, indicadores e transições.", "A carousel with controls, indicators and transitions."],
  ["Accordion", "accordion/", "layout", "accordion disclosure", "Acordeão com um ou vários itens abertos.", "An accordion with one or several items open."],
  ["Offcanvas", "offcanvas/", "overlays", "offcanvas drawer panel", "Painel deslizante para navegação e filtros.", "A sliding panel for navigation and filters."],
  ["Toast", "toasts/", "feedback", "toast notification", "Notificações com cabeçalho, corpo e fecho.", "Notifications with header, body and close control."],
  ["Dropdowns", "dropdowns/", "navigation", "dropdown menu actions", "Menus de ações com separadores e estados.", "Action menus with separators and states."],
  ["Forms", "forms/", "forms", "form input validation", "Controlos de formulário com validação e ajuda.", "Form controls with validation and helper text."],
];

const CODROPS_ROWS: Row[] = [
  ["Scroll-driven gallery", "", "layout", "scroll gallery layout", "Grelha de imagens que muda de composição ao percorrer a página.", "An image grid that changes composition as the page scrolls.", { docs: "https://tympanus.net/codrops/hub/", area: "effects" }],
  ["Text distortion studies", "", "typography", "typography distortion shader", "Estudos de distorção tipográfica com SVG e WebGL.", "Studies in type distortion with SVG and WebGL.", { docs: "https://tympanus.net/codrops/hub/", area: "effects" }],
  ["Page transition demos", "", "motion", "transition page route", "Transições entre páginas com camadas e continuidade de conteúdo.", "Page transitions with layers and content continuity.", { docs: "https://tympanus.net/codrops/hub/", area: "effects" }],
];

export const CATALOGUE_COMPONENTS: LibraryItem[] = [
  ...SHADCN_ROWS.map((row) => itemFor("shadcn", row)),
  ...RADIX_ROWS.map((row) => itemFor("radix", row)),
  ...BASEUI_ROWS.map((row) => itemFor("baseui", row)),
  ...ANT_ROWS.map((row) => itemFor("ant", row)),
  ...MANTINE_ROWS.map((row) => itemFor("mantine", row)),
  ...MUI_ROWS.map((row) => itemFor("mui", row)),
  ...CHAKRA_ROWS.map((row) => itemFor("chakra", row)),
  ...FLOWBITE_ROWS.map((row) => itemFor("flowbite", row)),
  ...DAISYUI_ROWS.map((row) => itemFor("daisyui", row)),
  ...PRELINE_ROWS.map((row) => itemFor("preline", row)),
  ...HYPERUI_ROWS.map((row) => itemFor("hyperui", row)),
  ...ORIGINUI_ROWS.map((row) => itemFor("originui", row)),
  ...TAILWINDPLUS_ROWS.map((row) => itemFor("tailwindplus", row)),
  ...HOVER_ROWS.map((row) => itemFor("hover", row)),
  ...UIVERSE_ROWS.map((row) => itemFor("uiverse", row)),
  ...TWENTYFIRST_ROWS.map((row) => itemFor("twentyfirst", row)),
  ...NUXTUI_ROWS.map((row) => itemFor("nuxtui", row)),
  ...REACTARIA_ROWS.map((row) => itemFor("reactaria", row)),
  ...HEADLESSUI_ROWS.map((row) => itemFor("headlessui", row)),
  ...ARIAKIT_ROWS.map((row) => itemFor("ariakit", row)),
  ...TREMOR_ROWS.map((row) => itemFor("tremor", row)),
  ...BOOTSTRAP_ROWS.map((row) => itemFor("bootstrap", row)),
  ...CODROPS_ROWS.map((row) => itemFor("codrops", row)),
];
