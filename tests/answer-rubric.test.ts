import { describe, expect, it } from "vitest";
import { evaluateAnswer } from "@/lib/answer-rubric";

const complete = `## Plano
1. Primeiro, criar o componente em \`components/orb.tsx\`.
2. Depois, ligar os parâmetros ao shader.

## Código
\`\`\`tsx
const orb = { deform: 0.26, speed: 0.75 };
\`\`\`

## Parâmetros
- deform: 0.26 (range 0–0.55)
- speed: 0.75× (range 0.2–2.2)

## Verificação
Executa \`npm run typecheck && npm test\` e mede o LCP com Lighthouse.

## Limitações
Não foi possível testar numa GPU física; assume SwiftShader.`;

const english = `I will build this in the existing Next.js project, keeping the current structure and adding one component.

Plan:
1. Build the shader in \`components/orb.tsx\`.
2. Expose speed and deformation as props.

\`\`\`ts
const defaults = { speed: 0.75, deform: 0.26 };
\`\`\`

Parameters: speed is a multiplier between 0.2 and 2.2; deform is a range from 0 to 0.55.

Verify with npm run typecheck and measure frame time in the browser.

Limitation: not tested on a physical GPU; the software renderer is assumed. The shader should still be verified on a real device before shipping.`;

describe("answer rubric", () => {
  it("passes a complete answer with plan, code, parameters and verification", () => {
    const result = evaluateAnswer(complete);
    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(65);
    expect(result.checks.find((check) => check.id === "code")?.score).toBe(2);
  });

  it("accepts an English answer to the same brief", () => {
    const result = evaluateAnswer(english);
    expect(result.passed).toBe(true);
    expect(result.checks.find((check) => check.id === "verification")?.score).toBeGreaterThanOrEqual(1);
  });

  it("rejects a long answer that only talks about the idea", () => {
    const prose = `${"Vamos pensar numa abordagem bonita e cuidada para o efeito. ".repeat(20)}`;
    const result = evaluateAnswer(prose);
    expect(result.passed).toBe(false);
    expect(result.checks.find((check) => check.id === "code")?.score).toBe(0);
  });

  it("rejects a truncated stub even when it mentions code", () => {
    const stub = "Plano: criar `orb.tsx` com um shader. ```tsx const a = 1;";
    expect(evaluateAnswer(stub).passed).toBe(false);
  });

  it("records the formatting evidence it used", () => {
    const result = evaluateAnswer(complete);
    expect(result.codeBlocks).toBe(1);
    expect(result.bullets).toBeGreaterThanOrEqual(3);
    expect(result.characters).toBe(complete.length);
  });
});
