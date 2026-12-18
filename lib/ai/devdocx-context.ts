/**
 * DevDocX capabilities for the assistant.
 *
 * The assistant should know the real pages, demonstrations and labs that exist
 * in the product, with their real counts and paths. Nothing here is generated
 * at request time from guesses: counts come from the modules that render them.
 */
import { RESOURCES } from "@/lib/catalog";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { DESIGN_COMPONENTS } from "@/lib/components";
import { SIGNATURE_COUNT } from "@/lib/signature-lab";
import { GOALS, goalsForQuery } from "@/lib/goals";
import { AI_PROFILES } from "@/lib/ai-expansion";
import { AI_DEMO_META } from "@/lib/ai-demos";
import { LAB_CHALLENGES } from "@/lib/ai-lab";
import { INTENT_ENTRIES, intentsForQuery } from "@/lib/intent-navigator";
import { PLATFORM_DOSSIERS } from "@/lib/platform-dossiers";
import { PLATFORM_GALLERIES } from "@/lib/platform-galleries";
import { PLATFORM_EXPERIENCES } from "@/lib/platform-experiences";
import { galleryItemHref, searchGalleryItems } from "@/lib/gallery-integration";

const AI_RESOURCE_COUNT = RESOURCES.filter((resource) => resource.category.startsWith("ai/")).length;
const AI_DEMO_COUNT = Object.keys(AI_DEMO_META).length;
const AI_PROFILE_COUNT = Object.keys(AI_PROFILES).length;
const DOSSIER_COUNT = Object.keys(PLATFORM_DOSSIERS).length;

