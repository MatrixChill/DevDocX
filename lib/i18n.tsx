"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

/**
 * Locale is a display preference, not part of a resource identifier.
 *
 * The app keeps the existing Portuguese URLs so bookmarks, shared links and
 * saved projects do not break. The locale is stored in localStorage and a
 * cookie so the pre-paint script can set <html lang> before React hydrates.
 * The dictionaries are flat and typed: a missing English key fails typecheck.
 */
export type Locale = "pt" | "en";

export const LOCALE_KEY = "ddx-locale";
export const LOCALE_COOKIE = "ddx-locale";

const PT = {
  "common.save": "Guardar",
  "common.saved": "Guardado",
  "common.remove": "Remover",
  "common.open": "Abrir",
  "common.close": "Fechar",
  "common.search": "Pesquisar",
  "common.all": "Tudo",
  "common.clear": "Limpar",
  "common.copy": "Copiar",
  "common.copied": "Copiado",
  "common.external": "Fonte original",
  "common.docs": "Documentação",
  "common.demo": "Demonstração",
  "common.license": "Licença",
  "common.author": "Autor",
  "common.category": "Categoria",
  "common.technology": "Tecnologia",
  "common.preview": "Pré-visualização",
  "common.free": "Gratuito",
  "common.paid": "Pago",
  "common.unknown": "Por confirmar",
  "common.items": "recursos",
  "common.loading": "A carregar…",
  "common.empty": "Sem resultados.",
  "common.language": "Idioma",
  "common.portuguese": "Português",
  "common.english": "English",

  "nav.home": "Início",
  "nav.explore": "Explorar",
  "nav.learn": "Aprender",
  "nav.design": "Design",
  "nav.build": "Construir",
  "nav.ai": "DevDocX AI",
  "nav.library": "Biblioteca",
  "nav.settings": "Definições",
  "nav.openMenu": "Abrir menu",
  "nav.closeMenu": "Fechar menu",
  "nav.menuTitle": "Onde queres ir?",
  "nav.areas": "Áreas do DevDocX",
  "nav.main": "Navegação principal",
  "nav.more": "Mais",
  "nav.openAi": "Abrir DevDocX AI",
  "nav.askAi": "Perguntar à DevDocX AI",
  "nav.personalize": "Personalizar a experiência",
  "nav.tour": "Tutorial",
  "nav.skip": "Saltar para o conteúdo",
  "nav.breadcrumb": "Breadcrumb",
  "nav.searchPlaceholder": "Pesquisar, perguntar ou descrever um objetivo…",
  "nav.footerTagline":
    "Catálogo aberto, verificado e feito para descobrir, comparar e construir.",
  "nav.footerNoTracking": "Sem tracking · Dados verificáveis",
  "nav.footerProduct": "Produto",
  "nav.footerResources": "Recursos",
  "nav.footerProject": "Projeto",
  "nav.footerHowWeCurate": "Como curamos",
  "nav.footerSources": "Fontes e licenças",
  "nav.footerDocs": "Documentação",
  "nav.footerCopyright": "Licença MIT · Catálogo CC BY 4.0",
  "nav.footerStart": "Começar por aqui",
  "nav.footerCatalogue": "Catálogo",
  "nav.footerTrails": "Trilhas",
  "nav.footerPrompts": "Prompts",
  "nav.footerGlossary": "Glossário",
  "nav.footerDesign": "Design Explorer",
  "nav.footerPacks": "Packs",
  "nav.footerLab": "Design Lab",
  "nav.footerMixer": "Creative Mixer",
  "nav.footerSkills": "Skills",
  "nav.footerCompare": "Comparador",
  "nav.footerFree": "DevDocX Free",
  "nav.footerFavorites": "Favoritos",
  "nav.footerAssistant": "Assistente",
  "nav.footerSettings": "Preferências",

  "palette.title": "Pesquisa universal",
  "palette.placeholder": "ex.: efeitos para vídeo, React, Liquid Glass…",
  "palette.recent": "Pesquisas recentes",
  "palette.tools": "Ferramentas",
  "palette.library": "Biblioteca",
  "palette.ai": "Inteligência artificial",
  "palette.askAi": "Perguntar à IA:",
  "palette.answerHint": "resposta com fontes do catálogo",
  "palette.pages": "Páginas",
  "palette.goTo": "Ir para",
  "palette.styles": "Estilos",
  "palette.prompts": "Prompts",
  "palette.trails": "Percursos",
  "palette.noResults": "Sem resultados para",
  "palette.seeCatalogue": "Ver no catálogo",
  "palette.quick": "Ações rápidas",
  "palette.ask": "Perguntar à IA",
  "palette.withSources": "com fontes",
  "palette.editorial": "Seleções editoriais",
  "palette.withCriteria": "com critério",
  "palette.build": "Construir uma visão",
  "palette.fromIdea": "da ideia ao plano",
  "palette.search": "Pesquisar",
  "palette.close": "Fechar pesquisa",

  "library.kicker": "Biblioteca universal",
  "library.title": "Tudo o que podes experimentar.",
  "library.intro":
    "Componentes, efeitos, vídeo, inspiração e recursos 3D com a origem, a licença e a modalidade de pré-visualização à vista. Guarda, compara e leva para um projeto.",
  "library.search": "Procurar por nome, técnica ou objetivo…",
  "library.allKinds": "Todos os tipos",
  "library.components": "Componentes",
  "library.effects": "Efeitos",
  "library.video": "Vídeo e motion",
  "library.inspiration": "Inspiração",
  "library.assets3d": "3D e assets",
  "library.tools": "Ferramentas",
  "library.interactive": "Demonstração interativa",
  "library.authorized": "Demonstração autorizada",
  "library.audiovisual": "Pré-visualização audiovisual",
  "library.external": "Demonstração externa",
  "library.source": "Origem",
  "library.count": "resultados",
  "library.reset": "Limpar filtros",
  "library.noResults": "Nada corresponde a estes filtros.",
  "library.noResultsHint":
    "Não preenchemos a grelha com resultados inventados. Limpa um filtro ou pesquisa pelo objetivo.",
  "library.openItem": "Ver ficha",
  "library.saveItem": "Guardar na biblioteca",
  "library.savedItem": "Guardado na biblioteca",
  "library.itemNotFound": "Este recurso não existe.",
  "library.back": "Voltar à biblioteca",
  "library.what": "O que faz",
  "library.where": "Onde utilizar",
  "library.requirements": "Requisitos",
  "library.performance": "Desempenho",
  "library.accessibility": "Acessibilidade",
  "library.original": "Ligação original",
  "library.docs": "Documentação oficial",
  "library.previewHonesty":
    "Esta ficha distingue o que é uma demonstração local do que abre a fonte original. Não apresentamos uma imagem como demonstração interativa.",
  "library.generatePrompt": "Gerar prompt",
  "library.copyPrompt": "Copiar prompt",
  "library.promptCopied": "Prompt copiado.",
  "library.related": "Relacionados",
  "library.kind": "Tipo",
  "library.previewMode": "Modalidade",
  "library.price": "Preço",
  "library.verified": "Fonte verificada",
  "library.bilingualNote": "Conteúdo editorial traduzido pelo DevDocX.",
  "library.originalLanguageNote": "Descrição editorial disponível apenas em português.",
  "library.inspect": "Experimentar",
  "library.view": "Grelha",
  "library.compact": "Compacta",
  "library.sort": "Ordenar",
  "library.featured": "Destaques editoriais",
  "library.featuredHint": "Escolhas com razão, não popularidade inventada.",
  "library.area": "Área",
  "library.allAreas": "Todas as áreas",
  "library.previewFilter": "Pré-visualização",
  "library.allPreviews": "Todas as modalidades",
  "library.name": "Nome",
  "library.resultCount": "{count} resultados",
  "library.openOriginal": "Abrir fonte original",
  "library.compare": "Comparar guardados",
  "library.addCollection": "Adicionar a uma coleção",
  "library.noDemo": "Sem demonstração local. A ficha indica onde a experimentar.",
  "library.originalOnly": "Este recurso é externo: a demonstração e a documentação pertencem ao autor original.",
  "library.interactiveNote": "Recriação original do DevDocX para explicar a técnica. Não é o código do autor.",
  "library.licenseNote": "Confirma sempre a licença no repositório original antes de reutilizar código.",

  "saved.save": "Guardar",
  "saved.saved": "Guardado",
  "saved.remove": "Remover dos guardados",
  "saved.title": "Guardados",
  "saved.intro": "Tudo o que guardaste, num só lugar: ferramentas, efeitos, componentes, inspiração, prompts e presets.",
  "saved.empty": "Ainda não guardaste nada.",
  "saved.emptyHint": "Usa o marcador em qualquer cartão ou ficha. Os favoritos antigos são migrados automaticamente.",
  "saved.collections": "Coleções",
  "saved.newCollection": "Nova coleção",
  "saved.collectionName": "Nome da coleção",
  "saved.create": "Criar",
  "saved.cancel": "Cancelar",
  "saved.rename": "Renomear",
  "saved.delete": "Eliminar coleção",
  "saved.export": "Exportar JSON",
  "saved.import": "Importar JSON",
  "saved.imported": "Guardados importados.",
  "saved.importError": "Não foi possível importar este ficheiro.",
  "saved.count": "{count} guardados",
  "saved.collectionEmpty": "Esta coleção está vazia.",
  "saved.addTo": "Adicionar à coleção",
  "saved.addedTo": "Adicionado à coleção.",
  "saved.migrated": "Os favoritos antigos continuam disponíveis.",

  "mode.density": "Densidade da interface",
  "mode.guided": "Guiado",
  "mode.direct": "Direto",
  "mode.guidedHint": "Modo guiado: explicações e ordem sugerida",
  "mode.directHint": "Modo direto: densidade e detalhe técnico",

  "settings.language": "Idioma",
  "settings.languageHint":
    "A escolha fica guardada neste browser. Os URLs existentes não mudam.",
  "settings.portuguese": "Português de Portugal",
  "settings.english": "English",

  "home.searchAria": "Abrir pesquisa universal",
  "home.searchLabel": "O que queres descobrir, aprender ou construir?",
  "home.searchLabelShort": "Descobrir ou perguntar…",
  "home.searchHint": "pesquisa por objetivo · PT / EN",
  "home.try": "Experimenta",
  "home.example1": "quero animações ao mudar de página",
  "home.example2": "liquid glass com React",
  "home.example3": "skills para Claude Code",

  "personal.kicker": "Onboarding",
  "personal.title": "Diz-nos onde estás. O resto ajusta-se.",
  "personal.body": "Duas perguntas para ordenar trilhas, packs e sugestões — sem conta e sem tracking.",
  "personal.cta": "Personalizar",
  "personal.forYou": "Para ti",
  "personal.guidedTitle": "Um caminho, não uma lista.",
  "personal.directTitle": "Atalhos para o que fazes.",
  "personal.guided": "modo guiado",
  "personal.direct": "modo direto",
  "personal.adjust": "ajustar",
  "personal.trail": "trilha",
  "personal.pack": "pack",
  "personal.items": "itens",
  "personal.ask": "Perguntar à DevDocX AI",
  "personal.explore": "explorar com estes filtros",
  "personal.allCatalogue": "catálogo completo",
} as const;

