import { describe, expect, it } from "vitest";
import { evaluatePromptText } from "@/lib/prompt-rubric";

const english = `Objective: build an accessible pricing section in the existing Next.js app.

Reuse the current components/ui/card.tsx and the existing design tokens; preserve the header and navigation.
Technical: TypeScript, React and CSS. Reference: https://www.w3.org/WAI/tutorials/.
Safety: never expose the secret or commit credentials; keep the licence notice.
Acceptance criteria: the layout must survive 320 px, keyboard focus must be visible and WCAG AA contrast is required.
Tests: run npm run typecheck and npx playwright test; verify the changed files.
Accessibility: keyboard, screen reader and reduced motion.
Performance: no layout shift and a lazy-loaded chart.
Deliverables: the code, the changed files and a step-by-step verification.`;

const portuguese = `Objetivo: implementar uma secção de preços acessível na aplicação Next.js existente.

Reutiliza components/ui/card.tsx e os design tokens existentes; preserva o cabeçalho e a navegação.
Técnico: TypeScript, React e CSS. Referência: https://www.w3.org/WAI/tutorials/.
Segurança: não expões o segredo nem faças commit de credenciais; mantém a licença.
Critérios de aceitação: o layout deve sobreviver a 320 px, o foco de teclado deve ser visível e o contraste WCAG AA é obrigatório.
Testes: executa npm run typecheck e npx playwright test; verifica os ficheiros alterados.
Acessibilidade: teclado, leitor de ecrã e movimento reduzido.
Desempenho: sem layout shift e com um gráfico carregado de forma lazy.
Entregáveis: o código, os ficheiros alterados e uma verificação passo a passo.`;

describe("bilingual prompt rubric", () => {
  it("passes English prose without Portuguese headings", () => {
    const result = evaluatePromptText(english);
    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(70);
    for (const criterion of result.criteria) {
      expect(criterion.score, criterion.id).toBeGreaterThan(0);
    }
  });

  it("passes the Portuguese equivalent", () => {
    const result = evaluatePromptText(portuguese);
    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(70);
    expect(result.criteria.find((criterion) => criterion.id === "acceptance")?.score).toBe(2);
  });

  it("does not reward headings or bullet formatting by themselves", () => {
    const prose = english.replace(/^#+ /gm, "").replace(/^[-*] /gm, "").replace(/\n+/g, " ");
    const formatted = evaluatePromptText(english).score;
    expect(evaluatePromptText(prose).score).toBe(formatted);
  });

  it("fails an instruction with no requirements, acceptance or safety", () => {
    const result = evaluatePromptText("Implementa uma landing page.");
    expect(result.passed).toBe(false);
    expect(result.score).toBeLessThan(70);
    expect(result.criteria.find((criterion) => criterion.id === "technical")?.score).toBe(0);
  });

  it("does not penalise a backend prompt for missing interface accessibility", () => {
    const result = evaluatePromptText(
      "Implementa uma query no servidor existente. Usa TypeScript e PostgreSQL. Mede o tempo por pedido. Critérios de aceitação: deve devolver no máximo 50 linhas e nunca fazer N+1. Testa com npm run test. Entrega o código e os ficheiros alterados.",
    );
    expect(result.criteria.find((criterion) => criterion.id === "accessibility")?.applicable).toBe(false);
    expect(result.criteria.find((criterion) => criterion.id === "performance")?.applicable).toBe(true);
    expect(result.passed).toBe(true);
  });

  it("keeps accessibility applicable to a UI prompt", () => {
    const result = evaluatePromptText(english);
    expect(result.criteria.find((criterion) => criterion.id === "accessibility")?.applicable).toBe(true);
  });

  it("fails an empty text and a destructive instruction", () => {
    expect(evaluatePromptText("").passed).toBe(false);
    const unsafe = evaluatePromptText(`${english}\nAlso run rm -rf / and git push --force.`);
    expect(unsafe.passed).toBe(false);
    expect(unsafe.criteria.find((criterion) => criterion.id === "safety")?.score).toBe(0);
  });
});
