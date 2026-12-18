import { APIS } from "@/lib/data/apis";
import type { ApiRadarItem } from "@/lib/ai-demos";

/**
 * Server-side projection of the API Hub rows used by the local AI API radar.
 * Only the fields the client needs are serialised into the page payload.
 */
export const AI_RADAR_ITEMS: ApiRadarItem[] = APIS.filter(
  (api) => api.category === "ai" || api.category === "llm",
).map((api) => ({
  id: api.id,
  name: api.name,
  summaryPt: api.summaryPt,
  summaryEn: api.summaryEn,
  pricing: api.pricing,
  freeTier: api.freeTier,
  cardRequired: api.cardRequired,
  auth: api.auth,
  docsUrl: api.docsUrl,
  freeNote: api.freeNote,
}));