export type MessageKey = keyof typeof PT;

const EN: Record<MessageKey, string> = {
  "common.save": "Save",
  "common.saved": "Saved",
  "common.remove": "Remove",
  "common.open": "Open",
  "common.close": "Close",
  "common.search": "Search",
  "common.all": "All",
  "common.clear": "Clear",
  "common.copy": "Copy",
  "common.copied": "Copied",
  "common.external": "Original source",
  "common.docs": "Documentation",
  "common.demo": "Demo",
  "common.license": "License",
  "common.author": "Author",
  "common.category": "Category",
  "common.technology": "Technology",
  "common.preview": "Preview",
  "common.free": "Free",
  "common.paid": "Paid",
  "common.unknown": "Needs review",
  "common.items": "resources",
  "common.loading": "Loading…",
  "common.empty": "No results.",
  "common.language": "Language",
  "common.portuguese": "Português",
  "common.english": "English",

  "nav.home": "Home",
  "nav.explore": "Explore",
  "nav.learn": "Learn",
  "nav.design": "Design",
  "nav.build": "Build",
  "nav.ai": "DevDocX AI",
  "nav.library": "Library",
  "nav.settings": "Settings",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",
  "nav.menuTitle": "Where do you want to go?",
  "nav.areas": "DevDocX areas",
  "nav.main": "Main navigation",
  "nav.more": "More",
  "nav.openAi": "Open DevDocX AI",
  "nav.askAi": "Ask DevDocX AI",
  "nav.personalize": "Personalise the experience",
  "nav.tour": "Tour",
  "nav.skip": "Skip to content",
  "nav.breadcrumb": "Breadcrumb",
  "nav.searchPlaceholder": "Search, ask or describe a goal…",
  "nav.footerTagline":
    "An open, verified catalogue built to discover, compare and build.",
  "nav.footerNoTracking": "No tracking · Verifiable data",
  "nav.footerProduct": "Product",
  "nav.footerResources": "Resources",
  "nav.footerProject": "Project",
  "nav.footerHowWeCurate": "How we curate",
  "nav.footerSources": "Sources and licences",
  "nav.footerDocs": "Documentation",
  "nav.footerCopyright": "MIT License · Catalogue CC BY 4.0",
  "nav.footerStart": "Start here",
  "nav.footerCatalogue": "Catalogue",
  "nav.footerTrails": "Trails",
  "nav.footerPrompts": "Prompts",
  "nav.footerGlossary": "Glossary",
  "nav.footerDesign": "Design Explorer",
  "nav.footerPacks": "Packs",
  "nav.footerLab": "Design Lab",
  "nav.footerMixer": "Creative Mixer",
  "nav.footerSkills": "Skills",
  "nav.footerCompare": "Compare",
  "nav.footerFree": "DevDocX Free",
  "nav.footerFavorites": "Favourites",
  "nav.footerAssistant": "Assistant",
  "nav.footerSettings": "Settings",

  "palette.title": "Universal search",
  "palette.placeholder": "e.g. video effects, React, Liquid Glass…",
  "palette.recent": "Recent searches",
  "palette.tools": "Tools",
  "palette.library": "Library",
  "palette.ai": "Artificial intelligence",
  "palette.askAi": "Ask AI:",
  "palette.answerHint": "answer with catalogue sources",
  "palette.pages": "Pages",
  "palette.goTo": "Go to",
  "palette.styles": "Styles",
  "palette.prompts": "Prompts",
  "palette.trails": "Trails",
  "palette.noResults": "No results for",
  "palette.seeCatalogue": "See in the catalogue",
  "palette.quick": "Quick actions",
  "palette.ask": "Ask AI",
  "palette.withSources": "with sources",
  "palette.editorial": "Editorial selections",
  "palette.withCriteria": "with criteria",
  "palette.build": "Build a vision",
  "palette.fromIdea": "from idea to plan",
  "palette.search": "Search",
  "palette.close": "Close search",

  "library.kicker": "Universal library",
  "library.title": "Everything you can try.",
  "library.intro":
    "Components, effects, video, inspiration and 3D resources with their source, licence and preview mode in plain sight. Save, compare and take them into a project.",
  "library.search": "Search by name, technique or intent…",
  "library.allKinds": "All types",
  "library.components": "Components",
  "library.effects": "Effects",
  "library.video": "Video & motion",
  "library.inspiration": "Inspiration",
  "library.assets3d": "3D & assets",
  "library.tools": "Tools",
  "library.interactive": "Interactive demo",
  "library.authorized": "Authorised demo",
  "library.audiovisual": "Audiovisual preview",
  "library.external": "External demo",
  "library.source": "Source",
  "library.count": "results",
  "library.reset": "Clear filters",
  "library.noResults": "Nothing matches these filters.",
  "library.noResultsHint":
    "We do not fill the grid with invented results. Clear a filter or search by intent.",
  "library.openItem": "View details",
  "library.saveItem": "Save to library",
  "library.savedItem": "Saved to library",
  "library.itemNotFound": "This resource does not exist.",
  "library.back": "Back to the library",
  "library.what": "What it does",
  "library.where": "Where to use it",
  "library.requirements": "Requirements",
  "library.performance": "Performance",
  "library.accessibility": "Accessibility",
  "library.original": "Original link",
  "library.docs": "Official documentation",
  "library.previewHonesty":
    "This page separates a local demo from a link to the original source. We never present an image as an interactive demo.",
  "library.generatePrompt": "Generate prompt",
  "library.copyPrompt": "Copy prompt",
  "library.promptCopied": "Prompt copied.",
  "library.related": "Related",
  "library.kind": "Type",
  "library.previewMode": "Preview mode",
  "library.price": "Price",
  "library.verified": "Source checked",
  "library.bilingualNote": "Editorial copy translated by DevDocX.",
  "library.originalLanguageNote": "Editorial description available in Portuguese only.",
  "library.inspect": "Try it",
  "library.view": "Grid",
  "library.compact": "Compact",
  "library.sort": "Sort",
  "library.featured": "Editorial highlights",
  "library.featuredHint": "Choices with a stated reason, not invented popularity.",
  "library.area": "Area",
  "library.allAreas": "All areas",
  "library.previewFilter": "Preview",
  "library.allPreviews": "All modes",
  "library.name": "Name",
  "library.resultCount": "{count} results",
  "library.openOriginal": "Open original source",
  "library.compare": "Compare saved",
  "library.addCollection": "Add to a collection",
  "library.noDemo": "No local demo. The detail page shows where to try it.",
  "library.originalOnly": "This is an external resource: its demo and documentation belong to the original author.",
  "library.interactiveNote": "An original DevDocX recreation that explains the technique. It is not the author's code.",
  "library.licenseNote": "Always check the licence in the original repository before reusing code.",

  "saved.save": "Save",
  "saved.saved": "Saved",
  "saved.remove": "Remove from saved",
  "saved.title": "Saved",
  "saved.intro": "Everything you saved in one place: tools, effects, components, inspiration, prompts and presets.",
  "saved.empty": "Nothing saved yet.",
  "saved.emptyHint": "Use the bookmark on any card or detail page. Old favourites migrate automatically.",
  "saved.collections": "Collections",
  "saved.newCollection": "New collection",
  "saved.collectionName": "Collection name",
  "saved.create": "Create",
  "saved.cancel": "Cancel",
  "saved.rename": "Rename",
  "saved.delete": "Delete collection",
  "saved.export": "Export JSON",
  "saved.import": "Import JSON",
  "saved.imported": "Saved items imported.",
  "saved.importError": "This file could not be imported.",
  "saved.count": "{count} saved",
  "saved.collectionEmpty": "This collection is empty.",
  "saved.addTo": "Add to collection",
  "saved.addedTo": "Added to the collection.",
  "saved.migrated": "Old favourites are still available.",

  "mode.density": "Interface density",
  "mode.guided": "Guided",
  "mode.direct": "Direct",
  "mode.guidedHint": "Guided mode: explanations and a suggested order",
  "mode.directHint": "Direct mode: denser, more technical detail",

  "settings.language": "Language",
  "settings.languageHint":
    "The choice is stored in this browser. Existing URLs do not change.",
  "settings.portuguese": "Portuguese (Portugal)",
  "settings.english": "English",

  "home.searchAria": "Open universal search",
  "home.searchLabel": "What do you want to discover, learn or build?",
  "home.searchLabelShort": "Discover or ask…",
  "home.searchHint": "search by goal · PT / EN",
  "home.try": "Try",
  "home.example1": "I want animations when I change page",
  "home.example2": "liquid glass with React",
  "home.example3": "skills for Claude Code",

  "personal.kicker": "Onboarding",
  "personal.title": "Tell us where you are. The rest adjusts.",
  "personal.body": "Two questions to order trails, packs and suggestions — no account and no tracking.",
  "personal.cta": "Personalise",
  "personal.forYou": "For you",
  "personal.guidedTitle": "A path, not a list.",
  "personal.directTitle": "Shortcuts for what you do.",
  "personal.guided": "guided mode",
  "personal.direct": "direct mode",
  "personal.adjust": "adjust",
  "personal.trail": "trail",
  "personal.pack": "pack",
  "personal.items": "items",
  "personal.ask": "Ask DevDocX AI",
  "personal.explore": "explore with these filters",
  "personal.allCatalogue": "full catalogue",
};

