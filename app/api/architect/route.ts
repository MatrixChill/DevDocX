import { NextResponse } from "next/server";
import { detectKind, planProject, type Experience } from "@/lib/architect";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const NO_MATCH = {
  pt: [
    "Descreve o que queres construir com mais detalhe: website, aplicação desktop, mobile, jogo, SaaS, sistema operativo, editor de vídeo, assistente de IA ou ferramenta de produtividade.",
    "Diz para quem é e em que sistema tem de funcionar.",
    "Sem esses dados não proponho uma stack: seria inventar requisitos.",
  ],
  en: [
    "Describe what you want to build in more detail: website, desktop app, mobile app, game, SaaS, operating system, video editor, AI assistant or productivity tool.",
    "Say who it is for and which system it must run on.",
    "Without that, I do not propose a stack: it would be inventing requirements.",
  ],
};

/**
 * Pure computation over the catalogue: no model, no network, no storage.
 * The same question returns the same plan on every device.
 */
export async function GET(request: Request) {
  const limited = rateLimit(`architect:${clientKey(request)}`, 120, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "retry-after": String(Math.ceil((limited.resetAt - Date.now()) / 1000)) } },
    );
  }
  const url = new URL(request.url);
  const idea = (url.searchParams.get("q") ?? "").slice(0, 400);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "pt";
  const os = (url.searchParams.get("os") ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 4);
  const budgetParam = url.searchParams.get("budget");
  const budget = budgetParam === "free" || budgetParam === "mixed" ? budgetParam : undefined;
  const experienceParam = url.searchParams.get("experience");
  const experience: Experience | undefined =
    experienceParam === "beginner" || experienceParam === "intermediate" || experienceParam === "expert"
      ? experienceParam
      : undefined;

  if (!idea.trim()) {
    return NextResponse.json({ error: "missing_query" }, { status: 400 });
  }

  const kind = detectKind(idea);
  if (!kind) {
    return NextResponse.json({ kind: null, plan: null, questions: NO_MATCH[locale] }, { headers: { "cache-control": "no-store" } });
  }

  const plan = planProject({ idea, os, budget, experience }, locale);
  if (!plan) {
    return NextResponse.json(
      { kind, plan: null, questions: NO_MATCH[locale], missing: ["catalogue"] },
      { headers: { "cache-control": "no-store" } },
    );
  }

  return NextResponse.json({ kind, plan }, { headers: { "cache-control": "no-store" } });
}