export function devdocxGuideBlock(locale: "pt" | "en", question = ""): string {
  const en = locale === "en";
  const matchedGoals = question ? goalsForQuery(question, 2) : [];
  const matchedIntents = question ? intentsForQuery(question, 2) : [];
  const galleryHits = question ? searchGalleryItems(question, locale, 4) : [];

  if (en) {
    const lines = [
      "",
      "DevDocX pages and demonstrations you can recommend (all exist; use exact Markdown links):",
      `- AI Hub (/ia): ${AI_DEMO_COUNT} deterministic local demos (Prompt Workbench, local model fit, API radar, evaluation planner, synthetic arena, prompt injection simulator) and ${AI_PROFILE_COUNT} verified AI profiles; ${AI_RESOURCE_COUNT} AI catalogue resources.`,
      `- AI security lab (/security/ai): OWASP Top 10 2026, a defensive simulator and ${LAB_CHALLENGES.length} controlled challenges with fictional rules and data. It is educational and defensive; never describe it as an attack tool.`,
      `- Effect Atlas (/effects): ${EFFECT_ENTRIES.length} own effect demos with parameters, requirements and GPU cost. Signature Lab (/effects/lab): ${SIGNATURE_COUNT.demos} advanced demos, ${SIGNATURE_COUNT.presets} presets, A/B comparison, fullscreen and board export.`,
      `- Design components (/design/components): ${DESIGN_COMPONENTS.length} own recreations with licence and accessibility notes. Studios: /design/color, /design/typography, /design/materials, /design/recipes.`,
      `- Platform galleries (/design/platforms): ${PLATFORM_GALLERIES.length} galleries with the real components and ${PLATFORM_EXPERIENCES.length} original interactive experiences tailored to each platform; each has controls, save, Creative Mixer, Workspace and prompt/CSS export. Reference image analysis (/design/reference) runs locally and produces a palette, an estimated style and real catalogue candidates.`,
      `- Goals by intent (/goals): ${GOALS.length} paths built from real resources, trails, effects and styles. Start from a sentence such as “${INTENT_ENTRIES[0]?.phrase.en ?? "I want to build a website"}”.`,
      `- Creation tools: Creative Mixer (/mixer), Prompt Studio (/prompts/studio), Agents (/agents), Skills (/skills), API Hub (/apis), Workspace (/workspace).`,
      `- Platform dossiers: ${DOSSIER_COUNT} platform pages with when to use, project examples and resource galleries, shown on /resources/<slug>.`,
      "When someone asks for help building an application: recommend technologies from the retrieved catalogue, link 1 to 3 real DevDocX demonstrations or guides, explain the decisions, give a short plan and point to /workspace to save the items. Never claim a local demo calls an external model; labs use fictional data only.",
    ];
    if (matchedGoals.length > 0) {
      lines.push(
        "Relevant guided paths for this question:",
        ...matchedGoals.map((goal) => `- ${goal.title.en} (/goals/${goal.id})`),
      );
    }
    if (matchedIntents.length > 0) {
      lines.push(
        "Matching intent entry points:",
        ...matchedIntents.map((entry) => `- “${entry.phrase.en}” (/goals/${entry.goalId})`),
      );
    }
    if (galleryHits.length > 0) {
      lines.push(
        "Matching platform gallery demonstrations (use the exact link):",
        ...galleryHits.map((hit) => `- ${hit.item.title.en} — ${hit.gallery.name} (${galleryItemHref(hit)})`),
      );
    }
    return lines.join("\n");
  }

  const lines = [
    "",
    "Páginas e demonstrações do DevDocX que podes recomendar (todas existem; usa ligações Markdown exatas):",
    `- AI Hub (/ia): ${AI_DEMO_COUNT} demonstrações locais determinísticas (Prompt Workbench, encaixe de modelo local, radar de APIs, planeador de avaliação, arena sintética, simulador de prompt injection) e ${AI_PROFILE_COUNT} perfis de IA verificados; ${AI_RESOURCE_COUNT} recursos de IA no catálogo.`,
    `- Laboratório de segurança de IA (/security/ai): Top 10 OWASP 2026, simulador defensivo e ${LAB_CHALLENGES.length} desafios controlados com regras e dados fictícios. É educativo e defensivo; nunca o descrevas como ferramenta de ataque.`,
    `- Effect Atlas (/effects): ${EFFECT_ENTRIES.length} efeitos próprios com parâmetros, requisitos e custo de GPU. Signature Lab (/effects/lab): ${SIGNATURE_COUNT.demos} demonstrações avançadas, ${SIGNATURE_COUNT.presets} presets, comparação A/B, ecrã inteiro e exportação para o board.`,
    `- Componentes de design (/design/components): ${DESIGN_COMPONENTS.length} recriações próprias com licença e acessibilidade. Estúdios: /design/color, /design/typography, /design/materials, /design/recipes.`,
    `- Galerias por plataforma (/design/platforms): ${PLATFORM_GALLERIES.length} galerias com os componentes reais e ${PLATFORM_EXPERIENCES.length} experiências interativas originais adaptadas a cada plataforma; cada uma tem controlos, guardar, Creative Mixer, Workspace e exportação de prompt/CSS. A análise de imagem de referência (/design/reference) corre localmente e produz paleta, estilo estimado e candidatos reais do catálogo.`,
    `- Objetivos por intenção (/goals): ${GOALS.length} caminhos feitos com recursos, percursos, efeitos e estilos reais. Começa por uma frase como «${INTENT_ENTRIES[0]?.phrase.pt ?? "Quero criar um website"}».`,
    `- Ferramentas de criação: Creative Mixer (/mixer), Prompt Studio (/prompts/studio), Agentes (/agents), Skills (/skills), API Hub (/apis), Workspace (/workspace).`,
    `- Dossiês de plataformas: ${DOSSIER_COUNT} páginas de plataforma com quando usar, exemplos de projetos e galeria de recursos, nas fichas /resources/<slug>.`,
    "Quando alguém pedir ajuda para criar uma aplicação: recomenda tecnologias do catálogo recuperado, liga 1 a 3 demonstrações ou guias reais do DevDocX, explica as decisões, dá um plano curto e indica /workspace para guardar os itens. Nunca afirmes que uma demonstração local chama um modelo externo; os laboratórios usam dados fictícios.",
  ];
  if (matchedGoals.length > 0) {
    lines.push(
      "Caminhos guiados relevantes para esta pergunta:",
      ...matchedGoals.map((goal) => `- ${goal.title.pt} (/goals/${goal.id})`),
    );
  }
  if (matchedIntents.length > 0) {
    lines.push(
      "Entradas por intenção correspondentes:",
      ...matchedIntents.map((entry) => `- «${entry.phrase.pt}» (/goals/${entry.goalId})`),
    );
  }
  if (galleryHits.length > 0) {
    lines.push(
      "Demonstrações das galerias por plataforma que correspondem à pergunta (usa a ligação exata):",
      ...galleryHits.map((hit) => `- ${hit.item.title.pt} — ${hit.gallery.name} (${galleryItemHref(hit)})`),
    );
  }
  return lines.join("\n");
}