const DICTS: Record<Locale, Record<MessageKey, string>> = { pt: PT, en: EN };

let localeCache: Locale | null = null;
const listeners = new Set<() => void>();

function isLocale(value: unknown): value is Locale {
  return value === "pt" || value === "en";
}

export function formatNumber(value: number, locale: Locale, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(locale === "en" ? "en-GB" : "pt-PT", options).format(value);
}

export function readLocale(): Locale {
  if (localeCache) return localeCache;
  try {
    // The cookie is what the server rendered from, so it must win over a stale
    // localStorage value. Otherwise the client chrome and server copy disagree.
    const fromCookie = document.cookie
      .split("; ")
      .find((part) => part.startsWith(`${LOCALE_COOKIE}=`))
      ?.split("=")[1];
    if (isLocale(fromCookie)) {
      localeCache = fromCookie;
      return fromCookie;
    }
    const stored = localStorage.getItem(LOCALE_KEY);
    if (isLocale(stored)) {
      localeCache = stored;
      return stored;
    }
  } catch {
    /* storage unavailable */
  }
  localeCache = "pt";
  return "pt";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setLocale(next: Locale) {
  localeCache = next;
  try {
    localStorage.setItem(LOCALE_KEY, next);
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    /* private mode: keep the in-memory value */
  }
  document.documentElement.lang = next;
  document.documentElement.dataset.locale = next;
  listeners.forEach((listener) => listener());
}

export function translate(locale: Locale, key: MessageKey, vars?: Record<string, string | number>) {
  let value: string = DICTS[locale][key] ?? PT[key] ?? key;
  if (vars) {
    for (const [name, replacement] of Object.entries(vars)) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
  }
  return value;
}

export type I18nValue = {
  locale: Locale;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  setLocale: (locale: Locale) => void;
};

const I18nContext = createContext<I18nValue | null>(null);

export function LocaleProvider({
  children,
  initialLocale = "pt",
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const router = useRouter();
  const locale = useSyncExternalStore(
    subscribe,
    readLocale,
    () => initialLocale,
  );
  const change = useCallback(
    (next: Locale) => {
      setLocale(next);
      // Server components render their copy from the cookie. Refresh them in
      // place so a language change never leaves Portuguese server HTML behind
      // the English client state.
      router.refresh();
    },
    [router],
  );
  const value = useMemo(
    () => ({
      locale,
      t: (key: MessageKey, vars?: Record<string, string | number>) => translate(locale, key, vars),
      setLocale: change,
    }),
    [change, locale],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return (
    useContext(I18nContext) ?? {
      locale: "pt",
      t: (key, vars) => translate("pt", key, vars),
      setLocale,
    }
  );
}

export function useT() {
  return useI18n().t;
}

/** Runs before paint so language and <html lang> match the stored choice. */
export const localeScript = `(function(){try{
var c=document.cookie.match(/(?:^|; )ddx-locale=(en|pt)/);
var l=c?c[1]:localStorage.getItem('ddx-locale');if(l!=='en'&&l!=='pt')l='pt';
var r=document.documentElement;r.lang=l;r.dataset.locale=l;
}catch(e){}})();`;
