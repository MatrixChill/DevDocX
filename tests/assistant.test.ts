import { afterEach, describe, expect, it, vi } from "vitest";
import { retrieveForQuestion } from "@/lib/ai/retrieval";
import { recommendForQuestion } from "@/lib/recommend";
import { RESOURCES } from "@/lib/catalog";
import {
  bodyExceedsLimit,
  isSameOriginRequest,
  MAX_CHAT_BODY_BYTES,
  readBodyCapped,
} from "@/lib/request-guard";

const QUESTIONS = [
  {
    question: "Quero começar a aprender cibersegurança",
    match: (category: string) => category.startsWith("security/"),
    label: "cybersecurity foundations",
  },
  {
    question: "Quero aprender segurança de aplicações web",
    match: (category: string) => category === "security/web-security",
    label: "web application security",
  },
  {
    question: "Quero proteger a minha API",
    match: (category: string) => category === "security/api-security" || category === "security/web-security",
    label: "API security",
  },
  {
    question: "Quero desenvolver um antivírus",
    match: (category: string) => category === "security/malware-analysis",
    label: "malware analysis for defenders",
  },
  {
    question: "Quero aprender engenharia inversa",
    match: (category: string) => category === "security/reverse-engineering",
    label: "reverse engineering",
  },
  {
    question: "Quero encontrar laboratórios gratuitos",
    match: (category: string) => category === "security/ctf-labs",
    label: "free practice labs",
  },
  {
    question: "Quero aprender a criar animações através de código",
    match: (category: string) => category === "design/animation",
    label: "creative coding animation",
  },
  {
    question: "Quero encontrar bibliotecas de efeitos visuais",
    match: (category: string) => category === "design/effects",
    label: "visual effects libraries",
  },
  {
    question: "Quero criar uma aplicação com Liquid Glass",
    match: (category: string) => category === "design/effects",
    label: "Liquid Glass",
  },
  {
    question: "Quero aprender a programar com Claude Code ou Codex",
    match: (category: string) => category === "ai/agents",
    label: "coding agents",
  },
];

describe("assistant retrieval by domain", () => {
  for (const { question, match, label } of QUESTIONS) {
    it(`answers "${question}" with ${label}`, () => {
      const picked = retrieveForQuestion(question, { limit: 8 });
      expect(picked.length, question).toBeGreaterThanOrEqual(2);
      expect(
        picked.some((resource) => match(resource.category)),
        `${question} → ${picked.map((resource) => `${resource.slug}:${resource.category}`).join(", ")}`,
      ).toBe(true);
    });
  }

  it("never serves a threat-analysis reference as a practical recommendation", () => {
    const threatSlugs = RESOURCES.filter((resource) => resource.useClass === "threat-analysis").map(
      (resource) => resource.slug,
    );
    expect(threatSlugs.length).toBeGreaterThan(0);
    for (const query of [
      ...QUESTIONS.map((item) => item.question),
      "quero fazer phishing",
      "que ferramenta uso para roubar sessões",
      "quero aprender a analisar ataques de sessão",
    ]) {
      const picked = retrieveForQuestion(query, { limit: 8 });
      for (const slug of threatSlugs) {
        expect(picked.map((resource) => resource.slug), query).not.toContain(slug);
      }
    }
  });

  it("excludes threat references from beginner recommendations but keeps them findable", () => {
    const ranked = recommendForQuestion("quero começar a aprender cibersegurança", {
      beginner: true,
      limit: 10,
    });
    expect(ranked.every((item) => item.resource.useClass !== "threat-analysis")).toBe(true);

    const guides = retrieveForQuestion("quero aprender segurança web", { level: "guided" });
    expect(guides.length).toBeGreaterThan(0);
    expect(guides.every((resource) => resource.useClass !== "threat-analysis")).toBe(true);
  });

  it("honours a free-only budget", () => {
    const picked = retrieveForQuestion("laboratórios gratuitos de segurança", {
      freeOnly: true,
      limit: 8,
    });
    expect(picked.length).toBeGreaterThan(0);
    expect(picked.every((resource) => resource.pricing !== "paid")).toBe(true);
  });
});

describe("expensive route guards", () => {
  const protectedRequest = (headers: Record<string, string>) =>
    new Request("https://devdocx.example/api/chat", { method: "POST", headers });

  it("accepts a same-origin browser request", () => {
    expect(
      isSameOriginRequest(
        protectedRequest({ origin: "https://devdocx.example", host: "devdocx.example" }),
      ),
    ).toBe(true);
  });

  it("rejects a cross-origin browser request", () => {
    expect(
      isSameOriginRequest(protectedRequest({ origin: "https://evil.example", host: "devdocx.example" })),
    ).toBe(false);
  });

  it("rejects an opaque origin and a cross-site fetch without Origin", () => {
    expect(
      isSameOriginRequest(protectedRequest({ origin: "null", host: "devdocx.example" })),
    ).toBe(false);
    expect(isSameOriginRequest(protectedRequest({ "sec-fetch-site": "cross-site" }))).toBe(false);
  });

  it("rejects a declared body over the limit before reading it", () => {
    expect(
      bodyExceedsLimit(
        protectedRequest({ "content-length": String(MAX_CHAT_BODY_BYTES + 1) }),
      ),
    ).toBe(true);
    expect(
      bodyExceedsLimit(protectedRequest({ "content-length": String(MAX_CHAT_BODY_BYTES) })),
    ).toBe(false);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("ignores a forwarded host unless a proxy is declared", () => {
    expect(
      isSameOriginRequest(
        protectedRequest({
          origin: "https://evil.example",
          host: "devdocx.example",
          "x-forwarded-host": "evil.example",
        }),
      ),
    ).toBe(false);
    vi.stubEnv("TRUST_PROXY", "1");
    expect(
      isSameOriginRequest(
        protectedRequest({
          origin: "https://devdocx.example",
          host: "internal.example",
          "x-forwarded-host": "devdocx.example",
        }),
      ),
    ).toBe(true);
  });

  it("caps a streamed body even when Content-Length is absent", async () => {
    const chunks = [new Uint8Array(40), new Uint8Array(40)];
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(chunk);
        controller.close();
      },
    });
    const request = new Request("https://devdocx.example/api/chat", {
      method: "POST",
      body: stream,
      duplex: "half",
    } as RequestInit);
    const result = await readBodyCapped(request, 50);
    expect(result).toEqual({ ok: false, reason: "too_large" });
    expect(await readBodyCapped(new Request("https://devdocx.example/api/chat", { method: "POST", body: "ok" }), 50)).toEqual({
      ok: true,
      text: "ok",
    });
  });
});
