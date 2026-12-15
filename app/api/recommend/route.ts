import { NextResponse } from "next/server";
import { z } from "zod";
import { recommendForQuestion, priceStatus } from "@/lib/recommend";
import { universalPicksDetailed } from "@/lib/ai/universal-context";
import { understandQuestion } from "@/lib/ai/understand";
import { toPublic } from "@/lib/public";
import { securityLayer } from "@/lib/security-role";
import { CATEGORY_BY_SLUG } from "@/lib/taxonomy";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { API_MESSAGES, requestLocale } from "@/lib/api-locale";

/**
 * Deterministic recommendations.
 *
 * The language model may phrase an answer; it does not choose these rows. The
 * assistant shows this list as its own recommendation block, so a model that
 * ignores a retrieved resource cannot hide it, and the product still works
 * with no provider configured.
 */
const Schema = z.object({
  q: z.string().min(2).max(300),
  limit: z.coerce.number().int().min(1).max(12).optional(),
  freeOnly: z.enum(["0", "1"]).optional(),
});

export async function GET(request: Request) {
  const locale = requestLocale(request);
  const messages = API_MESSAGES[locale];
  const limited = rateLimit(`recommend:${clientKey(request)}`, 120, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: messages.tooManyShort },
      { status: 429, headers: { "retry-after": String(Math.ceil((limited.resetAt - Date.now()) / 1000)) } },
    );
  }

  const url = new URL(request.url);
  const parsed = Schema.safeParse({
    q: url.searchParams.get("q") ?? undefined,
    limit: url.searchParams.get("limit") ?? undefined,
    freeOnly: url.searchParams.get("freeOnly") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: messages.invalid }, { status: 400 });
  }

  const { q, limit = 8, freeOnly } = parsed.data;
  const understanding = understandQuestion(q);
  const technologyLabels = new Map(
    understanding.technologies.map((technology) => [technology.slug, technology.label]),
  );
  const conceptLabels = new Map(
    understanding.concepts.map((concept) => [concept.category, concept.label]),
  );
  const noCard = understanding.constraints.includes("no-card");

  const resources = recommendForQuestion(q, {
    limit,
    freeOnly: freeOnly === "1",
    excludeUseClasses: ["threat-analysis", "research-case"],
    beginner: understanding.beginner,
  }).map((recommendation) => {
    const resource = recommendation.resource;
    const technology = technologyLabels.get(resource.slug);
    const concept = conceptLabels.get(resource.category);
    const category = CATEGORY_BY_SLUG.get(resource.category);
    return {
      ...toPublic(resource),
      score: Math.round(recommendation.score * 10) / 10,
      priceStatus: priceStatus(resource),
      // Language, engine, rules, intelligence or support. Null outside those
      // layers, so the card does not invent a role for a general tool.
      layer: securityLayer(resource),
      reasonPt: technology
        ? `Tecnologia mencionada: ${technology}`
        : concept
          ? `Área do pedido: ${concept}`
          : recommendation.reasons[0] ?? "Corresponde à pergunta",
      reasonEn: technology
        ? `Named technology: ${technology}`
        : concept
          ? `Covers the requested area: ${category?.nameEn ?? concept}`
          : "Matches your question",
    };
  });

  const universal = universalPicksDetailed(q, Math.min(6, limit))
    .filter((match) => !(noCard && match.entry.facts?.card === "yes"))
    .map((match) => ({
      ref: match.entry.ref,
      name: match.entry.name,
      href: match.entry.href,
      kind: match.entry.kind,
      metaPt: match.entry.metaPt,
      metaEn: match.entry.metaEn,
      descriptionPt: match.entry.descriptionPt,
      descriptionEn: match.entry.descriptionEn,
      matched: match.matched,
      card: match.entry.facts?.card ?? null,
      pricing: match.entry.facts?.pricing ?? null,
      score: Math.round(match.score * 10) / 10,
    }));

  return NextResponse.json(
    {
      query: q,
      locale,
      understanding: {
        technologies: understanding.technologies,
        concepts: understanding.concepts,
        constraints: understanding.constraints,
        beginner: understanding.beginner,
      },
      resources,
      universal,
      // Only a constraint needs this warning. Without it the note becomes noise
      // on every question.
      note: noCard
        ? locale === "en"
          ? "You asked for no card. Catalogued resources do not record card requirements; only the API rows carry that checked field."
          : "Pediste sem cartão. Os recursos do catálogo não registam requisito de cartão; só as fichas de API têm esse campo verificado."
        : undefined,
    },
    { headers: { "cache-control": "public, max-age=60, stale-while-revalidate=300" } },
  );
}
